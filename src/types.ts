export interface Word {
  w: string;
  ipa: string;
  m: string;
  exampleEn?: string;
  exampleVi?: string;
  emoji?: string;
}

export interface Unit {
  unit: number;
  topic: string;
  topicVi?: string;
  words: Word[];
}

export interface SentenceExercise {
  id: number;
  scrambled_words: string[];
  correct_sentence: string;
  meaningVi?: string;
}

export interface UnitSentenceData {
  unit: number;
  unitTitle: string;
  exercises: SentenceExercise[];
}

export interface Question {
  id: string;
  type: 'en-to-vi' | 'vi-to-en' | 'audio-to-en' | 'fill-blank';
  prompt: string;
  audioWord?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  targetWord: Word;
}

export interface UnitProgress {
  stars: number; // 0, 1, 2, or 3
  bestScore: number;
  totalQuestions: number;
  lastAttemptDate?: string;
}

export interface UserProgress {
  starredWords: string[]; // List of word strings marked as favorite/hard
  learnedWords: string[]; // List of words marked as mastered
  unitProgress: Record<number, UnitProgress>;
  streakDays: number;
  lastActiveDate: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

