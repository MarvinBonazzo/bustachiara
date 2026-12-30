import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context = { console };
vm.createContext(context);
vm.runInContext(readFileSync(new URL('../src/lingua.js', import.meta.url), 'utf8'), context);
vm.runInContext(readFileSync(new URL('../src/cnel-index.js', import.meta.url), 'utf8'), context);
vm.runInContext(readFileSync(new URL('../src/parser-sectors.js', import.meta.url), 'utf8') + '\nthis.SectorsUnderTest = { parserSectorForText, parserSectorVoiceHints };', context);
vm.runInContext(readFileSync(new URL('../src/parser.js', import.meta.url), 'utf8') + '\nthis.ParserUnderTest = Parser;', context);
vm.runInContext(readFileSync(new URL('../src/data.js', import.meta.url), 'utf8') + '\nthis.DataUnderTest = { CCNL_DB, classificaVoce, semanticVoiceMatch, semanticSimilarity };', context);
vm.runInContext(readFileSync(new URL('../src/checks.js', import.meta.url), 'utf8') + '\nthis.ChecksUnderTest = eseguiControlli;', context);
const Parser = context.ParserUnderTest;
const Data = context.DataUnderTest;
const Sectors = context.SectorsUnderTest;

function page(rows) {
  return rows.flatMap(([y, cells]) => cells.map(([x, str, width]) => ({
    str,
    x,
    y,
    w: width ?? Math.max(8, String(str).length * 4.5),
  })));
}

function approx(actual, expected, epsilon = 0.01) {
  assert.ok(actual != null && Math.abs(actual - expected) <= epsilon, `atteso ${expected}, ricevuto ${actual}`);
}

function getPath(value, path) {
  return path.split('.').reduce((current, key) => current == null ? current : current[key], value);
}

assert.equal(Parser.itNum('1.234,56'), 1234.56);
assert.equal(Parser.itNum('1234.56'), 1234.56);
assert.equal(Parser.itNum('(45,20)'), -45.2);
assert.equal(Parser.itNum('10.12343'), 10.12343);
assert.equal(Parser.itNum('1.234'), 1234);

/* Layout inventato: tabella ferie senza titolo sotto le voci, quantità e unità in un
   solo pezzo di testo, nome del contratto seguito da altri campi. */
{
  const { record } = Parser.parsePdfPages([page([
    [805, [[15, 'CEDOLINO PAGA - Periodo di retribuzione: GIUGNO 2026']]],
    [774, [[15, 'CCNL: Commercio Terziario'], [114, 'Livello: 4']]],
    [752, [[17, 'COD DESCRIZIONE'], [271, 'BASE', 33], [314, 'RIFERIMENTO', 83], [406, 'TRATTENUTE', 79], [496, 'COMPETENZE', 80]]],
    [733, [[17, '0001 RETRIBUZIONE ORDINARIA'], [254, '10,00000', 50], [330, '160,00 ORE', 67], [530, '1.600,00', 46]]],
    [714, [[17, '0500 CONTRIBUTO IVS INPS'], [254, '1.600,00', 50], [350, '9,19 %', 47], [445, '147,04', 40]]],
    [650, [[17, 'TOTALE COMPETENZE'], [530, '1.600,00', 46]]],
    [631, [[17, 'TOTALE TRATTENUTE'], [530, '147,04', 46]]],
    [612, [[17, 'NETTO IN BUSTA'], [530, '1.452,96', 46]]],
    [580, [[120, 'RESIDUO AP', 60], [250, 'MATURATO', 55], [380, 'GODUTO', 45], [500, 'SALDO', 38]]],
    [561, [[17, 'FERIE'], [120, '10,00', 28], [250, '80,00', 28], [380, '40,00', 28], [500, '50,00', 28]]],
    [542, [[17, 'PERMESSI'], [120, '5,00', 24], [250, '30,00', 28], [380, '12,00', 28], [500, '23,00', 28]]],
  ])]);
  assert.deepEqual([...record.voci.map(v => v.descrizione)], ['RETRIBUZIONE ORDINARIA', 'CONTRIBUTO IVS INPS'], 'ferie e permessi non sono voci in euro');
  approx(record.ratei.ferie.saldo, 50);
  approx(record.ratei.permessi.goduto, 12);
  approx(record.voci[0].rifQta, 160);
  assert.equal(record.voci[0].rifUnita, 'ORE');
  assert.equal(record.voci[1].rifUnita, '%');
  assert.ok(Parser.calcoloVoce(record.voci[0]).ok && Parser.calcoloVoce(record.voci[1]).ok);
  assert.equal(record.ccnl.descrizione, 'Commercio Terziario');
}

