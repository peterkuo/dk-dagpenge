'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const dkCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof DkDagpengeCalc !== 'undefined' ? DkDagpengeCalc : null);

if (!dkCalcMod) {
  throw new Error('DkDagpengeCalc (calc.js) must be loaded before app.js');
}

const {
  isLawReviewDue,
  MAX_GROSS_MONTHLY_ORE,
  MAX_INCOME_3Y_ORE,
  MAX_MEMBERSHIP_YEARS,
  MONTHLY_HOURS_HUND,
  MAX_PLANNED_MONTHS,
  STD_MAX_MONTHLY_ORE,
  COMBINED_MAX_MONTHLY_ORE,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtDkkOre,
  fmtSignedDkkOre,
  fmtHoursHund,
  formatMinorForInput,
  parseMinorStrict,
  parseBoundedIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = dkCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266 guardrail: complete list of every derived output node (including traceRuleVal)
  // that MUST retract to '—' whenever any draft or scenario hash is invalid.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroBenefitOut', 'heroSubOut',
    'barTier1Val', 'barOrdVal', 'barMaxTillagVal', 'barMaxStdVal',
    'totalOut', 'totalSub',
    'tillagOut', 'tillagSub',
    'supplerendeOut', 'supplerendeSub',
    'traceRuleVal'
  ]);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    grossMonthlyOre: {
      type: 'int',
      min: 0,
      max: MAX_GROSS_MONTHLY_ORE,
      default: DEFAULT_STATE.grossMonthlyOre,
      v2String: true
    },
    income3yOre: {
      type: 'int',
      min: 0,
      max: MAX_INCOME_3Y_ORE,
      default: DEFAULT_STATE.income3yOre,
      v2String: true
    },
    membershipYears: {
      type: 'int',
      min: 0,
      max: MAX_MEMBERSHIP_YEARS,
      default: DEFAULT_STATE.membershipYears
    },
    workedHoursHund: {
      type: 'int',
      min: 0,
      max: MONTHLY_HOURS_HUND,
      default: DEFAULT_STATE.workedHoursHund,
      v2String: true
    },
    plannedMonths: {
      type: 'int',
      min: 1,
      max: MAX_PLANNED_MONTHS,
      default: DEFAULT_STATE.plannedMonths
    },
    availableForWork: {
      type: 'boolean',
      default: DEFAULT_STATE.availableForWork
    }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['maxTillag', 'presetMaxTillagBtn'],
    ['stdCap', 'presetStdCapBtn'],
    ['supplerende', 'presetSupplerendeBtn'],
    ['minRuleZero', 'presetMinRuleBtn']
  ];

  function statesMatch(a, b) {
    return a.grossMonthlyOre === b.grossMonthlyOre &&
      a.income3yOre === b.income3yOre &&
      a.membershipYears === b.membershipYears &&
      a.workedHoursHund === b.workedHoursHund &&
      a.plannedMonths === b.plannedMonths &&
      Boolean(a.availableForWork) === Boolean(b.availableForWork);
  }

  let invalidScenarioHashReason = null;

  function readScenarioHash() {
    const parsed = parseScenarioHash(location.hash);
    if (parsed === null) {
      invalidScenarioHashReason = null;
      return null;
    }
    if (!parsed.ok) {
      invalidScenarioHashReason = parsed.reason || 'invalid-hash';
      return null;
    }
    invalidScenarioHashReason = null;
    return parsed.state;
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'dk-dagpenge',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: readScenarioHash,
    isLawReviewDue,
    inputs: [
      {
        id: 'grossMonthlyInput',
        field: 'grossMonthlyOre',
        parse: raw => parseMinorStrict(raw, { minMinor: 0, maxMinor: MAX_GROSS_MONTHLY_ORE }),
        formatDisplay: val => formatMinorForInput(val),
        formatFocus: val => formatMinorForInput(val),
        stepDownId: 'grossMonthlyDown',
        stepUpId: 'grossMonthlyUp',
        stepDelta: 100000,
        stepMin: 0,
        stepMax: MAX_GROSS_MONTHLY_ORE
      },
      {
        id: 'income3yInput',
        field: 'income3yOre',
        parse: raw => parseMinorStrict(raw, { minMinor: 0, maxMinor: MAX_INCOME_3Y_ORE }),
        formatDisplay: val => formatMinorForInput(val),
        formatFocus: val => formatMinorForInput(val),
        stepDownId: 'income3yDown',
        stepUpId: 'income3yUp',
        stepDelta: 5000000,
        stepMin: 0,
        stepMax: MAX_INCOME_3Y_ORE
      },
      {
        id: 'membershipInput',
        field: 'membershipYears',
        parse: raw => parseBoundedIntStrict(raw, { min: 0, max: MAX_MEMBERSHIP_YEARS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'membershipDown',
        stepUpId: 'membershipUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_MEMBERSHIP_YEARS
      },
      {
        id: 'workedHoursInput',
        field: 'workedHoursHund',
        parse: raw => parseMinorStrict(raw, { minMinor: 0, maxMinor: MONTHLY_HOURS_HUND }),
        formatDisplay: val => formatMinorForInput(val),
        formatFocus: val => formatMinorForInput(val),
        stepDownId: 'workedHoursDown',
        stepUpId: 'workedHoursUp',
        stepDelta: 1000,
        stepMin: 0,
        stepMax: MONTHLY_HOURS_HUND
      },
      {
        id: 'plannedMonthsInput',
        field: 'plannedMonths',
        parse: raw => parseBoundedIntStrict(raw, { min: 1, max: MAX_PLANNED_MONTHS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'monthsDown',
        stepUpId: 'monthsUp',
        stepDelta: 1,
        stepMin: 1,
        stepMax: MAX_PLANNED_MONTHS
      }
    ],
    renderView({ state, drafts, hasDraftError, t, lang }) {
      const uiLang = lang === 'en' ? 'en' : 'da';
      const draftKeys = Object.keys(drafts);
      for (const [presetKey, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) {
          const active = !invalidScenarioHashReason && draftKeys.length === 0 && statesMatch(state, SCENARIO_PRESETS[presetKey]);
          btn.setAttribute('aria-pressed', String(active));
        }
      }

      const avBtn = el('availableBtn');
      if (avBtn) {
        avBtn.setAttribute('aria-pressed', String(Boolean(state.availableForWork)));
      }

      const capBtn = el('setCapBtn');
      if (capBtn) {
        const hasUnrelatedDraft = draftKeys.some(k => k !== 'grossMonthlyOre');
        const alreadyCap = !invalidScenarioHashReason && !Object.hasOwn(drafts, 'grossMonthlyOre') &&
          state.grossMonthlyOre === 3232000;
        capBtn.disabled = hasUnrelatedDraft || alreadyCap;
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('heroBenefitOut');
      const b1Fill = el('barTier1Fill');
      const bOrdFill = el('barOrdFill');
      const bMaxTFill = el('barMaxTillagFill');
      const bMaxSFill = el('barMaxStdFill');
      const b1Val = el('barTier1Val');
      const bOrdVal = el('barOrdVal');
      const totalOut = el('totalOut');
      const tillagOut = el('tillagOut');
      const suppOut = el('supplerendeOut');

      const retractAllOutputs = errMsg => {
        heroOut.classList.remove('muted-hero');
        b1Fill.classList.remove('is-winner');
        bOrdFill.classList.remove('is-winner');
        bMaxTFill.classList.remove('is-winner');
        bMaxSFill.classList.remove('is-winner');
        b1Val.classList.remove('accent-text');
        bOrdVal.classList.remove('accent-text');
        totalOut.classList.remove('accent-text');
        tillagOut.classList.remove('accent-text');
        suppOut.classList.remove('accent-text', 'negative-text');
        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        b1Fill.style.width = '0%';
        bOrdFill.style.width = '0%';
        bMaxTFill.style.width = '0%';
        bMaxSFill.style.width = '0%';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      };

      if (invalidScenarioHashReason) {
        if (existingErr) existingErr.remove();
        return retractAllOutputs(t.invalidHashHint);
      }

      const res = evaluateRuntimeWithDrafts(state, drafts);

      if (!res.ok || (hasDraftError && draftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0.00';
        const maxAttr = badInput?.dataset.max || '';
        let errMsg = t.invalidDkkFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);
        if (res.status === 'notApplicable') errMsg = t.dateNotApplicableHint;
        else if (res.errorKind === 'hours') errMsg = t.invalidHoursFmt;
        else if (res.errorKind === 'years') errMsg = t.invalidYearsFmt;
        else if (res.errorKind === 'months') errMsg = t.invalidMonthsFmt;

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }
        return retractAllOutputs(errMsg);
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const t1PayStr = fmtDkkOre(res.tier1PayableMonthlyOre, uiLang, 0);
      const ordPayStr = fmtDkkOre(res.ordinaryPayableMonthlyOre, uiLang, 0);
      const suppPayStr = fmtDkkOre(res.supplementPayableMonthlyOre, uiLang, 0);
      const t1HrStr = fmtDkkOre(res.tier1HourlyOre, uiLang, 2);
      const ordHrStr = fmtDkkOre(res.ordinaryHourlyOre, uiLang, 2);
      const totalStr = fmtDkkOre(res.totalBenefitOre, uiLang, 0);
      const avgStr = fmtDkkOre(res.avgMonthlyPayableOre, uiLang, 0);
      const gainStr = fmtDkkOre(res.totalTillagGainOre, uiLang, 0);
      const signedGainStr = fmtSignedDkkOre(res.totalTillagGainOre, uiLang, 0);
      const workedStr = fmtHoursHund(res.workedHoursHund, uiLang);
      const payHoursStr = fmtHoursHund(res.payableHoursHund, uiLang);
      const rawRemStr = fmtHoursHund(res.rawRemainingHoursHund, uiLang);
      const totalHoursStr = fmtHoursHund(res.totalPayableHoursHund, uiLang);
      const suppHoursStr = fmtHoursHund(res.supplementHoursHund, uiLang);

      el('barTier1Label').textContent = res.tillagEligible && res.supplementMonthlyOre > 0
        ? t.barTier1Label
        : t.barTier1StdLabel;

      // Hero section
      if (!res.eligible) {
        pill.dataset.status = 'warn';
        pill.textContent = t.statusIneligible;
        heroOut.classList.add('muted-hero');
        heroOut.textContent = t.heroIneligible;
        el('heroSubOut').textContent = !res.availableForWork
          ? t.heroSubIneligibleAvail
          : (!res.membershipStdMet ? t.heroSubIneligibleMem : t.heroSubIneligibleInc);
      } else if (res.minPayoutBlocked) {
        pill.dataset.status = 'warn';
        pill.textContent = t.statusMinRuleZero;
        heroOut.classList.add('muted-hero');
        heroOut.textContent = t.heroMinRuleBlocked;
        el('heroSubOut').textContent = t.heroSubMinRuleFmt.replaceAll('{rem}', rawRemStr);
      } else {
        pill.dataset.status = 'ok';
        if (res.isPartTime) {
          pill.textContent = t.statusSupplerende.replaceAll('{hours}', payHoursStr);
        } else if (res.atCombinedCap) {
          pill.textContent = t.statusTillagCap;
        } else if (res.supplementMonthlyOre > 0) {
          pill.textContent = t.statusTillagPartial;
        } else if (res.atStdCap) {
          pill.textContent = t.statusStdCap;
        } else {
          pill.textContent = t.statusStdBelow;
        }
        heroOut.classList.remove('muted-hero');
        heroOut.textContent = t.heroRateFmt.replaceAll('{rate}', t1PayStr);
        el('heroSubOut').textContent = res.supplementPayableMonthlyOre > 0
          ? t.heroSubTillagFmt
              .replaceAll('{total}', totalStr)
              .replaceAll('{months}', String(res.payableMonths))
              .replaceAll('{t1}', t1PayStr)
              .replaceAll('{t1h}', t1HrStr)
              .replaceAll('{ord}', ordPayStr)
              .replaceAll('{ordh}', ordHrStr)
          : t.heroSubStdFmt
              .replaceAll('{total}', totalStr)
              .replaceAll('{months}', String(res.payableMonths))
              .replaceAll('{ord}', ordPayStr)
              .replaceAll('{ordh}', ordHrStr)
              .replaceAll('{hours}', payHoursStr);
      }

      // 4-bar visual comparison
      const maxBar = COMBINED_MAX_MONTHLY_ORE;
      const calcWidth = v => (v > 0 ? Math.min(100, Math.max(4, (v / maxBar) * 100)) : 0);

      b1Fill.style.width = `${calcWidth(res.tier1PayableMonthlyOre).toFixed(1)}%`;
      bOrdFill.style.width = `${calcWidth(res.ordinaryPayableMonthlyOre).toFixed(1)}%`;
      bMaxTFill.style.width = '100%';
      bMaxSFill.style.width = `${((STD_MAX_MONTHLY_ORE / maxBar) * 100).toFixed(1)}%`;

      const activePay = res.eligible && !res.minPayoutBlocked && res.tier1PayableMonthlyOre > 0;
      b1Fill.classList.toggle('is-winner', activePay);
      bOrdFill.classList.remove('is-winner');
      bMaxTFill.classList.remove('is-winner');
      bMaxSFill.classList.remove('is-winner');
      b1Val.classList.toggle('accent-text', activePay);
      bOrdVal.classList.remove('accent-text');

      b1Val.textContent = t1PayStr;
      bOrdVal.textContent = ordPayStr;
      el('barMaxTillagVal').textContent = fmtDkkOre(COMBINED_MAX_MONTHLY_ORE, uiLang, 0);
      el('barMaxStdVal').textContent = fmtDkkOre(STD_MAX_MONTHLY_ORE, uiLang, 0);

      // KPI 1: Total Dagpenge
      totalOut.classList.toggle('accent-text', activePay);
      totalOut.textContent = totalStr;
      el('totalSub').textContent = activePay
        ? (res.isSupplerende30WeekCapped
            ? t.kpiTotalCappedSubFmt
                .replaceAll('{avg}', avgStr)
                .replaceAll('{totalHours}', totalHoursStr)
            : t.kpiTotalSubFmt
                .replaceAll('{months}', String(res.payableMonths))
                .replaceAll('{avg}', avgStr)
                .replaceAll('{totalHours}', totalHoursStr))
        : t.kpiTotalZeroSub;

      // KPI 2: Beskæftigelsestillæg
      const hasTillag = activePay && res.totalTillagGainOre > 0;
      tillagOut.classList.toggle('accent-text', hasTillag);
      tillagOut.textContent = hasTillag ? signedGainStr : fmtDkkOre(0, uiLang, 0);
      el('tillagSub').textContent = hasTillag
        ? t.kpiTillagSubFmt.replaceAll('{mo}', suppPayStr).replaceAll('{gain}', gainStr)
        : t.kpiTillagIneligibleSub;

      // KPI 3: Supplerende hours / month
      suppOut.classList.toggle('accent-text', activePay && res.isPartTime);
      suppOut.classList.toggle('negative-text', res.minPayoutBlocked);
      suppOut.textContent = t.kpiSupplerendeHoursFmt.replaceAll('{hours}', payHoursStr);
      if (res.minPayoutBlocked) {
        el('supplerendeSub').textContent = t.kpiSupplerendeBlockedSubFmt.replaceAll('{rem}', rawRemStr);
      } else if (res.isPartTime && res.eligible) {
        el('supplerendeSub').textContent = t.kpiSupplerendePartSubFmt
          .replaceAll('{worked}', workedStr)
          .replaceAll('{hours}', payHoursStr);
      } else {
        el('supplerendeSub').textContent = t.kpiSupplerendeFullSub;
      }

      // Insight banner
      if (!res.eligible) {
        banner.dataset.tone = 'info';
        banner.textContent = !res.availableForWork
          ? t.insightIneligibleAvail
          : (!res.membershipStdMet ? t.insightIneligibleMem : t.insightIneligibleInc);
      } else if (res.minPayoutBlocked) {
        banner.dataset.tone = 'warn';
        banner.textContent = t.insightMinRuleFmt
          .replaceAll('{worked}', workedStr)
          .replaceAll('{rem}', rawRemStr);
      } else if (res.isSupplerende30WeekCapped) {
        banner.dataset.tone = 'warn';
        banner.textContent = t.insightSupplerendeCappedFmt
          .replaceAll('{worked}', workedStr)
          .replaceAll('{hours}', payHoursStr)
          .replaceAll('{months}', String(res.payableMonths))
          .replaceAll('{totalHours}', totalHoursStr)
          .replaceAll('{total}', totalStr)
          .replaceAll('{suppHours}', suppHoursStr);
      } else if (res.isPartTime) {
        banner.dataset.tone = 'info';
        banner.textContent = t.insightSupplerendeFmt
          .replaceAll('{worked}', workedStr)
          .replaceAll('{hours}', payHoursStr)
          .replaceAll('{suppHours}', suppHoursStr)
          .replaceAll('{t1}', t1PayStr)
          .replaceAll('{ord}', ordPayStr);
      } else if (res.supplementMonthlyOre > 0) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightTillagFmt
          .replaceAll('{t1}', t1PayStr)
          .replaceAll('{ord}', ordPayStr)
          .replaceAll('{months}', String(res.payableMonths))
          .replaceAll('{gain}', gainStr);
      } else {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightStdFmt
          .replaceAll('{ord}', ordPayStr)
          .replaceAll('{ordh}', ordHrStr)
          .replaceAll('{total}', totalStr)
          .replaceAll('{months}', String(res.payableMonths));
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, t, lang, includePrivateScenario, isShareAction }) {
      const uiLang = lang === 'en' ? 'en' : 'da';
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy: zero personal salary/income/hours or #-hash unless explicitly opted in!
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const statusTxt = !res.eligible
        ? t.statusIneligible
        : (res.minPayoutBlocked ? t.statusMinRuleZero : (res.tillagEligible ? t.statusTillagCap : t.statusStdCap));
      const baseSummary = t.summaryTemplate
        .replaceAll('{gross}', fmtDkkOre(res.grossMonthlyOre, uiLang, 0))
        .replaceAll('{inc3y}', fmtDkkOre(res.income3yOre, uiLang, 0))
        .replaceAll('{years}', String(res.membershipYears))
        .replaceAll('{worked}', fmtHoursHund(res.workedHoursHund, uiLang))
        .replaceAll('{hours}', fmtHoursHund(res.payableHoursHund, uiLang))
        .replaceAll('{status}', statusTxt)
        .replaceAll('{t1}', fmtDkkOre(res.tier1PayableMonthlyOre, uiLang, 0))
        .replaceAll('{t1h}', fmtDkkOre(res.tier1HourlyOre, uiLang, 2))
        .replaceAll('{ord}', fmtDkkOre(res.ordinaryPayableMonthlyOre, uiLang, 0))
        .replaceAll('{ordh}', fmtDkkOre(res.ordinaryHourlyOre, uiLang, 2))
        .replaceAll('{months}', String(res.payableMonths))
        .replaceAll('{total}', fmtDkkOre(res.totalBenefitOre, uiLang, 0))
        .replaceAll('{gain}', fmtDkkOre(res.totalTillagGainOre, uiLang, 0));

      const summary = res.isSupplerende30WeekCapped
        ? `${baseSummary}\n${t.summaryCappedNote.replaceAll('{totalHours}', fmtHoursHund(res.totalPayableHoursHund, uiLang))}`
        : baseSummary;

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, t }) {
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: 'Prior Gross Monthly Salary' }, { kind: 'validated-number', minor: BigInt(res.grossMonthlyOre), digits: 2 }, { kind: 'text', value: 'DKK/month (incl. AM-bidrag)' }],
        [{ kind: 'text', value: '3-Year Countable Work Income' }, { kind: 'validated-number', minor: BigInt(res.income3yOre), digits: 2 }, { kind: 'text', value: 'DKK (≥294,948 std; ≥589,896 tillæg in 2027)' }],
        [{ kind: 'text', value: 'Uninterrupted A-kasse Membership' }, { kind: 'validated-number', minor: BigInt(res.membershipYears), digits: 0 }, { kind: 'text', value: 'years (≥1 std; ≥4 tillæg)' }],
        [{ kind: 'text', value: 'Part-Time Worked Hours / Month' }, { kind: 'validated-number', minor: BigInt(res.workedHoursHund), digits: 2 }, { kind: 'text', value: 'hours/month (max 145.53 for payout)' }],
        [{ kind: 'text', value: 'Payable Dagpenge Hours / Month' }, { kind: 'validated-number', minor: BigInt(res.payableHoursHund), digits: 2 }, { kind: 'text', value: 'hours/month (160.33 - worked; min 14.80)' }],
        [{ kind: 'text', value: 'Eligible for Dagpenge' }, { kind: 'text', value: res.eligible ? 'true' : 'false' }, { kind: 'text', value: 'boolean' }],
        [{ kind: 'text', value: 'Eligible for Beskæftigelsestillæg' }, { kind: 'text', value: res.tillagEligible ? 'true' : 'false' }, { kind: 'text', value: 'boolean (first 3 mo / 481 h)' }],
        [{ kind: 'text', value: 'Months 1-3 Payable Rate' }, { kind: 'validated-number', minor: BigInt(res.tier1PayableMonthlyOre), digits: 2 }, { kind: 'text', value: 'DKK/month gross (2027 max 26,761)' }],
        [{ kind: 'text', value: 'Months 4+ Ordinary Payable Rate' }, { kind: 'validated-number', minor: BigInt(res.ordinaryPayableMonthlyOre), digits: 2 }, { kind: 'text', value: 'DKK/month gross (2027 max 22,515)' }],
        [{ kind: 'text', value: 'Months 1-3 Hourly Rate' }, { kind: 'validated-number', minor: BigInt(res.tier1HourlyOre), digits: 2 }, { kind: 'text', value: 'DKK/hour (160.33 h/mo)' }],
        [{ kind: 'text', value: 'Ordinary Hourly Rate' }, { kind: 'validated-number', minor: BigInt(res.ordinaryHourlyOre), digits: 2 }, { kind: 'text', value: 'DKK/hour (160.33 h/mo)' }],
        [{ kind: 'text', value: 'Payable Months Claimed' }, { kind: 'validated-number', minor: BigInt(res.payableMonths), digits: 0 }, { kind: 'text', value: 'months (max 24 / 3,848 h quota)' }],
        [{ kind: 'text', value: 'Estimated Total Dagpenge' }, { kind: 'validated-number', minor: BigInt(res.totalBenefitOre), digits: 2 }, { kind: 'text', value: 'DKK gross (A-skat liable; 0% AM-bidrag)' }],
        [{ kind: 'text', value: 'Total Beskæftigelsestillæg Gain' }, { kind: 'validated-number', minor: BigInt(res.totalTillagGainOre), digits: 2 }, { kind: 'text', value: 'DKK gross' }]
      ];
    }
  });

  // R266 retraction on hashchange when present-but-invalid hash arrives
  window.addEventListener('hashchange', () => {
    const parsed = parseScenarioHash(location.hash);
    if (parsed === null) {
      if (invalidScenarioHashReason) {
        invalidScenarioHashReason = null;
        workbench.render();
      }
      return;
    }
    if (!parsed.ok) {
      invalidScenarioHashReason = parsed.reason || 'invalid-hash';
      workbench.render();
    } else {
      invalidScenarioHashReason = null;
    }
  });

  const clearInvalidHashOnInteraction = () => {
    if (!invalidScenarioHashReason) return;
    invalidScenarioHashReason = null;
    workbench.render();
  };
  for (const inputId of ['grossMonthlyInput', 'income3yInput', 'membershipInput', 'workedHoursInput', 'plannedMonthsInput']) {
    const inp = el(inputId);
    if (inp) inp.addEventListener('input', clearInvalidHashOnInteraction);
  }
  for (const btnId of ['grossMonthlyDown', 'grossMonthlyUp', 'income3yDown', 'income3yUp', 'membershipDown', 'membershipUp', 'workedHoursDown', 'workedHoursUp', 'monthsDown', 'monthsUp', 'resetBtn']) {
    const b = el(btnId);
    if (b) b.addEventListener('click', clearInvalidHashOnInteraction, true);
  }

  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      invalidScenarioHashReason = null;
      workbench.applyExternalState(SCENARIO_PRESETS[presetKey], {
        persist: true,
        pushToHistory: true,
        historyLabel: `preset-${presetKey}`
      });
    };
  }

  const avBtn = el('availableBtn');
  if (avBtn) {
    avBtn.onclick = () => {
      invalidScenarioHashReason = null;
      const cur = workbench.getState();
      workbench.applyMutation({
        patch: { availableForWork: !cur.availableForWork },
        mergeKey: 'toggle-available'
      });
    };
  }

  const capBtn = el('setCapBtn');
  if (capBtn) {
    capBtn.onclick = () => {
      if (capBtn.disabled) return;
      const drafts = workbench.getDrafts();
      if (Object.keys(drafts).some(k => k !== 'grossMonthlyOre')) return;
      invalidScenarioHashReason = null;
      if (document.activeElement && document.activeElement.id === 'grossMonthlyInput') {
        document.activeElement.blur();
      }
      workbench.applyMutation({
        patch: { grossMonthlyOre: 3232000 },
        clearFieldDrafts: ['grossMonthlyOre'],
        mergeKey: 'set-cap-32320'
      });
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = dkCalcMod;
}
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
