/* ============================================================
   BustaChiara — Database normativo
   Tutte le cifre hanno una fonte e un livello di affidabilità:
   verificato:true  = dato normativo consolidato
   verificato:false = dato indicativo, VERIFICARE sul testo del
                      CCNL / circolare (link fornito)
   ============================================================ */

const FONTI = {
  cnel:      { label: 'CNEL — Archivio nazionale dei CCNL', url: 'https://www.cnel.it/archivio-contratti', cosa: 'Fonte ufficiale dei contratti collettivi depositati. Cerca il codice alfanumerico CNEL stampato sul cedolino (es. H052).' },
  inps:      { label: 'INPS — posizione contributiva', url: 'https://www.inps.it/it/it/lavoro/posizione-contributiva.html', cosa: 'Servizi ufficiali per consultare i contributi accreditati e segnalare periodi o retribuzioni mancanti.' },
  inpsEstratto: { label: 'INPS — estratto conto contributivo', url: 'https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.consultazione-estratto-conto-contributivo-previdenziale-50119.consultazione-estratto-conto-contributivo-previdenziale.html', cosa: 'Elenca contributi da lavoro, figurativi, volontari e da riscatto registrati a tuo nome; permette di segnalare anomalie.' },
  inpsFis:   { label: 'INPS — Fondo di Integrazione Salariale (FIS)', url: 'https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.50262.fondo-d-integrazione-salariale-fis-.html', cosa: 'Pagina ufficiale che spiega chi è coperto dal FIS e quale tutela finanzia il contributo.' },
  inpsTfr:   { label: 'INPS — Fondo di garanzia TFR e crediti di lavoro', url: 'https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.50186.fondo-di-garanzia-del-tfr-e-dei-crediti-di-lavoro.html', cosa: 'Spiega quando il Fondo INPS paga TFR e ultimi crediti di lavoro al posto di un datore insolvente.' },
  inpsMalattia: { label: 'INPS — indennità di malattia', url: 'https://www.inps.it/it/it/dettaglio-approfondimento.schede-informative.indennit--di-malattia-e-visite-mediche-di-controllo.html', cosa: 'Spiega beneficiari, decorrenza, durata e percentuali dell’indennità di malattia per le diverse categorie.' },
  inpsCongedi: { label: 'INPS — congedi, permessi e certificati', url: 'https://www.inps.it/it/it/lavoro/congedi-permessi-e-certificati.html', cosa: 'Raccoglie i servizi ufficiali per maternità, paternità, congedi parentali e permessi retribuiti.' },
  ade:       { label: 'Agenzia delle Entrate — dati della precompilata', url: 'https://infoprecompilata.agenziaentrate.gov.it/portale/cosa-contiene', cosa: 'Spiega quali dati della CU entrano nella dichiarazione: reddito, ritenute IRPEF, addizionali, premi e rimborsi.' },
  adeLavoro: { label: 'Agenzia delle Entrate — redditi di lavoro dipendente', url: 'https://infoprecompilata.agenziaentrate.gov.it/portale/quadro-rc', cosa: 'Pagina ufficiale su redditi da lavoro, detrazioni, ritenute IRPEF e addizionali riportati in dichiarazione.' },
  bilancio2026: { label: 'Gazzetta Ufficiale — Legge di bilancio 2026, art. 1', url: 'https://www.gazzettaufficiale.it/atto/serie_generale/caricaArticolo?art.codiceRedazionale=26A00149&art.dataPubblicazioneGazzetta=2026-01-21&art.flagTipoArticolo=0&art.idArticolo=1&art.idGruppo=1&art.idSottoArticolo=1&art.idSottoArticolo1=10&art.progressivo=1&art.versione=1', cosa: 'Testo ufficiale dei commi 1–100: rinnovi contrattuali, premi di produttività e buoni pasto sono ai commi 7, 9 e 14.' },
  inpsAliquote: { label: 'INPS — circolare 117/2022, tabella delle aliquote', url: 'https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2022/10/Circolare_13970/Allegati/14969_Circolare-numero-117-del-20-10-2022_Allegato-n-1.pdf', cosa: 'Tabella ufficiale con la parte di contributi a carico del lavoratore: pensione (IVS) e cassa integrazione straordinaria (CIGS).' },
  inpsApprendisti: { label: 'INPS — circolare 108/2018 sull’apprendistato', url: 'https://www.inps.it/bussola/VisualizzaDoc.aspx?sVirtualURL=/Circolari/Circolare+numero+108+del+14-11-2018.htm', cosa: 'Spiega i contributi dell’apprendistato, compresa l’aliquota ridotta a carico dell’apprendista.' },
  inpsFisRidotto: { label: 'INPS — circolare 5/2025 sul FIS ridotto', url: 'https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2025/01/Circolare_14781/Allegati/15789_Circolare-numero-5-del-20-01-2025.pdf', cosa: 'Dal 2025 riduce il contributo FIS per le aziende fino a 5 dipendenti che non lo usano da almeno 24 mesi.' },
  adeTrasferte: { label: 'Agenzia delle Entrate — circolare 15/E del 2025 sulle trasferte', url: 'https://www.agenziaentrate.gov.it/portale/documents/20143/8410837/Circolare+n.+15+del+22_12_2025.pdf/ea6aa7af-f133-2381-8750-6c3b871b7bc6', cosa: 'Limiti esenti per le indennità di trasferta in Italia e all’estero e regole sui rimborsi tracciabili.' },
  adeFringe: { label: 'Agenzia delle Entrate — circolare 4/E sui fringe benefit', url: 'https://def.finanze.it/DocTribFrontend/getContent.do?id=%7B7CC565F8-09C0-4BC6-B725-9E556F578021%7D', cosa: 'Soglie esenti di beni e servizi dati dall’azienda, con il limite più alto per chi ha figli a carico.' },
  lavoroPrevidenza: { label: 'Ministero del Lavoro — previdenza complementare dal 1° luglio 2026', url: 'https://lavoro.gov.it/previdenza-complementare/comunicazione/notizie/previdenza-complementare-le-novita-della-legge-di-bilancio-2026-legge-1992025-vigore-dal-1deg-luglio-2026', cosa: 'Adesione automatica al fondo pensione per chi è al primo impiego e i 60 giorni per rinunciare.' },
  lavoroFondiFisco: { label: 'Ministero del Lavoro — vantaggi fiscali dei fondi pensione', url: 'https://lavoro.gov.it/previdenza-complementare/educazione-previdenziale/incentivazione-fiscale', cosa: 'Quanto si può dedurre ogni anno e come sono tassate le prestazioni dei fondi pensione.' },
  legge151: { label: 'Normattiva — L. 151/2025, festa nazionale del 4 ottobre', url: 'https://www.normattiva.it/eli/id/2025/10/10/25G00153/ORIGINAL', cosa: 'Dal 2026 il 4 ottobre, San Francesco, è festa nazionale.' },
  finanze:   { label: 'Dip. Finanze — aliquote regionali IRPEF', url: 'https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/addregirpef/download/tabella.htm', cosa: 'Elenchi ufficiali, aggiornati quotidianamente, di aliquote ed esenzioni dell’addizionale regionale per ogni anno.' },
  finanzeComune: { label: 'Dip. Finanze — aliquote comunali IRPEF', url: 'https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_addcomirpef/download/tabella.htm', cosa: 'Elenchi ufficiali delle aliquote e delle soglie di esenzione deliberate da ogni comune, divisi per anno.' },
  normattiva:{ label: 'Normattiva — testi di legge', url: 'https://www.normattiva.it', cosa: 'Testo vigente di leggi e decreti citati in busta (D.lgs. 66/2003, art. 2120 c.c., L. 207/2024…).' },
  covip:     { label: 'COVIP — guida alla previdenza complementare', url: 'https://www.covip.it/per-il-cittadino/educazione-previdenziale/guida-introduttiva-alla-previdenza-complementare', cosa: 'Guida ufficiale per capire fondi pensione, costi, rischi, prestazioni e scelte sul TFR.' },
  inl:       { label: 'Ispettorato Nazionale del Lavoro — servizi per lavoratori', url: 'https://www.ispettorato.gov.it/servizi-e-modulistica/per-i-lavoratori/', cosa: 'Moduli e canali ufficiali per richieste di intervento ispettivo e altri servizi destinati ai lavoratori.' },
  inail:     { label: 'INAIL — incidenti e infortuni sul lavoro', url: 'https://www.inail.it/portale/assicurazione/it/lassicurazione-inail/La-tutela-assicurativa-nell-ue/Incidenti-e-infortuni-sul-lavoro.html', cosa: 'Spiega che cosa è un infortunio sul lavoro e cosa devono fare subito lavoratore e datore.' },
  istat:     { label: 'ISTAT — indice FOI per rivalutazioni', url: 'https://www.istat.it/notizia/indice-dei-prezzi-per-le-rivalutazioni-monetarie/', cosa: 'Indice ufficiale FOI senza tabacchi usato anche nel meccanismo legale di rivalutazione del TFR.' },
  wikilabour:{ label: 'WikiLabour (CGIL)', url: 'https://www.wikilabour.it', cosa: 'Dizionario dei diritti del lavoro, spiegazioni pratiche voce per voce.' },
  cliclavoro:{ label: 'Cliclavoro (Min. Lavoro)', url: 'https://www.cliclavoro.gov.it', cosa: 'Portale del Ministero del Lavoro: contratti, dimissioni telematiche, servizi.' },
  fonte:     { label: 'Fon.Te. — Fondo pensione Commercio/Turismo/Servizi', url: 'https://www.fondofonte.it', cosa: 'Statuto, contributi datore/lavoratore, comparti e rendimenti del fondo negoziale del tuo settore.' },
  fast:      { label: 'Fondo FAST — sanità integrativa Turismo', url: 'https://www.fondofast.it', cosa: 'Prestazioni sanitarie integrative comprese nella tua iscrizione (rimborsi visite, diagnostica…). Se lo paghi in busta, USALO.' },
  est:       { label: 'Fondo EST — sanità integrativa Commercio', url: 'https://www.fondoest.it', cosa: 'Sanità integrativa del Terziario/Commercio.' },
  cometa:    { label: 'Cometa — fondo pensione metalmeccanici', url: 'https://www.cometafondo.it', cosa: 'Fondo negoziale dei metalmeccanici.' },
  filcams:   { label: 'FILCAMS CGIL', url: 'https://www.filcams.cgil.it', cosa: 'Sindacato commercio/turismo: tabelle retributive aggiornate e assistenza vertenze.' },
  fisascat:  { label: 'FISASCAT CISL', url: 'https://www.fisascat.it', cosa: 'Sindacato commercio/turismo: sintesi dei rinnovi e tabelle.' },
  uiltucs:   { label: 'UILTuCS', url: 'https://www.uiltucs.it', cosa: 'Sindacato commercio/turismo.' },
  federalberghi: { label: 'Federalberghi (parte datoriale CCNL Turismo)', url: 'https://www.federalberghi.it', cosa: 'Testo e circolari applicative del CCNL Turismo — Alberghi.' },
  fipe:      { label: 'FIPE — testo CCNL Pubblici Esercizi H05Y', url: 'https://www.fipe.it/2025/03/10/area-lavoro/ccnl-fipe-testo/ccnl-fipe-il-testo/', cosa: 'Pagina ufficiale FIPE del CCNL Pubblici Esercizi, Ristorazione collettiva e commerciale e Turismo, codice CNEL H05Y.' },
  confcommercio: { label: 'Confcommercio', url: 'https://www.confcommercio.it', cosa: 'Parte datoriale dei CCNL Terziario e Turismo.' },
  contrattocommercio: { label: 'Testo CCNL Terziario (commentato)', url: 'https://www.contrattocommercio.it', cosa: 'Articolato completo del CCNL Commercio/Terziario, articolo per articolo.' },
  patronato: { label: 'Patronato / CAF (INCA, ACLI, ITAL…)', url: 'https://www.inca.it', cosa: 'Controllo gratuito di buste paga, posizioni contributive, dimissioni, vertenze.' },
};

/* ---------- Regole fiscali e contributive per anno ----------
   È l'UNICO posto in cui si scrivono numeri che cambiano con le leggi.
   Per aggiornare l'app a un anno nuovo: copiare il blocco dell'ultimo anno,
   cambiare i valori e, per ciascuno, `norma` (riferimento) e `fonte` (id in FONTI).
   Nei testi si usa {{chiave}}: il valore segue l'anno della busta paga.
   `v: ''` significa che in quell'anno la regola non esisteva. */
const FESTIVITA_FINO_AL_2025 = '1/1, 6/1, Lunedì dell’Angelo, 25/4, 1/5, 2/6, 15/8, 1/11, 8/12, 25/12, 26/12';
const FRASE_TURNI_2026 = 'Nel 2026 su questi soldi si può pagare il 15% al posto dell’IRPEF, fino a 1.500 € l’anno: vale nel settore privato, esclusi turismo e ristorazione, se nel 2025 il tuo reddito da lavoro dipendente non ha superato 40.000 €. In turismo e ristorazione c’è invece un trattamento del 15% non tassato su notturno e straordinario festivo, dal 1° gennaio al 30 settembre 2026: va chiesto al datore, con lo stesso limite di reddito.';
/* Valori uguali in più anni: si scrivono una volta sola, con il loro riferimento. */
const SOGLIE_COMUNI = {
  ivs: { v: '9,19%', norma: 'Circolare INPS 117/2022, all. 1', fonte: 'inpsAliquote' },
  ivsCigs: { v: '9,49%', norma: 'IVS 9,19% + CIGS 0,30%, circolare INPS 117/2022, all. 1', fonte: 'inpsAliquote' },
  ivsApprendisti: { v: '5,84%', norma: 'Circolare INPS 108/2018', fonte: 'inpsApprendisti' },
  fisPiccole: { v: '0,167%', norma: 'Un terzo dello 0,50%, aziende fino a 5 dipendenti', fonte: 'inpsFis' },
  fisGrandi: { v: '0,267%', norma: 'Un terzo dello 0,80%, aziende oltre 5 dipendenti', fonte: 'inpsFis' },
  trasfertaItalia: { v: '46,48 €', norma: 'TUIR art. 51 c. 5, circolare 15/E del 2025', fonte: 'adeTrasferte' },
  trasfertaEstero: { v: '77,47 €', norma: 'TUIR art. 51 c. 5, circolare 15/E del 2025', fonte: 'adeTrasferte' },
  fringe: { v: '1.000 €', norma: 'L. 213/2023 c. 16 per il 2024; L. 207/2024 c. 390 per 2025–2027', fonte: 'adeFringe' },
  fringeFigli: { v: '2.000 €', norma: 'L. 213/2023 c. 16 per il 2024; L. 207/2024 c. 390 per 2025–2027', fonte: 'adeFringe' },
  buonoCartaceo: { v: '4 €', norma: 'TUIR art. 51 c. 2 lett. c', fonte: 'bilancio2026' },
  premioReddito: { v: '80.000 €', norma: 'L. 208/2015 c. 186', fonte: 'normattiva' },
  cuneoMin: { v: '20.000 €', norma: 'L. 207/2024 c. 6', fonte: 'normattiva' },
  cuneoPieno: { v: '32.000 €', norma: 'L. 207/2024 c. 6', fonte: 'normattiva' },
  cuneoMax: { v: '40.000 €', norma: 'L. 207/2024 c. 6', fonte: 'normattiva' },
  cuneoImporto: { v: '1.000 €', norma: 'L. 207/2024 c. 6', fonte: 'normattiva' },
  cuneoMese: { v: '83,33 €', norma: '1.000 € ÷ 12, L. 207/2024 c. 6', fonte: 'normattiva' },
};
const SOGLIE_FINO_AL_2025 = {
  ...SOGLIE_COMUNI,
  buonoElettronico: { v: '8 €', norma: 'TUIR art. 51 c. 2 lett. c, testo fino al 2025', fonte: 'bilancio2026' },
  premioAliquota: { v: 'del 5%', norma: 'L. 213/2023 c. 18 per il 2024; L. 207/2024 c. 385 per il 2025', fonte: 'normattiva' },
  premioTetto: { v: '3.000 €', norma: 'L. 208/2015 c. 182', fonte: 'normattiva' },
  deduzioneFondi: { v: '5.164,57 €', norma: 'D.lgs. 252/2005 art. 8 c. 4, testo fino al 2025', fonte: 'normattiva' },
  festivitaNumero: { v: '11', norma: 'L. 260/1949', fonte: 'normattiva' },
  festivitaElenco: { v: FESTIVITA_FINO_AL_2025, norma: 'L. 260/1949', fonte: 'normattiva' },
  rinnoviAliquota: { v: '' }, rinnoviReddito: { v: '' }, fraseTurni: { v: '' },
};
const FISCO = {
  2024: {
    irpef: [ { fino: 28000, aliq: 23 }, { fino: 50000, aliq: 35 }, { fino: Infinity, aliq: 43 } ],
    irpefFonte: 'D.lgs. 216/2023 (riforma primo modulo): 3 scaglioni.',
    detrazLavDip: { base: 1955, soglia1: 15000, soglia2: 28000, soglia3: 50000, quota2: 1910, extra2: 1190, bonus65: [25000, 35000] },
    cuneoContributivo: { attivo: true, testo: 'Nel 2024 il taglio del cuneo era CONTRIBUTIVO: −6% (redditi ≤ 35.000) o −7% (≤ 25.000) sui contributi IVS del lavoratore. Dal 2025 è stato sostituito da bonus/detrazione fiscale.' },
    bonusL207: null,
    trattIntegrativo: { importo: 1200, soglia: 15000 },
    ivs: 9.19, cigs: 0.30, ivsApprendisti: 5.84, fisLavoratore: [0.167, 0.267],
    tfrCoeff: 13.5, tfrRivalsa: 0.50,
    soglie: { ...SOGLIE_FINO_AL_2025, premioPeriodo: { v: 'nel 2024', norma: 'L. 213/2023 c. 18', fonte: 'normattiva' }, fisRidotto: { v: '' } },
  },
  2025: {
    irpef: [ { fino: 28000, aliq: 23 }, { fino: 50000, aliq: 35 }, { fino: Infinity, aliq: 43 } ],
    irpefFonte: 'L. 207/2024 (Bilancio 2025): aliquote 23/35/43 confermate.',
    detrazLavDip: { base: 1955, soglia1: 15000, soglia2: 28000, soglia3: 50000, quota2: 1910, extra2: 1190, bonus65: [25000, 35000] },
    bonusL207: { fasce: [ { fino: 8500, perc: 7.1 }, { fino: 15000, perc: 5.3 }, { fino: 20000, perc: 4.8 } ],
      ulteriore: { min: 20000, pieno: 32000, max: 40000, importo: 1000 },
      fonte: 'L. 207/2024, art. 1 c. 4–9: somma esente fino a 20.000 € di reddito; detrazione aggiuntiva 1.000 € (20–32 mila), decrescente fino a 40.000.' },
    trattIntegrativo: { importo: 1200, soglia: 15000 },
    ivs: 9.19, cigs: 0.30, ivsApprendisti: 5.84, fisLavoratore: [0.1, 0.167, 0.267],
    tfrCoeff: 13.5, tfrRivalsa: 0.50,
    soglie: { ...SOGLIE_FINO_AL_2025, premioPeriodo: { v: 'nel 2025', norma: 'L. 207/2024 c. 385', fonte: 'normattiva' },
      fisRidotto: { v: '0,10%', norma: 'Un terzo dello 0,30%, circolare INPS 5/2025', fonte: 'inpsFisRidotto' } },
  },
  2026: {
    irpef: [ { fino: 28000, aliq: 23 }, { fino: 50000, aliq: 33 }, { fino: Infinity, aliq: 43 } ],
    irpefFonte: 'L. 199/2025 (Bilancio 2026): seconda aliquota ridotta dal 35% al 33% (risparmio max ≈ 440 €/anno; sterilizzato sopra 200.000 € di reddito).',
    detrazLavDip: { base: 1955, soglia1: 15000, soglia2: 28000, soglia3: 50000, quota2: 1910, extra2: 1190, bonus65: [25000, 35000] },
    bonusL207: { fasce: [ { fino: 8500, perc: 7.1 }, { fino: 15000, perc: 5.3 }, { fino: 20000, perc: 4.8 } ],
      ulteriore: { min: 20000, pieno: 32000, max: 40000, importo: 1000 },
      fonte: 'Impianto L. 207/2024 confermato per il 2026 dalla L. 199/2025.' },
    trattIntegrativo: { importo: 1200, soglia: 15000 },
    impSostRinnovi: { aliq: 5, sogliaReddito: 33000, fonte: 'L. 199/2025, art. 1 c. 7: nel 2026 imposta sostitutiva 5% sugli incrementi dei rinnovi sottoscritti dal 1° gennaio 2024 al 31 dicembre 2026, per lavoratori privati con reddito di lavoro dipendente 2025 non superiore a 33.000 €. In busta può apparire come “Imponibile rinnovi” + “Imposta sostitutiva”.' },
    ivs: 9.19, cigs: 0.30, ivsApprendisti: 5.84, fisLavoratore: [0.1, 0.167, 0.267],
    tfrCoeff: 13.5, tfrRivalsa: 0.50,
    soglie: { ...SOGLIE_COMUNI,
      fisRidotto: { v: '0,10%', norma: 'Un terzo dello 0,30%, circolare INPS 5/2025', fonte: 'inpsFisRidotto' },
      buonoElettronico: { v: '10 €', norma: 'L. 199/2025 art. 1 c. 14', fonte: 'bilancio2026' },
      premioAliquota: { v: 'dell’1%', norma: 'L. 199/2025 art. 1 c. 9', fonte: 'bilancio2026' },
      premioTetto: { v: '5.000 €', norma: 'L. 199/2025 art. 1 c. 9', fonte: 'bilancio2026' },
      premioPeriodo: { v: 'nel 2026 e 2027', norma: 'L. 199/2025 art. 1 c. 9', fonte: 'bilancio2026' },
      deduzioneFondi: { v: '5.300 €', norma: 'L. 199/2025 art. 1 c. 201', fonte: 'lavoroFondiFisco' },
      festivitaNumero: { v: '12', norma: 'L. 260/1949 e L. 151/2025', fonte: 'legge151' },
      festivitaElenco: { v: FESTIVITA_FINO_AL_2025.replace('1/11', '4/10 (San Francesco, dal 2026), 1/11'), norma: 'L. 260/1949 e L. 151/2025', fonte: 'legge151' },
      rinnoviAliquota: { v: '5%', norma: 'L. 199/2025 art. 1 c. 7', fonte: 'bilancio2026' },
      rinnoviReddito: { v: '33.000 €', norma: 'L. 199/2025 art. 1 c. 7', fonte: 'bilancio2026' },
      fraseTurni: { v: FRASE_TURNI_2026, norma: 'L. 199/2025 art. 1 c. 10-11 e 18-21', fonte: 'bilancio2026' } },
  },
};

/* Anno di regole da usare per una busta: quello esatto, oppure il più vicino in
   archivio (dichiarato alla persona). Non si stimano mai regole future. */
function annoRegole(anno) {
  const years = Object.keys(FISCO).map(Number).sort((a, b) => a - b);
  const year = Number(anno);
  if (!Number.isFinite(year) || !year) return years[years.length - 1];
  if (FISCO[year]) return year;
  return year > years[years.length - 1] ? years[years.length - 1] : years.find(item => item >= year);
}
/* Sostituisce {{chiave}} con il valore dell'anno. */
function testoAnno(testo, anno) {
  const soglie = FISCO[annoRegole(anno)].soglie;
  return String(testo == null ? '' : testo)
    .replace(/\{\{(\w+)\}\}/g, (match, key) => soglie[key] ? soglie[key].v : match)
    .replace(/\s{2,}/g, ' ').trim();
}

