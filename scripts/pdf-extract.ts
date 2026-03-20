import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { OPS, getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { DetectionInfo, QuestionBank, QuestionRecord } from '../src/lib/types.ts';

interface ExtractedLine {
  page: number;
  y: number;
  text: string;
  bbox: {
    left: number;
    right: number;
    top: number;
    bottom: number;
  };
  fontNames: string[];
}

interface UnderlineMark {
  page: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface DraftQuestion {
  questionNumber: number;
  page: number;
  promptParts: string[];
  options: Array<{
    label: string;
    parts: string[];
    lines: ExtractedLine[];
  }>;
}

const DEFAULT_PDF = '/Users/anriakhaladze/Downloads/1692.pdf';
const QUESTION_RE = /^(\d+)\.\s*(.+)$/;
const OPTION_RE = /^([a-d])\.\s*(.+)$/i;
const QUESTION_BREAK_RE = /^(გარემოს დაცვის საკითხები|სწორია ხაზგასმული)/i;

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').replace(/\s+([.,;:?!)])/g, '$1').trim();
}

function sanitizeLineText(line: string): string {
  return normalizeWhitespace(line.split('\u0000').join(''));
}

function getLineHeight(item: {
  height: number;
  transform: number[];
}): number {
  return item.height || Math.abs(item.transform[3]) || 0;
}

function mergeIntoLine(lines: ExtractedLine[], candidate: ExtractedLine): void {
  const existing = lines.find((line) => Math.abs(line.y - candidate.y) <= 2.5);

  if (!existing) {
    lines.push(candidate);
    return;
  }

  existing.text = `${existing.text}${candidate.text}`;
  existing.bbox.left = Math.min(existing.bbox.left, candidate.bbox.left);
  existing.bbox.right = Math.max(existing.bbox.right, candidate.bbox.right);
  existing.bbox.top = Math.max(existing.bbox.top, candidate.bbox.top);
  existing.bbox.bottom = Math.min(existing.bbox.bottom, candidate.bbox.bottom);
  existing.fontNames = [...new Set([...existing.fontNames, ...candidate.fontNames])];
}

async function extractPageLines(pageNumber: number, pdfPath: string): Promise<ExtractedLine[]> {
  const pdf = await getDocument(pdfPath).promise;
  const page = await pdf.getPage(pageNumber);
  const text = await page.getTextContent();
  const lines: ExtractedLine[] = [];

  for (const item of text.items) {
    if (!('str' in item) || !item.str) {
      continue;
    }

    const textValue = item.str;
    const x = item.transform[4];
    const y = item.transform[5];
    const width = item.width;
    const height = getLineHeight(item);

    mergeIntoLine(lines, {
      page: pageNumber,
      y,
      text: textValue,
      bbox: {
        left: x,
        right: x + width,
        top: y + height,
        bottom: y,
      },
      fontNames: [item.fontName],
    });
  }

  return lines
    .map((line) => ({
      ...line,
      text: sanitizeLineText(line.text),
    }))
    .filter((line) => line.text)
    .sort((a, b) => (a.page === b.page ? b.y - a.y : a.page - b.page));
}

async function extractUnderlines(pdfPath: string): Promise<UnderlineMark[]> {
  const pdf = await getDocument(pdfPath).promise;
  const marks: UnderlineMark[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const operatorList = await page.getOperatorList();

    for (let index = 0; index < operatorList.fnArray.length; index += 1) {
      if (operatorList.fnArray[index] !== OPS.constructPath) {
        continue;
      }

      const [, , bbox] = operatorList.argsArray[index] as [number, Float32Array[], Float32Array];

      if (!bbox || bbox.length < 4) {
        continue;
      }

      const [left, bottom, right, top] = bbox;
      const width = right - left;
      const height = top - bottom;

      if (width <= 20 || height > 1.5) {
        continue;
      }

      marks.push({
        page: pageNumber,
        left,
        right,
        top,
        bottom,
      });
    }
  }

  return marks;
}

function shouldIgnoreLineBeforeQuestions(line: ExtractedLine): boolean {
  return QUESTION_BREAK_RE.test(line.text) || !line.text;
}

function finalizeQuestion(question: DraftQuestion | null, underlines: UnderlineMark[]): QuestionRecord | null {
  if (!question || question.options.length === 0) {
    return null;
  }

  const prompt = normalizeWhitespace(question.promptParts.join(' '));
  const optionTexts = question.options.map((option) => normalizeWhitespace(option.parts.join(' ')));
  const underlineMatches = question.options
    .filter((option) =>
      option.lines.some((line) =>
        underlines.some(
          (mark) =>
            mark.page === line.page &&
            mark.right >= line.bbox.left - 4 &&
            mark.left <= line.bbox.right + 4 &&
            Math.abs(mark.bottom - line.bbox.bottom) <= 3.5,
        ),
      ),
    )
    .map((option) => option.label);

  const detectionNotes: string[] = [];
  let confidence: DetectionInfo['confidence'] = 'high';
  let correctAnswer: string | null = null;
  let reviewReasons: string[] = [];

  if (underlineMatches.length === 1) {
    const optionIndex = question.options.findIndex((option) => option.label === underlineMatches[0]);
    correctAnswer = optionTexts[optionIndex] ?? null;
    detectionNotes.push('Correct answer detected from an underline path overlapping a single option line.');
  } else {
    confidence = 'low';
    reviewReasons = [
      underlineMatches.length === 0
        ? 'No underlined option was detected for this question.'
        : `Multiple underlined options were detected: ${underlineMatches.join(', ')}.`,
    ];
    detectionNotes.push(
      'Bold text information is not reliably exposed by pdfjs-dist for this file, so the fallback detector uses underline geometry.',
    );
  }

  return {
    id: `q-${question.questionNumber}`,
    prompt,
    options: optionTexts,
    correctAnswer,
    sourceRef: {
      page: question.page,
      questionNumber: question.questionNumber,
    },
    review: {
      needsManualReview: reviewReasons.length > 0,
      reasons: reviewReasons,
    },
    detection: {
      method: 'underline-geometry-with-bold-fallback-note',
      confidence,
      underlineMatches,
      notes: detectionNotes,
    },
  };
}

async function extractQuestions(pdfPath: string): Promise<QuestionRecord[]> {
  const pdf = await getDocument(pdfPath).promise;
  const underlines = await extractUnderlines(pdfPath);
  const lines = (
    await Promise.all(
      Array.from({ length: pdf.numPages }, (_, index) => extractPageLines(index + 1, pdfPath)),
    )
  ).flat();

  const questions: QuestionRecord[] = [];
  let started = false;
  let currentQuestion: DraftQuestion | null = null;
  let currentOption: DraftQuestion['options'][number] | null = null;

  for (const line of lines) {
    if (!started) {
      if (QUESTION_RE.test(line.text)) {
        started = true;
      } else if (shouldIgnoreLineBeforeQuestions(line)) {
        continue;
      } else {
        continue;
      }
    }

    const questionMatch = line.text.match(QUESTION_RE);
    if (questionMatch) {
      const finalized = finalizeQuestion(currentQuestion, underlines);
      if (finalized) {
        questions.push(finalized);
      }

      currentQuestion = {
        questionNumber: Number(questionMatch[1]),
        page: line.page,
        promptParts: [questionMatch[2]],
        options: [],
      };
      currentOption = null;
      continue;
    }

    if (!currentQuestion) {
      continue;
    }

    const optionMatch = line.text.match(OPTION_RE);
    if (optionMatch) {
      currentOption = {
        label: optionMatch[1].toLowerCase(),
        parts: [optionMatch[2]],
        lines: [line],
      };
      currentQuestion.options.push(currentOption);
      continue;
    }

    if (currentOption) {
      currentOption.parts.push(line.text);
      currentOption.lines.push(line);
      continue;
    }

    currentQuestion.promptParts.push(line.text);
  }

  const finalized = finalizeQuestion(currentQuestion, underlines);
  if (finalized) {
    questions.push(finalized);
  }

  return questions;
}

async function main(): Promise<void> {
  const inputPath = process.argv[2] ?? DEFAULT_PDF;
  const outputPath = process.argv[3] ?? 'data/questions.json';
  const absoluteInputPath = path.resolve(inputPath);
  const absoluteOutputPath = path.resolve(outputPath);

  const questions = await extractQuestions(absoluteInputPath);
  const questionBank: QuestionBank = {
    sourceFile: absoluteInputPath,
    extractedAt: new Date().toISOString(),
    totalQuestions: questions.length,
    questions,
  };

  await fs.mkdir(path.dirname(absoluteOutputPath), { recursive: true });
  await fs.writeFile(absoluteOutputPath, `${JSON.stringify(questionBank, null, 2)}\n`, 'utf8');

  const flagged = questions.filter((question) => question.review.needsManualReview);
  console.log(`Extracted ${questions.length} questions to ${absoluteOutputPath}`);

  if (flagged.length > 0) {
    console.warn(`Manual review required for ${flagged.length} question(s):`);
    for (const question of flagged) {
      console.warn(
        ` - ${question.id} (page ${question.sourceRef.page}): ${question.review.reasons.join(' | ')}`,
      );
    }
  }
}

const currentFilePath = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === currentFilePath) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
