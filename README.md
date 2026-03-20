# ფრეონის ქვიზი

A responsive React + Vite + TypeScript quiz app generated from the attached PDF at `/Users/anriakhaladze/Downloads/1692.pdf`.

It provides:

- `Learning Mode`: all extracted questions, immediate feedback, running score
- `Exam Mode`: 30 random questions, fail immediately on the 3rd mistake
- randomized question order for every new run
- randomized answer order for every question
- local session persistence in `localStorage`
- a modular PDF extraction pipeline that writes `data/questions.json`

## Stack

- React 19
- Vite
- TypeScript
- `pdfjs-dist` for PDF extraction

## Project Structure

```text
data/questions.json           Generated question bank
scripts/pdf-extract.ts        PDF parsing and answer-detection pipeline
src/components/               UI building blocks
src/lib/                      quiz engine, storage, types, data access
src/App.tsx                   app entry UI
```

## Install

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Open the local Vite URL shown in the terminal.

## Build

```bash
npm run build
```

## Parse the PDF

Run the extractor against the current attached PDF:

```bash
npm run extract:pdf -- "/Users/anriakhaladze/Downloads/1692.pdf"
```

You can also supply a different output path:

```bash
npm run extract:pdf -- "/path/to/new-file.pdf" "data/questions.json"
```

## Question Bank Format

The extractor writes a structured JSON file like this:

```json
{
  "sourceFile": "/absolute/path/to/file.pdf",
  "extractedAt": "2026-03-20T14:50:00.000Z",
  "totalQuestions": 206,
  "questions": [
    {
      "id": "q-1",
      "prompt": "Question text",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": "B",
      "sourceRef": { "page": 1, "questionNumber": 1 },
      "review": {
        "needsManualReview": false,
        "reasons": []
      },
      "detection": {
        "method": "underline-geometry-with-bold-fallback-note",
        "confidence": "high",
        "underlineMatches": ["b"],
        "notes": ["Correct answer detected from an underline path overlapping a single option line."]
      }
    }
  ]
}
```

## Extraction Strategy

The source PDF rule is: the correct answer is the option that is both bold and underlined.

This implementation uses a practical two-part strategy:

1. `pdfjs-dist` extracts machine-readable text items with positions.
2. The script scans PDF drawing operators for thin horizontal rectangles that align with option text rows.

Why this approach:

- the document exposes reliable text coordinates
- underline geometry is visible in the operator list
- bold metadata is not reliably preserved by `pdfjs-dist` for this file, so underline overlap is used as the automated fallback signal

The logic is intentionally isolated inside [`scripts/pdf-extract.ts`](/Users/anriakhaladze/Documents/New project/scripts/pdf-extract.ts) so you can tune:

- line grouping
- question and option regexes
- underline overlap tolerances
- manual-review rules

## Current Extraction Result

From the attached PDF:

- `206` questions were extracted
- `195` questions were auto-resolved and ready for the app
- `11` questions were flagged for manual review in `data/questions.json`

The live quiz excludes flagged questions until they are reviewed.

## Manual Review / Fallback Workflow

If some answers cannot be detected confidently:

1. Run `npm run extract:pdf -- "/path/to/new.pdf"`.
2. Open `data/questions.json`.
3. Search for `"needsManualReview": true`.
4. Compare the flagged entries with the PDF and set:
   - `correctAnswer`
   - `review.needsManualReview`
   - `review.reasons`
5. Save the JSON and restart the app if it is already running.

Suggested review rule:

- only mark a question resolved when exactly one option is visibly bold + underlined in the PDF

## App Rules Implemented

- Home screen with `Learning Mode` and `Exam Mode`
- Learning mode uses the full ready question set
- Exam mode samples 30 random ready questions
- Exam mode stops immediately on the 3rd wrong answer
- Progress indicator shown in both modes
- Restart and Return Home actions available during runs
- Session survives refresh through `localStorage`

## Notes and Limitations

- The extractor preserves wording from the PDF as closely as possible, but line reflow and PDF text segmentation can still require occasional cleanup.
- Because `pdfjs-dist` does not reliably expose bold styling for this file, the script currently trusts underline geometry as the automated detection signal and flags uncertain cases for review.
- The PDF parser emits some font warnings while extracting this file; extraction still completes successfully.
