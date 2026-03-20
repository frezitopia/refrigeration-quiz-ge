import type { QuizMode } from '../lib/types';
import { CATEGORY_RANGES } from '../lib/categories';

interface HomeScreenProps {
  totalQuestions: number;
  flaggedCount: number;
  readyCount: number;
  onStart: (mode: QuizMode) => void;
  hasResume: boolean;
  onResume: () => void;
}

export function HomeScreen({
  totalQuestions,
  flaggedCount,
  readyCount,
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
        <p className="hero-copy">
          კითხვები ავტომატურად არის ამოღებული PDF-დან. თითოეულ ახალ სესიაზე იცვლება კითხვების
          და პასუხების რიგითობა, ხოლო მიმდინარე პროგრესი ინახება ბრაუზერში.
        </p>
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
        <button className="mode-card" type="button" onClick={() => onStart('learning')}>
          <span className="mode-label">სასწავლო რეჟიმი</span>
          <strong>გაიარეთ ყველა ხელმისაწვდომი კითხვა ნაბიჯ-ნაბიჯ</strong>
          <p>თითოეული პასუხის შემდეგ მაშინვე ნახავთ სწორ პასუხს და მიმდინარე შედეგს.</p>
        </button>

        <button className="mode-card" type="button" onClick={() => onStart('exam')}>
          <span className="mode-label">საგამოცდო რეჟიმი</span>
          <strong>30 შემთხვევითი კითხვა და მაქსიმუმ 3 შეცდომა</strong>
          <p>მესამე არასწორი პასუხისთანავე მცდელობა სრულდება და თავიდან უნდა დაიწყოთ.</p>
        </button>
      </div>

      <div className="info-strip">
        <div className="info-chip">
          <strong>{readyCount}</strong>
          <span>მზად არის ქვიზისთვის</span>
        </div>
        <div className="info-chip">
          <strong>{flaggedCount}</strong>
          <span>საჭიროებს გადამოწმებას</span>
        </div>
      </div>

      {hasResume ? (
        <button className="secondary-action" type="button" onClick={onResume}>
          გაგრძელება შენახული სესიიდან
        </button>
      ) : null}

      {flaggedCount > 0 ? (
        <p className="home-note">
          გადაუმოწმებელი კითხვები დროებით გამორიცხულია აქტიური სესიებიდან, სანამ
          [data/questions.json](/Users/anriakhaladze/Documents/New%20project/data/questions.json)-ში არ გადაიხედება.
        </p>
      ) : null}
    </section>
  );
}
