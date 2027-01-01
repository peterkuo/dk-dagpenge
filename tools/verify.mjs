import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, matchLanguage, detectLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  fmtDkk,
  fmtSignedDkk,
  fmtDkkOre,
  fmtSignedDkkOre,
  fmtHoursHund,
  fmtPctBps,
  formatMinorForInput,
  parseMinorStrict,
  parseBoundedIntStrict,
  normalizeStateRuntime,
  parseScenarioHash,
  encodeScenarioHash,
  evaluateRuntimeWithDrafts,
  computeDkDagpenge
} = require('../app.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and distinguishes draft from verified coverage', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending. Structural verification only. Run test-profile.mjs --require-confirmed before delivery.');
});

test('manual update instructions require a visible update control and DK data-region', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="da"[^>]*\bdata-region="DK"/);
  assert.doesNotMatch(page, /class="compare-bars"[^>]*aria-hidden="true"/);
  assert.match(page, /id="traceRuleVal">dk-dagpenge-2027<\/code>/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A) class DK-National region UI: bilingual [da, en] locales, complete labels, safe fallback to da', () => {
  assert.deepEqual(Object.keys(messages), ['da', 'en']);
  for (const lang of ['da', 'en']) {
    const t = messages[lang];
    for (const field of Object.keys(messages.da)) assert.ok(t[field]?.trim(), `${lang} ${field}`);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], `${lang} ${field}`);
  }
  assert.equal(matchLanguage('da-DK'), 'da');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['sv-SE']), 'da');
  assert.equal(detectLanguage(['zh-TW']), 'da');
});

test('2027 active + 2026 historical Denmark STAR Dagpenge: loop ALL independent-hand-calculation Oracles in tools/oracles/index.json', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.ok(Array.isArray(oracleDoc.cases) && oracleDoc.cases.length >= 30, 'Need at least 30 independent Oracles across 2027 + 2026');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const evalDate = c.evaluationDate || (c.ruleVersion === 'dk-dagpenge-2026' ? '2026-03-01' : '2027-01-01');
    const res = computeDkDagpenge(c.input, { evaluationDate: evalDate });
    assert.equal(res.ok, true, `Oracle ${c.id} failed evaluation: ${res.reason}`);
    assert.equal(res.snapshot.ruleSetId, c.ruleVersion, `${c.id}.ruleVersion`);
    for (const [k, expectedVal] of Object.entries(c.expected)) {
      const actual = res[k];
      if (typeof expectedVal === 'boolean') {
        assert.equal(actual, expectedVal, `${c.id}.${k}`);
      } else {
        assert.equal(String(actual), String(expectedVal), `${c.id}.${k}`);
      }
    }
  }
});

