export type HSKLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface VocabExample {
  cn: string;
  pinyin: string;
  vi: string;
}

export interface VocabWord {
  id: string;
  hanzi: string;
  pinyin: string;
  tones: number[]; // 1..4, 5 = neutral
  meaning: string;
  hanViet: string;
  level: HSKLevel;
  topic: string;
  example: VocabExample;
}

export interface LessonNode {
  id: string;
  unitId: string;
  title: string;
  subtitle: string;
  level: HSKLevel;
  emoji: string;
  wordIds: string[];
  kind: 'pinyin' | 'vocab' | 'dialogue' | 'boss';
  dialogueId?: string;
  sampleCn?: string;
  samplePinyin?: string;
  context?: string;
  outcomes?: string[];
  cultureTip?: string;
  grammarIds?: string[];
  estimatedMins?: number;
}

export interface CurriculumUnit {
  id: string;
  level: HSKLevel;
  badge: string;
  title: string;
  description: string;
  colorFrom: string;
  colorTo: string;
  accentBg: string;
  lessons: LessonNode[];
}

export interface DialogueLine {
  speaker: 'A' | 'B';
  speakerName: string;
  cn: string;
  pinyin: string;
  vi: string;
  blankTarget?: {
    missing: string;
    options: string[];
    hint: string;
  };
}

export interface DialogueScenario {
  id: string;
  title: string;
  subtitle: string;
  level: HSKLevel;
  emoji: string;
  topic: string;
  lines: DialogueLine[];
}

export interface SRSCardState {
  wordId: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewAt: number; // timestamp ms
  lastQuality: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  xp: number;
  dailyXP: number;
  dailyGoal: number;
  streak: number;
  lastStudyDay: string; // YYYY-MM-DD
  hearts: number;
  maxHearts: number;
  completedLessons: Record<string, { stars: number; bestAccuracy: number; completedAt: number }>;
  srs: Record<string, SRSCardState>;
  customWords: VocabWord[];
  duoWins: number;
  duoMatches: number;
  unlockAllLevels: boolean;
  darkMode: boolean;
  showPinyin: boolean;
  showHanViet: boolean;
  soundEnabled: boolean;
  speechRate: number; // 0.55 (rất chậm), 0.72 (vừa học), 0.95 (tự nhiên)
}

export type AppTab = 'path' | 'dictionary' | 'practice' | 'exam' | 'flashcards' | 'duo';

export interface DuoQuestion {
  id: string;
  promptType: 'hanzi-to-vi' | 'vi-to-hanzi' | 'audio-to-hanzi' | 'pinyin-to-hanzi';
  promptMain: string;
  promptSub?: string;
  speakText?: string;
  options: { label: string; sub?: string }[];
  correctIndex: number;
  word: VocabWord;
}
