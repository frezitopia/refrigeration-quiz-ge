import path from 'node:path';
import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs';

const pdfPath = process.argv[2] ?? '/Users/anriakhaladze/Downloads/1692.pdf';
const absolutePath = path.resolve(pdfPath);

const task = getDocument(absolutePath);
const pdf = await task.promise;

for (let pageNumber = 1; pageNumber <= Math.min(pdf.numPages, 3); pageNumber += 1) {
  const page = await pdf.getPage(pageNumber);
  const text = await page.getTextContent();
  const operatorList = await page.getOperatorList();

  console.log(`\n=== PAGE ${pageNumber} ===`);
  console.log(`items=${text.items.length}`);
  console.log('sample text items:');

  for (const item of text.items.slice(0, 30)) {
    if (!('str' in item)) {
      continue;
    }

    console.log(
      JSON.stringify({
        str: item.str,
        dir: item.dir,
        fontName: item.fontName,
        hasEOL: item.hasEOL,
        transform: item.transform,
        width: item.width,
        height: item.height,
      }),
    );
  }

  let lineOps = 0;
  for (const fn of operatorList.fnArray) {
    if (fn === OPS.constructPath || fn === OPS.stroke) {
      lineOps += 1;
    }
  }

  console.log(`operatorCount=${operatorList.fnArray.length} lineRelatedOps=${lineOps}`);
}
