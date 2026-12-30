/* ============================================================
   BustaChiara — Motore dei controlli
   Ogni controllo produce: { livello: ok|info|warn|alert, area,
   titolo, dettaglio, formula?, fonti?: [id FONTI] }
   Filosofia: mostrare SEMPRE la formula usata e dove verificare.
   ============================================================ */

/* Il mese salvato con la busta può essere nell'altra lingua: si riscrive ogni volta. */
const nomePeriodo = p => typeof periodoLabel === 'function' ? periodoLabel(p) : p.label;

function eseguiControlli(rec, ccnl, storico = []) {
  const F = [];
  const anno = rec.periodo ? rec.periodo.anno : new Date().getFullYear();
  const mese = rec.periodo ? rec.periodo.mese : null;
  const regole = annoRegole(anno);
  const fisco = FISCO[regole];
  const d = rec.derivati || {};
  const t = rec.totali || {};
  const add = (livello, area, titolo, dettaglio, formula, fonti) => F.push({ livello, area, titolo, dettaglio, formula, fonti });
  const near = (a, b, tol) => a != null && b != null && Math.abs(a - b) <= tol;

  if (!FISCO[anno]) add('info', T('Fisco', 'Tax'), T(`Regole fiscali ${anno} non in archivio`, `Tax rules for ${anno} not in the app`), T(`Uso le regole ${regole}. Le aliquote cambiano con la legge di bilancio di ogni anno: verifica sul sito dell’Agenzia delle Entrate.`, `I am using the ${regole} rules. Rates change with each year’s budget law: check on the Agenzia delle Entrate website.`), null, ['ade']);

  /* --- 1. Quadratura del netto --- */
  if (t.competenze != null && t.trattenute != null && t.netto != null) {
    const arr = t.arrotondamento || 0;
    const quadratura = Parser.quadraturaTotali(t);
    if (quadratura.ok && quadratura.modalita === 'netto-arrotondato') {
      add('ok', T('Quadratura', 'Totals'), T('Netto coerente con l’arrotondamento', 'Net pay consistent with rounding'),
        T(`Competenze ${fmtEur(t.competenze)} − trattenute ${fmtEur(t.trattenute)} = ${fmtEur(quadratura.base)} €. Il netto è ${fmtEur(t.netto)} €: lo scarto di ${fmtEur(quadratura.scarto)} € è compatibile con un netto arrotondato all’euro. Il valore “Arrotondamento” di alcuni gestionali è un saldo riportato, non sempre il movimento con segno del mese.`, `Earnings ${fmtEur(t.competenze)} − deductions ${fmtEur(t.trattenute)} = ${fmtEur(quadratura.base)} €. The net pay is ${fmtEur(t.netto)} €: the difference of ${fmtEur(quadratura.scarto)} € is compatible with a net pay rounded to the euro. In some payroll programs “Arrotondamento” (rounding) is a balance carried over, not always the month’s movement with its sign.`),
        T('netto ≈ totale competenze − totale trattenute', 'net pay ≈ total earnings − total deductions'));
    } else if (quadratura.ok) {
      add('ok', T('Quadratura', 'Totals'), T('Il netto quadra', 'The net pay adds up'), T(`Competenze ${fmtEur(t.competenze)} − trattenute ${fmtEur(t.trattenute)} + arrotondamento ${fmtEur(arr)} = ${fmtEur(t.netto)} €.`, `Earnings ${fmtEur(t.competenze)} − deductions ${fmtEur(t.trattenute)} + rounding ${fmtEur(arr)} = ${fmtEur(t.netto)} €.`));
    } else {
      add('alert', T('Quadratura', 'Totals'), T('Il netto NON quadra', 'The net pay does NOT add up'),
        T(`Il risultato più vicino è ${fmtEur(quadratura.atteso)} €, ma il netto indicato è ${fmtEur(t.netto)} € (scarto ${fmtEur(quadratura.scarto)} €). Se i dati estratti sono corretti, chiedi spiegazioni all’ufficio paghe.`, `The closest result is ${fmtEur(quadratura.atteso)} €, but the net pay shown is ${fmtEur(t.netto)} € (difference ${fmtEur(quadratura.scarto)} €). If the data was read correctly, ask the payroll office for an explanation.`),
        T('netto = totale competenze − totale trattenute ± arrotondamento', 'net pay = total earnings − total deductions ± rounding'));
    }
  } else add('warn', T('Quadratura', 'Totals'), T('Totali incompleti', 'Incomplete totals'), T('Non ho netto, competenze e trattenute insieme: completa i campi nella schermata di verifica per attivare il controllo di quadratura.', 'I don’t have net pay, earnings and deductions all together: fill in the fields on the checking screen to turn on this check.'));

  /* --- 2. Somma delle voci vs totali --- */
  const sumComp = rec.voci.reduce((s, v) => s + (v.competenza || 0), 0);
  const sumTratt = rec.voci.reduce((s, v) => s + (v.trattenuta || 0), 0);
  if (t.competenze != null && sumComp > 0) {
    if (near(sumComp, t.competenze, 0.6)) add('ok', T('Quadratura', 'Totals'), T('Le voci a credito sommano al totale', 'The earnings items add up to the total'), T(`Somma competenze delle voci = ${fmtEur(sumComp)} €.`, `Sum of the earnings items = ${fmtEur(sumComp)} €.`));
    else add('info', T('Quadratura', 'Totals'), T('Somma voci ≠ totale competenze', 'Sum of the items ≠ total earnings'), T(`La somma delle competenze estratte (${fmtEur(sumComp)} €) differisce dal totale (${fmtEur(t.competenze)} €). Può darsi che una voce non sia stata estratta o che alcune voci siano solo figurative: controlla la tabella.`, `The sum of the earnings I read (${fmtEur(sumComp)} €) differs from the total (${fmtEur(t.competenze)} €). An item may not have been read, or some items may be for information only: check the table.`));
  }
  if (t.trattenute != null && sumTratt > 0 && !near(sumTratt, t.trattenute, 0.6))
    add('info', T('Quadratura', 'Totals'), T('Somma trattenute ≠ totale', 'Sum of the deductions ≠ total'), T(`Somma trattenute estratte ${fmtEur(sumTratt)} € vs totale ${fmtEur(t.trattenute)} €: verifica che tutte le voci a debito siano state lette.`, `Sum of the deductions I read ${fmtEur(sumTratt)} € vs total ${fmtEur(t.trattenute)} €: check that all the deduction items were read.`));

  /* --- 3. Contributi IVS --- */
  if (d.ivs && d.ivs.imponibile != null && d.ivs.importo != null) {
    const perc = d.ivs.perc != null ? d.ivs.perc : fisco.ivs;
    const atteso = d.ivs.imponibile * perc / 100;
    if (near(atteso, d.ivs.importo, 0.05)) add('ok', T('Contributi', 'Contributions'), T(`Contributo IVS corretto (${fmtEur(perc)}%)`, `IVS contribution correct (${fmtEur(perc)}%)`), `${fmtEur(d.ivs.imponibile)} × ${fmtEur(perc)}% = ${fmtEur(atteso)} €.`, null, ['inps']);
    else add('alert', T('Contributi', 'Contributions'), T('Contributo IVS non torna', 'IVS contribution doesn’t add up'), T(`Atteso ${fmtEur(atteso)} € (${fmtEur(d.ivs.imponibile)} × ${fmtEur(perc)}%), trovato ${fmtEur(d.ivs.importo)} €.`, `Expected ${fmtEur(atteso)} € (${fmtEur(d.ivs.imponibile)} × ${fmtEur(perc)}%), found ${fmtEur(d.ivs.importo)} €.`), T('IVS = imponibile previdenziale × aliquota', 'IVS = social security taxable base × rate'), ['inps']);
    if (d.ivs.perc != null && ![fisco.ivs, fisco.ivs + fisco.cigs, fisco.ivsApprendisti].some(aliquota => Math.abs(aliquota - d.ivs.perc) < .006))
      add('warn', T('Contributi', 'Contributions'), T(`Aliquota IVS insolita: ${fmtEur(d.ivs.perc)}%`, `Unusual IVS rate: ${fmtEur(d.ivs.perc)}%`), testoAnno(T('Le aliquote a carico del lavoratore sono di solito {{ivs}}, {{ivsCigs}} nelle aziende soggette a CIGS e {{ivsApprendisti}} per gli apprendisti. Alcuni settori speciali ne hanno altre: vale la pena verificare.', 'The rates paid by the worker are usually {{ivs}}, {{ivsCigs}} in companies covered by CIGS and {{ivsApprendisti}} for apprentices. Some special sectors have others: it is worth checking.'), anno), null, ['inpsAliquote', 'inpsApprendisti']);
  } else add('info', T('Contributi', 'Contributions'), T('Contributo IVS non riconosciuto', 'IVS contribution not recognized'), T('Non ho trovato la voce del contributo pensionistico (IVS/INPS): se manca davvero dal cedolino è molto strano.', 'I didn’t find the pension contribution item (IVS/INPS): if it is really missing from the payslip, that is very strange.'), null, ['inps']);

  /* --- 4. FIS --- */
  if (d.fis && d.fis.perc != null) {
    const ok = fisco.fisLavoratore.some(p => Math.abs(d.fis.perc - p) < 0.02);
    add(ok ? 'ok' : 'info', T('Contributi', 'Contributions'), T(`Contributo FIS ${fmtEur(d.fis.perc, 3)}%`, `FIS contribution ${fmtEur(d.fis.perc, 3)}%`), ok
      ? T('Quota lavoratore del Fondo di Integrazione Salariale (1/3 dell’aliquota totale): valore nella norma.', 'Worker’s share of the Fondo di Integrazione Salariale (1/3 of the total rate): normal value.')
      : T(`Quota FIS diversa da quelle tipiche (${fisco.fisLavoratore.map(p => `${fmtEur(p, 3)}%`).join(', ')}): dipende dalla dimensione aziendale, verifica con l’ufficio paghe.`, `FIS share different from the typical ones (${fisco.fisLavoratore.map(p => `${fmtEur(p, 3)}%`).join(', ')}): it depends on the size of the company, check with the payroll office.`), null, ['inpsFis', 'inpsFisRidotto']);
  }

  /* --- 5. Reddito annuo presunto --- */
  let redditoPresunto = null, baseStima = '';
  if (rec.progressivi && rec.progressivi.impIrpef && mese) {
    redditoPresunto = rec.progressivi.impIrpef / mese * 12;
    baseStima = T(`progressivo IRPEF ${fmtEur(rec.progressivi.impIrpef)} € ÷ ${mese} mesi × 12`, `IRPEF year to date ${fmtEur(rec.progressivi.impIrpef)} € ÷ ${mese} months × 12`);
  } else if (d.imponibileIrpef) {
    redditoPresunto = d.imponibileIrpef * 12;
    baseStima = T(`imponibile del mese × 12`, 'taxable base of the month × 12');
  }

  /* --- 6. IRPEF lorda --- */
  if (d.imponibileIrpef != null && d.irpefLorda != null) {
    const attesa = irpefLordaAnnua(regole, d.imponibileIrpef * 12) / 12;
    if (near(attesa, d.irpefLorda, 3)) add('ok', 'IRPEF', T('IRPEF lorda coerente con gli scaglioni ', 'Gross IRPEF consistent with the brackets ') + regole, T(`${fmtEur(d.imponibileIrpef)} € × 12 → imposta annua ÷ 12 = ${fmtEur(attesa)} €. ${fisco.irpefFonte}`, `${fmtEur(d.imponibileIrpef)} € × 12 → yearly tax ÷ 12 = ${fmtEur(attesa)} €. ${fisco.irpefFonte}`), T('IRPEF mese = imposta(imponibile×12) ÷ 12', 'IRPEF of the month = tax(taxable base × 12) ÷ 12'), ['ade']);
    else add('warn', 'IRPEF', T('IRPEF lorda diversa dal ricalcolo', 'Gross IRPEF different from my calculation'), T(`Ricalcolo: ${fmtEur(attesa)} € — in busta: ${fmtEur(d.irpefLorda)} €. Differenze possono derivare da mensilità aggiuntive nel mese, conguagli o aliquote su reddito presunto diverso. Se la differenza persiste ogni mese, fai controllare il cedolino.`, `My calculation: ${fmtEur(attesa)} € — on the payslip: ${fmtEur(d.irpefLorda)} €. Differences can come from extra monthly payments, adjustments or rates based on a different expected income. If the difference is there every month, have the payslip checked.`), T('IRPEF mese = imposta(imponibile×12) ÷ 12', 'IRPEF of the month = tax(taxable base × 12) ÷ 12'), ['ade']);
  }

  /* --- 7. Detrazioni lavoro dipendente --- */
  if (d.detrazioni != null && redditoPresunto != null) {
    const attesa = detrazioneLavDip(regole, redditoPresunto) / 12;
    if (near(attesa, d.detrazioni, 15)) add('ok', 'IRPEF', T('Detrazioni lavoro dipendente in linea', 'Employee tax credits in line'), T(`Su reddito presunto ${fmtEur(redditoPresunto, 0)} € (${baseStima}): ≈ ${fmtEur(attesa)} €/mese; in busta ${fmtEur(d.detrazioni)} €. Il conguaglio di dicembre sistema gli scostamenti.`, `On an expected income of ${fmtEur(redditoPresunto, 0)} € (${baseStima}): ≈ ${fmtEur(attesa)} €/month; on the payslip ${fmtEur(d.detrazioni)} €. The December adjustment settles any differences.`), null, ['ade']);
    else add('info', 'IRPEF', T('Detrazioni diverse dalla stima', 'Tax credits different from the estimate'), T(`Stima ${fmtEur(attesa)} €/mese su reddito presunto ${fmtEur(redditoPresunto, 0)} €; in busta ${fmtEur(d.detrazioni)} €. Il datore usa un reddito presunto suo: non è un errore di per sé, ma a dicembre controlla il conguaglio.`, `Estimate ${fmtEur(attesa)} €/month on an expected income of ${fmtEur(redditoPresunto, 0)} €; on the payslip ${fmtEur(d.detrazioni)} €. Your employer uses its own expected income: it is not an error in itself, but in December check the adjustment.`), T('detrazione art. 13 TUIR rapportata a mese', 'tax credit under art. 13 TUIR, per month'), ['ade']);
  }

  /* --- 8. Taglio del cuneo (L. 207/2024) --- */
  if (fisco.bonusL207 && redditoPresunto != null) {
    const ult = ulterioreDetrazioneL207(regole, redditoPresunto) / 12;
    if (d.ulterioreDetrazione != null) {
      if (near(ult, d.ulterioreDetrazione, 8)) add('ok', 'IRPEF', T('Ulteriore detrazione (taglio cuneo) applicata', 'Additional tax credit (tax wedge cut) applied'), T(`≈ ${fmtEur(ult)} €/mese attesi per reddito ${fmtEur(redditoPresunto, 0)} €; in busta ${fmtEur(d.ulterioreDetrazione)} €.`, `≈ ${fmtEur(ult)} €/month expected for an income of ${fmtEur(redditoPresunto, 0)} €; on the payslip ${fmtEur(d.ulterioreDetrazione)} €.`), null, ['normattiva']);
      else add('info', 'IRPEF', T('Ulteriore detrazione da verificare', 'Additional tax credit to check'), T(`Attesa ≈ ${fmtEur(ult)} €/mese, in busta ${fmtEur(d.ulterioreDetrazione)} €: dipende dal reddito presunto usato dal datore.`, `Expected ≈ ${fmtEur(ult)} €/month, on the payslip ${fmtEur(d.ulterioreDetrazione)} €: it depends on the expected income your employer uses.`), null, ['normattiva']);
    } else if (redditoPresunto <= 20000) {
      const perc = bonusL207Perc(regole, redditoPresunto);
      add('info', 'IRPEF', T('Bonus cuneo (somma esente)', 'Tax wedge bonus (tax-free amount)'), T(`Con reddito ≤ 20.000 € spetta una somma esente ≈ ${fmtEur(perc)}% del reddito da lavoro: cercala come voce dedicata in busta.`, `With an income ≤ 20.000 € you are entitled to a tax-free amount ≈ ${fmtEur(perc)}% of your income from work: look for its own item on the payslip.`), null, ['normattiva']);
    }
  }

  /* --- 9. Imposta sostitutiva rinnovi (2026) --- */
  if (d.impRinnovi != null && d.impSostRinnovi != null && fisco.impSostRinnovi) {
    const attesa = d.impRinnovi * fisco.impSostRinnovi.aliq / 100;
    if (near(attesa, d.impSostRinnovi, 0.05)) add('ok', 'IRPEF', T('Detassazione rinnovi CCNL applicata (5%)', 'Reduced tax on CCNL renewal increases applied (5%)'), T(`${fmtEur(d.impRinnovi)} € di aumenti da rinnovo tassati al 5% = ${fmtEur(attesa)} € invece dell’aliquota piena: è un VANTAGGIO. ${fisco.impSostRinnovi.fonte}`, `${fmtEur(d.impRinnovi)} € of renewal increases taxed at 5% = ${fmtEur(attesa)} € instead of the full rate: this is an ADVANTAGE. ${fisco.impSostRinnovi.fonte}`), null, ['bilancio2026']);
    else add('info', 'IRPEF', T('Imposta sostitutiva rinnovi da verificare', 'Substitute tax on renewal increases to check'), T(`Attesa ${fmtEur(attesa)} € (5% di ${fmtEur(d.impRinnovi)} €), trovata ${fmtEur(d.impSostRinnovi)} €. Verifica anche il limite di reddito 2025 di ${fmtEur(fisco.impSostRinnovi.sogliaReddito, 0)} € e la data del rinnovo.`, `Expected ${fmtEur(attesa)} € (5% of ${fmtEur(d.impRinnovi)} €), found ${fmtEur(d.impSostRinnovi)} €. Also check the 2025 income limit of ${fmtEur(fisco.impSostRinnovi.sogliaReddito, 0)} € and the date of the renewal.`), null, ['bilancio2026']);
  }

  /* --- 10. TFR quota del mese --- */
  if (rec.tfr && rec.tfr.retribUtile != null && rec.tfr.quotaMese != null) {
    const impPrev = d.ivs && d.ivs.imponibile != null ? d.ivs.imponibile : rec.tfr.retribUtile;
    const attesa = rec.tfr.retribUtile / fisco.tfrCoeff - impPrev * fisco.tfrRivalsa / 100;
    if (near(attesa, rec.tfr.quotaMese, 0.6)) add('ok', 'TFR', T('Quota TFR del mese corretta', 'TFR share for the month correct'), T(`${fmtEur(rec.tfr.retribUtile)} ÷ 13,5 − 0,50% di ${fmtEur(impPrev)} = ${fmtEur(attesa)} €.`, `${fmtEur(rec.tfr.retribUtile)} ÷ 13,5 − 0,50% of ${fmtEur(impPrev)} = ${fmtEur(attesa)} €.`), T('quota = retribuzione utile ÷ 13,5 − 0,50% imponibile previdenziale (art. 2120 c.c.)', 'share = pay counted for TFR ÷ 13,5 − 0,50% of the social security taxable base (art. 2120 of the Civil Code)'), ['normattiva']);
    else add('warn', 'TFR', T('Quota TFR diversa dal ricalcolo', 'TFR share different from my calculation'), T(`Attesa ${fmtEur(attesa)} €, in busta ${fmtEur(rec.tfr.quotaMese)} €. Verifica quali voci entrano nella “retribuzione utile TFR” del tuo CCNL.`, `Expected ${fmtEur(attesa)} €, on the payslip ${fmtEur(rec.tfr.quotaMese)} €. Check which items your CCNL includes in the “pay counted for TFR”.`), T('quota = retribuzione utile ÷ 13,5 − 0,50% imponibile previdenziale', 'share = pay counted for TFR ÷ 13,5 − 0,50% of the social security taxable base'), ['normattiva']);
  }
  if (rec.tfr && rec.tfr.quotaAnno != null && (rec.tfr.aFondi == null || rec.tfr.aFondi === 0)) {
    add('info', 'TFR', T('Il tuo TFR resta in azienda', 'Your TFR stays in the company'), T(`Quota accantonata quest’anno: ${fmtEur(rec.tfr.quotaAnno)} €${rec.tfr.fondo3112 != null ? `, fondo al 31/12: ${fmtEur(rec.tfr.fondo3112)} €` : ''}. Non è né giusto né sbagliato: leggi “TFR in azienda o fondo pensione?” nei Consigli per decidere con i numeri.`, `Share set aside this year: ${fmtEur(rec.tfr.quotaAnno)} €${rec.tfr.fondo3112 != null ? `, fund at 31/12: ${fmtEur(rec.tfr.fondo3112)} €` : ''}. It is neither right nor wrong: read “TFR: leave it in the company or send it to a pension fund?” in the Tips to decide with the numbers.`), null, ['covip']);
  }

  /* --- 11. Paga oraria vs divisore CCNL --- */
  if (ccnl && ccnl.divisoreOrario && rec.elementi && rec.elementi.totale && d.retribuzione && d.retribuzione.oraria) {
    const attesa = rec.elementi.totale / ccnl.divisoreOrario;
    if (near(attesa, d.retribuzione.oraria, 0.02)) add('ok', T('Retribuzione', 'Pay'), T(`Paga oraria coerente (divisore ${ccnl.divisoreOrario})`, `Hourly pay consistent (divisor ${ccnl.divisoreOrario})`), T(`${fmtEur(rec.elementi.totale)} € ÷ ${ccnl.divisoreOrario} = ${fmtEur(attesa, 5)} €/ora.`, `${fmtEur(rec.elementi.totale)} € ÷ ${ccnl.divisoreOrario} = ${fmtEur(attesa, 5)} €/hour.`));
    else add('info', T('Retribuzione', 'Pay'), T('Paga oraria da verificare', 'Hourly pay to check'), T(`Con divisore ${ccnl.divisoreOrario} (${ccnl.nome}) mi aspetto ${fmtEur(attesa, 5)} €/ora, in busta ${fmtEur(d.retribuzione.oraria, 5)}. Divisore diverso o elementi retributivi non tutti estratti.`, `With divisor ${ccnl.divisoreOrario} (${ccnl.nome}) I expect ${fmtEur(attesa, 5)} €/hour, the payslip says ${fmtEur(d.retribuzione.oraria, 5)}. The divisor is different or not all the pay items were read.`));
  }

  /* --- 12. Maggiorazioni festivo / domenicale --- */
  if (d.festivo && d.retribuzione && d.retribuzione.oraria > 0 && d.festivo.oraria > 0) {
    const magg = (d.festivo.oraria / d.retribuzione.oraria - 1) * 100;
    const declared = String(d.festivo.descrizione || '').match(/\((\d{2,3}(?:[,.]\d+)?)%\)/);
    const declaredRate = declared ? Number(declared[1].replace(',', '.')) : null;
    const declaredIncrease = declaredRate != null && declaredRate > 100 ? declaredRate - 100 : declaredRate;
    if (magg >= 1) {
      add('ok', T('Retribuzione', 'Pay'), T(`Lavoro festivo: maggiorazione ${fmtEur(magg, 0)}%`, `Holiday work: ${fmtEur(magg, 0)}% extra`),
        T(`Confronto tra tariffe omogenee: ${fmtEur(d.festivo.oraria, 5)} €/ora festiva ÷ ${fmtEur(d.retribuzione.oraria, 5)} €/ora ordinaria − 1 = ${fmtEur(magg, 1)}%.`, `Comparison between rates of the same kind: ${fmtEur(d.festivo.oraria, 5)} €/hour on holidays ÷ ${fmtEur(d.retribuzione.oraria, 5)} €/hour on regular days − 1 = ${fmtEur(magg, 1)}%.`)
        + (declaredRate != null ? T(` La dicitura “${fmtEur(declaredRate, 0)}%” indica una tariffa al ${fmtEur(declaredRate, 0)}% dell’ordinaria, cioè +${fmtEur(declaredIncrease, 0)}%.`, ` The wording “${fmtEur(declaredRate, 0)}%” means a rate of ${fmtEur(declaredRate, 0)}% of the regular one, that is +${fmtEur(declaredIncrease, 0)}%.`) : ''),
        T('maggiorazione = tariffa festiva ÷ tariffa ordinaria − 1', 'extra = holiday rate ÷ regular rate − 1'), ['cnel']);
    } else {
      add('warn', T('Retribuzione', 'Pay'), T('Lavoro festivo: tariffa senza maggiorazione apparente', 'Holiday work: a rate with no visible extra'),
        T(`Ho confrontato due tariffe orarie: festiva ${fmtEur(d.festivo.oraria, 5)} € e ordinaria ${fmtEur(d.retribuzione.oraria, 5)} €. La differenza è ${fmtEur(magg, 1)}%. Verifica se la maggiorazione è esposta in un’altra voce o compensata con riposo.`, `I compared two hourly rates: holiday ${fmtEur(d.festivo.oraria, 5)} € and regular ${fmtEur(d.retribuzione.oraria, 5)} €. The difference is ${fmtEur(magg, 1)}%. Check whether the extra is shown in another item or made up for with rest.`),
        T('maggiorazione = tariffa festiva ÷ tariffa ordinaria − 1', 'extra = holiday rate ÷ regular rate − 1'), ['cnel']);
    }
  } else if (d.festivo && d.festivo.descrizione) {
    const declared = String(d.festivo.descrizione).match(/\((\d{2,3}(?:[,.]\d+)?)%\)/);
    if (declared) {
      const rate = Number(declared[1].replace(',', '.'));
      const increase = rate > 100 ? rate - 100 : rate;
      add('info', T('Retribuzione', 'Pay'), T(`Maggiorazione festiva dichiarata: +${fmtEur(increase, 0)}%`, `Holiday extra stated: +${fmtEur(increase, 0)}%`),
        T(`La voce riporta “${fmtEur(rate, 0)}%”, ma manca una tariffa ordinaria oraria confrontabile: non segnalo un’anomalia automatica.`, `The item says “${fmtEur(rate, 0)}%”, but there is no comparable regular hourly rate: I am not reporting an automatic warning.`),
        null, ['cnel']);
    }
  }
  if (d.domenicale && d.retribuzione && d.retribuzione.oraria && d.domenicale.oraria) {
    const magg = (d.domenicale.oraria / d.retribuzione.oraria - 1) * 100;
    if (magg < 1) add('info', T('Retribuzione', 'Pay'), T('Domeniche pagate senza maggiorazione', 'Sundays paid without extra'), T(`Nel turismo/commercio la domenica può essere ordinaria con riposo compensativo, quindi PUÒ essere corretto. Ma alcuni CCNL/contratti integrativi prevedono una maggiorazione: cerca “lavoro domenicale” nel testo del tuo CCNL e negli accordi aziendali.`, 'In tourism/retail Sunday can be a regular day with time off to compensate, so it MAY be correct. But some CCNLs or company agreements provide extra pay: look for “lavoro domenicale” (Sunday work) in the text of your CCNL and in the company agreements.'), null, ['cnel']);
    else add('ok', T('Retribuzione', 'Pay'), T(`Lavoro domenicale maggiorato del ${fmtEur(magg, 0)}%`, `Sunday work paid ${fmtEur(magg, 0)}% more`), T('Confronta con la percentuale prevista dal CCNL.', 'Compare it with the percentage set by the CCNL.'));
  }

  /* --- 13. Ferie e permessi --- */
  if (ccnl && rec.ratei && rec.ratei.ferie && rec.ratei.ferie.maturato != null && mese) {
    const rate = rec.ratei.ferie.maturato / mese * 12;
    const attesiGiorni = ccnl.ferie ? ccnl.ferie.giorni : 20;
    const inOre = /^(?:ORE|ORA|H)$/i.test(rec.ratei.ferie.unita || '');
    if (inOre) {
      const giorniLavorati = rec.orario && rec.orario.giorniLavorati;
      const oreLavorate = rec.orario && rec.orario.oreOrdinarie;
      const oreGiornaliere = giorniLavorati > 0 && oreLavorate > 0 ? oreLavorate / giorniLavorati : null;
      const atteseOre = oreGiornaliere ? attesiGiorni * oreGiornaliere : null;
      if (atteseOre != null && Math.abs(rate - atteseOre) <= Math.max(4, atteseOre * 0.05)) {
        add('ok', T('Ferie', 'Vacation'), T(`Maturazione ferie in linea (~${fmtEur(rate, 1)} ore/anno)`, `Vacation accrual in line (~${fmtEur(rate, 1)} hours/year)`),
          T(`${attesiGiorni} giorni contrattuali × circa ${fmtEur(oreGiornaliere, 2)} ore medie al giorno = ${fmtEur(atteseOre, 1)} ore/anno.`, `${attesiGiorni} contract days × about ${fmtEur(oreGiornaliere, 2)} average hours a day = ${fmtEur(atteseOre, 1)} hours/year.`),
          null, ['cnel', 'normattiva']);
      } else {
        add('info', T('Ferie', 'Vacation'), T(`Ferie esposte in ore: ~${fmtEur(rate, 1)} ore/anno`, `Vacation shown in hours: ~${fmtEur(rate, 1)} hours/year`),
          atteseOre != null
            ? T(`Riferimento stimato: ${fmtEur(atteseOre, 1)} ore (${attesiGiorni} giorni contrattuali × ${fmtEur(oreGiornaliere, 2)} ore medie). Il part-time e la distribuzione dell’orario possono cambiare la conversione.`, `Estimated reference: ${fmtEur(atteseOre, 1)} hours (${attesiGiorni} contract days × ${fmtEur(oreGiornaliere, 2)} average hours). Part-time work and the way hours are spread can change the conversion.`)
            : T(`Il cedolino espone le ferie in ore, mentre il CCNL le esprime in ${attesiGiorni} giorni: senza l’orario medio giornaliero non trasformo le unità e non segnalo un’anomalia.`, `The payslip shows vacation in hours, while the CCNL states it as ${attesiGiorni} days: without the average daily hours I don’t convert the units and I don’t report a problem.`),
          null, ['cnel', 'normattiva']);
      }
      if (atteseOre != null && rec.ratei.ferie.saldo > atteseOre * 1.5) {
        add('info', T('Ferie', 'Vacation'), T(`Hai ${fmtEur(rec.ratei.ferie.saldo, 1)} ore di ferie accumulate`, `You have ${fmtEur(rec.ratei.ferie.saldo, 1)} hours of vacation built up`), T('Il saldo supera circa una annualità e mezza: pianifica il riposo e verifica la conversione col tuo orario contrattuale.', 'The balance is more than about a year and a half’s worth: plan your rest and check the conversion with your contract hours.'), null, ['normattiva']);
      }
    } else if (/^(?:GG|GIORNI|G|GIORNO)$/i.test(rec.ratei.ferie.unita || '')) {
      if (rate >= attesiGiorni - 1.5) add('ok', T('Ferie', 'Vacation'), T(`Maturazione ferie in linea (~${fmtEur(rate, 1)} gg/anno)`, `Vacation accrual in line (~${fmtEur(rate, 1)} days/year)`), T(`CCNL ${ccnl.nome}: ${attesiGiorni} giorni/anno. Minimo di legge: 4 settimane (D.lgs. 66/2003).`, `CCNL ${ccnl.nome}: ${attesiGiorni} days/year. Legal minimum: 4 weeks (Legislative Decree 66/2003).`), null, ['normattiva']);
      else add('warn', T('Ferie', 'Vacation'), T(`Ferie che maturano poco: ~${fmtEur(rate, 1)} gg/anno`, `Vacation accruing slowly: ~${fmtEur(rate, 1)} days/year`), T(`Il tuo CCNL ne prevede ${attesiGiorni}. Se sei part-time o assunto in corso d’anno può essere normale; altrimenti chiedi. ${ccnl.ferie && ccnl.ferie.verificato === false ? '(Valore CCNL da verificare sul testo.)' : ''}`, `Your CCNL provides ${attesiGiorni}. If you work part-time or were hired during the year it can be normal; otherwise ask. ${ccnl.ferie && ccnl.ferie.verificato === false ? '(CCNL value to be checked against the text.)' : ''}`), null, ['cnel', 'normattiva']);
      if (rec.ratei.ferie.saldo > attesiGiorni * 1.5) add('info', T('Ferie', 'Vacation'), T(`Hai ${fmtEur(rec.ratei.ferie.saldo, 1)} giorni di ferie accumulati`, `You have ${fmtEur(rec.ratei.ferie.saldo, 1)} days of vacation built up`), T('Oltre una annualità e mezza di residuo: le ferie servono a riposare e per legge 2 settimane l’anno vanno godute. Pianificale.', 'More than a year and a half’s worth is left: vacation is for resting, and by law 2 weeks a year must be taken. Plan it.'), null, ['normattiva']);
    }
  }
  if (ccnl && rec.ratei && rec.ratei.permessi && rec.ratei.permessi.maturato != null && mese && ccnl.rol && ccnl.rol.ore) {
    const rate = rec.ratei.permessi.maturato / mese * 12;
    const attesi = ccnl.rol.ore + (ccnl.exFest && ccnl.exFest.ore ? ccnl.exFest.ore : 0);
    const soloRol = ccnl.rol.ore;
    if (rate >= soloRol - 6) add('ok', T('Permessi', 'Paid leave'), T(`Permessi: ~${fmtEur(rate, 0)} ore/anno`, `Paid leave: ~${fmtEur(rate, 0)} hours/year`), T(`CCNL: ${soloRol} ore ROL${ccnl.exFest && ccnl.exFest.ore ? ` + ${ccnl.exFest.ore} ex festività` : ''} a regime (${attesi} max). Quote ridotte nei primi anni di anzianità sono normali in molti contratti.${ccnl.rol.verificato === false ? ' (Valore da verificare sul testo del CCNL.)' : ''}`, `CCNL: ${soloRol} ROL hours${ccnl.exFest && ccnl.exFest.ore ? ` + ${ccnl.exFest.ore} for abolished holidays` : ''} at full rate (${attesi} max). Smaller amounts in the first years are normal in many contracts.${ccnl.rol.verificato === false ? ' (Value to be checked against the text of the CCNL.)' : ''}`), null, ['cnel']);
    else add('info', T('Permessi', 'Paid leave'), T(`Permessi: maturano ~${fmtEur(rate, 0)} ore/anno`, `Paid leave: ~${fmtEur(rate, 0)} hours/year accruing`), T(`A regime il CCNL ne prevede ${soloRol}${ccnl.rol.scaglioni ? ` (${ccnl.rol.scaglioni})` : ''}. Con poca anzianità la quota ridotta può essere corretta: verifica lo scaglione.`, `At full rate the CCNL provides ${soloRol}${ccnl.rol.scaglioni ? ` (${ccnl.rol.scaglioni})` : ''}. With few years in the company a smaller amount can be correct: check the step you are on.`), null, ['cnel']);
  }

  /* --- 14. Minimo tabellare --- */
  if (ccnl && ccnl.minimi && rec.dipendente && rec.dipendente.livello && rec.elementi) {
    const min = ccnl.minimi.livelli && ccnl.minimi.livelli[rec.dipendente.livello];
    if (min && rec.elementi.pagaBase != null) {
      if (rec.elementi.pagaBase >= min - 0.5) add('ok', T('Retribuzione', 'Pay'), T(`Paga base ≥ riferimento ${rec.dipendente.livello}° livello`, `Base pay ≥ reference for level ${rec.dipendente.livello}`), T(`Paga base ${fmtEur(rec.elementi.pagaBase)} € vs riferimento ${fmtEur(min)} € (${ccnl.minimi.aggiornatoA}). ${ccnl.minimi.nota || ''}`, `Base pay ${fmtEur(rec.elementi.pagaBase)} € vs reference ${fmtEur(min)} € (${ccnl.minimi.aggiornatoA}). ${ccnl.minimi.nota || ''}`), null, ['cnel', 'filcams']);
      else add('alert', T('Retribuzione', 'Pay'), T('Paga base SOTTO il minimo di riferimento', 'Base pay BELOW the reference minimum'), T(`${fmtEur(rec.elementi.pagaBase)} € contro un riferimento di ${fmtEur(min)} € (${ccnl.minimi.aggiornatoA}) per il ${rec.dipendente.livello}° livello. Se confermato dalle tabelle sindacali aggiornate, è una violazione seria (art. 36 Cost.): fai controllare subito da sindacato o consulente.`, `${fmtEur(rec.elementi.pagaBase)} € against a reference of ${fmtEur(min)} € (${ccnl.minimi.aggiornatoA}) for level ${rec.dipendente.livello}. If the unions’ up-to-date tables confirm it, this is a serious violation (art. 36 of the Constitution): have a union or a consultant check it right away.`), null, ['cnel', 'patronato', 'inl']);
    } else {
      add('info', T('Retribuzione', 'Pay'), T('Minimo tabellare non in archivio', 'Contract minimum pay not in the app'), T(`Per ${ccnl.nome} livello ${rec.dipendente.livello} non ho la tabella aggiornata: confrontala sulle tabelle dei sindacati di categoria o inseriscila nell’editor CCNL.`, `For ${ccnl.nome}, level ${rec.dipendente.livello}, I don’t have the up-to-date table: compare it with the tables of the sector’s unions or enter it in the CCNL editor.`), null, ['cnel', 'filcams', 'fisascat']);
    }
  }

  /* --- 15. Mensilità aggiuntive a ratei --- */
  if (d.rateo13 != null) add('info', T('Retribuzione', 'Pay'), T('13ª pagata a ratei mensili', '13th month paid in monthly installments'), T('Ricevi ogni mese 1/12 della tredicesima: a dicembre NON aspettarti la mensilità piena, l’hai già incassata a rate. Stesso discorso per la 14ª se presente. È legittimo se previsto/accettato, ma incide sulla percezione del netto.', 'You receive 1/12 of the 13th month every month: in December do NOT expect the full extra month, you have already been paid it in installments. The same goes for the 14th, if there is one. It is legitimate if provided for/accepted, but it changes how you see your net pay.'), null, []);

  /* --- 16. Superminimo assorbibile --- */
  if (rec.elementi && rec.elementi.superminimo != null && rec.elementi.superminimo > 0) {
    add('info', T('Retribuzione', 'Pay'), T(`Superminimo assorbibile: ${fmtEur(rec.elementi.superminimo)} €`, `Absorbable superminimo: ${fmtEur(rec.elementi.superminimo)} €`), T('Se è “assorbibile”, i prossimi aumenti del CCNL potranno essere compensati da questa cifra e il tuo lordo restare fermo. Chiedi (per iscritto) se è assorbibile e leggi il consiglio dedicato per sapere cosa cambia.', 'If it is “absorbable”, the next CCNL increases can be offset against this amount and your gross pay may stay the same. Ask (in writing) whether it is absorbable and read the tip about it to see what changes.'), null, ['wikilabour']);
  }

  /* --- 17. Fondo pensione --- */
  const haFondo = rec.voci.some(v => /fon\.?te|cometa|fonchim|alifond|previmoda|prevedi|telemaco|fondapi|fontemp|fondo\s*pens/i.test(v.descrizione)) || (rec.tfr && rec.tfr.aFondi > 0);
  if (!haFondo && ccnl && ccnl.fondoPensione && ccnl.fondoPensione.datore) {
    add('info', T('Previdenza', 'Pension'), T(`Non risulti iscritto a ${ccnl.fondoPensione.nome}`, `You don’t seem to be enrolled in ${ccnl.fondoPensione.nome}`), T(`Iscrivendoti con il contributo minimo (${ccnl.fondoPensione.lavoratoreMin || 'vedi statuto'}), il datore sarebbe OBBLIGATO a versarti il suo ${ccnl.fondoPensione.datore}: oggi lo stai lasciando sul tavolo. Leggi i pro e i CONTRO nei Consigli prima di decidere.`, `By enrolling with the minimum contribution (${ccnl.fondoPensione.lavoratoreMin || 'see the fund’s statute'}), your employer would be OBLIGED to pay its ${ccnl.fondoPensione.datore}: today you are leaving it on the table. Read the pros and CONS in the Tips before deciding.`), null, ['covip', ccnl.fondoPensione.fonte].filter(Boolean));
  }

  /* --- 18. Addizionali --- */
  if (d.addRegionale != null) add('info', 'IRPEF', T('Addizionale regionale in corso', 'Regional surtax being paid'), T('Stai pagando a rate l’imposta regionale calcolata sul reddito dell’anno precedente. Esiste per destinare una quota del prelievo alla Regione: aliquote, scaglioni ed esenzioni cambiano in base al domicilio fiscale. Controlla anno e Regione nelle tabelle ufficiali.', 'You are paying in installments the regional tax calculated on last year’s income. It exists to send part of the tax to your Region: rates, brackets and exemptions depend on where you are registered for tax. Check the year and the Region in the official tables.'), null, ['finanze']);
  if (d.addComunale == null && mese && mese >= 4) add('info', 'IRPEF', T('Addizionale comunale non riconosciuta', 'Municipal surtax not recognized'), T('Non vedo la quota destinata al Comune. Non significa automaticamente errore: può esserci una soglia di esenzione, il Comune può non applicarla oppure il saldo/acconto può essere esposto con un’altra causale. Controlla il Comune di domicilio fiscale e l’anno nell’elenco ufficiale.', 'I don’t see the share that goes to your municipality. It is not automatically an error: there may be an exemption threshold, the municipality may not charge it, or the balance/advance may appear under another name. Check your municipality of tax residence and the year in the official list.'), null, ['finanzeComune']);

  /* --- 19. Confronto con lo storico --- */
  if (storico && storico.length && t.netto != null && rec.periodo) {
    const company = String(rec.azienda && rec.azienda.nome || '').toUpperCase().replace(/\W+/g, ' ').trim();
    const type = rec.documento && rec.documento.tipo || 'ordinario';
    const prev = storico
      .filter(r => r.id !== rec.id && r.periodo && r.totali && r.totali.netto != null
        && (r.documento && r.documento.tipo || 'ordinario') === type
        && (!company || String(r.azienda && r.azienda.nome || '').toUpperCase().replace(/\W+/g, ' ').trim() === company))
      .sort((a, b) => (b.periodo.anno * 12 + b.periodo.mese) - (a.periodo.anno * 12 + a.periodo.mese))
      .find(r => (r.periodo.anno * 12 + r.periodo.mese) < (rec.periodo.anno * 12 + rec.periodo.mese));
    if (prev) {
      const delta = t.netto - prev.totali.netto;
      const perc = Math.abs(delta) / prev.totali.netto * 100;
      if (perc > 15) add('info', T('Storico', 'History'), T(`Netto ${delta > 0 ? 'aumentato' : 'diminuito'} del ${fmtEur(perc, 1)}% rispetto a ${nomePeriodo(prev.periodo)}`, `Net pay ${delta > 0 ? 'up' : 'down'} ${fmtEur(perc, 1)}% compared with ${nomePeriodo(prev.periodo)}`), T(`Da ${fmtEur(prev.totali.netto)} € a ${fmtEur(t.netto)} €. Variazioni forti sono normali con 14ª, conguagli, premi o assenze: individua la voce che spiega la differenza.`, `From ${fmtEur(prev.totali.netto)} € to ${fmtEur(t.netto)} €. Large changes are normal with a 14th month, adjustments, bonuses or absences: find the item that explains the difference.`));
      // continuità ferie
      if (rec.ratei && rec.ratei.ferie && prev.ratei && prev.ratei.ferie) {
        const attesoResiduo = prev.ratei.ferie.saldo;
        const dichiarato = rec.ratei.ferie.residuoAp;
        const stessoAnno = prev.periodo.anno === rec.periodo.anno;
        if (stessoAnno && dichiarato != null && attesoResiduo != null && Math.abs(dichiarato - (prev.ratei.ferie.residuoAp ?? dichiarato)) > 0.01 && Math.abs(dichiarato - attesoResiduo) > 2)
          add('info', T('Ferie', 'Vacation'), T('Salto nel saldo ferie tra un mese e l’altro', 'Jump in the vacation balance from one month to the next'), T(`Controlla la continuità dei ratei tra ${nomePeriodo(prev.periodo)} e ${nomePeriodo(rec.periodo)}.`, `Check that the accruals are continuous between ${nomePeriodo(prev.periodo)} and ${nomePeriodo(rec.periodo)}.`));
      }
    }
  }

  /* --- 20. CCNL non identificato --- */
  if (!ccnl) add('warn', 'CCNL', T('CCNL non identificato', 'CCNL not identified'), T('Senza contratto non posso confrontare ferie, permessi, divisori e minimi. Selezionalo a mano nella schermata di verifica (lo trovi scritto sul cedolino, spesso col codice CNEL) o crealo nell’editor CCNL.', 'Without the contract I can’t compare vacation, leave, divisors and minimums. Select it by hand on the checking screen (it is written on the payslip, often with the CNEL code) or create it in the CCNL editor.'), null, ['cnel']);
  else if (ccnl.note) add('info', 'CCNL', T(`Nota su ${ccnl.nome}`, `Note on ${ccnl.nome}`), ccnl.note, null, ['cnel']);

  const ord = { alert: 0, warn: 1, info: 2, ok: 3 };
  F.sort((a, b) => ord[a.livello] - ord[b.livello]);
  return F;
}
