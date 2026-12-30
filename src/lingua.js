/* ============================================================
   BustaChiara — italiano e inglese
   Ogni testo sullo schermo è scritto due volte: T('italiano', 'inglese').
   La lettura del cedolino resta tutta in italiano: i nomi delle voci e i
   messaggi del lettore si traducono qui sotto, solo quando si mostrano.
   Gli importi restano scritti come sulla busta (1.600,00) in tutte e due le
   lingue, così si confrontano a occhio con il documento.
   ============================================================ */

/* La lingua si decide una volta sola, all'avvio: ?lang=it o ?lang=en nel link,
   poi l'ultima scelta (la stessa del portfolio), poi la lingua del browser. */
const LINGUA = (() => {
  if (typeof document === 'undefined') return 'it'; // le prove senza browser
  const valida = lingua => lingua === 'it' || lingua === 'en';
  const chiesta = new URLSearchParams(location.search).get('lang');
  if (valida(chiesta)) return chiesta;
  try {
    const salvata = localStorage.getItem('lang');
    if (valida(salvata)) return salvata;
  } catch (e) { /* memoria chiusa: si guarda il browser */ }
  return /^it\b/i.test(navigator.language) ? 'it' : 'en';
})();
const T = (italiano, inglese) => LINGUA === 'en' ? inglese : italiano;

/* La pagina riparte nell'altra lingua, nello stesso punto. */
function cambiaLingua() {
  const nuova = T('en', 'it');
  try { localStorage.setItem('lang', nuova); } catch (e) { /* ci pensa l'indirizzo */ }
  const url = new URL(location.href);
  url.searchParams.set('lang', nuova);
  try {
    history.replaceState(history.state, '', url);
    location.reload();
  } catch (e) { location.replace(url); } // file aperto con un doppio clic
}

/* Testi scritti nella pagina: l'inglese sta accanto, in data-en e data-en-label. */
function traduciPagina() {
  document.documentElement.lang = LINGUA;
  if (LINGUA !== 'en') return;
  for (const el of document.querySelectorAll('[data-en]')) el.textContent = el.dataset.en;
  for (const el of document.querySelectorAll('[data-en-label]')) el.setAttribute('aria-label', el.dataset.enLabel);
  for (const el of document.querySelectorAll('[data-lingua]')) el.lang = 'it';
  document.title = 'BustaChiara — your Italian payslip, explained. 100% offline';
  document.querySelector('meta[name="description"]').content = 'Read and understand your Italian payslip, privately and even offline.';
}