/* Detrazione lavoro dipendente annua (art. 13 TUIR) */
function detrazioneLavDip(anno, reddito) {
  const p = FISCO[annoRegole(anno)].detrazLavDip;
  let d = 0;
  if (reddito <= p.soglia1) d = p.base;
  else if (reddito <= p.soglia2) d = p.quota2 + p.extra2 * (p.soglia2 - reddito) / (p.soglia2 - p.soglia1);
  else if (reddito <= p.soglia3) d = p.quota2 * (p.soglia3 - reddito) / (p.soglia3 - p.soglia2);
  if (reddito > p.bonus65[0] && reddito <= p.bonus65[1]) d += 65;
  return Math.max(0, d);
}
function irpefLordaAnnua(anno, imponibile) {
  const sc = FISCO[annoRegole(anno)].irpef;
  let resto = imponibile, prec = 0, tot = 0;
  for (const s of sc) {
    const quota = Math.min(resto, s.fino - prec);
    if (quota <= 0) break;
    tot += quota * s.aliq / 100; resto -= quota; prec = s.fino;
  }
  return tot;
}
function ulterioreDetrazioneL207(anno, reddito) {
  const b = FISCO[annoRegole(anno)].bonusL207;
  if (!b) return 0;
  const u = b.ulteriore;
  if (reddito <= u.min || reddito > u.max) return 0;
  if (reddito <= u.pieno) return u.importo;
  return u.importo * (u.max - reddito) / (u.max - u.pieno);
}
function bonusL207Perc(anno, reddito) {
  const b = FISCO[annoRegole(anno)].bonusL207;
  if (!b) return 0;
  for (const f of b.fasce) if (reddito <= f.fino) return f.perc;
  return 0;
}

/* ---------- Diritti minimi di LEGGE (valgono per tutti, il CCNL può solo migliorarli) ---------- */
const LEGGE = [
  { id: 'ferie', titolo: 'Ferie: minimo di legge 4 settimane', testo: 'Il D.lgs. 66/2003 (art. 10) garantisce ALMENO 4 settimane di ferie retribuite l’anno: almeno 2 vanno godute nell’anno di maturazione, le altre 2 entro 18 mesi. Le ferie NON sono monetizzabili se non alla cessazione del rapporto. Il CCNL può darne di più (es. 26 giorni nel Turismo/Commercio).', fonti: ['normattiva', 'wikilabour'] },
  { id: 'riposi', titolo: 'Quanto puoi lavorare di fila: riposi e orario massimo', testo: 'La legge (D.lgs. 66/2003) fissa tre limiti. 1) Tra la fine di un turno e l’inizio del successivo devono passare almeno 11 ore. 2) Ogni 7 giorni hai diritto a un riposo di almeno 24 ore consecutive: in pratica, di regola, non più di 6 giorni di lavoro di fila (in alcuni settori, come il turismo, il riposo può essere spostato e cumulato su un periodo di 14 giorni: chiedi come è regolato nel tuo CCNL). 3) In media non si possono superare le 48 ore a settimana, straordinari compresi. Se lavori più di 6 ore di fila hai diritto a una pausa (almeno 10 minuti, salvo migliorie del CCNL).', fonti: ['normattiva'] },
  { id: 'festivita', titolo: 'Festività nazionali retribuite', testo: '{{festivitaNumero}} festività: {{festivitaElenco}}, più il santo patrono. Se lavori in una festività hai diritto alla maggiorazione prevista dal CCNL; il 4 novembre (festività soppressa) è di solito compensato con permessi “ex festività”.', fonti: ['legge151', 'normattiva'] },
  { id: 'tfr', titolo: 'TFR (art. 2120 c.c.)', testo: 'Ogni anno si accantona la retribuzione utile ÷ 13,5. Dal lordo accantonato si sottrae lo 0,50% dell’imponibile previdenziale (rivalsa del contributo IVS). Il TFR in azienda si rivaluta ogni anno dell’1,5% + 75% dell’inflazione FOI. Se l’azienda fallisce, paga il Fondo di Garanzia INPS.', fonti: ['normattiva', 'istat', 'inps'] },
  { id: 'busta', titolo: 'Diritto alla busta paga chiara', testo: 'La L. 4/1953 obbliga il datore a consegnare un prospetto paga con tutti gli elementi della retribuzione e delle trattenute. Errori sistematici o voci opache sono contestabili: conserva TUTTE le buste (prescrizione crediti retributivi: 5 anni).', fonti: ['normattiva', 'inl'] },
  { id: 'retribuzione', titolo: 'Retribuzione proporzionata (art. 36 Cost.)', testo: 'La retribuzione deve essere proporzionata e sufficiente. In pratica i giudici usano i minimi tabellari del CCNL di settore come parametro: se prendi meno del minimo del tuo livello, è un campanello d’allarme serio.', fonti: ['normattiva', 'patronato'] },
  { id: 'malattia', titolo: 'Malattia: quando e quanto vieni pagato', testo: 'Come funziona, passo per passo. 1) Avvisa subito il datore secondo le regole aziendali e fatti fare il certificato telematico dal medico (arriva all’INPS da solo: a te serve solo il numero di protocollo). 2) I primi 3 giorni sono la “carenza”: l’INPS non paga nulla; nella maggior parte dei CCNL li paga il datore (spesso al 100%, ma dipende dal contratto — nel Turismo è previsto un numero massimo di eventi l’anno). 3) Dal 4° al 20° giorno l’INPS paga il 50% della retribuzione media giornaliera; dal 21° al 180° il 66,66%. Molti CCNL aggiungono un’integrazione del datore fino al 75–100%. 4) Massimo indennizzabile INPS: 180 giorni l’anno. ESEMPIO: 5 giorni a casa → giorni 1–3 pagati dal datore (se il CCNL lo prevede), giorni 4–5 pagati INPS al 50% + eventuale integrazione. ATTENZIONE al “comporto”: ogni CCNL fissa un periodo massimo di conservazione del posto (spesso 180 giorni, sommando gli episodi): superarlo può giustificare il licenziamento. Reperibilità per visite fiscali (settore privato): 10–12 e 17–19, tutti i giorni festivi compresi; assenza ingiustificata = perdita (parziale) dell’indennità.', fonti: ['inpsMalattia', 'wikilabour', 'cnel'] },
  { id: 'infortunio', titolo: 'Infortunio sul lavoro e in itinere', testo: 'Se ti fai male al lavoro (o nel tragitto casa-lavoro: “in itinere”), la tutela è INAIL, non INPS. Avvisa subito il datore, che deve denunciare l’infortunio entro 48 ore. Il giorno dell’evento lo paga il datore al 100%; i 3 giorni successivi il datore al 60% (salvo meglio da CCNL); dal 4° giorno paga l’INAIL: 60% della retribuzione fino al 90° giorno, 75% dal 91°. Molti CCNL integrano fino al 100%. Le cure e i postumi permanenti sono indennizzati a parte.', fonti: ['inail', 'normattiva', 'cnel'] },
  { id: 'congedi', titolo: 'Maternità, paternità, congedi parentali', testo: 'Maternità obbligatoria: 5 mesi (di regola 2 prima + 3 dopo il parto, o flessibilità fino a 5 dopo) all’80% INPS, che molti CCNL integrano al 100%. Divieto di licenziamento dalla gravidanza fino al 1° anno del bambino. Paternità obbligatoria: 10 giorni al 100% entro i 5 mesi dalla nascita. Congedo parentale (facoltativo, per entrambi): durata, limite di età del figlio e percentuali cambiano con la legge vigente; verifica sempre la pagina INPS aggiornata. Anche riposi giornalieri (“allattamento”): 2 ore al giorno nel primo anno.', fonti: ['inpsCongedi', 'normattiva'] },
  { id: 'straordinario', titolo: 'Straordinari: limiti e maggiorazioni', testo: 'È straordinario il lavoro oltre le 40 ore settimanali (o il minor orario fissato dal CCNL). Limite legale: 250 ore l’anno, salvo diversa previsione contrattuale, e sempre dentro la media delle 48 ore settimanali. Va pagato con la maggiorazione del CCNL (in genere +15% ÷ +50%, di più se notturno o festivo) o compensato con riposi se il contratto lo prevede. ESEMPIO: paga oraria 11,63 € → un’ora di straordinario al 15% vale 13,37 €. Gli straordinari pagati “fuori busta” non esistono per lo Stato: niente contributi, niente TFR, niente tutele se succede qualcosa.', fonti: ['normattiva', 'cnel', 'inl'] },
  { id: 'notturno', titolo: 'Lavoro notturno', testo: 'È notturno il lavoro che copre almeno 3 ore tra mezzanotte e le 5. Chi è “lavoratore notturno” abituale non può superare in media 8 ore nelle 24 e ha diritto a controlli sanitari periodici gratuiti. La maggiorazione economica la fissa il CCNL. Non sono obbligati al notturno: la madre di un figlio sotto i 3 anni (o il padre convivente in alternativa), il genitore unico affidatario di un figlio sotto i 12, chi assiste familiari con disabilità (L. 104).', fonti: ['normattiva', 'wikilabour'] },
  { id: 'permessi104', titolo: 'Permessi L. 104/1992', testo: '3 giorni al mese retribuiti (anche frazionabili in ore) per assistere familiari con disabilità grave, o per sé stessi se si è la persona con disabilità. Coperti da contribuzione figurativa: non riducono la pensione.', fonti: ['inpsCongedi'] },
  { id: 'studio', titolo: 'Permessi per studio ed esami', testo: 'Per legge (Statuto dei lavoratori) chi studia ha diritto a permessi retribuiti nei giorni d’esame e a turni che agevolino la frequenza. Molti CCNL aggiungono le “150 ore” di permessi studio nel triennio per corsi e diplomi. Se studi e lavori, cerca l’articolo “diritto allo studio” del tuo contratto.', fonti: ['normattiva', 'cnel'] },
  { id: 'prova', titolo: 'Periodo di prova', testo: 'Va scritto nel contratto PRIMA dell’inizio, altrimenti non esiste. La durata massima la fissa il CCNL (per impiegati tipicamente 30–60 giorni; fino a 6 mesi per ruoli alti; nei contratti a termine dev’essere proporzionata alla durata). Durante la prova entrambe le parti possono recedere senza preavviso e senza motivazione; malattia e infortunio sospendono la prova.', fonti: ['normattiva', 'wikilabour'] },
  { id: 'termine', titolo: 'Contratto a tempo determinato', testo: 'Massimo 12 mesi “liberi”; fino a 24 solo con causali previste da legge o contratti collettivi. Massimo 4 proroghe. Tra un contratto e il rinnovo devono passare 10 o 20 giorni (“stop & go”). Hai gli stessi diritti economici dei colleghi stabili (parità di trattamento) e, dopo 6 mesi, il diritto di precedenza sulle assunzioni stabili nelle stesse mansioni entro 12 mesi. Il termine e le causali devono risultare per iscritto.', fonti: ['normattiva', 'wikilabour'] },
  { id: 'parttime', titolo: 'Part-time: diritti pro-quota, non di serie B', testo: 'Stessi diritti dei full-time in proporzione alle ore: ferie, mensilità aggiuntive, TFR, malattia. Il contratto deve indicare per iscritto giorni e orari. Il lavoro “supplementare” (oltre l’orario part-time pattuito) va maggiorato (tipicamente +15% onnicomprensivo). Le clausole elastiche (spostamento orari) valgono solo se accettate per iscritto e con preavviso. Rifiutare la trasformazione da full a part-time (o viceversa) non è motivo di licenziamento.', fonti: ['normattiva', 'wikilabour'] },
  { id: 'apprendistato', titolo: 'Apprendistato', testo: 'È un contratto a contenuto formativo: retribuzione ridotta (sottoinquadramento fino a 2 livelli o percentuale crescente) in cambio di formazione REALE, con tutor e piano formativo. I contributi a tuo carico sono più bassi ({{ivsApprendisti}} invece di {{ivs}}: in busta la voce IVS è diversa). Durata massima in genere 3 anni (5 per alcune figure artigiane). Se la formazione non viene fatta, l’apprendistato può essere riqualificato come rapporto ordinario con le differenze retributive.', fonti: ['inps', 'wikilabour', 'cnel'] },
  { id: 'dimissioni', titolo: 'Dimissioni, preavviso e NASpI', testo: 'Le dimissioni valide sono SOLO telematiche (portale Servizi Lavoro con SPID o tramite patronato/sindacato): quelle “a voce” o su carta non valgono. Va rispettato il preavviso fissato dal CCNL (da 1-2 settimane a qualche mese, secondo livello e anzianità): se non lo rispetti, il datore può trattenerti l’equivalente. Con la giusta causa (es. stipendi non pagati) niente preavviso. La disoccupazione NASpI spetta se perdi il lavoro involontariamente (licenziamento, fine contratto) o con dimissioni per giusta causa: con le dimissioni volontarie normali NON spetta. Un genitore che si dimette entro il 1° anno del figlio deve convalidare all’Ispettorato e mantiene la NASpI.', fonti: ['cliclavoro', 'inps', 'patronato'] },
  { id: 'prescrizione', titolo: 'Tempi per reclamare', testo: 'Crediti retributivi: 5 anni. Per differenze retributive conserva buste e contratto e passa da sindacato o consulente. L’Ispettorato del Lavoro accetta segnalazioni anche riservate.', fonti: ['inl', 'patronato'] },
];

/* ---------- Database CCNL ----------
   ferie in giorni LAVORATIVI/anno; rol/exFest in ore/anno.
   verificato:false ⇒ mostrare avviso “verifica sul testo del CCNL”. */
