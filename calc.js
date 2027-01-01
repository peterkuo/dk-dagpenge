'use strict';

// Single-source-of-truth adapter delegating all Denmark A-kasse Dagpenge (2027 active; 2026 historical)
// STAR / borger.dk exact DKK øre & hundredths-of-hour BigInt calculations
// to calculator-kit + descriptor.
const DkDagpengeCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const DK_PARAMS = DESCRIPTOR.params.dk2027;

const LAW_META = Object.freeze({
  region: 'DK',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Europe/Copenhagen',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MAX_GROSS_MONTHLY_ORE = Number(DK_PARAMS.maxGrossMonthlyOre);
const MAX_INCOME_3Y_ORE = Number(DK_PARAMS.maxIncome3yOre);
const MAX_MEMBERSHIP_YEARS = Number(DK_PARAMS.maxMembershipYears);
const MONTHLY_HOURS_HUND = Number(DK_PARAMS.monthlyHoursHund);
const MIN_PAYOUT_HOURS_HUND = Number(DK_PARAMS.minPayoutHoursHund);
const MAX_PLANNED_MONTHS = Number(DK_PARAMS.maxPlannedMonths);
const STD_MAX_MONTHLY_ORE = Number(DK_PARAMS.stdMaxMonthlyDkk) * 100;
const TILLAG_MAX_MONTHLY_ORE = Number(DK_PARAMS.tillagMaxMonthlyDkk) * 100;
const COMBINED_MAX_MONTHLY_ORE = Number(DK_PARAMS.combinedMaxMonthlyDkk) * 100;
const INDKOMSTKRAV_STD_ORE = Number(DK_PARAMS.indkomstkravStdOre);
const INDKOMSTKRAV_TILLAG_ORE = Number(DK_PARAMS.indkomstkravTillagOre);

const DEFAULT_STATE = Object.freeze({
  grossMonthlyOre: 3500000,
  income3yOre: 60000000,
  membershipYears: 5,
  workedHoursHund: 0,
  plannedMonths: 6,
  availableForWork: true
});

const SCENARIO_PRESETS = Object.freeze({
  maxTillag: DEFAULT_STATE,
  stdCap: Object.freeze({
    grossMonthlyOre: 2800000,
    income3yOre: 40000000,
    membershipYears: 2,
    workedHoursHund: 0,
    plannedMonths: 6,
    availableForWork: true
  }),
  supplerende: Object.freeze({
    grossMonthlyOre: 3500000,
    income3yOre: 60000000,
    membershipYears: 5,
    workedHoursHund: 8000,
    plannedMonths: 6,
    availableForWork: true
  }),
  minRuleZero: Object.freeze({
    grossMonthlyOre: 3500000,
    income3yOre: 60000000,
    membershipYears: 5,
    workedHoursHund: 14600,
    plannedMonths: 3,
    availableForWork: true
  })
});

function resolveLocaleTag(lang) {
  return lang === 'en' ? 'en-GB' : 'da-DK';
}

function assertFiniteNumber(val, fnName) {
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    throw new TypeError(`${fnName} requires a finite number`);
  }
}

// Sign-after-rounding DKK formatter (whole DKK by default for STAR monthly rates, or 2 decimals for hourly).
function fmtDkk(n, lang = 'da', decimals = 0) {
  assertFiniteNumber(n, 'fmtDkk');
  const num = n;
  const factor = 10 ** decimals;
  const roundedMag = Math.round(Math.abs(num) * factor);
  const neg = num < 0 && roundedMag > 0 ? '−' : '';
  const absVal = roundedMag / factor;
  const formatted = new Intl.NumberFormat(resolveLocaleTag(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(absVal);
  return lang === 'en' ? `${neg}${formatted} DKK` : `${neg}${formatted} kr.`;
}

function fmtSignedDkk(n, lang = 'da', decimals = 0) {
  assertFiniteNumber(n, 'fmtSignedDkk');
  const num = n;
  const factor = 10 ** decimals;
  const roundedMag = Math.round(Math.abs(num) * factor);
  const sign = roundedMag === 0 ? '' : (num > 0 ? '+' : '−');
  const absVal = roundedMag / factor;
  const formatted = new Intl.NumberFormat(resolveLocaleTag(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(absVal);
  return lang === 'en' ? `${sign}${formatted} DKK` : `${sign}${formatted} kr.`;
}

function fmtDkkOre(ore, lang = 'da', decimals = 0) {
  assertFiniteNumber(ore, 'fmtDkkOre');
  return fmtDkk(ore / 100, lang, decimals);
}

function fmtSignedDkkOre(ore, lang = 'da', decimals = 0) {
  assertFiniteNumber(ore, 'fmtSignedDkkOre');
  return fmtSignedDkk(ore / 100, lang, decimals);
}

function fmtHoursHund(hund, lang = 'da') {
  assertFiniteNumber(hund, 'fmtHoursHund');
  const val = hund / 100;
  return new Intl.NumberFormat(resolveLocaleTag(lang), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(val);
}

function fmtPctBps(bps, lang = 'da') {
  assertFiniteNumber(bps, 'fmtPctBps');
  const rounded = Math.round(bps);
  const absBps = Math.abs(rounded);
  const sign = rounded < 0 && absBps > 0 ? '−' : '';
  const dec = lang === 'en' ? '.' : ',';
  const whole = Math.floor(absBps / 100);
  const frac = String(absBps % 100).padStart(2, '0');
  return `${sign}${whole}${dec}${frac}%`;
}

function formatMinorForInput(minor) {
  if (typeof minor !== 'number' || !Number.isSafeInteger(minor)) {
    throw new TypeError('formatMinorForInput requires a safe integer');
  }
  return CK.formatMinorToDecimalString(BigInt(minor), 2, '.');
}

// Strict decimal parser (2 fractional digits, dot decimal, no grouping commas, no negatives).
function parseMinorStrict(raw, { minMinor = 0, maxMinor = MAX_GROSS_MONTHLY_ORE } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',')) {
    return { ok: false, status: 'invalid', reason: 'comma-not-allowed', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(minMinor),
    max: BigInt(maxMinor)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function parseBoundedIntStrict(raw, { min = 0, max = MAX_MEMBERSHIP_YEARS } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (!/^\d+$/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'not-integer', value: null };
  }
  const n = Number(trimmed);
  if (!Number.isSafeInteger(n) || n < min || n > max) {
    return { ok: false, status: 'outOfRange', reason: 'int-out-of-range', value: null };
  }
  return { ok: true, status: 'ok', reason: null, value: n };
}

function normalizeStateRuntime(raw) {
  const checked = validateRuntimeStateStrict(raw);
  if (!checked.ok) {
    throw new RangeError(`Invalid runtime state (${checked.errorField}: ${checked.reason})`);
  }
  return checked.state;
}

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze([
  'grossMonthlyOre',
  'income3yOre',
  'membershipYears',
  'workedHoursHund',
  'plannedMonths',
  'availableForWork'
]);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'grossMonthlyOre',
  'income3yOre',
  'membershipYears',
  'workedHoursHund',
  'plannedMonths'
]);

function validateRuntimeStateStrict(state) {
  if (state === null || typeof state !== 'object' || Array.isArray(state)) {
    return { ok: false, errorField: 'state', reason: 'state-not-object' };
  }
  for (const k of Object.keys(state)) {
    if (!RUNTIME_STATE_ALLOWED_KEYS.includes(k)) {
      return { ok: false, errorField: k, reason: `unknown-state-key-${k}` };
    }
  }
  const intSpecs = [
    ['grossMonthlyOre', 0, MAX_GROSS_MONTHLY_ORE],
    ['income3yOre', 0, MAX_INCOME_3Y_ORE],
    ['membershipYears', 0, MAX_MEMBERSHIP_YEARS],
    ['workedHoursHund', 0, MONTHLY_HOURS_HUND],
    ['plannedMonths', 1, MAX_PLANNED_MONTHS]
  ];
  const clean = { ...DEFAULT_STATE };
  for (const [k, min, max] of intSpecs) {
    if (!Object.hasOwn(state, k)) continue;
    const v = state[k];
    if (typeof v !== 'number' || !Number.isSafeInteger(v)) {
      return { ok: false, errorField: k, reason: `invalid-state-${k}` };
    }
    if (v < min || v > max) {
      return { ok: false, errorField: k, reason: `range-state-${k}` };
    }
    clean[k] = v;
  }
  if (Object.hasOwn(state, 'availableForWork')) {
    if (typeof state.availableForWork !== 'boolean') {
      return { ok: false, errorField: 'availableForWork', reason: 'invalid-state-availableForWork' };
    }
    clean.availableForWork = state.availableForWork;
  }
  return { ok: true, state: clean };
}

function encodeScenarioHash(cleanState) {
  const checked = validateRuntimeStateStrict(cleanState);
  if (!checked.ok) {
    throw new RangeError(`Invalid scenario state (${checked.errorField}: ${checked.reason})`);
  }
  const s = checked.state;
  const p = new URLSearchParams({
    gm: String(s.grossMonthlyOre),
    i3: String(s.income3yOre),
    my: String(s.membershipYears),
    wh: String(s.workedHoursHund),
    pm: String(s.plannedMonths),
    av: s.availableForWork ? '1' : '0'
  });
  return '#' + p.toString();
}

const SCENARIO_HASH_KEYS = Object.freeze(['gm', 'i3', 'my', 'wh', 'pm', 'av']);

// Distinguishes:
// - null: no hash present ("", "#", whitespace-only)
// - { ok: true, state }: valid scenario hash
// - { ok: false, invalidHash: true, reason }: ANY present-but-invalid hash (including pure unknown #x=1) -> R266 retraction!
function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!raw.trim()) return null;
  let p;
  try {
    p = new URLSearchParams(raw);
  } catch {
    return { ok: false, invalidHash: true, reason: 'malformed-hash' };
  }

  // Strictly reject ANY unknown key (including pure unknown hashes like #x=1) and duplicate keys
  const seenKeys = new Set();
  for (const k of p.keys()) {
    if (!SCENARIO_HASH_KEYS.includes(k)) {
      return { ok: false, invalidHash: true, reason: `unknown-hash-key-${k}` };
    }
    if (seenKeys.has(k) || p.getAll(k).length > 1) {
      return { ok: false, invalidHash: true, reason: `duplicate-hash-key-${k}` };
    }
    seenKeys.add(k);
  }
  if (seenKeys.size === 0) return null;

  const parseParam = (key, min, max, fallback) => {
    if (!p.has(key)) return { ok: true, value: fallback };
    const v = p.get(key);
    if (v === null || !/^\d+$/.test(v)) return { ok: false, reason: `invalid-hash-${key}` };
    const n = Number(v);
    if (!Number.isSafeInteger(n) || n < min || n > max) return { ok: false, reason: `range-hash-${key}` };
    return { ok: true, value: n };
  };

  const gm = parseParam('gm', 0, MAX_GROSS_MONTHLY_ORE, DEFAULT_STATE.grossMonthlyOre);
  const i3 = parseParam('i3', 0, MAX_INCOME_3Y_ORE, DEFAULT_STATE.income3yOre);
  const my = parseParam('my', 0, MAX_MEMBERSHIP_YEARS, DEFAULT_STATE.membershipYears);
  const wh = parseParam('wh', 0, MONTHLY_HOURS_HUND, DEFAULT_STATE.workedHoursHund);
  const pm = parseParam('pm', 1, MAX_PLANNED_MONTHS, DEFAULT_STATE.plannedMonths);

  for (const res of [gm, i3, my, wh, pm]) {
    if (!res.ok) return { ok: false, invalidHash: true, reason: res.reason };
  }

  let avVal = DEFAULT_STATE.availableForWork;
  if (p.has('av')) {
    const rawAv = p.get('av');
    if (rawAv !== '0' && rawAv !== '1') {
      return { ok: false, invalidHash: true, reason: 'invalid-hash-av' };
    }
    avVal = rawAv === '1';
  }

  return {
    ok: true,
    invalidHash: false,
    state: {
      grossMonthlyOre: gm.value,
      income3yOre: i3.value,
      membershipYears: my.value,
      workedHoursHund: wh.value,
      plannedMonths: pm.value,
      availableForWork: avVal
    }
  };
}

function validateExplicitEvaluationDate(val) {
  if (typeof val !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val);
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    grossMonthlyOre: intOut('checkedGrossMonthlyOre'),
    income3yOre: intOut('checkedIncome3yOre'),
    membershipYears: intOut('checkedMembershipYears'),
    workedHoursHund: intOut('checkedWorkedHoursHund'),
    plannedMonths: intOut('checkedPlannedMonths'),
    availableForWork: Boolean(cleanState.availableForWork),
    membershipStdMet: Boolean(out.membershipStdMet),
    incomeStdMet: Boolean(out.incomeStdMet),
    eligible: Boolean(out.eligible),
    membershipTillagMet: Boolean(out.membershipTillagMet),
    incomeTillagMet: Boolean(out.incomeTillagMet),
    tillagEligible: Boolean(out.tillagEligible),
    ordinaryMonthlyOre: intOut('ordinaryMonthlyOre'),
    supplementMonthlyOre: intOut('supplementMonthlyOre'),
    tier1MonthlyOre: intOut('tier1MonthlyOre'),
    tier1HourlyOre: intOut('tier1HourlyOre'),
    ordinaryHourlyOre: intOut('ordinaryHourlyOre'),
    isPartTime: Boolean(out.isPartTime),
    rawRemainingHoursHund: intOut('rawRemainingHoursHund'),
    meetsMinPayoutRule: Boolean(out.meetsMinPayoutRule),
    minPayoutBlocked: Boolean(out.minPayoutBlocked),
    payableHoursHund: intOut('payableHoursHund'),
    tier1PayableMonthlyOre: intOut('tier1PayableMonthlyOre'),
    ordinaryPayableMonthlyOre: intOut('ordinaryPayableMonthlyOre'),
    supplementPayableMonthlyOre: intOut('supplementPayableMonthlyOre'),
    payableMonths: intOut('payableMonths'),
    tier1Months: intOut('tier1Months'),
    tier2Months: intOut('tier2Months'),
    tier1TotalOre: intOut('tier1TotalOre'),
    tier2TotalOre: intOut('tier2TotalOre'),
    totalBenefitOre: intOut('totalBenefitOre'),
    totalWithoutTillagOre: intOut('totalWithoutTillagOre'),
    totalTillagGainOre: intOut('totalTillagGainOre'),
    totalPayableHoursHund: intOut('totalPayableHoursHund'),
    supplementHoursHund: intOut('supplementHoursHund'),
    ordinaryHoursHund: intOut('ordinaryHoursHund'),
    isSupplerende30WeekCapped: Boolean(out.isSupplerende30WeekCapped),
    avgMonthlyPayableOre: intOut('avgMonthlyPayableOre'),
    tier1ReplacementBps: intOut('tier1ReplacementBps'),
    atStdCap: Boolean(out.atStdCap),
    atCombinedCap: Boolean(out.atCombinedCap)
  };
}

const MINOR_FIELD_SPECS = Object.freeze([
  { key: 'grossMonthlyOre', majorKey: 'grossMonthlyDkk', domId: 'grossMonthlyInput', kind: 'dkk', min: 0, max: MAX_GROSS_MONTHLY_ORE },
  { key: 'income3yOre', majorKey: 'income3yDkk', domId: 'income3yInput', kind: 'dkk', min: 0, max: MAX_INCOME_3Y_ORE },
  { key: 'workedHoursHund', majorKey: 'workedHoursMonth', domId: 'workedHoursInput', kind: 'hours', min: 0, max: MONTHLY_HOURS_HUND }
]);

const INT_FIELD_SPECS = Object.freeze([
  { key: 'membershipYears', domId: 'membershipInput', kind: 'years', min: 0, max: MAX_MEMBERSHIP_YEARS },
  { key: 'plannedMonths', domId: 'plannedMonthsInput', kind: 'months', min: 1, max: MAX_PLANNED_MONTHS }
]);

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  if (options !== null && options !== undefined && typeof options !== 'object') {
    return {
      ok: false,
      status: 'invalid',
      errorDomId: null,
      errorKind: 'options',
      errorField: 'options',
      reason: 'options-not-object',
      actionsAllowed: false,
      snapshot: null,
      dateCtx: null
    };
  }
  if (options && Object.hasOwn(options, 'evaluationDate')) {
    if (!validateExplicitEvaluationDate(options.evaluationDate)) {
      return {
        ok: false,
        status: 'invalid',
        errorDomId: null,
        errorKind: 'date',
        errorField: 'evaluationDate',
        reason: 'invalid-evaluation-date',
        actionsAllowed: false,
        snapshot: null,
        dateCtx: null
      };
    }
  }
  if (drafts === null || typeof drafts !== 'object' || Array.isArray(drafts)) {
    return {
      ok: false,
      status: 'invalid',
      errorDomId: null,
      errorKind: 'drafts',
      errorField: 'drafts',
      reason: 'drafts-not-object',
      actionsAllowed: false,
      snapshot: null,
      dateCtx: null
    };
  }
  for (const dk of Object.keys(drafts)) {
    if (!RUNTIME_DRAFT_ALLOWED_KEYS.includes(dk)) {
      return {
        ok: false,
        status: 'invalid',
        errorDomId: null,
        errorKind: 'drafts',
        errorField: dk,
        reason: `unknown-draft-key-${dk}`,
        actionsAllowed: false,
        snapshot: null,
        dateCtx: null
      };
    }
  }

  const stateCheck = validateRuntimeStateStrict(state);
  if (!stateCheck.ok) {
    return {
      ok: false,
      status: 'invalid',
      errorDomId: null,
      errorKind: 'state',
      errorField: stateCheck.errorField,
      reason: stateCheck.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx: null
    };
  }

  const now = options && options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options ? options.evaluationDate : undefined, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      errorField: null,
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const cleanRuntime = { ...stateCheck.state };

  for (const spec of MINOR_FIELD_SPECS) {
    if (Object.hasOwn(drafts, spec.key)) {
      const rawVal = drafts[spec.key];
      if (typeof rawVal !== 'string') {
        return {
          ok: false,
          status: 'invalid',
          errorDomId: spec.domId,
          errorKind: spec.kind,
          errorField: spec.majorKey,
          reason: 'draft-must-be-string',
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      const rawDraft = rawVal === '__BAD_INPUT__' ? '' : rawVal;
      const parsed = parseMinorStrict(rawDraft, { minMinor: spec.min, maxMinor: spec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: spec.domId,
          errorKind: spec.kind,
          errorField: spec.majorKey,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[spec.key] = parsed.value;
    }
  }

  for (const spec of INT_FIELD_SPECS) {
    if (Object.hasOwn(drafts, spec.key)) {
      const rawVal = drafts[spec.key];
      if (typeof rawVal !== 'string') {
        return {
          ok: false,
          status: 'invalid',
          errorDomId: spec.domId,
          errorKind: spec.kind,
          errorField: spec.key,
          reason: 'draft-must-be-string',
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      const rawDraft = rawVal === '__BAD_INPUT__' ? '' : rawVal;
      const parsed = parseBoundedIntStrict(rawDraft, { min: spec.min, max: spec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: spec.domId,
          errorKind: spec.kind,
          errorField: spec.key,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[spec.key] = parsed.value;
    }
  }

  const engineInputs = {
    grossMonthlyDkk: formatMinorForInput(cleanRuntime.grossMonthlyOre),
    income3yDkk: formatMinorForInput(cleanRuntime.income3yOre),
    membershipYears: String(cleanRuntime.membershipYears),
    workedHoursMonth: formatMinorForInput(cleanRuntime.workedHoursHund),
    plannedMonths: String(cleanRuntime.plannedMonths),
    availableForWork: Boolean(cleanRuntime.availableForWork)
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      errorField: evalRes.errorField || null,
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

const COMPUTE_ALLOWED_KEYS = Object.freeze([
  'grossMonthlyDkk',
  'grossMonthlyOre',
  'income3yDkk',
  'income3yOre',
  'membershipYears',
  'workedHoursMonth',
  'workedHoursHund',
  'plannedMonths',
  'availableForWork',
  'evaluationDate'
]);

// Strict public API with exact *Major vs *Minor separation (safe integer ONLY on *Ore / *Hund).
// ZERO silent clamping and ZERO silent fallback on invalid explicit inputs!
function computeDkDagpenge(input = {}, options = {}) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, status: 'invalid', errorField: 'input', reason: 'not-object', actionsAllowed: false, snapshot: null };
  }
  const src = input;

  for (const k of Object.keys(src)) {
    if (!COMPUTE_ALLOWED_KEYS.includes(k)) {
      return { ok: false, status: 'invalid', errorField: k, reason: `unknown-input-key-${k}`, actionsAllowed: false, snapshot: null };
    }
    if (src[k] === undefined) {
      return { ok: false, status: 'invalid', errorField: k, reason: 'undefined-not-allowed', actionsAllowed: false, snapshot: null };
    }
  }

  const hasInputDate = Object.hasOwn(src, 'evaluationDate');
  const hasOptDate = Boolean(options && Object.hasOwn(options, 'evaluationDate'));
  if (hasInputDate && !validateExplicitEvaluationDate(src.evaluationDate)) {
    return { ok: false, status: 'invalid', errorField: 'evaluationDate', reason: 'invalid-evaluation-date', actionsAllowed: false, snapshot: null };
  }
  if (hasOptDate && !validateExplicitEvaluationDate(options.evaluationDate)) {
    return { ok: false, status: 'invalid', errorField: 'evaluationDate', reason: 'invalid-evaluation-date', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = {
    grossMonthlyOre: DEFAULT_STATE.grossMonthlyOre,
    income3yOre: DEFAULT_STATE.income3yOre,
    membershipYears: DEFAULT_STATE.membershipYears,
    workedHoursHund: DEFAULT_STATE.workedHoursHund,
    plannedMonths: DEFAULT_STATE.plannedMonths,
    availableForWork: DEFAULT_STATE.availableForWork
  };

  if (Object.hasOwn(src, 'availableForWork')) {
    if (typeof src.availableForWork !== 'boolean') {
      return { ok: false, status: 'invalid', errorField: 'availableForWork', reason: 'must-be-boolean', actionsAllowed: false, snapshot: null };
    }
    runtimePatch.availableForWork = src.availableForWork;
  }

  for (const spec of MINOR_FIELD_SPECS) {
    const hasMajorProp = Object.hasOwn(src, spec.majorKey);
    const hasMinorProp = Object.hasOwn(src, spec.key);
    if (hasMajorProp && hasMinorProp) {
      return { ok: false, status: 'invalid', errorField: spec.majorKey, reason: 'duplicate-field-representation', actionsAllowed: false, snapshot: null };
    }
    if (hasMinorProp) {
      const rawMinor = src[spec.key];
      if (typeof rawMinor !== 'number' || !Number.isSafeInteger(rawMinor)) {
        return { ok: false, status: 'invalid', errorField: spec.key, reason: 'minor-must-be-safe-integer', actionsAllowed: false, snapshot: null };
      }
      if (rawMinor < spec.min || rawMinor > spec.max) {
        return { ok: false, status: 'outOfRange', errorField: spec.key, reason: 'out-of-range-minor', actionsAllowed: false, snapshot: null };
      }
      runtimePatch[spec.key] = rawMinor;
    } else if (hasMajorProp) {
      const rawVal = src[spec.majorKey];
      if (typeof rawVal === 'string') {
        const parsed = parseMinorStrict(rawVal, { minMinor: spec.min, maxMinor: spec.max });
        if (!parsed.ok) {
          return { ok: false, status: parsed.status, errorField: spec.majorKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
        }
        runtimePatch[spec.key] = parsed.value;
      } else if (typeof rawVal === 'number') {
        if (!Number.isFinite(rawVal)) {
          return { ok: false, status: 'invalid', errorField: spec.majorKey, reason: 'non-finite-number', actionsAllowed: false, snapshot: null };
        }
        const parsed = parseMinorStrict(String(rawVal), { minMinor: spec.min, maxMinor: spec.max });
        if (!parsed.ok) {
          return { ok: false, status: parsed.status, errorField: spec.majorKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
        }
        runtimePatch[spec.key] = parsed.value;
      } else {
        return { ok: false, status: 'invalid', errorField: spec.majorKey, reason: 'invalid-type', actionsAllowed: false, snapshot: null };
      }
    }
  }

  for (const spec of INT_FIELD_SPECS) {
    if (!Object.hasOwn(src, spec.key) || src[spec.key] === undefined) continue;
    const raw = src[spec.key];
    if (typeof raw === 'number') {
      if (!Number.isSafeInteger(raw)) {
        return { ok: false, status: 'invalid', errorField: spec.key, reason: 'must-be-safe-integer', actionsAllowed: false, snapshot: null };
      }
      if (raw < spec.min || raw > spec.max) {
        return { ok: false, status: 'outOfRange', errorField: spec.key, reason: 'int-out-of-range', actionsAllowed: false, snapshot: null };
      }
      runtimePatch[spec.key] = raw;
    } else if (typeof raw === 'string') {
      const parsed = parseBoundedIntStrict(raw, { min: spec.min, max: spec.max });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: spec.key, reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[spec.key] = parsed.value;
    } else {
      return { ok: false, status: 'invalid', errorField: spec.key, reason: 'invalid-type', actionsAllowed: false, snapshot: null };
    }
  }

  const evalOpts = { now: options ? options.now : undefined };
  if (hasInputDate) evalOpts.evaluationDate = src.evaluationDate;
  else if (hasOptDate) evalOpts.evaluationDate = options.evaluationDate;
  else if (!(options && options.now !== undefined)) evalOpts.evaluationDate = LAW_META.effectiveFrom;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, evalOpts);
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  MAX_GROSS_MONTHLY_ORE,
  MAX_INCOME_3Y_ORE,
  MAX_MEMBERSHIP_YEARS,
  MONTHLY_HOURS_HUND,
  MIN_PAYOUT_HOURS_HUND,
  MAX_PLANNED_MONTHS,
  STD_MAX_MONTHLY_ORE,
  TILLAG_MAX_MONTHLY_ORE,
  COMBINED_MAX_MONTHLY_ORE,
  INDKOMSTKRAV_STD_ORE,
  INDKOMSTKRAV_TILLAG_ORE,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtDkk,
  fmtSignedDkk,
  fmtDkkOre,
  fmtSignedDkkOre,
  fmtHoursHund,
  fmtPctBps,
  formatMinorForInput,
  parseMinorStrict,
  parseBoundedIntStrict,
  RUNTIME_STATE_ALLOWED_KEYS,
  RUNTIME_DRAFT_ALLOWED_KEYS,
  validateRuntimeStateStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeDkDagpenge
});
})();

if (typeof module !== 'undefined') {
  module.exports = DkDagpengeCalc;
}
