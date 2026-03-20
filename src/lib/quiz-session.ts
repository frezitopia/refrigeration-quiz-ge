import { getReadyQuestions } from './question-bank';
import { shuffleArray } from './shuffle';
import type { QuestionRecord, QuizMode } from './types';

export interface SessionQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  sourceRef: QuestionRecord['sourceRef'];
}

export interface SessionAnswer {
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
}

export interface QuizSession {
  id: string;
  mode: QuizMode;
  status: 'in_progress' | 'passed' | 'failed';
  questions: SessionQuestion[];
  currentIndex: number;
  score: number;
  mistakes: number;
  answers: SessionAnswer[];
  revealed: boolean;
}

function buildSessionQuestion(question: QuestionRecord): SessionQuestion {
  return {
    id: question.id,
    prompt: question.prompt,
    options: shuffleArray(question.options),
    correctAnswer: question.correctAnswer!,
    sourceRef: question.sourceRef,
  };
}

export function createQuizSession(mode: QuizMode): QuizSession {
  const sourceQuestions = shuffleArray(getReadyQuestions());
  const chosenQuestions = (mode === 'exam' ? sourceQuestions.slice(0, 30) : sourceQuestions).map(
    buildSessionQuestion,
  );

  return {
    id: `${mode}-${Date.now()}`,
    mode,
    status: 'in_progress',
    questions: chosenQuestions,
    currentIndex: 0,
    score: 0,
    mistakes: 0,
    answers: [],
    revealed: false,
  };
}

export function getCurrentQuestion(session: QuizSession): SessionQuestion | null {
  return session.questions[session.currentIndex] ?? null;
}

export function getAnswerForCurrentQuestion(session: QuizSession): SessionAnswer | undefined {
  const currentQuestion = getCurrentQuestion(session);
  return session.answers.find((answer) => answer.questionId === currentQuestion?.id);
}

export function submitAnswer(session: QuizSession, selectedAnswer: string): QuizSession {
  const currentQuestion = getCurrentQuestion(session);
  const existingAnswer = getAnswerForCurrentQuestion(session);

  if (!currentQuestion || existingAnswer || session.status !== 'in_progress') {
    return session;
  }

  const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
  const nextScore = session.score + (isCorrect ? 1 : 0);
  const nextMistakes = session.mistakes + (isCorrect ? 0 : 1);
  const nextAnswers = [
    ...session.answers,
    {
      questionId: currentQuestion.id,
      selectedAnswer,
      isCorrect,
    },
  ];

  if (session.mode === 'exam' && nextMistakes >= 3) {
    return {
      ...session,
      status: 'failed',
      score: nextScore,
      mistakes: nextMistakes,
      answers: nextAnswers,
      revealed: true,
    };
  }

  const reachedEnd = session.currentIndex === session.questions.length - 1;
  if (reachedEnd) {
    return {
      ...session,
      status: 'passed',
      score: nextScore,
      mistakes: nextMistakes,
      answers: nextAnswers,
      revealed: true,
    };
  }

  return {
    ...session,
    score: nextScore,
    mistakes: nextMistakes,
    answers: nextAnswers,
    revealed: true,
  };
}

export function goToNextQuestion(session: QuizSession): QuizSession {
  if (!session.revealed || session.status !== 'in_progress') {
    return session;
  }

  return {
    ...session,
    currentIndex: session.currentIndex + 1,
    revealed: false,
  };
}