const fisExtended = Parser.parseFreeText(`
CEDOLINO PAGA 10/2026
Retribuzione ordinaria 1.500,00
Contributo FIS Fondo Integrazione Salariale 12,00
TOTALE COMPETENZE 1.500,00
TOTALE TRATTENUTE 300,00
NETTO A PAGARE 1.200,00
`);
const fisExtendedVoice = fisExtended.record.voci.find(voice => /Contributo FIS Fondo/i.test(voice.descrizione));
assert.ok(fisExtendedVoice, 'contributo FIS esteso non estratto');
approx(fisExtendedVoice.trattenuta, 12);
assert.equal(fisExtendedVoice.competenza, null);

const jet = Parser.parsePdfPages([page([
  [800, [[25, 'AZIENDA DIMOSTRATIVA S.R.L.'], [170, 'CODICE FISCALE / P.IVA'], [260, 'MESE DI RETRIBUZIONE']]],
  [786, [[170, '01234567890'], [260, 'GIUGNO 2026']]],
  [770, [[258, 'GG. LAVORATI'], [335, 'ORE LAVORATE']]],
  [758, [[270, '21'], [340, '148,75']]],
  [740, [[30, 'MARIO ESEMPIO']]],
  [728, [[30, 'COD.DIP.'], [72, 'LIVELLO'], [120, 'DESCRIZIONE QUALIFICA'], [370, 'Codice CNEL']]],
  [716, [[30, '000123 4'], [120, 'OPERAI'], [370, 'H05Y']]],
  [700, [[30, 'CODICE FISCALE'], [125, 'ASSUNZIONE']]],
  [688, [[30, 'RSSMRA80A01H501U'], [125, '01/02/2020']]],
  [660, [[27, 'Elementi retributivi']]],
  [648, [[27, 'PAGA BASE CONGLOB.'], [100, 'CONTINGENZA']]],
  [636, [[27, '1.210,50000'], [100, '530,73000']]],
  [620, [[27, 'RETRIBUZIONE MENSILE']]],
  [608, [[27, '1.741,23']]],
  [602, [[90, 'RETRIBUZIONE GIORNALIERA'], [166, 'RETRIBUZIONE ORARIA']]],
  [596, [[90, '66,97038'], [166, '10,12343']]],
  [590, [[268, 'Ferie e permessi'], [372, 'RESIDUO AP.'], [411, 'MATURATI'], [445, 'GODUTI A.C.'], [480, 'GODUTI A.P.'], [530, 'TI RIMANGONO (SALDO)']]],
  [578, [[268, 'Ferie'], [346, '(ORE)'], [411, '80,50'], [445, '25,25'], [482, '28,40'], [538, '55,25']]],
  [566, [[268, 'ROL'], [346, '(ORE)'], [381, '5,50'], [411, '15,00'], [538, '20,50']]],
  [540, [[30, 'VOCE'], [52, 'DESCRIZIONE'], [265, 'Unità di Misura'], [305, 'Quantità'], [357, 'BASE'], [408, 'TRATTENUTE'], [477, 'COMPETENZE']]],
  [526, [[30, '0'], [50, 'Retribuzione ordinaria'], [264, 'GIORNI'], [306, '22,000'], [349, '66,97038'], [482, '1.473,35']]],
  [512, [[30, '22'], [50, 'Magg. per riposo settimanale non di domenica (10%)'], [269, 'ORE'], [306, '12,500'], [352, '1,01234'], [488, '12,65']]],
  [505, [[30, '24'], [50, 'Magg.per festività - Pubb.Eserc. Stab.baln. (120%)'], [269, 'ORE'], [306, '12,500'], [350, '12,14812'], [485, '151,85']]],
  [498, [[30, '819'], [50, 'Rata addizionale comunale'], [237, '2026'], [419, '3,10']]],
  [484, [[122, '1'], [136, '2'], [149, '3'], [163, '4'], [177, '5'], [191, '6'], [204, '7'], [218, '8'], [232, '9'], [245, '10'], [546, 'Totale']]],
  [470, [[30, 'Causale presenze/assenze']]],
  [450, [[39, 'Ore lavorate ordinarie'], [549, '148,75']]],
  [420, [[28, 'Contributi'], [206, 'DESCRIZIONE CONTRIBUTO'], [294, 'ALIQ.'], [320, 'IMPONIBILE'], [351, 'IMPORTO']]],
  [408, [[206, 'INPS'], [294, '9,190'], [320, '2.028,00'], [351, '186,37']]],
  [396, [[206, 'FONDO INTEGR. SALARIALE - FIS', 76], [294, '0,267'], [320, '2.028,00'], [351, '5,41']]],
  [370, [[28, 'IRPEF'], [86, 'IMPONIBILE FISCALE'], [148, 'IRPEF LORDA'], [196, 'IRPEF + IMP. SOST.']]],
  [358, [[86, '1.702,30'], [148, '391,53'], [196, '114,66']]],
  [346, [[86, 'DETR. LAV.DIPENDENTE'], [125, 'U.D.']]],
  [334, [[86, '201,44'], [125, '83,33']]],
  [320, [[468, 'TOTALE COMPETENZE']]],
  [308, [[85, 'IMPONIBILE FISCALE'], [149, 'IMPONIBILE INPS PROGR.'], [468, '2.027,95']]],
  [296, [[85, '9.870,30'], [149, '11.405,00']]],
  [284, [[468, 'TOTALE TRATTENUTE']]],
  [272, [[468, '333,92']]],
  [260, [[85, 'TFR DEL MESE'], [140, 'RETRIBUZIONE UTILE TFR'], [468, 'ARROTONDAMENTO']]],
  [248, [[85, '126,93'], [140, '1.850,44'], [468, '0,41']]],
  [236, [[85, 'OGGI IN AZIENDA HAI'], [468, 'NETTO IN BUSTA']]],
  [224, [[85, '1.210,65'], [468, '1.694,00']]],
])]);

