export interface CategoryRange {
  title: string;
  start: number;
  end: number;
}

export const CATEGORY_RANGES: CategoryRange[] = [
  { title: 'გარემოს დაცვა', start: 1, end: 31 },
  { title: 'სსტ 70:2013', start: 32, end: 81 },
  { title: 'თერმოდინამიკა', start: 82, end: 126 },
  { title: 'მომსახურება', start: 127, end: 206 },
];

export function getCategoryByQuestionNumber(questionNumber: number): CategoryRange | null {
  return (
    CATEGORY_RANGES.find(
      (category) => questionNumber >= category.start && questionNumber <= category.end,
    ) ?? null
  );
}
