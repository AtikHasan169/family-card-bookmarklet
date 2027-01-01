#!/usr/bin/env node
/**
 * Extracts an upstream compatibility snapshot from a downloaded fc.bhata.gov.bd app.*.js bundle.
 * Usage: node scripts/capture-upstream-snapshot.mjs [path/to/app.hash.js]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DEFAULT_BUNDLE = '/data/user/0/ai.antigem/files/home/projects/fc-bhata-sources/js/app.93168980.js';
const bundlePath = process.argv[2] || DEFAULT_BUNDLE;
const outPath = path.join(ROOT, 'tests', 'fixtures', 'upstream-vue-snapshot.json');

const src = fs.readFileSync(bundlePath, 'utf8');
const sha256 = crypto.createHash('sha256').update(src).digest('hex');

const routes = Array.from(
  new Set(src.match(/\/online-application-family-card[a-zA-Z0-9_/:.-]*/g) || [])
).sort();

const startIdx = src.indexOf('draftDirtyModules');
const dataStart = src.lastIndexOf('data(){return{', startIdx);
const formSlice = dataStart >= 0 ? src.slice(dataStart, dataStart + 100000) : '';

const dataObjMatch = formSlice.match(/,data:\{([^}]+)\}/);
const formDataKeys = dataObjMatch
  ? Array.from(new Set(Array.from(dataObjMatch[1].matchAll(/([a-zA-Z0-9_]+):/g), (m) => m[1]))).sort()
  : [];

const allBundleIdentifiers = Array.from(
  new Set(Array.from(src.matchAll(/\b([a-zA-Z_][a-zA-Z0-9_]{2,})\b/g), (m) => m[1]))
);

const formMethods = Array.from(
  new Set(Array.from(formSlice.matchAll(/(?:async\s+)?([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\([^)]*\)\s*\{/g), (m) => m[1]))
).sort();

const criticalFormKeys = [
  'program_id', 'verification_type', 'verification_number', 'date_of_birth',
  'name_en', 'name_bn', 'father_name_en', 'father_name_bn', 'mother_name_en', 'mother_name_bn',
  'gender_id', 'religion', 'marital_status', 'division_id', 'district_id', 'thana_id',
  'union_id', 'location_type', 'sub_location_type', 'post_code', 'address',
  'permanent_division_id', 'permanent_district_id', 'permanent_thana_id', 'permanent_union_id',
  'account_type', 'bank_name', 'mfs_name', 'branch_name', 'account_number',
  'application_allowance_values', 'application_pmt', 'no_of_room', 'house_size',
];

const criticalMethods = [
  'hydrateCurrentLocationFromDraft',
  'hydratePermanentLocationFromDraft',
  'mergeDraftAllowanceAndPmtValues',
  'hydrateCashUsageRows',
  'applyComputedPmtScores',
  'markDraftModuleDirty',
  'visibleTabs',
];

const snapshot = {
  capturedAt: new Date().toISOString(),
  sourceFile: path.basename(bundlePath),
  sourceSha256: sha256,
  sourceBytes: Buffer.byteLength(src, 'utf8'),
  hasProgramId24Default: src.includes('this.data?.program_id||24') || src.includes('this.data.program_id||24'),
  routes,
  formDataKeys,
  formMethods,
  criticalKeysPresent: criticalFormKeys.filter((k) => formDataKeys.includes(k)),
  criticalKeysMissing: criticalFormKeys.filter((k) => !formDataKeys.includes(k)),
  criticalMethodsPresent: criticalMethods.filter((m) => formMethods.includes(m)),
  criticalMethodsMissing: criticalMethods.filter((m) => !formMethods.includes(m)),
  bundleIdentifierCount: allBundleIdentifiers.length,
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
console.log(`Saved upstream snapshot (${routes.length} routes, ${formDataKeys.length} data keys, ${formMethods.length} methods) -> ${outPath}`);
