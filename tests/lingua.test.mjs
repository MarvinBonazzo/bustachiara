/* Italiano e inglese: la lingua cambia solo quello che si legge, mai i numeri né il riconoscimento. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const lingua = read('../src/lingua.js');

// 1. Quale lingua: prima il link, poi l'ultima scelta, poi il browser.
function scelta({ link = '', salvata = null, browser = 'it-IT', memoriaChiusa = false }) {
  const pagina = { documentElement: {}, querySelectorAll: () => [], querySelector: () => ({}) };
  const context = vm.createContext({
    URL, URLSearchParams, document: pagina, navigator: { language: browser }, location: { search: link },
    localStorage: { getItem: () => { if (memoriaChiusa) throw new Error('chiusa'); return salvata; } },
  });
  vm.runInContext(lingua + '\nthis.esito = LINGUA;', context);
  assert.equal(pagina.documentElement.lang, context.esito, 'la pagina dichiara la sua lingua');
  return context.esito;
}
assert.equal(scelta({}), 'it');
assert.equal(scelta({ browser: 'en-GB' }), 'en');
assert.equal(scelta({ browser: 'fr-FR' }), 'en', 'chi non usa l’italiano vede l’inglese');
assert.equal(scelta({ browser: 'en-US', salvata: 'it' }), 'it');
assert.equal(scelta({ salvata: 'it', link: '?lang=en' }), 'en');
assert.equal(scelta({ salvata: 'xx', link: '?lang=boh' }), 'it', 'i valori sconosciuti non contano');
assert.equal(scelta({ browser: 'en-US', memoriaChiusa: true }), 'en');

// 2. Le stesse voci lette nelle due lingue: stesso nome interno, stessa colonna, stessa sicurezza.
function motore(codice) {
  const context = vm.createContext({ console });
  vm.runInContext(lingua.replace("return 'it'; // le prove senza browser", `return '${codice}';`), context);
  for (const file of ['cnel-index', 'parser-sectors', 'data', 'parser', 'checks']) vm.runInContext(read(`../src/${file}.js`), context);
  vm.runInContext('this.D = { LINGUA, classificaVoce, VOCI_CODICI, VOCI_PATTERN, NOMI_SEMPLICI, VOCI_SEMANTICHE, parserSectorVoiceHints, FISCO, GLOSSARIO, CONSIGLI, LEGGE, FONTI, nomeVoce, fraseLettore, eseguiControlli };', context);
  assert.equal(context.D.LINGUA, codice);
  return context.D;
}
const it = motore('it'), en = motore('en');
const voci = [
  { descrizione: 'Retribuzione ordinaria', competenza: 1600 }, { descrizione: 'Contributo INPS', trattenuta: 147 },
  { descrizione: 'Ritenute IRPEF', trattenuta: 153 }, { descrizione: 'Straordinario 25%', competenza: 200, rifQta: 8, rifUnita: 'ORE' },
  { descrizione: 'Voce mai vista XYZ', trattenuta: 3 }, { descrizione: '', competenza: 5 }, { codice: 'F09110', descrizione: 'Addizionale regionale', trattenuta: 35 },
];
for (const voce of voci) {
  const a = it.classificaVoce(voce, 2026), b = en.classificaVoce(voce, 2026);
  for (const campo of ['nome', 'cat', 'confidenza', 'daVerificare', 'sconosciuta', 'semplice']) assert.equal(b[campo], a[campo], `${voce.descrizione}: ${campo}`);
  for (const campo of ['cosa', 'controlla']) assert.notEqual(b[campo], a[campo], `${voce.descrizione}: ${campo} non tradotto`);
}

// 3. Ogni nome che l'app può mostrare ha la sua versione inglese.
const nomi = [...Object.values(en.VOCI_CODICI).map(v => v.nome), ...en.VOCI_PATTERN.flatMap(v => [v.nome, v.semplice]),
  ...Object.values(en.NOMI_SEMPLICI), ...en.VOCI_SEMANTICHE.map(v => v[0]), ...en.parserSectorVoiceHints().map(h => h.name),
  'Ore lavorate', 'Giorni lavorati', 'Stipendio del mese', 'Pezzo di tredicesima', 'Pezzo di quattordicesima', 'Riga senza descrizione'].filter(Boolean);
const uguali = new Set(['IRPEF', 'Fringe benefit']);
for (const nome of new Set(nomi)) {
  assert.equal(it.nomeVoce(nome), nome);
  if (!uguali.has(nome)) assert.notEqual(en.nomeVoce(nome), nome, `manca il nome inglese di “${nome}”`);
}
assert.equal(en.nomeVoce('Voce aziendale XYZ'), 'Voce aziendale XYZ', 'un nome sconosciuto resta come sul cedolino');
assert.equal(en.nomeVoce('constructor'), 'constructor');

// 4. I numeri di legge sono gli stessi nelle due lingue.
for (const anno of Object.keys(it.FISCO)) for (const [chiave, soglia] of Object.entries(it.FISCO[anno].soglie)) {
  const altra = en.FISCO[anno].soglie[chiave];
  assert.deepEqual(String(altra.v).match(/\d[\d.,/]*/g), String(soglia.v).match(/\d[\d.,/]*/g), `${anno} ${chiave}`);
  assert.equal(altra.fonte, soglia.fonte);
}
for (const chiave of Object.keys(it.FONTI)) assert.equal(en.FONTI[chiave].url, it.FONTI[chiave].url);
for (const chiave of Object.keys(it.GLOSSARIO)) assert.notEqual(en.GLOSSARIO[chiave].testo, it.GLOSSARIO[chiave].testo, `glossario: ${chiave}`);

// 5. I messaggi del lettore: tradotti quando si mostrano, intatti in italiano.
const messaggi = [...read('../src/parser.js').matchAll(/warnings\.(?:push|unshift)\('((?:[^'\\]|\\.)*)'\)/g)].map(m => m[1].replace(/\\'/g, "'"));
assert.ok(messaggi.length >= 4, 'messaggi del lettore non trovati');
for (const frase of messaggi) {
  assert.equal(it.fraseLettore(frase), frase);
  assert.notEqual(en.fraseLettore(frase), frase, `manca l’inglese di: ${frase}`);
}
assert.equal(en.fraseLettore('Non ho capito queste righe: A, B e altre 2. Se sono soldi dati o tolti, aggiungile alle voci.'),
  'I didn’t understand these rows: A, B and 2 more. If they are money given or taken off, add them to the items.');

// 6. I controlli automatici danno lo stesso esito.
const busta = { periodo: { mese: 11, anno: 2026, label: 'Novembre 2026' }, azienda: {}, dipendente: {}, ccnl: {}, elementi: {}, ratei: {}, tfr: {}, orario: {}, derivati: {},
  voci: voci.slice(0, 3), totali: { competenze: 1600, trattenute: 300, netto: 1310 } };
const esiti = motore => motore.eseguiControlli(structuredClone(busta), null, []);
const a = esiti(it), b = esiti(en);
assert.ok(a.length > 2);
assert.deepEqual([...b.map(f => f.livello)], [...a.map(f => f.livello)]);
b.forEach((f, i) => assert.notEqual(f.titolo, a[i].titolo));

console.log('OK lingua');
