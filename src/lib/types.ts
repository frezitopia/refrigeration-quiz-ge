export type QuizMode = 'learning' | 'exam';

export interface SourceReference {
  page: number;
  questionNumber: number;
}

export interface ReviewInfo {
  needsManualReview: boolean;
  reasons: string[];
}

export interface DetectionInfo {
  method: string;
  confidence: 'high' | 'medium' | 'low';
  underlineMatches: string[];
  notes: string[];
}

export interface QuestionRecord {
  id: string;
  prompt: string;
  options: string[];
  correctAnswer: string | null;
  sourceRef: SourceReference;
  review: ReviewInfo;
  detection: DetectionInfo;
}

export interface QuestionBank {
  sourceFile: string;
  extractedAt: string;
  totalQuestions: number;
  questions: QuestionRecord[];
}
