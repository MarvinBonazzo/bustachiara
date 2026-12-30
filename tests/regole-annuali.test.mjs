/* I numeri che cambiano ogni anno vivono solo in FISCO (src/data.js), ciascuno con
   anno e fonte ufficiale. I testi li richiamano con {{chiave}} e seguono l'anno della busta. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context = vm.createContext({ console });
for (const file of ['lingua', 'cnel-index', 'parser-sectors', 'parser', 'data', 'checks']) {
  vm.runInContext(readFileSync(new URL(`../src/${file}.js`, import.meta.url), 'utf8'), context);
}
vm.runInContext('this.D = { FISCO, FONTI, VOCI_CODICI, VOCI_PATTERN, LEGGE, CONSIGLI, GLOSSARIO, classificaVoce, annoRegole, testoAnno, settoreNota, eseguiControlli };', context);
const D = context.D;
const years = Object.keys(D.FISCO).map(Number);

// Ogni soglia dichiara valore, riferimento e fonte ufficiale, in tutti gli anni.
const keys = new Set(Object.keys(D.FISCO[2026].soglie));
for (const year of years) {
  assert.deepEqual(Object.keys(D.FISCO[year].soglie).sort(), [...keys].sort(), `${year}: soglie non allineate agli altri anni`);
  for (const [key, item] of Object.entries(D.FISCO[year].soglie)) {
    assert.ok('v' in item, `${year}.${key}: manca il valore`);
    if (item.v === '') continue; // regola non esistente in quell'anno
    assert.ok(item.norma && item.norma.length > 5, `${year}.${key}: manca il riferimento di legge`);
    assert.ok(D.FONTI[item.fonte], `${year}.${key}: fonte ufficiale mancante`);
  }
}

// Nessun segnaposto deve arrivare alla persona, in nessun anno.
const voices = [...Object.keys(D.VOCI_CODICI).map(codice => ({ codice })),
  ...['Buoni pasto', 'Premio di risultato', 'Trasferta', 'Fringe benefit', 'Lavoro notturno', 'Maggiorazione festiva', 'Indennità di turno', 'Contributo INPS', 'Contributo FIS', 'Welfare'].map(descrizione => ({ descrizione, competenza: 1 }))];
for (const year of [2023, ...years, 2031]) for (const voice of voices) {
  const info = D.classificaVoce(voice, year);
  assert.doesNotMatch(`${info.cosa} ${info.controlla}`, /\{\{|\}\}|undefined|NaN/, `${year} ${info.nome}`);
}
const guideTexts = [...D.LEGGE.map(item => item.testo), ...D.CONSIGLI.flatMap(item => [item.semplice, ...item.testo]), ...Object.values(D.GLOSSARIO).map(item => item.testo)];
for (const text of guideTexts) assert.ok(text && !/\{\{|\}\}|undefined/.test(text), `segnaposto non risolto: ${String(text).slice(0, 80)}`);

// Le spiegazioni seguono l'anno della busta, non quello corrente.
const meal = year => D.classificaVoce({ descrizione: 'Buoni pasto elettronici', competenza: 100 }, year).cosa;
assert.match(meal(2025), /8 €/); assert.doesNotMatch(meal(2025), /10 €/);
assert.match(meal(2026), /10 €/); assert.doesNotMatch(meal(2026), /8 €/);
const bonus = year => D.classificaVoce({ descrizione: 'Premio di risultato', competenza: 100 }, year).cosa;
assert.match(bonus(2025), /5%/); assert.match(bonus(2025), /3\.000 €/);
assert.match(bonus(2026), /1%/); assert.match(bonus(2026), /5\.000 €/);

// Novità 2026 verificate sulla Gazzetta Ufficiale e sul sito del Ministero del Lavoro.
const night = year => D.classificaVoce({ descrizione: 'Lavoro notturno', competenza: 100 }, year);
for (const part of ['generale', 'turismo']) { assert.match(night(2026).avviso[part], /15%/); assert.match(night(2026).avviso[part], /40\.000 €/); }
assert.match(night(2026).avviso.generale, /1\.500 €/); assert.match(night(2026).avviso.turismo, /30 settembre 2026/);
for (const year of [2025, 2027]) assert.equal(night(year).avviso, null, `l’agevolazione 2026 non va promessa per il ${year}`);
assert.equal(D.settoreNota({ id: 'turismo-confcommercio' }), 'turismo'); assert.equal(D.settoreNota({ nome: 'Metalmeccanici' }), 'generale');
assert.equal(D.settoreNota(null, 'pubblico-noipa'), null, 'il pubblico impiego è escluso');
const holidays = D.LEGGE.find(item => item.id === 'festivita').testo;
assert.match(holidays, /12 festività/); assert.match(holidays, /4\/10/);
const advice = JSON.stringify(D.CONSIGLI);
assert.doesNotMatch(advice, /5\.164,57/); assert.match(advice, /5\.300 €/);
const choice = JSON.stringify(D.CONSIGLI.find(item => item.id === 'silenzio-assenso'));
assert.match(choice, /60 giorni/); assert.match(choice, /1° luglio 2026/);

// Anni non in archivio: si usa il più vicino, dichiarandolo. Mai regole inventate.
assert.equal(D.annoRegole(2026), 2026);
assert.equal(D.annoRegole(2031), Math.max(...years));
assert.equal(D.annoRegole(2019), Math.min(...years));
assert.equal(D.classificaVoce({ descrizione: 'Buoni pasto' }, 2031).annoRegole, Math.max(...years), 'la voce deve dire di che anno sono le regole usate');

// I controlli usano le stesse soglie: apprendista e FIS ridotto non sono anomalie.
const check = derivati => D.eseguiControlli({ periodo: { anno: 2026, mese: 5 }, voci: [], totali: {}, derivati }, null, []);
assert.equal(check({ ivs: { imponibile: 1000, importo: 58.4, perc: 5.84 } }).some(item => /insolita/.test(item.titolo)), false);
assert.equal(check({ ivs: { imponibile: 1000, importo: 71.2, perc: 7.12 } }).some(item => /insolita/.test(item.titolo)), true);
for (const perc of [0.1, 0.167, 0.267]) assert.equal(check({ fis: { perc } }).find(item => /FIS/.test(item.titolo)).livello, 'ok', `FIS ${perc}`);

// Senza il dato delle ferie maturate non si accusa nessuno.
const noAccrual = D.eseguiControlli({ periodo: { anno: 2026, mese: 5 }, voci: [], totali: {}, derivati: {}, ratei: { ferie: { saldo: 11, unita: 'GG' }, permessi: { saldo: 30 } } }, { nome: 'X', ferie: { giorni: 26 }, rol: { ore: 72 } }, []);
assert.equal(noAccrual.some(item => /maturan|Maturazione|—/.test(item.titolo)), false, JSON.stringify(noAccrual.map(item => item.titolo)));

// I numeri annuali non vanno più scritti a mano nei testi delle voci.
const raw = JSON.stringify([...Object.values(D.VOCI_CODICI), ...D.VOCI_PATTERN].map(item => [item.cosa, item.controlla]));
for (const literal of ['9,19', '9,49', '0,167', '0,267', '46,48', '77,47', '5.000 €', '80.000', '33.000', '32.000', '40.000', '20.000', '83,33']) {
  assert.ok(!raw.includes(literal), `“${literal}” è scritto a mano in una spiegazione: va in FISCO`);
}

console.log(`OK — regole annuali: ${keys.size} soglie per ${years.length} anni, tutte con riferimento e fonte`);