assert.equal(jet.record.meta.software, 'Jet HR');
assert.equal(jet.record.meta.settore, 'privato-lul');
assert.equal(jet.record.documento.tipo, 'ordinario');
assert.equal(jet.record.dipendente.livello, '4');
assert.equal(jet.record.dipendente.qualifica, 'OPERAI');
assert.equal(jet.record.ccnl.cnel, 'H05Y');
assert.equal(jet.record.dipendente.dataAssunzione, '01/02/2020');
assert.equal(jet.record.voci.some(v => v.codice === '0' && v.descrizione === 'Retribuzione ordinaria'), true);
assert.equal(jet.record.voci.some(v => /FIS/i.test(v.descrizione) && v.trattenuta === 5.41), true);
assert.equal(jet.record.voci.some(v => v.codice === '1' && !v.descrizione), false);
assert.equal(jet.record.voci.some(v => v.competenza === 30 && !v.descrizione), false);
approx(jet.record.elementi.totale, 1741.23);
approx(jet.record.orario.oreOrdinarie, 148.75);
approx(jet.record.orario.giorniLavorati, 21);
approx(jet.record.orario.pagaOraria, 10.12343, 0.00001);
approx(jet.record.derivati.retribuzione.oraria, 10.12343, 0.00001);
approx(jet.record.totali.netto, 1694);
approx(jet.record.totali.competenze, 2027.95);
approx(jet.record.totali.trattenute, 333.92);
approx(jet.record.ratei.ferie.godutoAp, 28.4);
approx(jet.record.tfr.fondo3112, 1210.65);
approx(jet.record.derivati.ulterioreDetrazione, 83.33);
approx(jet.record.derivati.ritenuteIrpef, 114.66);
assert.equal(jet.record.meta.qualita.livello, 'alta');
const jetCfEvidence = jet.record.meta.fields['dipendente.cf'];
assert.equal(jetCfEvidence.visualTarget, 'value');
assert.equal(jetCfEvidence.snippet, 'RSSMRA80A01H501U');
assert.ok(jetCfEvidence.bbox.y < 690 && jetCfEvidence.bbox.y > 680, `il CF deve evidenziare il valore, non l'etichetta: ${JSON.stringify(jetCfEvidence)}`);
assert.ok(jetCfEvidence.bbox.x < 50, `il CF deve evidenziare la sua cella: ${JSON.stringify(jetCfEvidence)}`);
assert.ok(jet.record.meta.fields['dipendente.livello'].bbox.w < 10, `il livello deve isolare il valore anche quando il PDF lo unisce al codice dipendente: ${JSON.stringify(jet.record.meta.fields['dipendente.livello'])}`);
const jetCnelEvidence = jet.record.meta.fields['ccnl.cnel'];
assert.equal(jetCnelEvidence.visualTarget, 'value');
assert.equal(jetCnelEvidence.snippet, 'H05Y');
assert.ok(jetCnelEvidence.bbox.y < 720, `il CNEL deve evidenziare il codice: ${JSON.stringify(jetCnelEvidence)}`);
for (const path of ['elementi.pagaBase', 'elementi.contingenza', 'elementi.totale', 'totali.competenze', 'totali.trattenute', 'totali.netto']) {
  const evidence = jet.record.meta.fields[path];
  assert.equal(evidence.visualTarget, 'value', `${path}: manca un riferimento visivo verificato sul valore`);
  assert.ok(evidence.snippet && !/^(?:PAGA|CONTINGENZA|RETRIBUZIONE MENSILE|TOTALE|NETTO IN BUSTA)$/i.test(evidence.snippet), `${path}: è stata evidenziata l'etichetta anziché il valore`);
}
assert.equal(jet.record.voci.find(v => v.codice === '0').meta.visual.page, 0);
assert.ok(jet.record.voci.find(v => v.codice === '0').meta.visual.bbox.w > 0);
assert.equal(jet.record.voci.every(v => v.meta && v.meta.visual && v.meta.visual.bbox), true, 'ogni voce estratta a coordinate deve rimandare alla sua sorgente');
assert.ok(jet.record.meta.reconciliation.score >= 70, JSON.stringify({ reconciliation: jet.record.meta.reconciliation, voices: jet.record.voci.map(v => ({ d:v.descrizione,b:v.base,q:v.rifQta,u:v.rifUnita,t:v.trattenuta,c:v.competenza })) }));

