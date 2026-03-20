import rawQuestionBank from '../../data/questions.json';
import type { QuestionBank, QuestionRecord } from './types';

const questionBank = rawQuestionBank as QuestionBank;

export function getQuestionBank(): QuestionBank {
  return questionBank;
}

export function getReadyQuestions(): QuestionRecord[] {
  return questionBank.questions.filter(
    (question) => question.correctAnswer && !question.review.needsManualReview,
  );
}

export function getFlaggedQuestions(): QuestionRecord[] {
  return questionBank.questions.filter((question) => question.review.needsManualReview);
}
