'use strict';

// (A) class Denmark-specific app (Beta): bilingual Danish + English UI (default: da).
const messages = {
  da: {
    name: 'Dansk',
    auto: 'Automatisk (browser)',
    language: 'Sprog',
    appTitle: 'A-kasse Dagpenge & Tillæg',
    regionBadge: 'DK · STAR 2027',
    help: 'Hjælp & indstillinger',
    close: 'Luk',
    undoAria: 'Fortryd sidste ændring',
    redoAria: 'Gendan ændring',
    undoBtn: 'Fortryd',
    undoAction: 'Fortryd sidste ændring',
    redoAction: 'Gendan næste ændring',
    titleCopied: 'App-titel kopieret.',
    storageConflictMsg: 'En anden fane opdaterede dine gemte indtastninger.',
    storageReloadBtn: 'Genindlæs gemte data',
    orphanLockConfirmMsg: 'Aktiv skrivelås registreret. Bekræft at andre faner er lukket før oplåsning.',
    orphanLockConfirmBtn: 'Andre faner er lukket — lås op',
    mirrorSyncWarn: 'Gemt i v2-lager (v1-spejl begrænset).',
    exportCsvAria: 'Eksportér 2027 dagpengeoversigt som UTF-8 CSV',
    printAria: 'Udskriv A4-oversigt',
    shareSuccess: 'Oversigt klar til deling.',
    copyFallback: 'Automatisk kopiering blokeret — kopiér venligst teksten nedenfor.',
    lawReviewText: 'Årlig opdateringsdato for STAR-satser (1. jan. 2028) er nået. Kontrollér gældende 2028-dagpengesatser på borger.dk.',
    storageRecoveryMsg: 'Gemte indstillinger havde et nyere eller ulæseligt format. Sikre standardværdier er indlæst.',
    storageRecoverBtn: 'Nulstil gemte data',
    errorRecovery: 'Uventet fejl. Nulstil indtastninger eller genindlæs siden.',

    heroLabel: 'Estimeret månedlig dagpenge (første 481 t, før skat)',
    heroRateFmt: '{rate} / md',
    heroIneligible: '0 kr. / md (ikke berettiget)',
    heroMinRuleBlocked: '0 kr. / md (under 14,8 timer)',
    heroSubTillagFmt: 'Samlet {total} over {months} md · Første 481 t: {t1}/md ({t1h}/t) · Efter 481 t: {ord}/md ({ordh}/t)',
    heroSubStdFmt: 'Samlet {total} over {months} md · Almindelig sats: {ord}/md ({ordh}/t) · {hours} timer/md',
    heroSubIneligibleAvail: 'Kræver tilmelding på Jobnet og at stå til rådighed for fuldtidsarbejde.',
    heroSubIneligibleMem: 'Kræver mindst 1 års uafbrudt A-kasse-medlemskab for fuldtidsforsikrede.',
    heroSubIneligibleInc: 'Kræver mindst 294.948 kr. i indkomst inden for de seneste 3 år (maks. 24.579 kr./md).',
    heroSubMinRuleFmt: 'Resterende {rem} t/md er under mindsteudbetalingsreglen på 14,80 timer (maks. 145,53 arbejdstimer/md).',

    statusTillagCap: 'Berettiget · Maks + tillæg',
    statusTillagPartial: 'Berettiget · Delvist tillæg',
    statusStdCap: 'Berettiget · Almindelig maks',
    statusStdBelow: 'Berettiget · 90 % efter AM',
    statusSupplerende: 'Supplerende · {hours} t/md',
    statusMinRuleZero: 'Blokeret · Under 14,8 t/md',
    statusIneligible: 'Ikke berettiget',
    statusPaused: 'Ugyldig indtastning — sat på pause',

    barTier1Label: 'Første 481 t (tillæg)',
    barTier1StdLabel: 'Første 481 t (alm.)',
    barOrdLabel: 'Efter 481 t (almindelig)',
    barMaxTillagLabel: '2027 maks + tillæg',
    barMaxStdLabel: '2027 almindelig maks',

    kpiTotalLabel: 'Samlet dagpenge (før skat)',
    kpiTotalSubFmt: '{months} md · Gns. {avg}/md · {totalHours} t af 3.848 t (24 md = 3.847,92 t)',
    kpiTotalCappedSubFmt: 'Vejledende 30-ugers skøn (≈6,92 md v/ jævnt ugearbejde) · Gns. {avg}/md · {totalHours} t',
    kpiTotalZeroSub: '0 udbetalbare timer · 2-årig kvote: 3.848 timer (481 + 3.367 t)',

    kpiTillagLabel: 'Beskæftigelsestillæg (481 t)',
    kpiTillagSubFmt: '+{mo}/md i første 481 t · Samlet ekstra: {gain} før skat',
    kpiTillagIneligibleSub: 'Kræver ≥4 års A-kasse, ≥589.896 kr. (3 år) & løn > 27.192 kr./md',

    kpiSupplerendeLabel: 'Supplerende timer / måned',
    kpiSupplerendeHoursFmt: '{hours} t / md',
    kpiSupplerendeFullSub: 'Fuld ledighed (160,33 t/md) · Mindsteudbetaling: 14,80 t/md',
    kpiSupplerendePartSubFmt: '160,33 − {worked} t = {hours} t/md · Grænse: 30 uger / 104 uger',
    kpiSupplerendeBlockedSubFmt: 'Kun {rem} t tilbage (< 14,80 t) · Maks. 145,53 arbejdstimer/md',

    kpiTaxLabel: 'Skat & 2-årig dagpengekvote',
    kpiTaxTitle: 'A-skat · 0 % AM-bidrag',
    kpiTaxSub: 'Skattepligtig A-indkomst (intet AM-bidrag) · 3.848 t inden for 3 år',

    insightTillagFmt: 'Du opfylder kravene til beskæftigelsestillæg (≥4 års A-kasse og ≥589.896 kr. på 3 år): {t1}/md i de første 3 måneder (481 t) og {ord}/md derefter. Over {months} måneder giver tillægget +{gain} ekstra før skat.',
    insightStdFmt: 'Almindelig fuldtidsdagpenge (90 % efter 8 % AM-bidrag, maks. 22.515 kr./md): {ord}/md ({ordh}/t). Samlet {total} over {months} måneder før A-skat. For beskæftigelsestillæg (+4.246 kr./md) kræves ≥4 års A-kasse, ≥589.896 kr. over 3 år og løn > 27.192 kr./md.',
    insightSupplerendeFmt: 'Supplerende dagpenge ved {worked} arbejdstimer/md: {hours} udbetalbare timer/md (≥14,80 t-reglen opfyldt) → {t1}/md mens 481 t-tillægget rækker ({suppHours} t forbrugt) og {ord}/md derefter. Grænse: maks. 30 uger inden for 104 uger.',
    insightSupplerendeCappedFmt: 'Vejledende 30-ugers loft (§48, jævnt ugearbejde): ved {worked} arbejdstimer/md ({hours} t/md) afkortes {months} md-prognosen til ≈6,92 md ({totalHours} t = {total} før skat, heraf {suppHours} t med tillæg). Faktisk forbrug tælles pr. kalenderuge med arbejde og udbetales til udløbsmånedens udgang.',
    insightMinRuleFmt: 'Mindsteudbetalingsreglen udløst: {worked} arbejdstimer/md efterlader kun {rem} timer (< 14,80 timer). A-kassen udbetaler derfor 0 kr. i måneden (du må højst arbejde 145,53 timer/md for at få supplerende dagpenge).',
    insightIneligibleAvail: 'Du har fravalgt rådighed. For at modtage dagpenge skal du være tilmeldt som ledig på Jobnet og stå til rådighed for fuldtidsarbejde.',
    insightIneligibleMem: 'Uafbrudt A-kasse-medlemskab er under 1 år. Fuldtidsforsikrede skal som hovedregel have mindst 1 års medlemskab (dimittender undtaget under særregler).',
    insightIneligibleInc: 'Indkomstkravet (2027) er ikke opfyldt: fuldtidsforsikrede skal have mindst 294.948 kr. i arbejdsindkomst inden for de seneste 3 år (højst 24.579 kr. pr. måned kan medregnes).',

    presetSectionLabel: 'Hurtige scenarier (STAR 2027 · fuldtidsforsikret)',
    presetMaxTillag: 'Maks + tillæg · 35.000 kr.',
    presetStdCap: 'Almindelig maks · 28.000 kr.',
    presetSupplerende: 'Supplerende · 80 t/md',
    presetMinRule: 'Under 14,8 t · 146 t/md',

    grossMonthlyLabel: 'Tidligere bruttomånedsløn inkl. AM-bidrag (kr./md)',
    setCapBtn: '= 32.320 kr. (maks tillæg)',
    income3yLabel: 'Medregnet 3-års arbejdsindkomst (kr.)',
    membershipLabel: 'Uafbrudt A-kasse-medlemskab (år)',
    workedHoursLabel: 'Deltidsarbejde pr. måned (timer, 0–160,33)',
    plannedMonthsLabel: 'Planlagt ledighed (1–24 mdr.)',
    incomeHint: 'Indkomstkrav 2027: ≥294.948 kr. (maks. 24.579 kr./md) · Tillæg: ≥589.896 kr. & ≥4 års A-kasse',
    availableLabel: 'Tilmeldt Jobnet, aktivt jobsøgende og til rådighed for fuldtidsarbejde',

    formulaRuleBar: 'Eksakt BigInt-øre & 160,33 t/md · 90 % efter 8 % AM · Maks 22.515 / 26.761 kr. · Mindsteudbetaling 14,80 t · 30/104 uger',
    traceLabel: 'Aktivt regelsæt:',
    shareIncludeScenarioLabel: 'Medtag min løn, indkomst, timer & #-link ved deling',
    shareResultBtn: 'Del',
    copySummary: 'Kopiér',
    exportCsvBtn: 'CSV',
    printBtn: 'Udskriv',
    reset: 'Nulstil',
    copyManualHint: 'Markér og kopiér oversigten:',
    disclaimerShort: 'Vejledende lokal beregning for fuldtidsforsikrede lønmodtagere (STAR 2027 · 2026 historik bevaret). Dagpenge er A-skattepligtige (0 % AM-bidrag); tjek din konkrete sats hos din A-kasse eller på borger.dk.',

    invalidDkkFmt: 'Indtast et beløb i kr. mellem {min} og {max} (punktum som decimal, maks. 2 decimaler).',
    invalidHoursFmt: 'Indtast arbejdstimer mellem 0.00 og 160.33 (maks. 2 decimaler).',
    invalidYearsFmt: 'Indtast et heltal mellem 0 og 50 år.',
    invalidMonthsFmt: 'Indtast et heltal mellem 1 og 24 måneder.',
    invalidHashHint: 'Delingslinket indeholder ugyldige parametre. Ret et felt eller klik Nulstil.',
    dateNotApplicableHint: '2026–2027-regelsættene gælder ikke for den valgte dato.',

    share: 'Del app-link',
    sharePublicText: 'Dansk A-kasse Dagpenge 2027-beregner (STAR) — Beregn 22.515 kr. maks, +4.246 kr. beskæftigelsestillæg (26.761 kr.) og supplerende dagpenge (14,8 t-regel) lokalt.',
    shareCopied: 'App-link kopieret',
    shareFailed: 'Kunne ikke kopiere',
    copied: 'Oversigt kopieret',
    copiedSuccess: 'Oversigt & link kopieret',
    csvExported: 'CSV-fil eksporteret',
    resetDone: 'Standardværdier gendannet',

    summaryTemplate: 'A-kasse Dagpenge 2027 (STAR, fuldtidsforsikret)\nBruttoløn: {gross}/md · 3-års indkomst: {inc3y} · A-kasse: {years} år\nDeltid: {worked} t/md → Udbetalbare timer: {hours} t/md\nStatus: {status}\nFørste 481 t (med tillæg): {t1}/md ({t1h}/t) · Efter 481 t (almindelig): {ord}/md ({ordh}/t)\nSamlet over {months} md: {total} før skat (tillæg: +{gain})',
    summaryCappedNote: 'Bemærk: Prognosen er vejledende afkortet til 30-ugers grænsen (≈6,92 md / {totalHours} t ved jævnt ugearbejde; §48 tæller faktiske kalenderuger med arbejde og udbetaler udløbsmåneden fuldt ud).',
    csvColItem: 'Post',
    csvColValue: 'Værdi',
    csvColUnit: 'Enhed / note',

    rulesHeading: 'Officielle 2027 STAR-regler for dagpenge & beskæftigelsestillæg (2026 bevaret)',
    rulesBody: 'For fuldtidsforsikrede lønmodtagere i 2027 (STAR VEJ nr. 10348 af 01/12/2026) er den almindelige maksimale dagpengesats 22.515 kr./md før skat (160,33 timer/md ≈ 140,43 kr./t; 2026: 22.041 kr./md). Satsen beregnes som 90 % af din tidligere bruttoløn efter fradrag af 8 % AM-bidrag (brutto × 0,828), afrundet til nærmeste hele krone (BEK nr. 38 §9(4)). Har du været uafbrudt medlem af en A-kasse i mindst 4 år, opfylder det dobbelte indkomstkrav (589.896 kr. over 3 år i 2027; 573.264 kr. i 2026) og har en beregnet sats strengt over almindelig maks-sats (> 22.515 kr./md), kan du i de første 3 måneder (481 timer) få et beskæftigelsestillæg på op til +4.246 kr./md — i alt op til 26.761 kr./md (166,91 kr./t, fuldt tillæg ved 32.320 kr./md; 2026: 26.198 kr./md).',
    scopeHeading: 'Supplerende dagpenge, 14,8-timers reglen, kvote & skat',
    scopeBody: 'Den 2-årige dagpengekvote er 3.848 timer (24 × 160,33 = 3.847,92 t + 0,08 t rest; 481 timer med evt. tillæg + 3.367 timer almindelig sats) inden for 3 år. Ved deltidsarbejde trækkes arbejdstimer fra 160,33 timer/md. Mindsteudbetalingsreglen kræver mindst 14,80 resterende timer/md (højst 145,53 arbejdstimer/md), ellers udbetales 0 kr. og 0 tillægstimer forbruges. Supplerende dagpenge er begrænset til 30 uger inden for 104 uger (§48): denne beregner anvender 30/52 × 12 ≈ 6,92 md som vejledende skøn ved jævnt ugentligt deltidsarbejde (faktisk tælles kun kalenderuger med arbejde, og udløbsmåneden betales fuldt ud). Dagpenge beskattes som A-indkomst uden 8 % AM-bidrag. Dimittendsatser (1-årig / 1.924 t kvote; 2027 forsørger 18.462 kr., ikke-forsørger 16.098 / 11.071 / 13.984 kr.) og deltidsforsikrede (130 t/md; 2027 maks. 15.010 / 17.841 kr.; 2026 maks. 14.694 / 17.465 kr.) er uden for denne beregner.',
    disclaimerHeading: 'Forbehold & lokal databehandling',
    disclaimerBody: 'Alle beregninger kører lokalt i din browser uden at sende dine løn- eller A-kasse-data til en server. Resultatet er vejledende og erstatter ikke officiel sagsbehandling hos din A-kasse eller på borger.dk.',

    checkUpdate: 'Tjek for opdateringer og installér',
    checking: 'Tjekker opdateringer…',
    latest: 'Du bruger allerede seneste version.',
    updated: 'Opdatering installeret.',
    updateFailed: 'Kunne ikke tjekke opdateringer lige nu.',
    updates: 'Tryk på "Tjek for opdateringer og installér" for at opdatere den installerede app.',
    browserUpdates: 'Opdaterer automatisk i browseren. Installerede apps opdateres med knappen ovenfor.',
    download: 'Download offline HTML',
    downloadHelp: 'Én samlet HTML-fil, der kører 100 % offline i enhver browser.',
    fixedVersion: 'Denne faste offline HTML-fil opdaterer aldrig sig selv.',
    pastTitle: 'Versionshistorik',
    pastCurrent: 'Aktuel version',
    pastHint: 'Tidligere versioner arkiveres på GitHub Pages til verifikation.',
    openPast: 'Åbn',
    savePast: 'Gem',
    pastAll: 'Vis alle versioner',
    pastLoading: 'Indlæser versioner…',
    pastEmpty: 'Ingen arkiverede versioner endnu.',
    pastUnavailable: 'Versionshistorik er ikke tilgængelig offline.',
    installApple: 'I Safari: tryk Del → Føj til hjemmeskærm.',
    installAndroid: 'I Chrome: tryk menu (⋮) → Installér app eller Føj til startskærm.',
    author: "TaiOne lyder som Taiwan. Hvis disse små værktøjer gør din dag lidt lettere, håber jeg, de bringer Taiwan lidt tættere på dit hjerte.",
    moreApps: 'Flere apps fra TaiOne ↗',
    feedback: 'Rapporter fejl / forslag / ønske'
  },
  en: {
    name: 'English',
    auto: 'Automatic (browser)',
    language: 'Language',
    appTitle: 'Denmark A-kasse Dagpenge',
    regionBadge: 'DK · STAR 2027',
    help: 'Help & Settings',
    close: 'Close',
    undoAria: 'Undo last change',
    redoAria: 'Redo change',
    undoBtn: 'Undo',
    undoAction: 'Undo last change',
    redoAction: 'Redo next change',
    titleCopied: 'App title copied.',
    storageConflictMsg: 'Another tab updated your saved inputs.',
    storageReloadBtn: 'Reload saved data',
    orphanLockConfirmMsg: 'Active write lock detected. Confirm other tabs are closed before unlocking.',
    orphanLockConfirmBtn: 'Other tabs are closed — unlock',
    mirrorSyncWarn: 'Saved to v2 storage (v1 mirror constrained).',
    exportCsvAria: 'Export 2027 dagpenge breakdown as UTF-8 CSV',
    printAria: 'Print A4 summary',
    shareSuccess: 'Summary ready to share.',
    copyFallback: 'Clipboard blocked — please copy the text below.',
    lawReviewText: 'Annual STAR 2028 rate review date (1 Jan 2028) reached. Verify latest 2028 dagpenge caps on borger.dk.',
    storageRecoveryMsg: 'Saved settings use a newer or unreadable format. Running on safe defaults.',
    storageRecoverBtn: 'Reset saved data',
    errorRecovery: 'Unexpected error. Reset fields or reload the page.',

    heroLabel: 'Estimated Monthly Dagpenge (First 481 h, Gross)',
    heroRateFmt: '{rate} / mo',
    heroIneligible: '0 DKK / mo (Ineligible)',
    heroMinRuleBlocked: '0 DKK / mo (Below 14.8 h)',
    heroSubTillagFmt: 'Total {total} over {months} mo · First 481 h: {t1}/mo ({t1h}/h) · After 481 h: {ord}/mo ({ordh}/h)',
    heroSubStdFmt: 'Total {total} over {months} mo · Ordinary rate: {ord}/mo ({ordh}/h) · {hours} h/mo',
    heroSubIneligibleAvail: 'Requires Jobnet registration and availability for full-time work (rådighed).',
    heroSubIneligibleMem: 'Requires at least 1 year of uninterrupted A-kasse membership (full-time insured).',
    heroSubIneligibleInc: 'Requires at least 294,948 DKK countable income over the last 3 years (max 24,579 DKK/mo).',
    heroSubMinRuleFmt: 'Remaining {rem} h/mo is below the 14.80 h minimum payout rule (max 145.53 worked hours/mo).',

    statusTillagCap: 'Eligible · Max + Supplement',
    statusTillagPartial: 'Eligible · Partial Supplement',
    statusStdCap: 'Eligible · Ordinary Max',
    statusStdBelow: 'Eligible · 90% after AM',
    statusSupplerende: 'Part-time · {hours} h/mo',
    statusMinRuleZero: 'Blocked · Below 14.8 h/mo',
    statusIneligible: 'Ineligible',
    statusPaused: 'Invalid input — paused',

    barTier1Label: 'First 481 h (w/ Supp)',
    barTier1StdLabel: 'First 481 h (Ordinary)',
    barOrdLabel: 'After 481 h (Ordinary)',
    barMaxTillagLabel: '2027 Max + Supplement',
    barMaxStdLabel: '2027 Ordinary Max',

    kpiTotalLabel: 'Estimated Total Dagpenge (Gross)',
    kpiTotalSubFmt: '{months} mo · Avg {avg}/mo · {totalHours} h of 3,848 h (24 mo = 3,847.92 h)',
    kpiTotalCappedSubFmt: 'Indicative 30-wk cap (≈6.92 mo, uniform weekly work) · Avg {avg}/mo · {totalHours} h',
    kpiTotalZeroSub: '0 payable hours · 2-yr quota: 3,848 h (481 + 3,367 h)',

    kpiTillagLabel: 'Beskæftigelsestillæg (481 h)',
    kpiTillagSubFmt: '+{mo}/mo within 481 h · Total extra: {gain} gross',
    kpiTillagIneligibleSub: 'Needs ≥4 yrs A-kasse, ≥589,896 DKK (3-yr) & pay > 27,192 DKK/mo',

    kpiSupplerendeLabel: 'Supplerende Hours / Month',
    kpiSupplerendeHoursFmt: '{hours} h / mo',
    kpiSupplerendeFullSub: 'Full unemployment (160.33 h/mo) · Min payout: 14.80 h/mo',
    kpiSupplerendePartSubFmt: '160.33 − {worked} h = {hours} h/mo · Limit: 30 wks / 104 wks',
    kpiSupplerendeBlockedSubFmt: 'Only {rem} h left (< 14.80 h) · Max 145.53 worked h/mo',

    kpiTaxLabel: 'Tax & 2-Year Entitlement Quota',
    kpiTaxTitle: 'A-skat · 0% AM-bidrag',
    kpiTaxSub: 'Taxable A-income (no 8% AM-bidrag) · 3,848 h in 3-yr window',

    insightTillagFmt: 'You qualify for Beskæftigelsestillæg (≥4 yrs A-kasse & ≥589,896 DKK over 3 yrs): {t1}/mo for the first 3 months (481 h) and {ord}/mo thereafter. Over {months} months, the supplement adds +{gain} gross.',
    insightStdFmt: 'Standard full-time dagpenge (90% after 8% AM-bidrag, max 22,515 DKK/mo): {ord}/mo ({ordh}/h). Total {total} over {months} months before A-skat. Beskæftigelsestillæg (+4,246 DKK/mo) requires ≥4 yrs A-kasse, ≥589,896 DKK over 3 yrs, and pay > 27,192 DKK/mo.',
    insightSupplerendeFmt: 'Supplerende dagpenge with {worked} worked h/mo: {hours} payable h/mo (≥14.80 h rule met) → {t1}/mo while the 481 h supplement lasts ({suppHours} h used) and {ord}/mo thereafter. Statutory cap: 30 weeks within 104 weeks.',
    insightSupplerendeCappedFmt: 'Indicative 30-week limit (§48, uniform weekly work): at {worked} worked h/mo ({hours} h/mo), the {months}-month projection is capped at ≈6.92 mo ({totalHours} h = {total} gross, incl. {suppHours} h with supplement). Actual eligibility counts calendar weeks with part-time work and pays through the end of the expiry month.',
    insightMinRuleFmt: 'Minimum payout rule triggered: {worked} worked h/mo leaves only {rem} h (< 14.80 h). Payable dagpenge is 0 DKK for the month (max 145.53 worked hours/mo to qualify).',
    insightIneligibleAvail: 'Work availability is unchecked. You must be registered on Jobnet and available for full-time work (rådighed) to receive dagpenge.',
    insightIneligibleMem: 'Uninterrupted A-kasse membership is under 1 year. Full-time insured employees generally need ≥1 year of membership (graduates have separate rules).',
    insightIneligibleInc: '2027 indkomstkrav not met: full-time insured members need at least 294,948 DKK countable work income over the last 3 years (max 24,579 DKK/mo counted).',

    presetSectionLabel: 'Quick scenarios (STAR 2027 · full-time insured)',
    presetMaxTillag: 'Max + Supp · 35,000 DKK',
    presetStdCap: 'Ordinary Max · 28,000 DKK',
    presetSupplerende: 'Part-Time · 80 h/mo',
    presetMinRule: 'Below 14.8 h · 146 h/mo',

    grossMonthlyLabel: 'Prior Gross Monthly Salary incl. AM-bidrag (DKK/mo)',
    setCapBtn: '= 32,320 DKK (Max Supp)',
    income3yLabel: 'Countable 3-Year Work Income (DKK)',
    membershipLabel: 'Uninterrupted A-kasse Membership (Years)',
    workedHoursLabel: 'Part-Time Worked Hours / Month (0–160.33)',
    plannedMonthsLabel: 'Planned Claim Months (1–24)',
    incomeHint: '2027 Indkomstkrav: ≥294,948 DKK (max 24,579/mo) · Supplement: ≥589,896 DKK & ≥4 yrs A-kasse',
    availableLabel: 'Registered on Jobnet, actively seeking & available for full-time work',

    formulaRuleBar: 'Exact BigInt øre & 160.33 h/mo · 90% after 8% AM · Max 22,515 / 26,761 DKK · Min payout 14.80 h · 30/104 wks',
    traceLabel: 'Active rule:',
    shareIncludeScenarioLabel: 'Include my salary, income, hours & # link when sharing',
    shareResultBtn: 'Share',
    copySummary: 'Copy',
    exportCsvBtn: 'CSV',
    printBtn: 'Print',
    reset: 'Reset',
    copyManualHint: 'Select and copy the summary:',
    disclaimerShort: 'Local informational estimate for full-time insured employees (STAR 2027 · 2026 historical preserved). Taxable as A-income (no 8% AM-bidrag); verify your exact rate with your A-kasse or borger.dk.',

    invalidDkkFmt: 'Enter a DKK amount between {min} and {max} (dot decimal, max 2 decimals).',
    invalidHoursFmt: 'Enter worked hours between 0.00 and 160.33 (max 2 decimals).',
    invalidYearsFmt: 'Enter a whole number of years between 0 and 50.',
    invalidMonthsFmt: 'Enter a whole number of months between 1 and 24.',
    invalidHashHint: 'Shared scenario link contains invalid parameters. Edit a field or click Reset.',
    dateNotApplicableHint: 'The 2026–2027 statutory rulesets do not apply to the selected evaluation date.',

    share: 'Share app link',
    sharePublicText: 'Denmark A-kasse Dagpenge Calculator (STAR 2027) — Estimate 22,515 DKK cap, +4,246 DKK Beskæftigelsestillæg (26,761 DKK) & Supplerende Dagpenge (14.8 h rule) locally.',
    shareCopied: 'App link copied',
    shareFailed: 'Could not copy',
    copied: 'Summary copied',
    copiedSuccess: 'Summary & link copied',
    csvExported: 'CSV exported',
    resetDone: 'Defaults restored',

    summaryTemplate: 'Denmark A-kasse Dagpenge 2027 (STAR, full-time insured)\nGross salary: {gross}/mo · 3-yr income: {inc3y} · A-kasse: {years} yrs\nPart-time: {worked} h/mo → Payable hours: {hours} h/mo\nStatus: {status}\nWithin 481 h (w/ Supplement): {t1}/mo ({t1h}/h) · After 481 h (Ordinary): {ord}/mo ({ordh}/h)\nTotal over {months} mo: {total} gross (supplement: +{gain})',
    summaryCappedNote: 'Note: Projection is indicatively capped at the 30-week supplerende limit (≈6.92 mo / {totalHours} h assuming uniform weekly work; STAR §48 counts actual calendar weeks with part-time work and pays through the end of the expiry month).',
    csvColItem: 'Item',
    csvColValue: 'Value',
    csvColUnit: 'Unit / Note',

    rulesHeading: 'Official 2027 STAR Rules for Dagpenge & Beskæftigelsestillæg (2026 Preserved)',
    rulesBody: 'For full-time insured employees in 2027 (STAR VEJ nr. 10348 af 01/12/2026), the ordinary maximum dagpenge rate is 22,515 DKK/month gross (160.33 hours/month ≈ 140.43 DKK/h; 2026: 22,041 DKK/mo). Individual rates equal 90% of prior gross salary after deducting 8% AM-bidrag (gross × 0.828), rounded to the nearest whole DKK (BEK 38 §9(4)). Members with ≥4 years uninterrupted A-kasse membership, doubled 3-year income (589,896 DKK in 2027; 573,264 DKK in 2026), and a calculated rate strictly exceeding the ordinary max (> 22,515 DKK/mo) qualify for Beskæftigelsestillæg of up to +4,246 DKK/month for the first 3 months (481 hours), raising the combined cap to 26,761 DKK/month (166.91 DKK/h; full supplement reached at 32,320 DKK/month; 2026: 26,198 DKK/mo).',
    scopeHeading: 'Supplerende Dagpenge, 14.8-Hour Rule, Quota & Tax',
    scopeBody: 'The 2-year dagpenge quota is 3,848 hours (24 × 160.33 = 3,847.92 h + 0.08 h remainder; 481 hours eligible for supplement + 3,367 ordinary hours) within a 3-year reference period. Part-time worked hours are deducted from 160.33 h/month; under the minimum payout rule (mindsteudbetalingsregel), at least 14.80 remaining hours/month are required (max 145.53 worked hours/month), otherwise payout is 0 DKK and 0 supplement hours are consumed. Supplerende dagpenge is capped at 30 weeks within 104 weeks (§48): this calculator applies 30/52 × 12 ≈ 6.92 months as an indicative uniform-weekly-work estimate (actual statutory tracking counts calendar weeks with part-time work and pays through the end of the expiry month). Dagpenge is taxable A-income (A-skat withheld; exempt from 8% AM-bidrag). Graduate rates (dimittendsats, 1-year / 1,924 h quota; 2027 provider 18,462 DKK, non-provider 16,098 / 11,071 / 13,984 DKK) and part-time insured (130 h/mo; 2027 max 15,010 / 17,841 DKK; 2026 max 14,694 / 17,465 DKK) are outside this calculator.',
    disclaimerHeading: 'Disclaimer & Local Processing',
    disclaimerBody: 'All calculations execute locally in your browser without sending your salary or A-kasse data to any server. Results are informational estimates and do not replace official determination by your A-kasse or borger.dk.',

    checkUpdate: 'Check for updates and install',
    checking: 'Checking for updates…',
    latest: 'You already have the latest version.',
    updated: 'Update installed.',
    updateFailed: 'Could not check for updates right now.',
    updates: 'Tap "Check for updates and install" to update the installed app.',
    browserUpdates: 'Updates automatically in your browser. Installed apps update when you tap above.',
    download: 'Download offline HTML',
    downloadHelp: 'Single self-contained HTML file that runs 100% offline in any browser.',
    fixedVersion: 'This fixed offline HTML file never updates itself.',
    pastTitle: 'Version history',
    pastCurrent: 'Current version',
    pastHint: 'Previous releases are archived on GitHub Pages for verification.',
    openPast: 'Open',
    savePast: 'Save',
    pastAll: 'Show all versions',
    pastLoading: 'Loading versions…',
    pastEmpty: 'No archived versions yet.',
    pastUnavailable: 'Version history is unavailable offline.',
    installApple: 'In Safari, tap Share → Add to Home Screen.',
    installAndroid: 'In Chrome, tap the menu (⋮) → Install app or Add to Home screen.',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    moreApps: 'More apps by TaiOne ↗',
    feedback: 'Report issue / suggestion / wish'
  }
};

function matchLanguage(tag) {
  if (!tag) return null;
  const low = String(tag).toLowerCase();
  if (low === 'da' || low.startsWith('da-')) return 'da';
  if (low === 'en' || low.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list) {
  for (const tag of list || []) {
    const m = matchLanguage(tag);
    if (m) return m;
  }
  return 'da';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') {
  module.exports = { messages, matchLanguage, detectLanguage };
}