// Nei prospetti fiscali anno e residuo occupano colonne numeriche, ma non sono
// base e quantità retributive. Posizioni delle colonne tipiche di Paghe Open,
// importi e regione inventati.
const fiscalReferences = Parser.parsePdfPages([page([
  [540, [[38, 'VOCE'], [68, 'DESCRIZIONE'], [210, 'IMPORTO BASE'], [322, 'RIFERIMENTO'], [473, 'TRATTENUTE'], [535, 'COMPETENZE']]],
  [526, [[38, 'F09110'], [68, 'Addizionale'], [112, 'regionale'], [210, '2025'], [233, 'LOMBARDIA'], [322, 'Residuo'], [402, '96,40'], [473, '19,28']]],
  [512, [[38, 'F09150'], [68, 'Rata'], [88, 'tratt.'], [108, 'integ.'], [131, 'L.21/2020'], [210, '2025'], [322, 'Residuo'], [407, '12,50'], [473, '12,51']]],
  [505, [[38, 'F09000'], [68, 'IRPEF'], [210, '2.025,00'], [360, '%'], [407, '23,00'], [473, '465,75']]],
  [498, [[28, 'CONTRIBUTI']]],
])]);
for (const [code, withholding, residual] of [['F09110', 19.28, '96,40'], ['F09150', 12.51, '12,50']]) {
  const voice = fiscalReferences.record.voci.find(item => item.codice === code);
  assert.ok(voice, `${code}: voce fiscale non estratta`);
  assert.equal(voice.base, null, `${code}: l'anno non deve diventare importo base`);
  assert.equal(voice.rifQta, null, `${code}: il residuo non deve diventare quantità`);
  approx(voice.trattenuta, withholding);
  assert.equal(voice.meta.nonMultiplicative, true);
  assert.match(voice.rifTesto, /Anno 2025/);
  assert.match(voice.rifTesto, new RegExp(residual.replace(',', '[,.]')));
  assert.equal(Parser.calcoloVoce(voice), null);
}
const fiscalConsistency = Parser.valutaCoerenza(fiscalReferences.record);
assert.equal(fiscalConsistency.checks.some(check => /^voce\./.test(check.id) && !check.ok), false,
  'le annotazioni fiscali non devono produrre falsi errori base × quantità');