test('strict API validation rejects malformed inputs, strings on *Ore/*Hund, conflicting aliases, and invalid evaluationDate', () => {
  // *Ore and *Hund ONLY accept finite safe integers
  for (const badVal of ['3500000', '35000.00', ['3500000'], 35000.5, null, true, NaN, -1]) {
    const r1 = computeDkDagpenge({ grossMonthlyOre: badVal });
    assert.equal(r1.ok, false, `should reject grossMonthlyOre=${JSON.stringify(badVal)}`);
    assert.equal(r1.errorField, 'grossMonthlyOre');
    const r2 = computeDkDagpenge({ income3yOre: badVal });
    assert.equal(r2.ok, false, `should reject income3yOre=${JSON.stringify(badVal)}`);
    assert.equal(r2.errorField, 'income3yOre');
    const r3 = computeDkDagpenge({ workedHoursHund: badVal });
    assert.equal(r3.ok, false, `should reject workedHoursHund=${JSON.stringify(badVal)}`);
    assert.equal(r3.errorField, 'workedHoursHund');
  }

  // Conflicting major + minor aliases rejected
  assert.equal(computeDkDagpenge({ grossMonthlyDkk: '35000.00', grossMonthlyOre: 3500000 }).ok, false);
  assert.equal(computeDkDagpenge({ income3yDkk: '600000.00', income3yOre: 60000000 }).ok, false);
  assert.equal(computeDkDagpenge({ workedHoursMonth: '80.00', workedHoursHund: 8000 }).ok, false);

  // Explicit evaluationDate strictly rejects undefined, null, "", " ", padded strings, arrays, invalid dates in BOTH input & options (P2-01)
  for (const badDate of [undefined, null, '', ' ', ' 2026-01-01', '2026-01-01 ', ['2026-01-01'], '2026-02-30', '2026/01/01', 20260101]) {
    const rIn = computeDkDagpenge({ evaluationDate: badDate });
    assert.equal(rIn.ok, false, `input evaluationDate=${JSON.stringify(badDate)} must fail`);
    assert.equal(rIn.errorField, 'evaluationDate');
    const rOpt = computeDkDagpenge({}, { evaluationDate: badDate });
    assert.equal(rOpt.ok, false, `options evaluationDate=${JSON.stringify(badDate)} must fail`);
    assert.equal(rOpt.errorField, 'evaluationDate');
  }
  assert.equal(computeDkDagpenge({ evaluationDate: '2026-12-30' }).ok, true);

  // P1-04: evaluateRuntimeWithDrafts & encodeScenarioHash strictly reject bad types, floats, nulls, out-of-range & unknown keys
  for (const badState of [
    { grossMonthlyOre: 'oops' },
    { workedHoursHund: 14553.4 },
    { availableForWork: 'false' },
    { grossMonthlyOre: null },
    { plannedMonths: 99 },
    { unknownField: 1 }
  ]) {
    assert.equal(evaluateRuntimeWithDrafts(badState).ok, false, `evaluateRuntimeWithDrafts must reject ${JSON.stringify(badState)}`);
    assert.throws(() => encodeScenarioHash(badState), RangeError, `encodeScenarioHash must throw on ${JSON.stringify(badState)}`);
  }
  assert.equal(evaluateRuntimeWithDrafts(undefined, { badDraftKey: '1' }).ok, false);
  assert.equal(evaluateRuntimeWithDrafts(undefined, {}, { evaluationDate: undefined }).ok, false);

  // R2 P1-02: Zero silent clamping / coercion across ALL exported APIs
  assert.throws(() => normalizeStateRuntime({ plannedMonths: 99 }), RangeError);
  assert.throws(() => formatMinorForInput('oops'), TypeError);
  assert.equal(evaluateRuntimeWithDrafts(undefined, { workedHoursHund: [80] }).ok, false);
  assert.equal(computeDkDagpenge({ grossMonthlyOre: undefined }).ok, false);
  assert.equal(computeDkDagpenge({ x: 1 }).ok, false);

  // Strict parsers
  assert.equal(parseMinorStrict('35000.00').value, 3500000);
  for (const bad of ['', '-1', '35,000', '35,000.00', '35000.555', '35 000', 'abc']) {
    assert.equal(parseMinorStrict(bad).ok, false, 'should reject ' + bad);
  }
  assert.equal(parseBoundedIntStrict('5', { min: 0, max: 50 }).value, 5);
  for (const badI of ['', '-1', '5.5', '51', 'abc']) {
    assert.equal(parseBoundedIntStrict(badI, { min: 0, max: 50 }).ok, false, 'should reject int ' + badI);
  }

  // P1-03: Hash parser distinguishes empty (null) vs valid vs ANY invalid/unknown hash (including pure unknown #x=1!)
  assert.equal(parseScenarioHash(''), null);
  assert.equal(parseScenarioHash('#'), null);
  assert.equal(parseScenarioHash('#x=1')?.invalidHash, true);
  assert.equal(parseScenarioHash('#section')?.invalidHash, true);
  const h = encodeScenarioHash({ grossMonthlyOre: 2800000, income3yOre: 40000000, membershipYears: 2, workedHoursHund: 8000, plannedMonths: 6, availableForWork: true });
  const parsedH = parseScenarioHash(h);
  assert.equal(parsedH?.ok, true);
  assert.equal(parsedH?.state.workedHoursHund, 8000);
  assert.equal(parseScenarioHash('#gm=abc&my=5')?.invalidHash, true);
  assert.equal(parseScenarioHash('#gm=3500000&gm=2800000')?.invalidHash, true);
  assert.equal(parseScenarioHash('#gm=3500000&extra=1')?.invalidHash, true);
  assert.equal(parseScenarioHash('#gm=3500000&av=yes')?.invalidHash, true);
  assert.equal(parseScenarioHash('#wh=16034')?.invalidHash, true);

  // Sign-after-rounding DKK formatter & strict finite-number guards (R3 P2)
  assert.equal(fmtDkk(-0.004, 'en', 2), '0.00 DKK');
  assert.equal(fmtDkk(-0.5, 'en', 2), '−0.50 DKK');
  assert.equal(fmtSignedDkk(4157, 'en', 0), '+4,157 DKK');
  assert.equal(fmtSignedDkk(-0.004, 'da', 2), '0,00 kr.');
  assert.equal(fmtPctBps(8280, 'en'), '82.80%');
  for (const fn of [fmtDkk, fmtSignedDkk, fmtDkkOre, fmtSignedDkkOre, fmtHoursHund, fmtPctBps]) {
    assert.throws(() => fn('oops'), TypeError);
    assert.throws(() => fn(NaN), TypeError);
  }
});

