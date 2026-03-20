import type { SessionAnswer, SessionQuestion } from '../lib/quiz-session';
import type { QuizMode } from '../lib/types';
import { getCategoryByQuestionNumber } from '../lib/categories';

interface QuestionCardProps {
  mode: QuizMode;
  question: SessionQuestion;
  questionNumber: number;
  totalQuestions: number;
  score: number;
  mistakes: number;
  selectedAnswer?: SessionAnswer;
  revealed: boolean;
  onAnswer: (answer: string) => void;
  onNext: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export function QuestionCard({
  mode,
  question,
  questionNumber,
  totalQuestions,
  score,
  mistakes,
  selectedAnswer,
  revealed,
  onAnswer,
  onNext,
  onRestart,
  onHome,
}: QuestionCardProps) {
  const category = getCategoryByQuestionNumber(question.sourceRef.questionNumber);
  const optionLabels = ['ა', 'ბ', 'გ', 'დ'];

  return (
    <section className="quiz-card" aria-labelledby={question.id}>
      <div className="quiz-topbar">
        <button className="ghost-action" type="button" onClick={onHome}>
          მთავარზე დაბრუნება
        </button>
        <button className="ghost-action" type="button" onClick={onRestart}>
          თავიდან დაწყება
        </button>
      </div>

      <div className="progress-block">
        <div>
          <p className="eyebrow">{mode === 'learning' ? 'სასწავლო რეჟიმი' : 'საგამოცდო რეჟიმი'}</p>
          <h2 id={question.id}>
            კითხვა {questionNumber} / {totalQuestions}
          </h2>
        </div>
        <div className="progress-meta">
          <span>სწორი: {score}</span>
          {mode === 'exam' ? <span>შეცდომა: {mistakes}/3</span> : <span>შეცდომა: {mistakes}</span>}
        </div>
      </div>

      <div className="progress-track" aria-hidden="true">
        <span style={{ width: `${(questionNumber / totalQuestions) * 100}%` }} />
      </div>

      <div className="question-meta-row">
        {category ? <div className="category-tag">{category.title}</div> : null}
        <div className="question-index-tag">PDF კითხვა #{question.sourceRef.questionNumber}</div>
      </div>

      <p className="question-prompt">{question.prompt}</p>

      <div className="answers-grid" role="list" aria-label="პასუხების ვარიანტები">
        {question.options.map((option, index) => {
          const isSelected = selectedAnswer?.selectedAnswer === option;
          const isCorrect = question.correctAnswer === option;
          const isLearningCorrectState = revealed && mode === 'learning' && isCorrect;
          const isLearningIncorrectState =
            revealed && mode === 'learning' && isSelected && !selectedAnswer?.isCorrect;
          const isExamCorrectState = revealed && mode === 'exam' && isSelected && selectedAnswer?.isCorrect;
          const isExamIncorrectState =
            revealed && mode === 'exam' && isSelected && !selectedAnswer?.isCorrect;
          const isDimmed =
            revealed &&
            ((mode === 'learning' && !isLearningCorrectState && !isLearningIncorrectState) ||
              (mode === 'exam' && !isExamCorrectState && !isExamIncorrectState));

          return (
            <button
              key={option}
              className={[
                'answer-button',
                isSelected ? 'is-selected' : '',
                isLearningCorrectState ? 'is-correct' : '',
                isLearningIncorrectState ? 'is-incorrect' : '',
                isExamCorrectState ? 'is-correct' : '',
                isExamIncorrectState ? 'is-incorrect' : '',
                isDimmed ? 'is-dimmed' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              type="button"
              onClick={() => onAnswer(option)}
              disabled={Boolean(selectedAnswer)}
              aria-pressed={isSelected}
            >
              <span className="answer-badge">{optionLabels[index] ?? index + 1}</span>
              <span>{option}</span>
            </button>
          );
        })}
      </div>

      {revealed && mode === 'learning' && selectedAnswer ? (
        <div
          className={`feedback-panel ${selectedAnswer.isCorrect ? 'success' : 'error'}`}
          role="status"
        >
          <strong>{selectedAnswer.isCorrect ? 'სწორია.' : 'არასწორია.'}</strong>
          <p>სწორი პასუხია: {question.correctAnswer}</p>
        </div>
      ) : null}

      {revealed && mode === 'exam' && selectedAnswer ? (
        <div className="feedback-panel neutral" role="status">
          <strong>{selectedAnswer.isCorrect ? 'პასუხი დაფიქსირდა.' : 'არასწორი პასუხი დაფიქსირდა.'}</strong>
          <p>საგამოცდო რეჟიმში სწორი პასუხი ბოლოს გამოჩნდება.</p>
        </div>
      ) : null}

      {revealed && selectedAnswer ? (
        <button className="primary-action" type="button" onClick={onNext}>
          {questionNumber === totalQuestions ? 'შედეგების ნახვა' : 'შემდეგი კითხვა'}
        </button>
      ) : null}
    </section>
  );
}
