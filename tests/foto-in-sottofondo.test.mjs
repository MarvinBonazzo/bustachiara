/* Leggere una foto non deve bloccare lo schermo, e la barra non deve mai tornare indietro. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const ui = read('../src/ui.js');
const between = (start, end) => {
  const from = ui.indexOf(start), to = ui.indexOf(end, from);
  assert.ok(from >= 0 && to > from, `blocco UI non trovato: ${start}`);
  return ui.slice(from, to);
};
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// 1. Le tre letture: avanzamento sempre crescente, terza lettura in parallelo quando è in sottofondo.
async function run({ background, specialistFails = false }) {
  const events = [], fractions = [];
  const context = {
    console, Promise, Math,
    localThresholdCanvas: canvas => canvas, mergeOcrPasses: first => Object.assign({}, first),
    ocrData: async (canvas, status, mode) => {
      events.push(`inizio-${mode}`);
      for (const part of [0, .5, 1]) { status('leggo la foto…', part); await wait(2); }
      events.push(`fine-${mode}`);
      return { words: [], mode };
    },
    AiOcr: {
      background,
      recognize: async (canvas, status) => {
        events.push('inizio-terza');
        for (const part of [.1, .6, 1]) { status('terza', part); await wait(3); }
        if (specialistFails) throw new Error('offline');
        events.push('fine-terza');
        return { words: [] };
      },
      mergeSpecialist: base => Object.assign({}, base),
    },
  };
  vm.createContext(context);
  vm.runInContext(read('../src/lingua.js'), context);
  vm.runInContext(between('async function ocrDataMulti', '/* Converte le parole OCR') + '\nthis.run = ocrDataMulti;', context);
  const messages = [];
  const result = await context.run({}, (message, fraction) => { fractions.push(fraction); if (message !== messages.at(-1)) messages.push(message); });
  return { events, fractions, result, messages };
}
for (const options of [{ background: true }, { background: false }, { background: true, specialistFails: true }]) {
  const { fractions, result } = await run(options);
  assert.ok(result._primaryResult && result._secondaryResult, 'le due letture Tesseract devono sempre restare');
  assert.equal(Boolean(result._specialistResult), !options.specialistFails);
  assert.ok(fractions.every(value => value >= 0 && value <= 1));
  assert.equal(fractions.some((value, index) => index && value < fractions[index - 1] - 1e-9), false, `la barra torna indietro: ${fractions.map(value => value.toFixed(2)).join(' ')}`);
  assert.ok(fractions.at(-1) > .95, 'alla fine la barra deve essere piena');
}
assert.ok((await run({ background: true })).messages.length <= 3, 'i messaggi non devono alternarsi di continuo');
const parallel = (await run({ background: true })).events;
assert.ok(parallel.indexOf('inizio-terza') < parallel.indexOf('fine-3'), 'in sottofondo la terza lettura parte insieme alla prima');
const serial = (await run({ background: false })).events;
assert.ok(serial.indexOf('inizio-terza') > serial.indexOf('fine-6'), 'senza worker le letture restano in fila, per non bloccare tutto');

// 2. Il messaggio di avanzamento è quello della lettura in corso, non della prima.
assert.match(ui, /logger: m => OCR\.status/, 'il lettore non deve conservare l’avanzamento della prima foto');

// 3. Protocollo con il worker: avanzamento, risultato, e ripiego se il worker non parte.
async function recognizeWith(WorkerStub) {
  const messages = [];
  const context = { console: { info() {} }, URL, Promise, Uint8Array, Int32Array, Float32Array, OffscreenCanvas: class {}, Worker: WorkerStub,
    document: { baseURI: 'https://app.test/' }, createImageBitmap: async source => ({ source, close() {} }) };
  vm.createContext(context);
  vm.runInContext(read('../src/ai-ocr.js') + '\nthis.AiOcr = AiOcr;', context);
  const result = await context.AiOcr.recognize({ width: 10, height: 10 }, (message, fraction) => messages.push([message, fraction])).catch(error => error);
  return { result, messages, background: context.AiOcr.background };
}
const good = await recognizeWith(class {
  constructor(url) { assert.equal(String(url), 'https://app.test/ai-worker.js'); }
  postMessage(data) {
    queueMicrotask(() => {
      this.onmessage({ data: { id: data.id, avanzamento: ['individuo le righe…', .4] } });
      this.onmessage({ data: { id: data.id, esito: { text: 'NETTO', words: [{ text: 'NETTO' }] } } });
    });
  }
});
assert.equal(good.background, true); assert.equal(good.result.text, 'NETTO'); assert.equal(good.messages[0][1], .4);
const broken = await recognizeWith(class { postMessage() { queueMicrotask(() => this.onerror({ message: 'bloccato' })); } terminate() {} });
assert.ok(broken.result && /document|script|ONNX|runtime|createElement|scripts/i.test(String(broken.result.message)), 'se il worker non parte si ripiega sulla lettura in pagina');

console.log('OK — foto in sottofondo: barra sempre avanti, terza lettura in parallelo, ripiego sicuro');