/* ---------- Nomi delle voci ---------- */
const NOMI_INGLESI = {
  'retribuzione ordinaria': 'Regular pay',
  'ferie godute': 'Vacation used',
  'permessi rol goduti': 'ROL leave used',
  'rateo 13ª mensilità': '13th-month pay, monthly share',
  'rateo 14ª mensilità': '14th-month pay, monthly share',
  'arrotondamento mese precedente': 'Rounding from last month',
  'contributo fondo fast (sanità integrativa)': 'Fondo FAST contribution (health fund)',
  'contributo ivs (inps)': 'IVS contribution (INPS)',
  'contributo fis (fondo integrazione salariale)': 'FIS contribution (wage supplement fund)',
  'rimborso da 730': 'Refund from the 730 tax return',
  'imponibile irpef': 'IRPEF taxable base',
  'irpef lorda': 'Gross IRPEF',
  'detrazioni lavoro dipendente': 'Employee tax credits',
  'ulteriore detrazione l. 207/2024 (taglio cuneo)': 'Additional tax credit, Law 207/2024 (tax wedge cut)',
  'ritenute irpef': 'IRPEF withheld',
  'imponibile rinnovi ccnl (l. 199/2025)': 'CCNL renewal increases, taxable base (Law 199/2025)',
  'imposta sostitutiva 5% rinnovi (l. 199/2025)': '5% substitute tax on renewal increases (Law 199/2025)',
  'imponibile a tassazione separata/autonoma': 'Taxable base taxed separately',
  'irpef lorda su tassazione separata': 'Gross IRPEF on income taxed separately',
  'ritenuta irpef su tassazione separata': 'IRPEF withheld on income taxed separately',
  'addizionale regionale (a rate)': 'Regional surtax (installments)',
  'addizionale comunale (a rate)': 'Municipal surtax (installments)',
  'rata restituzione trattamento integrativo l. 21/2020': 'Installment giving back the trattamento integrativo, Law 21/2020',
  'stipendio tabellare / paga base': 'Contract salary / base pay',
  'lavoro ordinario a giornate/ore': 'Regular work by the day/hour',
  'lavoro agile (da casa)': 'Remote work (from home)',
  'straordinario': 'Overtime',
  'lavoro supplementare part-time': 'Extra part-time hours',
  'maggiorazione per riposo settimanale spostato': 'Extra pay for a moved day off',
  'maggiorazione per lavoro festivo': 'Extra pay for holiday work',
  'festività retribuita': 'Paid public holiday',
  'lavoro festivo / festività': 'Holiday work / public holiday',
  'ex festività': 'Abolished holidays (leave)',
  'lavoro notturno': 'Night work',
  'lavoro domenicale': 'Sunday work',
  'indennità di turno': 'Shift allowance',
  'flessibilità dell’orario': 'Flexible hours',
  'ore eccedenti (scuola)': 'Extra teaching hours (school)',
  'superminimo': 'Superminimo (pay above the minimum)',
  'assegno ad personam': 'Personal allowance (ad personam)',
  'scatti di anzianità': 'Seniority increases',
  'retribuzione individuale di anzianità (ria)': 'Individual seniority pay (RIA)',
  'indennità di contingenza': 'Cost-of-living allowance (contingenza)',
  'indennità integrativa speciale (iis)': 'Special supplementary allowance (IIS)',
  'e.d.r.': 'E.D.R. (separate pay element)',
  'elemento retributivo contrattuale': 'Contract pay element',
  'elemento retributivo territoriale': 'Local pay element',
  'indennità di cassa': 'Cash-handling allowance',
  'indennità di funzione': 'Role allowance',
  'reperibilità': 'On-call pay',
  'indennità di disagio o rischio': 'Hardship or risk allowance',
  'patto di non concorrenza': 'Non-compete agreement',
  'indennità contrattuale o aziendale': 'Contract or company allowance',
  'ferie': 'Vacation',
  'ferie non godute pagate': 'Unused vacation paid out',
  'permesso tutelato': 'Protected leave',
  'permessi retribuiti / banca ore': 'Paid leave / hours bank',
  'rol': 'ROL (paid leave hours)',
  'rateo maturato o liquidato': 'Monthly share accrued or paid out',
  'tredicesima': '13th-month pay',
  'quattordicesima': '14th-month pay',
  'arretrati o differenze retributive': 'Back pay or pay differences',
  'una tantum': 'One-off payment (una tantum)',
  'indennità di vacanza contrattuale': 'Allowance while the contract is expired',
  'premio di risultato': 'Performance bonus',
  'bonus o gratifica aziendale': 'Company bonus',
  'provvigioni o incentivi': 'Commissions or incentives',
  'elemento variabile della retribuzione (evr)': 'Variable pay element (EVR)',
  'carenza malattia': 'First 3 days of sickness (carenza)',
  'malattia': 'Sick pay',
  'maternità/congedi': 'Maternity/parental leave',
  'infortunio (inail)': 'Injury at work (INAIL)',
  'cassa integrazione (integrazione salariale)': 'Cassa integrazione (wage supplement)',
  'assegno unico / anf': 'Child or family allowance (assegno unico / ANF)',
  'contributi inps (ivs)': 'INPS contributions (IVS)',
  'contributo previdenziale aggiuntivo': 'Additional pension contribution',
  'contributo cigs': 'CIGS contribution',
  'contributo fis': 'FIS contribution',
  'ritenuta previdenziale del pubblico impiego': 'Public employees’ pension contribution',
  'ente bilaterale': 'Ente bilaterale (joint body)',
  'contributo di assistenza contrattuale': 'Contract assistance fee',
  'sanità integrativa': 'Supplementary health fund',
  'fondo pensione negoziale': 'Sector pension fund',
  'contributo cas.sa.colf': 'CAS.SA.COLF contribution',
  'contributo cassa edile': 'Cassa Edile contribution',
  'accantonamento cassa edile ferie e gratifica': 'Vacation and bonus set aside at the Cassa Edile',
  'anzianità professionale edile (ape)': 'Construction seniority bonus (APE)',
  'premio inail (a carico dell’azienda)': 'INAIL premium (paid by the company)',
  'addizionale regionale': 'Regional surtax',
  'addizionale comunale': 'Municipal surtax',
  'trattamento integrativo': 'Trattamento integrativo (income support)',
  'restituzione del trattamento integrativo': 'Trattamento integrativo given back',
  'trattamento integrativo speciale turismo': 'Special tourism supplement',
  'bonus l. 207/2024 (taglio del cuneo)': 'Law 207/2024 bonus (tax wedge cut)',
  'imposta sostitutiva': 'Substitute tax',
  'imponibile contributivo': 'Taxable base for contributions',
  'detrazioni': 'Tax credits',
  'irpef': 'IRPEF',
  'conguaglio': 'Year-end adjustment',
  'assistenza fiscale (730)': 'Tax return result (730)',
  'arrotondamento': 'Rounding',
  'tfr': 'TFR (severance pay)',
  'tfr pagato (liquidazione o anticipo)': 'TFR paid (severance or advance)',
  'tfr versato a un fondo': 'TFR paid into a fund',
  'indennità o trattenuta di preavviso': 'Notice pay or deduction',
  'buoni pasto / mensa': 'Meal vouchers / canteen',
  'trattenuta mensa': 'Canteen deduction',
  'trasferta': 'Travel allowance',
  'rimborso spese': 'Expense reimbursement',
  'fringe benefit': 'Fringe benefit',
  'welfare aziendale': 'Company welfare',
  'vitto e alloggio / indennità sostitutiva': 'Board and lodging / allowance instead',
  'retribuzione professionale docenti (rpd)': 'Teachers’ professional pay (RPD)',
  'compenso individuale accessorio (cia)': 'Individual additional pay (CIA)',
  'indennità di amministrazione o ente': 'Public body allowance',
  'indennità di disponibilità': 'Availability allowance',
  'compenso dal fondo d’istituto (scuola)': 'Pay from the school’s fund',
  'assenza non retribuita': 'Unpaid absence',
  'cessione del quinto / pignoramento': 'Salary-backed loan / garnishment',
  'prestito o anticipo da recuperare': 'Loan or advance to give back',
  'acconto o anticipo ricevuto': 'Advance received',
  'quota sindacale': 'Union fee',
  'multa disciplinare': 'Disciplinary fine',
  'risarcimento danni': 'Compensation for damage',
  'pensione (inps)': 'Pension (INPS)',
  'fondo fis': 'FIS fund',
  'tasse allo stato (irpef)': 'Tax to the State (IRPEF)',
  'tassa della regione': 'Regional tax',
  'tassa del comune': 'Municipal tax',
  'conto finale delle tasse': 'Final tax calculation',
  'risultato del 730': 'Result of the 730 tax return',
  'rimborso del 730': 'Refund from the 730 tax return',
  'assicurazione sanitaria': 'Health insurance',
  'fondo pensione': 'Pension fund',
  'rata di un prestito': 'Loan installment',
  'quota del sindacato': 'Union fee',
  'ferie usate': 'Vacation used',
  'permessi usati': 'Leave used',
  'straordinari': 'Overtime',
  'ore in più (part-time)': 'Extra hours (part-time)',
  'giorno di festa pagato': 'Paid public holiday',
  'extra per lavoro festivo': 'Extra for holiday work',
  'extra per riposo spostato': 'Extra for a moved day off',
  'extra per lavoro di notte': 'Extra for night work',
  'pezzo di tredicesima': 'Piece of 13th-month pay',
  'pezzo di quattordicesima': 'Piece of 14th-month pay',
  'ferie e gratifica (cassa edile)': 'Vacation and bonus (Cassa Edile)',
  'anticipo da restituire': 'Advance to give back',
  'liquidazione (tfr) pagata': 'Severance pay (TFR) paid',
  'preavviso': 'Notice pay',
  'cassa integrazione': 'Cassa integrazione (wage supplement)',
  'maternità o congedo': 'Maternity or parental leave',
  'ore lavorate': 'Hours worked',
  'giorni lavorati': 'Days worked',
  'stipendio del mese': 'Month’s salary',
  'retribuzione professionale docenti': 'Teachers’ professional pay',
  'compenso individuale accessorio': 'Individual additional pay',
  'stipendio tabellare': 'Contract salary',
  'indennità di amministrazione': 'Public body allowance',
  'ritenuta previdenziale pubblico impiego': 'Public employees’ pension contribution',
  'retribuzione mensile domestico': 'Domestic worker’s monthly pay',
  'indennità vitto e alloggio': 'Board and lodging allowance',
  'contributo cassa colf': 'Cassa Colf contribution',
  'contributi inps lavoro domestico': 'INPS contributions for domestic work',
  'accantonamento cassa edile': 'Set aside at the Cassa Edile',
  'anzianità professionale edile': 'Construction seniority bonus',
  'elemento variabile retribuzione': 'Variable pay element',
  'giornate agricole ordinarie': 'Regular farm work days',
  'terzo elemento agricolo': 'Third pay element in agriculture',
  'festività operai agricoli': 'Farm workers’ public holidays',
  'cassa extra legem': 'Extra legem fund',
  'indennità di navigazione': 'Sailing allowance',
  'giorni di imbarco': 'Days on board',
  'panatica': 'Food allowance on board',
  'straordinario forfettizzato marittimo': 'Flat-rate overtime at sea',
  'contributo fpls': 'FPLS contribution',
  'giornate spettacolo': 'Performance days',
  'compenso prove': 'Rehearsal pay',
  'diritti di immagine': 'Image rights',
  'indennità di funzione dirigente': 'Executive role allowance',
  'contributo previndai': 'Previndai contribution',
  'contributo fasdac': 'Fasdac contribution',
  'mbo dirigente': 'Executive MBO bonus',
  'liquidazione tfr': 'TFR paid out',
  'indennità sostitutiva preavviso': 'Pay in place of notice',
  'ferie non godute': 'Unused vacation',
  'conguaglio irpef': 'IRPEF adjustment',
  'costo a carico dell’azienda': 'Cost paid by the company',
  'riga senza descrizione': 'Row without a name',
  'trattenuta aziendale': 'Company deduction',
  'competenza aziendale': 'Company earning',
  'competenza calcolata a quantità': 'Earning based on a quantity',
  'dato di calcolo del cedolino': 'Figure used in the payslip’s calculations',
  'voce classificata manualmente': 'Item classified by hand',
};
/* Il nome di una voce come si mostra: quelli che non conosco restano come sul cedolino. */
function nomeVoce(nome) {
  if (LINGUA !== 'en') return nome;
  const testo = String(nome == null ? '' : nome);
  const chiave = testo.toLowerCase();
  if (Object.hasOwn(NOMI_INGLESI, chiave)) return NOMI_INGLESI[chiave];
  return testo.replace(/^Trattenuta gestionale (?=\S+$)/, 'Deduction ').replace(/^Competenza gestionale (?=\S+$)/, 'Earning ');
}

