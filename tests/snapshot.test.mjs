import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const JS_FILES = ['bookmarklet.js', 'fc-core.js', 'helper.js', 'inject.js', 'sidepanel.js'];

function loadCoreSandbox() {
  const coreSrc = fs.readFileSync(path.join(ROOT, 'fc-core.js'), 'utf8');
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
    Promise,
    URL,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
    },
    setTimeout,
    clearTimeout,
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(coreSrc, sandbox, { filename: 'fc-core.js' });
  return sandbox;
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
  const bm = fs.readFileSync(path.join(ROOT, 'bookmarklet.js'), 'utf8');
  assert.match(bm, /prev\.heartbeatInterval\)\s*clearInterval\(prev\.heartbeatInterval\)/, 'teardown must clear prev.heartbeatInterval');
  assert.match(bm, /prev\.heartbeatChannel\)\s*prev\.heartbeatChannel\.close\(\)/, 'teardown must close prev.heartbeatChannel');
  assert.match(bm, /fcState\.heartbeatInterval\s*=\s*setInterval\(fcBeat519/, 'fcBeat519 interval must be registered in fcState');
  assert.match(bm, /fcState\.heartbeatChannel\s*=\s*fcBc519/, 'fcBc519 channel must be registered in fcState');
  assert.doesNotMatch(bm, /window\.addEventListener\(\s*['"]storage['"]/, 'must use fcOnWindow("storage", ...) to prevent listener leaks');
  assert.match(bm, /fcOnWindow\(\s*['"]storage['"]/, 'storage listener must be registered via fcOnWindow');
});

test('version strings (panel and core) are synchronized across files', () => {
  const bm = fs.readFileSync(path.join(ROOT, 'bookmarklet.js'), 'utf8');
  const html = fs.readFileSync(path.join(ROOT, 'sidepanel.html'), 'utf8');
  const sp = fs.readFileSync(path.join(ROOT, 'sidepanel.js'), 'utf8');
  const core = fs.readFileSync(path.join(ROOT, 'fc-core.js'), 'utf8');
  const inj = fs.readFileSync(path.join(ROOT, 'inject.js'), 'utf8');

  const m = bm.match(/FC_PANEL_VERSION\s*=\s*'([^']+)'/);
  assert.ok(m, 'FC_PANEL_VERSION not found in bookmarklet.js');
  const version = m[1];
  assert.ok(html.includes(`'${version}'`), `sidepanel.html fallback version must match ${version}`);
  assert.ok(sp.includes(`'v${version}-live'`), `sidepanel.js CURRENT_VERSION_TAG must match v${version}-live`);

  const cm = core.match(/FC_CORE_VERSION\s*=\s*'([^']+)'/);
  assert.ok(cm, 'FC_CORE_VERSION not found in fc-core.js');
  const coreVer = cm[1];
  assert.ok(bm.includes(`'${coreVer}'`), `bookmarklet.js FC_CORE_VERSION must match ${coreVer}`);
  assert.ok(html.includes(coreVer), `sidepanel.html must load ${coreVer}`);
  assert.ok(inj.includes(coreVer), `inject.js fallback loader must match ${coreVer}`);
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
  const inj = fs.readFileSync(path.join(ROOT, 'inject.js'), 'utf8');

  assert.equal(snap.hasProgramId24Default, true, 'Upstream Family Card program_id=24 default should be present');
  assert.ok(snap.routes.includes('/online-application-family-card'), 'Main Family Card route must exist upstream');
  assert.deepEqual(snap.criticalKeysMissing, [], `Missing upstream form keys: ${snap.criticalKeysMissing.join(', ')}`);
  assert.deepEqual(snap.criticalMethodsMissing, [], `Missing upstream hydration methods: ${snap.criticalMethodsMissing.join(', ')}`);

  const injRoutes = Array.from(new Set(inj.match(/\/online-application-family-card(?:\/[a-z-]+)?/g) || []));
  for (const r of injRoutes) {
    assert.ok(
      snap.routes.some((ur) => ur === r || ur.startsWith(r + '/')),
      `Route referenced in inject.js missing from upstream snapshot: ${r}`
    );
  }
});

test('shared income, abroad-country, profession-alias, and marital helpers are deduplicated into fc-core.js', () => {
  const inj = fs.readFileSync(path.join(ROOT, 'inject.js'), 'utf8');
  const sp = fs.readFileSync(path.join(ROOT, 'sidepanel.js'), 'utf8');
  const sharedFns = [
    'normalizeProfessionAlias',
    'professionAliasDef',
    'professionAliasIncomeMid',
    'incomeForProfession',
    'incomeRollStepFor',
    'incomeRangeFor',
    'rollIncome',
    'incomeGuessForProfession',
    'isGuessedIncome',
    'incomeForHeadProfession',
    'incomeGuessForHeadProfession',
    'incomeGuessForHeadDomestic',
    'normalizeAbroadCountry',
    'abroadCountryIncomeMid',
    'maritalIdForGender',
  ];
  for (const fn of sharedFns) {
    const rx = new RegExp(`^\\s*(?:async\\s+)?function\\s+${fn}\\s*\\(`, 'm');
    assert.doesNotMatch(inj, rx, `${fn} should not be duplicated in inject.js`);
    assert.doesNotMatch(sp, rx, `${fn} should not be duplicated in sidepanel.js`);
  }
});

test('fc-core.js behavioral checks: maritalIdForGender, abroadCountryIncomeMid, and income helpers', () => {
  const core = loadCoreSandbox();

  // Bug #1 regression: blank/unknown gender must NOT flip Widow (103) to Widower (276)
  assert.equal(core.maritalIdForGender(103, null), 103);
  assert.equal(core.maritalIdForGender(103, ''), 103);
  assert.equal(core.maritalIdForGender(103, undefined), 103);
  assert.equal(core.maritalIdForGender(103, 24), 103);
  assert.equal(core.maritalIdForGender(103, 'female'), 103);
  assert.equal(core.maritalIdForGender(103, 23), 276);
  assert.equal(core.maritalIdForGender(103, 'male'), 276);
  assert.equal(core.maritalIdForGender(276, 24), 103);
  assert.equal(core.maritalIdForGender(276, null), 276);

  // Bug #2 regression: abroadCountryIncomeMid normalizes country names AND checks DOB age < 18
  assert.equal(core.normalizeAbroadCountry('saudi'), 'saudi');
  assert.equal(core.normalizeAbroadCountry('Saudi Arabia'), 'saudi');
  assert.equal(core.normalizeAbroadCountry('সৌদি আরব'), 'saudi');
  assert.equal(core.normalizeAbroadCountry('Unknown Land'), 'other');

  assert.equal(core.abroadCountryIncomeMid({ is_abroad: 1, age: 30, abroad_country: 'Saudi Arabia' }), 420000);
  assert.equal(core.abroadCountryIncomeMid({ is_abroad: 1, age: 30, abroad_country: 'saudi' }), 420000);
  assert.equal(core.abroadCountryIncomeMid({ is_abroad: 1, age: 12, abroad_country: 'saudi' }), 0);
  const childDobYear = new Date().getFullYear() - 10;
  assert.equal(core.abroadCountryIncomeMid({ is_abroad: 1, dob: `${childDobYear}-05-10`, abroad_country: 'Saudi Arabia' }), 0);
  assert.equal(core.abroadCountryIncomeMid({ is_abroad: 0, age: 30, abroad_country: 'saudi' }), 0);

  // Income roll & profession alias sanity
  assert.equal(core.normalizeProfessionAlias('Government Teacher'), 'government_teacher');
  const rolled = core.rollIncome(420000);
  assert.equal(core.isGuessedIncome(rolled, 420000), true);
  assert.equal(rolled % 20000, 0);
});
