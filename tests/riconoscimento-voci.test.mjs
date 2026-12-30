/* Riconoscimento delle voci: vince la regola più specifica, non la prima della lista.
   Le diciture sono scritte a mano imitando i gestionali più comuni; nessun dato reale. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const context = vm.createContext({ console });
for (const file of ['lingua', 'cnel-index', 'parser-sectors', 'parser', 'data']) vm.runInContext(read(`../src/${file}.js`), context);
vm.runInContext('this.D = { classificaVoce, VOCI_PATTERN, normalizzaVoce, Parser };', context);
const { classificaVoce, VOCI_PATTERN, normalizzaVoce } = context.D;

const row = (testo, lato, extra = {}) => Object.assign({ descrizione: testo },
  lato === 'competenza' ? { competenza: 100 } : lato === 'trattenuta' ? { trattenuta: 100 } : { rifQta: 10 }, extra);
const GENERIC = /^(?:Trattenuta (?:gestionale|aziendale)|Competenza (?:gestionale|aziendale|calcolata)|Dato di calcolo|Riga senza)/;

// 1. Diciture comuni: nome giusto e mai dal lato opposto alla colonna.
const phrases = JSON.parse(read('./fixtures/diciture-voci.json'));
const wrong = [], unknown = [], side = [];
for (const { testo, lato, nome } of phrases) {
  const info = classificaVoce(row(testo, lato));
  if (GENERIC.test(info.nome)) unknown.push(testo);
  else if (!new RegExp(nome, 'i').test(info.nome)) wrong.push(`${testo} → ${info.nome}`);
  if (lato !== 'dato' && info.cat !== lato) side.push(`${testo} → ${info.cat}`);
  if (GENERIC.test(info.nome)) assert.equal(info.daVerificare, true, `${testo}: una voce non riconosciuta va segnalata`);
}
assert.deepEqual(side, [], `categoria opposta alla colonna:\n- ${side.join('\n- ')}`);
assert.deepEqual(wrong, [], `nome sbagliato (${wrong.length}/${phrases.length}):\n- ${wrong.join('\n- ')}`);
assert.ok(unknown.length <= 4, `troppe diciture comuni non riconosciute (${unknown.length}): ${unknown.join('; ')}`);

// 2. L'ordine dell'elenco non conta: rovesciandolo il risultato è identico.
const before = phrases.map(({ testo, lato }) => classificaVoce(row(testo, lato)).nome);
VOCI_PATTERN.reverse();
const after = phrases.map(({ testo, lato }) => classificaVoce(row(testo, lato)).nome);
VOCI_PATTERN.reverse();
assert.deepEqual(after, before, 'il riconoscimento dipende ancora dalla posizione delle regole');
for (const rule of VOCI_PATTERN) assert.ok(rule.peso >= .5 && rule.peso <= 5, `${rule.nome}: manca il peso`);

// 3. Il contesto della riga cambia il significato dello stesso nome.
const name = voice => classificaVoce(voice).nome;
assert.match(name({ descrizione: 'Ferie', rifQta: 26, rifUnita: 'ORE' }), /Rateo/, 'ore di ferie senza importo sono un saldo, non un pagamento');
assert.equal(name({ descrizione: 'Ferie', rifQta: 8, rifUnita: 'ORE', base: 10, competenza: 80 }), 'Ferie');
assert.match(name(row('Integrazione salariale FIS', 'competenza')), /integrazione/i);
assert.equal(name(row('Fondo integrazione salariale', 'trattenuta')), 'Contributo FIS');
assert.match(name(row('Mensa', 'competenza')), /Buoni pasto/);
assert.match(name(row('Mensa', 'trattenuta')), /Trattenuta mensa/);
assert.match(name(row('Acconto', 'trattenuta')), /recuperare/);

// 4. Abbreviazioni ed errori tipici di lettura.
for (const [text, lato, expected] of [
  ['MAGG. NOTT. 25%', 'competenza', /notturn/i], ['MAGG NOTTURNA', 'competenza', /notturn/i], ['STRA0RDINARIO', 'competenza', /^Straord/],
  ['STRAORDINARI0 FER1ALE', 'competenza', /^Straord/], ['S T R A O R D I N A R I O', 'competenza', /^Straord/], ['RIT. IRPEF', 'trattenuta', /^IRPEF/],
  ['ADD1ZIONALE REGI0NALE', 'trattenuta', /regionale/], ['ADD.COM.LE ACC.', 'trattenuta', /comunale/], ['CONTR1BUTO lVS', 'trattenuta', /INPS/],
  ['FER IE GODUTE', 'competenza', /^Ferie/], ['PERMESSl RETRIBUITI', 'competenza', /Permessi/], ['lNDENNITA DI TURN0', 'competenza', /turno/],
]) assert.match(name(row(text, lato)), expected, `${text} (letto come: ${normalizzaVoce(text)})`);
assert.equal(normalizzaVoce('L. 104/1992'), normalizzaVoce('l. 104/1992'), 'i numeri veri non vanno trasformati in lettere');
assert.match(normalizzaVoce('RATA 730'), /730/);

// 5. Ogni risultato dice quanto è sicuro e, se non lo è, perché.
const sure = classificaVoce(row('Straordinario 25%', 'competenza'));
assert.equal(sure.daVerificare, false); assert.ok(sure.confidenza >= .85);
for (const [voice, reason] of [
  [row('Zeta speciale', 'competenza'), /non riconosc/i],
  [row('Contributo INPS', 'competenza'), /colonna/i],
  [row('Retnbuzione ordmana', 'competenza'), /somigli/i],
  [row('Straordinario', 'competenza', { meta: { latoIncerto: true } }), /guadagno o una trattenuta/i],
  [row('Straordinario', 'competenza', { meta: { confidence: .3 } }), /lett/i],
]) {
  const info = classificaVoce(voice);
  assert.equal(info.daVerificare, true, `${voice.descrizione}: doveva essere da verificare`);
  assert.ok(info.confidenza < .65); assert.match(info.motivo, reason);
}
// Parole in comune troppo generiche non bastano per indovinare un nome.
for (const text of ['Contributo zeta', 'Indennita omega']) assert.equal(classificaVoce(row(text, text.startsWith('C') ? 'trattenuta' : 'competenza')).daVerificare, true, text);
assert.doesNotMatch(name(row('Contributi previdenziali', 'trattenuta')), /Previndai/i);

console.log(`OK — riconoscimento voci: ${phrases.length - unknown.length}/${phrases.length} diciture comuni, ${unknown.length} dichiarate da verificare`);