const irpefOnYearLikeBase = fiscalReferences.record.voci.find(item => item.codice === 'F09000');
assert.equal(irpefOnYearLikeBase.base, 2025, 'un imponibile uguale a un anno va conservato quando il calcolo percentuale quadra');
assert.equal(irpefOnYearLikeBase.rifQta, 23);
assert.equal(Parser.calcoloVoce(irpefOnYearLikeBase).ok, true);

const attendanceDayCells = Array.from({ length: 30 }, (_, index) => [122 + index * 14, String(index + 1)]);
const structuredTables = Parser.parsePdfPages([page([
  [660, [[268, 'Ferie'], [286, 'e'], [292, 'permessi'], [372, 'RESIDUO'], [390, 'AP.'], [411, 'MATURATI'], [440, 'GODUTI'], [456, 'A.C.'], [478, 'GODUTI'], [494, 'A.P.'], [513, 'TI'], [517, 'RIMANGONO'], [543, '(SALDO)']]],
  [648, [[268, 'Ferie'], [346, '(ORE)'], [411, '80,50'], [444, '25,25'], [482, '28,40']]],
  [641, [[538, '55,25']]],
  [628, [[268, 'ROL'], [346, '(ORE)'], [381, '5,50'], [411, '15,00'], [538, '20,50']]],
  [500, [...attendanceDayCells, [546, 'Totale']]],
  [490, [[30, 'Causale'], [54, 'presenze/assenze'], [551, 'ore']]],
  [480, [[39, 'Ore lavorate ordinarie'], [122, '6,50'], [136, '6,50'], [550, '148,75']]],
  [475, [[39, 'Straordinari/Lav.suppl/Banca ore'], [150, '6,50'], [178, '6,50'], [550, '26,00']]],
  [470, [[39, 'Ferie/Permessi/Banca ore'], [410, '6,50'], [466, '6,50'], [480, '6,50'], [550, '19,50']]],
  [450, [[28, 'Contributi'], [206, 'DESCRIZIONE CONTRIBUTO'], [294, 'ALIQ.'], [320, 'IMPONIBILE'], [351, 'IMPORTO']]],
  [440, [[206, 'FONDO'], [226, 'INTEGR.'], [248, 'SALARIALE'], [281, 'FIS'], [294, '0,267'], [320, '2.028,00'], [351, '5,41']]],
  [430, [[28, 'IRPEF']]],
])]);
const attendanceRows = structuredTables.record.presenze.righe;
assert.equal(attendanceRows.find(row => row.tipo === 'ordinario').totale, 148.75);
assert.equal(attendanceRows.find(row => row.tipo === 'ore-extra').totale, 26);
assert.equal(attendanceRows.find(row => row.tipo === 'assenza').totale, 19.5);
assert.equal(structuredTables.record.orario.oreOrdinarie, 148.75);
assert.equal(structuredTables.record.voci.some(voice => /Ferie\/Permessi\/Banca/i.test(voice.descrizione)), false,
  'una riga della tabella presenze non deve diventare una competenza in euro');
assert.equal(structuredTables.record.voci.filter(voice => /FONDO INTEGR\. SALARIALE FIS/i.test(voice.descrizione)).length, 1);
assert.equal(structuredTables.record.voci.some(voice => /^(?:FONDO|INTEGR\.|SALARIALE|FIS)$/i.test(voice.descrizione)), false,
  'la descrizione contributiva deve restare unita');
approx(structuredTables.record.ratei.ferie.maturato, 80.50);
approx(structuredTables.record.ratei.ferie.goduto, 25.25);
approx(structuredTables.record.ratei.ferie.godutoAp, 28.40);
approx(structuredTables.record.ratei.ferie.saldo, 55.25);
approx(structuredTables.record.ratei.permessi.residuoAp, 5.50);
approx(structuredTables.record.ratei.permessi.saldo, 20.50);