test('LAW_META statutory metadata, 2026/2027 ruleset boundaries, Jan 31/Feb 1 continuity, and reviewDue in Europe/Copenhagen', () => {
  assert.equal(LAW_META.region, 'DK');
  assert.equal(LAW_META.jurisdiction, 'DK-National');
  assert.equal(LAW_META.taxYear, 2027);
  assert.equal(LAW_META.effectiveFrom, '2027-01-01');
  assert.equal(LAW_META.effectiveTo, '2027-12-31');
  assert.equal(LAW_META.reviewDue, '2028-01-01');
  assert.equal(LAW_META.timeZone, 'Europe/Copenhagen');

  // Historical 2026 (including Jan 31 / Feb 1 BEK 38-39 administrative switch)
  for (const d of ['2026-01-01', '2026-01-31', '2026-02-01', '2026-12-31']) {
    const r = computeDkDagpenge({ evaluationDate: d });
    assert.equal(r.ok, true, d);
    assert.equal(r.snapshot.ruleSetId, 'dk-dagpenge-2026', d);
    assert.equal(r.tier1MonthlyOre, 2619800, d);
    assert.equal(r.ordinaryMonthlyOre, 2204100, d);
  }
  // Active 2027
  for (const d of ['2027-01-01', '2027-01-31', '2027-02-01', '2027-12-31']) {
    const r = computeDkDagpenge({ evaluationDate: d });
    assert.equal(r.ok, true, d);
    assert.equal(r.snapshot.ruleSetId, 'dk-dagpenge-2027', d);
    assert.equal(r.tier1MonthlyOre, 2676100, d);
    assert.equal(r.ordinaryMonthlyOre, 2251500, d);
  }
  // Adjacent years rejected
  for (const d of ['2025-12-31', '2028-01-01']) {
    const r = computeDkDagpenge({ evaluationDate: d });
    assert.equal(r.ok, false, d);
    assert.equal(r.status, 'notApplicable', d);
  }

  // 2028-01-01 00:00:00 CET (UTC+1) = 2027-12-31T23:00:00Z
  const dueDayCph = new Date('2027-12-31T23:00:00Z');
  assert.equal(isLawReviewDue(new Date(+dueDayCph - 1)), false);
  assert.equal(isLawReviewDue(dueDayCph), true);
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  const release = read('version.js').trim().match(/^const RELEASE = '(v(?:\d{3}|[1-9]\d{3,}))';$/)?.[1];
  assert.ok(release, 'Unrecognized version.js');
  assert.ok(html.includes(read('version.js').trim()));
  const homeUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/?$/;
  const feedbackUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?/;
  const staticHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => m.slice(0, m.indexOf('>') + 1))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  const badRefs = [];
  for (const m of staticHtml.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    for (const am of m[2].matchAll(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi)) {
      const val = (am[2] ?? am[3] ?? am[4] ?? '').trim();
      if (!val || val.startsWith('#') || val.startsWith('data:') || val.startsWith('blob:')) continue;
      if (tag === 'a' && am[1].toLowerCase() === 'href' && (homeUrlRe.test(val) || feedbackUrlRe.test(val))) continue;
      badRefs.push(`${tag}[${am[1]}=${val}]`);
    }
  }
  assert.deepEqual(badRefs, [], 'Unexpected external/local href or src in offline.html');
  assert.doesNotMatch(staticHtml, /google-site-verification/i);
  assert.doesNotMatch(html, /goatcounter/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=[^"&]+&amp;lang=da/);
  const indexHtml = read('index.html');
  const fbVerMatch = /https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"'<>]*?(?:\?|&amp;|&)v=(v\d{3,})/.exec(indexHtml);
  if (fbVerMatch) assert.equal(fbVerMatch[1], release, 'feedback ?v= must match version.js (R142)');
  assert.match(indexHtml, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(indexHtml.replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(indexHtml, /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.equal(messages.en.checkUpdate, 'Check for updates and install');
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
  assert.match(messages.en.fixedVersion, /never updates itself/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and work in progress prevents a reload', async () => {
  for (const [guard, expected] of [[undefined, 0], [() => true, 1], [() => false, 0], [() => { throw Error('busy'); }, 0]]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = {
      documentElement: { lang: 'da' }, visibilityState: 'visible',
      getElementById: id => elements[id], querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
    };
    const active = {
      postMessage(message, [port]) {
        assert.equal(message, 'check-and-update');
        checks++;
        port.postMessage(10);
      }
    };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), {
      document, navigator, messages, RELEASE: 'v009', webAppCanReload: guard,
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.da.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, expected);
    assert.equal(elements.updateStatus.textContent, messages.da.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 languages)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  validateDirectoryNames(names, 'dk-dagpenge');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=da'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/dk-dagpenge/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=da&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/dk-dagpenge/');
    assert.equal(u.searchParams.get('t'), 'dk-dagpenge');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///dk-dagpenge/index.html', 'http://localhost/dk-dagpenge/',
    'https://example.org/dk-dagpenge/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
      'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/(?:localStorage\.\w+|indexedDB\.open)\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:dk-dagpenge:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>fetch(url)</script></body>'), version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>localStorage.clear()</script></body>'), version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const tag of read('index.html').replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script\b[^>]*>/gi)) {
    const src = /\ssrc\s*=\s*(?:"([^"]+)"|'([^']*)'|([^\s>]+))/i.exec(tag[0]);
    if (!src) continue;
    const url = src[1] || src[2] || src[3];
    if (/^(?:https?:|data:|\/\/)/i.test(url)) continue;
    const rel = decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel) && existsSync(rel), 'Missing or blocked local script: ' + rel);
  }
  for (const f of files) {
    if (f === './') continue;
    const rel = f.split(/[?#]/)[0].replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});