/* ---------- Messaggi di chi legge il documento ---------- */
const FRASI_LETTORE = [
  [/^Non ho capito quest[ae] rig(?:a|he): ([\s\S]*?)(?: e altre (\d+))?\. Se sono soldi dati o tolti, aggiungile alle voci\.$/, (_, righe, altre) => `I didn’t understand these rows: ${righe}${altre ? ` and ${altre} more` : ''}. If they are money given or taken off, add them to the items.`],
  [/^Questo file sembra un ([\s\S]*?), non una busta paga da lavoro dipendente\. Non è stato interpretato né salvato\.$/, (_, tipo) => `This file looks like something else (${fraseLettore(tipo)}), not an employee’s payslip. It was not analyzed or saved.`],
  [/^Le colonne della tabella voci sono state riconosciute solo in parte: controlla gli importi delle singole righe\.$/, 'The columns of the items table were only partly recognized: check the amounts row by row.'],
  [/^Il (competenze|trattenute|netto) non era leggibile ed è stato ricavato matematicamente dagli altri totali: verificalo sul cedolino\.$/, (_, quale) => `The ${{ competenze: 'gross pay', trattenute: 'total of the deductions', netto: 'net pay' }[quale]} could not be read and was worked out from the other totals: check it on the payslip.`],
  [/^Periodo di retribuzione non riconosciuto: inseriscilo a mano\.$/, 'Pay period not recognized: enter it by hand.'],
  [/^Non sono state riconosciute righe della tabella voci: compila o controlla le voci manualmente\.$/, 'No rows of the items table were recognized: fill in or check the items by hand.'],
  [/^Netto non riconosciuto: controllalo e inseriscilo manualmente\.$/, 'Net pay not recognized: check it and enter it by hand.'],
  [/^Affidabilità di estrazione bassa: controlla ogni campo prima di salvare\.$/, 'The document was read with low confidence: check every field before saving.'],
  [/^Estrazione da testo\/OCR: precisione limitata, controlla tutti i campi\.$/, 'Read from plain text or OCR: limited accuracy, check all the fields.'],
  [/^cedolino pensione$/, 'pension slip'],
  [/^Certificazione Unica \(CU\)$/, 'Certificazione Unica (CU), the yearly income certificate'],
  [/^modello 730$/, '730 tax return'],
  [/^modello F24$/, 'F24 tax payment form'],
  [/^contratto individuale di lavoro$/, 'employment contract'],
  [/^prospetto presenze$/, 'attendance sheet'],
  [/^cedolino di lavoro$/, 'payslip'],
  [/^documento non identificato$/, 'unidentified document'],
  [/^quadratura esatta del netto$/, 'the net pay adds up exactly'],
  [/^quadratura compatibile con arrotondamento$/, 'the net pay adds up, with rounding'],
  [/^somma delle competenze$/, 'sum of the earnings'],
  [/^somma delle trattenute$/, 'sum of the deductions'],
  [/^codice CNEL (\S+) esatto$/, 'same CNEL code, $1'],
  [/^denominazione compatibile$/, 'the name matches'],
  [/^(\d+) segnali nella denominazione$/, '$1 clues in the name'],
  [/^parole ufficiali CNEL: /, 'official CNEL words: '],
  [/^parole: /, 'words: '],
  [/^Contratto identificato nell’Open Data ufficiale CNEL\.[\s\S]*$/, 'Contract found in the official CNEL Open Data. BustaChiara does not have the detailed pay rules of this CCNL yet: name and code are official, the checks specific to the contract stay off.'],
  [/^default$/, 'default value'],
  [/^etichetta-coordinate$/, 'read next to its label'],
  [/^valore-coordinate$/, 'read from its position on the page'],
  [/^quadratura$/, 'worked out from the totals'],
  [/^ultimo-numero-riga$/, 'last number in the row'],
  [/^estrazione euristica$/, 'best guess'],
  [/^confermato dall’utente$/, 'confirmed by the user'],
  [/^preparo la terza lettura \((\d+)%\)…$/, 'preparing the third reading ($1%)…'],
  [/^terza lettura: individuo le righe…$/, 'third reading: finding the rows…'],
  [/^terza lettura: controllo le righe…$/, 'third reading: checking the rows…'],
];
function fraseLettore(testo) {
  if (LINGUA !== 'en') return testo;
  const frase = String(testo == null ? '' : testo);
  for (const [re, inglese] of FRASI_LETTORE) if (re.test(frase)) return frase.replace(re, inglese);
  return frase;
}

if (typeof document !== 'undefined') traduciPagina(); // la pagina è già scritta: prima si traduce, poi parte l'app
