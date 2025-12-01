import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import mammoth from 'mammoth/mammoth.browser';
import { parseResumeWithAI } from './aiService';

if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
}

const textDecoder = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;

async function extractPdfText(arrayBuffer) {
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  let text = '';
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const strings = content.items.map((item) => ('str' in item ? item.str : '')).join(' ');
    text += `${strings}\n`;
  }
  return text;
}

async function extractDocxText(arrayBuffer) {
  const { value } = await mammoth.extractRawText({ arrayBuffer });
  return value || '';
}

export async function parseResumeFile(file, settings) {
  if (!file) {
    throw new Error('No resume file provided.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const extension = file.name.split('.').pop()?.toLowerCase();
  let text = '';

  if (file.type === 'application/pdf' || extension === 'pdf') {
    text = await extractPdfText(arrayBuffer);
  } else if (extension === 'docx' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    text = await extractDocxText(arrayBuffer);
  } else if (file.type.startsWith('text/')) {
    if (!textDecoder) {
      throw new Error('Text decoding is not supported in this environment.');
    }
    text = textDecoder.decode(arrayBuffer);
  } else {
    throw new Error('Unsupported file type. Upload a PDF, DOCX, or TXT resume.');
  }

  if (!text.trim()) {
    throw new Error('Could not read any text from this resume file.');
  }

  const profile = await parseResumeWithAI({ resumeText: text, settings });
  return { text, profile };
}