const CCNL_DB = [
  {
    id: 'turismo-confcommercio', nome: 'Turismo — Alberghi (Confcommercio / Federalberghi)',
    cnel: ['H052'], match: [/alberghi/i, /federalberghi/i, /turismo(?!.*pubblici)/i, /h052/i],
    firmatari: 'Federalberghi, Faita, Fiavet + Filcams CGIL, Fisascat CISL, Uiltucs',
    ferie: { giorni: 26, nota: '26 giorni lavorativi (settimana su 6 giorni). Chi lavora su 5 giorni matura l’equivalente.', verificato: true },
    rol: { ore: 104, nota: 'Riduzione orario / permessi retribuiti a regime (aziende e anzianità piene); quote ridotte nei primi anni per alcune categorie. Il tuo cedolino ne mostra la maturazione reale nei “Ratei”.', verificato: false },
    exFest: { ore: 32, nota: '4 giornate ex festività (32 ore) di norma comprese/aggiuntive secondo l’articolo del CCNL.', verificato: false },
    mensilita: 14, quattordicesima: 'Matura dal 1/7 al 30/6, pagata con la retribuzione di giugno/luglio. Molte aziende la erogano a ratei mensili (14,33 ore/mese con divisore 172).',
    divisoreOrario: 172, divisoreGiorni: 26,
    scatti: 'Scatti di anzianità triennali (data del prossimo scatto stampata sul cedolino Zucchetti).',
    fondoPensione: { nome: 'Fon.Te.', fonte: 'fonte', datore: '0,55%', lavoratoreMin: '0,55%', tfr: '100% del TFR maturando per assunti dopo il 28/4/1993', verificato: true },
    sanitario: { nome: 'Fondo FAST', fonte: 'fast', nota: 'Quota dipendente tipica ~2 €/mese (visibile in busta), quota maggiore a carico azienda. Dà rimborsi sanitari reali: registrati sul sito e usalo.' },
    bilaterale: 'Ente Bilaterale Turismo territoriale (es. EBTT in Toscana): trattenuta ~0,30% dipendente + ~0,35% azienda.',
    minimi: { livelli: {}, nota: 'Le tabelle complete e le tranche di aumento del rinnovo sono sui siti sindacali.', verificato: false },
    fontiTesto: ['federalberghi', 'confcommercio', 'filcams', 'fisascat', 'uiltucs', 'cnel'],
  },
  {
    id: 'pubblici-esercizi-fipe', nome: 'Pubblici Esercizi, Ristorazione e Turismo (FIPE)',
    cnel: ['H05Y'], match: [/pubblici esercizi/i, /fipe/i, /ristorazione(?! collettiva angem)/i, /stabilimenti?\s+balneari/i, /h05y/i],
    firmatari: 'FIPE-Confcommercio + Filcams, Fisascat, Uiltucs (rinnovo giugno 2024)',
    ferie: { giorni: 26, nota: '26 giorni lavorativi (settimana su 6 giorni).', verificato: true },
    rol: { ore: 104, scaglioni: '32 ore nei primi 2 anni di anzianità, 68 dal 3°, 104 dal 4° (ROL + ex festività).', verificato: false },
    exFest: { ore: 32, nota: 'Comprese nel monte ore a scaglioni di cui sopra.', verificato: false },
    mensilita: 14, quattordicesima: 'Pari a una mensilità, maturazione al 30/6.',
    divisoreOrario: 172, divisoreGiorni: 26,
    scatti: 'Scatti triennali.',
    fondoPensione: { nome: 'Fon.Te.', fonte: 'fonte', datore: '0,55%', lavoratoreMin: '0,55%', tfr: '100% per assunti post 28/4/1993', verificato: false },
    sanitario: { nome: 'Fondo FAST', fonte: 'fast' },
    bilaterale: 'Ente Bilaterale Turismo territoriale.',
    minimi: { aggiornatoA: '2024 (rinnovo: +200 € a regime sul 4° livello, a tranche)', livelli: {}, nota: 'Tabelle per livello sui siti FIPE/sindacati.', verificato: false },
    fontiTesto: ['fipe', 'filcams', 'fisascat', 'uiltucs', 'cnel'],
  },
  {
    id: 'terziario-confcommercio', nome: 'Terziario, Distribuzione e Servizi (Commercio — Confcommercio)',
    cnel: ['H011'], match: [/terziario/i, /commercio/i, /distribuzione e servizi/i, /h011/i],
    firmatari: 'Confcommercio + Filcams, Fisascat, Uiltucs (rinnovo marzo 2024)',
    ferie: { giorni: 26, nota: '26 giorni lavorativi (settimana su 6 giorni).', verificato: true },
    rol: { ore: 72, scaglioni: 'Fino a 15 dipendenti: 56 ore/anno; oltre 15: 72 (con anzianità piena). Ex festività a parte (32 ore).', verificato: false },
    exFest: { ore: 32, verificato: false },
    mensilita: 14, quattordicesima: 'Matura 1/7–30/6, pagata a luglio.',
    divisoreOrario: 168, divisoreGiorni: 26,
    scatti: 'Scatti triennali (max 10).',
    fondoPensione: { nome: 'Fon.Te.', fonte: 'fonte', datore: '1,55%', lavoratoreMin: '0,55%', tfr: '100% per assunti post 28/4/1993', verificato: true },
    sanitario: { nome: 'Fondo EST', fonte: 'est' },
    bilaterale: 'Ente Bilaterale del Terziario territoriale.',
    minimi: { aggiornatoA: 'rinnovo 2024: +240 € a regime sul 4° livello, a tranche fino al 2027', livelli: {}, verificato: false },
    fontiTesto: ['contrattocommercio', 'confcommercio', 'filcams', 'cnel'],
  },
  {
    id: 'metalmeccanici-industria', nome: 'Metalmeccanici Industria (Federmeccanica)',
    cnel: ['C011'], match: [/metalmeccanic/i, /federmeccanica/i],
    firmatari: 'Federmeccanica/Assistal + FIOM, FIM, UILM (rinnovo novembre 2024)',
    ferie: { giorni: 20, nota: '4 settimane (20 giorni su settimana di 5). In più i PAR.', verificato: true },
    rol: { ore: 104, nota: 'PAR — Permessi Annui Retribuiti: 104 ore a regime (include ex festività).', verificato: false },
    exFest: { ore: 0, nota: 'Comprese nei PAR.', verificato: false },
    mensilita: 13, quattordicesima: 'NON prevista: i metalmeccanici hanno 13 mensilità.',
    divisoreOrario: 173, divisoreGiorni: 26,
    scatti: 'Scatti biennali.',
    fondoPensione: { nome: 'Cometa', fonte: 'cometa', datore: '2,0% (sui minimi)', lavoratoreMin: '1,2%', tfr: '100% per assunti post 28/4/1993', verificato: false },
    sanitario: { nome: 'MètaSalute', fonte: null, nota: 'Interamente a carico azienda (~156 €/anno).' },
    minimi: { aggiornatoA: 'rinnovo 2024: aumenti a tranche 2025–2027 (indicizzazione IPCA)', livelli: {}, verificato: false },
    fontiTesto: ['cnel'],
  },
  {
    id: 'metalmeccanici-artigiani', nome: 'Metalmeccanici Artigiani e PMI',
    cnel: [], match: [/metalmeccanic.*artigian/i, /area meccanica/i],
    firmatari: 'Confartigianato/CNA + FIOM, FIM, UILM',
    ferie: { giorni: 20, nota: '4 settimane.', verificato: true },
    rol: { ore: 40, nota: 'Monte ore ridotto rispetto all’industria; dipende da anzianità e dimensione.', verificato: false },
    mensilita: 13,
    divisoreOrario: 173, divisoreGiorni: 26,
    fondoPensione: { nome: 'Fondapi / Cometa (secondo accordo)', fonte: 'covip', verificato: false },
    sanitario: { nome: 'San.Arti.', fonte: null },
    minimi: { livelli: {}, verificato: false },
    fontiTesto: ['cnel'],
  },
  {
    id: 'edilizia-industria', nome: 'Edilizia Industria (e Cassa Edile)',
    cnel: [], match: [/edil/i, /cassa edile/i],
    firmatari: 'ANCE + Feneal UIL, Filca CISL, Fillea CGIL',
    ferie: { giorni: 20, nota: '4 settimane. ATTENZIONE: in edilizia ferie e gratifica natalizia degli OPERAI passano dalla CASSA EDILE (accantonamento ~18,5%): la busta è strutturalmente diversa.', verificato: true },
    rol: { ore: 88, nota: 'Riduzione orario tramite “festività soppresse” e ore di riduzione; gestione particolare.', verificato: false },
    mensilita: 13,
    divisoreOrario: 173, divisoreGiorni: 26,
    fondoPensione: { nome: 'Prevedi', fonte: 'covip', nota: 'Contributo contrattuale automatico anche senza adesione esplicita.', verificato: false },
    sanitario: { nome: 'Sanedil', fonte: null },
    minimi: { livelli: {}, verificato: false },
    fontiTesto: ['cnel'],
    note: 'Se sei operaio edile controlla anche il prospetto della Cassa Edile territoriale (APE, ferie, GNF).',
  },
  {
    id: 'studi-professionali', nome: 'Studi Professionali (Confprofessioni)',
    cnel: [], match: [/studi professionali/i, /confprofessioni/i],
    firmatari: 'Confprofessioni + Filcams, Fisascat, Uiltucs (rinnovo marzo 2024)',
    ferie: { giorni: 26, verificato: true },
    rol: { ore: 32, nota: 'ROL secondo anzianità/dimensione; ex festività a parte.', verificato: false },
    mensilita: 14, quattordicesima: 'Prevista (luglio).',
    divisoreOrario: 168, divisoreGiorni: 26,
    fondoPensione: { nome: 'Fon.Te. (sezione studi professionali)', fonte: 'fonte', verificato: false },
    sanitario: { nome: 'Cadiprof', fonte: null, nota: 'Interamente a carico del datore; dà rimborsi concreti.' },
    minimi: { livelli: {}, verificato: false },
    fontiTesto: ['cnel'],
  },
  {
    id: 'logistica-trasporto-merci', nome: 'Logistica, Trasporto merci e Spedizione',
    cnel: [], match: [/logistica/i, /trasporto merci/i, /spedizion/i, /autotrasport/i],
    firmatari: 'Associazioni datoriali del trasporto + Filt CGIL, Fit CISL, Uiltrasporti',
    ferie: { giorni: 26, nota: 'Impiegati 26 giorni; personale viaggiante con regole proprie.', verificato: false },
    rol: { ore: 40, nota: 'Monte ore variabile per qualifica (viaggiante/non viaggiante).', verificato: false },
    mensilita: 14, quattordicesima: 'Prevista.',
    divisoreOrario: 168, divisoreGiorni: 26,
    fondoPensione: { nome: 'consulta il CCNL (settore con più fondi)', fonte: 'covip', verificato: false },
    sanitario: { nome: 'Sanilog', fonte: null },
    minimi: { livelli: {}, verificato: false },
    fontiTesto: ['cnel'],
    note: 'Per gli autisti: controlla indennità di trasferta, ore di presenza e straordinario — è il settore con più contenzioso su queste voci.',
  },
  {
    id: 'chimico-farmaceutico', nome: 'Chimico-Farmaceutico Industria',
    cnel: [], match: [/chimic/i, /farmaceutic/i, /federchimica/i],
    firmatari: 'Federchimica/Farmindustria + Filctem, Femca, Uiltec',
    ferie: { giorni: 20, nota: '4 settimane + giorni aggiuntivi per anzianità.', verificato: false },
    rol: { ore: 40, nota: 'Riduzione orario secondo regime (giornalieri/turnisti).', verificato: false },
    mensilita: 13,
    divisoreOrario: 173, divisoreGiorni: 26,
    fondoPensione: { nome: 'Fonchim', fonte: 'covip', datore: '≈2,1%', lavoratoreMin: '≈1,2%', nota: 'Uno dei fondi negoziali più ricchi come contributo datoriale.', verificato: false },
    sanitario: { nome: 'Faschim', fonte: null },
    minimi: { livelli: {}, verificato: false },
    fontiTesto: ['cnel'],
  },
  {
    id: 'alimentare-industria', nome: 'Alimentare Industria',
    cnel: [], match: [/alimentar/i, /federalimentare/i],
    firmatari: 'Federalimentare + Fai, Flai, Uila',
    ferie: { giorni: 20, nota: '4 settimane.', verificato: false },
    rol: { ore: 40, verificato: false },
    mensilita: 14, quattordicesima: 'Prevista.',
    divisoreOrario: 173, divisoreGiorni: 26,
    fondoPensione: { nome: 'Alifond', fonte: 'covip', verificato: false },
    sanitario: { nome: 'FASA', fonte: null },
    minimi: { livelli: {}, verificato: false },
    fontiTesto: ['cnel'],
  },
  {
    id: 'tessile-moda', nome: 'Tessile, Abbigliamento, Moda Industria',
    cnel: [], match: [/tessil/i, /abbigliament/i, /moda/i],
    firmatari: 'SMI/Confindustria Moda + Filctem, Femca, Uiltec',
    ferie: { giorni: 20, verificato: false },
    rol: { ore: 40, verificato: false },
    mensilita: 13,
    divisoreOrario: 173, divisoreGiorni: 26,
    fondoPensione: { nome: 'Previmoda', fonte: 'covip', verificato: false },
    sanitario: { nome: 'Sanimoda', fonte: null },
    minimi: { livelli: {}, verificato: false },
    fontiTesto: ['cnel'],
  },
  {
    id: 'gomma-plastica', nome: 'Gomma e Materie Plastiche Industria',
    cnel: [], match: [/gomma/i, /plastic/i],
    firmatari: 'Federazione Gomma Plastica + Filctem, Femca, Uiltec',
    ferie: { giorni: 20, verificato: false }, rol: { ore: 40, verificato: false }, mensilita: 13,
    divisoreOrario: 173, divisoreGiorni: 26,
    fondoPensione: { nome: 'Fondogommaplastica', fonte: 'covip', verificato: false },
    minimi: { livelli: {}, verificato: false }, fontiTesto: ['cnel'],
  },
  {
    id: 'legno-arredo', nome: 'Legno e Arredo Industria',
    cnel: [], match: [/legno/i, /arredo/i],
    firmatari: 'FederlegnoArredo + Feneal, Filca, Fillea',
    ferie: { giorni: 20, verificato: false }, rol: { ore: 40, verificato: false }, mensilita: 13,
    divisoreOrario: 173, divisoreGiorni: 26,
    fondoPensione: { nome: 'Arco', fonte: 'covip', verificato: false },
    minimi: { livelli: {}, verificato: false }, fontiTesto: ['cnel'],
  },
  {
    id: 'telecomunicazioni', nome: 'Telecomunicazioni (TLC)',
    cnel: [], match: [/telecomunicazion/i, /\btlc\b/i, /asstel/i],
    firmatari: 'Asstel + Slc CGIL, Fistel CISL, Uilcom',
    ferie: { giorni: 20, verificato: false }, rol: { ore: 40, verificato: false }, mensilita: 13,
    divisoreOrario: 173, divisoreGiorni: 26,
    fondoPensione: { nome: 'Telemaco', fonte: 'covip', verificato: false },
    sanitario: { nome: 'ASSILT/Salute Sempre (per azienda)', fonte: null },
    minimi: { livelli: {}, verificato: false }, fontiTesto: ['cnel'],
  },
  {
    id: 'multiservizi', nome: 'Multiservizi / Pulizie e Servizi Integrati',
    cnel: [], match: [/multiservizi/i, /pulizi/i, /servizi integrati/i],
    firmatari: 'Associazioni imprese di servizi + Filcams, Fisascat, Uiltrasporti (rinnovo 2024 dopo 10+ anni)',
    ferie: { giorni: 26, verificato: false }, rol: { ore: 40, verificato: false }, mensilita: 14,
    quattordicesima: 'Prevista.',
    divisoreOrario: 173, divisoreGiorni: 26,
    fondoPensione: { nome: 'consulta il CCNL', fonte: 'covip', verificato: false },
    sanitario: { nome: 'ASIM', fonte: null },
    minimi: { livelli: {}, verificato: false }, fontiTesto: ['cnel'],
    note: 'Settore ad alta irregolarità: controlla SEMPRE che ore pagate = ore lavorate e il cambio appalto (art. 4: diritto al passaggio).',
  },
  {
    id: 'vigilanza-privata', nome: 'Vigilanza Privata e Servizi Fiduciari',
    cnel: [], match: [/vigilanza/i, /fiduciari/i, /guardie/i],
    firmatari: 'Associazioni istituti di vigilanza + Filcams, Fisascat, UILTuCS (rinnovo 2023)',
    ferie: { giorni: 26, verificato: false }, rol: { ore: 40, verificato: false }, mensilita: 14,
    divisoreOrario: 173, divisoreGiorni: 26,
    fondoPensione: { nome: 'consulta il CCNL', fonte: 'covip', verificato: false },
    minimi: { livelli: {}, verificato: false }, fontiTesto: ['cnel'],
    note: 'Storico problema di minimi bassi (sentenze su art. 36 Cost. per i servizi fiduciari): confronta sempre col rinnovo 2023.',
  },
  {
    id: 'sanita-privata', nome: 'Sanità Privata (AIOP-ARIS) / Case di cura',
    cnel: [], match: [/sanit.*privat/i, /aiop/i, /aris/i, /case di cura/i],
    firmatari: 'AIOP, ARIS + FP CGIL, CISL FP, UIL FPL',
    ferie: { giorni: 26, verificato: false }, rol: { ore: 40, verificato: false }, mensilita: 14,
    divisoreOrario: 165, divisoreGiorni: 26,
    fondoPensione: { nome: 'consulta il CCNL', fonte: 'covip', verificato: false },
    minimi: { livelli: {}, verificato: false }, fontiTesto: ['cnel'],
  },
  {
    id: 'lavoro-domestico', nome: 'Lavoro Domestico (colf, badanti, baby sitter)',
    cnel: [], match: [/domestic/i, /colf/i, /badant/i],
    firmatari: 'Fidaldo, Domina + Filcams, Fisascat, Uiltucs, Federcolf',
    ferie: { giorni: 26, verificato: true },
    rol: { ore: 0, nota: 'Non previsti ROL: regole proprie su riposi e festività.', verificato: false },
    mensilita: 13,
    divisoreOrario: 0, divisoreGiorni: 26,
    fondoPensione: { nome: 'non previsto (TFR con calcolo proprio)', fonte: null, verificato: false },
    sanitario: { nome: 'Cassa Colf', fonte: null },
    minimi: { livelli: {}, nota: 'Minimi aggiornati ogni anno a gennaio (tabelle ministeriali).', verificato: false },
    fontiTesto: ['cnel'],
    note: 'Contributi INPS con sistema a fasce orarie proprio: il cedolino è molto diverso da quello standard.',
  },
  {
    id: 'agenzie-somministrazione', nome: 'Somministrazione (lavoro interinale)',
    cnel: [], match: [/somministrazion/i, /interinal/i, /assolavoro/i],
    firmatari: 'Assolavoro + Felsa, Nidil, UILTemp',
    ferie: { giorni: 20, nota: 'Al lavoratore somministrato si applica ANCHE il CCNL dell’azienda utilizzatrice (parità di trattamento, art. 35 D.lgs. 81/2015): confronta entrambi.', verificato: false },
    rol: { ore: 0, verificato: false }, mensilita: 13,
    divisoreOrario: 0, divisoreGiorni: 26,
    fondoPensione: { nome: 'Fontemp', fonte: 'covip', verificato: false },
    sanitario: { nome: 'Ebitemp (ente bilaterale con molte prestazioni)', fonte: null },
    minimi: { livelli: {}, verificato: false }, fontiTesto: ['cnel'],
  },
  {
    id: 'agricoltura-operai', nome: 'Agricoltura — Operai agricoli e florovivaisti',
    cnel: [], match: [/agricol/i, /florovivais/i],
    firmatari: 'Confagricoltura, Coldiretti, CIA + Fai, Flai, Uila',
    ferie: { giorni: 26, verificato: false }, rol: { ore: 0, verificato: false }, mensilita: 14,
    divisoreOrario: 169, divisoreGiorni: 26,
    fondoPensione: { nome: 'Filcoop', fonte: 'covip', verificato: false },
    minimi: { livelli: {}, nota: 'Integrati dai contratti PROVINCIALI: i minimi veri sono nel CPL della tua provincia.', verificato: false },
    fontiTesto: ['cnel'],
  },
];

/* ---------- Dizionario voci: per CODICE Zucchetti ---------- */
const VOCI_CODICI = {
  'Z00001': { nome: 'Retribuzione ordinaria', cat: 'competenza', cosa: 'La paga delle ore ordinarie lavorate nel mese: paga oraria (retribuzione mensile ÷ divisore del CCNL) × ore. Perché compare: rende visibile quanta paga deriva dall’orario normale, separandola da straordinari, assenze e maggiorazioni.', controlla: 'Paga oraria = totale elementi retributivi ÷ divisore CCNL (es. 172 nel Turismo). Ore × paga oraria deve dare l’importo.', fonti: ['cnel'] },
  'Z00250': { nome: 'Ferie godute', cat: 'competenza', cosa: 'Ore di ferie che hai preso nel mese, pagate come se avessi lavorato. Scalano dal saldo ferie nei “Ratei”. Perché compare: documenta sia la continuità della paga sia le ore di riposo consumate.', controlla: 'Che le ore corrispondano ai giorni di ferie realmente presi.', fonti: ['normattiva', 'cnel'] },
  'Z00255': { nome: 'Permessi ROL goduti', cat: 'competenza', cosa: 'Ore di permesso retribuito (Riduzione Orario di Lavoro) godute. Scalano dal saldo permessi. Perché compare: il CCNL trasforma parte della riduzione d’orario in riposo pagato e il cedolino deve registrarne l’utilizzo.', controlla: 'Il monte ore annuo dipende dal CCNL e dall’anzianità.', fonti: ['cnel'] },
  'Z50000': { nome: 'Rateo 13ª mensilità', cat: 'competenza', cosa: 'Un dodicesimo della tredicesima erogato mese per mese invece che a dicembre (nel cedolino Zucchetti: 14,33 ore = divisore 172 ÷ 12). Perché esiste: la tredicesima matura poco alla volta durante i mesi lavorati.', controlla: 'Se ricevi il rateo ogni mese, a dicembre NON avrai la tredicesima piena: è già stata pagata a rate.', fonti: ['cnel'] },
  'Z50022': { nome: 'Rateo 14ª mensilità', cat: 'competenza', cosa: 'Un dodicesimo della quattordicesima, prevista solo da alcuni CCNL come Turismo e Commercio. Perché esiste: ripartisce nel periodo di maturazione una mensilità aggiuntiva che normalmente viene pagata in estate.', controlla: 'Se il rateo viene già pagato ogni mese non aspettarti la quattordicesima intera in estate.', fonti: ['cnel'] },
  'ZP9960': { nome: 'Arrotondamento mese precedente', cat: 'trattenuta', cosa: 'Recupero dei centesimi di arrotondamento del netto del mese scorso: partita di giro, si compensa col tempo.', controlla: 'Deve corrispondere all’“Arrotondamento” del cedolino precedente.' },
  'Z31210': { nome: 'Contributo Fondo FAST (sanità integrativa)', cat: 'trattenuta', cosa: 'Quota a tuo carico (tipicamente ~2 €/mese) per l’assistenza sanitaria integrativa del Turismo; l’azienda versa una quota maggiore.', controlla: 'Se la paghi, registrati su fondofast.it e usa i rimborsi: sono soldi tuoi.', fonti: ['fast'] },
  'Z00000': { nome: 'Contributo IVS (INPS)', cat: 'trattenuta', cosa: 'Il tuo contributo per la pensione: {{ivs}} dell’imponibile previdenziale ({{ivsCigs}} nelle aziende soggette a CIGS, {{ivsApprendisti}} per gli apprendisti). Perché esiste: finanzia il sistema previdenziale e accredita periodi e retribuzioni utili alla tua pensione.', controlla: 'Imponibile INPS × {{ivs}} (o {{ivsCigs}}). L’imponibile è arrotondato all’euro; verifica poi l’accredito nell’estratto conto.', fonti: ['inpsAliquote', 'inpsEstratto'] },
  'Z00054': { nome: 'Contributo FIS (Fondo Integrazione Salariale)', cat: 'trattenuta', cosa: 'Finanzia l’ammortizzatore sociale delle aziende senza cassa integrazione ordinaria. Quota lavoratore = 1/3 dell’aliquota totale (che dipende dalla dimensione aziendale). Perché esiste: alimenta la tutela economica che può intervenire quando l’attività viene ridotta o sospesa.', controlla: 'Percentuali a tuo carico: {{fisPiccole}} fino a 5 dipendenti, {{fisGrandi}} oltre. Dal 2025 alcune piccole aziende hanno la quota ridotta {{fisRidotto}}.', fonti: ['inpsFis'] },
  'F00880': { nome: 'Rimborso da 730', cat: 'competenza', cosa: 'Credito IRPEF risultante dalla tua dichiarazione dei redditi, rimborsato dal datore in busta (di solito da luglio).', controlla: 'Deve coincidere col rigo “credito” del prospetto di liquidazione del tuo 730.', fonti: ['ade'] },
  'F02000': { nome: 'Imponibile IRPEF', cat: 'dato', cosa: 'La base di calcolo dell’IRPEF del mese: in modo semplificato, retribuzione imponibile meno contributi deducibili a tuo carico. Perché compare: permette di vedere su quale cifra il datore ha calcolato le tasse, anche se non è denaro aggiunto o tolto da solo.', controlla: 'Totale competenze fiscalmente imponibili − contributi deducibili ≈ imponibile IRPEF.', fonti: ['adeLavoro'] },
  'F02010': { nome: 'IRPEF lorda', cat: 'dato', cosa: 'Imposta calcolata sull’imponibile usando gli scaglioni dell’anno, prima degli sconti fiscali. Perché compare: separa la tassa teorica dalle detrazioni e rende leggibile come si arriva alla ritenuta effettiva.', controlla: 'L’app la ricalcola nei Controlli usando le regole fiscali dell’anno.', fonti: ['adeLavoro'] },
  'F02500': { nome: 'Detrazioni lavoro dipendente', cat: 'dato', cosa: 'Sconto d’imposta per chi lavora dipendente (art. 13 TUIR), calcolato sul reddito annuo presunto. Perché esiste: riduce l’IRPEF tenendo conto del tipo di reddito e della sua entità; a fine anno il conguaglio adegua la stima al reddito reale.', controlla: 'Cambi di reddito in corso d’anno possono produrre differenze nel conguaglio di dicembre.', fonti: ['adeLavoro'] },
  'F02801': { nome: 'Ulteriore detrazione L. 207/2024 (taglio cuneo)', cat: 'dato', cosa: 'Detrazione extra per redditi tra {{cuneoMin}} e {{cuneoMax}}: {{cuneoImporto}} l’anno pieni fino a {{cuneoPieno}}, poi decrescente. Sotto {{cuneoMin}} diventa invece una somma esente in busta.', controlla: 'Circa {{cuneoMese}} al mese se il tuo reddito presunto è tra {{cuneoMin}} e {{cuneoPieno}}.', fonti: ['normattiva'] },
  'F03020': { nome: 'Ritenute IRPEF', cat: 'trattenuta', cosa: 'L’IRPEF effettivamente tolta dal lordo e versata dal datore allo Stato per tuo conto. Perché compare: il datore agisce come sostituto d’imposta, quindi anticipa mese per mese le tasse che poi saranno riepilogate nella CU.', controlla: 'In forma semplificata: IRPEF lorda − detrazioni = ritenuta, salvo conguagli e crediti.', fonti: ['adeLavoro'] },
  'F03320': { nome: 'Imponibile rinnovi CCNL (L. 199/2025)', cat: 'dato', cosa: 'La parte di paga che viene dagli aumenti dei rinnovi contrattuali firmati tra il 2024 e il 2026. Nel 2026 è tassata al 5% per i lavoratori privati che nel 2025 hanno avuto un reddito da lavoro dipendente fino a 33mila euro.', controlla: 'Su questo importo l’imposta è il 5% salvo rinuncia scritta: è una tassazione agevolata, non una trattenuta aggiuntiva.', fonti: ['bilancio2026'] },
  'F03325': { nome: 'Imposta sostitutiva 5% rinnovi (L. 199/2025)', cat: 'trattenuta', cosa: 'Il 5% applicato all’imponibile degli incrementi da rinnovo che rispetta le condizioni del comma 7.', controlla: 'Imponibile rinnovi × 5%. Verifica reddito 2025, settore privato e data di sottoscrizione del rinnovo.', fonti: ['bilancio2026'] },
  'F06000': { nome: 'Imponibile a tassazione separata/autonoma', cat: 'dato', cosa: 'Somme tassate a parte rispetto alla retribuzione corrente (es. arretrati, alcune mensilità aggiuntive o conguagli), con aliquota propria.', controlla: 'Chiedi al consulente/ufficio paghe QUALI somme sono finite qui: è la voce meno leggibile del cedolino.' },
  'F06010': { nome: 'IRPEF lorda su tassazione separata', cat: 'dato', cosa: 'Imposta calcolata sull’imponibile a tassazione separata (spesso 23% o aliquota media).', controlla: '' },
  'F06020': { nome: 'Ritenuta IRPEF su tassazione separata', cat: 'trattenuta', cosa: 'La trattenuta effettiva relativa alla voce sopra.', controlla: '' },
  'F09110': { nome: 'Addizionale regionale (a rate)', cat: 'trattenuta', cosa: 'Imposta destinata alla Regione e calcolata sul reddito imponibile dell’anno precedente, di solito trattenuta in 11 rate da gennaio a novembre. Perché esiste: affianca l’IRPEF nazionale e finanzia le funzioni regionali; aliquote, scaglioni ed esenzioni cambiano da Regione a Regione. Il “Residuo” è quanto resta da pagare.', controlla: 'Controlla anno fiscale, Regione di domicilio al 1° gennaio e aliquote/esenzioni nelle tabelle ufficiali.', fonti: ['finanze'] },
  'F09101': { nome: 'Addizionale comunale (a rate)', cat: 'trattenuta', cosa: 'Imposta destinata al Comune, composta normalmente dal saldo dell’anno precedente e da un acconto dell’anno corrente. Perché esiste: è una quota locale dell’imposta sul reddito; ogni Comune può deliberare aliquote e soglie di esenzione entro i limiti di legge.', controlla: 'Controlla anno, Comune di domicilio fiscale, aliquota e soglia di esenzione nell’elenco ufficiale.', fonti: ['finanzeComune'] },
  'F09150': { nome: 'Rata restituzione trattamento integrativo L. 21/2020', cat: 'trattenuta', cosa: 'Se in un anno hai ricevuto il “bonus 100 €” senza averne pienamente diritto (redditi oltre soglia al conguaglio), la restituzione avviene a rate. È il recupero, non un nuovo bonus.', controlla: 'Confronta col conguaglio di dicembre dell’anno indicato e con la CU.', fonti: ['ade'] },
};

/* ---------- Dizionario voci: per PAROLE CHIAVE (qualsiasi software paghe) ----------
   `peso` dice quanto è specifica una regola: 4 = non può essere altro, 3 = concetto
   preciso, 2 = argomento, 1 = parola generica. Vince il punteggio, non la posizione:
   aggiungere o spostare una regola non cambia le altre.
   `cat` è il lato naturale; `doppio: true` = può stare in entrambe le colonne.
   Ogni regola risponde a quattro domande: cosa, perche, calcolo, controlla. */
