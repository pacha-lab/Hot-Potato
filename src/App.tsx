import { useCallback, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { GameplayScreen } from './components/GameplayScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { InstructorExcelModal } from './components/InstructorExcelModal';
import { LeaderboardView } from './components/LeaderboardView';
import { WelcomeScreen } from './components/WelcomeScreen';
import { auth, onAuthStateChanged, signInForClassroom } from './firebase';
import { AppScreen, LeaderboardEntry, PlayerInfo } from './types/game';
import {
  getLeaderboardEntries,
  saveRoundScore,
  subscribeToLeaderboard,
} from './utils/storage';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('welcome');
  const [player, setPlayer] = useState<PlayerInfo>({
    firstName: '',
    lastName: '',
    studentId: '',
  });
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() =>
    getLeaderboardEntries()
  );
  const [authReady, setAuthReady] = useState(false);
  const [authUid, setAuthUid] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [isInstructorOpen, setIsInstructorOpen] = useState(false);

  // Initialize Firebase Anonymous/Custom Token authentication
  useEffect(() => {
    let active = true;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!active) return;
      if (user) {
        setAuthUid(user.uid);
        setAuthNotice(null);
        setAuthReady(true);
      } else {
        setAuthUid(null);
      }
    });

    signInForClassroom().then(({ user, authNotice: notice }) => {
      if (!active) return;
      if (user) {
        setAuthUid(user.uid);
        setAuthNotice(null);
      } else if (notice) {
        setAuthNotice(notice);
      }
      setAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribeAuth();
    };
  }, []);

  // Real-time onSnapshot subscription once Auth is ready
  useEffect(() => {
    if (!authReady) return;
    const unsubscribe = subscribeToLeaderboard(
      (entries) => {
        setLeaderboard(entries);
      },
      () => {
        setAuthNotice(
          'Live Firestore listener encountered a permission or network issue. Showing cached scores.'
        );
      }
    );
    return unsubscribe;
  }, [authReady, authUid]);

  const handleStartGame = (validatedPlayer: PlayerInfo) => {
    setPlayer(validatedPlayer);
    setScreen('gameplay');
  };

  const handleRoundComplete = useCallback(
    async (roundScore: number, correctCount: number) => {
      try {
        const { entries } = await saveRoundScore(
          player,
          roundScore,
          correctCount
        );
        setLeaderboard(entries);
      } catch {
        setLeaderboard(getLeaderboardEntries());
      }
    },
    [player]
  );

  return (
    <>
      {authNotice && (
        <div
          role="status"
          className="bg-amber-100 border-b border-amber-200 px-4 py-2 text-xs font-medium text-amber-950 flex items-center justify-center gap-2 text-center"
        >
          <AlertCircle className="h-3.5 w-3.5 text-amber-700 shrink-0" aria-hidden="true" />
          <span>{authNotice}</span>
        </div>
      )}

      {screen === 'welcome' && (
        <WelcomeScreen
          initialPlayer={player}
          onStartGame={handleStartGame}
          onOpenHowToPlay={() => setIsHowToPlayOpen(true)}
          onOpenLeaderboard={() => setScreen('leaderboard')}
          onOpenInstructorExport={() => setIsInstructorOpen(true)}
        />
      )}

      {screen === 'gameplay' && (
        <GameplayScreen
          player={player}
          leaderboard={leaderboard}
          onRoundComplete={handleRoundComplete}
          onBackHome={() => setScreen('welcome')}
          onOpenInstructorExport={() => setIsInstructorOpen(true)}
        />
      )}

      {screen === 'leaderboard' && (
        <LeaderboardView
          entries={leaderboard}
          currentStudentId={player.studentId || undefined}
          onBack={() => setScreen('welcome')}
        />
      )}

      <HowToPlayModal
        isOpen={isHowToPlayOpen}
        onClose={() => setIsHowToPlayOpen(false)}
      />

      <InstructorExcelModal
        isOpen={isInstructorOpen}
        entries={leaderboard}
        onClose={() => setIsInstructorOpen(false)}
      />
    </>
  );
}
