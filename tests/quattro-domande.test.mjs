/* Ogni voce risponde a quattro domande, in parole semplici e con una fonte ufficiale. */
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
vm.runInContext(
  'const esc = value => String(value == null ? "" : value); const recSorted = () => [];\n'
  + between('function fontiHTML', 'const TIPO_CEDOLINO') + between('/* ---------- spiegazione voci', '/* ---------- navigazione')
  + between('const isOre = ', 'function testoControlloSemplice') + between('/* Da dove viene la spiegazione', 'function renderDettaglioCompleto')
  + '\nthis.D = { VOCI_CODICI, VOCI_PATTERN, FONTI, classificaVoce, vociHTML, Parser };', context);
const { VOCI_CODICI, VOCI_PATTERN, FONTI, classificaVoce, vociHTML, Parser } = context.D;

const UFFICIALI = new Set(Object.keys(FONTI).filter(id => /^(?:cnel|inps|ade|bilancio|finanze|normattiva|legge|lavoro|covip|inail|inl|istat)/.test(id)));
// Parole da addetti ai lavori: se servono vanno spiegate, qui non devono comparire.
const GERGO = /sostituto d.imposta|nomenclatore|partita di giro|onnicomprensiv|causale|paritetic|gestionale|capienza|rivalsa|imponibili\b|perequativ|de minimis/i;
const entries = [...Object.entries(VOCI_CODICI).map(([codice, item]) => [codice, item]), ...VOCI_PATTERN.map(item => [item.nome, item])];
const problems = [];
for (const [label, item] of entries) {
  for (const field of ['cosa', 'perche', 'calcolo', 'controlla']) {
    const text = String(item[field] || '').trim();
    if (text.length < 15) problems.push(`${label}: manca “${field}”`);
    if (GERGO.test(text)) problems.push(`${label}.${field}: gergo “${text.match(GERGO)[0]}”`);
    if (field !== 'perche') for (const sentence of text.split(/[.:;?]\s/)) if (sentence.split(/\s+/).length > 26) problems.push(`${label}.${field}: frase troppo lunga`);
  }
  if (!(item.fonti || []).some(id => UFFICIALI.has(id))) problems.push(`${label}: nessuna fonte ufficiale`);
  for (const id of item.fonti || []) if (!FONTI[id]) problems.push(`${label}: fonte inesistente ${id}`);
}
assert.deepEqual(problems, [], `spiegazioni incomplete (${problems.length}):\n- ${problems.join('\n- ')}`);

// Anche una voce mai vista risponde alle quattro domande, senza inventare.
for (const voice of [{ descrizione: 'Zeta speciale', competenza: 10 }, { descrizione: 'Zeta speciale', trattenuta: 10 }, { descrizione: '', competenza: 5 },
  { descrizione: 'Giorni imbarco', competenza: 10 }, { descrizione: 'X', competenza: 1, categoriaManuale: 'competenza' }]) {
  const info = classificaVoce(voice, 2026);
  for (const field of ['cosaBreve', 'perche', 'calcolo', 'controlla']) assert.ok(info[field], `${voice.descrizione || '(vuota)'}: manca ${field}`);
}

// Stesso concetto, stessa spiegazione: il codice Zucchetti e il nome non devono contraddirsi.
for (const [codice, nome, lato] of [['Z00250', 'Ferie godute', 'competenza'], ['Z00000', 'Contributo INPS', 'trattenuta'], ['F03020', 'Ritenute IRPEF', 'trattenuta'], ['F09110', 'Addizionale regionale', 'trattenuta']]) {
  const byCode = classificaVoce({ codice, descrizione: nome, [lato]: 10 }, 2026), byName = classificaVoce({ descrizione: nome, [lato]: 10 }, 2026);
  assert.equal(byCode.cosaBreve, byName.cosaBreve, `${codice} e “${nome}” si contraddicono`);
}

// Nella schermata le quattro risposte si vedono, con il conto sui numeri veri della riga.
const voci = [{ codice: 'Z00001', descrizione: 'Retribuzione', base: 10, rifQta: 160, rifUnita: 'ORE', competenza: 1600 },
  { codice: 'Z00000', descrizione: 'Contributo IVS', base: 1600, rifQta: 9.19, rifUnita: '%', trattenuta: 147.04 }];
const html = vociHTML({ periodo: { mese: 5, anno: 2026 }, voci, totali: {}, tfr: {}, ratei: {}, derivati: {} });
for (const question of ['Cos’è', 'Perché c’è', 'Come si calcola', 'Cosa controllare']) assert.equal((html.match(new RegExp(`<dt>${question}</dt>`, 'g')) || []).length, 2, question);
assert.match(html, /160 ore[\s\S]*10,00 €[\s\S]*1\.600,00 €/);
assert.match(html, /1\.600,00 €[\s\S]*9,19%[\s\S]*147,04 €/);
assert.match(html, /Verifica su:/);
// Molti cedolini non scrivono il simbolo %: se il conto torna solo come percentuale, è una percentuale.
const noSymbol = { codice: '', descrizione: 'Contributo IVS', base: 1750, rifQta: 9.19, rifUnita: '', trattenuta: 160.83 };
assert.equal(Parser.calcoloVoce(noSymbol).ok, true, 'falso allarme sulla percentuale senza simbolo');
assert.match(vociHTML({ periodo: { mese: 5, anno: 2026 }, voci: [noSymbol], totali: {}, tfr: {}, ratei: {}, derivati: {} }), /1\.750,00 €[\s\S]*9,19%[\s\S]*160,83 €/);
assert.equal(Parser.calcoloVoce({ ...noSymbol, trattenuta: 190 }).ok, false, 'un conto che non torna va ancora segnalato');
assert.doesNotMatch(html, /\{\{|undefined|Perché compare:/);

console.log(`OK — ${entries.length} voci rispondono a quattro domande, tutte con fonte ufficiale`);