const VOCI_PATTERN = [
  /* ----- paga del mese ----- */
  { re: /^(?:retribuzione|paga|lavoro|salario|ore|giornate)\s+(?:ordinari[aeo]|normal[ei]|lavorat[eai])\b|^stipendio(?:\s+base)?$|^salario$|^retribuzione(?:\s+mensile|\s+del\s+mese)?$|^competenze\s+(?:del\s+)?mese$/i, peso: 2, nome: 'Retribuzione ordinaria', cat: 'competenza', cosa: 'È la paga del tuo orario normale nel mese.', perche: 'è la base dello stipendio, tenuta separata da straordinari, assenze e premi.', calcolo: 'Ore lavorate × paga all’ora, oppure giorni × paga al giorno. Se sei pagato a mese, l’importo è fisso.', controlla: 'Confronta ore o giorni con quelli che hai davvero lavorato.', fonti: ['cnel'] },
  { re: /stipendio\s+tabellare|^minimo\b|minimo\s+(?:tabellare|contrattuale)|(?:paga|retribuzione)\s+(?:base|conglobat)|base\s+conglobat/i, peso: 2, nome: 'Stipendio tabellare / paga base', cat: 'competenza', cosa: 'È la paga minima che il tuo contratto nazionale (CCNL) fissa per il tuo livello.', perche: 'nessuno con il tuo livello può ricevere meno di questa cifra.', calcolo: 'Si legge in una tabella del CCNL, riga del tuo livello. Con il part-time si riduce in proporzione alle ore.', controlla: 'Cerca la tabella aggiornata del tuo CCNL e confronta il tuo livello.', fonti: ['cnel'] },
  { re: /giornat[ae]\s+(?:ordinarie|lavorate)|ore\s+effettive/i, peso: 2, nome: 'Lavoro ordinario a giornate/ore', cat: 'competenza', cosa: 'È la paga delle giornate o delle ore che hai lavorato.', perche: 'in alcuni lavori si viene pagati per i giorni di presenza e non con una cifra fissa al mese.', calcolo: 'Giorni o ore × paga unitaria.', controlla: 'Conta le tue presenze e moltiplica per la paga unitaria.', fonti: ['cnel'] },
  { re: /lavoro\s+agile|smart\s*work|telelavoro/i, peso: 3, nome: 'Lavoro agile (da casa)', cat: 'competenza', cosa: 'Sono le ore lavorate fuori dall’azienda, per esempio da casa.', perche: 'alcune aziende le segnano a parte, ma valgono come ore normali.', calcolo: 'Ore × paga all’ora, come in ufficio.', controlla: 'La paga all’ora deve essere la stessa del lavoro in sede.', fonti: ['normattiva', 'cnel'] },
  { re: /straordinar/i, peso: 3, nome: 'Straordinario', cat: 'competenza', cosa: 'Sono le ore che hai lavorato oltre l’orario normale.', perche: 'queste ore valgono di più: il contratto aggiunge una percentuale alla paga normale.', calcolo: 'Ore in più × paga all’ora aumentata. Esempio: 10 € con il 25% in più diventano 12,50 € l’ora.', controlla: 'Conta le ore fatte in più e cerca la percentuale alla voce “lavoro straordinario” del tuo CCNL.', fonti: ['cnel', 'normattiva'] },
  { re: /lavoro\s+supplementare|ore\s+supplementari|supplementare/i, peso: 3, nome: 'Lavoro supplementare part-time', cat: 'competenza', cosa: 'Sono ore in più fatte da chi ha un contratto part-time, senza superare l’orario di un tempo pieno.', perche: 'il contratto le paga più delle ore normali.', calcolo: 'Ore in più × paga all’ora aumentata della percentuale del CCNL.', controlla: 'Confronta le ore con i turni e la percentuale con il tuo CCNL.', fonti: ['cnel', 'normattiva'] },
  { re: /magg\w*\.?\s*(?:per\s+)?riposo\s+settimanale|riposo\s+settimanale.*magg/i, peso: 4, nome: 'Maggiorazione per riposo settimanale spostato', cat: 'competenza', cosa: 'È un extra perché il tuo giorno di riposo non è la domenica, o è stato spostato.', perche: 'il contratto ti compensa il disagio. {{fraseTurni}}', calcolo: 'Ore lavorate × una piccola parte della paga all’ora (la percentuale è scritta nella voce).', controlla: 'Dividi la tariffa della voce per la tua paga all’ora: deve dare la percentuale indicata.', fonti: ['cnel', 'bilancio2026'] },
  { re: /\bmagg(?!io\b)\w*\.?.*festiv|festiv.*\bmagg(?!io\b)/i, peso: 2, nome: 'Maggiorazione per lavoro festivo', cat: 'competenza', cosa: 'È un extra perché hai lavorato in un giorno di festa.', perche: 'il contratto paga di più chi lavora mentre gli altri fanno festa. {{fraseTurni}}', calcolo: 'Ore × paga all’ora aumentata. Se leggi “120%” di solito vuol dire paga normale più il 20%.', controlla: 'Tariffa della voce ÷ tua paga all’ora, meno 1: è la percentuale in più. Confrontala con il CCNL.', fonti: ['cnel', 'bilancio2026'] },
  { re: /\bfestivit[aà]?(?!.*(?:lavorat|\bmagg(?!io\b)|soppress))/i, peso: 2, nome: 'Festività retribuita', cat: 'competenza', cosa: 'È la paga di un giorno di festa nazionale.', perche: 'le feste nazionali sono pagate anche se resti a casa.', calcolo: 'Giorni di festa × paga al giorno.', controlla: 'Guarda il calendario: il numero di giorni deve corrispondere alle feste del mese.', fonti: ['legge151', 'normattiva'] },
  { re: /festiv/i, peso: 1, nome: 'Lavoro festivo / festività', cat: 'competenza', cosa: 'È la paga legata a un giorno di festa: perché l’hai lavorato, oppure perché ti spetta anche restando a casa.', perche: 'chi lavora in un giorno di festa riceve di più o recupera il riposo. {{fraseTurni}}', calcolo: 'Ore × paga all’ora, aumentata se hai lavorato. Esempio: 10 € con il 20% in più diventano 12 €.', controlla: 'Verifica se hai lavorato quel giorno e quale percentuale prevede il tuo CCNL.', fonti: ['cnel', 'bilancio2026'] },
  { re: /\bex\W*fest|festivit\w*\W*(?:soppress|abolit)/i, peso: 4, nome: 'Ex festività', cat: 'competenza', cosa: 'Sono ore di permesso pagate al posto di alcune feste che dal 1977 non sono più giorni di riposo.', perche: 'il contratto ti restituisce quel riposo sotto forma di ore libere.', calcolo: 'Ore usate (o pagate) × paga all’ora.', controlla: 'Molti CCNL danno 32 ore l’anno: guarda quante ne hai usate e quante ne restano.', fonti: ['cnel', 'normattiva'] },
  { re: /notturn/i, peso: 2, nome: 'Lavoro notturno', cat: 'competenza', cosa: 'È l’extra per le ore lavorate di notte.', perche: 'lavorare di notte pesa di più e il contratto lo compensa. {{fraseTurni}}', calcolo: 'Ore di notte × la percentuale del CCNL applicata alla tua paga all’ora.', controlla: 'Verifica da che ora a che ora il tuo CCNL considera “notte” e con quale percentuale.', fonti: ['cnel', 'bilancio2026'] },
  { re: /domenic/i, peso: 2, nome: 'Lavoro domenicale', cat: 'competenza', cosa: 'È la paga, o l’extra, per aver lavorato di domenica.', perche: 'se il tuo riposo è in un altro giorno, la domenica può essere un giorno normale: l’extra non è sempre previsto.', calcolo: 'Ore di domenica × la percentuale prevista dal tuo CCNL.', controlla: 'Cerca “lavoro domenicale” nel tuo CCNL: se prevede un extra e in busta non c’è, chiedi spiegazioni.', fonti: ['cnel'] },
  { re: /\bturn(?:o|i|istica)\b/i, peso: 2, nome: 'Indennità di turno', cat: 'competenza', cosa: 'È un compenso per chi lavora su turni che cambiano.', perche: 'cambiare orario spesso è scomodo e il contratto lo riconosce. {{fraseTurni}}', calcolo: 'Una cifra fissa, oppure ore o giorni di turno × un importo stabilito.', controlla: 'Importo e condizioni sono nel CCNL o nell’accordo aziendale.', fonti: ['cnel', 'bilancio2026'] },
  { re: /flessibilit/i, peso: 2, nome: 'Flessibilità dell’orario', cat: 'competenza', cosa: 'È il compenso quando l’azienda ti chiede più ore in certi periodi e meno in altri.', perche: 'l’orario può variare durante l’anno, ma nella media deve tornare quello del contratto.', calcolo: 'Ore in più × la percentuale del CCNL; le stesse ore vengono poi recuperate come riposo.', controlla: 'Segna le ore in più e verifica che ti vengano restituite.', fonti: ['cnel'] },
  { re: /ore\s+eccedent/i, peso: 3, nome: 'Ore eccedenti (scuola)', cat: 'competenza', cosa: 'Sono ore di lezione fatte oltre l’orario di cattedra.', perche: 'la scuola le paga a parte, per esempio per sostituire un collega.', calcolo: 'Numero di ore × l’importo orario del contratto della scuola.', controlla: 'Confronta con le ore che ti sono state assegnate.', fonti: ['cnel'] },

  /* ----- elementi fissi della paga ----- */
  { re: /superminim|\bsup\W*ass|assorbibil/i, peso: 2, nome: 'Superminimo', cat: 'competenza', cosa: 'È la parte di paga in più rispetto al minimo del contratto, concordata tra te e l’azienda.', perche: 'ti è stato riconosciuto un compenso personale sopra la tabella.', calcolo: 'È una cifra fissa al mese. Se è “assorbibile”, quando il contratto nazionale aumenta può ridursi della stessa cifra.', controlla: 'Chiedi per iscritto se è assorbibile: in quel caso i prossimi aumenti potrebbero non cambiare il tuo totale.', fonti: ['cnel'] },
  { re: /ad\s+personam/i, peso: 3, nome: 'Assegno ad personam', cat: 'competenza', cosa: 'È una somma riconosciuta solo a te, fuori dalle tabelle.', perche: 'spesso serve a non farti perdere soldi quando cambi contratto, livello o ente.', calcolo: 'È una cifra fissa al mese, a volte ridotta dagli aumenti successivi.', controlla: 'Cerca la lettera che l’ha stabilita e se è “riassorbibile”.', fonti: ['cnel'] },
  { re: /\bscatt[oi]\b/i, peso: 2, nome: 'Scatti di anzianità', cat: 'competenza', cosa: 'Sono piccoli aumenti che arrivano da soli con gli anni di lavoro nella stessa azienda.', perche: 'il contratto premia chi resta.', calcolo: 'Importo di uno scatto × numero di scatti maturati. Di solito ne matura uno ogni 2 o 3 anni, fino a un massimo.', controlla: 'Conta gli anni in azienda: se è passata la data di uno scatto, l’importo deve essere salito.', fonti: ['cnel'] },
  { re: /retribuzione\s+individuale\s+(?:di\s+)?anzianit|\br\W?i\W?a\b/i, peso: 3, nome: 'Retribuzione individuale di anzianità (RIA)', cat: 'competenza', cosa: 'È una parte fissa della paga legata all’anzianità dei dipendenti pubblici assunti da molti anni.', perche: 'conserva gli aumenti di anzianità maturati con le vecchie regole.', calcolo: 'È una cifra fissa al mese, uguale da anni.', controlla: 'Non dovrebbe cambiare da un mese all’altro.', fonti: ['cnel'] },
  { re: /contingenza/i, peso: 2, nome: 'Indennità di contingenza', cat: 'competenza', cosa: 'È una vecchia somma che proteggeva la paga dall’aumento dei prezzi.', perche: 'dal 1992 non cresce più, ma chi l’aveva continua a riceverla.', calcolo: 'È una cifra fissa per livello. In molti contratti oggi è già dentro la paga base.', controlla: 'Se non la vedi, controlla che la paga base sia “conglobata”, cioè che la comprenda già.', fonti: ['cnel'] },
  { re: /integrativa\s+speciale|\bi\W?i\W?s\b/i, peso: 3, nome: 'Indennità integrativa speciale (IIS)', cat: 'competenza', cosa: 'È la vecchia somma contro l’aumento dei prezzi dei dipendenti pubblici.', perche: 'è rimasta come parte fissa della paga; spesso è già dentro lo stipendio (“conglobata”).', calcolo: 'È una cifra fissa al mese, legata alla qualifica.', controlla: 'Non dovrebbe cambiare da un mese all’altro.', fonti: ['cnel'] },
  { re: /\be\.?\s?d\.?\s?r\b|elemento\s+distinto/i, peso: 2, nome: 'E.D.R.', cat: 'competenza', cosa: 'Vuol dire “elemento distinto della retribuzione”: è una piccola parte fissa della paga.', perche: 'nasce da un accordo del 1992 e si aggiunge alla paga base.', calcolo: 'È una cifra fissa al mese. Alcuni settori ne hanno una propria.', controlla: 'L’importo deve essere uguale ogni mese.', fonti: ['cnel'] },
  { re: /elemento\s+perequativo|elemento\s+retributivo/i, peso: 2, nome: 'Elemento retributivo contrattuale', cat: 'competenza', cosa: 'È una parte di paga prevista dal contratto collettivo, separata dalla paga base.', perche: 'spesso serve a ridurre le differenze tra chi guadagna meno e chi guadagna di più.', calcolo: 'È una cifra fissa scritta nel CCNL.', controlla: 'Confronta l’importo con la tabella del tuo CCNL.', fonti: ['cnel'] },
  { re: /terzo\s+elemento|(?:elemento|salario)\s+provinciale|territorial/i, peso: 2, nome: 'Elemento retributivo territoriale', cat: 'competenza', cosa: 'È una parte di paga decisa dagli accordi della tua provincia o del tuo territorio.', perche: 'in agricoltura, edilizia e artigianato una parte della paga si decide a livello locale.', calcolo: 'Una cifra fissa, oppure una percentuale per ora o giornata.', controlla: 'Cerca la tabella della tua provincia per la tua qualifica.', fonti: ['cnel'] },
  { re: /\bcassa\b.*indennit|indennit\w*\W+(?:di\s+)?cassa\b|maneggio\s+denaro/i, peso: 3, nome: 'Indennità di cassa', cat: 'competenza', cosa: 'È un compenso per chi maneggia soldi sul lavoro.', perche: 'chi sta alla cassa rischia di dover coprire eventuali ammanchi.', calcolo: 'Una cifra fissa o una percentuale della paga base.', controlla: 'Il CCNL dice quali mansioni ne hanno diritto e quanto spetta.', fonti: ['cnel'] },
  { re: /indennit\w*.*(?:funzione|quadr[oi]\b)|(?:funzione|quadr[oi]\b).*indennit/i, peso: 2, nome: 'Indennità di funzione', cat: 'competenza', cosa: 'È un compenso per il ruolo o la responsabilità che hai.', perche: 'certe funzioni, come quella di quadro, sono pagate di più.', calcolo: 'È una cifra fissa al mese.', controlla: 'Guarda se è prevista dal CCNL o dalla tua lettera di incarico.', fonti: ['cnel'] },
  { re: /reperibil|pronta\s+disponibil/i, peso: 3, nome: 'Reperibilità', cat: 'competenza', cosa: 'È un compenso per restare a disposizione e intervenire se ti chiamano.', perche: 'anche senza lavorare non sei del tutto libero, e questo si paga.', calcolo: 'Ore o turni di reperibilità × un importo fisso. Gli interventi veri si pagano a parte.', controlla: 'Confronta con i turni di reperibilità che ti hanno assegnato.', fonti: ['cnel'] },
  { re: /disagio|rischio|nociv|alta\s+montagna|sottosuolo/i, peso: 2, nome: 'Indennità di disagio o rischio', cat: 'competenza', cosa: 'È un compenso per lavori faticosi, scomodi o pericolosi.', perche: 'il contratto riconosce le condizioni più difficili.', calcolo: 'Una cifra per ogni ora o giorno lavorato in quelle condizioni.', controlla: 'Verifica nel CCNL quali lavori ne hanno diritto.', fonti: ['cnel'] },
  { re: /non\s+concorrenza/i, peso: 4, nome: 'Patto di non concorrenza', cat: 'competenza', cosa: 'È il compenso per l’impegno a non lavorare per un concorrente dopo aver lasciato l’azienda.', perche: 'senza un compenso questo patto non è valido (art. 2125 del codice civile).', calcolo: 'La cifra è scritta nel patto che hai firmato.', controlla: 'Rileggi il patto: durata, zona e importo.', fonti: ['normattiva'] },
  { re: /^(?:indennit|compenso\b)/i, peso: .5, nome: 'Indennità contrattuale o aziendale', cat: 'competenza', cosa: 'È un compenso in più previsto dal contratto, dall’azienda o da un accordo con te.', perche: 'paga una condizione particolare del tuo lavoro.', calcolo: 'Una cifra fissa, oppure un importo per ogni ora o giorno.', controlla: 'Cerca lo stesso nome nel CCNL, nell’accordo aziendale o nella tua lettera di assunzione.', fonti: ['cnel'] },
  { re: /indennit\w*\s+(?:generica|contrattuale|aziendale|speciale|professionale|posizione)/i, peso: 1, nome: 'Indennità contrattuale o aziendale', cat: 'competenza', cosa: 'È un compenso in più previsto dal contratto, dall’azienda o da un accordo con te.', perche: 'paga una condizione particolare del tuo lavoro.', calcolo: 'Una cifra fissa, oppure un importo per ogni ora o giorno.', controlla: 'Cerca lo stesso nome nel CCNL, nell’accordo aziendale o nella tua lettera di assunzione.', fonti: ['cnel'] },

  /* ----- riposi e permessi ----- */
  { re: /ferie/i, peso: 2, nome: 'Ferie', cat: 'competenza', cosa: 'Sono i giorni di vacanza, pagati come se avessi lavorato.', perche: 'le ferie sono un diritto: ti riposi e lo stipendio continua.', calcolo: 'Ore o giorni di ferie × la tua paga normale.', controlla: 'Conta i giorni che hai preso davvero. La legge garantisce almeno 4 settimane l’anno.', fonti: ['normattiva', 'cnel'] },
  { re: /ferie\W*(?:non\s+god|residue\s+liq|liquid|monetizz)|(?:indennit\w*|sostitutiv\w*|liquidazion\w*|monetizz\w*)\W.*ferie/i, peso: 3, nome: 'Ferie non godute pagate', cat: 'competenza', cosa: 'Sono i soldi per le ferie che non sei riuscito a fare.', perche: 'di regola le ferie vanno fatte e non pagate: si pagano quando il rapporto di lavoro finisce.', calcolo: 'Giorni o ore rimasti × la tua paga.', controlla: 'Confronta con il saldo ferie dell’ultima busta.', fonti: ['normattiva', 'cnel'] },
  { re: /permess\w*\W.*(?:104|handicap|studio|lutto|grave|elettoral)|(?:legge|\bl)\W*104|donazion\w*\s+(?:di\s+)?sangue|congedo\s+(?:matrimonial|straord)/i, peso: 4, nome: 'Permesso tutelato', cat: 'competenza', cosa: 'È un’assenza pagata prevista dalla legge o dal contratto: per esempio legge 104, cura di un familiare, donazione di sangue, matrimonio, lutto o studio.', perche: 'in certi momenti della vita puoi assentarti senza perdere lo stipendio.', calcolo: 'Ore o giorni di permesso × la tua paga.', controlla: 'Verifica che il motivo e i giorni siano giusti.', fonti: ['inpsCongedi', 'cnel'] },
  { re: /permess|\bp\W?a\W?r\b|banca\s+ore/i, peso: 1, nome: 'Permessi retribuiti / banca ore', cat: 'competenza', cosa: 'Sono ore libere pagate: permessi del contratto, oppure ore in più che avevi messo da parte.', perche: 'ti assenti per qualche ora e la paga resta uguale.', calcolo: 'Ore di permesso × paga all’ora.', controlla: 'Confronta con le ore in cui sei mancato: devono diminuire nel saldo permessi.', fonti: ['cnel'] },
  { re: /\br\.?\s?o\.?\s?l\b|riduzione\s+orari/i, peso: 2, nome: 'ROL', cat: 'competenza', cosa: 'Vuol dire “riduzione dell’orario di lavoro”: sono ore di permesso pagate.', perche: 'molti contratti hanno ridotto l’orario dando ore libere invece di giornate più corte.', calcolo: 'Ore usate × paga all’ora.', controlla: 'Il CCNL dice quante ore hai all’anno: spesso dipende dagli anni in azienda e da quanti siete.', fonti: ['cnel'] },
  { re: /\brate[oi]\b.*(?:ferie|permess|\brol\b|mensilit)|(?:ferie|permess\w*|\brol\b)\W.*(?:matur|\brateo\b|\bsaldo\b|residu)/i, peso: 3, nome: 'Rateo maturato o liquidato', cat: 'competenza', doppio: true, cosa: 'Un “rateo” è il pezzetto che maturi ogni mese di qualcosa che spetta in un anno, come le ferie.', perche: 'mostra quanto hai accumulato; se è nella colonna dei guadagni, vuol dire che te lo stanno pagando.', calcolo: 'Quantità annuale ÷ 12, per ogni mese lavorato.', controlla: 'Distingui le ore accumulate (non sono soldi) dall’importo pagato.', fonti: ['cnel'] },

  /* ----- mensilità aggiuntive e premi ----- */
  { re: /tredicesim|\b13\s*\W?\s*(?:ma|a)\b|\b13\s*ª|\bxiii\b|gratifica\s+natalizia/i, peso: 2, nome: 'Tredicesima', cat: 'competenza', cosa: 'È uno stipendio in più all’anno, di solito pagato a dicembre.', perche: 'è previsto da tutti i principali contratti.', calcolo: 'Una mensilità ÷ 12 × mesi lavorati nell’anno.', controlla: 'Il netto è più basso di uno stipendio normale perché gli sconti sulle tasse valgono solo per i 12 mesi: è giusto così.', fonti: ['cnel', 'adeLavoro'] },
  { re: /\brate[oi]\b.*(?:tredicesim|\b13)|(?:tredicesim|\b13\w*)\W.*\brate[oi]\b/i, peso: 4, nome: 'Rateo 13ª mensilità', cat: 'competenza', cosa: 'È un pezzetto di tredicesima, pagato ogni mese.', perche: 'invece di riceverla tutta a dicembre, la ricevi un po’ alla volta.', calcolo: 'Una mensilità ÷ 12.', controlla: 'Se la ricevi ogni mese, a dicembre non arriverà la tredicesima intera: l’hai già avuta.', fonti: ['cnel'] },
  { re: /quattordicesim|\b14\s*\W?\s*(?:ma|a)\b|\b14\s*ª|\bxiv\b/i, peso: 2, nome: 'Quattordicesima', cat: 'competenza', cosa: 'È un secondo stipendio in più all’anno, di solito pagato in estate.', perche: 'è previsto solo da alcuni contratti, come Turismo e Commercio.', calcolo: 'Una mensilità ÷ 12 × mesi lavorati, spesso contati da luglio a giugno.', controlla: 'Verifica che il tuo CCNL la preveda e da che mese si inizia a contare.', fonti: ['cnel'] },
  { re: /\brate[oi]\b.*(?:quattordicesim|\b14)|(?:quattordicesim|\b14\w*)\W.*\brate[oi]\b/i, peso: 4, nome: 'Rateo 14ª mensilità', cat: 'competenza', cosa: 'È un pezzetto di quattordicesima, pagato ogni mese.', perche: 'invece di riceverla tutta in estate, la ricevi un po’ alla volta.', calcolo: 'Una mensilità ÷ 12.', controlla: 'Se la ricevi ogni mese, in estate non arriverà la quattordicesima intera.', fonti: ['cnel'] },
  { re: /arretrat|differenz[ae]\s+(?:retributiv|paga)|recupero\s+contrattual/i, peso: 3, nome: 'Arretrati o differenze retributive', cat: 'competenza', cosa: 'Sono soldi che ti dovevano dai mesi passati.', perche: 'arrivano dopo un rinnovo del contratto, una correzione del livello o un errore.', calcolo: 'Differenza tra quanto dovevi ricevere e quanto hai ricevuto, per ogni mese.', controlla: 'La voce dovrebbe dire a quali mesi si riferisce: riguarda quelle buste.', fonti: ['cnel', 'adeLavoro'] },
  { re: /una\s*tantum/i, peso: 3, nome: 'Una tantum', cat: 'competenza', cosa: 'È una somma pagata una volta sola.', perche: 'di solito copre il periodo in cui il contratto nazionale era scaduto.', calcolo: 'La cifra è scritta nell’accordo di rinnovo, a volte divisa in rate.', controlla: 'Cerca l’accordo del tuo CCNL e verifica importo e date.', fonti: ['cnel'] },
  { re: /vacanza\s+contrattual|\bi\W?v\W?c\b/i, peso: 4, nome: 'Indennità di vacanza contrattuale', cat: 'competenza', cosa: 'È un piccolo aumento provvisorio mentre si aspetta il rinnovo del contratto.', perche: 'il contratto nazionale è scaduto e quello nuovo non c’è ancora.', calcolo: 'Una piccola percentuale della paga base.', controlla: 'Quando il contratto si rinnova, questa voce sparisce e viene assorbita dall’aumento vero.', fonti: ['cnel'] },
  { re: /\bpremi[oa]?\b|risultat|produttivit|\bp\W?d\W?r\b/i, peso: 2, nome: 'Premio di risultato', cat: 'competenza', cosa: 'Sono soldi in più legati ai risultati dell’azienda o tuoi.', perche: 'un accordo dice che, raggiunto un obiettivo, una parte va ai lavoratori. Per i premi pagati {{premioPeriodo}} la tassa è {{premioAliquota}} invece dell’IRPEF, fino a {{premioTetto}}, se ci sono tutte le condizioni di legge.', calcolo: 'Dipende dall’accordo: di solito una cifra × la percentuale di obiettivo raggiunta.', controlla: 'Per la tassa ridotta servono un accordo depositato e un reddito da lavoro dell’anno prima non superiore a {{premioReddito}}. Non tutti i bonus ne hanno diritto.', fonti: ['bilancio2026', 'normattiva'] },
  { re: /\bbonus\b|gratific/i, peso: 1, nome: 'Bonus o gratifica aziendale', cat: 'competenza', cosa: 'È una somma in più decisa dall’azienda.', perche: 'può premiare un risultato, un’occasione o un impegno particolare.', calcolo: 'La cifra la decide l’azienda o un accordo.', controlla: 'Chiedi da cosa nasce: se è tassata come lo stipendio, è normale.', fonti: ['adeLavoro'] },
  { re: /provvig|commissioni|incentiv|\bm\W?b\W?o\b|obiettiv/i, peso: 2, nome: 'Provvigioni o incentivi', cat: 'competenza', cosa: 'Sono soldi legati a quanto vendi o agli obiettivi che raggiungi.', perche: 'una parte della tua paga cambia con i risultati.', calcolo: 'Percentuale sulle vendite, oppure una cifra per ogni obiettivo raggiunto.', controlla: 'Rifai il conto con il piano provvigioni o obiettivi che hai firmato.', fonti: ['cnel'] },
  { re: /elemento\s+variabile\s+(?:della\s+)?retribuzione|\be\W?v\W?r\b/i, peso: 3, nome: 'Elemento variabile della retribuzione (EVR)', cat: 'competenza', cosa: 'È una parte di paga dell’edilizia che cambia con l’andamento del settore.', perche: 'se le imprese della zona vanno bene, una parte va agli operai.', calcolo: 'Una percentuale della paga base, decisa ogni anno dagli accordi della provincia.', controlla: 'Cerca la percentuale dell’anno presso la Cassa Edile della tua provincia.', fonti: ['cnel'] },

  /* ----- assenze pagate ----- */
  { re: /carenza/i, peso: 3, nome: 'Carenza malattia', cat: 'competenza', cosa: 'Sono i primi 3 giorni di malattia.', perche: 'l’INPS non li paga: li paga l’azienda, se il contratto lo prevede.', calcolo: 'Giorni (al massimo 3) × la percentuale di paga prevista dal CCNL.', controlla: 'Cerca “malattia” nel tuo CCNL: alcuni contratti pagano questi giorni solo per un certo numero di volte l’anno.', fonti: ['inpsMalattia', 'cnel'] },
  { re: /malattia|\bmal\b/i, peso: 2, nome: 'Malattia', cat: 'competenza', cosa: 'È la paga dei giorni in cui eri malato.', perche: 'una parte la paga l’INPS e una parte può aggiungerla l’azienda: per questo spesso vedi due righe.', calcolo: 'Giorni × una percentuale della paga. L’INPS parte dal 4° giorno; il contratto può completare fino al 100%.', controlla: 'I giorni devono corrispondere al certificato medico.', fonti: ['inpsMalattia', 'cnel'] },
  { re: /maternit|paternit|congedo|parental|allattament/i, peso: 2, nome: 'Maternità/congedi', cat: 'competenza', cosa: 'È la paga quando resti a casa per la nascita o la cura di un figlio.', perche: 'la legge protegge i genitori: paga l’INPS e spesso l’azienda aggiunge una parte.', calcolo: 'Giorni × una percentuale della paga. Cambia molto tra maternità, paternità e congedo parentale.', controlla: 'Verifica sul sito INPS la percentuale del tuo tipo di congedo.', fonti: ['inpsCongedi', 'cnel'] },
  { re: /infortun/i, peso: 4, nome: 'Infortunio (INAIL)', cat: 'competenza', cosa: 'È la paga dei giorni in cui eri a casa per un infortunio sul lavoro.', perche: 'qui paga l’INAIL, l’assicurazione contro gli infortuni, e spesso l’azienda aggiunge una parte.', calcolo: 'Giorni × una percentuale della paga. I primi giorni li paga l’azienda.', controlla: 'Verifica che l’infortunio sia stato denunciato e che i giorni siano giusti.', fonti: ['inail', 'cnel'] },
  { re: /\bcig[od]?\b|cassa\s+integrazion|integrazion\w*\s+salarial|assegno\s+(?:ordinario|di\s+integrazione)/i, peso: 3, nome: 'Cassa integrazione (integrazione salariale)', cat: 'competenza', cosa: 'È il sostegno quando l’azienda riduce o ferma il lavoro per un periodo.', perche: 'non hai lavorato quelle ore, ma un fondo pubblico ti copre una parte della paga.', calcolo: 'Ore non lavorate × una parte della paga, fino a un massimo mensile che l’INPS aggiorna ogni anno.', controlla: 'Confronta le ore con quelle in cui sei rimasto a casa.', fonti: ['inpsFis', 'inps'] },
  { re: /assegno\s+unico|\banf\b|nucleo\s+familiare|assegn\w*\s+(?:per\s+(?:il\s+)?)?famil/i, peso: 3, nome: 'Assegno unico / ANF', cat: 'competenza', cosa: 'È un aiuto economico per la famiglia.', perche: 'dal 2022 l’assegno unico per i figli lo paga direttamente l’INPS e non passa più dalla busta. In busta possono restare gli assegni per altri familiari.', calcolo: 'Dipende da quante persone ci sono in famiglia e dal reddito.', controlla: 'Se hai figli e non ricevi l’assegno unico, fai domanda sul sito INPS.', fonti: ['inps'] },

  /* ----- contributi ----- */
  { re: /\binps\b|\bivs\b|\bf\W?p\W?l\W?d\b|\bf\W?a\W?p\b|contribut\w*\s+previdenzial/i, peso: 1, nome: 'Contributi INPS (IVS)', cat: 'trattenuta', cosa: 'È la parte della tua paga che va all’INPS, soprattutto per la pensione.', perche: 'ogni mese versi un pezzetto e l’azienda ne aggiunge uno più grande, a tuo nome.', calcolo: 'Stipendio lordo × {{ivs}} nella maggior parte dei lavori ({{ivsCigs}} in alcune aziende, {{ivsApprendisti}} per gli apprendisti).', controlla: 'Una volta l’anno apri l’estratto conto INPS: i mesi e gli importi devono esserci tutti.', fonti: ['inpsEstratto'] },
  { re: /contribut\w*\s+(?:solidariet|aggiuntiv)|aggiuntiv\w*\s+(?:ivs|inps)|solidariet\w*\s+previdenz/i, peso: 3, nome: 'Contributo previdenziale aggiuntivo', cat: 'trattenuta', cosa: 'È un contributo in più per la pensione.', perche: 'di solito è l’1% che paga chi supera una certa soglia di stipendio.', calcolo: 'Solo la parte di stipendio sopra la soglia × 1%. La soglia la aggiorna l’INPS ogni anno.', controlla: 'Deve comparire solo se il tuo stipendio è alto: se non lo è, chiedi spiegazioni.', fonti: ['inps'] },
  { re: /\bcigs\b|cassa\s+integrazione\s+straordinaria/i, peso: 4, nome: 'Contributo CIGS', cat: 'trattenuta', cosa: 'È una piccola quota per la cassa integrazione straordinaria.', perche: 'se l’azienda andasse in crisi, questo fondo aiuterebbe i lavoratori.', calcolo: 'Stipendio lordo × 0,30% circa.', controlla: 'C’è solo in alcuni settori e nelle aziende più grandi.', fonti: ['inpsAliquote'] },
  { re: /\bfis\b|integrazione\s+salarial/i, peso: 2, nome: 'Contributo FIS', cat: 'trattenuta', cosa: 'È una piccola quota per il Fondo di integrazione salariale.', perche: 'aiuta chi lavora in aziende senza cassa integrazione, se il lavoro si ferma.', calcolo: 'Stipendio lordo × {{fisPiccole}} fino a 5 dipendenti, oppure × {{fisGrandi}} se siete di più.', controlla: 'L’azienda paga il doppio di te: la tua parte è un terzo del totale.', fonti: ['inpsFis'] },
  { re: /fondo\s+credito|gestione\s+credito|enpdep|opera\s+(?:di\s+)?previdenza|inpdap|cpdel|\bcps\b|\bctps\b/i, peso: 2, nome: 'Ritenuta previdenziale del pubblico impiego', cat: 'trattenuta', cosa: 'È un contributo dei dipendenti pubblici per pensione, liquidazione o prestiti agevolati.', perche: 'chi lavora nel pubblico ha casse proprie, oggi gestite dall’INPS.', calcolo: 'Una percentuale dello stipendio, diversa per ogni cassa.', controlla: 'La percentuale deve essere uguale ogni mese.', fonti: ['inps'] },
  { re: /ente\s*bil|\be\W?b\W?t\w?\b|\bebit\w*|\bebin\w*/i, peso: 2, nome: 'Ente bilaterale', cat: 'trattenuta', cosa: 'È una piccola quota per un ente gestito insieme da aziende e sindacati.', perche: 'l’ente offre aiuti economici, corsi e altri servizi ai lavoratori del settore.', calcolo: 'Una piccola percentuale della paga base, di solito pochi euro.', controlla: 'Cerca il sito del tuo ente: potresti avere diritto a contributi che non hai mai chiesto.', fonti: ['cnel'] },
  { re: /assistenza\s+contrattual|\bco\W?as\W?co\b/i, peso: 3, nome: 'Contributo di assistenza contrattuale', cat: 'trattenuta', cosa: 'È una piccola quota prevista da alcuni contratti nazionali.', perche: 'finanzia le organizzazioni che gestiscono il contratto.', calcolo: 'Una piccola percentuale della paga base.', controlla: 'Verifica nel tuo CCNL se è prevista e in che misura.', fonti: ['cnel'] },
  { re: /fondo\s*(?:fast|est|sani|salute|quas)|\bquas\b|metasalute|sanimoda|cadiprof|faschim|\bfasi?\b|\bfasa\b|\bfasdac\b|sanilog|\basim\b|san\W?arti|sanedil/i, peso: 2, nome: 'Sanità integrativa', cat: 'trattenuta', cosa: 'È una piccola assicurazione sulla salute prevista dal tuo contratto.', perche: 'in cambio il fondo rimborsa visite, esami e altre cure.', calcolo: 'Una cifra fissa al mese, di solito pochi euro. L’azienda ne versa una più grande.', controlla: 'Registrati sul sito del fondo e chiedi i rimborsi: li stai già pagando.', fonti: ['cnel'] },
  { re: /(?<!alla\s)\bfon\.?te\b|cometa|fonchim|alifond|previmoda|prevedi|telemaco|byblos|previambiente|fondapi|fontemp|espero|perseo|sirio|previndai|previdenza\s+compl|fondo\s+(?:di\s+)?pens/i, peso: 2, nome: 'Fondo pensione negoziale', cat: 'trattenuta', cosa: 'Sono soldi che metti in un fondo per avere una pensione in più.', perche: 'ti sei iscritto al fondo del tuo settore. Se versi la tua parte, anche l’azienda deve versare la sua.', calcolo: 'Una percentuale della paga, scelta da te a partire da un minimo.', controlla: 'Sul sito del fondo devono comparire i tuoi versamenti e quelli dell’azienda. Questi soldi riducono le tasse fino a {{deduzioneFondi}} l’anno.', fonti: ['covip', 'lavoroFondiFisco'] },
  { re: /cas\W*sa\W*colf|cassa\s*colf/i, peso: 4, nome: 'Contributo CAS.SA.COLF', cat: 'trattenuta', cosa: 'È una piccola quota per la cassa di assistenza di colf e badanti.', perche: 'dà rimborsi e aiuti in caso di malattia o ricovero.', calcolo: 'Pochi centesimi per ogni ora lavorata, divisi tra te e la famiglia per cui lavori.', controlla: 'Se la paghi, puoi chiedere le prestazioni alla cassa.', fonti: ['cnel'] },
  { re: /\bcassa\s+edile/i, peso: 2, nome: 'Contributo Cassa Edile', cat: 'trattenuta', cosa: 'È la quota per la Cassa Edile della tua provincia.', perche: 'la Cassa Edile gestisce ferie, gratifica e aiuti per gli operai dei cantieri.', calcolo: 'Una percentuale della paga, decisa dagli accordi della provincia.', controlla: 'Chiedi alla Cassa Edile il tuo estratto conto.', fonti: ['cnel'] },
  { re: /accantonament\w*.*(?:cassa\s+edile|\bgnf\b)|cassa\s+edile.*accanton|gratifica\s+natalizia\s+e\s+ferie|\bgnf\b/i, peso: 4, nome: 'Accantonamento Cassa Edile ferie e gratifica', cat: 'competenza', doppio: true, cosa: 'Sono i soldi per ferie e gratifica di Natale degli operai edili, versati alla Cassa Edile.', perche: 'chi lavora nei cantieri cambia spesso impresa: la Cassa raccoglie i soldi e li paga tutti insieme.', calcolo: 'Una percentuale fissa della paga, decisa dal contratto dell’edilizia.', controlla: 'Non sono soldi persi: la Cassa Edile te li paga di solito in estate e a dicembre.', fonti: ['cnel'] },
  { re: /anzianit\w*\s+professionale\s+edile|\bape\b/i, peso: 3, nome: 'Anzianità professionale edile (APE)', cat: 'competenza', cosa: 'È un premio per gli operai che lavorano da anni nell’edilizia.', perche: 'conta gli anni nel settore, anche se hai cambiato impresa.', calcolo: 'Ore lavorate × un importo che cresce con gli anni.', controlla: 'Chiedi alla Cassa Edile quante ore risultano a tuo nome.', fonti: ['cnel'] },
  { re: /premio\s+inail/i, peso: 4, nome: 'Premio INAIL (a carico dell’azienda)', cat: 'dato', cosa: 'È il costo dell’assicurazione contro gli infortuni.', perche: 'lo paga l’azienda: in busta è solo un’informazione.', calcolo: 'Una percentuale della paga che dipende dal rischio del lavoro.', controlla: 'Non deve essere tolto dal tuo stipendio.', fonti: ['inail'] },

  /* ----- tasse ----- */
  { re: /addiz\w*\W*(?:region|reg\b|irpef\s+reg)|(?:region\w*)\W+addiz/i, peso: 4, nome: 'Addizionale regionale', cat: 'trattenuta', cosa: 'È una tassa sul reddito che va alla tua Regione.', perche: 'serve a finanziare i servizi regionali, come la sanità.', calcolo: 'Reddito dell’anno prima × la percentuale della Regione, divisa in rate.', controlla: 'La percentuale cambia da Regione a Regione: conta dove abitavi il 1° gennaio.', fonti: ['finanze'] },
  { re: /addiz\w*\W*(?:comun|com\b|irpef\s+com)|(?:comunal\w*)\W+addiz/i, peso: 4, nome: 'Addizionale comunale', cat: 'trattenuta', cosa: 'È una tassa sul reddito che va al tuo Comune.', perche: 'serve a finanziare i servizi del Comune. Può comparire due volte: il saldo dell’anno prima e l’acconto di quest’anno.', calcolo: 'Reddito × la percentuale del Comune, divisa in rate.', controlla: 'Alcuni Comuni non la fanno pagare sotto un certo reddito: verifica nell’elenco ufficiale.', fonti: ['finanzeComune'] },
  { re: /trattamento\s*integrativo|\b21\/(?:20)?20\b|bonus\s*irpef|bonus\s*renzi/i, peso: 3, nome: 'Trattamento integrativo', cat: 'competenza', cosa: 'È un aiuto dello Stato per chi ha un reddito basso, pagato in busta.', perche: 'il datore lo anticipa in base al reddito che prevede per l’anno. È l’ex “bonus 100 euro”.', calcolo: 'Una cifra annua divisa per i giorni lavorati nel mese.', controlla: 'Se a fine anno guadagni più del previsto, può esserti chiesto indietro.', fonti: ['adeLavoro'] },
  { re: /(?:recuper|restituz|\brata\b|trattenut)\w*.*(?:trattamento\s+integrativo|bonus\s*irpef|\b21\/(?:20)?20\b)/i, peso: 5, nome: 'Restituzione del trattamento integrativo', cat: 'trattenuta', cosa: 'Stai restituendo un aiuto ricevuto l’anno prima.', perche: 'il reddito finale è risultato troppo alto per averne diritto, o per averlo tutto.', calcolo: 'La somma da restituire, divisa in rate.', controlla: 'Guarda il conguaglio di dicembre dell’anno indicato: il totale delle rate deve coincidere.', fonti: ['adeLavoro'] },
  { re: /trattamento\s+integrativo\s+(?:special|turism|nott|fest|lavoro)/i, peso: 5, nome: 'Trattamento integrativo speciale turismo', cat: 'competenza', cosa: 'È un aiuto, non tassato, per chi lavora in bar, ristoranti, hotel e terme.', perche: 'premia il lavoro di notte e gli straordinari nei giorni di festa.', calcolo: 'Il 15% della paga lorda di quelle ore. {{fraseTurni}}', controlla: 'Non arriva da solo: va chiesto al datore per iscritto.', fonti: ['bilancio2026'] },
  { re: /\bl(?:egge)?\W*207\b|\b207\/(?:20)?24\b|somma\s+esente|\bcuneo\b/i, peso: 4, nome: 'Bonus L. 207/2024 (taglio del cuneo)', cat: 'competenza', cosa: 'È una somma in più, non tassata, per chi ha un reddito basso.', perche: 'lo Stato riduce la differenza tra quanto costi all’azienda e quanto ti arriva in tasca.', calcolo: 'Una percentuale della tua paga, per redditi fino a {{cuneoMin}} l’anno.', controlla: 'Se a fine anno superi il limite, il conguaglio può richiederla indietro.', fonti: ['normattiva'] },
  { re: /ulteriore\s+detrazion/i, peso: 5, nome: 'Ulteriore detrazione L. 207/2024 (taglio cuneo)', cat: 'dato', cosa: 'È uno sconto in più sulle tasse.', perche: 'aiuta chi ha un reddito tra {{cuneoMin}} e {{cuneoMax}} l’anno.', calcolo: '{{cuneoImporto}} l’anno, cioè circa {{cuneoMese}} al mese, fino a {{cuneoPieno}} di reddito; poi scende piano piano.', controlla: 'Se il tuo reddito è in quella fascia, lo sconto deve esserci.', fonti: ['normattiva'] },
  { re: /impost\w*\s+sostitutiv/i, peso: 4, nome: 'Imposta sostitutiva', cat: 'trattenuta', cosa: 'È una tassa più bassa, che prende il posto dell’IRPEF su alcuni soldi.', perche: 'premi, aumenti da rinnovo o maggiorazioni possono avere una tassazione di favore. {{fraseTurni}}', calcolo: 'Importo agevolato × la percentuale ridotta.', controlla: 'Cerca la voce su cui è calcolata: senza agevolazione pagheresti di più.', fonti: ['bilancio2026', 'adeLavoro'] },
  { re: /imponibil\w*.*(?:irpef|fiscal)|irpef.*imponibil/i, peso: 4, nome: 'Imponibile IRPEF', cat: 'dato', cosa: 'È la parte di stipendio su cui si calcolano le tasse.', perche: 'mostra da dove parte il conto: da sola non aggiunge e non toglie soldi.', calcolo: 'Stipendio lordo − contributi per la pensione.', controlla: 'Prova a rifare la sottrazione: deve tornare, più o meno.', fonti: ['adeLavoro'] },
  { re: /imponibil\w*.*(?:inps|contribut|previd|inail|sociale)/i, peso: 4, nome: 'Imponibile contributivo', cat: 'dato', cosa: 'È la parte di stipendio su cui si calcolano i contributi.', perche: 'mostra da dove parte il conto della pensione: da sola non aggiunge e non toglie soldi.', calcolo: 'È quasi tutto lo stipendio lordo, arrotondato all’euro.', controlla: 'Deve essere vicino al totale delle competenze.', fonti: ['inps'] },
  { re: /irpef\s+lord|imposta\s+lorda/i, peso: 4, nome: 'IRPEF lorda', cat: 'dato', cosa: 'Sono le tasse prima degli sconti.', perche: 'mostra il primo passo del conto: poi si tolgono gli sconti.', calcolo: 'Imponibile × le percentuali IRPEF, che crescono con il reddito.', controlla: 'La cifra che paghi davvero è quella delle ritenute IRPEF, più bassa.', fonti: ['adeLavoro'] },
  { re: /detrazion/i, peso: 2, nome: 'Detrazioni', cat: 'dato', cosa: 'Sono sconti sulle tasse.', perche: 'chi lavora come dipendente, o ha familiari a carico, paga meno IRPEF.', calcolo: 'Dipendono dal reddito previsto per l’anno: più è basso, più lo sconto è grande.', controlla: 'Se cambia la tua famiglia o il tuo reddito, avvisa l’azienda: eviti sorprese a dicembre.', fonti: ['adeLavoro'] },
  { re: /\birpef\b|ritenut\w*\s+(?:alla\s+fonte|fiscal)|impost\w*\s+nett/i, peso: 1, nome: 'IRPEF', cat: 'trattenuta', cosa: 'È la tassa sul reddito delle persone.', perche: 'l’azienda la toglie ogni mese e la versa allo Stato al posto tuo.', calcolo: 'Tasse piene − sconti (detrazioni) = quello che paghi.', controlla: 'A marzo la Certificazione Unica deve riportare la somma di tutte le IRPEF dell’anno.', fonti: ['adeLavoro'] },
  { re: /congua/i, peso: 3, nome: 'Conguaglio', cat: 'trattenuta', doppio: true, cosa: 'È il conto finale delle tasse dell’anno.', perche: 'durante l’anno le tasse sono calcolate su una previsione; a dicembre, o a fine rapporto, si guarda il reddito vero.', calcolo: 'Tasse dovute sull’anno intero − tasse già pagate. Se hai pagato troppo, ti tornano indietro soldi.', controlla: 'Confronta con la Certificazione Unica dello stesso anno.', fonti: ['adeLavoro', 'ade'] },
  { re: /\b730\b|assistenza\s+fiscale/i, peso: 4, nome: 'Assistenza fiscale (730)', cat: 'competenza', doppio: true, cosa: 'È il risultato della tua dichiarazione dei redditi.', perche: 'se lo Stato ti deve soldi li ricevi in busta; se li devi tu, ti vengono trattenuti.', calcolo: 'È la cifra finale del tuo 730. Se è un debito può essere diviso in rate.', controlla: 'Confronta con il prospetto di liquidazione del 730.', fonti: ['ade'] },
  { re: /arrotond/i, peso: 3, nome: 'Arrotondamento', cat: 'dato', doppio: true, cosa: 'Sono pochi centesimi spostati da un mese all’altro.', perche: 'servono a pagarti una cifra tonda.', calcolo: 'Quello che manca, o avanza, per arrivare all’euro intero.', controlla: 'Il mese dopo i centesimi vengono recuperati: non perdi e non guadagni nulla.', fonti: ['normattiva'] },

  /* ----- fine rapporto ----- */
  { re: /\bt\W?f\W?r\b|fine\s+rapporto/i, peso: 1, nome: 'TFR', cat: 'dato', cosa: 'È la liquidazione: soldi messi da parte ogni mese, che ricevi quando lasci l’azienda.', perche: 'è una parte di stipendio rimandata al futuro.', calcolo: 'Stipendio utile ÷ 13,5, meno un piccolo contributo. Ogni anno cresce un po’ con l’aumento dei prezzi.', controlla: 'Verifica se resta in azienda o va a un fondo pensione.', fonti: ['normattiva', 'inpsTfr'] },
  { re: /(?:liquidaz|liquidat|anticip|accont|erogat|pagat)\w*\W.*(?:\bt\W?f\W?r\b|fine\s+rapporto)|\bt\W?f\W?r\b.*(?:liquidat|erogat|pagat|anticip|accont)/i, peso: 4, nome: 'TFR pagato (liquidazione o anticipo)', cat: 'competenza', cosa: 'Ti stanno pagando la liquidazione, tutta o in parte.', perche: 'il rapporto di lavoro è finito, oppure hai chiesto un anticipo.', calcolo: 'Tutto il TFR accumulato, o la parte richiesta. Ha una tassazione a parte, di solito più bassa.', controlla: 'Confronta con il fondo TFR scritto nell’ultima busta.', fonti: ['normattiva', 'inpsTfr'] },
  { re: /\bt\W?f\W?r\b.*(?:fondo\s+(?:di\s+)?pens|\ba\s+fond|previdenz|tesoreria)/i, peso: 4, nome: 'TFR versato a un fondo', cat: 'dato', doppio: true, cosa: 'È la parte di TFR che esce dall’azienda e va a un fondo.', perche: 'hai scelto il fondo pensione, oppure l’azienda è grande e la versa a un fondo dell’INPS.', calcolo: 'Stipendio utile ÷ 13,5, meno un piccolo contributo.', controlla: 'Se va a un fondo pensione, i versamenti devono comparire sul tuo estratto conto.', fonti: ['covip', 'inpsTfr'] },
  { re: /preavviso/i, peso: 3, nome: 'Indennità o trattenuta di preavviso', cat: 'competenza', doppio: true, cosa: 'Sono i soldi al posto del periodo di preavviso non lavorato.', perche: 'chi interrompe il rapporto deve avvisare prima: se non lo fa, paga. Se è l’azienda, li ricevi tu; se sei tu, ti vengono tolti.', calcolo: 'Giorni di preavviso mancanti × la paga di un giorno.', controlla: 'Il CCNL dice quanti giorni servono per il tuo livello e la tua anzianità.', fonti: ['normattiva', 'cnel'] },

  /* ----- beni, servizi e rimborsi ----- */
  { re: /mensa|buoni\s*pasto|ticket/i, peso: 2, nome: 'Buoni pasto / mensa', cat: 'competenza', cosa: 'È il valore dei pasti che l’azienda ti offre.', perche: 'non sono tassati fino a {{buonoCartaceo}} al giorno se di carta e fino a {{buonoElettronico}} se elettronici.', calcolo: 'Giorni lavorati × valore di un buono. Solo la parte sopra il limite è tassata.', controlla: 'Conta i giorni: di solito il buono spetta solo quando lavori.', fonti: ['bilancio2026'] },
  { re: /(?:trattenut|quota|costo|addebit)\w*\W.*(?:mensa|past[oi]|ticket)|^mensa$/i, peso: 3, nome: 'Trattenuta mensa', cat: 'trattenuta', cosa: 'È la parte dei pasti che paghi tu.', perche: 'l’azienda offre la mensa o i buoni, ma una quota resta a tuo carico.', calcolo: 'Numero di pasti × la tua quota.', controlla: 'Conta i pasti che hai fatto davvero nel mese.', fonti: ['cnel'] },
  { re: /trasfert|diaria/i, peso: 2, nome: 'Trasferta', cat: 'competenza', cosa: 'È un compenso perché hai lavorato fuori dal comune della tua sede.', perche: 'copre il disagio e le spese. Non è tassato fino a {{trasfertaItalia}} al giorno in Italia e {{trasfertaEstero}} all’estero; il limite scende se vitto o alloggio sono rimborsati a parte.', calcolo: 'Giorni di trasferta × importo al giorno.', controlla: 'Conta i giorni e confronta l’importo con il limite non tassato.', fonti: ['adeTrasferte'] },
  { re: /rimbors\w*(?!.*\b730\b)|pie\W*di\s+lista|chilometric/i, peso: 2, nome: 'Rimborso spese', cat: 'competenza', cosa: 'Ti restituiscono soldi che hai speso per lavoro.', perche: 'per esempio viaggi, pasti o chilometri con la tua auto.', calcolo: 'La somma delle spese che hai documentato, oppure chilometri × una tariffa.', controlla: 'Confronta con la nota spese che hai consegnato: non dovrebbe essere tassato.', fonti: ['adeTrasferte'] },
  { re: /fringe|benefit|auto\s+(?:aziendale|uso)|uso\s+promiscuo/i, peso: 3, nome: 'Fringe benefit', cat: 'dato', doppio: true, cosa: 'È il valore di un bene che l’azienda ti dà, come l’auto o il telefono.', perche: 'anche se non sono soldi, per il fisco è come se lo fossero: possono aumentare le tasse.', calcolo: 'Un valore stabilito dalla legge o il prezzo del bene.', controlla: 'Se in un anno superi {{fringe}} ({{fringeFigli}} con figli a carico) viene tassato tutto, non solo la parte in più.', fonti: ['adeFringe'] },
  { re: /welfare/i, peso: 4, nome: 'Welfare aziendale', cat: 'competenza', cosa: 'Sono beni e servizi al posto dei soldi: per esempio buoni acquisto, visite mediche o rimborsi scolastici.', perche: 'per te non sono tassati, se restano nei limiti.', calcolo: 'Il valore messo a disposizione dall’azienda. Per i buoni acquisto il limite è {{fringe}} l’anno, {{fringeFigli}} con figli a carico.', controlla: 'Guarda la scadenza: spesso quello che non usi si perde.', fonti: ['adeFringe'] },
  { re: /\bvitto\b|\balloggio\b/i, peso: 2, nome: 'Vitto e alloggio / indennità sostitutiva', cat: 'competenza', cosa: 'È il valore dei pasti e della stanza, per chi vive dove lavora.', perche: 'colf e badanti conviventi ne hanno diritto: se non li ricevono, gli spetta una somma al loro posto.', calcolo: 'Giorni × un importo fissato ogni anno dal contratto del lavoro domestico.', controlla: 'Durante le ferie questa somma di solito spetta in denaro.', fonti: ['cnel'] },

  /* ----- scuola, pubblico e altri settori ----- */
  { re: /retribuzione\s+professionale\s+docent|\brpd\b/i, peso: 4, nome: 'Retribuzione professionale docenti (RPD)', cat: 'competenza', cosa: 'È una parte fissa dello stipendio degli insegnanti.', perche: 'il contratto della scuola la riconosce ai docenti oltre allo stipendio base.', calcolo: 'Una cifra al mese che cresce con gli anni di servizio.', controlla: 'Con una supplenza breve può essere ridotta in base ai giorni.', fonti: ['cnel'] },
  { re: /compenso\s+individuale\s+accessorio|\bcia\b/i, peso: 4, nome: 'Compenso individuale accessorio (CIA)', cat: 'competenza', cosa: 'È una parte fissa dello stipendio del personale ATA della scuola.', perche: 'il contratto della scuola la aggiunge allo stipendio base.', calcolo: 'Una cifra al mese che dipende dalla qualifica.', controlla: 'Deve essere uguale ogni mese, se lavori tutto il mese.', fonti: ['cnel'] },
  { re: /indennit\w*\s+(?:di\s+)?(?:amministrazione|ente)\b/i, peso: 3, nome: 'Indennità di amministrazione o ente', cat: 'competenza', cosa: 'È una parte dello stipendio dei dipendenti pubblici.', perche: 'dipende dal ministero o dall’ente in cui lavori.', calcolo: 'Una cifra fissa al mese per ogni qualifica.', controlla: 'Verifica la tabella del contratto del tuo ente.', fonti: ['cnel'] },
  { re: /indennit\w*\s+(?:di\s+)?disponibilit|mancata\s+missione/i, peso: 3, nome: 'Indennità di disponibilità', cat: 'competenza', cosa: 'È un compenso per chi è assunto da un’agenzia e aspetta la prossima missione.', perche: 'anche senza lavorare resti a disposizione dell’agenzia.', calcolo: 'Una cifra al mese, ridotta se hai lavorato per una parte del mese.', controlla: 'Verifica quanti giorni eri senza missione.', fonti: ['cnel'] },
  { re: /\bfis\b.*scuol|fondo\s+(?:d\W*)?istitut|\bmof\b/i, peso: 4, nome: 'Compenso dal fondo d’istituto (scuola)', cat: 'competenza', cosa: 'È il pagamento di attività in più fatte a scuola.', perche: 'ogni scuola ha un fondo per progetti, commissioni e corsi. Attenzione: qui FIS non è il fondo dell’INPS.', calcolo: 'Ore o incarichi × l’importo del contratto della scuola.', controlla: 'Confronta con gli incarichi che ti ha dato il dirigente.', fonti: ['cnel'] },

  /* ----- trattenute varie ----- */
  { re: /(?:assenz|permess|aspettativ|conged)\w*\W.*(?:non\s+retrib|ingiustific)|\bscioper|(?:trattenut|detrazion)\w*\s+(?:ore|gg|giorn)|ore\s+(?:non\s+lavorate|perse)|^assenz|^ritard/i, peso: 4, nome: 'Assenza non retribuita', cat: 'trattenuta', cosa: 'Sono ore o giorni in cui non hai lavorato e che non vengono pagati.', perche: 'per esempio uno sciopero, un permesso non pagato o un’assenza non giustificata.', calcolo: 'Ore o giorni di assenza × la tua paga.', controlla: 'Confronta con i giorni in cui sei mancato davvero.', fonti: ['normattiva', 'cnel'] },
  { re: /cession|pignoram|delegazion/i, peso: 3, nome: 'Cessione del quinto / pignoramento', cat: 'trattenuta', cosa: 'È la rata di un prestito o di un debito, tolta direttamente dallo stipendio.', perche: 'l’azienda la versa per te a chi deve riceverla.', calcolo: 'È una cifra fissa al mese. Per legge, di regola, non può superare un quinto dello stipendio netto.', controlla: 'Segna quante rate mancano e verifica che si fermi alla fine.', fonti: ['normattiva'] },
  { re: /prestit|(?:recuper|trattenut)\w*\W.*(?:anticip|accont)|\baccont|\banticip/i, peso: 2, nome: 'Prestito o anticipo da recuperare', cat: 'trattenuta', cosa: 'Stai restituendo soldi che avevi già ricevuto.', perche: 'avevi chiesto un anticipo sullo stipendio o un prestito all’azienda.', calcolo: 'La somma ricevuta, tutta insieme o divisa in rate.', controlla: 'Cerca la busta, o il bonifico, in cui hai ricevuto l’anticipo.', fonti: ['normattiva'] },
  { re: /\baccont|\banticip/i, peso: 2, nome: 'Acconto o anticipo ricevuto', cat: 'competenza', cosa: 'Ti stanno dando in anticipo una parte di soldi.', perche: 'hai chiesto un anticipo, o l’azienda paga prima una parte.', calcolo: 'È la cifra concordata.', controlla: 'Nelle prossime buste verrà tolta: segnati l’importo.', fonti: ['normattiva'] },
  { re: /sindacal|sindacat|\bcgil\b|\bcisl\b|\buil\b|\bugl\b/i, peso: 2, nome: 'Quota sindacale', cat: 'trattenuta', cosa: 'È l’iscrizione a un sindacato.', perche: 'hai firmato una delega: l’azienda trattiene la quota e la versa al sindacato.', calcolo: 'Di solito una piccola percentuale della paga base.', controlla: 'È una tua scelta: puoi smettere quando vuoi, con una comunicazione scritta.', fonti: ['normattiva'] },
  { re: /\bmult[ae]\b|disciplinar|sanzion/i, peso: 3, nome: 'Multa disciplinare', cat: 'trattenuta', cosa: 'È una sanzione dell’azienda.', perche: 'viene da una contestazione disciplinare, che deve esserti arrivata per iscritto.', calcolo: 'Ore di paga: per legge una multa non può superare 4 ore della paga base.', controlla: 'Se non hai ricevuto una contestazione scritta, o non sei d’accordo, parlane con un sindacato.', fonti: ['normattiva'] },
  { re: /risarcim|\bdann[oi]\b/i, peso: 3, nome: 'Risarcimento danni', cat: 'trattenuta', cosa: 'L’azienda ti chiede di pagare un danno.', perche: 'sostiene che hai causato una perdita, per esempio rompendo un attrezzo.', calcolo: 'La cifra che l’azienda ha contestato.', controlla: 'Deve esserti stata contestata per iscritto. Se non sei d’accordo, fatti aiutare da un sindacato.', fonti: ['normattiva', 'patronato'] },
];