const fipe = Parser.trovaCcnl(jet.record, Data.CCNL_DB);
assert.equal(fipe.id, 'pubblici-esercizi-fipe');
assert.equal(Data.classificaVoce(jet.record.voci.find(v => v.codice === '0')).nome, 'Retribuzione ordinaria');
assert.equal(Data.classificaVoce(jet.record.voci.find(v => v.codice === '22')).nome, 'Maggiorazione per riposo settimanale spostato');
assert.equal(Data.classificaVoce(jet.record.voci.find(v => v.codice === '819')).nome, 'Addizionale comunale');
assert.equal(Data.classificaVoce({ descrizione: 'INPS CONTR.CIGS L.234/2021', trattenuta: 3.25 }).nome, 'Contributo CIGS');
assert.equal(Data.classificaVoce({ descrizione: 'Ind. turno', competenza: 50 }).nome, 'Indennità di turno');
assert.equal(Data.classificaVoce({ descrizione: 'Permesso L.104', competenza: 80 }).nome, 'Permesso tutelato');
assert.equal(Data.classificaVoce({ descrizione: 'Retnbuzione ordmana', competenza: 1500 }).nome, 'Retribuzione ordinaria', JSON.stringify({ match: Data.semanticVoiceMatch('Retnbuzione ordmana'), score: Data.semanticSimilarity('Retnbuzione ordmana', 'retribuzione ordinaria') }));
assert.equal(jet.record.voci.filter(v => /identificare|senza descrizione/i.test(Data.classificaVoce(v).nome)).length, 0);

const jetChecks = context.ChecksUnderTest(jet.record, fipe, []);
const holidayCheck = jetChecks.find(finding => /Lavoro festivo/.test(finding.titolo));
assert.equal(holidayCheck.livello, 'ok');
assert.match(holidayCheck.titolo, /20%/);
assert.doesNotMatch(holidayCheck.dettaglio, /SENZA maggiorazione/i);
const holidayAccrualCheck = jetChecks.find(finding => /Maturazione ferie|Ferie esposte in ore/.test(finding.titolo));
assert.match(holidayAccrualCheck.titolo, /ore\/anno/);
assert.doesNotMatch(holidayAccrualCheck.titolo, /gg\/anno/);

const roundedNet = Parser.quadraturaTotali({ competenze: 2027.95, trattenute: 333.92, arrotondamento: 0.41, netto: 1694 });
assert.equal(roundedNet.ok, true);
assert.equal(roundedNet.modalita, 'netto-arrotondato');
const paidHolidayOnly = Parser.derivaIndice({
  voci: [{ descrizione: "Festivita'", rifUnita: 'GIORNI', rifQta: 2, base: 66.97038, competenza: 133.94 }],
  orario: { pagaOraria: 10.12343 },
});
assert.equal(paidHolidayOnly.festivo, undefined, 'una festività retribuita a giorni non è una tariffa festiva oraria');

