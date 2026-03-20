import type { QuizMode } from '../lib/types';
import { CATEGORY_RANGES } from '../lib/categories';

interface HomeScreenProps {
  totalQuestions: number;
  onStart: (mode: QuizMode) => void;
  hasResume: boolean;
  onResume: () => void;
}

export function HomeScreen({
  totalQuestions,
  onStart,
  hasResume,
  onResume,
}: HomeScreenProps) {
  return (
    <section className="home-shell" aria-labelledby="app-title">
      <div className="hero-panel">
        <p className="eyebrow">სამინისტრო · LEPL · სსტ 70:2013</p>
        <h1 id="app-title">
          მაცივარაგენტზე მომუშავე <span>მოწყობილობების ტექნიკოსთა</span> საგამოცდო ტესტი
        </h1>
        <div className="stats-row" aria-label="ტესტის საერთო სტატისტიკა">
          <div className="stat-card">
            <strong>{totalQuestions}</strong>
            <span>სულ კითხვა</span>
          </div>
          <div className="stat-card">
            <strong>{CATEGORY_RANGES.length}</strong>
            <span>თემატური ბლოკი</span>
          </div>
          <div className="stat-card">
            <strong>3</strong>
            <span>შეცდომის ლიმიტი გამოცდაზე</span>
          </div>
        </div>
      </div>

      <div className="category-list" aria-label="თემატური ბლოკები">
        {CATEGORY_RANGES.map((category) => (
          <div key={category.title} className="category-item">
            <span>{category.title}</span>
            <span className="cat-count">
              {category.start}–{category.end}
            </span>
          </div>
        ))}
      </div>

      <div className="mode-grid">
        <button className="mode-card mode-button" type="button" onClick={() => onStart('learning')}>
          <span className="mode-label">სასწავლო რეჟიმი</span>
          <strong>სრული კითხვარი</strong>
          <p>ყველა კითხვა თანმიმდევრულად</p>
        </button>

        <button className="mode-card mode-button" type="button" onClick={() => onStart('exam')}>
          <span className="mode-label">საგამოცდო რეჟიმი</span>
          <strong>30 შემთხვევითი კითხვა</strong>
          <p>მაქსიმუმ 3 შეცდომა</p>
        </button>
      </div>

      {hasResume ? (
        <button className="secondary-action" type="button" onClick={onResume}>
          გაგრძელება შენახული სესიიდან
        </button>
      ) : null}
    </section>
  );
}
