/* Cedolini semplici: nessuna tabella codice/descrizione, solo "etichetta … importo".
   Tutti i dati sono inventati. Ogni riga deve essere letta, dal lato giusto, e i
   dati di calcolo non devono diventare denaro. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context = { console };
vm.createContext(context);
for (const file of ['lingua', 'cnel-index', 'parser-sectors', 'parser', 'data']) {
  vm.runInContext(readFileSync(new URL(`../src/${file}.js`, import.meta.url), 'utf8'), context);
}
vm.runInContext('this.P = Parser;', context);
const Parser = context.P;

const page = rows => rows.flatMap(([y, cells]) => cells.map(([x, str]) => ({ str, x, y, w: Math.max(8, str.length * 4.5) })));
const TOTALS = { competenze: '2.000,00', trattenute: '500,00', netto: '1.500,00' };
function read(rows, mode, totals = TOTALS) {
  if (mode === 'testo') {
    return Parser.parseFreeText(['CEDOLINO PAGA OTTOBRE 2026', ...rows.map(row => row.join(' ')),
      `TOTALE COMPETENZE ${totals.competenze}`, `TOTALE TRATTENUTE ${totals.trattenute}`, `NETTO IN BUSTA ${totals.netto}`].join('\n')).record;
  }
  return Parser.parsePdfPages([page([
    [800, [[30, 'CEDOLINO PAGA OTTOBRE 2026']]],
    ...rows.map((row, index) => [700 - index * 20, row.map((text, column) => [column === 0 ? 30 : 500 - (row.length - 1 - column) * 90, text])]),
    [200, [[400, 'TOTALE COMPETENZE'], [550, totals.competenze]]],
    [180, [[400, 'TOTALE TRATTENUTE'], [550, totals.trattenute]]],
    [160, [[400, 'NETTO IN BUSTA'], [550, totals.netto]]],
  ])]).record;
}

const CREDITS = ['Stipendio base', 'Straordinario', 'Straordinari feriali', 'Indennità di turno', "Indennita' di cassa", 'Festività', 'Lavoro notturno',
  'Maggiorazione domenicale', 'Premio presenza', 'Malattia', 'Indennità malattia INPS', 'Indennità maternità INPS', 'Arretrati contrattuali', 'Rimborso spese',
  'Rimborso 730', 'Conguaglio IRPEF a credito', 'Permesso sindacale', 'Tredicesima mensilità', 'Trattamento integrativo', 'Anticipo TFR'];
const DEDUCTIONS = ['Contributi previdenziali', 'Ritenute fiscali', 'Contributo INPS', 'Addizionale regionale', 'Addizionale comunale saldo',
  'Cessione quinto stipendio', 'Pignoramento stipendio', 'Trattenuta anticipo stipendio', 'Recupero anticipo stipendio', 'Trattenuta mensa', 'Quota sindacale',
  'Conguaglio IRPEF a debito', 'Trattenuta 730', 'Imposta sostitutiva', 'Fondo pensione', 'Permesso non retribuito', 'Sciopero',
  'Recupero trattamento integrativo', 'Rata restituzione trattamento integrativo'];

const errors = [];
let checks = 0;
for (const mode of ['coordinate', 'testo']) {
  for (const [labels, side, other] of [[CREDITS, 'competenza', 'trattenuta'], [DEDUCTIONS, 'trattenuta', 'competenza']]) {
    for (const label of labels) {
      checks++;
      const voices = read([[label, '123,45']], mode).voci.filter(voice => voice.competenza != null || voice.trattenuta != null);
      if (!voices.length) errors.push(`${mode}: “${label}” persa`);
      else if (voices.length > 1) errors.push(`${mode}: “${label}” duplicata`);
      else if (voices[0][other] != null || voices[0][side] !== 123.45) errors.push(`${mode}: “${label}” dal lato sbagliato`);
    }
  }
}
assert.deepEqual(errors, [], `righe senza tabella lette male (${errors.length}/${checks}):\n- ${errors.join('\n- ')}`);

// Dati di calcolo e saldi: non sono denaro dato o tolto.
for (const mode of ['coordinate', 'testo']) {
  for (const label of ['Imponibile IRPEF', 'Imponibile contributivo', 'IRPEF lorda', 'Detrazioni lavoro dipendente', 'Ferie residue', 'Permessi maturati']) {
    const money = read([['Stipendio base', '2.000,00'], [label, '123,45']], mode).voci
      .filter(voice => voice.competenza === 123.45 || voice.trattenuta === 123.45);
    assert.equal(money.length, 0, `${mode}: “${label}” non deve diventare un importo`);
  }
  const yearOnly = read([['Stipendio base', '2.000,00'], ['Addizionale regionale anno', '2025']], mode).voci;
  assert.equal(yearOnly.some(voice => voice.trattenuta === 2025 || voice.competenza === 2025), false, `${mode}: un anno non è un importo`);
}

// Quando il nome non basta, decidono i totali stampati; se non bastano nemmeno quelli, la riga resta segnalata.
for (const mode of ['coordinate', 'testo']) {
  const rows = [['Stipendio base', '1.900,00'], ['Mensa', '100,00'], ['Contributo INPS', '500,00']];
  const credit = read(rows, mode).voci.find(voice => /mensa/i.test(voice.descrizione));
  assert.equal(credit && credit.competenza, 100, `${mode}: i totali dicono che la mensa è una competenza`);
  const deduction = read([['Stipendio base', '2.000,00'], ['Mensa', '100,00'], ['Contributo INPS', '400,00']], mode)
    .voci.find(voice => /mensa/i.test(voice.descrizione));
  assert.equal(deduction && deduction.trattenuta, 100, `${mode}: i totali dicono che la mensa è una trattenuta`);
  const unclear = read([['Stipendio base', '1.500,00'], ['Mensa', '100,00']], mode).voci.find(voice => /mensa/i.test(voice.descrizione));
  assert.ok(unclear, `${mode}: riga ambigua persa`);
  assert.equal(unclear.meta.latoIncerto, true, `${mode}: una riga ambigua va segnalata, non data per certa`);
}

// Un nome mai visto: se i totali lo spiegano si usa, altrimenti si dichiara di non averlo capito.
{
  const known = read([['Stipendio base', '1.950,00'], ['Zeta speciale', '50,00'], ['Contributo INPS', '500,00']], 'coordinate').voci;
  assert.equal(known.find(voice => /zeta/i.test(voice.descrizione))?.competenza, 50);
  const result = Parser.parsePdfPages([page([
    [800, [[30, 'CEDOLINO PAGA OTTOBRE 2026']]], [700, [[30, 'Stipendio base'], [500, '1.500,00']]], [680, [[30, 'Zeta speciale'], [500, '77,00']]],
    [200, [[400, 'TOTALE COMPETENZE'], [550, '2.000,00']]], [180, [[400, 'TOTALE TRATTENUTE'], [550, '500,00']]], [160, [[400, 'NETTO IN BUSTA'], [550, '1.500,00']]],
  ])]);
  assert.equal(result.record.voci.some(voice => /zeta/i.test(voice.descrizione)), false, 'una riga non capita non va inventata');
  assert.ok(result.warnings.some(warning => /Zeta speciale 77,00/.test(warning)), 'una riga non capita va detta alla persona');
}

// Con una tabella vera sulla pagina il riconoscimento "a etichette" resta prudente:
// i riquadri riassuntivi non devono aggiungere righe economiche.
const withTable = Parser.parsePdfPages([page([
  [800, [[30, 'CEDOLINO PAGA OTTOBRE 2026']]],
  [700, [[30, 'CODICE'], [80, 'DESCRIZIONE'], [300, 'IMPORTO BASE'], [380, 'RIFERIMENTO'], [480, 'TRATTENUTE'], [560, 'COMPETENZE']]],
  [680, [[30, '0001'], [80, 'RETRIBUZIONE ORDINARIA'], [300, '10,00'], [380, '160,00'], [560, '1.600,00']]],
  [660, [[30, '0900'], [80, 'CONTRIBUTO INPS'], [300, '1.600,00'], [380, '9,19'], [480, '147,04']]],
  [400, [[30, 'RIEPILOGO'], [200, 'VALORI']]],
  [380, [[30, 'Contributi sociali'], [200, '147,04']]],
  [360, [[30, 'Straordinari annui'], [200, '350,00']]],
  [200, [[400, 'TOTALE COMPETENZE'], [550, '1.600,00']]],
  [180, [[400, 'TOTALE TRATTENUTE'], [550, '147,04']]],
  [160, [[400, 'NETTO IN BUSTA'], [550, '1.452,96']]],
])]).record;
assert.equal(withTable.voci.length, 2, `righe inventate dai riquadri: ${JSON.stringify(withTable.voci.map(voice => voice.descrizione))}`);

console.log(`OK — cedolini senza tabella: ${checks} etichette lette dal lato giusto`);