const zucchetti = Parser.parsePdfPages([
  page([
    [800, [[27, 'CodicesAzienda'], [86, 'RagionesSociale']]],
    [788, [[25, '000111'], [85, 'AZIENDA ESEMPIO S.R.L.']]],
    [750, [[433, 'PERIODOsDIsRETRIBUZIONE']]],
    [738, [[431, 'Giugno 2026']]],
    [716, [[31, 'Codicesdipendente'], [98, 'COGNOMEsEsNOME'], [448, 'CodicesFiscale']]],
    [704, [[29, '0000001'], [99, 'PERSONA DI ESEMPIO'], [449, 'RSSMRA80A01H501U']]],
    [688, [[77, 'DatasAssunzione'], [259, "4' Livello"]]],
    [676, [[77, '03-02-2025']]],
    [648, [[294, 'CNEL H052']]],
    [636, [[294, 'Alberghi Imprese Confcommercio']]],
    [620, [[75, 'PAGA BASE'], [155, 'SUP.ASS.']]],
    [608, [[107, '1.650,00000'], [196, '275,20000']]],
    [590, [[52, 'ELEMENTIsDELLAs RETRIBUZIONE'], [520, 'TOTALE']]],
    [578, [[525, '1.925,20000']]],
    [558, [[86, 'VOCIsVARIABILIsDELsMESE'], [251, 'IMPORTOsBASE'], [352, 'RIFERIMENTO'], [448, 'TRATTENUTE'], [518, 'COMPETENZE']]],
    [544, [[25, '* * Z00001 Retribuzione'], [281, '11,19302'], [364, '150,00000'], [404, 'ORE'], [537, '1.678,95']]],
    [530, [[25, 'F02000 Imponibile fiscale'], [281, '2.205,00']]],
    [516, [[25, 'F03020 Ritenute IRPEF'], [448, '280,00']]],
  ]),
  page([
    [800, [[27, 'CodicesAzienda'], [86, 'RagionesSociale']]],
    [788, [[25, '000111'], [85, 'AZIENDA ESEMPIO S.R.L.']]],
    [558, [[86, 'VOCIsVARIABILIsDELsMESE'], [251, 'IMPORTOsBASE'], [352, 'RIFERIMENTO'], [448, 'TRATTENUTE'], [518, 'COMPETENZE']]],
    [544, [[25, 'F09150 Rata trattamento integrativo'], [448, '12,50'], [537, '12,51']]],
    [526, [[69, 'Retribuzione utile T.F.R.'], [283, '2.512,40']]],
    [514, [[69, 'Quota T.F.R.'], [290, '173,54']]],
    [240, [[28, 'PROGRESSIVI'], [92, 'Imp. INPS'], [165, 'Imp. INAIL'], [240, 'Imp. IRPEF'], [308, 'IRPEF pagata']]],
    [226, [[94, '14.905,00'], [169, '14.905,00'], [245, '12.640,15'], [326, '1.432,08']]],
    [210, [[28, 'T.F.R.'], [67, 'F.do 31/12'], [166, 'Rivalutaz.'], [253, 'Imp.rival.'], [341, 'Quota anno']]],
    [196, [[74, '1.105,30'], [181, '28,90'], [271, '4,91'], [350, '1.015,44']]],
    [180, [[28, 'RATEI'], [423, 'TOTALEsCOMPETENZE'], [547, '2.610,71']]],
    [168, [[122, 'Residuo AP'], [188, 'Maturato'], [252, 'Goduto'], [317, 'Saldo']]],
    [156, [[30, 'Ferie'], [122, '7,12345'], [188, '13,00000'], [252, '11,50000'], [317, '8,62345'], [374, 'GG.']]],
    [144, [[30, 'Permessi'], [122, '28,64000'], [188, '52,00000'], [252, '30,00000'], [317, '50,64000'], [374, 'ORE'], [425, 'ARROTONDAMENTO'], [562, '0,63']]],
    [132, [[424, 'TOTALEsTRATTENUTE'], [553, '512,34']]],
    [120, [[487, 'NETTOsDELsMESE']]],
    [108, [[510, '2.099,00']]],
  ]),
]);

assert.equal(zucchetti.record.meta.software, 'Zucchetti');
assert.equal(zucchetti.record.azienda.nome, 'AZIENDA ESEMPIO S.R.L.');
assert.equal(zucchetti.record.dipendente.livello, '4');
assert.equal(zucchetti.record.ccnl.cnel, 'H052');
assert.equal(zucchetti.record.voci.some(v => v.codice === 'Z00001' && v.descrizione === 'Retribuzione'), true);
assert.equal(zucchetti.record.voci.some(v => v.codice === 'F09150'), true);
approx(zucchetti.record.tfr.retribUtile, 2512.40);
approx(zucchetti.record.tfr.quotaMese, 173.54);
approx(zucchetti.record.tfr.fondo3112, 1105.30);
approx(zucchetti.record.progressivi.impInps, 14905);
approx(zucchetti.record.progressivi.impIrpef, 12640.15);
approx(zucchetti.record.ratei.ferie.saldo, 8.62345);
approx(zucchetti.record.totali.netto, 2099);
assert.equal(zucchetti.record.meta.qualita.livello, 'alta');
assert.equal(zucchetti.record.meta.fields['dipendente.cf'].visualTarget, 'value');
assert.equal(zucchetti.record.meta.fields['dipendente.cf'].snippet, 'RSSMRA80A01H501U');
assert.equal(zucchetti.record.meta.fields['ccnl.cnel'].visualTarget, 'value');
assert.match(zucchetti.record.meta.fields['ccnl.cnel'].snippet, /H052/);
assert.equal(zucchetti.record.meta.fields['totali.netto'].visualTarget, 'value');
assert.equal(zucchetti.record.meta.fields['totali.netto'].snippet, '2.099,00');

