/* Ogni riga che sposta denaro deve comparire nella schermata Voci, dal lato della
   colonna in cui è stampata, qualunque sia il nome che le abbiamo dato. */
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

const context = { console };
vm.createContext(context);
for (const file of ['lingua', 'cnel-index', 'parser-sectors', 'parser', 'data']) vm.runInContext(read(`../src/${file}.js`), context);
vm.runInContext(
  'const esc = value => String(value == null ? "" : value); const recSorted = () => [];\n'
  + between('function fontiHTML', 'const TIPO_CEDOLINO')
  + between('/* ---------- spiegazione voci', '/* ---------- navigazione')
  + between('const isOre = ', 'function testoControlloSemplice')
  + between('/* Da dove viene la spiegazione', 'function renderDettaglioCompleto')
  + '\nthis.T = { Parser, vociHTML };',
  context,
);
const { Parser, vociHTML } = context.T;

const page = rows => rows.flatMap(([y, cells]) => cells.map(([x, str, width]) => ({
  str, x, y, w: width ?? Math.max(8, String(str).length * 4.5),
})));
const group = (html, key) => {
  const from = html.indexOf(`data-gruppo="${key}"`);
  if (from < 0) return '';
  const next = html.indexOf('data-gruppo="', from + 10);
  return html.slice(from, next < 0 ? undefined : next);
};

const fixtures = JSON.parse(read('./fixtures/parser-sector-matrix.json'));
const hidden = [];
let checked = 0;
for (const fixture of fixtures) {
  const { record } = fixture.type === 'text'
    ? Parser.parseFreeText(fixture.text) : Parser.parsePdfPages(fixture.pages.map(page));
  const html = vociHTML(record);
  for (const voice of record.voci) {
    for (const [side, key] of [['competenza', 'competenze'], ['trattenuta', 'trattenute']]) {
      if (voice[side] == null) continue;
      checked++;
      if (!group(html, key).includes(`Sul cedolino: “${voice.descrizione}”`)) hidden.push(`${fixture.id}: ${voice.descrizione} (${voice[side]} €)`);
    }
  }
}
assert.ok(checked >= 100, `troppe poche righe verificate: ${checked}`);
assert.deepEqual(hidden, [], `righe con denaro non mostrate in Voci:\n- ${hidden.join('\n- ')}`);

// Una stessa riga può avere importi in entrambe le colonne: vanno mostrati tutti e due.
const both = vociHTML({ voci: [{ descrizione: 'Rata trattamento integrativo', codice: 'F09150', trattenuta: 12.5, competenza: 3 }], totali: {}, tfr: {}, ratei: {} });
assert.match(group(both, 'competenze'), /3,00 €/);
assert.match(group(both, 'trattenute'), /12,50 €/);

// I soli dati di calcolo, senza importo a favore o a sfavore, restano fuori dalle sezioni in euro.
const dataOnly = vociHTML({ voci: [{ descrizione: 'Imponibile IRPEF', codice: 'F02000', base: 1500 }], totali: {}, tfr: {}, ratei: {} });
assert.doesNotMatch(dataOnly, /Imponibile IRPEF/);

// Se le regole dell'anno non sono in archivio la schermata lo dice.
const future = vociHTML({ periodo: { anno: 2031, mese: 1 }, voci: [{ descrizione: 'Buoni pasto', competenza: 80 }], totali: {}, tfr: {}, ratei: {} });
assert.match(future, /le regole 2031 non sono ancora nell’app/);
assert.match(future, /Verifica su:/);

// Una voce poco sicura si riconosce a colpo d'occhio e spiega perché.
const doubtful = vociHTML({ voci: [{ descrizione: 'Zeta speciale', competenza: 40 }, { descrizione: 'Straordinario', competenza: 60 }], totali: {}, tfr: {}, ratei: {} });
assert.equal((doubtful.match(/class="da-verificare"/g) || []).length, 1);
assert.match(doubtful, /Nome non riconosciuto/);
assert.match(doubtful, /voce-name">Zeta speciale/, 'una voce sconosciuta mostra il suo nome vero');

console.log(`OK — schermata Voci: ${checked} importi, nessuno nascosto`);
