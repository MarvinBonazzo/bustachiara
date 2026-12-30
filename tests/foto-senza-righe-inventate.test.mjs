/* Dalla foto non devono nascere righe che sul cedolino non ci sono. Solo dati inventati. */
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
const context = vm.createContext({ console });
for (const file of ['lingua', 'cnel-index', 'parser-sectors', 'parser', 'data']) vm.runInContext(read(`../src/${file}.js`), context);
vm.runInContext('const esc = v => String(v); const recSorted = () => [];\n' + between('function getPath', 'function setPath') + between('function setPath', '\n}\n') + '\n}\n'
  + between('function aliasKey', '/* Impara il formato') + between('/* ---------- spiegazione voci', '/* ---------- navigazione')
  + between('function scoreEstrazione', '/* Pipeline completa:')
  + '\nthis.D = { Parser, unisci: unisciEstrazioniMultiple, unisciDue: unisciEstrazioni, controlloUtileVoce };', context);
const { Parser, unisci, unisciDue, controlloUtileVoce } = context.D;
const amounts = record => Array.from(record.voci, v => [v.descrizione, v.competenza ?? null, v.trattenuta ?? null]);

// Il testo come esce dalla lettura di una foto, parola per parola.
const ROWS = [
  [['CEDOLINO', 5], ['PAGA', 60], ['OTTOBRE', 95], ['2026', 150]],
  [['AZIENDA FANTASIA S.R.L.', 5], ['Codice', 180], ['CNEL', 220], ['H052', 255]],
  [['DIPENDENTE: PERSONA INVENTATA', 5], ['Livello', 190], ['4', 235]],
  [['CODICE', 5], ['DESCRIZIONE', 55], ['IMPORTO BASE', 255], ['RIFERIMENTO', 345], ['TRATTENUTE', 430], ['COMPETENZE', 525]],
  [['0001', 8], ['RETRIBUZIONE ORDINARIA', 55], ['10,00000', 270], ['160,00', 360], ['1.600,00', 545]],
  [['0030', 8], ['STRAORDINARIO', 55], ['25%', 135], ['12,50000', 270], ['4,00', 370], ['50,00', 555]],
  [['0900', 8], ['CONTRIBUTO IVS', 55], ['1.650,00', 270], ['9,19', 370], ['151,64', 450]],
  [['TOTALE COMPETENZE', 55], ['1.650,00', 545]], [['TOTALE TRATTENUTE', 55], ['151,64', 450]], [['NETTO IN BUSTA', 55], ['1.498,36', 545]],
];
const items = ROWS.flatMap((row, index) => row.map(([str, x]) => ({ str, x, y: 700 - index * 20, w: str.length * 5.2, h: 9 })));
const text = ROWS.map(row => row.map(([str]) => str).join(' ')).join('\n');
const expected = [['RETRIBUZIONE ORDINARIA', 1600, null], ['STRAORDINARIO 25%', 50, null], ['CONTRIBUTO IVS', null, 151.64]];
const photo = () => unisciDue(Parser.parsePdfPages([items], { source: 'ocr-prova', pageSizes: [{ width: 600, height: 800 }] }), Parser.parseFreeText(text));
assert.deepEqual(amounts(photo().record), expected, 'anno, livello e doppioni non sono soldi');
assert.deepEqual(amounts(unisci([photo(), photo(), photo()]).record), expected, 'tre letture uguali non moltiplicano le righe');

// Una lettera storta non crea una seconda riga.
const make = voci => ({ record: Object.assign(Parser.parseFreeText('').record, { voci: voci.map(([descrizione, competenza, extra]) => Object.assign({ codice: '', descrizione, base: null, rifQta: null, rifUnita: '', competenza, trattenuta: null, meta: { source: 'coordinate', confidence: .9 } }, extra)) }), warnings: [] });
assert.equal(unisci([make([['Retribuzione ordinaria', 1600]]), make([['Retnbuzione ordinana', 1600]])]).record.voci.length, 1);

// Due cifre diverse per la stessa riga: una riga sola; decide la maggioranza, altrimenti si segnala.
const majority = unisci([make([['Premio presenza', 80]]), make([['Premio presenza', 60]]), make([['Premio presenza', 60]])]).record.voci;
assert.equal(majority.length, 1); assert.equal(majority[0].competenza, 60); assert.doesNotMatch(controlloUtileVoce(majority[0]), /lettur/i);
const doubt = unisci([make([['Premio presenza', 80]]), make([['Premio presenza', 60]])]).record.voci;
assert.equal(doubt.length, 1); assert.match(controlloUtileVoce(doubt[0]), /letture.*(?:60,00|80,00)/i, 'il dubbio va detto');
// Se il conto della riga torna, quella lettura vale di più.
const proven = unisci([make([['Premio ore', 80]]), make([['Premio ore', 60, { base: 10, rifQta: 6 }]])]).record.voci;
assert.equal(proven[0].competenza, 60);

// Righe davvero diverse restano tutte: percentuali, lati e nomi simili non si fondono.
const keep = [['Straordinario 25%', 50], ['Straordinario 50%', 30], ['Addizionale regionale', 20], ['Addizionale comunale', 20], ['Ferie godute', 80], ['Feste godute', 80]];
assert.equal(unisci([make(keep), make(keep)]).record.voci.length, 6);
assert.equal(unisci([make(keep.slice(0, 1)), make(keep)]).record.voci.length, 6, 'una riga vista da una sola lettura non si perde');
console.log('OK — dalla foto nessuna riga inventata, doppia o nascosta');
