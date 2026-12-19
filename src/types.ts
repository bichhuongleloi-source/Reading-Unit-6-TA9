export type BranchId = 'vocabulary' | 'pronunciation' | 'grammar' | 'promises';

export type AppView = 'mindmap' | 'vocabulary' | 'grammar' | 'promises';

export interface MiniQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  audioText?: string;
}

export interface MindmapLeafNode {
  id: string;
  branchId: BranchId;
  shortTitle: string;
  title: string;
  frontLabel: string;
  frontMain: string;
  frontSub?: string;
  audioText: string;
  backMeaning: string;
  backDetail: string;
  exampleEn: string;
  exampleVi: string;
  memoryTip: string;
  thenVsNow?: {
    then: string;
    now: string;
  };
  miniQuiz: MiniQuizQuestion;
}

export interface MindmapBranch {
  id: BranchId;
  orderLabel: string;
  titleEn: string;
  titleVi: string;
  summary: string;
  accentHex: string;
  softBg: string;
  borderClass: string;
  textClass: string;
  imagePath?: string;
  imageAlt?: string;
  nodes: MindmapLeafNode[];
}

export type VocabCategory = 'family' | 'learning' | 'lifestyle';

export interface VocabItem {
  id: string;
  word: string;
  type: string;
  ipa: string;
  meaning: string;
  category: VocabCategory;
  categoryLabel: string;
  exampleEn: string;
  exampleVi: string;
  eraTag: 'Then' | 'Now' | 'Both';
  note?: string;
}

export interface PronunciationWord {
  id: string;
  word: string;
  cluster: '/fl/' | '/fr/';
  ipa: string;
  meaning: string;
  example: string;
}

export interface MinimalPair {
  id: string;
  flWord: string;
  flIpa: string;
  flMeaning: string;
  frWord: string;
  frIpa: string;
  frMeaning: string;
}

export interface GrammarVerb {
  id: string;
  verb: string;
  meaning: string;
  pattern: 'to-V' | 'V-ing';
  exampleEn: string;
  exampleVi: string;
}

export interface PromiseScenario {
  id: string;
  title: string;
  context: string;
  promptLine: string;
  options: {
    text: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  naturalResponse: string;
  responseVi: string;
}

export interface ReviewQuestion extends MiniQuizQuestion {
  branchId: BranchId;
  branchLabel: string;
  tag: string;
}

export interface QuickReviewBest {
  score: number;
  total: number;
  secondsUsed: number;
  completedAt: string;
}

export interface ProgressState {
  masteredNodeIds: string[];
  quizPassedNodeIds: string[];
  masteredVocabIds: string[];
  quickReviewBest: QuickReviewBest | null;
}
