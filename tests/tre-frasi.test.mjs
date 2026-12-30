/* "Il tuo mese in 3 frasi": quanto è arrivato, dove è andato il resto, cosa è cambiato o va controllato. */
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
const context = vm.createContext({ console, archive: [] });
for (const file of ['lingua', 'cnel-index', 'parser-sectors', 'parser', 'data']) vm.runInContext(read(`../src/${file}.js`), context);
vm.runInContext(
  'const esc = value => String(value == null ? "" : value); const recSorted = () => archive; const aliasKey = value => String(value || "").toUpperCase();\n'
  + between('function fontiHTML', '/* ---------- archivio locale') + between('/* ---------- spiegazione voci', '/* ---------- navigazione')
  + between('const isOre = ', 'function renderRiassunto') + '\nthis.frasi = meseInTreFrasi;', context);

const voce = (descrizione, lato, importo, extra = {}) => Object.assign({ descrizione, [lato]: importo, meta: { confidence: .9 } }, extra);
const busta = (id, mese, voci, totali) => ({ id, periodo: { mese, anno: 2026 }, azienda: { nome: 'FANTASIA' }, documento: { tipo: 'ordinario' }, voci, totali, derivati: {}, meta: {} });
const settembre = busta('a', 9, [voce('Retribuzione ordinaria', 'competenza', 1600), voce('Contributo INPS', 'trattenuta', 147), voce('Ritenute IRPEF', 'trattenuta', 153)], { competenze: 1600, trattenute: 300, netto: 1300 });
const ottobre = busta('b', 10, [voce('Retribuzione ordinaria', 'competenza', 1600), voce('Straordinario 25%', 'competenza', 200), voce('Contributo INPS', 'trattenuta', 165), voce('Ritenute IRPEF', 'trattenuta', 185)], { competenze: 1800, trattenute: 350, netto: 1450 });
context.archive = [settembre, ottobre];

const first = context.frasi(settembre, []);
assert.equal(first.length, 3, JSON.stringify(first));
assert.match(first[0], /1\.300,00 €/);
assert.match(first[1], /300,00 €/); assert.match(first[1], /1\.600,00 €/);
assert.match(first[2], /controlli/i, 'senza un mese prima, la terza frase parla dei controlli');

const second = context.frasi(ottobre, []);
assert.equal(second.length, 3);
assert.match(second[2], /150,00 € in più/); assert.match(second[2], /settembre/); assert.match(second[2], /straordinari/i, 'spiega quale voce ha cambiato il mese');

// Un problema serio ha la precedenza sul confronto.
assert.match(context.frasi(ottobre, [{ livello: 'alert', titolo: 'Il netto NON quadra' }])[2], /controll/i);

// Senza dati non si inventa: meno frasi, mai numeri a caso.
const empty = context.frasi(busta('c', 1, [], {}), []);
assert.ok(empty.length <= 1); assert.doesNotMatch(empty.join(' '), /—|NaN|undefined|0,00/);
// Se il confronto non si spiega con una voce chiara, non si tira a indovinare.
const novembre = busta('d', 11, [voce('Retribuzione ordinaria', 'competenza', 1600)], { competenze: 1600, trattenute: 300, netto: 1300 });
context.archive = [ottobre, novembre];
const third = context.frasi(novembre, []);
assert.match(third[2], /150,00 € in meno/); assert.match(third[2], /straordinari/i, 'anche una voce che manca spiega la differenza');
const dicembre = busta('e', 12, [voce('Retribuzione ordinaria', 'competenza', 1600)], { competenze: 1600, trattenute: 320, netto: 1280 });
context.archive = [novembre, dicembre];
assert.doesNotMatch(context.frasi(dicembre, [])[2], /soprattutto/);

for (const sentence of [...first, ...second, ...third]) assert.ok(sentence.replace(/<[^>]+>/g, '').split(/\s+/).length <= 32, `frase lunga: ${sentence}`);
assert.match(between('function renderRiassunto', 'function vociHTML'), /meseInTreFrasi\(r, findings\)/);
console.log('OK — il mese in 3 frasi: netto, dove va il resto, cosa è cambiato');
