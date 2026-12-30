#!/usr/bin/env node
/* Assembla la PWA: un index.html autonomo più il lettore di foto in file separati,
   così chi apre un PDF non scarica anche l'OCR.
   Uso: node build.mjs [cartella di destinazione, predefinita pwa/] */
import { copyFileSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const ROOT = dirname(fileURLToPath(import.meta.url));
const src = (f) => join(ROOT, 'src', f);
const vend = (f) => join(ROOT, 'vendor', f);
const OCR_FILES = ['tesseract.min.js', 'tesseract-worker.min.js', 'tesseract-core-simd-lstm.wasm.js', 'ita.traineddata.gz'];

const jsSafe = (s) => s.replace(/<\/script/gi, '<\\/script');
const b64 = (f) => readFileSync(f).toString('base64');

/* Impronta del contenuto: cambia da sola quando cambia l'app. */
export function appVersion(...contents) {
  const hash = createHash('sha256');
  for (const content of contents) hash.update(content);
  return hash.digest('hex').slice(0, 8);
}

function build(out) {
  let html = readFileSync(src('template.html'), 'utf8');
  const parts = {
    '/*__CSS__*/': readFileSync(src('app.css'), 'utf8'),
    '__APP_ICON_B64__': b64(join(ROOT, 'pwa', 'icons', 'icon-192.png')),
    '/*__PDF_JS__*/': jsSafe(readFileSync(vend('pdf.min.js'), 'utf8')),
    '__PDF_WORKER_B64__': b64(vend('pdf.worker.min.js')),
    '/*__LINGUA__*/': jsSafe(readFileSync(src('lingua.js'), 'utf8')),
    '/*__CNEL_INDEX__*/': jsSafe(readFileSync(src('cnel-index.js'), 'utf8')),
    '/*__PARSER_SECTORS__*/': jsSafe(readFileSync(src('parser-sectors.js'), 'utf8')),
    '/*__DATA__*/': jsSafe(readFileSync(src('data.js'), 'utf8')),
    '/*__PARSER__*/': jsSafe(readFileSync(src('parser.js'), 'utf8')),
    '/*__CHECKS__*/': jsSafe(readFileSync(src('checks.js'), 'utf8')),
    '/*__AI_OCR__*/': jsSafe(readFileSync(src('ai-ocr.js'), 'utf8')),
    '/*__UI__*/': jsSafe(readFileSync(src('ui.js'), 'utf8')),
  };
  for (const [token, content] of Object.entries(parts)) {
    if (!html.includes(token)) { console.error('Token mancante nel template:', token); process.exit(1); }
    html = html.split(token).join(content);
  }
  mkdirSync(join(out, 'ocr'), { recursive: true });
  writeFileSync(join(out, 'index.html'), html);
  for (const file of OCR_FILES) copyFileSync(vend(file), join(out, 'ocr', file));
  copyFileSync(src('ai-ocr.js'), join(out, 'ai-worker.js')); // terza lettura, fuori dallo schermo

  // Le versioni delle cache nascono dal contenuto: ogni modifica raggiunge chi ha
  // già installato l'app, mentre il lettore di foto si riscarica solo se cambia davvero.
  const ai = join(ROOT, 'pwa', 'ai');
  const ocrVersion = appVersion(...OCR_FILES.map((file) => readFileSync(vend(file))),
    ...readdirSync(ai).filter((file) => !file.endsWith('.md')).sort().map((file) => readFileSync(join(ai, file))));
  const sw = readFileSync(join(ROOT, 'pwa', 'sw.js'), 'utf8')
    .replace(/(const CACHE = 'bustachiara-v\d+-)[a-z0-9-]+'/, `$1${appVersion(html)}'`)
    .replace(/(const OCR_CACHE = 'bustachiara-ocr-)[a-z0-9-]+'/, `$1${ocrVersion}'`);
  writeFileSync(join(out, 'sw.js'), sw);
  const size = statSync(join(out, 'index.html')).size;
  console.log('OK →', join(out, 'index.html'), (size / 1048576).toFixed(1), 'MB (PWA)');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) build(resolve(process.argv[2] || join(ROOT, 'pwa')));
