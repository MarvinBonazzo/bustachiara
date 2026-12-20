/* Prima apertura leggera, foto comunque utilizzabili offline, aggiornamenti che arrivano a tutti. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import vm from 'node:vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const out = mkdtempSync(join(tmpdir(), 'bustachiara-build-'));
try {
  execFileSync(process.execPath, [join(ROOT, 'build.mjs'), out]);
  const html = readFileSync(join(out, 'index.html'), 'utf8');
  const weight = gzipSync(html).length;
  assert.ok(weight < 1_000_000, `la prima apertura pesa ${(weight / 1e6).toFixed(2)} MB: deve restare sotto 1 MB`);
  assert.doesNotMatch(html, /__[A-Z0-9_]+__/, 'segnaposto della build non sostituiti');

  // Il lettore di foto vive accanto alla pagina, non dentro.
  const sw = readFileSync(join(out, 'sw.js'), 'utf8');
  const list = name => [...sw.match(new RegExp(`const ${name} = \\[([^\\]]+)\\]`))[1].matchAll(/'([^']+)'/g)].map(match => match[1]);
  const ocrAssets = list('OCR_ASSETS');
  assert.equal(ocrAssets.length, 4);
  for (const asset of ocrAssets) assert.ok(existsSync(join(out, asset)), `${asset} manca nella build`);
  assert.equal(list('ASSETS').some(asset => /ocr\/|ai\//.test(asset)), false, 'i file per le foto non devono rallentare l’installazione');
  assert.equal(list('ASSETS').includes('./index.html'), false, 'la pagina non va scaricata due volte');

  // La versione nasce dal contenuto: nessuno deve ricordarsi di cambiarla.
  const version = source => source.match(/const CACHE = '([^']+)'/)[1];
  assert.match(version(sw), /^bustachiara-v\d+-[0-9a-f]{8}$/);
  const { appVersion } = await import(new URL('../build.mjs', import.meta.url));
  assert.notEqual(appVersion(html), appVersion(html + ' '), 'un contenuto diverso deve produrre una versione diversa');
  assert.ok(version(sw).endsWith(appVersion(html)));

  // Service worker in un ambiente simulato.
  const stores = new Map(), handlers = {}, network = [];
  const key = request => new URL(typeof request === 'string' ? request : request.url, 'https://app.test/').pathname;
  const open = async name => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name);
    return {
      match: async request => store.get(key(request)), put: async (request, response) => { store.set(key(request), response); },
      add: async request => { store.set(key(request), await context.fetch(request)); },
      addAll: async requests => { for (const request of requests) store.set(key(request), await context.fetch(request)); },
    };
  };
  let online = true;
  const context = {
    URL, Promise, console, location: { origin: 'https://app.test' },
    Request: class { constructor(url, options) { this.url = new URL(url, 'https://app.test/').href; Object.assign(this, options); } },
    self: { addEventListener: (type, handler) => { handlers[type] = handler; }, skipWaiting: async () => {}, clients: { claim: async () => {} } },
    caches: {
      open, keys: async () => [...stores.keys()], delete: async name => stores.delete(name),
      match: async request => { for (const store of stores.values()) if (store.has(key(request))) return store.get(key(request)); return undefined; },
    },
    fetch: async request => { if (!online) throw new Error('offline'); network.push(key(request)); return { ok: true, clone() { return this; }, path: key(request) }; },
  };
  vm.createContext(context);
  vm.runInContext(sw, context);
  const run = async (type, event = {}) => { const waits = []; handlers[type]({ waitUntil: promise => waits.push(promise), ...event }); await Promise.all(waits); };
  const request = async (path, mode = 'no-cors') => {
    let answer; handlers.fetch({ request: { method: 'GET', mode, url: `https://app.test${path}` }, respondWith: promise => { answer = promise; } });
    return answer;
  };

  stores.set('bustachiara-v18-controlla-dati', new Map([['/vecchio', {}]]));
  await run('install');
  assert.equal(network.filter(path => path === '/').length, 1);
  assert.equal(network.some(path => path.startsWith('/ocr/')), false, 'l’installazione non deve aspettare il lettore di foto');
  await run('activate');
  assert.equal(stores.has('bustachiara-v18-controlla-dati'), false);

  await run('message', { data: 'scarica-ocr' });
  for (const asset of ocrAssets) assert.ok(network.includes(key(asset)), `${asset} non scaricato in sottofondo`);
  const downloads = network.length;
  await run('message', { data: 'scarica-ocr' });
  assert.equal(network.length, downloads, 'il lettore di foto non va riscaricato a ogni apertura');

  await request('/ai/modello.onnx');
  online = false;
  for (const path of ['/', ...ocrAssets.map(key), '/ai/modello.onnx']) assert.equal((await request(path)).path, path, `${path} non disponibile offline`);
  assert.equal((await request('/qualunque', 'navigate')).path, '/', 'offline ogni pagina apre l’app');

  // Un aggiornamento dell'app non butta via i 20 MB del lettore di foto.
  const ocrStore = [...stores.keys()].find(name => name.startsWith('bustachiara-ocr-'));
  assert.ok(ocrStore);
  vm.runInContext('', context);
  await run('activate');
  assert.ok(stores.has(ocrStore), 'l’aggiornamento ha cancellato il lettore di foto');
  console.log(`OK — prima apertura ${(weight / 1000).toFixed(0)} kB compressi; foto offline e versione automatica`);
} finally { rmSync(out, { recursive: true, force: true }); }

// Gli aggiornamenti automatici del CNEL devono anche essere pubblicati.
const workflow = readFileSync(new URL('../.github/workflows/update-cnel.yml', import.meta.url), 'utf8');
assert.match(workflow, /gh workflow run deploy-pages\.yml/);
assert.match(workflow, /actions: write/);
