import type { LucideIcon } from "lucide-react";

export type TaskId = "vocabulary" | "listening" | "reading" | "review";

export interface LearningTask {
  id: TaskId;
  title: string;
  description: string;
  minutes: number;
  route: string;
  icon: LucideIcon;
  tint: "sage" | "peach" | "sand" | "mist";
}

export interface DailyWord {
  id: string;
  word: string;
  phoneticUk: string;
  phoneticUs: string;
  partOfSpeech: string;
  level: string;
  englishDefinition: string;
  chineseDefinition: string;
  example: string;
  exampleTranslation: string;
  audioUk?: string;
  audioUs?: string;
}

export type WordStatus = "new" | "unknown" | "known" | "mastered";

export interface WordProgress {
  wordId: string;
  status: WordStatus;
  seenCount: number;
  firstSeenAt: string;
  lastSeenAt: string;
  lastReviewedAt?: string;
  nextReviewAt?: string;
  intervalDays: number;
  correctCount: number;
  incorrectCount: number;
}

export interface WordActivity {
  studiedWordIds: string[];
  reviewedWordIds: string[];
}

export interface ListeningSentence {
  id: string;
  text: string;
  translation: string;
}

export interface ListeningQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ListeningDictation {
  id: string;
  sentenceId: string;
  answer: string;
  hint: string;
}

export interface ListeningTrack {
  id: string;
  title: string;
  description: string;
  level: string;
  category: string;
  accent: string;
  durationLabel: string;
  sentences: ListeningSentence[];
  questions: ListeningQuestion[];
  dictation: ListeningDictation[];
}

export type ListeningMode = "comprehension" | "dictation";

export interface ListeningAttempt {
  id: string;
  trackId: string;
  mode: ListeningMode;
  score: number;
  total: number;
  correctItemIds: string[];
  createdAt: string;
}

export interface ReadingQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ReadingParagraph {
  english: string;
  chinese: string;
}

export interface ReadingArticle {
  id: string;
  title: string;
  description: string;
  level: string;
  category: string;
  readMinutes: number;
  paragraphs: ReadingParagraph[];
  words: string[];
  questions: ReadingQuestion[];
}

export interface ReadingRecord {
  articleId: string;
  attempts: number;
  bestScore: number;
  lastScore: number;
  total: number;
  lastReadAt: string;
  completed: boolean;
}

export interface RecommendedContent {
  id: string;
  type: "article" | "listening";
  title: string;
  description: string;
  level: string;
  duration: string;
  route: string;
  tag: string;
}

export interface DayProgress {
  completedTaskIds: TaskId[];
  minutes: number;
}

export interface StreakState {
  lastDate: string;
  count: number;
}

export interface UserProfile {
  name: string;
  avatarUrl?: string;
  dailyGoal: number;
  focusMinutes: number;
  reminder: boolean;
  pronunciation: "uk" | "us";
}

export interface PersistedLearningState {
  profile: UserProfile;
  days: Record<string, DayProgress>;
  savedWords: string[];
  masteredWords: string[];
  studiedWords: string[];
  wordProgress: Record<string, WordProgress>;
  wordActivity: Record<string, WordActivity>;
  listeningAttempts: ListeningAttempt[];
  readingRecords: Record<string, ReadingRecord>;
  streak: StreakState;
  createdAt: string;
}

export interface DailyActivity {
  date: string;
  label: string;
  shortLabel: string;
  minutes: number;
  completed: number;
  isToday: boolean;
}

export interface DashboardStats {
  streak: number;
  masteredWords: number;
  todayMinutes: number;
  weekCompleted: number;
  weekMinutes: number;
}

export interface VocabularyStats {
  todayStudied: number;
  totalStudied: number;
  mastered: number;
  dueReview: number;
  saved: number;
  unknown: number;
}