/* Nomi da mostrare al posto di quelli tecnici. Chi non è in elenco mostra `nome`. */
const NOMI_SEMPLICI = {
  'Contributi INPS (IVS)': 'Pensione (INPS)', 'Contributo IVS (INPS)': 'Pensione (INPS)', 'Contributo FIS': 'Fondo FIS', 'Contributo FIS (Fondo Integrazione Salariale)': 'Fondo FIS',
  'IRPEF': 'Tasse allo Stato (IRPEF)', 'Ritenute IRPEF': 'Tasse allo Stato (IRPEF)',
  'Addizionale regionale': 'Tassa della Regione', 'Addizionale regionale (a rate)': 'Tassa della Regione',
  'Addizionale comunale': 'Tassa del Comune', 'Addizionale comunale (a rate)': 'Tassa del Comune',
  'Conguaglio': 'Conto finale delle tasse', 'Assistenza fiscale (730)': 'Risultato del 730', 'Rimborso da 730': 'Rimborso del 730',
  'Sanità integrativa': 'Assicurazione sanitaria', 'Contributo Fondo FAST (sanità integrativa)': 'Assicurazione sanitaria',
  'Fondo pensione negoziale': 'Fondo pensione', 'Cessione del quinto / pignoramento': 'Rata di un prestito', 'Quota sindacale': 'Quota del sindacato',
  'Ferie': 'Ferie usate', 'Ferie godute': 'Ferie usate', 'ROL': 'Permessi usati', 'Permessi ROL goduti': 'Permessi usati', 'Permessi retribuiti / banca ore': 'Permessi usati',
  'Straordinario': 'Straordinari', 'Lavoro supplementare part-time': 'Ore in più (part-time)', 'Festività retribuita': 'Giorno di festa pagato',
  'Maggiorazione per lavoro festivo': 'Extra per lavoro festivo', 'Maggiorazione per riposo settimanale spostato': 'Extra per riposo spostato', 'Lavoro notturno': 'Extra per lavoro di notte',
  'Rateo 13ª mensilità': 'Pezzo di tredicesima', 'Rateo 14ª mensilità': 'Pezzo di quattordicesima',
  'Accantonamento Cassa Edile ferie e gratifica': 'Ferie e gratifica (Cassa Edile)', 'Prestito o anticipo da recuperare': 'Anticipo da restituire',
  'TFR pagato (liquidazione o anticipo)': 'Liquidazione (TFR) pagata', 'Indennità o trattenuta di preavviso': 'Preavviso',
  'Cassa integrazione (integrazione salariale)': 'Cassa integrazione', 'Maternità/congedi': 'Maternità o congedo',
};

