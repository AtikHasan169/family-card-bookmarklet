import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const JS_FILES = ['bookmarklet.js', 'fc-core.js', 'helper.js', 'inject.js', 'sidepanel.js'];

function makeBrowserSandbox(extra = {}) {
  const storage = new Map();
  const sandbox = {
    window: null,
    self: null,
    globalThis: null,
    console,
    Date,
    Math,
    JSON,
    Map,
    Set,
    Number,
    String,
    Object,
    Array,
    RegExp,
    Promise,
    URL,
    AbortController,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
    },
    setTimeout,
    clearTimeout,
    ...extra,
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  return sandbox;
}

function loadCoreSandbox(fromDist = false) {
  const p = fromDist ? path.join(ROOT, 'dist', 'fc-core.js') : path.join(ROOT, 'fc-core.js');
  const coreSrc = fs.readFileSync(p, 'utf8');
  const sandbox = makeBrowserSandbox();
  vm.runInContext(coreSrc, sandbox, { filename: fromDist ? 'dist/fc-core.js' : 'fc-core.js' });
  return sandbox;
}

function loadPanel429Sandbox(mockFetch, statusLog, fromDist = false) {
  const p = fromDist ? path.join(ROOT, 'dist', 'sidepanel.js') : path.join(ROOT, 'sidepanel.js');
  const spSrc = fs.readFileSync(p, 'utf8');
  const start = spSrc.indexOf('const FC_429_STATE =');
  const end = spSrc.indexOf('async function deviceFetch(', start);
  assert.ok(start > 0 && end > start, 'Shared 429 block must exist in sidepanel.js');
  const block = spSrc.slice(start, end);

  const sandbox = makeBrowserSandbox({
    fetch: mockFetch,
    setStatus: (msg, mode) => { if (statusLog) statusLog.push({ msg, mode }); },
  });
  vm.runInContext(block, sandbox, { filename: fromDist ? 'dist/sidepanel-429.js' : 'sidepanel-429.js' });
  return sandbox.__FC_PANEL_429__;
}

function extractFunctionSource(src, fnName) {
  const sig = `function ${fnName}(`;
  const idx = src.indexOf(sig);
  assert.ok(idx >= 0, `Could not locate ${sig}`);
  let depth = 0;
  let started = false;
  for (let i = idx; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') { depth++; started = true; }
    else if (ch === '}') {
      depth--;
      if (started && depth === 0) return src.slice(idx, i + 1);
    }
  }
  throw new Error(`Unterminated function ${fnName}`);
}

test('all source JS files pass Node syntax check', () => {
  for (const fn of JS_FILES) {
    assert.doesNotThrow(
      () => execFileSync(process.execPath, ['--check', path.join(ROOT, fn)], { stdio: 'pipe' }),
      `Syntax error in ${fn}`
    );
  }
});

test('all built dist JS files exist, are smaller than source, and pass Node syntax check', () => {
  const distDir = path.join(ROOT, 'dist');
  assert.ok(fs.existsSync(distDir), 'dist/ directory must exist (run pnpm build)');
  let totalSrc = 0;
  let totalDist = 0;
  for (const fn of JS_FILES) {
    const srcPath = path.join(ROOT, fn);
    const dstPath = path.join(distDir, fn);
    assert.ok(fs.existsSync(dstPath), `dist/${fn} missing`);
    totalSrc += fs.statSync(srcPath).size;
    totalDist += fs.statSync(dstPath).size;
    assert.doesNotThrow(
      () => execFileSync(process.execPath, ['--check', dstPath], { stdio: 'pipe' }),
      `Syntax error in dist/${fn}`
    );
  }
  assert.ok(totalDist < totalSrc, `Expected dist (${totalDist}) to be smaller than source (${totalSrc})`);
});

