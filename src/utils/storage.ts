import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  PLAYERS_COLLECTION_PATH,
} from '../firebase';
import { LeaderboardEntry, PlayerInfo } from '../types/game';

const STORAGE_KEY = 'hot_potato_leaderboard_v1';

function sortEntries(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.bestScore !== a.bestScore) return b.bestScore - a.bestScore;
    return b.correctCount - a.correctCount;
  });
}

export function getLeaderboardEntries(): LeaderboardEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LeaderboardEntry[];
    if (!Array.isArray(parsed)) return [];
    return sortEntries(parsed);
  } catch {
    return [];
  }
}

export function saveRoundScoreLocally(
  player: PlayerInfo,
  roundScore: number,
  correctCount: number
): LeaderboardEntry[] {
  const existing = getLeaderboardEntries();
  const idx = existing.findIndex((entry) => entry.studentId === player.studentId);
  const nowIso = new Date().toISOString();

  if (idx >= 0) {
    const prev = existing[idx];
    const isNewBest = roundScore > prev.bestScore;
    existing[idx] = {
      studentId: player.studentId,
      firstName: player.firstName,
      lastName: player.lastName,
      bestScore: isNewBest ? roundScore : prev.bestScore,
      correctCount: isNewBest
        ? correctCount
        : roundScore === prev.bestScore
          ? Math.max(prev.correctCount, correctCount)
          : prev.correctCount,
      attempts: prev.attempts + 1,
      lastScore: roundScore,
      updatedAt: nowIso,
    };
  } else {
    existing.push({
      studentId: player.studentId,
      firstName: player.firstName,
      lastName: player.lastName,
      bestScore: roundScore,
      correctCount,
      attempts: 1,
      lastScore: roundScore,
      updatedAt: nowIso,
    });
  }

  const sorted = sortEntries(existing);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sorted));
  } catch {
    // Ignore storage quota errors cleanly
  }

  return sorted;
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(5000, Math.round(value)));
}

function clampCorrectCount(value: number): number {
  return Math.max(0, Math.min(30, Math.round(value)));
}

export async function saveRoundScore(
  player: PlayerInfo,
  roundScore: number,
  correctCount: number
): Promise<{ entries: LeaderboardEntry[]; syncedToCloud: boolean }> {
  const cleanFirst = player.firstName.trim().slice(0, 80);
  const cleanLast = player.lastName.trim().slice(0, 80);
  const cleanId = player.studentId.trim();
  const safeScore = clampScore(roundScore);
  const safeCount = clampCorrectCount(correctCount);

  const localEntries = saveRoundScoreLocally(
    { firstName: cleanFirst, lastName: cleanLast, studentId: cleanId },
    safeScore,
    safeCount
  );

  if (!auth.currentUser) {
    return { entries: localEntries, syncedToCloud: false };
  }

  const docPath = `${PLAYERS_COLLECTION_PATH}/${cleanId}`;
  const playerRef = doc(db, PLAYERS_COLLECTION_PATH, cleanId);

  try {
    await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(playerRef);
      if (!snap.exists()) {
        transaction.set(playerRef, {
          studentId: cleanId,
          firstName: cleanFirst,
          lastName: cleanLast,
          bestScore: safeScore,
          correctCount: safeCount,
          attempts: 1,
          lastScore: safeScore,
          updatedAt: serverTimestamp(),
        });
      } else {
        const data = snap.data();
        const prevBest =
          typeof data.bestScore === 'number' ? clampScore(data.bestScore) : 0;
        const prevCorrect =
          typeof data.correctCount === 'number'
            ? clampCorrectCount(data.correctCount)
            : 0;
        const prevAttempts =
          typeof data.attempts === 'number' && data.attempts >= 1
            ? Math.round(data.attempts)
            : 1;

        const isNewBest = safeScore > prevBest;
        const nextBest = Math.max(prevBest, safeScore);
        const nextCorrect = isNewBest
          ? safeCount
          : safeScore === prevBest
            ? Math.max(prevCorrect, safeCount)
            : prevCorrect;

        transaction.update(playerRef, {
          firstName: cleanFirst,
          lastName: cleanLast,
          bestScore: nextBest,
          correctCount: nextCorrect,
          attempts: Math.min(1000, prevAttempts + 1),
          lastScore: safeScore,
          updatedAt: serverTimestamp(),
        });
      }
    });

    return { entries: localEntries, syncedToCloud: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export function subscribeToLeaderboard(
  onData: (entries: LeaderboardEntry[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (!auth.currentUser) {
    onData(getLeaderboardEntries());
    return () => {};
  }

  const playersQuery = query(
    collection(db, PLAYERS_COLLECTION_PATH),
    where('bestScore', '>=', 0),
    orderBy('bestScore', 'desc'),
    limit(100)
  );

  return onSnapshot(
    playersQuery,
    (snapshot) => {
      const entries: LeaderboardEntry[] = snapshot.docs.map((d) => {
        const data = d.data();
        const ts = data.updatedAt as Timestamp | undefined;
        const updatedAtIso =
          ts && typeof ts.toDate === 'function'
            ? ts.toDate().toISOString()
            : new Date().toISOString();

        return {
          studentId: String(data.studentId || d.id),
          firstName: String(data.firstName || ''),
          lastName: String(data.lastName || ''),
          bestScore: Number(data.bestScore || 0),
          correctCount: Number(data.correctCount || 0),
          attempts: Number(data.attempts || 1),
          lastScore: Number(data.lastScore || 0),
          updatedAt: updatedAtIso,
        };
      });

      const sorted = sortEntries(entries);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sorted));
      } catch {
        // Ignore storage errors
      }
      onData(sorted);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, PLAYERS_COLLECTION_PATH);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}