const genericOcr = Parser.parseFreeText(`
CEDOLINO PAGA 06/2026
Codice fiscale RSSMRA80A01H501U
10 Indennità di turno 100,00
Contributo INPS 2.000,00 184,00
Totale competenze 2.100,00
Totale trattenute 500,00
Netto a pagare 1.600,00
`);

const cnelHeaderRegression = Parser.parseFreeText(`
CEDOLINO GIUGNO 2026
COD.DIP. LIVELLO DESCRIZIONE QUALIFICA Codice CNEL CCNL
10101 4 OPERAI H05Y Pubblici Esercizi
TOTALE COMPETENZE 2.027,95
TOTALE TRATTENUTE 333,92
NETTO IN BUSTA 1.694,00
`);
assert.equal(cnelHeaderRegression.record.ccnl.cnel, 'H05Y', 'CCNL nell’intestazione non deve diventare il falso codice CNL');
assert.equal(genericOcr.record.periodo.mese, 6);
assert.equal(genericOcr.record.voci.some(v => /Indennità di turno/i.test(v.descrizione)), true);
approx(genericOcr.record.totali.netto, 1600);

const fixtures = JSON.parse(readFileSync(new URL('./fixtures/general-layouts.json', import.meta.url), 'utf8'));
for (const fixture of fixtures) {
  const result = fixture.type === 'text'
    ? Parser.parseFreeText(fixture.text)
    : Parser.parsePdfPages(fixture.pages.map(rows => page(rows)));
  for (const [path, expected] of Object.entries(fixture.expected)) {
    const actual = getPath(result.record, path);
    if (typeof expected === 'number') approx(actual, expected, 0.02);
    else assert.equal(actual, expected, `${fixture.id}: ${path}`);
  }
}

const officialOnly = Parser.trovaCcnl({ ccnl: { cnel: 'T271' } }, Data.CCNL_DB);
assert.equal(officialOnly.id, 'cnel-t271');
assert.equal(officialOnly.officialOnly, true);
assert.match(officialOnly.nome, /FISM|infanzia|scuol/i);

const ccnlSuggestions = Parser.suggerisciCcnl({ ccnl: { descrizione: 'Pubblici esercizi e stabilimenti balneari' }, meta: { settore: 'privato-lul' } }, Data.CCNL_DB);
assert.equal(ccnlSuggestions[0].contract.id, 'pubblici-esercizi-fipe');
assert.match(ccnlSuggestions[0].reasons.join(' '), /denominazione|parole/i);

const thirteenth = Parser.parseFreeText('CEDOLINO TREDICESIMA MENSILITA\nDICEMBRE 2026\nTOTALE COMPETENZE 1.500,00\nTOTALE TRATTENUTE 300,00\nNETTO 1.200,00');
assert.equal(thirteenth.record.documento.tipo, 'tredicesima');

const sectorSamples = {
  'pubblico-noipa': 'NoiPA cedolino unico — competenze fisse',
  domestico: 'Lavoro domestico COLF — indennità vitto e alloggio',
  edilizia: 'Cassa Edile — accantonamento GNF',
  agricoltura: 'Operaio agricolo — giornate agricole',
  marittimo: 'Gente di mare — giorni imbarco e indennità di navigazione',
  'spettacolo-sportivo': 'Fondo pensione lavoratori spettacolo ex ENPALS',
  dirigenti: 'Qualifica dirigente — PREVINDAI e FASDAC',
  'cessazione-conguaglio': 'Fine rapporto — data cessazione e conguaglio fiscale',
};
for (const [sector, sample] of Object.entries(sectorSamples)) assert.equal(Sectors.parserSectorForText(sample).id, sector);
assert.ok(Sectors.parserSectorVoiceHints().length >= 30);

console.log('OK — parser multi-layout, riconciliazione, CCNL, OCR e 9 moduli di settore');