/* ---------- Normalizzazione di abbreviazioni ed errori di lettura ---------- */
const ABBREVIAZIONI_VOCE = [
  [/\bTRATT\b\.?(?=\s*INTEG)/g, 'TRATTAMENTO '], [/(?<=TRATTAMENTO\s+)INTEG\w*\.?/g, 'INTEGRATIVO'],
  [/\b(?:DETRAZ|TRATT)\b\.?(?=\s*(?:ORE|GG|GIORN))/g, 'TRATTENUTA '], [/\bTRATT\b\.?/g, 'TRATTENUTA '], [/\bDETRAZ\b\.?/g, 'DETRAZIONE '],
  [/\bIMP\b\.?(?=\s*SOST)/g, 'IMPOSTA '], [/\bSOST\b\.?/g, 'SOSTITUTIVA '], [/\bIMPON\b\.?/g, 'IMPONIBILE '],
  [/\bRETRIB\b\.?|\bRETR\b\.?/g, 'RETRIBUZIONE '], [/\bMAGG(?:IORAZ|\W?NE)?\b\.?/g, 'MAGGIORAZIONE '], [/\bIND(?:ENN)?\b\.?/g, 'INDENNITA '], [/\b(?:STRAORD|STR)\b\.?/g, 'STRAORDINARIO '],
  [/\bFEST\b(?:\.?TA\b)?\.?/g, 'FESTIVITA '], [/\bDONAZ\b\.?/g, 'DONAZIONE '], [/\bPERM\b\.?/g, 'PERMESSO '], [/\bADD(?:IZ)?(?:\W?LE)?\b\.?/g, 'ADDIZIONALE '], [/\b(?:CONTR|CTR|CTB)\b\.?/g, 'CONTRIBUTO '],
  [/\bRIMB\b\.?/g, 'RIMBORSO '], [/\bRIT\b\.?/g, 'RITENUTA '], [/\bNOTT\b\.?/g, 'NOTTURNO '], [/\bDOM\b\.?/g, 'DOMENICALE '], [/\bORD\b\.?/g, 'ORDINARIO '],
  [/\bSUPPL\b\.?/g, 'SUPPLEMENTARE '], [/\bANZ\b\.?/g, 'ANZIANITA '], [/\bINTEGR(?:AZ)?\b\.?/g, 'INTEGRAZIONE '], [/\bMENS\b\.?/g, 'MENSILITA '], [/\bLAV\b\.?/g, 'LAVORO '],
  [/\bLIQ\b\.?/g, 'LIQUIDAZIONE '], [/\bANTIC\b\.?/g, 'ANTICIPO '], [/\bACC\b\.?/g, 'ACCONTO '], [/\bSIND\b\.?/g, 'SINDACALE '], [/\bPREV\b\.?/g, 'PREVIDENZIALE '],
  [/(?<=ADDIZIONALE\W+)COM(?:\W?LE)?\b\.?/g, 'COMUNALE '], [/(?<=ADDIZIONALE\W+)REG(?:\W?LE)?\b\.?/g, 'REGIONALE '],
];
/* Parole che l'OCR spezza spesso in due ("FER IE"): si ricompongono solo queste. */
const PAROLE_SPEZZATE = ['FERIE', 'PERMESSI', 'PERMESSO', 'STRAORDINARIO', 'RETRIBUZIONE', 'TRATTENUTA', 'CONTRIBUTO', 'ADDIZIONALE', 'INDENNITA', 'MALATTIA', 'FESTIVITA', 'MAGGIORAZIONE', 'TREDICESIMA', 'RIMBORSO']
  .map(word => [new RegExp(`\\b${word.split('').join(' ?')}\\b`, 'g'), word]);

