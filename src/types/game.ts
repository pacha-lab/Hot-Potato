export type AppScreen = 'welcome' | 'gameplay' | 'leaderboard';

export interface PlayerInfo {
  firstName: string;
  lastName: string;
  studentId: string;
}

export interface PlayerValidationErrors {
  firstName?: string;
  lastName?: string;
  studentId?: string;
}

export interface LeaderboardEntry {
  studentId: string;
  firstName: string;
  lastName: string;
  bestScore: number;
  correctCount: number;
  attempts: number;
  lastScore: number;
  updatedAt: string;
}

export type DishDifficulty = 'Easy' | 'Medium' | 'Challenge';

export interface PotatoDish {
  id: string;
  answer: string;
  accepted: string[];
  difficulty: DishDifficulty;
  points: 100 | 120 | 150;
  category: string;
  phonetic: string;
  explanation: string;
}

export interface DishClue {
  dishId: string;
  category: string;
  difficulty: DishDifficulty;
  maskedWord: string;
  phonetic: string;
  explanation: string;
  points: 100 | 120 | 150;
}

export interface TypedWordItem {
  id: string;
  text: string;
  status: 'valid' | 'duplicate' | 'invalid';
  points: number;
  dishId?: string;
  canonicalName?: string;
  phonetic?: string;
  explanation?: string;
}