test('bookmarklet.js cleanly tracks and tears down v519 heartbeat interval, BroadcastChannel, and storage listener', () => {
  const bm = fs.readFileSync(path.join(ROOT, 'dist', 'bookmarklet.js'), 'utf8');
  assert.match(bm, /prev\.heartbeatInterval\)\s*clearInterval\(prev\.heartbeatInterval\)/, 'teardown must clear prev.heartbeatInterval');
  assert.match(bm, /prev\.heartbeatChannel\)\s*prev\.heartbeatChannel\.close\(\)/, 'teardown must close prev.heartbeatChannel');
  assert.match(bm, /fcState\.heartbeatInterval\s*=\s*setInterval\(fcBeat519/, 'fcBeat519 interval must be registered in fcState');
  assert.match(bm, /fcState\.heartbeatChannel\s*=\s*fcBc519/, 'fcBc519 channel must be registered in fcState');
  assert.doesNotMatch(bm, /window\.addEventListener\(\s*['"]storage['"]/, 'must use fcOnWindow("storage", ...) to prevent listener leaks');
  assert.match(bm, /fcOnWindow\(\s*['"]storage['"]/, 'storage listener must be registered via fcOnWindow');
});

test('all 4 version tracks (panel, core, helper, inject) are synchronized across source and dist files', () => {
  for (const base of [ROOT, path.join(ROOT, 'dist')]) {
    const bm = fs.readFileSync(path.join(base, 'bookmarklet.js'), 'utf8');
    const html = fs.readFileSync(path.join(base, 'sidepanel.html'), 'utf8');
    const sp = fs.readFileSync(path.join(base, 'sidepanel.js'), 'utf8');
    const core = fs.readFileSync(path.join(base, 'fc-core.js'), 'utf8');
    const inj = fs.readFileSync(path.join(base, 'inject.js'), 'utf8');
    const hlp = fs.readFileSync(path.join(base, 'helper.js'), 'utf8');

    const pm = bm.match(/FC_PANEL_VERSION\s*=\s*'([^']+)'/);
    assert.ok(pm, 'FC_PANEL_VERSION not found in bookmarklet.js');
    const panelVer = pm[1];
    assert.ok(html.includes(`'${panelVer}'`), `sidepanel.html fallback version must match ${panelVer}`);
    assert.ok(sp.includes(`'v${panelVer}-live'`), `sidepanel.js CURRENT_VERSION_TAG must match v${panelVer}-live`);

    const cm = core.match(/FC_CORE_VERSION\s*=\s*'([^']+)'/);
    assert.ok(cm, 'FC_CORE_VERSION not found in fc-core.js');
    const coreVer = cm[1];
    assert.ok(bm.includes(`'${coreVer}'`), `bookmarklet.js FC_CORE_VERSION must match ${coreVer}`);
    assert.ok(html.includes(coreVer), `sidepanel.html must load ${coreVer}`);
    assert.ok(inj.includes(coreVer), `inject.js fallback loader must match ${coreVer}`);

    const hm = hlp.match(/var HELPER_VERSION\s*=\s*'([^']+)'/);
    assert.ok(hm, 'HELPER_VERSION not found in helper.js');
    assert.ok(bm.includes(`'${hm[1]}'`), `bookmarklet.js FC_HELPER_VERSION must match ${hm[1]}`);

    const imActual = inj.match(/const FC_INJECT_ACTUAL_VERSION\s*=\s*'(v\d+)'/);
    const imBm = bm.match(/const FC_EXPECTED_INJECTOR_VERSION\s*=\s*'(v\d+)'/);
    const imSp = sp.match(/const EXPECTED_INJECTOR_VERSION\s*=\s*'(v\d+)'/);
    assert.ok(imActual && imBm && imSp, 'Inject version constants must exist');
    assert.equal(imActual[1], imBm[1]);
    assert.equal(imActual[1], imSp[1]);
    assert.ok(Number(imActual[1].slice(1)) >= 389, `Inject version (${imActual[1]}) must be >= v389`);
  }
});

test('offline manifest JSON files match exact byte sizes and SHA-256 hashes', () => {
  const manifestPath = path.join(ROOT, 'data', 'fc-offline-manifest-v1.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const entries = Object.entries(manifest.files || {});
  assert.ok(entries.length > 0, 'manifest must list offline files');

  for (const [filename, meta] of entries) {
    const filePath = path.join(ROOT, 'data', filename);
    assert.ok(fs.existsSync(filePath), `Missing manifest data file: ${filename}`);
    const buf = fs.readFileSync(filePath);
    assert.equal(buf.length, meta.bytes, `Byte size mismatch for ${filename}`);
    const hash = crypto.createHash('sha256').update(buf).digest('hex');
    assert.equal(hash, meta.sha256, `SHA-256 mismatch for ${filename}`);
  }
});

test('upstream Vue snapshot has all critical Family Card form fields, routes, and hydration methods', () => {
  const snapPath = path.join(ROOT, 'tests', 'fixtures', 'upstream-vue-snapshot.json');
  assert.ok(fs.existsSync(snapPath), 'upstream-vue-snapshot.json fixture missing (run pnpm snapshot)');
  const snap = JSON.parse(fs.readFileSync(snapPath, 'utf8'));
  const inj = fs.readFileSync(path.join(ROOT, 'dist', 'inject.js'), 'utf8');

  assert.equal(snap.hasProgramId24Default, true);
  assert.ok(snap.routes.includes('/online-application-family-card'));
  assert.deepEqual(snap.criticalKeysMissing, []);
  assert.deepEqual(snap.criticalMethodsMissing, []);

  const injRoutes = Array.from(new Set(inj.match(/\/online-application-family-card(?:\/[a-z-]+)?/g) || []));
  for (const r of injRoutes) {
    assert.ok(
      snap.routes.some((ur) => ur === r || ur.startsWith(r + '/')),
      `Route referenced in dist/inject.js missing from upstream snapshot: ${r}`
    );
  }
});

test('shared helpers are deduplicated into fc-core.js and work identically in minified dist/fc-core.js', () => {
  const inj = fs.readFileSync(path.join(ROOT, 'inject.js'), 'utf8');
  const sp = fs.readFileSync(path.join(ROOT, 'sidepanel.js'), 'utf8');
  const sharedFns = [
    'normalizeProfessionAlias', 'professionAliasDef', 'professionAliasIncomeMid',
    'incomeForProfession', 'incomeRollStepFor', 'incomeRangeFor', 'rollIncome',
    'incomeGuessForProfession', 'isGuessedIncome', 'incomeForHeadProfession',
    'incomeGuessForHeadProfession', 'incomeGuessForHeadDomestic',
    'normalizeAbroadCountry', 'abroadCountryIncomeMid', 'maritalIdForGender',
  ];
  for (const fn of sharedFns) {
    const rx = new RegExp(`^\\s*(?:async\\s+)?function\\s+${fn}\\s*\\(`, 'm');
    assert.doesNotMatch(inj, rx, `${fn} should not be duplicated in inject.js`);
    assert.doesNotMatch(sp, rx, `${fn} should not be duplicated in sidepanel.js`);
  }

  for (const fromDist of [false, true]) {
    const core = loadCoreSandbox(fromDist);
    assert.equal(core.maritalIdForGender(103, null), 103);
    assert.equal(core.maritalIdForGender(103, ''), 103);
    assert.equal(core.maritalIdForGender(103, 24), 103);
    assert.equal(core.maritalIdForGender(103, 23), 276);
    assert.equal(core.maritalIdForGender(103, 'male'), 276);
    assert.equal(core.maritalIdForGender(276, 24), 103);
    assert.equal(core.maritalIdForGender(276, null), 276);

    assert.equal(core.normalizeAbroadCountry('saudi'), 'saudi');
    assert.equal(core.normalizeAbroadCountry('Saudi Arabia'), 'saudi');
    assert.equal(core.normalizeAbroadCountry('সৌদি আরব'), 'saudi');
    assert.equal(core.normalizeAbroadCountry('Unknown Land'), 'other');
    assert.equal(core.abroadCountryIncomeMid({ is_abroad: 1, age: 30, abroad_country: 'Saudi Arabia' }), 420000);
    assert.equal(core.abroadCountryIncomeMid({ is_abroad: 1, age: 12, abroad_country: 'saudi' }), 0);
    const childDobYear = new Date().getFullYear() - 10;
    assert.equal(core.abroadCountryIncomeMid({ is_abroad: 1, dob: `${childDobYear}-05-10`, abroad_country: 'Saudi Arabia' }), 0);
  }
});

test('Blocker #4 regression: dist/fc-core.js (core-v13) hot-reloads cleanly on top of an already-open core-v11 page without SyntaxError', () => {
  const sandbox = makeBrowserSandbox();
  // Simulate an already-open v531 page that executed top-level const declarations from core-v11
  vm.runInContext(`
    const FC_CORE_VERSION = 'core-v11';
    window.FC_CORE_VERSION = FC_CORE_VERSION;
    const PROFESSION_INCOME = { 109: 0 };
    const ABROAD_COUNTRY_INCOME = { saudi: 420000, other: 240000 };
    let HEAD_DOMESTIC_INCOME = 55000;
  `, sandbox, { filename: 'simulated-core-v11.js' });

  assert.equal(sandbox.window.FC_CORE_VERSION, 'core-v11');

  const distCoreSrc = fs.readFileSync(path.join(ROOT, 'dist', 'fc-core.js'), 'utf8');
  assert.doesNotThrow(
    () => vm.runInContext(distCoreSrc, sandbox, { filename: 'dist/fc-core.js' }),
    'dist/fc-core.js must not throw SyntaxError when loaded on a core-v11 page'
  );
  assert.equal(sandbox.window.FC_CORE_VERSION, 'core-v13', 'window.FC_CORE_VERSION must update to core-v13');
  assert.equal(typeof sandbox.window.maritalIdForGender, 'function');
  assert.equal(typeof sandbox.window.abroadCountryIncomeMid, 'function');
  assert.equal(sandbox.window.maritalIdForGender(103, null), 103);
  assert.equal(sandbox.window.abroadCountryIncomeMid({ is_abroad: 1, age: 30, abroad_country: 'Saudi Arabia' }), 420000);
});

test('Blocker #2 & #3 regressions in dist/sidepanel.js: 429 never accepted as benefit/duplicate verdict, abroad import normalizes labels', () => {
  const distSp = fs.readFileSync(path.join(ROOT, 'dist', 'sidepanel.js'), 'utf8');

  // Blocker #2: execute classifyBenefitResult & classifyDuplicateResult530 directly from dist/sidepanel.js
  const fnBenefit = extractFunctionSource(distSp, 'classifyBenefitResult');
  const fnDup = extractFunctionSource(distSp, 'classifyDuplicateResult530');
  const sandbox = makeBrowserSandbox({
    benefitFailureReason: (inp) => `HTTP ${inp.status}`,
  });
  vm.runInContext(fnBenefit + '\n' + fnDup, sandbox, { filename: 'dist/sidepanel-classifiers.js' });

  const b429 = sandbox.classifyBenefitResult({
    status: 429,
    payload: { data: { current_program: { name_en: 'Old Age Allowance', status: 1 } } },
  });
  assert.equal(b429.verdict, 'unverifiable', 'classifyBenefitResult must reject HTTP 429 as unverifiable');
  assert.equal(b429.status, 429);

  const d429 = sandbox.classifyDuplicateResult530({
    status: 429,
    payload: { is_duplicate: false, message: 'Too Many Attempts' },
  });
  assert.equal(d429.verdict, 'unverifiable', 'classifyDuplicateResult530 must reject HTTP 429 as unverifiable');
  assert.equal(d429.status, 429);

  // Confirm normal 200 duplicate=false still passes cleanly
  const d200 = sandbox.classifyDuplicateResult530({
    status: 200,
    payload: { is_duplicate: false },
  });
  assert.equal(d200.verdict, 'none');

  // Blocker #3: abroad_country in panel normalize must call normalizeAbroadCountry, not raw ABROAD_COUNTRY_INCOME[m?.abroad_country]
  assert.doesNotMatch(distSp, /ABROAD_COUNTRY_INCOME\[m\?\.abroad_country\]/, 'panel normalize must not bypass normalizeAbroadCountry');
  assert.match(distSp, /entry\.abroad_country\s*=\s*normalizeAbroadCountry\(rawAbroadCtry535\)/, 'panel normalize must normalize imported abroad_country labels');
});

test('Blocker #1 regression in dist/inject.js: Verify 429 keeps captcha token & bridges handle 429 countdown', () => {
  const distInj = fs.readFileSync(path.join(ROOT, 'dist', 'inject.js'), 'utf8');
  assert.match(distInj, /captchaRejected:\s*httpStatus !== 429,\s*preserveToken429:\s*httpStatus === 429/, 'Verify 429 must set preserveToken429 instead of captchaRejected');
  assert.match(distInj, /outcome && outcome\.preserveToken429 && outcome\.httpStatus === 429/, 'Verify loop must retry same captcha answer on 429');
  assert.match(distInj, /retrying Verify with same captcha token in/, 'Verify 429 must display live countdown');
  assert.match(distInj, /fcBridgeWait429\(waitMs,\s*'Benefit check'\)/, 'Benefit bridge must wait on shared 429 countdown');
  assert.match(distInj, /' rate limited \(429\) — retrying in '/, 'Benefit bridge must display 429 countdown');
  assert.match(distInj, /Duplicate check rate limited \(429\)/, 'Duplicate bridge must display 429 countdown');
});

test('Blocker #5 regression in dist/sidepanel.js: shared 429 handler countdown, global burst gate, and captcha-token body preservation', async () => {
  const calls = [];
  const statuses = [];
  let reqCount = 0;

  const mockFetch = async (url, init) => {
    const idx = ++reqCount;
    calls.push({ idx, url, method: init.method, body: init.body, at: Date.now() });
    if (idx === 1) {
      return {
        ok: false,
        status: 429,
        headers: { get: () => null },
        text: async () => JSON.stringify({ error: 'rate_limited', retry_after: 0.08 }),
      };
    }
    return {
      ok: true,
      status: 200,
      headers: { get: () => null },
      text: async () => JSON.stringify({ ok: true, idx }),
    };
  };

  // Run directly against built dist/sidepanel.js!
  const h429 = loadPanel429Sandbox(mockFetch, statuses, true);
  h429.resetGate();

  assert.equal(h429.parseRetryAfterMs(null, { retry_after: 5 }, 1), 5000);
  assert.equal(h429.parseRetryAfterMs({ headers: { get: (k) => (k === 'Retry-After' ? '4' : null) } }, null, 1), 4000);

  const originalBody = JSON.stringify({ nid: '1234567890', captcha_token: 'keep-me-exact-token-999' });

  const p1 = h429.fetch429(
    'https://gateway.example/api/nid-check',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: originalBody },
    { maxRetries: 2, minWaitMs: 60, countdownTickMs: 30 }
  );
  await new Promise((r) => setTimeout(r, 15));
  const p2 = h429.fetch429(
    'https://gateway.example/api/other',
    { method: 'GET' },
    { maxRetries: 2, minWaitMs: 60, countdownTickMs: 30 }
  );

  const [r1, r2] = await Promise.all([p1, p2]);
  assert.equal(r1.res.status, 200);
  assert.equal(r1.attempts, 2);
  assert.equal(r2.res.status, 200);
  assert.ok(statuses.some((s) => /429/.test(s.msg) && /retrying in/.test(s.msg)));

  const nidCalls = calls.filter((c) => c.url === 'https://gateway.example/api/nid-check');
  assert.equal(nidCalls.length, 2);
  assert.equal(nidCalls[0].body, originalBody);
  assert.equal(nidCalls[1].body, originalBody);

  const otherCall = calls.find((c) => c.url === 'https://gateway.example/api/other');
  assert.ok(otherCall.at - nidCalls[0].at >= 55, `Parallel call must wait for global 429 gate (delta=${otherCall.at - nidCalls[0].at}ms)`);
});
