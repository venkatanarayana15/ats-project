const fs = require('fs');
const path = require('path');
const mammoth = require('mammoth');
const { PDFParse } = require('pdf-parse');

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

function isAllowedFile(filename) {
  const ext = path.extname(filename || '').toLowerCase();
  return ['.pdf', '.docx', '.doc', '.txt'].includes(ext);
}

async function parsePdf(buffer) {
  const parser = new PDFParse({ data: buffer });
  await parser.load();
  const result = await parser.getText();
  // result: { pages: [{ text, num }], text, total }
  if (typeof result === 'string') return result;
  if (result && Array.isArray(result.pages)) {
    return result.pages.map((p) => (typeof p === 'string' ? p : p.text || '')).join('\n');
  }
  return String(result && result.text || '');
}

async function extractTextFromBuffer(buffer, filename) {
  const ext = path.extname(filename || '').toLowerCase();
  if (ext === '.pdf') {
    return (await parsePdf(buffer)).trim();
  }
  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ buffer });
    return (result.value || '').trim();
  }
  if (ext === '.txt' || ext === '.doc') {
    return buffer.toString('utf8').replace(/^\uFEFF/, '').trim();
  }
  throw new Error('Unsupported file type');
}

async function extractTextFromFile(filePath, filename) {
  const buffer = fs.readFileSync(filePath);
  return extractTextFromBuffer(buffer, filename);
}

module.exports = { extractTextFromBuffer, extractTextFromFile, isAllowedFile, MAX_SIZE };
