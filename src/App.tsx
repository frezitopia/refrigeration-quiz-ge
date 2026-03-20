import { useEffect, useMemo, useState } from 'react';
import './App.css';
import { HomeScreen } from './components/HomeScreen';
import { QuestionCard } from './components/QuestionCard';
import { ResultScreen } from './components/ResultScreen';
import {
  createQuizSession,
  getAnswerForCurrentQuestion,
  getCurrentQuestion,
  goToNextQuestion,
  submitAnswer,
  type QuizSession,
} from './lib/quiz-session';
import { getFlaggedQuestions, getQuestionBank, getReadyQuestions } from './lib/question-bank';
import { loadStoredSession, saveStoredSession } from './lib/storage';
import type { QuizMode } from './lib/types';

function App() {
  const [session, setSession] = useState<QuizSession | null>(() => loadStoredSession());
  const questionBank = useMemo(() => getQuestionBank(), []);
  const readyQuestions = useMemo(() => getReadyQuestions(), []);
  const flaggedQuestions = useMemo(() => getFlaggedQuestions(), []);

  useEffect(() => {
    saveStoredSession(session);
  }, [session]);

  const currentQuestion = session ? getCurrentQuestion(session) : null;
  const currentAnswer = session ? getAnswerForCurrentQuestion(session) : undefined;

  function handleStart(mode: QuizMode): void {
    setSession(createQuizSession(mode));
  }

  function handleResume(): void {
    setSession(loadStoredSession());
  }

  function handleAnswer(answer: string): void {
    setSession((currentSession) => (currentSession ? submitAnswer(currentSession, answer) : null));
  }

  function handleNext(): void {
    setSession((currentSession) => (currentSession ? goToNextQuestion(currentSession) : null));
  }

  function handleRestart(): void {
    if (!session) {
      return;
    }

    setSession(createQuizSession(session.mode));
  }

  function handleReturnHome(): void {
    setSession(null);
  }

  if (!session) {
    return (
      <main className="app-shell">
        <HomeScreen
          totalQuestions={questionBank.totalQuestions}
          flaggedCount={flaggedQuestions.length}
          readyCount={readyQuestions.length}
          onStart={handleStart}
          hasResume={Boolean(loadStoredSession())}
          onResume={handleResume}
        />
      </main>
    );
  }

  if (session.status !== 'in_progress' || !currentQuestion) {
    return (
      <main className="app-shell">
        <ResultScreen
          mode={session.mode}
          status={session.status === 'failed' ? 'failed' : 'passed'}
          score={session.score}
          totalQuestions={session.questions.length}
          mistakes={session.mistakes}
          questions={session.questions}
          answers={session.answers}
          onRestart={handleRestart}
          onHome={handleReturnHome}
        />
      </main>
    );
  }

  return (
    <main className="app-shell">
      <QuestionCard
        mode={session.mode}
        question={currentQuestion}
        questionNumber={session.currentIndex + 1}
        totalQuestions={session.questions.length}
        score={session.score}
        mistakes={session.mistakes}
        selectedAnswer={currentAnswer}
        revealed={session.revealed}
        onAnswer={handleAnswer}
        onNext={handleNext}
        onRestart={handleRestart}
        onHome={handleReturnHome}
      />
    </main>
  );
}

export default App;
