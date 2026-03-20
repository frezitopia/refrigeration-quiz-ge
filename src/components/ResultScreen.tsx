import type { SessionAnswer, SessionQuestion } from '../lib/quiz-session';
import type { QuizMode } from '../lib/types';

interface ResultScreenProps {
  mode: QuizMode;
  status: 'passed' | 'failed';
  score: number;
  totalQuestions: number;
  mistakes: number;
  questions: SessionQuestion[];
  answers: SessionAnswer[];
  onRestart: () => void;
  onHome: () => void;
}

export function ResultScreen({
  mode,
  status,
  score,
  totalQuestions,
  mistakes,
  questions,
  answers,
  onRestart,
  onHome,
}: ResultScreenProps) {
  const wrongAnswers = answers
    .filter((answer) => !answer.isCorrect)
    .map((answer) => {
      const question = questions.find((item) => item.id === answer.questionId);
      return question
        ? {
            id: question.id,
            prompt: question.prompt,
            selectedAnswer: answer.selectedAnswer,
            correctAnswer: question.correctAnswer,
            number: question.sourceRef.questionNumber,
          }
        : null;
    })
    .filter(
      (
        item,
      ): item is {
        id: string;
        prompt: string;
        selectedAnswer: string;
        correctAnswer: string;
        number: number;
      } => item !== null,
    );

  const successRate = Math.round((score / totalQuestions) * 100);
  const title =
    mode === 'learning' && status === 'passed'
      ? 'სესია დასრულებულია'
      : mode === 'learning'
        ? 'სესია დასრულებულია'
        : status === 'passed'
          ? 'გამოცდა ჩაბარებულია'
          : 'გამოცდა ვერ ჩაბარდა';

  const description =
    mode === 'learning'
      ? `${totalQuestions} კითხვიდან სწორად უპასუხეთ ${score}-ს. შეგიძლიათ თავიდან დაიწყოთ ახალი შერეული რიგითობით.`
      : status === 'passed'
        ? `${totalQuestions}-ივე კითხვა დაასრულეთ და შეცდომების რაოდენობა დასაშვებ ზღვარს არ გადასცდა.`
        : 'საგამოცდო მცდელობა დასრულდა მესამე არასწორი პასუხის მიღებისთანავე.';

  return (
    <section className="result-card">
      <p className="eyebrow">{mode === 'learning' ? 'სასწავლო შეჯამება' : 'საგამოცდო შეჯამება'}</p>
      <h2>{title}</h2>
      <p className="result-copy">{description}</p>
      <div className="stats-row">
        <div className="stat-card">
          <strong>{successRate}%</strong>
          <span>სიზუსტე</span>
        </div>
        <div className="stat-card">
          <strong>{totalQuestions}</strong>
          <span>სულ კითხვა</span>
        </div>
        <div className="stat-card">
          <strong>{mistakes}</strong>
          <span>შეცდომა</span>
        </div>
      </div>
      {wrongAnswers.length > 0 ? (
        <div className="mistake-list-wrap">
          <div className="mistake-list-title">შეცდომები გადასახედად</div>
          <div className="mistake-list">
            {wrongAnswers.map((item) => (
              <article key={item.id} className="mistake-item">
                <div className="mistake-question">
                  <strong>კითხვა #{item.number}</strong>
                  <span>{item.prompt}</span>
                </div>
                <div className="mistake-answers">
                  <div className="mistake-answer wrong">
                    <small>თქვენი პასუხი</small>
                    <span>{item.selectedAnswer}</span>
                  </div>
                  <div className="mistake-answer correct">
                    <small>სწორი პასუხი</small>
                    <span>{item.correctAnswer}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}
      <div className="result-actions">
        <button className="primary-action" type="button" onClick={onRestart}>
          თავიდან დაწყება
        </button>
        <button className="ghost-action" type="button" onClick={onHome}>
          მთავარზე დაბრუნება
        </button>
      </div>
    </section>
  );
}