function normalizzaVoce(value) {
  let text = String(value == null ? '' : value)
    // "l" minuscola al posto di "I" in una parola maiuscola: lVS, lNDENNITA, PERMESSl
    .replace(/(^|[^A-Za-z])l(?=[A-Z]{2})/g, '$1I').replace(/([A-Z])[l|](?=[A-Z])/g, '$1I').replace(/([A-Z]{3})[l|](?![A-Za-z])/g, '$1I')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[’`´]/g, "'");
  text = text
    .replace(/(?<![A-Z])(?:[A-Z] ){3,}[A-Z](?![A-Z])/g, match => match.replace(/ /g, '')) // S T R A O R D.
    // zero e uno dentro una parola; i numeri veri (730, L.104, 13MA) restano numeri
    .replace(/(?<=[A-Z])0(?=[A-Z])/g, 'O').replace(/(?<=[A-Z]{3})0(?![0-9A-Z])/g, 'O').replace(/(?<=[A-Z])1(?=[A-Z])/g, 'I');
  for (const [re, word] of PAROLE_SPEZZATE) text = text.replace(re, word);
  for (const [re, word] of ABBREVIAZIONI_VOCE) text = text.replace(re, word);
  return text.replace(/\.(?=[A-Z]{2})/g, ' ').replace(/\s+/g, ' ').trim();
}

/* Somiglianza locale per abbreviazioni ed errori OCR. Si usa solo oltre una
   soglia prudente; il lato contabile della riga resta sempre prioritario. */
const VOCI_SEMANTICHE = [
  ['Retribuzione ordinaria', 'retribuzione ordinaria', 'paga ordinaria', 'ore ordinarie', 'giornate ordinarie', 'stipendio ordinario'],
  ['Straordinario', 'lavoro straordinario', 'ore extra', 'straordinario feriale'],
  ['Maggiorazione per lavoro festivo', 'maggiorazione festiva', 'lavoro festivo maggiorato', 'magg festivita'],
  ['Lavoro notturno', 'maggiorazione notturna', 'ore notturne', 'lavoro notte'],
  ['Ferie', 'ferie godute', 'ferie retribuite', 'liquidazione ferie'],
  ['Permessi retribuiti / banca ore', 'permessi retribuiti', 'permessi goduti', 'banca ore'],
  ['Tredicesima', 'tredicesima mensilita', 'gratifica natalizia', '13 mensilita'],
  ['Quattordicesima', 'quattordicesima mensilita', '14 mensilita'],
  ['Superminimo', 'superminimo assorbibile', 'superminimo non assorbibile', 'sup ass'],
  ['Scatti di anzianità', 'scatti anzianita', 'aumenti periodici anzianita'],
  ['Contributi INPS (IVS)', 'contributo inps', 'ritenuta ivs', 'previdenza inps'],
  ['Contributo FIS', 'fondo integrazione salariale', 'contributo fis'],
  ['IRPEF', 'ritenuta irpef', 'imposta reddito persone fisiche'],
  ['Addizionale regionale', 'addizionale regione', 'ritenuta regionale'],
  ['Addizionale comunale', 'addizionale comune', 'ritenuta comunale'],
  ['Indennità di turno', 'indennita turno', 'compenso turni', 'turnistica'],
  ['Premio di risultato', 'premio produzione', 'premio risultato', 'bonus produttivita'],
  ['Rimborso spese', 'rimborso chilometrico', 'rimborso trasferta', 'rimborso nota spese'],
  ['TFR', 'trattamento fine rapporto', 'quota tfr', 'accantonamento tfr'],
];

const SEMANTIC_STOP = new Set(['DEL', 'DELLA', 'DELLE', 'PER', 'CON', 'ALLA', 'DAL', 'NEL', 'VOCE', 'IMPORTO', 'MESE']);
function semanticText(value) {
  return normalizzaVoce(value).replace(/[^A-Z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
}
function semanticTokens(value) {
  return semanticText(value).split(' ').filter(token => token.length >= 3 && !SEMANTIC_STOP.has(token));
}
function trigramSet(value) {
  const text = '  ' + semanticText(value).replace(/\s+/g, ' ') + '  ';
  const result = new Set();
  for (let i = 0; i < text.length - 2; i++) result.add(text.slice(i, i + 3));
  return result;
}
function semanticEditDistance(left, right) {
  const a = String(left), b = String(right), row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const saved = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = saved;
    }
  }
  return row[b.length];
}
function semanticSimilarity(left, right) {
  const aTokens = semanticTokens(left), bTokens = semanticTokens(right);
  if (!aTokens.length || !bTokens.length) return 0;
  let tokenScore = 0;
  for (const a of aTokens) {
    if (bTokens.some(b => a === b)) tokenScore += 1;
    else if (bTokens.some(b => a.length >= 5 && b.length >= 5 && (a.startsWith(b.slice(0, 5)) || b.startsWith(a.slice(0, 5))))) tokenScore += .72;
    else {
      const closest = Math.min(...bTokens.map(b => semanticEditDistance(a, b) / Math.max(a.length, b.length)));
      if (closest <= .22) tokenScore += .78;
      else if (closest <= .34) tokenScore += .52;
    }
  }
  tokenScore /= Math.max(aTokens.length, bTokens.length);
  const aTri = trigramSet(left), bTri = trigramSet(right);
  let intersection = 0;
  for (const tri of aTri) if (bTri.has(tri)) intersection++;
  const dice = 2 * intersection / Math.max(1, aTri.size + bTri.size);
  return tokenScore * .58 + dice * .42;
}
function semanticVoiceMatch(description) {
  if (semanticText(description).length < 6) return null;
  const sectorHints = typeof parserSectorVoiceHints === 'function'
    ? parserSectorVoiceHints().map(hint => [hint.name, ...hint.aliases]) : [];
  let best = null;
  for (const concept of [...VOCI_SEMANTICHE, ...sectorHints]) {
    const [name, ...aliases] = concept;
    const score = Math.max(0, ...aliases.filter(alias => condivideParolaPropria(description, alias)).map(alias => semanticSimilarity(description, alias)));
    if (!best || score > best.score) best = { name, score };
  }
  const threshold = semanticTokens(description).length >= 2 ? .46 : .68;
  if (!best || best.score < threshold) return null;
  const known = VOCI_PATTERN.find(pattern => semanticText(pattern.nome) === semanticText(best.name));
  if (known) return Object.assign({}, known, { semanticScore: best.score });
  return {
    nome: best.name.replace(/\b\w/g, char => char.toUpperCase()),
    cat: 'dato', semanticScore: best.score,
    cosa: 'Causale riconosciuta per somiglianza terminologica con una famiglia di voci del settore.',
    controlla: 'La descrizione contiene abbreviazioni o possibili errori OCR: conferma il tipo nella schermata di verifica.',
  };
}

/* Parole che compaiono in troppe voci diverse: da sole non bastano a indovinare un nome. */
const SEMANTIC_GENERICHE = /^(?:CONTRIBUT|INDENNIT|FONDO|MENSILIT|RETRIBUZION|COMPENS|LAVOR|QUOT|PREMI|PREVIDENZ|RITENUT|TRATTENUT|ORE$|STIPENDI)/;
/* Lettere che a bassa risoluzione si confondono: "in"→"m", "ri"→"n" (ordinaria → ordmana). */
function formaOcr(token) {
  return token.replace(/RN|IN|NI/g, 'M').replace(/RI|IR/g, 'N');
}
function condivideParolaPropria(description, alias) {
  const own = semanticTokens(description).filter(token => !SEMANTIC_GENERICHE.test(token));
  const other = semanticTokens(alias).filter(token => !SEMANTIC_GENERICHE.test(token));
  if (!other.length) return semanticText(description) === semanticText(alias);
  return own.some(a => other.some(b => {
    const ocrA = formaOcr(a), ocrB = formaOcr(b);
    return Math.min(semanticEditDistance(a, b) / Math.max(a.length, b.length),
      semanticEditDistance(ocrA, ocrB) / Math.max(ocrA.length, ocrB.length)) <= .34;
  }));
}

/* Sotto questa soglia la voce viene mostrata come "da verificare", con il motivo. */
const SOGLIA_CONFIDENZA = .65;
const PUNTI_LATO_OPPOSTO = 25;

function latoVoce(voce) {
  if (voce.competenza != null && voce.trattenuta == null) return 'competenza';
  if (voce.trattenuta != null && voce.competenza == null) return 'trattenuta';
  return null;
}

/* Sceglie la regola con il punteggio più alto: peso della regola, parte di testo
   riconosciuta e coerenza con la colonna in cui si trova l'importo. */
function regolaMigliore(voce) {
  const description = String(voce.descrizione || '').trim();
  const texts = [...new Set([description, normalizzaVoce(description)])].filter(Boolean);
  const side = latoVoce(voce);
  const found = [];
  for (const rule of VOCI_PATTERN) {
    let covered = 0;
    for (const text of texts) {
      rule.re.lastIndex = 0;
      const match = rule.re.exec(text);
      if (match) covered = Math.max(covered, Math.min(1, Math.max(1, match[0].length) / text.length));
    }
    if (!covered) continue;
    const opposite = !!side && !rule.doppio && rule.cat !== 'dato' && rule.cat !== side;
    const dataWithMoney = !!side && !rule.doppio && rule.cat === 'dato';
    found.push({ rule, opposite, points: rule.peso * 10 + covered * 4.9 - (opposite ? PUNTI_LATO_OPPOSTO : 0) - (dataWithMoney ? 5 : 0) });
  }
  // A parità di punti decide il nome: mai la posizione nell'elenco.
  found.sort((a, b) => b.points - a.points || a.rule.nome.localeCompare(b.rule.nome));
  return found[0] || null;
}

const SALDO_RE = /^(?:Ferie|Permessi retribuiti|ROL|Ex festività)/;
function esito(info, voce, confidenza, motivo = '') {
  const side = latoVoce(voce);
  // La colonna stampata vince sempre sul lato "naturale" della voce.
  const cat = side || (info.doppio ? 'dato' : info.cat);
  const reading = Number(voce.meta && voce.meta.confidence);
  if (voce.meta && voce.meta.latoIncerto) {
    confidenza = Math.min(confidenza, .5);
    motivo = 'Dal nome non si capisce se è un guadagno o una trattenuta: controlla la colonna sul cedolino.';
  } else if (Number.isFinite(reading) && reading < .7 && confidenza >= SOGLIA_CONFIDENZA) {
    confidenza = Math.min(confidenza, .6);
    motivo = 'Questa riga potrebbe essere stata letta male: confronta nome e importo con il cedolino.';
  }
  const daVerificare = confidenza < SOGLIA_CONFIDENZA;
  return Object.assign({}, info, { cat, confidenza, daVerificare, motivo: daVerificare ? motivo : '' });
}

function classificaVoceBase(voce) {
  const v = voce || {};
  if (v.categoriaManuale || v.nomeManuale) {
    const categories = { competenza: 'competenza', trattenuta: 'trattenuta', dato: 'dato' };
    return {
      nome: v.nomeManuale || v.descrizione || 'Voce classificata manualmente',
      cat: categories[v.categoriaManuale] || (v.trattenuta != null ? 'trattenuta' : (v.competenza != null ? 'competenza' : 'dato')),
      cosa: 'Classificazione confermata o corretta sul dispositivo. BustaChiara la riutilizzerà per descrizioni uguali dello stesso software paghe.',
      controlla: 'La classificazione locale aiuta a leggere la voce, ma quantità e importi vanno comunque confrontati col cedolino.',
      confidenza: 1, daVerificare: false, motivo: '',
    };
  }
  const code = String(v.codice || '').toUpperCase();
  if (code && VOCI_CODICI[code]) return esito(VOCI_CODICI[code], v, .97);
  const description = String(v.descrizione || '').trim();
  const best = regolaMigliore(v);
  const semantic = !best || best.rule.peso < 1 ? semanticVoiceMatch(description) : null;
  if (best && !(semantic && semantic.semanticScore >= .6)) {
    let rule = best.rule;
    // "Ferie 26 ORE" senza importo è un saldo: dice quanto riposo hai, non quanto ti pagano.
    if (latoVoce(v) == null && v.rifQta != null && SALDO_RE.test(rule.nome)) rule = VOCI_PATTERN.find(item => item.nome === 'Rateo maturato o liquidato');
    if (best.opposite) return esito(rule, v, .45, `Il nome fa pensare a una ${rule.cat === 'trattenuta' ? 'trattenuta' : 'somma a tuo favore'}, ma l’importo è nella colonna opposta: controlla il cedolino.`);
    if (rule.peso < 1) return esito(rule, v, .6, 'È un nome generico: ogni azienda può usarlo per cose diverse. Chiedi all’ufficio paghe a cosa si riferisce.');
    return esito(rule, v, rule.peso >= 2 ? .92 : .85);
  }
  if (semantic) {
    const side = v.trattenuta != null ? 'trattenuta' : (v.competenza != null ? 'competenza' : semantic.cat);
    const exact = semantic.semanticScore >= .9;
    return esito(Object.assign({}, semantic, {
      cat: semantic.cat === 'dato' ? side : semantic.cat,
      cosa: `${semantic.cosa} Riconoscimento offline per somiglianza ${Math.round(semantic.semanticScore * 100)}%; la causale originale resta “${description}”.`,
    }), v, exact ? .8 : Math.min(.6, semantic.semanticScore), `Il nome somiglia a “${semantic.nome}”, ma non è identico: può essere un’abbreviazione o un errore di lettura.`);
  }
  if (v.costoAzienda != null || v.cDitta) {
    return esito({
      nome: 'Costo a carico dell’azienda',
      cat: 'dato',
      cosa: 'Importo informativo sostenuto dal datore: non viene sottratto dal tuo netto.',
      controlla: 'Non sommarlo alle trattenute del dipendente.',
    }, v, .8);
  }
  // Nessun nome riconosciuto, ma una percentuale uguale all'aliquota INPS è un indizio serio.
  if (v.trattenuta != null && v.rifUnita === '%' && v.rifQta != null) {
    const rates = FISCO[annoRegole()];
    if ([rates.ivs, rates.ivs + rates.cigs, rates.ivsApprendisti].some(rate => Math.abs(rate - Number(v.rifQta)) < .006)) {
      return esito(VOCI_PATTERN.find(item => item.nome === 'Contributi INPS (IVS)'), v, .6, 'Il nome non è chiaro: l’ho riconosciuta dalla percentuale, uguale a quella dei contributi INPS.');
    }
  }
  const unknown = 'Nome non riconosciuto: può essere una voce decisa dalla tua azienda. Chiedi all’ufficio paghe a cosa si riferisce.';
  if (!description) {
    return esito({
      nome: 'Riga senza descrizione',
      cat: 'dato',
      cosa: 'Il documento non ha fornito una descrizione leggibile. La riga non va interpretata automaticamente come denaro ricevuto o trattenuto.',
      controlla: 'Confronta codice e posizione con il PDF originale.',
    }, v, .2, 'Questa riga non ha un nome leggibile: cerca sul cedolino a cosa corrisponde.');
  }
  if (v.trattenuta != null) {
    return esito({
      nome: code ? `Trattenuta gestionale ${code}` : 'Trattenuta aziendale',
      cat: 'trattenuta',
      cosa: `È un importo sottratto indicato con la causale originale “${description}”. La posizione nella colonna trattenute è certa, mentre la natura precisa può dipendere dal gestionale o da un accordo aziendale.`,
      controlla: 'Controlla base, quantità ed eventuale accordo collegato alla causale originale.',
    }, v, .35, unknown);
  }
  if (v.competenza != null) {
    return esito({
      nome: v.base != null && v.rifQta != null ? 'Competenza calcolata a quantità' : (code ? `Competenza gestionale ${code}` : 'Competenza aziendale'),
      cat: 'competenza',
      cosa: `È un importo riconosciuto a tuo favore con la causale originale “${description}”. Può derivare dal CCNL, da un accordo locale o da una voce specifica del gestionale.`,
      controlla: v.base != null && v.rifQta != null ? 'Verifica che base × quantità sia coerente con l’importo.' : 'Verifica il riferimento nel contratto o nell’accordo aziendale.',
    }, v, .35, unknown);
  }
  return esito({
    nome: 'Dato di calcolo del cedolino',
    cat: 'dato',
    cosa: 'È una base, quantità o informazione tecnica usata nei calcoli e non necessariamente incide direttamente sul netto.',
    controlla: 'Non considerarlo automaticamente una competenza o una trattenuta.',
  }, v, .4, unknown);
}

/* Il cedolino dice spesso "che cosa" è una riga, ma non perché esiste.
   Questa seconda chiave di lettura viene applicata a ogni classificazione,
   compresi i codici di gestionali e le causali non ancora nel dizionario. */
const PERCHE_VOCI = [
  { re: /retribuzione ordinaria|lavoro ordinario|stipendio tabellare|paga base/i, testo: 'separa la paga dell’orario normale dagli importi dovuti per condizioni particolari, assenze o lavoro aggiuntivo.' },
  { re: /maggiorazione|straordinario|notturno|domenicale|riposo settimanale|indennità di turno/i, testo: 'compensa ore o modalità di lavoro diverse da quelle ordinarie; percentuale e condizioni vengono stabilite soprattutto dal CCNL.' },
  { re: /festivit/i, testo: 'distingue la retribuzione della festività dall’eventuale compenso aggiuntivo per aver lavorato proprio in quel giorno.' },
  { re: /ferie|permess|\brol\b|banca ore|ex festività/i, testo: 'registra riposo o assenza pagata e aggiorna il relativo saldo, così le ore non vengono confuse con lavoro aggiuntivo o denaro extra.' },
  { re: /malattia|carenza|maternità|conged|infortun|permesso tutelato/i, testo: 'mantiene una copertura economica durante un’assenza tutelata e mostra come la spesa è ripartita tra ente e datore.' },
  { re: /tredicesima|quattordicesima|gratifica|rateo/i, testo: 'rende visibile la quota di mensilità aggiuntiva che matura durante il rapporto o che viene liquidata nel periodo.' },
  { re: /arretrat|differenze retributive|una tantum|vacanza contrattuale/i, testo: 'regola importi riferiti a periodi precedenti o al tempo trascorso tra scadenza e rinnovo del contratto.' },
  { re: /superminimo|elemento retributivo|scatti|contingenza|\bE\.D\.R\.|indennità di funzione|indennità contrattuale|indennità di cassa|disagio|rischio|reperibilità/i, testo: 'identifica una parte della paga legata al contratto, all’anzianità, al ruolo o a una particolare condizione di lavoro, distinta dal minimo tabellare.' },
  { re: /contribut.*(?:INPS|IVS)|previdenziale del pubblico|fondo credito|gestione credito/i, testo: 'finanzia pensione e tutele previdenziali e crea accrediti a tuo nome; per questo va confrontato anche con l’estratto conto INPS.' },
  { re: /\bFIS\b|\bCIGS\b|integrazione salariale/i, testo: 'finanzia una tutela del reddito che può intervenire quando l’azienda riduce o sospende temporaneamente il lavoro.' },
  { re: /fondo pensione/i, testo: 'costruisce una pensione integrativa con contributi del lavoratore, del datore ed eventualmente TFR; non è una tassa.' },
  { re: /sanità integrativa|Fondo FAST/i, testo: 'finanzia prestazioni sanitarie previste dal contratto; la trattenuta dà accesso a rimborsi e servizi da attivare presso il fondo.' },
  { re: /ente bilaterale/i, testo: 'finanzia prestazioni e servizi concordati da organizzazioni dei lavoratori e dei datori nel settore o territorio.' },
  { re: /imponibile IRPEF/i, testo: 'mostra la base sulla quale viene calcolata la tassa: è un dato di calcolo, non un importo incassato o trattenuto da solo.' },
  { re: /IRPEF lorda/i, testo: 'mostra la tassa prima degli sconti fiscali, così si può ricostruire il passaggio dall’imponibile alla ritenuta finale.' },
  { re: /ritenut.*IRPEF|^IRPEF$/i, testo: 'il datore agisce come sostituto d’imposta: trattiene un anticipo mensile e lo versa allo Stato per tuo conto.' },
  { re: /detrazion/i, testo: 'riduce l’IRPEF per adeguare il prelievo al reddito e alle condizioni previste dalla legge; il conguaglio corregge la stima a fine anno.' },
  { re: /addizionale regionale/i, testo: 'affianca l’IRPEF nazionale e destina una quota alla Regione; aliquote ed esenzioni cambiano in base al domicilio fiscale e alle decisioni regionali.' },
  { re: /addizionale comunale/i, testo: 'affianca l’IRPEF nazionale e destina una quota al Comune; saldo, acconto ed esenzioni dipendono dal domicilio fiscale e dalle delibere comunali.' },
  { re: /trattamento integrativo/i, testo: 'anticipa in busta un beneficio fiscale spettante in base al reddito; il conguaglio lo conferma o recupera se la stima annuale era diversa.' },
  { re: /conguaglio/i, testo: 'allinea gli anticipi mensili di imposte e detrazioni al reddito effettivo dell’intero anno o del rapporto concluso.' },
  { re: /rimborso da 730|assistenza fiscale/i, testo: 'il datore esegue in busta il credito o il debito calcolato dalla dichiarazione dei redditi, senza trasformarlo in normale stipendio.' },
  { re: /imposta sostitutiva|imponibile rinnovi/i, testo: 'separa una parte del reddito soggetta a una tassazione speciale da quella colpita dalle aliquote IRPEF ordinarie.' },
  { re: /tassazione separata/i, testo: 'evita di sommare interamente al reddito corrente somme maturate in periodi diversi, applicando il regime fiscale previsto per quella voce.' },
  { re: /rimborso spese|trasferta/i, testo: 'restituisce costi sostenuti per il lavoro o compensa una missione; documentazione e regole fiscali determinano se entra negli imponibili.' },
  { re: /buoni pasto|mensa|welfare|fringe benefit|vitto e alloggio/i, testo: 'rende visibile un valore ricevuto in beni o servizi, che può avere un trattamento fiscale diverso dal denaro in busta.' },
  { re: /premio|provvigioni|incentivi|elemento variabile/i, testo: 'lega una parte della retribuzione a obiettivi, vendite o risultati definiti dal contratto o da un accordo.' },
  { re: /preavviso/i, testo: 'compensa la parte che non ha ricevuto il periodo di preavviso dovuto quando termina il rapporto.' },
  { re: /cessione del quinto|pignoramento|prestito|anticipo da recuperare/i, testo: 'esegue un debito o un ordine di pagamento attraverso il datore; non è una tassa né un contributo.' },
  { re: /assenza non retribuita|sciopero/i, testo: 'documenta ore o giorni non pagati e la conseguente riduzione della retribuzione ordinaria.' },
  { re: /quota sindacale/i, testo: 'versa al sindacato scelto dal lavoratore la quota associativa autorizzata; è volontaria e distinta dalle imposte.' },
  { re: /TFR|fine rapporto/i, testo: 'accantona durante il rapporto una parte della retribuzione che verrà liquidata alla cessazione o destinata alla previdenza complementare.' },
  { re: /Cassa Edile|APE/i, testo: 'adatta ferie, gratifica e anzianità alla forte mobilità tra cantieri e imprese tipica dell’edilizia, tramite la cassa territoriale.' },
  { re: /arrotondamento/i, testo: 'sposta solo pochi centesimi tra cedolini per rendere pagabile un netto arrotondato; nel tempo deve compensarsi.' },
];

function completaSpiegazioneVoce(info) {
  if (!info) return info;
  const cosa = String(info.cosa || '').trim();
  if (info.perche) return Object.assign({}, info, { cosaBreve: cosa, cosa: `${cosa} Perché compare: ${info.perche}` });
  if (/\bPerché\s+(?:esiste|compare)\b/i.test(cosa)) return info;
  const specifica = PERCHE_VOCI.find(item => item.re.test(String(info.nome || '')));
  let perche = specifica && specifica.testo;
  if (!perche && info.cat === 'competenza') perche = 'documenta perché una somma viene riconosciuta a tuo favore e permette di distinguerla dalla normale paga.';
  if (!perche && info.cat === 'trattenuta') perche = 'rende trasparente perché una somma viene sottratta prima del pagamento del netto.';
  if (!perche) perche = 'serve a rendere controllabile un passaggio del calcolo, anche quando la riga non modifica direttamente il netto.';
  return Object.assign({}, info, { cosa: `${cosa}${cosa ? ' ' : ''}Perché compare: ${perche}` });
}

function classificaVoce(voce, anno) {
  const info = completaSpiegazioneVoce(classificaVoceBase(voce));
  if (NOMI_SEMPLICI[info.nome]) info.semplice = NOMI_SEMPLICI[info.nome];
  const campi = ['cosa', 'cosaBreve', 'perche', 'calcolo', 'controlla'].filter(campo => info[campo]);
  const chiavi = [...new Set(campi.flatMap(campo => [...info[campo].matchAll(/\{\{(\w+)\}\}/g)].map(match => match[1])))];
  if (!chiavi.length) return info;
  const regole = annoRegole(anno);
  const usate = chiavi.map(chiave => FISCO[regole].soglie[chiave]).filter(soglia => soglia && soglia.v);
  return Object.assign({}, info, Object.fromEntries(campi.map(campo => [campo, testoAnno(info[campo], anno)])), {
    // La persona deve sapere di che anno sono i numeri e da dove vengono.
    annoRegole: usate.length ? regole : undefined,
    fontiAnno: [...new Set(usate.map(soglia => soglia.fonte))],
  });
}

/* ---------- Consigli: oggettivi, con versione in parole semplici ----------
   Ogni consiglio espone i fatti, cosa cambia con ciascuna scelta e dove
   verificare. La decisione resta sempre alla persona. */
const CONSIGLI = [
  {
    id: 'tfr-vs-fondo', titolo: 'TFR: lasciarlo in azienda o destinarlo al fondo pensione?',
    testo: [
      'La situazione oggi: se nel riquadro TFR del cedolino la casella “TFR a fondi” è vuota, il tuo TFR resta in azienda. Entrambe le opzioni sono legittime: qui trovi cosa cambia, così decidi con i fatti.',
      'Se resta in azienda: cresce ogni anno dell’1,5% + 75% dell’inflazione (rendimento garantito per legge, di solito basso). Lo ricevi quando finisce il rapporto di lavoro. È tassato con la tua aliquota IRPEF media (in genere dal 23% in su). Dopo 8 anni di servizio puoi chiedere un anticipo fino al 70% per casa o spese sanitarie. Da sapere: per l’azienda il tuo TFR è liquidità a basso costo, quindi ha un interesse concreto a che tu lo lasci lì. Se l’azienda fallisce, il TFR è comunque protetto dal Fondo di Garanzia INPS (con tempi non brevi).',
      'Se va al fondo negoziale di categoria (es. Fon.Te. per turismo e commercio): 1) aderendo con il contributo minimo a tuo carico (0,55% nel turismo), il datore è obbligato per contratto ad aggiungere un suo contributo (0,55% nel turismo, 1,55% nel commercio): è retribuzione aggiuntiva che senza adesione non ricevi. 2) Alla fine la tassazione è più bassa: 15%, che scende fino al 9% dopo 35 anni di iscrizione. 3) I tuoi versamenti volontari sono deducibili fino a {{deduzioneFondi}} l’anno. 4) In cambio: il rendimento dipende dai mercati (il comparto garantito rende poco; gli altri oscillano), i soldi restano vincolati fino alla pensione salvo anticipi (75% per spese sanitarie in qualsiasi momento; 75% prima casa e 30% libero dopo 8 anni), e la scelta di conferire il TFR non è reversibile (puoi cambiare fondo, non tornare al TFR in azienda).',
      'Come decidere: sul comparatore COVIP confronta costi (indicatore ISC) e rendimenti storici del fondo del tuo CCNL con la rivalutazione del TFR. Nota di contesto: i fondi negoziali di categoria hanno in media costi molto più bassi dei fondi pensione proposti da banche e assicurazioni.',
    ],
    semplice: 'Il TFR è una parte di stipendio messa da parte, che ricevi quando lasci il lavoro. Puoi lasciarla in azienda o mandarla a un fondo pensione di categoria. In azienda: soldi garantiti, li prendi quando cambi lavoro, ma crescono poco e ci paghi più tasse. Nel fondo: l’azienda è obbligata ad aggiungere soldi suoi (nel turismo circa lo 0,55% in più della paga) e alla fine paghi meno tasse, ma i soldi restano bloccati fino alla pensione (con alcune eccezioni per salute e prima casa) e la scelta non si può annullare. Nessuna delle due è “sbagliata”: dipende se preferisci soldi disponibili prima o di più alla pensione.',
    fonti: ['lavoroFondiFisco', 'covip', 'fonte', 'inps', 'normattiva'],
  },
  {
    id: 'silenzio-assenso', titolo: 'TFR: se è il tuo primo lavoro hai 60 giorni per scegliere',
    testo: [
      'Dal 1° luglio 2026 chi viene assunto per la prima volta è iscritto in automatico al fondo pensione previsto dal suo contratto collettivo. Hai 60 giorni dall’assunzione per cambiare strada: puoi scegliere un altro fondo, oppure rinunciare e lasciare il TFR in azienda. Se non fai nulla, resti iscritto al fondo.',
      'Se lasci il TFR in azienda puoi cambiare idea più avanti e mandarlo a un fondo. Il contrario di solito non è possibile: il TFR già destinato a un fondo non torna in azienda.',
      'Se sei stato assunto prima del 1° luglio 2026, o avevi già lavorato altrove, valgono regole diverse: chiedi all’ufficio del personale quale scelta risulta a tuo nome e una copia del modulo.',
    ],
    semplice: 'È il tuo primo lavoro e ti hanno assunto dal 1° luglio 2026 in poi? Hai 60 giorni per decidere dove va la tua liquidazione (TFR). Se non dici niente, va a un fondo pensione. Se vuoi lasciarla in azienda, devi dirlo entro quei 60 giorni.',
    fonti: ['lavoroPrevidenza', 'covip'],
  },
  {
    id: 'controlla-annualmente', titolo: 'I 4 controlli da fare una volta l’anno (circa 30 minuti)',
    testo: [
      '1) Certificazione Unica vs buste: a marzo confronta la CU con la somma delle 12 buste dell’anno; imponibili e ritenute devono coincidere.',
      '2) Estratto conto contributivo sul sito INPS (accesso con SPID): i contributi trattenuti in busta devono risultare versati. Se sono trattenuti ma non versati, è un problema serio da segnalare subito.',
      '3) Saldo ferie e permessi a dicembre: un residuo che cresce ogni anno significa riposo pagato a cui stai rinunciando; per legge almeno 2 settimane di ferie vanno godute nell’anno.',
      '4) Se aderisci a un fondo pensione: nell’estratto conto annuale devono comparire i versamenti tuoi, quelli del datore e il TFR.',
    ],
    semplice: 'Una volta all’anno: 1) controlla che la Certificazione Unica (il riepilogo che ti dà il datore a marzo) corrisponda alle buste; 2) entra sul sito INPS con SPID e verifica che i contributi siano stati versati davvero; 3) guarda quante ferie non hai usato; 4) se hai un fondo pensione, controlla che i soldi arrivino. Se qualcosa non torna, chiedi prima all’azienda, poi a un sindacato o CAF (il controllo è gratuito).',
    fonti: ['ade', 'inps', 'covip'],
  },
  {
    id: 'sanita-enti', titolo: 'Fondo sanitario ed ente bilaterale: li paghi, quindi usali',
    testo: [ 'Tra le trattenute piccole (1–3 €) ci sono spesso il fondo sanitario di settore (FAST, EST, MètaSalute…) e l’ente bilaterale. Non sono tasse: sono iscrizioni a enti che erogano prestazioni reali — rimborsi di visite mediche ed esami, sussidi per libri scolastici, integrazioni al reddito. Cosa cambia: se ti registri sul sito del fondo e presenti le richieste, recuperi soldi; se non lo fai, paghi la quota senza ricevere nulla in cambio.' ],
    semplice: 'In busta paghi 2-3 € al mese per una specie di assicurazione sanitaria di settore (nel turismo si chiama Fondo FAST) e per un ente che dà piccoli aiuti economici. Non sono tasse: sono servizi già pagati. Registrati sul sito del fondo e chiedi i rimborsi quando fai visite mediche o esami: altrimenti sono soldi buttati.',
    fonti: ['fast', 'est'],
  },
  {
    id: 'superminimo-assorbibile', titolo: 'Superminimo assorbibile: cosa comporta',
    testo: [ 'Il superminimo è una quota di paga sopra il minimo del contratto, pattuita con l’azienda. Se è “assorbibile” (in molti cedolini: “SUP.ASS.”), quando il CCNL viene rinnovato l’aumento contrattuale viene compensato riducendo il superminimo: il tuo stipendio totale può restare uguale mentre chi è al minimo aumenta. È una clausola legittima, salvo patto contrario. Cosa puoi fare: verificare nel contratto o chiedere per iscritto se il tuo superminimo è assorbibile; in fase di assunzione o rinegoziazione puoi chiedere che sia dichiarato “non assorbibile”. Cosa cambia: non assorbibile = gli aumenti del CCNL si sommano alla tua paga; assorbibile = gli aumenti vengono riassorbiti finché il superminimo non si esaurisce.' ],
    semplice: 'Se la tua paga ha una parte chiamata “superminimo assorbibile”, quando il contratto nazionale dà un aumento, quell’aumento può essere “mangiato” dal superminimo: lo stipendio resta uguale. È legale, ma puoi chiedere all’azienda (per iscritto) di renderlo “non assorbibile”: in quel caso gli aumenti futuri si aggiungono davvero alla tua paga.',
    fonti: ['wikilabour', 'patronato'],
  },
  {
    id: 'riposi-limiti', titolo: 'Quanti giorni di fila si può lavorare (e quanto riposo spetta)',
    testo: [ 'La legge fissa tre limiti, che il CCNL può solo migliorare: 11 ore di riposo tra la fine di un turno e l’inizio del successivo; almeno 24 ore consecutive di riposo ogni 7 giorni (quindi, di regola, massimo 6 giorni di lavoro di fila — in alcuni settori come il turismo il riposo può essere spostato entro 14 giorni); massimo 48 ore medie a settimana, straordinari compresi; pausa di almeno 10 minuti se il turno supera le 6 ore. Cosa cambia se non vengono rispettati: hai diritto a recuperare il riposo e le violazioni sono sanzionabili; conserva i turni (foto o copie) e segnala prima all’azienda, poi se serve al sindacato o all’Ispettorato.' ],
    semplice: 'Regole base: tra un turno e l’altro devono passare almeno 11 ore; ogni settimana ti spetta almeno un giorno intero di riposo (quindi di norma non più di 6 giorni di lavoro di fila; nel turismo il giorno libero a volte slitta, ma entro 2 settimane deve arrivare); se lavori più di 6 ore di fila hai diritto a una pausa. Se questi limiti non vengono rispettati, tieni traccia dei turni e chiedi spiegazioni: ne hai diritto.',
    fonti: ['normattiva', 'inl'],
  },
  {
    id: 'valore-ora', titolo: 'Quanto vale un’ora (e un giorno) del tuo lavoro',
    testo: [
      'La paga oraria si calcola così: somma degli elementi fissi mensili ÷ divisore del CCNL. ESEMPIO: 2.000 € al mese con divisore 172 (Turismo) = 11,63 € l’ora. Da qui derivano quasi tutte le voci della busta: un’ora di straordinario al 15% vale 13,37 €, un’ora festiva al 20% vale 13,95 €.',
      'Il valore di una giornata si ottiene di solito dividendo la paga mensile per 26 (il “divisore giornaliero”): con 2.000 € al mese, una giornata vale circa 77 €. È anche il valore di un giorno di ferie: sapere quanto vale aiuta a leggere le voci “ferie godute” e a capire quanto riposo pagato stai accumulando senza usarlo.',
    ],
    semplice: 'Per sapere quanto vale un’ora del tuo lavoro: prendi la paga mensile e dividila per il numero fissato dal tuo contratto (per esempio 172 nel turismo). Con 2.000 € al mese fa 11,63 € l’ora, e una giornata vale circa 77 €. Così puoi controllare da solo le voci della busta: ore × paga oraria = importo.',
    fonti: ['cnel'],
  },
  {
    id: 'tredicesima-tasse', titolo: 'Perché tredicesima e quattordicesima sembrano tassate di più',
    testo: [
      'Su tredicesima e quattordicesima l’IRPEF si applica per intero, ma NON si applicano le detrazioni mensili da lavoro dipendente (per legge spettano solo sulle mensilità ordinarie). Risultato: a parità di lordo, il netto della mensilità extra è più basso di uno stipendio normale. Non è un errore del datore: è il funzionamento previsto.',
      'ESEMPIO: uno stipendio ordinario lordo di 2.000 € può dare circa 1.550-1.650 € netti (grazie alle detrazioni), mentre una tredicesima dello stesso importo può fermarsi attorno a 1.400-1.450 €. Se ricevi i ratei mese per mese (come in molte aziende del turismo), questo effetto è già “spalmato” dentro ogni busta.',
    ],
    semplice: 'La tredicesima è tassata come lo stipendio, ma senza gli “sconti” (detrazioni) che ogni mese abbassano le tasse. Per questo, a parità di importo, arriva un po’ meno netto del solito. È normale, non è un errore.',
    fonti: ['ade'],
  },
  {
    id: 'costo-azienda', titolo: 'Quanto costa il tuo lavoro all’azienda (spoiler: più del tuo lordo)',
    testo: [
      'Il tuo lordo non è ciò che l’azienda spende. Sopra il lordo, il datore paga: i contributi INPS a suo carico (circa il 28-30% del lordo), il premio INAIL, la quota TFR che accantona (circa il 7,4%), e i ratei di 13ª/14ª e ferie se ragioni sul mese. In pratica il costo azienda è circa 1,4-1,6 volte il lordo mensile.',
      'ESEMPIO: lordo 2.000 € al mese × 14 mensilità = 28.000 € l’anno; il costo totale per l’azienda si aggira sui 40-44.000 €. A cosa serve saperlo: a leggere le trattative con realismo (un aumento di 100 € lordi costa all’azienda ~150 €) e a capire il tuo netto in proporzione: di quei 40mila, a te ne arrivano ~21-22mila. La differenza sono contributi (che diventano pensione e tutele) e imposte.',
    ],
    semplice: 'L’azienda spende molto più del tuo stipendio lordo: sopra ci paga i suoi contributi INPS, l’assicurazione INAIL e mette da parte il TFR. Se il tuo lordo è 2.000 €, per l’azienda il costo reale è circa 3.000 € al mese. Serve saperlo per capire le trattative: quando chiedi 100 € di aumento, all’azienda ne costano circa 150.',
    fonti: ['inps', 'wikilabour'],
  },
  {
    id: 'minimi-rinnovi', titolo: 'Rinnovi del CCNL: gli aumenti arrivano a tranche',
    testo: [ 'Quando un contratto nazionale viene rinnovato, gli aumenti sono quasi sempre scaglionati in più tranche su 2-4 anni, a volte con una “una tantum” per il periodo non coperto. L’errore più frequente in busta paga è la tranche che non viene applicata nel mese giusto. Cosa puoi fare: segnati le date delle tranche (sono sui siti dei sindacati firmatari) e a ogni scadenza controlla che la paga base sia aumentata dell’importo previsto per il tuo livello.' ],
    semplice: 'Quando il contratto nazionale si rinnova, l’aumento non arriva tutto insieme: arriva a pezzi, in date precise. Capita spesso che un pezzo venga dimenticato. Cerca sul sito del sindacato le date degli aumenti del tuo contratto e, quando arriva la data, controlla che la paga base in busta sia salita.',
    fonti: ['filcams', 'fisascat', 'uiltucs', 'cnel'],
  },
  {
    id: 'dove-aiuto', titolo: 'Se qualcosa non torna: a chi rivolgersi, in ordine',
    testo: [
      '1) Ufficio paghe o consulente del lavoro dell’azienda: la maggior parte delle differenze sono errori materiali, corretti nel cedolino successivo.',
      '2) Sindacato di categoria o patronato/CAF: controllano le buste gratuitamente e ti dicono se c’è una base per reclamare.',
      '3) Vertenza sindacale o legale: per le differenze retributive il termine di prescrizione è 5 anni; servono le buste e il contratto, quindi conserva tutto.',
      '4) Ispettorato Nazionale del Lavoro: per irregolarità gravi (contributi trattenuti ma non versati, pagamenti fuori busta) accetta segnalazioni anche riservate.',
    ],
    semplice: 'Se un conto non torna: prima chiedi a chi fa le buste paga in azienda (spesso è un errore e lo correggono). Se la risposta non ti convince, porta le buste a un sindacato o a un CAF: il controllo non costa nulla. Per i casi gravi (per esempio contributi mai versati) esiste l’Ispettorato del Lavoro, a cui puoi segnalare anche senza far sapere il tuo nome. Hai 5 anni di tempo per reclamare soldi non pagati: conserva sempre tutte le buste.',
    fonti: ['patronato', 'inl'],
  },
];

/* ---------- Glossario in parole semplici ----------
   Ogni termine ha una spiegazione capibile da chi è al primo impiego. */
const GLOSSARIO = {
  competenza: { nome: 'Competenza', testo: 'Soldi che ti vengono riconosciuti nel mese: la paga delle ore lavorate, le ferie pagate, i rimborsi, le mensilità extra. Nella tabella stanno nella colonna “Competenze” e fanno salire il totale.' },
  trattenuta: { nome: 'Trattenuta', testo: 'Soldi che vengono tolti dalla busta prima di pagarti: tasse (IRPEF), contributi per la pensione (INPS) e piccole quote (fondo sanitario, ente bilaterale). Competenze meno trattenute = quello che ricevi.' },
  dato: { nome: 'Dato informativo', testo: 'Numero mostrato in busta solo per farti capire i calcoli (per esempio un imponibile): non aggiunge né toglie soldi direttamente.' },
  lordo: { nome: 'Lordo', testo: 'La paga prima di togliere tasse e contributi. È il numero di cui si parla nei contratti e negli annunci di lavoro.' },
  netto: { nome: 'Netto', testo: 'Quello che ti arriva davvero in banca a fine mese, dopo aver tolto tasse e contributi dal lordo.' },
  imponibile: { nome: 'Imponibile', testo: 'La parte di paga su cui si calcola una tassa o un contributo. Ce ne sono diversi: quello INPS (per i contributi) e quello IRPEF (per le tasse), leggermente differenti tra loro.' },
  contributi: { nome: 'Contributi (INPS)', testo: 'Soldi versati all’INPS per costruire la tua pensione e per le tutele: malattia, maternità, disoccupazione. In busta ne paghi tu una parte (circa il {{ivs}} dell’imponibile); un’altra parte, più grande, la paga l’azienda e non la vedi in busta.' },
  irpef: { nome: 'IRPEF', testo: 'La tassa sul reddito delle persone. Si paga “a scaglioni”: le prime fasce di reddito pagano una percentuale più bassa, le fasce sopra pagano di più. Il datore la trattiene ogni mese e la versa allo Stato per te.' },
  detrazione: { nome: 'Detrazione', testo: 'Uno sconto sulle tasse. Chi lavora come dipendente ha diritto a una detrazione che riduce l’IRPEF da pagare; più il reddito è basso, più lo sconto è grande.' },
  tfr: { nome: 'TFR (liquidazione)', testo: 'Una parte di stipendio che viene messa da parte ogni mese (circa una mensilità all’anno) e che ricevi quando il rapporto di lavoro finisce — oppure che puoi destinare a un fondo pensione. Cresce nel tempo con una rivalutazione.' },
  rateo: { nome: 'Rateo', testo: 'Il “pezzetto” mensile di una somma che matura in un anno. Esempio: la tredicesima è una mensilità intera che matura in 12 mesi; ogni mese ne maturi 1/12. Alcune aziende pagano i ratei ogni mese invece che tutti insieme.' },
  mensilita: { nome: '13ª e 14ª mensilità', testo: 'Mensilità extra rispetto alle 12 normali. La tredicesima (dicembre) c’è quasi ovunque; la quattordicesima (estate) solo in alcuni contratti, come turismo e commercio.' },
  ferie: { nome: 'Ferie', testo: 'Giorni di riposo pagati come se lavorassi. Il minimo per legge è 4 settimane all’anno; molti contratti ne danno di più (26 giorni nel turismo). Non possono essere sostituite da soldi, se non quando il rapporto finisce.' },
  rol: { nome: 'ROL / Permessi', testo: 'Ore di permesso pagate, da usare per assentarti anche solo qualche ora (visite, commissioni). Quante ne maturi all’anno dipende dal contratto e dall’anzianità.' },
  exfestivita: { nome: 'Ex festività', testo: 'Ore di permesso che compensano alcune feste religiose e civili abolite negli anni ’70: le “recuperi” come ore libere pagate.' },
  ccnl: { nome: 'CCNL', testo: 'Il Contratto Collettivo Nazionale di Lavoro del tuo settore: stabilisce paga minima, ferie, permessi, orari, malattia e molto altro. Sul cedolino è indicato quale si applica a te, spesso con un codice (es. CNEL H052).' },
  livello: { nome: 'Livello', testo: 'L’inquadramento che il contratto ti assegna in base alle mansioni: determina la paga minima. Controlla che il livello corrisponda al lavoro che fai davvero.' },
  divisore: { nome: 'Divisore orario', testo: 'Il numero fissato dal contratto per trasformare la paga mensile in paga oraria. Esempio: paga 2.000 € e divisore 172 → 11,63 € l’ora.' },
  progressivi: { nome: 'Progressivi', testo: 'I totali accumulati da gennaio a oggi: quanto hai guadagnato, quante tasse hai già pagato. Servono per i calcoli di fine anno.' },
  conguaglio: { nome: 'Conguaglio', testo: 'Il ricalcolo di dicembre (o di fine rapporto): si confrontano le tasse pagate mese per mese con quelle dovute sull’intero anno. Può risultare qualcosa da restituire o da ricevere.' },
  addizionali: { nome: 'Addizionali', testo: 'Piccole tasse extra che vanno alla tua regione e al tuo comune. Si pagano a rate l’anno successivo a quello a cui si riferiscono.' },
  superminimo: { nome: 'Superminimo', testo: 'Una parte di paga sopra il minimo del contratto, concordata con l’azienda. Se è “assorbibile”, i futuri aumenti del contratto possono essere compensati riducendola.' },
  scatti: { nome: 'Scatti di anzianità', testo: 'Piccoli aumenti automatici che scattano dopo un certo numero di anni nella stessa azienda (ogni 2 o 3 anni a seconda del contratto, fino a un massimo).' },
  arrotondamento: { nome: 'Arrotondamento', testo: 'Centesimi spostati da un mese all’altro per rendere il netto una cifra tonda. Si compensano da soli: non ci guadagni né ci perdi.' },
  fondopensione: { nome: 'Fondo pensione', testo: 'Un salvadanaio collettivo di settore dove puoi mettere il TFR e piccoli contributi per avere una pensione integrativa. Se aderisci, anche il datore è obbligato a versare una quota.' },
  fondosanitario: { nome: 'Fondo sanitario', testo: 'Una copertura sanitaria di settore pagata (in gran parte dall’azienda) tramite la busta: rimborsa visite, esami e cure secondo un elenco. Va attivata registrandosi sul sito del fondo.' },
  entebilaterale: { nome: 'Ente bilaterale', testo: 'Un ente gestito insieme da aziende e sindacati del settore, finanziato con piccole quote in busta: offre sussidi, corsi e integrazioni. Anche questo va usato: informati su cosa offre quello del tuo territorio.' },
  base: { nome: 'Importo base', testo: 'Il valore unitario usato per calcolare una voce: per le ore è la paga oraria, per le percentuali è l’importo su cui si applica la percentuale.' },
  riferimento: { nome: 'Riferimento', testo: 'La quantità della voce: quante ore, quanti giorni o quale percentuale. Importo base × riferimento = valore della voce.' },
  elementi: { nome: 'Elementi fissi della retribuzione', testo: 'I “mattoni” fissi della tua paga mensile: paga base (il minimo del contratto), eventuale superminimo, scatti di anzianità, indennità. La loro somma, divisa per il divisore, dà la tua paga oraria.' },
  pagabase: { nome: 'Paga base', testo: 'Il minimo di paga fissato dal contratto nazionale per il tuo livello. Sotto questo valore non è legale scendere.' },
  contingenza: { nome: 'Contingenza', testo: 'Una vecchia indennità che adeguava la paga al costo della vita, congelata nel 1992. In molti contratti oggi è già compresa nella paga base.' },
  retribuzioneUtileTfr: { nome: 'Retribuzione utile TFR', testo: 'La parte di paga del mese che conta per calcolare il TFR: la quota messa da parte è questa cifra divisa per 13,5 (meno un piccolo contributo).' },
  rivalutazioneTfr: { nome: 'Rivalutazione TFR', testo: 'L’“interesse” che il TFR lasciato in azienda guadagna ogni anno: 1,5% fisso più il 75% dell’inflazione.' },
  residuoAp: { nome: 'Residuo anno precedente', testo: 'Ferie o permessi avanzati dall’anno scorso e non ancora usati: si sommano a quelli che maturi quest’anno.' },
  maturato: { nome: 'Maturato', testo: 'Quanto hai accumulato finora quest’anno (di ferie, permessi o TFR): cresce ogni mese lavorato.' },
  goduto: { nome: 'Goduto', testo: 'Quanto hai già usato: i giorni di ferie o le ore di permesso che hai preso.' },
  saldo: { nome: 'Saldo', testo: 'Quanto ti resta da usare: residuo dell’anno scorso + maturato − goduto.' },
  cu: { nome: 'Certificazione Unica (CU)', testo: 'Il documento che il datore ti consegna ogni anno (entro marzo) con il riepilogo di quanto hai guadagnato e quante tasse hai pagato l’anno prima. Serve per la dichiarazione dei redditi.' },
  qualifica: { nome: 'Qualifica', testo: 'La categoria legale del tuo rapporto: operaio, impiegato, quadro o dirigente. Sul cedolino spesso è abbreviata (IMP = impiegato, OPE = operaio).' },
};

/* Guide e glossario non appartengono a una busta precisa: usano l'ultimo anno in archivio. */
for (const legge of LEGGE) legge.testo = testoAnno(legge.testo);
for (const consiglio of CONSIGLI) {
  consiglio.testo = consiglio.testo.map(paragrafo => testoAnno(paragrafo));
  consiglio.semplice = testoAnno(consiglio.semplice);
}
for (const voce of Object.values(GLOSSARIO)) voce.testo = testoAnno(voce.testo);
