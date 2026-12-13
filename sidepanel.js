'use strict';

// (v4.9.177) Photo URL trust: data:image bytes, https bhata /
// gateway hosts, or localhost dummy only. Arbitrary http(s) photo
// URLs from pull/import are dropped — rendering them would leak
// the user's IP/referrer and could carry auth in the injector.
function isTrustedPhotoDataUrl(value) {
  const v = String(value || '');
  if (/^data:image\/(jpeg|jpg|png|webp|gif|bmp);base64,/i.test(v)) return true;
  try {
    const u = new URL(v);
    if (u.protocol === 'https:' && (u.hostname === 'bhata.gov.bd' || u.hostname.endsWith('.bhata.gov.bd'))) return true;
    if ((u.protocol === 'http:' || u.protocol === 'https:')
      && (u.hostname === 'localhost' || u.hostname === '127.0.0.1')) return true;
    return false;
  } catch (_) { return false; }
}
// (v4.9.238) Old pull/import/session shapes used slot aliases and
// bare base64; normalize instead of silently dropping applicant.
function normalizePhotoSlot(slot) {
  const s = String(slot || 'image').trim().toLowerCase();
  if (['image', 'applicant', 'applicant_photo', 'applicant_image', 'photo', 'image_url'].includes(s)) return 'image';
  if (['signature', 'sign', 'sign_url', 'signature_url'].includes(s)) return 'signature';
  if (['house_image', 'house', 'house_photo', 'house_image_url'].includes(s)) return 'house_image';
  if (['nominee_image', 'nominee_photo'].includes(s)) return 'nominee_image';
  if (['nominee_signature', 'nominee_sign'].includes(s)) return 'nominee_signature';
  return '';
}
function isPlaceholderPhotoUrl(value) {
  const v = String(value || '').trim();
  if (!v || v.startsWith('data:')) return false;
  return /(placeholder|no[-_ ]?image|no[-_ ]?photo|default[-_ ]?(image|photo|avatar)|avatar[-_ ]?default|dummy[-_ ]?(image|photo)|blank[-_ ]?(image|photo)|image[-_ ]?not[-_ ]?found|assets\/images\/[^/?#]+\.png($|[?#])|(^|\/)(profile|sign|house_profile)\.png($|[?#]))/i.test(v);
}
function isStrippedPhotoEntry(im) {
  if (!im || !normalizePhotoSlot(im.slot)) return false;
  const v = String(im.dataUrl || im.base64 || im.url || '').trim();
  return !v || v.startsWith('blob:') || isPlaceholderPhotoUrl(v);
}
function normalizePhotoDataUrl(value) {
  const v = String(value || '').trim();
  if (/^data:image\/(jpeg|jpg|png|webp|gif|bmp);base64,/i.test(v)) return v;
  if (/^[A-Za-z0-9+/=\s]{100,}$/.test(v)) return 'data:image/jpeg;base64,' + v.replace(/\s+/g, '');
  // (v4.9.266) Relative stored path -> gateway cloud URL (the
  // form origin cannot resolve a panel-relative path).
  if (v && !/^https?:\/\//i.test(v) && !v.startsWith('blob:')
      && !isPlaceholderPhotoUrl(v)
      && /^(cloud|storage|family-card|online-application)\//i.test(v.replace(/^\/+/, ''))) {
    const rel = v.replace(/^\/+/, '');
    return (rel.startsWith('cloud/') || rel.startsWith('storage/'))
      ? 'https://gateway.bhata.gov.bd/' + rel
      : 'https://gateway.bhata.gov.bd/cloud/' + rel;
  }
  return v;
}
// (v4.9.266) blob: URLs belong to the panel origin and are
// invalid in the injector (form origin). Convert panel-side to
// dataURL bytes before payload/export/session so the photo
// survives. Returns {converted, failed}.
async function convertBlobPhotosInState() {
  let converted = 0, failed = 0;
  const list = (typeof state !== 'undefined' && Array.isArray(state.pulledImages))
    ? state.pulledImages : [];
  for (const im of list) {
    const v = im && String(im.dataUrl || im.url || '');
    if (!v.startsWith('blob:')) continue;
    try {
      const res = await fetch(v);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const blob = await res.blob();
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let bin = '';
      for (let i = 0; i < bytes.length; i += 32768) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
      }
      im.dataUrl = 'data:' + (blob.type || 'image/jpeg') + ';base64,' + btoa(bin);
      delete im.url;
      converted++;
    } catch (_) { failed++; }
  }
  if (converted && typeof saveSessionState === 'function') {
    try { saveSessionState(); } catch (_) {}
  }
  return { converted, failed };
}
function stateHasBlobPhotos() {
  return typeof state !== 'undefined' && Array.isArray(state.pulledImages)
    && state.pulledImages.some((im) => im
      && String(im.dataUrl || im.url || '').startsWith('blob:'));
}
function validPhotoEntry(im) {
  const slot = normalizePhotoSlot(im && im.slot);
  const dataUrl = normalizePhotoDataUrl(im && (im.dataUrl || im.base64 || im.url));
  return !!(slot && dataUrl && isTrustedPhotoDataUrl(dataUrl));
}
function dedupePhotoEntries(list) {
  const bySlot = new Map();
  for (const im of (Array.isArray(list) ? list : [])) {
    if (!validPhotoEntry(im)) continue;
    const slot = normalizePhotoSlot(im.slot);
    const entry = { ...im, slot, dataUrl: normalizePhotoDataUrl(im.dataUrl || im.base64 || im.url) };
    const old = bySlot.get(slot);
    const score = (x) => (x.replace ? 2 : 0) + (x.captured || x.source === 'camera' || x.source === 'upload' ? 1 : 0);
    if (!old || score(entry) >= score(old)) bySlot.set(slot, entry);
  }
  return [...bySlot.values()];
}
const STORAGE_KEY = 'fc_pro_api_key';
const STORAGE_MODEL = 'fc_pro_model';
const STORAGE_AREA_PRESETS = 'fc_pro_area_presets';
const STORAGE_PROVIDER = 'fc_pro_api_provider';
const STORAGE_CUSTOM_URL = 'fc_pro_custom_url';
const STORAGE_CUSTOM_BEARER = 'fc_pro_custom_bearer';
const STORAGE_CUSTOM_THINKING = 'fc_pro_custom_thinking';
const CURRENT_VERSION_TAG = 'v4.9.274-live';
// (v4.9.243) Cross-Chrome-tab panel data (bookmarklet session
// publish/seed); injector requirement unchanged from v4.9.242.
// (v4.9.248) The panel requires injector v125. The bookmarklet
// replaces an older injector in place (unique protocol namespace
// + fresh load + destroy registry), so no page reload is needed
// after an update — even when a bfcache/SPA restore resurrects
// the old closure. The banner shows only while the replacement
// is still loading.
const EXPECTED_INJECTOR_VERSION = 'v149';
let injectorVersionKnown = '';
let injectorLoadFailedKnown = false;
let injectorVersionWaiters = [];
function injectorVersionNum(v) {
  const m = /^v(\d+)$/.exec(String(v || ''));
  return m ? Number(m[1]) : -1;
}
function injectorVersionBlocked() {
  // (v4.9.255) Only an OLDER injector blocks. Exact equality made
  // a newer injector (cache skew: cached panel vs fresh inject.js)
  // show "updating in place" and block forever; re-tapping the
  // bookmarklet re-ran the same skewed pair and never cleared it.
  return !!injectorVersionKnown
    && injectorVersionNum(injectorVersionKnown) < injectorVersionNum(EXPECTED_INJECTOR_VERSION);
}
function renderInjectorVersionBanner() {
  try {
    if (typeof document === 'undefined' || !document.body) return;
    let banner = document.getElementById('injectorVersionBanner');
    if (!injectorVersionBlocked()) {
      if (banner) banner.style.display = 'none';
      return;
    }
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'injectorVersionBanner';
      banner.setAttribute('role', 'alert');
      banner.style.cssText = 'position:sticky; top:0; z-index:60; background:#dc2626; color:#fff;'
        + ' font-size:13px; font-weight:700; padding:10px 12px; text-align:center;';
      document.body.insertBefore(banner, document.body.firstChild);
    }
    banner.textContent = injectorLoadFailedKnown
      ? '⚠ Injector update failed to load. Tap the bookmarklet again.'
      : '⚠ Injector (' + injectorVersionKnown + ') is updating in place. '
        + 'Auto-Fill and Pull unlock in a moment — no reload needed. If this stays, tap the bookmarklet again.';
    banner.style.display = '';
  } catch (_) {}
}
function noteInjectorVersion(version, loadFailed) {
  if (loadFailed !== undefined) injectorLoadFailedKnown = !!loadFailed;
  if (!version) { renderInjectorVersionBanner(); return injectorVersionBlocked(); }
  // Monotonic guard: a late stale reply from a replaced injector
  // must never re-block after the new version was noted.
  if (injectorVersionKnown
      && injectorVersionNum(version) < injectorVersionNum(injectorVersionKnown)) {
    renderInjectorVersionBanner();
    return injectorVersionBlocked();
  }
  injectorVersionKnown = String(version);
  renderInjectorVersionBanner();
  if (!injectorVersionBlocked()) {
    const waiters = injectorVersionWaiters;
    injectorVersionWaiters = [];
    waiters.forEach((resolve) => { try { resolve(false); } catch (_) {} });
  }
  return injectorVersionBlocked();
}
async function ensureInjectorVersionOk() {
  if (injectorVersionKnown && !injectorVersionBlocked()) return true;
  // (v4.9.248) The bookmarklet replaces the injector in place;
  // a known old version may become v123 within a second. Ask
  // the parent for status and wait for the new version before
  // blocking. A still-unknown version (standalone/dummy) does
  // not wedge the panel.
  try {
    if (typeof postToParent === 'function') postToParent({ action: 'FC_CHECK_STATUS' });
  } catch (_) {}
  await new Promise((resolve) => {
    const timer = setTimeout(resolve, injectorVersionKnown ? 4000 : 500);
    injectorVersionWaiters.push(() => { clearTimeout(timer); resolve(); });
  });
  return !injectorVersionBlocked();
}

// Dropdowns never stay focused/blue after a pick (v4.9.211):
// Android Chrome paints a focused select solid blue, so every
// select blurs on change (MFS already did; now all of them do).
try {
  if (typeof document !== 'undefined' && document && document.addEventListener) {
    document.addEventListener('change', (e) => {
      const t = e && e.target;
      if (t && t.tagName === 'SELECT' && typeof t.blur === 'function') t.blur();
    });
  }
} catch (_) {}

// Liquid Glass switch droplet + pointer shine (v4.9.194). Transform/
// opacity only; shine vars are rAF-throttled.
function positionHelperSwitchDroplet() {
  try {
    // (v4.9.239) No droplet layout work while the camera opens
    // (the navbar is frozen under the modal); unfreeze reschedules.
    if (typeof panelCameraOpening !== 'undefined' && panelCameraOpening) return;
    document.querySelectorAll('.helper-switch').forEach((sw) => {
      const active = sw.querySelector('.helper-switch-btn.active');
      if (!active || !active.offsetWidth) return;
      sw.style.setProperty('--drop-x', Math.max(0, active.offsetLeft - 2) + 'px');
      sw.style.setProperty('--drop-scale', String(active.offsetWidth / 34));
    });
  } catch (_) {}
}
function scheduleHelperSwitchDroplet() {
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(positionHelperSwitchDroplet);
  else positionHelperSwitchDroplet();
}
function bindLiquidGlassPointer() {
  try {
    if (window.__fcLiquidGlassBound) return;
    window.__fcLiquidGlassBound = true;
    document.querySelectorAll('.navbar, .helper-switch, #extractBtn, #autofillBtn').forEach((el) => {
      let frame = 0;
      const update = (e) => {
        if (frame) return;
        frame = (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (cb) => { cb(); return 0; })(() => {
          frame = 0;
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) return;
          el.style.setProperty('--shine-x', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
          el.style.setProperty('--shine-y', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
        });
      };
      el.addEventListener('pointermove', update, { passive: true });
      el.addEventListener('pointerdown', update, { passive: true });
      el.addEventListener('pointerup', (e) => {
        update(e);
        if (el.classList.contains('navbar')) return;
        el.classList.remove('liquid-jelly');
        void el.offsetWidth;
        el.classList.add('liquid-jelly');
      }, { passive: true });
      el.addEventListener('animationend', () => el.classList.remove('liquid-jelly'));
    });
    window.addEventListener('resize', positionHelperSwitchDroplet, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(positionHelperSwitchDroplet).catch(() => {});
  } catch (_) {}
}

// (v4.9.177) Escape any record/dump/name text before innerHTML —
// stored names come from AI/pull/import and must never become markup.
function escapeHtml(v) {
  return String(v === undefined || v === null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
// (v4.9.177) Parent (bhata page / dummy) origin discipline: only
// https *.bhata.gov.bd, localhost/127.0.0.1 (dummy), or a file:
// parent ('null' origin, dummy file compat) may talk to the panel,
// and replies go to that exact origin — never '*', except the
// file: case where '*' is the only reachable target.
let learnedParentOrigin = '';
function isAllowedParentOrigin(origin) {
  const o = String(origin || '');
  if (o === 'null') {
    try { return typeof location !== 'undefined' && location.protocol === 'file:'; } catch (_) { return false; }
  }
  try {
    const u = new URL(o);
    if (u.protocol === 'https:' && (u.hostname === 'bhata.gov.bd' || u.hostname.endsWith('.bhata.gov.bd'))) return true;
    if ((u.protocol === 'http:' || u.protocol === 'https:')
      && (u.hostname === 'localhost' || u.hostname === '127.0.0.1')) return true;
    return false;
  } catch (_) { return false; }
}
function parentTargetOrigin() {
  if (learnedParentOrigin && learnedParentOrigin !== 'null') return learnedParentOrigin;
  try {
    const q = new URLSearchParams(location.search).get('parent') || '';
    if (q && isAllowedParentOrigin(q)) return q;
    if (document.referrer) {
      const refOrigin = new URL(document.referrer).origin;
      if (isAllowedParentOrigin(refOrigin)) return refOrigin;
    }
    if (location.protocol === 'file:') return '*';
  } catch (_) {}
  return learnedParentOrigin === 'null' ? '*' : '';
}
function postToParent(message) {
  try {
    if (typeof window === 'undefined' || !window.parent) return false;
    // Exact targetOrigin below is the guard; a top-level panel
    // posting to itself is dropped by the browser on origin
    // mismatch, and panel outgoing actions are never handled
    // as incoming ones.
    const target = parentTargetOrigin();
    if (!target) return false;
    window.parent.postMessage(message, target);
    return true;
  } catch (_) { return false; }
}
// (v4.9.177) Endpoint validation: https only, except localhost /
// 127.0.0.1 dummy http. Returns {ok, url, error} — callers block
// the fetch and warn instead of sending secrets over plain http.
function validateEndpointUrl(raw, opts) {
  const allowEmpty = !!(opts && opts.allowEmpty);
  const text = String(raw || '').trim().replace(/\/+$/, '');
  if (!text) return allowEmpty ? { ok: true, url: '', error: '' } : { ok: false, url: '', error: 'Endpoint address is empty — set it in Settings.' };
  let u;
  try { u = new URL(text); } catch (_) { return { ok: false, url: '', error: 'Endpoint address is not a valid URL: ' + text }; }
  const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1';
  if (u.protocol === 'https:' || (u.protocol === 'http:' && local)) return { ok: true, url: text, error: '' };
  return { ok: false, url: '', error: 'Endpoint must be https (http only for localhost): ' + text };
}

const RELATION_OPTIONS = [
  { value: 'Auto', label: 'Auto (Son / Daughter)', id: null, gender: null },
  { value: 'Son', label: 'Son (পুত্র)', id: 160, gender: 'Male' },
  { value: 'Daughter', label: 'Daughter (কন্যা)', id: 161, gender: 'Female' },
  { value: 'Husband', label: 'Husband (স্বামী)', id: 159, gender: 'Male' },
  { value: 'Wife', label: 'Wife (স্ত্রী)', id: 186, gender: 'Female' },
  { value: 'Father', label: 'Father (পিতা)', id: 157, gender: 'Male' },
  { value: 'Mother', label: 'Mother (মাতা)', id: 158, gender: 'Female' },
  // Ids are the site's real type-41 ids (v4.9.37): Brother/Sister used
  // to be 162/163 and Father-/Mother-in-law 164/165, which are card
  // ids, not relations — the injector then wrote a wrong id to the
  // form. Grandfather/Grandmother and Brother-/Sister-in-law were
  // missing entirely, so a recalculated relation could not be shown.
  { value: 'Grandfather', label: 'Grandfather (দাদা)', id: 173, gender: 'Male' },
  { value: 'Grandmother', label: 'Grandmother (দাদী)', id: 174, gender: 'Female' },
  { value: 'Brother', label: 'Brother (ভাই)', id: 175, gender: 'Male' },
  { value: 'Sister', label: 'Sister (বোন)', id: 176, gender: 'Female' },
  { value: 'Father-in-law', label: 'Father-in-law (শ্বশুর)', id: 177, gender: 'Male' },
  { value: 'Mother-in-law', label: 'Mother-in-law (শ্বাশুড়ি)', id: 178, gender: 'Female' },
  { value: 'Brother-in-law', label: 'Brother-in-law (দেবর)', id: 179, gender: 'Male' },
  { value: 'Sister-in-law', label: 'Sister-in-law (ননদ)', id: 180, gender: 'Female' },
  { value: 'Son-in-law', label: 'Son-in-law (জামাতা)', id: 187, gender: 'Male' },
  { value: 'Daughter-in-law', label: 'Daughter-in-law (ছেলের বউ)', id: 182, gender: 'Female' },
  { value: 'Grandson', label: 'Grandson (নাতি)', id: 183, gender: 'Male' },
  { value: 'Granddaughter', label: 'Granddaughter (নাতিন)', id: 184, gender: 'Female' },
  { value: 'Paid Domestic Worker', label: 'Paid Domestic Worker (বেতনভুক্ত গৃহকর্মী)', id: 262, gender: null },
  { value: 'Other Relative', label: 'Other Relative (অন্যান্য আত্মীয়)', id: 263, gender: null },
  { value: 'Non-Relative', label: 'Non-Relative (অনাত্মীয়)', id: 264, gender: null },
  { value: 'Brother/Sister-in-law', label: 'Brother/Sister-in-law (শ্যালক/শ্যালিকা)', id: 265, gender: null }
];

const DOC_TYPE_OPTIONS = [
  { value: 'NID', label: 'NID (National ID)' },
  { value: 'BRN', label: 'BRN (Birth Certificate)' }
];

const GENDER_OPTIONS = [
  { value: 'Male', label: 'Male (পুরুষ)', id: 1 },
  { value: 'Female', label: 'Female (নারী)', id: 2 },
  { value: 'Other', label: 'Other (হিজড়া)', id: 3 }
];

const RELIGION_OPTIONS = [
  { value: 'Islam', label: 'ইসলাম (Islam)', id: 1 },
  { value: 'Hinduism', label: 'হিন্দু (Hinduism)', id: 2 },
  { value: 'Buddhism', label: 'বৌদ্ধ (Buddhism)', id: 3 },
  { value: 'Christianity', label: 'খ্রিস্টান (Christianity)', id: 4 },
  { value: 'Other', label: 'অন্যান্য (Other)', id: 5 }
];

const AREA_TYPE_OPTIONS = [
  { value: 1, label: 'পল্লী / ইউনিয়ন (Polli / Union)' },
  { value: 2, label: 'পৌরসভা (Pourashava)' },
  { value: 3, label: 'সিটি কর্পোরেশন (City Corporation)' }
];

const ETHNIC_OPTIONS = [
  { value: 0, label: 'না (No)' },
  { value: 1, label: 'হ্যাঁ (Yes)' }
];

// Head profession (type-34 list, real ids from the site's lookup —
// DIFFERENT from the member livelihood list, type 44).
const PROFESSION_OPTIONS = [
  { id: 109, label: 'শ্রমজীবী / Laborer' },
  { id: 181, label: 'গৃহীনি / House Wife' },
  { id: 150, label: 'দিনমজুর / Day Laborer' },
  { id: 151, label: 'কৃষিকাজ / Farmer' },
  { id: 149, label: 'ব্যবসা / Business' },
  { id: 107, label: 'চাকুরি / Service' },
  { id: 106, label: 'শিক্ষার্থী / Student' },
  { id: 108, label: 'কর্মহীন / Unemployed' },
  { id: 110, label: 'অন্যান্য / Others' }
];

// Member livelihood/profession (type-44 list, real ids from the site's
// lookup — DIFFERENT from the head's type-34 profession list above).
const LIVELIHOOD_OPTIONS = [
  { id: 210, label: 'কৃষিকাজ (শস্য/মৎস্য/প্রাণি/বন) / Agriculture' },
  { id: 211, label: 'ব্যবসা / Business' },
  { id: 212, label: 'বেসরকারি চাকরি / Private Job' },
  { id: 213, label: 'সরকারি চাকরি / Govt Job' },
  { id: 214, label: 'কৃষি/অকৃষি দিনমজুর / Agricultural/Non-Agricultural Day Laborer' },
  { id: 215, label: 'গার্মেন্টস কর্মী / Garment Worker' },
  { id: 216, label: 'রিকশা/ভ্যানচালক / Rickshaw/Van Driver' },
  { id: 217, label: 'পরিবহন শ্রমিক / Transport Worker' },
  { id: 218, label: 'হোটেল/রেস্টুরেন্ট কর্মী / Hotel/Restaurant Worker' },
  { id: 219, label: 'গৃহকর্মী / Domestic Worker' },
  { id: 220, label: 'ছাত্র/ছাত্রী / Student' },
  { id: 221, label: 'শিক্ষানবিশ / Apprentice' },
  { id: 222, label: 'বেকার / Unemployed' },
  { id: 223, label: 'অবসরপ্রাপ্ত/পেনশনভোগী / Retired/Pensioner' },
  { id: 224, label: 'বয়স্ক/অক্ষম/অসুস্থ / Elderly/Disabled/Sick' },
  { id: 225, label: 'গৃহিণী / Homemaker' },
  { id: 275, label: 'প্রযোজ্য নয়(শিশুদের ক্ষেত্রে) / Not Applicable (child)' },
  { id: 226, label: 'অন্যান্য / Others' }
];
// প্রবাসী (Bideshi) profession (v4.9.160): panel-only dropdown option
// for expatriate members. The site has no such profession — they get
// Others (226) there — so picking it stores livelihood 226 plus
// is_abroad 1, and a stored 226 + abroad Yes shows প্রবাসী selected.
// No pseudo-id is ever stored or sent to the site/injector.
// Leaving প্রবাসী for any other profession (incl. Others 226 itself
// or blank) clears abroad to No (v4.9.235): the abroad Yes came from
// the প্রবাসী pick, so it must not survive it — Elderly/Disabled/Sick
// abroad Yes with country income was the reported bug. A normal
// profession already abroad by an explicit toggle pick (e.g.
// Agriculture + abroad Yes) keeps abroad Yes on a profession change:
// only the প্রবাসী state (226 + abroad Yes) clears it. The country
// stays on the record (hidden) so re-picking প্রবাসী restores it.
const BIDESHI_PROFESSION_VALUE = 'bideshi';
function memberProfessionSelectValue(rec) {
  const r = rec || {};
  const alias = typeof normalizeProfessionAlias === 'function' ? normalizeProfessionAlias(r.profession_alias) : '';
  if (alias && typeof professionAliasCompatible === 'function' && professionAliasCompatible(alias, r, false)) return alias;
  if (Number(r.livelihood_profession_id) === 226 && Number(r.is_abroad) === 1) return BIDESHI_PROFESSION_VALUE;
  return r.livelihood_profession_id !== undefined && r.livelihood_profession_id !== null && String(r.livelihood_profession_id).trim() !== ''
    ? String(r.livelihood_profession_id) : '';
}
function applyMemberProfessionSelection(rec, value) {
  const wasBideshi = Number(rec.livelihood_profession_id) === 226 && Number(rec.is_abroad) === 1;
  const alias = typeof normalizeProfessionAlias === 'function' ? normalizeProfessionAlias(value) : '';
  if (alias && typeof applyProfessionAliasToRecord === 'function') {
    applyProfessionAliasToRecord(rec, alias, false);
    if (wasBideshi) rec.is_abroad = 0;
  } else if (value === BIDESHI_PROFESSION_VALUE) {
    delete rec.profession_alias;
    rec.livelihood_profession_id = 226;
    rec.is_abroad = 1;
    rec.is_gov_job_holder = 0;
  } else {
    delete rec.profession_alias;
    rec.livelihood_profession_id = value === '' ? undefined : Number(value);
    if (wasBideshi) rec.is_abroad = 0;
    rec.is_gov_job_holder = Number(rec.livelihood_profession_id) === 213 ? 1 : 0;
  }
  return rec.livelihood_profession_id;
}

// Head profession sync (v4.9.167): the head is one person in two
// places — head form type-34 `profession` + head member-row type-44
// `livelihood_profession_id`. Both ride the head record so neither
// can go missing while the other holds a valid value. গৃহকর্মী
// (Domestic Worker) is panel-only for the head, like প্রবাসী for
// members: the site head list has no domestic worker, so picking it
// stores Laborer 109 (head form) + Domestic Worker 219 (head row).
// No pseudo-id is ever stored or sent to the site/injector. A stored
// 109 + 219 shows গৃহকর্মী; picking normal Laborer stores 109 + 214,
// so it is never forced back.
const HEAD_DOMESTIC_PROFESSION_VALUE = 'grihokormi';
const LIVELIHOOD_TO_HEAD_PROFESSION = { 210: 151, 211: 149, 212: 107, 213: 107, 214: 150, 215: 109, 216: 109, 217: 109, 218: 109, 219: 109, 220: 106, 221: 109, 222: 108, 223: 110, 224: 110, 225: 181, 275: 110, 226: 110 };
const HEAD_TO_LIVELIHOOD_PROFESSION = { 151: 210, 149: 211, 107: 212, 150: 214, 109: 214, 106: 220, 108: 222, 110: 226, 181: 225 };
function validHeadProfessionId(v) {
  return v !== undefined && v !== null && String(v).trim() !== '' &&
    PROFESSION_OPTIONS.some((o) => o.id === Number(v));
}
function validLivelihoodId(v) {
  return v !== undefined && v !== null && String(v).trim() !== '' &&
    LIVELIHOOD_OPTIONS.some((o) => o.id === Number(v));
}
function headProfessionSelectValue(rec) {
  const r = rec || {};
  const alias = typeof normalizeProfessionAlias === 'function' ? normalizeProfessionAlias(r.profession_alias) : '';
  if (alias && typeof professionAliasCompatible === 'function' && professionAliasCompatible(alias, r, true)) return alias;
  if (Number(r.profession) === 109 && Number(r.livelihood_profession_id) === 219) return HEAD_DOMESTIC_PROFESSION_VALUE;
  if (validHeadProfessionId(r.profession)) return String(Number(r.profession));
  if (validLivelihoodId(r.livelihood_profession_id)) {
    const mapped = LIVELIHOOD_TO_HEAD_PROFESSION[Number(r.livelihood_profession_id)];
    if (mapped !== undefined) return String(mapped);
  }
  return '';
}
function applyHeadProfessionSelection(rec, value) {
  if (!rec) return undefined;
  delete rec._profession_defaulted;
  const alias = typeof normalizeProfessionAlias === 'function' ? normalizeProfessionAlias(value) : '';
  if (alias && typeof applyProfessionAliasToRecord === 'function') {
    applyProfessionAliasToRecord(rec, alias, true);
  } else if (value === HEAD_DOMESTIC_PROFESSION_VALUE) {
    delete rec.profession_alias;
    rec.profession = 109;
    rec.livelihood_profession_id = 219;
    rec.is_gov_job_holder = 0;
  } else if (value === '' || value === undefined || value === null) {
    delete rec.profession_alias;
    rec.profession = undefined;
    rec.livelihood_profession_id = undefined;
    rec.is_gov_job_holder = 0;
  } else if (validHeadProfessionId(value)) {
    delete rec.profession_alias;
    rec.profession = Number(value);
    rec.livelihood_profession_id = HEAD_TO_LIVELIHOOD_PROFESSION[Number(value)];
    rec.is_gov_job_holder = Number(rec.livelihood_profession_id) === 213 ? 1 : 0;
  }
  return rec.profession;
}
// Fill/validate both head profession ids in place. Explicit valid
// values always win (both kept when both are valid, e.g. pulled
// 109 + 219); a cross-list id is rescued to its own list; blank or
// invalid derives by age/gender, and a missing/unparseable DOB falls
// back to the adult default (head is a woman: Housewife 181 /
// Homemaker 225) instead of staying missing.
function syncHeadProfession(rec) {
  if (!rec) return rec;
  const alias = typeof normalizeProfessionAlias === 'function' ? normalizeProfessionAlias(rec.profession_alias) : '';
  if (alias && typeof applyProfessionAliasToRecord === 'function') {
    applyProfessionAliasToRecord(rec, alias, true);
    delete rec._profession_defaulted;
    return rec;
  }
  if (rec.profession_alias !== undefined) delete rec.profession_alias;
  let prof = validHeadProfessionId(rec.profession) ? Number(rec.profession) : undefined;
  let liv = validLivelihoodId(rec.livelihood_profession_id) ? Number(rec.livelihood_profession_id) : undefined;
  // Cross-list rescue: a type-44 id sitting in `profession` (or a
  // type-34 id in the livelihood key) is real data in the wrong key.
  if (prof === undefined && liv === undefined && validLivelihoodId(rec.profession)) liv = Number(rec.profession);
  if (prof === undefined && liv === undefined && validHeadProfessionId(rec.livelihood_profession_id)) prof = Number(rec.livelihood_profession_id);
  if (prof === undefined && validHeadProfessionId(rec.profession_id)) prof = Number(rec.profession_id);
  const age = calculateAgeYears(rec.dob);
  if (prof === undefined && liv !== undefined) prof = LIVELIHOOD_TO_HEAD_PROFESSION[liv];
  // A default guessed while the DOB was missing is not a hand pick:
  // once a real DOB arrives, the age derivation takes over.
  if (rec._profession_defaulted && age !== null && age !== undefined && age >= 0 &&
      (prof === 181 || prof === 151)) {
    prof = professionIdForAgeGender(age, rec.gender, true);
    liv = undefined;
    delete rec._profession_defaulted;
  }
  if (prof === undefined) {
    if (age !== null && age !== undefined && age >= 0) {
      prof = professionIdForAgeGender(age, rec.gender, true);
    } else {
      prof = rec.gender === 'Male' ? 151 : 181;
      rec._profession_defaulted = true;
    }
  }
  if (liv === undefined) {
    liv = (age !== null && age !== undefined && age >= 0 && age < 6 && prof === 110)
      ? 275 : HEAD_TO_LIVELIHOOD_PROFESSION[prof];
  }
  rec.profession = prof;
  rec.livelihood_profession_id = liv;
  rec.is_gov_job_holder = Number(liv) === 213 ? 1 : 0;
  return rec;
}

// --- Profession income table (v4.9.75) ---
// Typical annual income (Tk) guessed from a member's livelihood
// (type-44 ids above). User-confirmed 2026-11-22: Agriculture 60000
// was right; the rest lowered for poor applicant families and
// seasonal work — then re-checked 2026-11-22 against real wages
// (BBS ag wage ~620/day, garment minimum 12,500/month, BILS
// domestic ~5,300/month, rural pedal rickshaw net ~300–500/day):
// Private Job 96000 -> 120000, Garment 120000 -> 150000, Domestic
// 48000 -> 60000, Rickshaw/Van 96000 -> 72000 (not every day);
// Govt Job stays 180000 at the user's call (the new 2026 pay scale
// doubled it, but he kept the old number). A real income always
// wins over this guess; the head and students get 0. Income is never
// summed or scored — this only fills the required box so the form
// submits. The injector carries the same table; keep the two in
// step (tests/profession_income_test.js checks they match).
// (v4.9.75) A guess is no longer one fixed number: each table value
// is the middle of a +/-7% range (INCOME_RANGE_PCT), rolled once
// when the income is first guessed and then kept — so families stop
// looking identical, but the same family always shows the same
// number. 0-value professions stay exactly 0.
// (v4.9.91) Roll step is 5000 now (was 1000), so guesses read 55000/60000/65000.
const INCOME_RANGE_PCT = 0.07;
const INCOME_ROLL_STEP = 5000;

// Teacher profession aliases (v4.9.259): panel-only choices. The
// website has no teacher profession, so the record keeps
// profession_alias for display/session/export while the valid site
// ids ride beside it: member Private/Govt Job, head Service. Head
// and member teacher income midpoints are equal (not the lowered
// generic head Service guess). Ambiguous "Teacher" / "শিক্ষক" alone
// deliberately resolves to no alias.
const PROFESSION_ALIASES = {
  mpo_teacher: {
    value: 'mpo_teacher', label: 'এমপিওভুক্ত শিক্ষক / MPO Teacher',
    memberProfessionId: 212, headProfessionId: 107, govJobHolder: 0, income: 260000
  },
  government_teacher: {
    value: 'government_teacher', label: 'সরকারি শিক্ষক / Government Teacher',
    memberProfessionId: 213, headProfessionId: 107, govJobHolder: 1, income: 320000
  },
  private_non_mpo_teacher: {
    value: 'private_non_mpo_teacher', label: 'বেসরকারি (নন-এমপিও) শিক্ষক / Private (Non-MPO) Teacher',
    memberProfessionId: 212, headProfessionId: 107, govJobHolder: 0, income: 180000
  }
};
function normalizeProfessionAlias(value) {
  const raw = value && typeof value === 'object'
    ? (value.value ?? value.id ?? value.label ?? value.name ?? '') : value;
  const text = String(raw ?? '').normalize('NFC').trim();
  if (!text) return '';
  const key = text.toLowerCase().replace(/[\s-]+/g, '_');
  if (PROFESSION_ALIASES[key]) return key;
  for (const def of Object.values(PROFESSION_ALIASES)) {
    if (text === def.label || text === def.label.split('/')[0].trim()
        || text.toLowerCase() === def.label.split('/')[1].trim().toLowerCase()) return def.value;
  }
  if (/non[-\s]?mpo|নন[-\s]?এমপিও|বেসরকারি.*শিক্ষক|private.*teacher|teacher.*private/i.test(text)) return 'private_non_mpo_teacher';
  if (/এমপিওভুক্ত|এমপিও.*শিক্ষক|\bmpo\b.*teacher|teacher.*\bmpo\b/i.test(text)) return 'mpo_teacher';
  if (/সরকারি.*শিক্ষক|government.*teacher|govt\.?.*teacher|teacher.*government/i.test(text)) return 'government_teacher';
  return '';
}
function professionAliasDef(value) {
  const alias = normalizeProfessionAlias(value);
  return alias ? PROFESSION_ALIASES[alias] : null;
}
function professionAliasCompatible(value, rec, isHead) {
  const def = professionAliasDef(value);
  if (!def || !rec) return false;
  const liv = rec.livelihood_profession_id;
  if (liv !== undefined && liv !== null && String(liv).trim() !== ''
      && Number(liv) !== def.memberProfessionId) return false;
  if (isHead) {
    const prof = rec.profession;
    if (prof !== undefined && prof !== null && String(prof).trim() !== ''
        && Number(prof) !== def.headProfessionId) return false;
  }
  return true;
}
function applyProfessionAliasToRecord(rec, value, isHead) {
  const def = professionAliasDef(value);
  if (!rec || !def) return false;
  rec.profession_alias = def.value;
  rec.livelihood_profession_id = def.memberProfessionId;
  if (isHead || 'profession' in rec) rec.profession = def.headProfessionId;
  rec.is_gov_job_holder = def.govJobHolder;
  return true;
}
function resolveProfessionAlias(rawAlias, prevAlias, recLike, isHead, opts) {
  const raw = normalizeProfessionAlias(rawAlias);
  if (raw) return raw;
  const prev = normalizeProfessionAlias(prevAlias);
  if (!prev) return '';
  const o = opts || {};
  if (!o.rawProfessionPresent && !o.rawLivelihoodPresent) return prev;
  if (!professionAliasCompatible(prev, recLike || {}, isHead)) return '';
  // Pull: website ids cannot prove the alias, but the same person's
  // panel alias survives when the pulled ids still match its mapping.
  // Import/old JSON: compatible generic ids alone never infer it.
  if (o.source === 'pull' || !o.preserveOrder) return prev;
  return '';
}
function professionAliasIncomeMid(rec) {
  const def = rec ? professionAliasDef(rec.profession_alias) : null;
  return def ? def.income : 0;
}

const PROFESSION_INCOME = {
  210: 75000,  // Agriculture
  211: 90000,  // Business
  212: 130000, // Private Job
  213: 200000, // Govt Job
  214: 80000,  // Day Laborer
  215: 160000, // Garment Worker
  216: 80000,  // Rickshaw/Van Driver
  217: 105000,  // Transport Worker
  218: 80000,  // Hotel/Restaurant Worker
  219: 65000,  // Domestic Worker
  220: 0,      // Student
  221: 30000,  // Apprentice
  222: 0,      // Unemployed
  223: 0,      // Retired
  224: 0,      // Elderly/Disabled/Sick
  225: 0,      // Homemaker
  275: 0,      // Not Applicable
  226: 0       // Others
};
function incomeForProfession(professionId) {
  const v = PROFESSION_INCOME[Number(professionId)];
  return v === undefined ? 0 : v;
}
// The +/-7% range around a table value, rounded to the nearest 5000
// so the number still looks like a real yearly income. 0 stays 0.
function incomeRollStepFor(mid) {
  // Country income (v4.9.173): bigger roll step — country midpoints
  // are >= 360000. Government Teacher is 320000 and keeps the
  // approved nearest-5000 roll, so the country tier starts at 340000.
  const m = Number(mid) || 0;
  if (m >= 1000000) return 50000;
  if (m >= 340000) return 20000;
  return INCOME_ROLL_STEP;
}
function incomeRangeFor(mid) {
  const m = Number(mid) || 0;
  if (m === 0) return { low: 0, high: 0 };
  const step = incomeRollStepFor(m);
  return {
    low: Math.round(m * (1 - INCOME_RANGE_PCT) / step) * step,
    high: Math.round(m * (1 + INCOME_RANGE_PCT) / step) * step
  };
}
// Roll one multiple of 5000 inside the range. Callers roll ONCE and
// store the result as the person's income — never re-roll a stored
// value, or the panel and the form would disagree.
function rollIncome(mid) {
  const r = incomeRangeFor(mid);
  if (r.low === r.high) return r.low;
  const step = incomeRollStepFor(mid);
  const steps = Math.round((r.high - r.low) / step);
  return r.low + Math.floor(Math.random() * (steps + 1)) * step;
}
// The rolled guess for a profession id (0 for a 0-value profession
// or an unknown id).
function incomeGuessForProfession(professionId) {
  return rollIncome(incomeForProfession(professionId));
}
// Is this number still a guess from this profession — i.e. inside
// its range? The card handlers use it to tell a guess from a
// hand-typed income (a hand-typed number that happens to land inside
// the range is treated as a guess, the same trade-off as the old
// exact-match check).
function isGuessedIncome(value, mid) {
  const r = incomeRangeFor(mid);
  if (!(Number(value) >= r.low && Number(value) <= r.high)) return false;
  // Country guess values land on the tiered step (v4.9.173) — a
  // hand income inside the range but off-step is not a guess.
  if (Number(mid) >= 340000) return Number(value) % incomeRollStepFor(mid) === 0;
  return true;
}
// Head profession income (type-34 ids, v4.9.75): the head card never
// had an income row, so the head always showed 0. User-confirmed
// 2026-11-22, lowered from the member values ("make lower for
// head"): Farmer 36000, Business 60000, Service 72000, Day Laborer
// 48000, Laborer 48000; Housewife/Student/Unemployed/Others 0.
// Same +/-7% roll as members; the head uses her profession table
// directly, with no student-age override (Student is 0 in the table).
const HEAD_PROFESSION_INCOME = {
  151: 50000, // Farmer (site spells it "Farmar")
  149: 65000, // Business
  107: 80000, // Service
  150: 55000, // Day Laborer
  109: 55000, // Laborer
  181: 0,     // House Wife
  106: 0,     // Student
  108: 0,     // Unemployed
  110: 0      // Others
};
function incomeForHeadProfession(professionId) {
  const v = HEAD_PROFESSION_INCOME[Number(professionId)];
  return v === undefined ? 0 : v;
}
function incomeGuessForHeadProfession(professionId) {
  return rollIncome(incomeForHeadProfession(professionId));
}
// Head গৃহকর্মী (v4.9.168): less than member Domestic Worker.
const HEAD_DOMESTIC_INCOME = 55000;
function incomeGuessForHeadDomestic() { return rollIncome(HEAD_DOMESTIC_INCOME); }
function incomeMidForHeadRecord(rec) {
  const aliasMid = professionAliasIncomeMid(rec);
  if (aliasMid) return aliasMid;
  if (rec && Number(rec.livelihood_profession_id) === 219) return HEAD_DOMESTIC_INCOME;
  return incomeForHeadProfession(rec && rec.profession);
}
function incomeGuessForHeadRecord(rec) { return rollIncome(incomeMidForHeadRecord(rec)); }
// The income a member would show from a profession alone (v4.9.74,
// rolled since v4.9.75): student-age (6–24) with no profession (the
// derived Student) or Student itself is 0 — but an explicitly picked
// earning profession at 18-24 earns (v4.9.168: picking Day
// Laborer at 20 gave nothing, because age alone forced 0; under-18
// still gets 0; the
// profession pick already clears the Student flag). No profession on
// file falls back to the old Husband 60000 / others 0 rule, rolled
// the same way. A real income is never derived here —
// normalizeOutput's real-value branches win first, and the card's
// profession handler only overwrites an income that is still a guess
// (blank, 0, or inside the old profession's range).
// প্রবাসী country income (v4.9.173): a member abroad earns by the
// country they are in, whatever the profession (প্রবাসী stores Others
// 226, whose table value is 0 — that is why প্রবাসী income was 0).
// Lower-range yearly midpoints (web-checked monthly ranges, user
// approved 2026-12-06), same +/-7% roll nearest 5000. The country is
// panel-only data (abroad_country on the member record): it rides
// session/export/import, never a site field. Default Other country.
const ABROAD_COUNTRY_OPTIONS = [
  { value: 'saudi', label: 'সৌদি আরব / Saudi Arabia', income: 420000 },
  { value: 'uae', label: 'সংযুক্ত আরব আমিরাত / UAE', income: 420000 },
  { value: 'qatar', label: 'কাতার / Qatar', income: 360000 },
  { value: 'kuwait', label: 'কুয়েত / Kuwait', income: 480000 },
  { value: 'oman', label: 'ওমান / Oman', income: 360000 },
  { value: 'malaysia', label: 'মালয়েশিয়া / Malaysia', income: 480000 },
  { value: 'singapore', label: 'সিঙ্গাপুর / Singapore', income: 600000 },
  { value: 'south_korea', label: 'দক্ষিণ কোরিয়া / South Korea', income: 2160000 },
  { value: 'japan', label: 'জাপান / Japan', income: 1800000 },
  { value: 'italy_europe', label: 'ইতালি / ইউরোপ / Italy/Europe', income: 1440000 },
  { value: 'china', label: 'চীন / China', income: 600000 },
  { value: 'other', label: 'অন্য দেশ / Other country', income: 360000 }
];
const ABROAD_COUNTRY_INCOME = Object.fromEntries(ABROAD_COUNTRY_OPTIONS.map((o) => [o.value, o.income]));
function normalizeAbroadCountry(v) {
  return ABROAD_COUNTRY_INCOME[v] !== undefined ? v : 'other';
}
function abroadCountryIncomeMid(entry) {
  if (!entry || Number(entry.is_abroad) !== 1) return 0;
  if (entry.age !== null && entry.age !== undefined && entry.age < 18) return 0;
  return ABROAD_COUNTRY_INCOME[normalizeAbroadCountry(entry.abroad_country)];
}
function incomeGuessForMember(entry, profId) {
  const countryMid = abroadCountryIncomeMid(entry);
  if (countryMid) return rollIncome(countryMid);
  const isStudentAge = entry && entry.age !== null && entry.age !== undefined && entry.age >= 6 && entry.age <= 24;
  const hasProf = profId !== undefined && profId !== null && String(profId).trim() !== '';
  if (isStudentAge && (!hasProf || Number(profId) === 220 || entry.age < 18)) return 0;
  const aliasMid = professionAliasIncomeMid(entry);
  if (aliasMid) return rollIncome(aliasMid);
  if (hasProf) return incomeGuessForProfession(profId);
  return entry && entry.relation === 'Husband' ? rollIncome(60000) : 0;
}
// The midpoint behind incomeGuessForMember — for the card handler's
// "is this still a guess" check, which tests range membership instead
// of equality now that guesses are rolled (v4.9.75).
function incomeGuessMidForMember(entry, profId) {
  const countryMid = abroadCountryIncomeMid(entry);
  if (countryMid) return countryMid;
  const isStudentAge = entry && entry.age !== null && entry.age !== undefined && entry.age >= 6 && entry.age <= 24;
  const hasProf = profId !== undefined && profId !== null && String(profId).trim() !== '';
  if (isStudentAge && (!hasProf || Number(profId) === 220 || entry.age < 18)) return 0;
  const aliasMid = professionAliasIncomeMid(entry);
  if (aliasMid) return aliasMid;
  if (hasProf) return incomeForProfession(profId);
  return entry && entry.relation === 'Husband' ? 60000 : 0;
}
// Legacy pre-raise tables (v4.9.169): incomes guessed before the
// 2026-12-06 raise (v4.9.168) sit outside the NEW old-profession
// range — e.g. an Agriculture guess of 60000 vs the new 70000-80000
// range — so the card handlers mistook them for hand-typed income
// and a profession change left the income unchanged. A value inside
// the OLD profession's legacy range is still a guess and re-derives
// on a profession change; a value outside both ranges is real/hand
// income and never moves.
const LEGACY_PROFESSION_INCOME = {
  210: 60000, 211: 84000, 212: 120000, 213: 180000, 214: 72000,
  215: 150000, 216: 72000, 217: 96000, 218: 72000, 219: 60000,
  221: 24000
};
const LEGACY_HEAD_PROFESSION_INCOME = {
  151: 36000, 149: 60000, 107: 72000, 150: 48000, 109: 48000
};
const LEGACY_HEAD_DOMESTIC_INCOME = 60000;
function legacyIncomeMidForMember(entry, profId) {
  const isStudentAge = entry && entry.age !== null && entry.age !== undefined && entry.age >= 6 && entry.age <= 24;
  const hasProf = profId !== undefined && profId !== null && String(profId).trim() !== '';
  if (isStudentAge && (!hasProf || Number(profId) === 220 || entry.age < 18)) return 0;
  if (hasProf) return LEGACY_PROFESSION_INCOME[Number(profId)] || 0;
  return entry && entry.relation === 'Husband' ? 60000 : 0;
}
function legacyIncomeMidForHead(rec) {
  if (!rec) return 0;
  if (professionAliasIncomeMid(rec)) return 0;
  if (Number(rec.livelihood_profession_id) === 219) return LEGACY_HEAD_DOMESTIC_INCOME;
  return LEGACY_HEAD_PROFESSION_INCOME[Number(rec.profession)] || 0;
}
function isLegacyGuessedIncome(value, legacyMid) {
  return Number(legacyMid) > 0 && isGuessedIncome(value, legacyMid);
}
// Every midpoint the current income could still be a guess from
// (v4.9.233): the current state alone is not enough — a প্রবাসী
// (Others 226) abroad in Japan carrying the old Husband-fallback
// 60000 guess was unrecognized (only Japan's range was checked, and
// 226 has no legacy entry), so it was mistaken for hand-typed income
// and no profession/country/abroad change ever moved it. Include the
// not-abroad profession guess, both legacy tables, the country
// guess, and the Husband fallback.
function memberIncomeOldGuessMids(entry, profId) {
  if (!entry) return [];
  const notAbroad = { ...entry, is_abroad: 0 };
  const mids = [
    professionAliasIncomeMid(entry),
    incomeGuessMidForMember(entry, profId),
    incomeGuessMidForMember(notAbroad, profId),
    legacyIncomeMidForMember(entry, profId),
    legacyIncomeMidForMember(notAbroad, profId),
    incomeForProfession(profId),
    LEGACY_PROFESSION_INCOME[Number(profId)] || 0,
    abroadCountryIncomeMid(entry),
    entry.relation === 'Husband' ? 60000 : 0
  ];
  return [...new Set(mids.map(Number).filter((m) => m > 0))];
}
// Re-derive a member income after a profession / abroad / country
// change (v4.9.173): only while the current income is blank, 0 (the
// old প্রবাসী 0 included), or inside one of the OLD guess ranges —
// a hand/real income outside every range never moves, and an income
// the user typed by hand (income_explicit, v4.9.233) never moves at
// all. An income already inside the NEW guess range keeps its exact
// rolled value (rolled once, kept — a profession change abroad must
// not re-roll the country income). Returns true when it changed.
function rederiveMemberIncome(entry, oldMids) {
  if (!entry || entry.income_explicit === true) return false;
  const cur = entry.estimate_annual_income;
  const blank = cur === undefined || cur === null || String(cur).trim() === '' || Number(cur) === 0;
  const recognized = blank || (oldMids || []).some((mid) => Number(mid) > 0 && isGuessedIncome(Number(cur), mid));
  if (!recognized) return false;
  const newMid = incomeGuessMidForMember(entry, entry.livelihood_profession_id);
  if (!blank && newMid > 0 && isGuessedIncome(Number(cur), newMid)) return false;
  entry.estimate_annual_income = incomeGuessForMember(entry, entry.livelihood_profession_id);
  delete entry.income_explicit;
  return true;
}
// --- end profession income table ---

// Marital status (type-32 list, real ids from the site's lookup).
const MARITAL_OPTIONS = [
  { id: 101, label: 'বিবাহিত / Married' },
  { id: 102, label: 'অবিবাহিত / Unmarried' },
  { id: 103, label: 'বিধবা / Widow' },
  { id: 104, label: 'স্বামী নিগৃহীতা / Separated' },
  { id: 244, label: 'তালাকপ্রাপ্ত / Divorced' },
  { id: 245, label: 'দাম্পত্য বিচ্ছিন্ন / Maritally Separated' },
  { id: 276, label: 'বিপত্নীক / Widower' }
];

// (v4.9.139) Widow/widower is gendered: female বিধবা (103), male
// বিপত্নীক (276). Normalize any wrong-gender id everywhere.
function maritalIdForGender(id, gender) {
  const n = Number(id);
  const female = String(gender || '').toLowerCase() === 'female' || Number(gender) === 2 || Number(gender) === 24;
  const male = String(gender || '').toLowerCase() === 'male' || Number(gender) === 1 || Number(gender) === 23;
  if (n === 103 && male) return 276;
  if (n === 276 && female) return 103;
  return id;
}
const RELATION_ID_MAP = Object.fromEntries(RELATION_OPTIONS.filter((r) => r.id !== null).map((r) => [r.value, r.id]));
const ID_TO_RELATION_MAP = Object.fromEntries(RELATION_OPTIONS.filter((r) => r.id !== null).map((r) => [r.id, r.value]));
const RELATION_GENDER_MAP = Object.fromEntries(RELATION_OPTIONS.filter((r) => r.gender !== null).map((r) => [r.value, r.gender])),
  // Previous JSON used পুত্রবধূ / Putro Bondhu for the current
  // Daughter-in-law (ছেলের বউ, id 182). Canonicalise that legacy
  // alias on every import/normalize/recalculate path so old exports
  // stay valid instead of falling back to Son/Daughter.
  canonicalRelationName = (value) => {
    const rawValue = value && typeof value === 'object'
      ? (value.value || value.name || value.label || value.name_bn || value.name_en || value.relation || '')
      : value;
    const raw = String(rawValue ?? '').normalize('NFC').trim();
    if (!raw || RELATION_ID_MAP[raw] || raw === 'Auto' || raw === 'Head/Self' || raw === 'Self') return raw;
    const key = raw.toLowerCase().replace(/[_-]+/g, ' ').replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
    if (key.includes('পুত্রবধূ') || key.includes('পুত্রবধু') || key.includes('ছেলের বউ')
      || key.includes('putro bondhu') || key.includes('putrobodhu')
      || key.includes('putro bodhu') || key.includes('putra bodhu')
      || key === 'daughter in law') return 'Daughter-in-law';
    // Old/short/full label-as-value relations (previous JSON):
    // 'Mother-in-law (শাশুড়ি/শ্বাশুড়ি)', bare নাতনি/নাতিন, etc.
    const bnRel = { 'পুত্র': 'Son', 'কন্যা': 'Daughter', 'স্বামী': 'Husband', 'স্ত্রী': 'Wife',
      'পিতা': 'Father', 'মাতা': 'Mother', 'দাদা': 'Grandfather', 'দাদী': 'Grandmother',
      'ভাই': 'Brother', 'বোন': 'Sister', 'শ্বশুর': 'Father-in-law',
      'শাশুড়ি': 'Mother-in-law', 'শ্বাশুড়ি': 'Mother-in-law', 'দেবর': 'Brother-in-law',
      'ননদ': 'Sister-in-law', 'জামাতা': 'Son-in-law', 'নাতি': 'Grandson',
      'নাতনি': 'Granddaughter', 'নাতিন': 'Granddaughter',
      'বেতনভুক্ত গৃহকর্মী': 'Paid Domestic Worker', 'অন্যান্য': 'Other Relative',
      'অন্যান্য আত্মীয়': 'Other Relative', 'অনাত্মীয়': 'Non-Relative',
      'শ্যালক/শ্যালিকা': 'Brother/Sister-in-law', 'শ্যালক': 'Brother/Sister-in-law', 'শ্যালিকা': 'Brother/Sister-in-law' };
    if (bnRel[raw]) return bnRel[raw];
    const enKey = key.replace(/\s+/g, ' ');
    for (const opt of RELATION_OPTIONS.slice().sort((a, b) => String(b.value || '').length - String(a.value || '').length)) {
      if (!opt.value || opt.value === 'Auto') continue;
      const vKey = opt.value.toLowerCase().replace(/[_-]+/g, ' ');
      if (enKey === vKey || enKey.startsWith(vKey + ' ')) return opt.value;
      const bn = (opt.label.match(/\(([^)]+)\)/) || [])[1];
      if (bn && (raw === bn || key.includes(bn))) return opt.value;
    }
    for (const bn of Object.keys(bnRel)) if (key.includes(bn)) return bnRel[bn];
    return raw;
  };

const GENDER_ID_MAP = { Male: 1, Female: 2, Other: 3 };
// (v4.9.140) Relation-implied gender wins over AI/name/hand gender;
// adult Not Applicable profession must not stick.
function enforceRelationGenderAndProfession(rec, isHead) {
  if (!rec) return rec;
  if (!isHead && rec.relation) rec.relation = canonicalRelationName(rec.relation);
  const rel = rec.relation === 'Head/Self' ? 'Wife' : (rec.relation || '');
  if (RELATION_GENDER_MAP[rel]) {
    rec.gender = RELATION_GENDER_MAP[rel];
    rec.gender_id = GENDER_ID_MAP[rec.gender];
    if (!isHead && RELATION_ID_MAP[rel]) rec.relationship_id = RELATION_ID_MAP[rel];
  }
  const age = (rec.age !== null && rec.age !== undefined) ? rec.age : calculateAgeYears(rec.dob);
  if (age !== null && age !== undefined && age >= 6) {
    if (!isHead && Number(rec.livelihood_profession_id) === 275) {
      rec.livelihood_profession_id = professionIdForAgeGender(age, rec.gender, false);
    }
    if (Number(rec.profession) === 275) {
      const livMap = {210:151,211:149,212:107,213:107,214:150,215:109,216:109,217:109,218:109,219:109,220:106,221:109,222:108,223:110,224:110,225:181,226:110};
      rec.profession = livMap[Number(rec.livelihood_profession_id)] || professionIdForAgeGender(age, rec.gender, true);
    }
  }
  return rec;
}
const RELIGION_ID_MAP = { Islam: 1, Hinduism: 2, Buddhism: 3, Christianity: 4, Other: 5 };

// Previous JSON label-as-value validity (v4.9.201): old/short/full
// option labels in ID fields map back to the same numeric id on
// import/normalize, so a label-era export stays valid. Numeric ids
// pass through untouched; unknown labels return NaN like Number().
const LEGACY_OPTION_ALIASES = {
  88: ['নিরক্ষর', 'Illiterate', "Didn't study", 'নিরক্ষর / Didn\'t study'],
  89: ['অষ্টম', 'JSC', 'অষ্টম / JSC'], 90: ['এসএসসি', 'SSC', 'এসএসসি / SSC'],
  91: ['এইচএসসি', 'HSC', 'এইচএসসি / HSC'], 92: ['স্নাতক', 'Graduate', 'স্নাতক / Graduate'],
  93: ['স্নাতকোত্তর', 'Post Graduate', 'স্নাতকোত্তর / Post Graduate'],
  162: ['Social Welfare Allowance', 'সমাজকল্যাণ ভাতা', 'Social Welfare Allowance (সমাজকল্যাণ ভাতা)', 'সমাজসেবা ভাতা কার্ড', 'Social Welfare Allowance Card'],
  163: ['VGF / VGD', 'ভিজিএফ/ভিজিডি'], 164: ['Ration Card', 'রেশন কার্ড'],
  165: ['Fertilizer Card', 'সার প্রদান কার্ড'], 166: ['TCB Card', 'টিসিবি কার্ড'],
  167: ['Muktijoddha Card', 'মুক্তিযোদ্ধা কার্ড'], 168: ['Scholarship Card', 'উপবৃত্তি কার্ড'],
  169: ['Migrant Workers Welfare Card', 'প্রবাসী কল্যান কার্ড'], 170: ['Pension Card', 'পেনশন কার্ড'],
  171: ['Agriculture Card', 'কৃষি কার্ড'], 172: ['Fishermen Card', 'মৎস্যজীবী কার্ড'],
  188: ['প্রাক-প্রাথমিক', 'Pre-Primary', 'প্রাক-প্রাথমিক / Pre-Primary'],
  189: ['১ম শ্রেণি', 'Class 1', '১ম শ্রেণি / Class 1'],
  190: ['১ম–৪র্থ শ্রেণি', 'Class 1-4', '১ম–৪র্থ শ্রেণি / Class 1-4'],
  191: ['৫ম', 'Class 5', '৫ম / Class 5'],
  210: ['কৃষিকাজ', 'Agriculture', 'কৃষিকাজ / Agriculture'],
  214: ['দিনমজুর', 'Day Laborer', 'দিনমজুর / Day Laborer'],
  223: ['অবসরপ্রাপ্ত', 'Retired', 'অবসরপ্রাপ্ত / Retired'],
  241: ['পড়তে ও লিখতে পারে (Read & write)', 'Read & write'],
  242: ['শুধু পড়তে পারে (Read only)', 'Read only'],
  243: ['পড়তে/লিখতে পারে না (Cannot read or write)', 'Cannot read or write'],
  267: ['চিকিৎসা', 'Medical', 'চিকিৎসা (Medical — self or family)'],
  271: ['আয়বর্ধক কর্মসূচি', 'আয়বর্ধক কর্মসূচি', 'Income generating activities', 'আয়বর্ধক কর্মসূচি (Income generating activities)'],
  274: ['অন্যান্য (Other — please specify)', 'Other — please specify'],
  275: ['প্রযোজ্য নয়', 'প্রযোজ্য নয়', 'Not Applicable', 'প্রযোজ্য নয় / Not Applicable'],
  682: ['উপায় (Upay)', 'উপায়', 'Upay'],
  684: ['কোনো হিসাব নেই (No Account)', 'কোনো হিসাব নেই', 'No Account'],
};
function legacyLabelKey(v) {
  return String(v ?? '').normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
}
function optionIdFromLabel(value, options) {
  if (value === undefined || value === null || String(value).trim() === '') return NaN;
  const rawValue = value && typeof value === 'object'
    ? (value.id ?? value.value ?? value.label ?? value.name ?? '') : value;
  const num = Number(rawValue);
  if (Number.isFinite(num) && /^\d+(\.\d+)?$/.test(String(rawValue).trim())) return num;
  const key = legacyLabelKey(rawValue);
  const opts = Array.isArray(options) ? options : [];
  for (const opt of opts) {
    const id = Number(opt && (opt.id ?? opt.value));
    if (!Number.isFinite(id)) continue;
    const label = String((opt && opt.label) || '');
    const parts = [label, String((opt && opt.value) || '')]
      .concat(label.split('/'), (label.match(/\(([^)]+)\)/g) || []).map((x) => x.slice(1, -1)),
        [label.replace(/\([^)]*\)/g, '').trim()]);
    if (parts.some((part) => legacyLabelKey(part) === key)) return id;
    if ((LEGACY_OPTION_ALIASES[id] || []).some((a) => legacyLabelKey(a) === key)) return id;
  }
  return NaN;
}
function canonicalGenderName(value) {
  const raw = String(value && typeof value === 'object' ? (value.value || value.label || value.name || '') : (value ?? '')).normalize('NFC').trim();
  const key = raw.toLowerCase();
  if (key === 'female' || key === '2' || key === '24' || key === 'f' || raw.includes('মহিলা') || raw.includes('নারী') || key.includes('female')) return 'Female';
  if (key === 'male' || key === '1' || key === '23' || key === 'm' || raw.includes('পুরুষ') || key.includes('male')) return 'Male';
  if (key === 'other' || key === '3' || key === '95' || raw.includes('হিজড়া') || key.includes('other') || key.includes('trans')) return 'Other';
  return '';
}
function canonicalReligionName(value) {
  const raw = String(value && typeof value === 'object' ? (value.value || value.label || value.name || '') : (value ?? '')).normalize('NFC').trim();
  if (RELIGION_ID_MAP[raw]) return raw;
  if (/ইসলাম|islam|muslim/i.test(raw)) return 'Islam';
  if (/হিন্দু|hindu|সনাতন/i.test(raw)) return 'Hinduism';
  if (/বৌদ্ধ|buddh/i.test(raw)) return 'Buddhism';
  if (/খ্রিস্টান|christ/i.test(raw)) return 'Christianity';
  if (/অন্যান্য|other/i.test(raw)) return 'Other';
  const n = Number(raw);
  return ({ 1: 'Islam', 2: 'Hinduism', 3: 'Buddhism', 4: 'Christianity', 5: 'Other',
    96: 'Islam', 97: 'Hinduism', 98: 'Buddhism', 99: 'Christianity', 100: 'Other' })[n] || '';
}
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// (v4.9.135) The v38 sections (Bank / Address / Permanent Address /
// Socio-Economic / General / Nominee) NEVER render — New Form, AI,
// Pull, Import, or refresh/session restore (user 2026-12-03: "even if
// pull they shouldn't come they need to be hidden"). The old v39 gate
// showed them whenever the record carried any one pulled key, so a
// rooms pick saved in the session (no_of_room_name) brought the whole
// blank wall up on webpage refresh. Render-only: the field
// definitions and data keys stay, so normalizeOutput carry, session
// save, Raw JSON/export and the injector payload are unchanged.
// (v4.9.165) The MFS Number input is removed too (no-op on the
// application form); pulled/imported mfs_number data still rides
// the record/export/inject payload, provider dropdown stays.

// --- PMT leftover picks (v4.9.69) ---
// The PMT questions Auto-Fill + presets leave behind, now picked on
// the head card. Every option name is the site's own wording from
// getApplicationPageData (pmt.json) — nothing is renamed or
// paraphrased (user 2026-11-22, re Q22: the site asks "খানার কোন
// সদস্য কি কৃষি অথবা অকৃষি শ্রমিক হিসেবে নিয়োজিত আছেন?" with
// "কৃষি খাতে শ্রম / অকৃষি খাতে শ্রম / শ্রমিক/দিনমজুর নেই"). The
// The floor/wall/roof selects show the site's full option names.
// (v4.9.156) The one "Home made of" combo dropdown is gone — having
// floor+wall+roof in one bari type was troublesome (user 2026-12-04).
// (v4.9.158) মেঝে (Q536) stays a separate select; দেয়াল (Q30) +
// ছাদ (Q393) are one combo select of the 4 common pairs with an
// অন্যরকম fallback revealing separate দেয়াল/ছাদ selects. The record
// still stores pmt_floor/pmt_wall/pmt_roof ids. HOME_COMBOS stays
// only as the migration table for old sessions/exports that still
// carry a home_combo index.
const HOME_COMBOS = [
  { floor: 539, wall: 340, roof: 396, label: 'মেঝে মাটি + দেয়াল মাটি + ছাদ টিন' },
  { floor: 539, wall: 338, roof: 396, label: 'মেঝে মাটি + দেয়াল টিন + ছাদ টিন' },
  { floor: 539, wall: 341, roof: 396, label: 'মেঝে মাটি + দেয়াল সিমেন্ট + ছাদ টিন' },
  { floor: 537, wall: 338, roof: 396, label: 'মেঝে ঢালাই + দেয়াল টিন + ছাদ টিন' },
  { floor: 537, wall: 341, roof: 396, label: 'মেঝে ঢালাই + দেয়াল সিমেন্ট + ছাদ টিন' },
  { floor: 537, wall: 341, roof: 398, label: 'মেঝে ঢালাই + দেয়াল সিমেন্ট + ছাদ সিমেন্ট' },
  { floor: 538, wall: 341, roof: 398, label: 'মেঝে টাইলস + দেয়াল সিমেন্ট + ছাদ সিমেন্ট' }
];
// Leftover PMT option lists — the site's exact option names.
const PMT_KITCHEN_OPTIONS = [
  { id: 297, label: 'হ্যা' },
  { id: 298, label: 'না' }
];
const PMT_DINING_OPTIONS = [
  { id: 291, label: 'হ্যা' },
  { id: 292, label: 'না' }
];
const PMT_LAND_OPTIONS = [
  { id: 405, label: '০.৫০ একর বা তার কম' },
  { id: 406, label: '০.৫১-১.৫ একর পর্যন্ত' },
  { id: 407, label: '১.৫ একর বা তার বেশি' },
  { id: 408, label: 'কোন জমি নেই' }
];
const PMT_OWNERSHIP_OPTIONS = [
  { id: 572, label: 'নিজস্ব' },
  { id: 573, label: 'ভাড়া (একক)' },
  { id: 574, label: 'ভাড়া (সাবলেট)' },
  { id: 575, label: 'বিনা ভাড়া' },
  { id: 605, label: 'সরকারী খাস জমি/ আশ্রয়ন' }
];
// Household utility defaults (v4.9.203): exact site questions/options
// from getApplicationPageData (pmt.json), now visible/editable in the
// Household card instead of injector-only presets.
const PMT_WATER_OPTIONS = [
  { id: 399, label: 'টিউবওয়েল' },
  { id: 400, label: 'সাপ্লাই' },
  { id: 401, label: 'ঝরনা/ছড়া/ঝিরি' },
  { id: 543, label: 'বোতলজাত পানি' },
  { id: 544, label: 'কূপ/কুয়া' },
  { id: 545, label: 'পুকুর/নদী/খাল/লেক' },
  { id: 546, label: 'বৃষ্টির পানি' },
  { id: 547, label: 'ওয়াটার এটিএম বুথ (ড্রিংকওয়েল)' }
];
const PMT_LATRINE_OPTIONS = [
  { id: 386, label: 'স্যানিটারি/ উন্নত ল্যাট্রিন' },
  { id: 387, label: 'পিট/গর্ত' },
  { id: 388, label: 'কাঁচা/ঝুলন্ত' }
];
const PMT_ELECTRICITY_OPTIONS = [
  { id: 568, label: 'জাতীয় গ্রিড' },
  { id: 569, label: 'সৌরবিদ্যুৎ(সোলার)' },
  { id: 570, label: 'বিদ্যুৎ সুবিধা নেই' }
];
const PMT_FUEL_OPTIONS = [
  { id: 549, label: 'খড়/পাতা/তুষ/ভূষি' },
  { id: 550, label: 'কাঠ/খড়ি/লাকড়ি' },
  { id: 551, label: 'কয়লা/চারকোল/শুকনো গোবর' },
  { id: 552, label: 'কেরোসিন/প্যারাফিন' },
  { id: 553, label: 'পেট্রোল/ডিজেল' },
  { id: 554, label: 'বিদ্যুৎ' },
  { id: 555, label: 'সাপ্লাই গ্যাস' },
  { id: 556, label: 'এলপিজি গ্যাস' },
  { id: 557, label: 'বায়োগ্যাস' },
  { id: 558, label: 'অন্যান্য' }
];
const PMT_OCCUPATION_OPTIONS = [
  { id: 402, label: 'কৃষি খাতে শ্রম' },
  { id: 403, label: 'অকৃষি খাতে শ্রম' },
  { id: 404, label: 'শ্রমিক/দিনমজুর নেই' }
];
const PMT_LPG_OPTIONS = [
  { id: 590, label: '০ কেজি' },
  { id: 580, label: '০৫ কেজি' },
  { id: 581, label: '১০ কেজি' },
  { id: 582, label: '১২ কেজি' },
  { id: 583, label: '১৫ কেজি' },
  { id: 584, label: '২০ কেজি' },
  { id: 585, label: '২৫ কেজি' },
  { id: 586, label: '৩০ কেজি' },
  { id: 587, label: '৩৫ কেজি' },
  { id: 588, label: '৪০ কেজি' },
  { id: 589, label: '৫০ কেজি' }
];
const PMT_DIESEL_OPTIONS = [
  { id: 596, label: '০ কেজি' },
  { id: 597, label: '১-৫ কেজি' },
  { id: 598, label: '৬-১০ কেজি' },
  { id: 599, label: '১১-১৫ কেজি' },
  { id: 600, label: '১৬-২০ কেজি' },
  { id: 601, label: '২১-২৫ কেজি' },
  { id: 602, label: '২৬-৩০ কেজি' }
];
// Remittance (Q29, v4.9.118): the site's Yes/No options.
const PMT_REMITTANCE_OPTIONS = [
  { id: 275, label: 'হ্যা' },
  { id: 276, label: 'না' }
];
// Abroad counts (program fields 139/140/141, v4.9.118): the site's
// 0–6 options, value_bn '০'..'৬'. The record holds the COUNT (0–6,
// as the pull resolves it); the fill converts to the value id
// (male 688 + count, female 695 + count, hijra 702 + count).
const PMT_ABROAD_COUNT_OPTIONS = [
  { id: 0, label: '০' },
  { id: 1, label: '১' },
  { id: 2, label: '২' },
  { id: 3, label: '৩' },
  { id: 4, label: '৪' },
  { id: 5, label: '৫' },
  { id: 6, label: '৬' }
];
const PMT_FLOOR_OPTIONS = [
  { id: 537, label: 'ঢালাই (সিমেন্ট/কংক্রিট/ইট /পোড়ামাটি)' },
  { id: 538, label: 'টাইলস/মোজাইক' },
  { id: 539, label: 'মাটি' },
  { id: 540, label: 'কাঠ' },
  { id: 541, label: 'বাঁশ/চাটাই/তালগাছ/সুপারি গাছের গুড়ি' }
];
const PMT_WALL_OPTIONS = [
  { id: 338, label: 'টিন/কাঠের' },
  { id: 339, label: 'খড়/বাঁশ' },
  { id: 340, label: 'মাটির' },
  { id: 341, label: 'ইট/সিমেন্ট' },
  { id: 603, label: 'মিশ্র ইট/টিন/বাঁশ/কাঠ/মাটি' }
];
const PMT_ROOF_OPTIONS = [
  { id: 396, label: 'টিন/কাঠ' },
  { id: 397, label: 'বাঁশ/খড়' },
  { id: 398, label: 'ইট/সিমেন্ট' },
  { id: 542, label: 'ট্যালী' }
];
// Wall+roof combos (v4.9.158): the 4 common pairs. Any other pair
// (pulled/imported, or a partial pair) shows as অন্যরকম with the
// separate দেয়াল/ছাদ selects — values are never silently changed.
const WALL_ROOF_COMBOS = [
  { wall: 340, roof: 396, label: 'মাটির দেয়াল + টিন ছাদ' },
  { wall: 338, roof: 396, label: 'টিন/কাঠের দেয়াল + টিন ছাদ' },
  { wall: 341, roof: 396, label: 'ইট/সিমেন্ট দেয়াল + টিন ছাদ' },
  { wall: 341, roof: 398, label: 'ইট/সিমেন্ট দেয়াল + ইট/সিমেন্ট ছাদ' }
];
function wallRoofComboValue(wall, roof) {
  const w = wall === undefined || wall === null || String(wall).trim() === '' ? undefined : Number(wall);
  const r = roof === undefined || roof === null || String(roof).trim() === '' ? undefined : Number(roof);
  if (w === undefined && r === undefined) return '';
  return WALL_ROOF_COMBOS.some((c) => c.wall === w && c.roof === r) ? (w + ',' + r) : 'other';
}
function applyWallRoofCombo(head, value) {
  if (!head) return;
  if (value === 'other') return; // fallback picks set wall/roof individually
  if (!value) { head.pmt_wall = undefined; head.pmt_roof = undefined; return; }
  const parts = String(value).split(',');
  head.pmt_wall = Number(parts[0]);
  head.pmt_roof = Number(parts[1]);
}
// Durable assets (Q47, multi-answer) and rooms (Q500) — the site's
// exact option names, in the site's order. Q47 is the one PMT
// question with more than one answer; its options all carry a score
// (see PMT_SCORE_BY_OPTION), so the picker feeds the running total.
const PMT_ASSET_OPTIONS = [
  { id: 422, label: 'কম্পিউটার/ল্যাপটপ' },
  { id: 424, label: 'গাড়ী' },
  { id: 425, label: 'মোটর সাইকেল' },
  { id: 430, label: 'টেলিভিশন' },
  { id: 435, label: 'মোবাইল ফোন' },
  { id: 436, label: 'ক্যামেরা' },
  { id: 429, label: 'রেফ্রিজারেটর/ওভেন/ওয়াশিং মেশিন' },
  { id: 529, label: 'কার্পেট' },
  { id: 437, label: 'কৃষি সেচের পাওয়ার পাম্প' },
  { id: 560, label: 'সোলার প্যানেল' },
  { id: 559, label: 'বৈদ্যুতিক পাখা' },
  { id: 562, label: 'সোফা সেট' },
  { id: 563, label: 'খাট' },
  { id: 564, label: 'ডাইনিং টেবিল' },
  { id: 565, label: 'আলমারি/ওয়ারড্রব /শোকেস/ ড্রেসিং টেবিল' },
  { id: 561, label: 'পাওয়ার টিলার' },
  { id: 591, label: 'টিউবওয়েল' },
  { id: 566, label: 'নৌকা' },
  { id: 592, label: 'সাইকেল/রিকশা' },
  { id: 593, label: 'হিটার/ইনডাকশন চুলা' },
  { id: 594, label: 'ভিসিআর/ভিসিপি/ডিশ সংযোগ' },
];
const PMT_ROOMS_OPTIONS = [
  { id: 501, label: '১' },
  { id: 502, label: '২' },
  { id: 503, label: '৩' },
  { id: 504, label: '৪' },
  { id: 505, label: '৫' },
  { id: 506, label: '৬' },
  { id: 507, label: '৭' },
  { id: 508, label: '৮' },
  { id: 509, label: '৯' },
  { id: 510, label: '১০' },
  { id: 511, label: '১১' },
  { id: 512, label: '১২' },
  { id: 513, label: '১৩' },
  { id: 514, label: '১৪' },
  { id: 515, label: '১৫' },
  { id: 516, label: '১৬' },
  { id: 517, label: '১৭' },
  { id: 518, label: '১৮' },
  { id: 519, label: '১৯' },
  { id: 520, label: '২০' }
];
// User-confirmed default assets (2026-11-22): fan, bed, mobile,
// tubewell — the ones (nearly) every household has. Only the mobile
// scores (+14); the rest score 0.
const PMT_ASSET_DEFAULT_IDS = [559, 563, 435, 591];
// User-confirmed defaults for the leftover picks (2026-11-22):
// kitchen Yes (a separate kitchen is common), dining No (a dining
// room is uncommon), land 0.50 acre or less (most common), diesel
// 0 kg, LPG 0 kg when the fuel is not LPG, remittance No (most
// families receive none; Yes opens the abroad counts). Rooms have
// no default — picked by hand. Occupation (Q22, v4.9.218) defaults
// to 404 only when no labour-like profession exists (see
// applyPmtOccupationDerivation); it is not in this table because it
// depends on every member's profession.
const PMT_PICK_DEFAULTS = { kitchen: 297, dining: 292, land: 405, diesel: 596, lpg: 590, ownership: 572, remittance: 276, water: 399, latrine: 386, electricity: 568, fuel: 550 };
// PMT scores, non-zero options only (from getApplicationPageData).
// The running total is the sum of the picked answers' scores:
// -95 (poorest) to +237 (best-off). It is NOT the government's
// 0–1000 score — that one is made on the server — so it is never
// compared to the 777/814 bands.
const PMT_SCORE_BY_OPTION = {
  '530': { 531: 12, 532: 12, 533: 12, 535: 12 },
  '1': { 443: -20, 444: -40, 445: -40, 446: -50, 521: -60, 522: -60, 523: -60, 524: -60, 525: -60 },
  '7': { 330: -7, 331: -14, 332: -16, 333: -21, 526: -21, 527: -21, 528: -21 },
  '12': { 440: 4 },
  '14': { 383: 5, 384: 14 },
  '18': { 411: 18 },
  '36': { 297: -5 },
  '33': { 291: 6 },
  '393': { 398: 15 },
  '41': { 386: 7 },
  '25': { 405: 5, 406: 10, 407: 17 },
  '29': { 275: 9 },
  '22': { 402: -9, 403: -4 },
  '47': { 422: 21, 424: 9, 425: 11, 430: 7, 435: 14, 436: 21, 429: 14, 529: 30, 437: 8 }
};
// Household size / children count -> PMT option id (Q1 / Q7).
const PMT_COUNT_OPTION = {
  '1': { 1: 442, 2: 443, 3: 444, 4: 445, 5: 446, 6: 521, 7: 522, 8: 523, 9: 524, 10: 525 },
  '7': { 0: 329, 1: 330, 2: 331, 3: 332, 4: 333, 5: 526, 6: 527, 7: 528 }
};
// Education id -> [Q14 score, Q18 score]. Bands: illiterate and
// Class 1–5 score 0; Class 6–12 scores 5 (head) / 0 (spouse);
// above Class 13 scores 14 (head) / 18 (spouse).
const PMT_EDU_SCORE = {
  88: [0, 0], 188: [0, 0], 189: [0, 0], 190: [0, 0], 191: [0, 0], 199: [0, 0], 94: [0, 0],
  192: [5, 0], 89: [5, 0], 193: [5, 0], 90: [5, 0], 91: [5, 0],
  92: [14, 18], 93: [14, 18], 194: [14, 18], 195: [14, 18], 196: [14, 18], 197: [14, 18], 198: [14, 18]
};
// First pulled answer id for a PMT question, or undefined. Pulled
// answers look like { variable_id, question, answers: [{id, name}] }.
function pmtPulledAnswerId(pmtAnswers, qid) {
  if (!Array.isArray(pmtAnswers)) return undefined;
  const pa = pmtAnswers.find((e) => e && Number(e.variable_id) === Number(qid));
  if (!pa || !Array.isArray(pa.answers) || !pa.answers.length) return undefined;
  const id = Number(pa.answers[0] && pa.answers[0].id);
  return Number.isFinite(id) ? id : undefined;
}
// All pulled answer ids for a PMT question, or undefined. Q47
// (durable assets) is multi-answer, so the singular helper above
// only takes the first — this one takes the whole list.
function pmtPulledAnswerIds(pmtAnswers, qid) {
  if (!Array.isArray(pmtAnswers)) return undefined;
  const pa = pmtAnswers.find((e) => e && Number(e.variable_id) === Number(qid));
  if (!pa || !Array.isArray(pa.answers) || !pa.answers.length) return undefined;
  const ids = pa.answers.map((a) => Number(a && a.id)).filter((n) => Number.isFinite(n));
  return ids.length ? ids : undefined;
}
// Effective PMT picks for the head: raw (extract/pull) wins, then the
// imported form_defaults.pmt override, then the same person's previous
// record, then the pulled draft's answers, then the user defaults
// (kitchen Yes, dining No, land 0.5 acre, diesel 0, LPG 0 unless the
// fuel is LPG; assets fan/bed/mobile/tubewell). Floor/wall/roof are
// three separate picks (v4.9.156): explicit part, then the same
// person's previous part, then the pulled draft's part, else empty
// on a fresh form (no sticky default, v4.9.122). An old record's
// home_combo index only fills parts that are still missing.
// fuelId is the effective cooking fuel option id (550 wood
// unless overridden or pulled as LPG 556). importedAssets is the
// imported form_defaults.pmt['47'] override (a single id or a list) —
// it is a source for the assets, not a preserved entry: the head
// pick wins for Q47 now that the panel owns it.
function resolveHeadPmtPicks(rawHead, prevHead, fuelId, importedAssets, importedOccupation, importedPmt) {
  const raw = rawHead || {};
  const prev = prevHead || {};
  const pulled = Array.isArray(raw.pmt_answers) && raw.pmt_answers.length ? raw.pmt_answers : (Array.isArray(prev.pmt_answers) ? prev.pmt_answers : []);
  const num = (v) => (v === undefined || v === null || String(v).trim() === '' ? undefined : Number(v));
  const pick = (key, qid, defVal) => {
    const v = num(raw[key]) ?? num(prev[key]) ?? pmtPulledAnswerId(pulled, qid) ?? defVal;
    return v === undefined ? undefined : Number(v);
  };
  // A multi-answer pick (Q47 assets): any non-empty id list wins, in
  // the same precedence as pick. An empty list falls through — the
  // default preset applies, so "owns nothing" cannot be recorded.
  const toIds = (v) => {
    if (v === undefined || v === null || v === false) return undefined;
    const list = Array.isArray(v) ? v : [v];
    const ids = list.map((x) => Number(x)).filter((n) => Number.isFinite(n));
    return ids.length ? ids : undefined;
  };
  const imported = (importedPmt && typeof importedPmt === 'object') ? importedPmt : {};
  const pickImported = (key, qid, defVal) => {
    const v = num(raw[key]) ?? num(imported[qid] ?? imported[String(qid)]) ?? num(prev[key]) ?? pmtPulledAnswerId(pulled, qid) ?? defVal;
    return v === undefined ? undefined : Number(v);
  };
  const pickMulti = (key, qid, imported, defVal) =>
    toIds(raw[key]) ?? toIds(imported) ?? toIds(prev[key]) ?? pmtPulledAnswerIds(pulled, qid) ?? defVal;
  // Explicit-empty assets (v4.9.177): "owns nothing" is a real pick
  // when pmt_assets_explicit is set — it must not fall through to
  // the default preset, and the injector removes every Q47 tick.
  const assetsExplicit = (raw.pmt_assets_explicit === true && Array.isArray(raw.pmt_assets))
    || (Array.isArray(importedAssets) && importedAssets.length === 0)
    || (prev.pmt_assets_explicit === true && Array.isArray(prev.pmt_assets) && !Array.isArray(raw.pmt_assets));
  const out = {
    pmt_kitchen: pick('pmt_kitchen', 36, PMT_PICK_DEFAULTS.kitchen),
    pmt_dining: pick('pmt_dining', 33, PMT_PICK_DEFAULTS.dining),
    pmt_land: pick('pmt_land', 25, PMT_PICK_DEFAULTS.land),
    pmt_ownership: pick('pmt_ownership', 571, PMT_PICK_DEFAULTS.ownership),
    pmt_occupation: pick('pmt_occupation', 22, [402, 403, 404].includes(Number(importedOccupation)) ? Number(importedOccupation) : undefined),
    pmt_lpg: pick('pmt_lpg', 579, Number(pickImported('pmt_fuel', 548, fuelId ?? PMT_PICK_DEFAULTS.fuel)) === 556 ? undefined : PMT_PICK_DEFAULTS.lpg),
    pmt_diesel: pick('pmt_diesel', 595, PMT_PICK_DEFAULTS.diesel),
    pmt_remittance: pick('pmt_remittance', 29, PMT_PICK_DEFAULTS.remittance),
    pmt_water: pickImported('pmt_water', 40, PMT_PICK_DEFAULTS.water),
    pmt_latrine: pickImported('pmt_latrine', 41, PMT_PICK_DEFAULTS.latrine),
    pmt_electricity: pickImported('pmt_electricity', 567, PMT_PICK_DEFAULTS.electricity),
    pmt_fuel: pickImported('pmt_fuel', 548, PMT_PICK_DEFAULTS.fuel),
    pmt_assets: assetsExplicit
      ? ((Array.isArray(raw.pmt_assets) ? raw.pmt_assets : (Array.isArray(importedAssets) ? importedAssets : prev.pmt_assets)) || []).map(Number).filter((n) => Number.isFinite(n))
      : pickMulti('pmt_assets', 47, importedAssets, PMT_ASSET_DEFAULT_IDS),
    pmt_assets_explicit: assetsExplicit || undefined
  };
  // Floor/wall/roof (v4.9.156): three independent picks. An old
  // record's home_combo index migrates to its three parts, but an
  // explicit part always wins over the migrated one.
  const pulledFloor = pmtPulledAnswerId(pulled, 536);
  const pulledWall = pmtPulledAnswerId(pulled, 30);
  const pulledRoof = pmtPulledAnswerId(pulled, 393);
  const legacyComboIdx = [raw.home_combo, prev.home_combo]
    .find((v) => v !== undefined && v !== null && String(v).trim() !== '' && HOME_COMBOS[Number(v)]);
  const legacyCombo = legacyComboIdx === undefined ? null : HOME_COMBOS[Number(legacyComboIdx)];
  out.pmt_floor = num(raw.pmt_floor) ?? num(prev.pmt_floor) ?? pulledFloor ?? (legacyCombo ? legacyCombo.floor : undefined);
  out.pmt_wall = num(raw.pmt_wall) ?? num(prev.pmt_wall) ?? pulledWall ?? (legacyCombo ? legacyCombo.wall : undefined);
  out.pmt_roof = num(raw.pmt_roof) ?? num(prev.pmt_roof) ?? pulledRoof ?? (legacyCombo ? legacyCombo.roof : undefined);
  return out;
}
// form_defaults.pmt entries for the head's picks (the injector's
// override path). Only set entries have a value; rooms send the
// option id (501–520), not the count.
function pmtOverridesFromHead(head) {
  const h = head || {};
  const out = {};
  const set = (qid, v) => { if (v !== undefined && v !== null && String(v).trim() !== '') out[String(qid)] = Number(v); };
  const setMulti = (qid, v, explicit) => {
    if (!Array.isArray(v)) return;
    const ids = v.map(Number).filter((n) => Number.isFinite(n));
    if (ids.length || explicit) out[String(qid)] = ids;
  };
  set(36, h.pmt_kitchen);
  set(33, h.pmt_dining);
  set(25, h.pmt_land);
  set(571, h.pmt_ownership);
  set(40, h.pmt_water);
  set(41, h.pmt_latrine);
  set(567, h.pmt_electricity);
  set(548, h.pmt_fuel);
  set(22, h.pmt_occupation);
  set(29, h.pmt_remittance);
  set(500, h.no_of_room);
  set(579, h.pmt_lpg);
  set(595, h.pmt_diesel);
  set(536, h.pmt_floor);
  set(30, h.pmt_wall);
  set(393, h.pmt_roof);
  setMulti(47, h.pmt_assets, h.pmt_assets_explicit === true);
  return out;
}
// Warning text for the floor/wall/roof picks: the draft's own parts
// when they differ from the picked ones. The panel pick replaces
// them on Auto-Fill (v75 exactly-one) — the warning shows what is
// being replaced.
function homeComboWarningText(head) {
  const h = head || {};
  const pulled = Array.isArray(h.pmt_answers) ? h.pmt_answers : [];
  const f = pmtPulledAnswerId(pulled, 536);
  const w = pmtPulledAnswerId(pulled, 30);
  const r = pmtPulledAnswerId(pulled, 393);
  if (!f && !w && !r) return '';
  if (Number(h.pmt_floor) === Number(f) && Number(h.pmt_wall) === Number(w) && Number(h.pmt_roof) === Number(r)) return '';
  const nameOf = (list, id) => { const o = (list || []).find((x) => Number(x.id) === Number(id)); return o ? o.label : (id ? String(id) : '—'); };
  return `Draft-এ আছে: মেঝে ${nameOf(PMT_FLOOR_OPTIONS, f)}, দেয়াল ${nameOf(PMT_WALL_OPTIONS, w)}, ছাদ ${nameOf(PMT_ROOF_OPTIONS, r)} — Auto-Fill এগুলো বদলে দেবে।`;
}
// Per-member abroad (v4.9.156): each member card's "বিদেশে আছে কিনা"
// (is_abroad) is the source of truth for Q29 + the program abroad
// counts once a toggle has been touched (head.abroad_derived_from_
// members) or any member is Yes. Until then a pulled draft's Q29 /
// counts stand as pulled — derivation never silently zeroes them.
// Counts bucket by relation-implied gender first, then the gender
// string; Other counts as hijra. A member with no known gender still
// makes Q29 Yes but lands in no bucket.
function abroadCountsFromMembers(members) {
  const counts = { male: 0, female: 0, hijra: 0, any: false, total: 0, unknown: 0 };
  (Array.isArray(members) ? members : []).forEach((m) => {
    if (!m || Number(m.is_abroad) !== 1) return;
    counts.any = true;
    counts.total += 1;
    const gid = Number(m.gender_id ?? m.genderId ?? 0); const g = m.gender || (gid===23?'Male':gid===24?'Female':gid===95?'Other':'') || (typeof RELATION_GENDER_MAP !== 'undefined' && RELATION_GENDER_MAP[typeof canonicalRelationName !== 'undefined' ? canonicalRelationName(m.relation) : m.relation]) || '';
    if (g === 'Male') counts.male += 1;
    else if (g === 'Female') counts.female += 1;
    else if (g === 'Other') counts.hijra += 1; else counts.unknown += 1;
  });
  return counts;
}
function abroadDerivationActive(head, members) {
  return !!((head && head.abroad_derived_from_members === true) || abroadCountsFromMembers(members).any);
}
// Apply the derivation onto the head record. Returns { active, total }.
function applyAbroadDerivation(data) {
  const head = (data && data.head) || null;
  if (!head) return { active: false, total: 0 };
  const counts = abroadCountsFromMembers(data.family_members);
  const active = head.abroad_derived_from_members === true || counts.any;
  if (!active) {
    const kept = ['program_abroad_male', 'program_abroad_female', 'program_abroad_hijra']
      .reduce((sum, k) => sum + Math.min(6, Math.max(0, Number(head[k]) || 0)), 0);
    return { active: false, total: kept };
  }
  head.abroad_derived_from_members = true;
  head.pmt_remittance = counts.any ? 275 : 276;
  head.program_abroad_male = Math.min(6, counts.male);
  head.program_abroad_female = Math.min(6, counts.female);
  head.program_abroad_hijra = Math.min(6, counts.hijra);
  head.abroad_count_overflow = Math.max(0,counts.male-6)+Math.max(0,counts.female-6)+Math.max(0,counts.hijra-6); head.abroad_unknown_gender = counts.unknown; return { active: true, total: counts.total, unknown: counts.unknown, overflow: head.abroad_count_overflow };
}
// Q22 occupation (v4.9.172 agriculture, v4.9.218 no-labour default):
// any member কৃষিকাজ (livelihood 210) or head Farmer (profession
// 151 / row livelihood 210) makes PMT Q22 কৃষি খাতে শ্রম (402).
// Profession is source of truth, like abroad derivation: Q22 locks
// while agriculture exists. The prior hand/pulled value is stored
// once and restored when agriculture is removed, so a solely-derived
// 402 never goes stale. With no agriculture, Q22 defaults to
// শ্রমিক/দিনমজুর নেই (404) ONLY when no labour-like profession exists
// in the household and Q22 is blank. A labour-like profession (day
// labourer 214 / head Day Laborer 150 / head Laborer 109, and the
// worker livelihoods 215-219 + apprentice 221) is never silently
// classified as 402/403/404: a hand/pulled/imported Q22 value is
// preserved, otherwise Q22 stays blank for a hand pick / audit
// warning. A 404 this code defaulted is marked
// pmt_occupation_defaulted_no_labour so it clears (back to blank)
// if a labour-like profession appears later, while an unmarked
// 404 (hand/pulled/previous JSON) is preserved. Cross-list ids
// (type-34 id in the livelihood key or vice versa, as old JSON can
// carry) count the same as their own-list equivalents.
const PMT_OCCUPATION_AGRICULTURE_IDS = [151, 210];
const PMT_OCCUPATION_LABOUR_IDS = [109, 150, 214, 215, 216, 217, 218, 219, 221];
function pmtOccupationProfessionIds(data) {
  const ids = [];
  const add = (rec) => {
    if (!rec) return;
    [rec.profession, rec.livelihood_profession_id].forEach((v) => {
      if (v !== undefined && v !== null && String(v).trim() !== '' && Number.isFinite(Number(v))) ids.push(Number(v));
    });
  };
  add(data && data.head);
  (Array.isArray(data && data.family_members) ? data.family_members : []).forEach(add);
  return ids;
}
function hasAgricultureProfession(data) {
  return pmtOccupationProfessionIds(data).some((id) => PMT_OCCUPATION_AGRICULTURE_IDS.includes(id));
}
function hasLabourLikeProfession(data) {
  return pmtOccupationProfessionIds(data).some((id) => PMT_OCCUPATION_LABOUR_IDS.includes(id));
}
function applyPmtOccupationDerivation(data) {
  const head = (data && data.head) || null;
  if (!head) return false;
  const valid = (v) => [402, 403, 404].includes(Number(v)) ? Number(v) : undefined;
  if (hasAgricultureProfession(data)) {
    if (head.pmt_occupation_derived_from_agriculture !== true) {
      // A defaulted 404 is not a hand/pulled value: restoring it
      // after agriculture would mask a labour-like profession.
      const before = head.pmt_occupation_defaulted_no_labour === true
        ? undefined : valid(head.pmt_occupation);
      if (before === undefined) delete head.pmt_occupation_before_agriculture;
      else head.pmt_occupation_before_agriculture = before;
      head.pmt_occupation_derived_from_agriculture = true;
    }
    delete head.pmt_occupation_defaulted_no_labour;
    head.pmt_occupation = 402;
    return true;
  }
  if (head.pmt_occupation_derived_from_agriculture === true) {
    const before = valid(head.pmt_occupation_before_agriculture);
    if (before === undefined) delete head.pmt_occupation;
    else head.pmt_occupation = before;
    delete head.pmt_occupation_derived_from_agriculture;
    delete head.pmt_occupation_before_agriculture;
    // Fall through: with no prior value the no-labour default (or
    // blank, when labour-like) applies in this same pass.
  }
  const current = valid(head.pmt_occupation);
  if (current !== undefined) {
    head.pmt_occupation = current;
    // The marker only ever describes a defaulted 404; any other
    // value (or a hand pick, which clears it in the change handler)
    // is preserved as-is.
    if (current !== 404) delete head.pmt_occupation_defaulted_no_labour;
    if (head.pmt_occupation_defaulted_no_labour === true && hasLabourLikeProfession(data)) {
      delete head.pmt_occupation;
      delete head.pmt_occupation_defaulted_no_labour;
    }
    return false;
  }
  // Blank/invalid Q22: never send a stale invalid id.
  delete head.pmt_occupation;
  delete head.pmt_occupation_defaulted_no_labour;
  if (!hasLabourLikeProfession(data)) {
    head.pmt_occupation = 404;
    head.pmt_occupation_defaulted_no_labour = true;
  }
  return false;
}
// DOB (DD-MM-YYYY or YYYY-MM-DD) -> whole years of age, or null.
// A small local parse so this block stays self-contained for tests.
function pmtAgeYears(dob) {
  if (!dob) return null;
  const s = String(dob).trim();
  let y, m, d;
  let mm = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (mm) { d = Number(mm[1]); m = Number(mm[2]); y = Number(mm[3]); }
  else {
    mm = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (!mm) return null;
    y = Number(mm[1]); m = Number(mm[2]); d = Number(mm[3]);
  }
  const now = new Date();
  let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age--;
  return age >= 0 ? age : null;
}
// Running PMT score total for the record: the sum of the picked
// answers' scores (derived + presets + leftover picks), range -95
// to +237. Precedence per question: form_defaults.pmt override,
// then the head pick, then the pulled draft's answer, then the
// derivation / user preset. Questions whose options all score 0
// (floor, wall, water, fuel, LPG amount, diesel, rooms, ownership,
// electricity, ethnic) contribute nothing and are skipped.
function computePmtScoreTotal(data) {
  const head = (data && data.head) || {};
  const defs = (data && data.form_defaults) || {};
  const ov = (defs.pmt && typeof defs.pmt === 'object') ? defs.pmt : {};
  const pulled = Array.isArray(head.pmt_answers) ? head.pmt_answers : [];
  const scoreOf = (qid, id) => {
    const m = PMT_SCORE_BY_OPTION[String(qid)];
    return (m && m[Number(id)]) || 0;
  };
  const overrideIds = (qid) => {
    const o = ov[qid] ?? ov[String(qid)];
    if (o === undefined || o === null || o === false) return undefined;
    return Array.isArray(o) ? o : [o];
  };
  const pickId = (qid, headKey, defVal) => {
    const o = overrideIds(qid);
    if (o && o.length) return o[0];
    const h = head[headKey];
    if (h !== undefined && h !== null && String(h).trim() !== '') return Number(h);
    const p = pmtPulledAnswerId(pulled, qid);
    if (p !== undefined) return p;
    return defVal;
  };
  let total = 0;
  // Location (override, else area type 2/3 = town, 12; else Union/Rural, 0).
  const locOv = overrideIds(530);
  if (locOv && locOv.length) total += scoreOf(530, locOv[0]);
  else total += (Number(defs.area_type_id) === 2 || Number(defs.area_type_id) === 3) ? 12 : 0;
  // Household size + children (count -> option id, clamped to the list).
  const size = Number(defs.total_members);
  if (Number.isFinite(size) && size > 0) {
    total += scoreOf(1, PMT_COUNT_OPTION['1'][Math.min(10, Math.max(1, size))] ?? 442);
  }
  const kids = Number(defs.children_under_18);
  if (Number.isFinite(kids) && kids >= 0) {
    const o = overrideIds(7);
    total += o && o.length ? scoreOf(7, o[0]) : scoreOf(7, PMT_COUNT_OPTION['7'][Math.min(7, Math.max(0, kids))] ?? 329);
  }
  // Head age band (override, else from the DOB).
  const ageOv = overrideIds(12);
  if (ageOv && ageOv.length) total += scoreOf(12, ageOv[0]);
  else {
    const age = pmtAgeYears(head.dob);
    if (age !== null) total += scoreOf(12, age < 41 ? 439 : (age < 60 ? 440 : 441));
  }
  // Head + spouse education bands (override, else from the education ids).
  const edu14Ov = overrideIds(14);
  if (edu14Ov && edu14Ov.length) total += scoreOf(14, edu14Ov[0]);
  else {
    const headEdu = Number(head.education_status_id);
    if (Number.isFinite(headEdu) && PMT_EDU_SCORE[headEdu]) total += PMT_EDU_SCORE[headEdu][0];
  }
  const edu18Ov = overrideIds(18);
  if (edu18Ov && edu18Ov.length) total += scoreOf(18, edu18Ov[0]);
  else {
    const members = Array.isArray(data.family_members) ? data.family_members : [];
    const spouse = members.find((m) => m && (m.relation === 'Husband' || m.relation === 'Wife'));
    if (spouse) {
      const spEdu = Number(spouse.education_status_id);
      if (Number.isFinite(spEdu) && PMT_EDU_SCORE[spEdu]) total += PMT_EDU_SCORE[spEdu][1];
    }
  }
  // Remittance (Q29, v4.9.118): override, else the head card's
  // pick, else the pulled answer, else No 276 (scores 0); Yes 275
  // scores +9.
  total += scoreOf(29, pickId(29, 'pmt_remittance', PMT_PICK_DEFAULTS.remittance));
  // Latrine (preset sanitary +7 unless overridden) + assets (the
  // head card's pick, else the preset fan/bed/mobile/tubewell =
  // +14 from the mobile, unless overridden).
  total += scoreOf(41, pickId(41, 'pmt_latrine', PMT_PICK_DEFAULTS.latrine));
  const ovAssets = overrideIds(47);
  const headAssets = Array.isArray(head.pmt_assets) && head.pmt_assets.length
    ? head.pmt_assets.map(Number).filter((n) => Number.isFinite(n)) : undefined;
  const assetIds = (head.pmt_assets_explicit === true && Array.isArray(head.pmt_assets) ? head.pmt_assets.map(Number)
    : (ovAssets && ovAssets.length ? ovAssets
    : (headAssets && headAssets.length ? headAssets
    : (pmtPulledAnswerIds(pulled, 47) || PMT_ASSET_DEFAULT_IDS))));
  assetIds.forEach((id) => { total += scoreOf(47, id); });
  // Leftover picks.
  total += scoreOf(36, pickId(36, 'pmt_kitchen', PMT_PICK_DEFAULTS.kitchen));
  total += scoreOf(33, pickId(33, 'pmt_dining', PMT_PICK_DEFAULTS.dining));
  total += scoreOf(25, pickId(25, 'pmt_land', PMT_PICK_DEFAULTS.land));
  total += scoreOf(22, pickId(22, 'pmt_occupation', undefined));
  total += scoreOf(393, pickId(393, 'pmt_roof', undefined));
  return total;
}
// PMT score line: the head card's running total — the sum of the
// picked answers' scores. Lower = poorer = more eligible. It is the
// raw total only (-95 to +237), never the government's 0–1000 score,
// so it is never compared to the 777/814 bands. Read-only; it
// refreshes from recalculateHouseholdSummary whenever anything changes.
function pmtScoreLineText() {
  const data = state.lastExtracted;
  if (!data) return '—';
  return `${computePmtScoreTotal(data)} (কম = বেশি গরিব)`;
}
function updatePmtScoreLine() {
  const el = document.querySelector('[data-field="pmt_score_total"]');
  if (el) el.textContent = pmtScoreLineText();
}
// --- end PMT leftover picks ---

const HEAD_FIELDS = [
  // Order (v4.9.41): identity first — name, then the parents' names
  // right under it (as on the BD NID card), then gender / religion /
  // DOB, then the fields the DOB derives (education / profession /
  // marital). DOB stays before NID, as on the BD NID card.
  { key: 'name_bn', label: 'Name (BN)' },
  { key: 'name_en', label: 'Name (EN)' },
  { key: 'father_name_bn', label: 'Father (BN)' },
  { key: 'father_name_en', label: 'Father (EN)' },
  { key: 'mother_name_bn', label: 'Mother (BN)' },
  { key: 'mother_name_en', label: 'Mother (EN)' },
  { key: 'gender', label: 'Gender', type: 'gender_select' },
  { key: 'religion', label: 'Religion (ধর্ম)', type: 'religion_select' },
  { key: 'dob', label: 'DOB (DD-MM-YYYY)' },
  { key: 'nid', label: 'NID / BRN No' },
  // Doc Type under the number (v4.9.54): the number is typed first
  // and the type follows it — 17 digits flip it to BRN live — so the
  // user never has to pick the type before typing the number.
  { key: 'doc_type', label: 'Doc Type', type: 'doc_select' },
  { key: 'education_status_id', label: 'Education (শিক্ষা)', type: 'edu_select' },
  { key: 'profession', label: 'Profession (পেশা)', type: 'profession_select' },
  // Student? (v4.9.78): the site's own member-row question —
  // "বর্তমানে শিক্ষার্থী?" — on the person's own card. The profession
  // drives it (Student => Yes at any age); a hand pick here wins over
  // the derivation (it is recorded as a correction).
  { key: 'is_currently_student', label: 'Student? (বর্তমানে শিক্ষার্থী)', type: 'yesno_select' },
  // (v4.9.78) Marital before income — the member-card field order.
  { key: 'marital_status', label: 'Marital (বৈবাহিক)', type: 'marital_select' },
  { key: 'estimate_annual_income', label: 'Annual Income (বার্ষিক আয়)' },
  // Disability + Health (v4.9.50): the head is a person too — the same
  // Disabled / Disability Type / Health fields as a member card. They
  // ride on the head member row (the head form itself has no health
  // or disability fields); the form's health select is required.
  { key: 'is_disabled', label: 'Disabled? (প্রতিবন্ধী)', type: 'yesno_select' },
  { key: 'disability_type_id', label: 'Disability Type (প্রতিবন্ধিতার ধরণ)', type: 'disability_select' },
  { key: 'health_condition_id', label: 'Health (স্বাস্থ্য)', type: 'health_select' },
  // Benefit (v4.9.36): same SSNP / card / DSS fields as a member — the
  // head is the one the Halnagad check reports on.
  { key: 'is_ssnp_covered', label: 'SSNP covered? (সামাজিক নিরাপত্তা)', type: 'yesno_select' },
  { key: 'facilities_ids', label: 'Govt Card(s)', type: 'card_multi' },
  { key: 'is_dss_training_or_financial_benefit', label: 'DSS training/benefit?', type: 'yesno_select' },
  // (v4.9.257) No DSS benefit details (বিবরণ) panel field: an
  // existing website/imported value rides the record pass-through
  // (normalizeOutput) but is never panel-edited or required.
];

// Household / other info (v4.9.78): everything that is NOT one person's
// personal info — it lives on the head record (the injector reads by
// record key, never by card, so the payload is unchanged), but it
// renders in its own card AFTER every person, so the household is
// verified person by person first and the other info after. Order is
// the user's: phone + MFS first, then floor/wall/roof, then the rest of
// the PMT picks + score, and the pulled program/PMT detail (the
// collapsible, rendered by buildEditableCard for this card). The
// sectioned Bank / Address / Permanent Address / Socio-Economic /
// General / Nominee fields below never render (v4.9.135) — their data
// still rides the record for Auto-Fill and export.
const HOUSEHOLD_FIELDS = [
  // Phone + MFS (v4.9.49, v4.9.50): the head's mobile number fills the
  // form's ONE mobile field, data.mobile (the form never asks for a
  // mobile anywhere else); the MFS pick fills PMT field 138
  // (Bkash/Nagad/...) via form_defaults.program_fields.
  // (v4.9.165) No MFS Number input: it was a no-op on the form.
  // Pulled/imported mfs_number data is still preserved on the
  // record (headTextKeys / HEAD_ONLY_KEYS / injector payload).
  { key: 'mobile_number', label: 'Mobile (মোবাইল)' },
  { key: 'mfs_provider_id', label: 'MFS (মোবাইল ব্যাংকিং)', type: 'mfs_select' },
  // PMT leftover picks (v4.9.69): the questions Auto-Fill + presets
  // leave behind. Unsectioned so they always show (also on a New
  // Form). Labels are the site's own question text, word for word
  // (user 2026-11-22). Floor/wall/roof are three separate selects
  // (v4.9.156) — each pick sets only its own question.
  // Approved asking order (v4.9.203): ownership, house type+rooms,
  // kitchen/dining, water, bathroom, electricity, cooking fuel,
  // land, assets. Utility defaults are preselected + editable.
  { key: 'pmt_ownership', label: 'ভূমির বা বসতঘরের মালিকানা ধরণ', type: 'pmt_option_select', options: PMT_OWNERSHIP_OPTIONS },
  { key: 'pmt_floor', label: 'খানার প্রধান বসতঘরের মেঝে বা ফ্লোর কি দিয়ে তৈরী', type: 'pmt_option_select', options: PMT_FLOOR_OPTIONS },
  { key: 'pmt_wall', label: 'খানার প্রধান ঘরের দেয়াল কি দিয়ে তৈরী?', type: 'pmt_option_select', options: PMT_WALL_OPTIONS },
  { key: 'pmt_roof', label: 'খানার প্রধান ঘরের ছাদ কি দিয়ে তৈরী', type: 'pmt_option_select', options: PMT_ROOF_OPTIONS },
  { key: 'no_of_room', label: 'খানায় মোট রুম/কক্ষ সংখ্যা', type: 'pmt_option_select', options: PMT_ROOMS_OPTIONS },
  { key: 'pmt_kitchen', label: 'খানায় কি পৃথক রান্নাঘর আছে?', type: 'pmt_option_select', options: PMT_KITCHEN_OPTIONS },
  { key: 'pmt_dining', label: 'খানায় কি পৃথক খাবার ঘর/কক্ষ আছে?', type: 'pmt_option_select', options: PMT_DINING_OPTIONS },
  { key: 'pmt_water', label: 'খানায় খাবার পানির উৎস কি?', type: 'pmt_option_select', options: PMT_WATER_OPTIONS },
  { key: 'pmt_latrine', label: 'খানার সদস্যগণ কি ধরণের পায়খানা/টয়লেট ব্যবহার করে?', type: 'pmt_option_select', options: PMT_LATRINE_OPTIONS },
  { key: 'pmt_electricity', label: 'খানায় বিদ্যুৎ লাইনের উৎস', type: 'pmt_option_select', options: PMT_ELECTRICITY_OPTIONS },
  { key: 'pmt_fuel', label: 'রান্নার জ্বালানির প্রধান উপকরণ কি', type: 'pmt_option_select', options: PMT_FUEL_OPTIONS },
  { key: 'pmt_lpg', label: 'খানায় রান্নার জ্বালানির প্রধান উপকরণ এলপিজি গ্যাস হলে প্রতিমাসে এলপিজি গ্যাস ব্যবহারের পরিমান', type: 'pmt_option_select', options: PMT_LPG_OPTIONS },
  { key: 'pmt_land', label: 'খানার সকল সদস্যের মালিকানাধীন মোট জমির পরিমাণ কত?', type: 'pmt_option_select', options: PMT_LAND_OPTIONS },
  { key: 'pmt_occupation', label: 'খানার কোন সদস্য কি কৃষি অথবা অকৃষি শ্রমিক হিসেবে নিয়োজিত আছেন?', type: 'pmt_option_select', options: PMT_OCCUPATION_OPTIONS },
  { key: 'pmt_diesel', label: 'কৃষি কাজে ডিজেল ব্যবহার হলে তার মাসিক আনুমানিক পরিমাণ', type: 'pmt_option_select', options: PMT_DIESEL_OPTIONS },
  { key: 'pmt_remittance', label: 'গত ২ বছরে আপনার খানা বিদেশে অবস্থানরত কারো নিকট হতে কোন অর্থ গ্রহণ করেছে কি?', type: 'pmt_option_select', options: PMT_REMITTANCE_OPTIONS },
  { key: 'program_abroad_male', label: 'বিদেশে বসবাসরত পরিবারের পুরুষ সদস্য সংখ্যা', type: 'pmt_option_select', options: PMT_ABROAD_COUNT_OPTIONS },
  { key: 'program_abroad_female', label: 'বিদেশে বসবাসরত পরিবারের মহিলা সদস্য সংখ্যা', type: 'pmt_option_select', options: PMT_ABROAD_COUNT_OPTIONS },
  { key: 'program_abroad_hijra', label: 'বিদেশে বসবাসরত পরিবারের হিজড়া সদস্য সংখ্যা', type: 'pmt_option_select', options: PMT_ABROAD_COUNT_OPTIONS },
  { key: 'pmt_assets', label: 'খানার মালিকানাধীন নিম্নের পরিসম্পদ গুলোর কোনটি আছে ? (একাধিক উত্তর হতে পারে)', type: 'pmt_assets_multi' },
  { key: 'pmt_score_total', label: 'PMT স্কোর', type: 'pmt_score' },
  // (v38, hidden v4.9.135) All-tabs pull: the rest of the form,
  // organised in sections matching the site's tabs. These sectioned
  // fields never render any more; the definitions and keys stay so
  // pulled values keep riding the record into Auto-Fill (empty-only
  // fill-back) and export.
  { key: 'account_type', label: 'Account Type', type: 'account_type_select', section: 'যোগাযোগ ও ব্যাংক (Bank)' },
  { key: 'bank_name', label: 'Bank', type: 'info', section: 'যোগাযোগ ও ব্যাংক (Bank)' },
  { key: 'branch_name', label: 'Branch', type: 'info', section: 'যোগাযোগ ও ব্যাংক (Bank)' },
  { key: 'bank_division_name', label: 'Bank Division', type: 'info', section: 'যোগাযোগ ও ব্যাংক (Bank)' },
  { key: 'bank_district_name', label: 'Bank District', type: 'info', section: 'যোগাযোগ ও ব্যাংক (Bank)' },
  { key: 'account_name', label: 'Account Name', section: 'যোগাযোগ ও ব্যাংক (Bank)' },
  { key: 'account_owner', label: 'Account Owner', type: 'info', section: 'যোগাযোগ ও ব্যাংক (Bank)' },
  { key: 'account_number', label: 'Account Number', section: 'যোগাযোগ ও ব্যাংক (Bank)' },
  { key: 'address_location_type_id', label: 'Location Type', type: 'location_type_select', section: 'ঠিকানা (Address)' },
  { key: 'address_division_name', label: 'Division', type: 'info', section: 'ঠিকানা (Address)' },
  { key: 'address_district_name', label: 'District', type: 'info', section: 'ঠিকানা (Address)' },
  { key: 'address_thana_name', label: 'Thana/Upazila', type: 'info', section: 'ঠিকানা (Address)' },
  { key: 'address_union_name', label: 'Union', type: 'info', section: 'ঠিকানা (Address)' },
  { key: 'address_pouro_name', label: 'Pouroshava', type: 'info', section: 'ঠিকানা (Address)' },
  { key: 'address_city_name', label: 'City', type: 'info', section: 'ঠিকানা (Address)' },
  { key: 'address_ward_name', label: 'Ward', type: 'info', section: 'ঠিকানা (Address)' },
  { key: 'address_post_code', label: 'Post Code', section: 'ঠিকানা (Address)' },
  { key: 'address_text', label: 'Address (ঠিকানা)', section: 'ঠিকানা (Address)' },
  { key: 'permanent_address_location_type_id', label: 'Location Type', type: 'location_type_select', section: 'স্থায়ী ঠিকানা (Permanent Address)' },
  { key: 'permanent_address_division_name', label: 'Division', type: 'info', section: 'স্থায়ী ঠিকানা (Permanent Address)' },
  { key: 'permanent_address_district_name', label: 'District', type: 'info', section: 'স্থায়ী ঠিকানা (Permanent Address)' },
  { key: 'permanent_address_thana_name', label: 'Thana/Upazila', type: 'info', section: 'স্থায়ী ঠিকানা (Permanent Address)' },
  { key: 'permanent_address_union_name', label: 'Union', type: 'info', section: 'স্থায়ী ঠিকানা (Permanent Address)' },
  { key: 'permanent_address_pouro_name', label: 'Pouroshava', type: 'info', section: 'স্থায়ী ঠিকানা (Permanent Address)' },
  { key: 'permanent_address_city_name', label: 'City', type: 'info', section: 'স্থায়ী ঠিকানা (Permanent Address)' },
  { key: 'permanent_address_ward_name', label: 'Ward', type: 'info', section: 'স্থায়ী ঠিকানা (Permanent Address)' },
  { key: 'permanent_address_post_code', label: 'Post Code', section: 'স্থায়ী ঠিকানা (Permanent Address)' },
  { key: 'permanent_address_text', label: 'Address (ঠিকানা)', section: 'স্থায়ী ঠিকানা (Permanent Address)' },
  { key: 'program_male', label: 'Male Members (পুরুষ)', type: 'info', section: 'আর্থ-সামাজিক তথ্য (Socio-Economic)' },
  { key: 'program_female', label: 'Female Members (নারী)', type: 'info', section: 'আর্থ-সামাজিক তথ্য (Socio-Economic)' },
  { key: 'program_hijra', label: 'Hijra Members (হিজড়া)', type: 'info', section: 'আর্থ-সামাজিক তথ্য (Socio-Economic)' },
  { key: 'spouse_name_bn', label: 'Spouse (BN)', section: 'অতিরিক্ত তথ্য (General)' },
  { key: 'spouse_name_en', label: 'Spouse (EN)', section: 'অতিরিক্ত তথ্য (General)' },
  { key: 'identification_mark', label: 'ID Mark (শনাক্তকরণ চিহ্ন)', section: 'অতিরিক্ত তথ্য (General)' },
  { key: 'nationality', label: 'Nationality (জাতীয়তা)', section: 'অতিরিক্ত তথ্য (General)' },
  { key: 'email', label: 'Email (ইমেইল)', section: 'অতিরিক্ত তথ্য (General)' },
  { key: 'mobile_operator', label: 'Mobile Operator', type: 'info', section: 'অতিরিক্ত তথ্য (General)' },
  { key: 'disability_id', label: 'Disability (প্রতিবন্ধিতা)', type: 'info', labelMap: 'DISABILITY_TYPE_OPTIONS', section: 'অতিরিক্ত তথ্য (General)' },
  { key: 'house_size', label: 'Household Size (খানার সদস্য)', type: 'info', section: 'অতিরিক্ত তথ্য (General)' },
  { key: 'no_of_room_name', label: 'No. of Rooms (কক্ষ সংখ্যা)', type: 'info', section: 'অতিরিক্ত তথ্য (General)' },
  { key: 'nominee_bn', label: 'Nominee (BN)', section: 'নমিনি (Nominee)', hideWhenEmpty: true },
  { key: 'nominee_en', label: 'Nominee (EN)', section: 'নমিনি (Nominee)', hideWhenEmpty: true },
  { key: 'nominee_verification_number', label: 'Nominee NID/BRN', section: 'নমিনি (Nominee)', hideWhenEmpty: true },
  { key: 'nominee_date_of_birth', label: 'Nominee DOB', section: 'নমিনি (Nominee)', hideWhenEmpty: true },
  { key: 'nominee_address', label: 'Nominee Address', section: 'নমিনি (Nominee)', hideWhenEmpty: true },
  { key: 'nominee_relation_with_beneficiary', label: 'Nominee Relation', section: 'নমিনি (Nominee)', hideWhenEmpty: true },
  { key: 'nominee_nationality', label: 'Nominee Nationality', section: 'নমিনি (Nominee)', hideWhenEmpty: true }
];

const MEMBER_FIELDS = [
  { key: 'relation', label: 'Relation', type: 'rel_select' },
  { key: 'name_bn', label: 'Name (BN)' },
  { key: 'name_en', label: 'Name (EN)' },
  // Parents' names (v4.9.41): right under the name, as on the BD NID
  // card — not down below the derived fields.
  { key: 'father_name_bn', label: 'Father (BN)' },
  { key: 'mother_name_bn', label: 'Mother (BN)' },
  { key: 'gender', label: 'Gender', type: 'gender_select' },
  { key: 'religion', label: 'Religion (ধর্ম)', type: 'religion_select' },
  { key: 'dob', label: 'DOB (DD-MM-YYYY)' },
  { key: 'nid_or_brn', label: 'NID / BRN No' },
  // Doc Type under the number (v4.9.54): the number is typed first
  // and the type follows it — 17 digits flip it to BRN live — so the
  // user never has to pick the type before typing the number.
  { key: 'doc_type', label: 'Doc Type', type: 'doc_select' },
  // (No member Mobile: the form asks for a mobile number in ONE place
  // only — data.mobile on the head form. Member rows never render a
  // mobile input, so the member card has no Mobile field. v4.9.50.)
  // Education / profession / marital (v4.9.39): same three the head card
  // has, so a member's derived values (e.g. the husband's Agriculture)
  // are visible and changeable offline. Profession here is the type-44
  // livelihood list; marital uses the site's typo key maritial_status_id.
  { key: 'education_status_id', label: 'Education (শিক্ষা)', type: 'edu_select' },
  { key: 'livelihood_profession_id', label: 'Profession (পেশা)', type: 'livelihood_select' },
  // Abroad (v4.9.156, moved v4.9.160): "বিদেশে আছে কিনা" directly
  // under Profession — members only (the head is the applicant at
  // home). Any Yes derives Q29 Yes + the abroad counts by gender;
  // default No.
  { key: 'is_abroad', label: 'বিদেশে আছে কিনা (Abroad?)', type: 'yesno_select' },
  // Country (v4.9.173): shown only when abroad Yes / প্রবাসী — the
  // income guess follows the country. Panel-only, never sent to
  // the site as a field.
  { key: 'abroad_country', label: 'কোন দেশে (Country)', type: 'abroad_country_select' },
  // Student? (v4.9.78): the site's own member-row question —
  // "বর্তমানে শিক্ষার্থী?" — the profession drives it (Student =>
  // Yes at any age); a hand pick here wins over the derivation.
  { key: 'is_currently_student', label: 'Student? (বর্তমানে শিক্ষার্থী)', type: 'yesno_select' },
  { key: 'maritial_status_id', label: 'Marital (বৈবাহিক)', type: 'marital_select' },
  // (v38, v4.9.65) Annual income (the form's real number — editable,
  // fills back empty-only). The Literacy and Govt Job rows are gone
  // (v4.9.65, user: unnecessary) — the data still flows through
  // normalizeOutput into the payload, and the injector still fills
  // literacy from education; the cards just don't show those rows.
  { key: 'estimate_annual_income', label: 'Annual Income (বার্ষিক আয়)' },
  // Disability (v4.9.49): a disabled member needs the type on the form
  // (lookup type 11). The type row only shows when Disabled is Yes.
  { key: 'is_disabled', label: 'Disabled? (প্রতিবন্ধী)', type: 'yesno_select' },
  { key: 'disability_type_id', label: 'Disability Type (প্রতিবন্ধিতার ধরণ)', type: 'disability_select' },
  // Health (v4.9.49): কর্মক্ষম (Able-bodied, 203) is the default —
  // the form's health field (type 43) — the other options are picked
  // from here. A disabled member shows blank instead of the
  // able-bodied default, so the right option gets picked.
  { key: 'health_condition_id', label: 'Health (স্বাস্থ্য)', type: 'health_select' },
  // Benefit (v4.9.36): whether this member already receives another
  // programme (SSNP), which card, and whether they got DSS training /
  // a DSS benefit. The injector reads these on Auto-Fill; the Halnagad
  // detection fills them in automatically for the head.
  { key: 'is_ssnp_covered', label: 'SSNP covered? (সামাজিক নিরাপত্তা)', type: 'yesno_select' },
  { key: 'facilities_ids', label: 'Govt Card(s)', type: 'card_multi' },
  { key: 'is_dss_training_or_financial_benefit', label: 'DSS training/benefit?', type: 'yesno_select' },
];
// Government Card types (lookup type 42). 185 (NO Card) is not offered
// — it means "no card", which is SSNP No.
const GOV_CARD_OPTIONS = [
  { id: 162, label: 'সমাজসেবা ভাতা কার্ড  (বয়স্ক, বিধবা, প্রতিবন্ধী, গর্ভবতী, ইত্যাদি যে কোন প্রকার) / Social Welfare Allowance Card' },
  { id: 163, label: 'ভিজিএফ/ভিজিডি / VGF / VGD' },
  { id: 164, label: 'রেশন কার্ড (যে কোন প্রকার) / Ration Card' },
  { id: 165, label: 'সার প্রদান কার্ড / Fertilizer Card' },
  { id: 166, label: 'টিসিবি কার্ড / TCB Card' },
  { id: 167, label: 'মুক্তিযোদ্ধা কার্ড (ভাতা) / Muktijoddha Card' },
  { id: 168, label: 'উপবৃত্তি কার্ড (শিক্ষা) / Scholarship Card' },
  { id: 169, label: 'প্রবাসী কল্যান কার্ড / Migrant Workers Welfare Card' },
  { id: 170, label: 'পেনশন কার্ড / Pension Card' },
  { id: 171, label: 'কৃষি কার্ড / Agriculture Card' },
  { id: 172, label: 'মৎস্যজীবী কার্ড / Fishermen Card' }
];
// SSNP 162 -> DSS (v4.9.159): the first Govt Card, Social Welfare
// Allowance (সমাজকল্যাণ ভাতা), is a DSS benefit, so SSNP Yes + card
// 162 turns DSS training/benefit Yes. One-way only — deselecting
// 162 or SSNP No never forces DSS back to No (DSS training may
// exist separately), and other cards never auto-set DSS.
// Benefit provenance (v4.9.177): ssnp_explicit / dss_explicit mark a
// HAND-picked Yes/No (or a provided Yes/card). The default No (0
// with no flag) is UNKNOWN — it must never override a halnagad
// beneficiary Yes/card in the injector, while a hand No must win.
function benefitExplicit(person, kind) {
  if (!person) return false;
  if (kind === 'ssnp') {
    return person.ssnp_explicit === true
      || Number(person.is_ssnp_covered) === 1
      || (Array.isArray(person.facilities_ids) && person.facilities_ids.length > 0);
  }
  return person.dss_explicit === true
    || Number(person.is_dss_training_or_financial_benefit) === 1;
}
// (v4.9.239) Benefit-card invariant. The auto benefit (benefit
// check or halnagad) owns exactly ONE card slot. Another card may
// sit beside it only with STRONG proof in facilities_card_proof:
// 'hand-v239' (a verified hand change in this version) or
// 'pulled-v239' (a qualifying first-contact Pull with no benefit
// evidence before it). Legacy weak hand/pulled tags on a
// benefit-evidence record are demoted and dropped on first v239
// open — the user re-picks once and that pick is strong. Without
// benefit evidence the record's own cards stand (weak tags kept,
// stale auto-source cards dropped). sanitizeBenefitCards is the
// single gate: normalize, render, paint, apply, select, session,
// export and the Auto-Fill payload all run it, so no path can
// display or send a grown card list.
// (v4.9.240) Programme -> auto card, self-contained for the
// sanitize gate (benefit check keywords below mirror this).
// Scholarship/stipend first: a disability stipend is 168, not 162.
// Widow/disability/old-age/maternity programmes are exactly 162.
function benefitProgramTextOf(person) {
  if (!person || typeof person !== 'object') return '';
  const raw = person.benefit_program || person.benefit_programme
    || person.programme || person.program || person.current_program
    || person.halnagad_program || '';
  if (raw && typeof raw === 'object') {
    return String(raw.name_bn || raw.name_en || raw.name || raw.title || '').trim();
  }
  return String(raw || '').trim();
}
function benefitAutoCardIdFromProgram(programText) {
  const t = String(programText || '');
  if (!t.trim()) return 0;
  const table = [
    [/উপবৃত্তি|শিক্ষা|scholarship|stipend|education/i, 168],
    [/বয়স্ক|বয়স্ক|বিধবা|প্রতিবন্ধী|প্রতিবন্ধিতা|অক্ষম|গর্ভবতী|মাতৃত্ব|old[ -]?age|widow|disabilit|disabled|elderly|pregnant|senior citizen|maternity/i, 162],
    [/ভিজিডি|ভিজিএফ|\bvgd\b|\bvgf\b/i, 163],
    [/রেশন|ration/i, 164],
    [/সার|fertilizer/i, 165],
    [/টিসিবি|\btcb\b/i, 166],
    [/মুক্তিযোদ্ধা|muktijoddha|freedom fighter/i, 167],
    [/প্রবাসী|migrant/i, 169],
    [/পেনশন|pension/i, 170],
    [/কৃষি|agricultur/i, 171],
    [/মৎস্য|মৎস্যজীবী|fisher/i, 172],
  ];
  for (const [re, id] of table) if (re.test(t)) return id;
  return 0;
}
// Facilities arrive as ids, labels, {id}/{value} objects, a single
// object, or an id-keyed map depending on source; normalize all.
function normalizeFacilityIds(raw) {
  const out = [];
  const push = (v) => {
    if (v === null || v === undefined || v === '') return;
    if (Array.isArray(v)) { v.forEach(push); return; }
    if (typeof v === 'object') {
      const inner = v.id ?? v.value ?? v.facility_id ?? v.card_id
        ?? v.lookup_id ?? v.gov_facility_id ?? v.name_en ?? v.name_bn ?? v.name ?? v.label;
      if (inner !== undefined && inner !== null && inner !== '') { push(inner); return; }
      for (const k of Object.keys(v)) {
        if (/^\d+$/.test(k) && v[k]) push(Number(k));
      }
      return;
    }
    let n = Number(v);
    if (Number.isNaN(n) && typeof v === 'string') {
      n = benefitAutoCardIdFromProgram(v)
        || (/সমাজসেবা|ভাতা কার্ড|welfare|allowance/i.test(v) ? 162 : 0);
    }
    if (!Number.isNaN(n) && n > 0 && !out.includes(n)) out.push(n);
  };
  push(raw);
  return out;
}
function strongBenefitCardProof(person) {
  const raw = (person && person.facilities_card_proof
    && typeof person.facilities_card_proof === 'object'
    && !Array.isArray(person.facilities_card_proof))
    ? person.facilities_card_proof : {};
  const proof = {};
  for (const k of Object.keys(raw)) {
    if (raw[k] === 'hand-v239' || raw[k] === 'pulled-v239') proof[String(Number(k))] = raw[k];
  }
  return proof;
}
function benefitEvidenceOf(person) {
  if (!person) return { evidence: false, cardId: 0, programCardId: 0 };
  // (v4.9.250) A known non-active beneficiary status is not
  // receiving evidence, even if legacy programme/card fields remain.
  if (person.benefit_status_source === 'beneficiary'
      && [2, 3, 4].includes(Number(person.benefit_status_code))) {
    return { evidence: false, cardId: 0, programCardId: 0 };
  }
  const program = benefitProgramTextOf(person);
  const programCardId = benefitAutoCardIdFromProgram(program);
  // Programme-only evidence (card id absent/0) still owns its card.
  const cardId = programCardId === 162 ? 162
    : (Number(person.benefit_auto_card_id || person.benefit_card_id || 0) || programCardId);
  return { evidence: !!(program || cardId), cardId, programCardId };
}
function sanitizeBenefitCards(person, opts) {
  if (!person || typeof person !== 'object') return false;
  const o = opts || {};
  const valid = new Set([162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172]);
  const ids = normalizeFacilityIds(
    person.facilities_ids !== undefined ? person.facilities_ids : person.facilities)
    .filter(v => valid.has(v));
  const prevSources = (person.facilities_card_sources
    && typeof person.facilities_card_sources === 'object'
    && !Array.isArray(person.facilities_card_sources))
    ? person.facilities_card_sources : {};
  const proofIn = strongBenefitCardProof(person);
  const ev = benefitEvidenceOf(person);
  let autoCardId = o.clearAuto ? 0
    : (Number(o.autoCardId || 0) || ev.cardId || 0);
  // (v4.9.240) Absolute 162: a widow/disability/old-age/maternity
  // programme with SSNP Yes selects exactly 162 — no extras, no
  // stale suppression/provenance beside or instead of it. Only a
  // hand SSNP No stands (below). Scholarship derives 168 first.
  const absolute162 = !o.clearAuto && ev.programCardId === 162;
  if (absolute162) autoCardId = 162;
  const evidence = !o.clearAuto && !!(o.benefitEvidence || ev.evidence || autoCardId);
  const handSsnpNo = person.ssnp_explicit === true && Number(person.is_ssnp_covered) === 0;
  let suppressed = !!autoCardId
    && Number(person.benefit_card_hand_deselected || 0) === autoCardId;
  if (suppressed && proofIn[String(autoCardId)]) suppressed = false;
  if (absolute162 && !handSsnpNo) suppressed = false;
  const kept = [];
  const sources = {};
  const proof = {};
  if (!handSsnpNo && absolute162) {
    kept.push(162);
    sources['162'] = 'auto';
  } else if (!handSsnpNo) {
    for (const id of ids) {
      const strong = proofIn[String(id)];
      if (evidence && autoCardId && id === autoCardId && !strong) {
        if (!suppressed) { kept.push(id); sources[String(id)] = 'auto'; }
      } else if (strong) {
        kept.push(id);
        proof[String(id)] = strong;
        sources[String(id)] = strong === 'hand-v239' ? 'hand' : 'pulled';
      } else if (!evidence && prevSources[String(id)] !== 'auto'
          && (!o.clearAuto || prevSources[String(id)] === 'hand'
            || prevSources[String(id)] === 'pulled')) {
        kept.push(id);
        if (prevSources[String(id)] === 'hand' || prevSources[String(id)] === 'pulled') {
          sources[String(id)] = prevSources[String(id)];
        }
      }
      // Evidence + weak/unknown extra, or a stale auto-source card
      // with no evidence: dropped, never displayed or sent.
    }
    if (evidence && autoCardId && !suppressed && !kept.includes(autoCardId)) {
      kept.push(autoCardId);
      sources[String(autoCardId)] = 'auto';
    }
  }
  const autoKept = !!(evidence && autoCardId && kept.includes(autoCardId)
    && sources[String(autoCardId)] === 'auto');
  const before = JSON.stringify([person.facilities_ids || null, prevSources,
    person.facilities_card_proof || null, person.benefit_auto_card_id || 0,
    person.is_ssnp_covered, person.ssnp_explicit === true,
    person.benefit_card_hand_deselected || 0,
    person.is_dss_training_or_financial_benefit, person.dss_explicit === true,
    person.benefit_card_id || 0]);
  person.facilities_ids = kept;
  person.facilities_card_sources = sources;
  if (Object.keys(proof).length) person.facilities_card_proof = proof;
  else delete person.facilities_card_proof;
  person.benefit_auto_card_id = autoKept ? autoCardId : 0;
  if (handSsnpNo) {
    const clearedAuto = autoCardId || ev.cardId;
    if (clearedAuto) person.benefit_card_hand_deselected = clearedAuto;
  } else if (kept.length && Number(person.is_ssnp_covered) !== 1) {
    person.is_ssnp_covered = 1;
    person.ssnp_explicit = true;
  }
  // DSS Yes follows card 162 unless a hand-explicit DSS No stands.
  if (!handSsnpNo && absolute162 && kept.includes(162) && Number(person.is_ssnp_covered) === 1
      && Number(person.is_dss_training_or_financial_benefit) !== 1
      && !(person.dss_explicit === true
        && Number(person.is_dss_training_or_financial_benefit) === 0)) {
    person.is_dss_training_or_financial_benefit = 1;
    person.dss_explicit = true;
  }
  if (absolute162 && !handSsnpNo) {
    if (!Number(person.benefit_card_id || 0)) person.benefit_card_id = 162;
    delete person.benefit_card_hand_deselected;
  }
  if (o.clearAuto) delete person.benefit_card_hand_deselected;
  else if (suppressed === false && autoCardId
      && Number(person.benefit_card_hand_deselected || 0) === autoCardId
      && proofIn[String(autoCardId)]) {
    delete person.benefit_card_hand_deselected;
  }
  const after = JSON.stringify([person.facilities_ids, person.facilities_card_sources,
    person.facilities_card_proof || null, person.benefit_auto_card_id || 0,
    person.is_ssnp_covered, person.ssnp_explicit === true,
    person.benefit_card_hand_deselected || 0,
    person.is_dss_training_or_financial_benefit, person.dss_explicit === true,
    person.benefit_card_id || 0]);
  return before !== after;
}
function sanitizeBenefitCardsInData(data) {
  if (!data || typeof data !== 'object') return false;
  let changed = false;
  if (data.head && sanitizeBenefitCards(data.head)) changed = true;
  if (Array.isArray(data.family_members)) {
    for (const m of data.family_members) {
      if (m && sanitizeBenefitCards(m)) changed = true;
    }
  }
  return changed;
}
function pruneLegacyBenefitExtras(person) {
  return sanitizeBenefitCards(person);
}
function storedBenefitVerdictFor(person) {
  try {
    if (!person || typeof benefitVerdicts === 'undefined' || !benefitVerdicts) return null;
    if (typeof checkIdNumber !== 'function' || typeof parseNidDob !== 'function'
        || typeof normalizeVerdictDob !== 'function') return null;
    const rawId = (typeof identityRecordId === 'function')
      ? identityRecordId(person, true)
      : (person.nid || person.nid_or_brn || person.brn_id || '');
    const chk = checkIdNumber(rawId, person.dob, person.doc_type);
    const dob = chk.ok && chk.value ? parseNidDob(person.dob) : null;
    if (!chk.ok || !chk.value || !dob) return null;
    const type = String(person.doc_type || '').toUpperCase().trim() === 'BRN' ? 2 : 1;
    return benefitVerdicts.get(type + '|' + chk.value + '|' + normalizeVerdictDob(dob)) || null;
  } catch (_) { return null; }
}
function knownHalnagadBenefitForHead(record) {
  try {
    const head = record && record.head;
    if (!head) return null;
    const id = (typeof halnagadHeadIdOf === 'function')
      ? halnagadHeadIdOf(record)
      : String(head.nid || head.nid_or_brn || head.brn_id || '').replace(/\D+/g, '');
    if (!id) return null;
    const migratable = ['benefit', 'not_receiving', 'application'];
    const stored = (typeof storedBenefitVerdictFor === 'function')
      ? storedBenefitVerdictFor(head) : null;
    if (stored && stored.verdict && migratable.includes(stored.verdict)) {
      return { verdict: stored.verdict,
        program: stored.program || stored.statusSource || '', source: 'stored' };
    }
    // Stored none/unverifiable vs strong record evidence below:
    // evidence wins (stale none must not push normal form).
    const program = String(head.benefit_status_program || head.benefit_program
      || (typeof benefitProgramTextOf === 'function' ? benefitProgramTextOf(head) : '') || '').trim();
    const source = String(head.benefit_status_source || '').trim().toLowerCase();
    const codeRaw = head.benefit_status_code;
    const code = (codeRaw === undefined || codeRaw === null || codeRaw === '')
      ? null : Number(codeRaw);
    if (source === 'beneficiary' && (program || code !== null)) {
      return { verdict: (code === null || code === 1) ? 'benefit' : 'not_receiving',
        program, source: 'record' };
    }
    if (source === 'application' && (program || code !== null)) {
      return { verdict: 'application', program, source: 'record' };
    }
    // Hand-picked SSNP/card alone is not known benefit evidence.
    if (program && head.benefit_ssnp_auto === true) {
      return { verdict: 'benefit', program, source: 'record' };
    }
    const hg = (typeof state !== 'undefined' && state) ? state.halnagad : null;
    const hgId = hg && String(hg.headId || hg.id || hg.verification_number || '').replace(/\D+/g, '');
    const hgIdentityOk = !hgId || (typeof halnagadIdsMatch === 'function'
      ? halnagadIdsMatch(id, hgId) : id === hgId);
    if (hg && hgIdentityOk && hg.program && program
        && String(hg.program).trim().toLowerCase() === program.toLowerCase()) {
      const hgSource = String(hg.source || '').trim().toLowerCase();
      if (hg.isBeneficiary) return { verdict: 'benefit', program: hg.program, source: 'halnagad' };
      if (hgSource === 'application') return { verdict: 'application', program: hg.program, source: 'halnagad' };
      if (hgSource === 'beneficiary') return { verdict: 'not_receiving', program: hg.program, source: 'halnagad' };
      return null; // blank source: not known
    }
    return null;
  } catch (_) { return null; }
}
function normalizeBenefitProvenance(person, src, prev, cardOrigin, opts) {
  const o = opts || {};
  const pick = (flag) => {
    if (src && src[flag] === true) return true;
    if (prev && prev[flag] === true) return true;
    return false;
  };
  // Explicit means a hand/provided pick, never derived from the
  // card list itself — otherwise a pulled SSNP 0 beside cards
  // would read as a hand No and clear them in the sanitize gate.
  person.ssnp_explicit = pick('ssnp_explicit') || Number(person.is_ssnp_covered) === 1;
  person.dss_explicit = pick('dss_explicit')
    || Number(person.is_dss_training_or_financial_benefit) === 1;
  for (const k of ['benefit_program','benefit_card_id','benefit_is_disability','benefit_card_hand_deselected','health_explicit','disabled_explicit','benefit_status_code','benefit_status_label','benefit_status_source','benefit_status_program','benefit_ssnp_auto','benefit_dss_auto']) {
    const v = (src && src[k] !== undefined) ? src[k] : (prev ? prev[k] : undefined);
    if (v !== undefined) person[k] = v;
  }
  if (!person.benefit_program) {
    person.benefit_program = benefitProgramTextOf(src) || benefitProgramTextOf(prev) || person.benefit_program;
  }
  if (!Number(person.benefit_card_id || 0)) {
    const derived = benefitAutoCardIdFromProgram(person.benefit_program);
    if (derived) person.benefit_card_id = derived;
  }
  // Strong proof merges from the same person's prev record and the
  // incoming record itself; weak tags never upgrade here.
  const proof = { ...strongBenefitCardProof(prev), ...strongBenefitCardProof(src) };
  if (Object.keys(proof).length) person.facilities_card_proof = proof;
  else delete person.facilities_card_proof;
  const originRec = cardOrigin === 'prev' ? prev
    : cardOrigin === 'src' ? src
    : ((src && ((Array.isArray(src.facilities_ids) && src.facilities_ids.length)
        || (src.facilities_card_sources && typeof src.facilities_card_sources === 'object'))) ? src : prev);
  const originSources = (originRec && originRec.facilities_card_sources
    && typeof originRec.facilities_card_sources === 'object'
    && !Array.isArray(originRec.facilities_card_sources))
    ? originRec.facilities_card_sources : null;
  const ids = normalizeFacilityIds(
    person.facilities_ids !== undefined ? person.facilities_ids : person.facilities);
  person.facilities_ids = ids;
  const sources = {};
  for (const id of ids) {
    const v = originSources ? originSources[String(id)] : undefined;
    if (v === 'hand' || v === 'pulled' || v === 'auto') sources[String(id)] = v;
  }
  person.facilities_card_sources = sources;
  // A stored benefit verdict is benefit evidence even when the
  // check toggle is off on restore: the display must already be
  // the single auto card, and a Pull beside it proves nothing.
  const stored = storedBenefitVerdictFor(person);
  const storedBenefit = !!(stored && stored.verdict === 'benefit');
  if (storedBenefit && !person.benefit_program) {
    person.benefit_program = stored.program || '';
    if (!Number(person.benefit_card_id || 0)) person.benefit_card_id = Number(stored.cardId || 0) || benefitAutoCardIdFromProgram(person.benefit_program);
  }
  if (stored && (stored.verdict === 'not_receiving' || stored.verdict === 'application')) {
    person.benefit_status_code = stored.statusCode ?? null;
    person.benefit_status_label = stored.statusLabel || '';
    person.benefit_status_source = stored.statusSource || '';
    person.benefit_status_program = stored.program || '';
    person.benefit_program = ''; person.benefit_card_id = 0;
    person.benefit_is_disability = false;
  }
  // Qualifying Pull (v4.9.239): first contact, no benefit evidence
  // in prev, no stored benefit verdict, no halnagad beneficiary in
  // the same pull, and the pulled record itself carries no benefit
  // fields. Only then do the website's own cards earn strong
  // pulled proof. A Pull after benefit evidence never launders
  // website extras (163/164/165) into proven cards. Session and
  // import restores never qualify — their proof must already be
  // strong in the record.
  const srcEvidence = benefitEvidenceOf(src).evidence;
  const prevEvidence = benefitEvidenceOf(prev).evidence;
  const source = o.source || (cardOrigin === 'src' ? 'pull' : '');
  const qualifyingPull = source === 'pull' && cardOrigin === 'src' && !!src
    && !srcEvidence && !prevEvidence && !storedBenefit
    && !o.halnagadBeneficiary;
  if (qualifyingPull) {
    const p = strongBenefitCardProof(person);
    for (const id of ids) {
      if (!p[String(id)]) p[String(id)] = 'pulled-v239';
      sources[String(id)] = p[String(id)] === 'hand-v239' ? 'hand' : 'pulled';
    }
    if (Object.keys(p).length) person.facilities_card_proof = p;
    person.facilities_card_sources = sources;
  }
  sanitizeBenefitCards(person);
  return person;
}
function syncDssFromGovCards(person, force) {
  if (!person) return false;
  const ids = Array.isArray(person.facilities_ids) ? person.facilities_ids.map(v => Number(v)) : [];
  if (Number(person.is_ssnp_covered) === 1 && ids.includes(162)
      && Number(person.is_dss_training_or_financial_benefit) !== 1) {
    // A hand-picked DSS No stands against derivation (halnagad /
    // normalize); only re-selecting card 162 by hand forces Yes.
    if (!force && person.dss_explicit === true
        && Number(person.is_dss_training_or_financial_benefit) === 0) return false;
    person.is_dss_training_or_financial_benefit = 1;
    person.dss_explicit = true;
    return true;
  }
  return false;
}
function applyGovCardSelection(person, prevIds, nextIds) {
  const prev = [...new Set((Array.isArray(prevIds) ? prevIds : []).map(v => Number(v)))];
  const next = [...new Set((Array.isArray(nextIds) ? nextIds : []).map(v => Number(v)).filter(v => !Number.isNaN(v)))];
  // Verified hand change (v4.9.239): a card the hand just added
  // earns strong hand proof; a kept card keeps its proof (weak
  // stays weak — touching the select launders nothing); a removed
  // card loses proof. Deselecting the auto/benefit card suppresses
  // it; re-picking it by hand clears the suppression.
  const prevSources = (person.facilities_card_sources
    && typeof person.facilities_card_sources === 'object')
    ? person.facilities_card_sources : {};
  const proof = strongBenefitCardProof(person);
  const sources = {};
  for (const id of next) {
    if (!prev.includes(id)) {
      proof[String(id)] = 'hand-v239';
      sources[String(id)] = 'hand';
    } else if (proof[String(id)]) {
      sources[String(id)] = proof[String(id)] === 'hand-v239' ? 'hand' : 'pulled';
    } else if (prevSources[String(id)] === 'hand' || prevSources[String(id)] === 'pulled'
        || prevSources[String(id)] === 'auto') {
      sources[String(id)] = prevSources[String(id)];
    }
  }
  for (const id of prev) {
    if (next.includes(id)) continue;
    delete proof[String(id)];
    if (prevSources[String(id)] === 'auto'
        || Number(person.benefit_auto_card_id || 0) === id
        || (Number(person.benefit_card_id || 0) === id && person.benefit_program)) {
      person.benefit_card_hand_deselected = id;
    }
  }
  if (next.includes(Number(person.benefit_card_hand_deselected || 0))
      && !prev.includes(Number(person.benefit_card_hand_deselected || 0))) {
    delete person.benefit_card_hand_deselected;
  }
  person.facilities_ids = next;
  person.facilities_card_sources = sources;
  if (Object.keys(proof).length) person.facilities_card_proof = proof;
  else delete person.facilities_card_proof;
  sanitizeBenefitCards(person);
  // Absolute-162 programme: a hand deselect/extra is reverted by
  // the sanitize gate; DSS follows the restored 162 (hand DSS No
  // still stands inside syncDssFromGovCards).
  if ((person.facilities_ids || []).includes(162)
      && benefitAutoCardIdFromProgram(benefitProgramTextOf(person)) === 162) {
    syncDssFromGovCards(person);
  }
  // Only a newly added 162 auto-sets DSS: a hand-set DSS No stands
  // while 162 stays selected and other cards are added/removed;
  // re-selecting 162 after deselecting it sets Yes again.
  if (!prev.includes(162) && next.includes(162)
      && (person.facilities_ids || []).includes(162)) {
    return syncDssFromGovCards(person, true);
  }
  return false;
}
// Disability types (lookup type 11, v4.9.49). The form needs the type
// when a member is disabled; the AI cannot know it from an NID photo,
// so the user picks it by hand on the card.
const DISABILITY_TYPE_OPTIONS = [
  { id: 247, label: 'শারীরিক প্রতিবন্ধিতা (Physical)' },
  { id: 248, label: 'দৃষ্টি প্রতিবন্ধিতা (Visual)' },
  { id: 249, label: 'শ্রবণ প্রতিবন্ধিতা (Hearing)' },
  { id: 250, label: 'বাক প্রতিবন্ধিতা (Speech)' },
  { id: 251, label: 'বুদ্ধি প্রতিবন্ধিতা (Intellectual)' },
  { id: 252, label: 'মানসিক প্রতিবন্ধিতা (Mental)' },
  { id: 253, label: 'অটিজম (Autism)' },
  { id: 254, label: 'শ্রবণ-দৃষ্টিপ্রতিবন্ধিতা (Deaf-blind)' },
  { id: 255, label: 'মস্তিষ্কের ক্ষতিজনিত (Cerebral palsy)' },
  { id: 256, label: 'বহুমাত্রিক (Multiple)' },
  { id: 257, label: 'ডাউন সিনড্রোম (Down Syndrome)' },
  { id: 258, label: 'অন্যান্য (Others)' }
];

// MFS providers (PMT field 138, v4.9.49): which mobile banking the
// head's mobile number has an account in. Picked by hand on the head
// card — the injector never guesses it; the pick reaches the form via
// form_defaults.program_fields['138'].
const MFS_PROVIDER_OPTIONS = [
  { id: 679, label: 'বিকাশ (Bkash)' },
  { id: 680, label: 'নগদ (Nagad)' },
  { id: 681, label: 'রকেট (Rocket)' },
  { id: 682, label: 'উপায় (Upay)' },
  { id: 683, label: 'এমক্যাশ (MCash)' },
  { id: 684, label: 'কোন হিসাব খোলা নাই (No Account)' }
];
// Health conditions (lookup type 43, v4.9.49): কর্মক্ষম (Able-bodied,
// 203) is the default — the form's health field — the other options
// are picked from the same dropdown.
const HEALTH_OPTIONS = [
  { id: 203, label: 'কর্মক্ষম (Able-bodied)' },
  { id: 204, label: 'সম্পূর্ণ অক্ষম (Completely Disabled)' },
  { id: 205, label: 'আংশিক কর্মক্ষম (Partially Able-bodied)' },
  { id: 206, label: 'প্রতিবন্ধী (Person with Disability)' }
];
// Account type (v38): the head form's account_type — 1 = bank
// account, 2 = MFS (from the uploaded bundle's summary view).
const ACCOUNT_TYPE_OPTIONS = [
  { id: 1, label: 'ব্যাংক অ্যাকাউন্ট (Bank Account)' },
  { id: 2, label: 'মোবাইল ব্যাংকিং (MFS)' }
];
// Location type (v38): the address form's location_type — the
// site's subLocationType list: 1 Pouroshava, 2 Union.
const LOCATION_TYPE_OPTIONS = [
  { id: 1, label: 'পৌরসভা (Pouroshava)' },
  { id: 2, label: 'ইউনিয়ন (Union)' }
];
// Literacy (lookup type 45, v38): 241 read and write, 242 read only,
// 243 cannot read or write — shown as a label on member cards.
const LITERACY_LABELS = {
  241: 'পড়তে ও লিখতে পারেন (Read & write)',
  242: 'শুধু পড়তে পারেন (Read only)',
  243: 'কোনোটিই পারেন না (Cannot read or write)'
};
// (v38) Label maps the 'info' field type resolves BY NAME — the field
// lists reference them as strings, so a test that loads HEAD_FIELDS /
// MEMBER_FIELDS first never hits a const-initialisation order trap
// (the direct const reference crashed every such test).
const LABEL_MAPS = { DISABILITY_TYPE_OPTIONS, LITERACY_LABELS };

// Cash usage categories (2500 Tk distribution) — the site's lookup
// type 46, real ids from getApplicationPageData. The "Other" row
// (274) carries an extra other_detail text.
const CASH_USAGE_OPTIONS = [
  { id: 266, label: 'খাদ্য ও পরিবারের ভরণপোষণ (Food and family subsistence)' },
  { id: 267, label: 'চিকিৎসা (নিজের বা পরিবারের সদস্যদের) (Medical — self or family)' },
  { id: 268, label: 'সন্তানের শিক্ষা (Children education)' },
  { id: 269, label: 'বাসস্থান নির্মান/মেরামত (Housing construction/repair)' },
  { id: 270, label: 'পোশাক/বস্ত্র/কাপড় ক্রয় (Clothing purchase)' },
  { id: 271, label: 'আয়বর্ধক কর্মসূচি (ক্ষুদ্র ব্যবসা+ হাঁস-মুরগি/গবাদি পশু পালন + সবজি বাগান + কৃষি উপকরণ ক্রয় ইত্যাদি) (Income generating activities)' },
  { id: 272, label: 'সঞ্চয় (Savings)' },
  { id: 273, label: 'ঋণ পরিশোধ (Loan repayment)' },
  { id: 274, label: 'অন্যান্য (উল্লেখ করুন) (Other — please specify)', other: true }
];
const CASH_USAGE_CAP = 2500;
const CASH_USAGE_OTHER_ID = 274;

const state = { head: [], other: [], pulledImages: [], lastExtracted: null, halnagad: null,
  // (v4.9.84) True once an extraction attempt has ENDED (success or
  // failure) — see peopleCardsVisible. Cleared when a new photo lands
  // (a new pending extraction) and on a fresh form.
  extractionAttempted: false,
  // (v4.9.85) True when the current form was started explicitly with
  // New Form — a manual form. The Form Photos / Household / 2500 gate
  // stays open for it from the start (see formCardsGateOpen), so all
  // four cards show on a fresh New Form: Photo, Members, Household
  // and 2500. Saved in the session, so a reload keeps them visible.
  manualNewForm: false };
let nextId = 1, activeCategory = null, activeCropName = '';

const areaPresets = {
  village: '',
  ward_no: '',
  post_code: '',
  area_type_id: 1,
  is_ethnic: 0
};

let rawImage = null;
let extractionController = null;
let zoomLevel = 1;
let rotationAngle = 0;
// Crop frame: '4:3' (landscape card), '3:4' (portrait card) or 'free'
// (Freeform — a crop box you drag by its corners, like a phone editor).
// Auto-picked from the photo on crop open.
let cropRatio = '4:3';
// Freeform crop box, in canvas px. Only drawn in Free mode; starts as
// the full photo and Apply saves exactly the boxed region.
let freeCropRect = null;
// Box drag in progress: { mode, startX, startY, rect } — mode is a
// handle ('nw','ne','sw','se','n','s','e','w') or 'inside' (move).
let freeDrag = null;
// Last fit computed by drawCropCanvas ({ boundW, boundH, fitScale }) —
// the Freeform box starts from it, so the box and the drawn photo agree.
let lastCropFit = null;
// Perspective detection (auto-scan / live edge view): off by default,
// remembered across sessions. Off = plain photo, crop by hand.
// A stored '1' (turned on before) still turns it on.
let perspectiveEnabled = false;
try { perspectiveEnabled = localStorage.getItem('fc_pro_perspective') === '1'; } catch (_) {}
// Banglish auto-transliteration (v4.9.48): on by default, remembered
// across sessions. Off = typing a Bangla name leaves the English
// field blank, so it can be typed by hand (New Form).
let banglishEnabled = true;
try { banglishEnabled = localStorage.getItem('fc_pro_banglish') !== '0'; } catch (_) {}
// NID check toggle (v4.9.99): OFF by default, remembered across
// sessions. On = the Check NID button shows beside প্রধান করুন and
// extracted NIDs are auto-checked after extraction; off = no button,
// no auto-check, no probe of the dummy proxy at all.
// (v4.9.274) One persisted Draft | Tab View | Submit switch,
// styled exactly like AI|Helper. Draft = pure request draft/test
// stop; Tab View = direct request draft + visual tabs; Submit =
// pure request final. Auto-Fill remains a separate button.
// Default Draft. Migration: tabvisual/tab_view -> tabview;
// submit or old Request Test Off -> submit; otherwise draft.
let fillMode = 'draft';
try {
  const savedFillMode = localStorage.getItem('fc_pro_fill_mode');
  if (['draft','tabview','submit'].includes(savedFillMode)) fillMode = savedFillMode;
  else if (savedFillMode === 'tabvisual'
      || localStorage.getItem('fc_pro_tab_visual') === '1') fillMode = 'tabview';
  else if (localStorage.getItem('fc_pro_request_test') === '0') fillMode = 'submit';
  else fillMode = 'draft';
  localStorage.setItem('fc_pro_fill_mode', fillMode);
} catch (_) {}
let requestModeEnabled = true;
let tabVisualEnabled = fillMode === 'tabview';
let requestTestEnabled = fillMode !== 'submit';
function paintRequestMode() {
  requestModeEnabled = true;
  tabVisualEnabled = fillMode === 'tabview';
  requestTestEnabled = fillMode !== 'submit';
  const sw = $('fillModeSwitch');
  if (sw) sw.dataset.mode = fillMode;
  document.querySelectorAll('[data-fill-mode]').forEach((btn) => {
    const active = btn.dataset.fillMode === fillMode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  try { if (typeof scheduleHelperSwitchDroplet === 'function') scheduleHelperSwitchDroplet(); } catch (_) {}
  const ab = $('autofillBtn');
  if (ab) ab.style.display = '';
  const rb = $('requestBtn');
  if (rb) {
    rb.style.display = '';
    const label = fillMode === 'tabview' ? 'Tab View Draft'
      : fillMode === 'submit' ? 'Request Submit' : 'Request Draft';
    const svg = rb.querySelector('svg');
    rb.textContent = '';
    if (svg) rb.appendChild(svg);
    rb.appendChild(document.createTextNode(label));
    rb.title = fillMode === 'tabview'
      ? 'Tab View: direct request draft; website tabs open visually, not submitted'
      : fillMode === 'submit'
        ? 'Submit: pure request final submit, stay on current page'
        : 'Draft: pure request draft, stay on current page, not submitted';
  }
  try { if (typeof renderRequestResultCard === 'function') renderRequestResultCard(); } catch (_) {}
}
let nidCheckEnabled = false;
try { nidCheckEnabled = localStorage.getItem('fc_pro_nid_check') === '1'; } catch (_) {}
// Burst capture (v4.9.76): on by default, remembered across sessions.
// On = one Capture tap takes BURST_SHOTS shots and the picker lets the
// user choose one; off = one Capture tap takes a single photo straight
// into the crop editor. A stored '0' (turned off before) turns it off.
let burstEnabled = true;
try { burstEnabled = localStorage.getItem('fc_pro_burst') !== '0'; } catch (_) {}
// Declared early: initApp can run before the camera section below
// is evaluated (readyState already past 'loading'), and
// setupBurstToggle reads these — TDZ would break panel load.
let burstToggleLabel = null;
let burstToggleBuilt = false;
let panX = 0;
let panY = 0;
let isDragging = false;
let startX = 0;
let startY = 0;
// (v4.9.89) Two-finger pinch in progress in the crop editor:
// { dist, zoom, panX, panY, cx, cy } — the finger distance, the zoom
// and pan it started from, and the canvas centre (client px, the
// space the drag handler already uses). Null when not pinching.
let pinchStart = null;
let activeCropItem = null;
// Retake in progress: the state item the next capture/upload replaces
// (same place in the list, same person binding). Cleared on capture,
// on save, or when the camera/file picker is cancelled.
let retakeItem = null;
// Undo for the crop editor: the photo as it arrived, before any
// auto-scan warped it. Null until a crop opens; cropAutoScanned is
// true while the shown photo is a warped result.
let cropOriginalImage = null;
let cropAutoScanned = false;
let cropQueue = [];
let cropQueueTotal = 0;
let viewerZoom = 1;

const $ = (id) => document.getElementById(id);

// Device activation (v4.9.136): activation-key device control
// against the geminiweb contract —
//   POST {base}/api/device/activate {key, installationId, panelVersion}
//     -> {ok:true, token, device:{id,name,status,expiresAt,counts}}
//   GET  {base}/api/device/status (header x-device-token)
//   POST {base}/api/device/event {type, eventId} (header
//     x-device-token, idempotent server-side by eventId)
// Base = localStorage fc_pro_device_base override (tests/dummy),
// else the check-proxy setting (fc_pro_check_proxy) when set, else
// https://geminiweb.up.railway.app. Dummy/local bypass ONLY on
// hostname localhost / 127.0.0.1 or file: — never bhata (the live
// panel host is github.io, which does not bypass either). No token
// = activation modal + Extract/Auto-Fill blocked. Off / expired /
// replaced / invalid token = blocked with an enter-another-key
// option (clears the token). Status answers cache 60s; offline
// grace allows work only from a verification inside 24h that has
// not expired — never verified = blocked. Events fire after success
// only (extract landing, real Auto-Fill run, completed fresh
// identity check) and retry from a localStorage queue; an event
// failure never breaks the flow. Block ends at the end marker below
// (tests extract this whole block by marker).
const DEVICE_INSTALLATION_KEY = 'fc_pro_installation_id';
const DEVICE_TOKEN_KEY = 'fc_pro_device_token';
const DEVICE_STATUS_KEY = 'fc_pro_device_status';
const DEVICE_EVENT_QUEUE_KEY = 'fc_pro_device_event_queue';
const DEVICE_BASE_OVERRIDE_KEY = 'fc_pro_device_base';
const DEVICE_DEFAULT_BASE = 'https://geminiweb.up.railway.app';
const SUPPORT_WHATSAPP_NUMBER = '+8801747365714';
const DEVICE_STATUS_CACHE_MS = 60000;
const DEVICE_OFFLINE_GRACE_MS = 24 * 60 * 60 * 1000;
const deviceState = {
  allowed: false, checkedAt: 0, verifiedAt: 0, device: null,
  offlineGrace: false, blockedCode: '', blockedAt: 0, blockedMessage: '',
};
let deviceStatusPromise = null;
let deviceEventFlushPromise = null;
let deviceModalEls = null;
let deviceEventCounter = 0;
let deviceBhataUser = null;
let deviceSidebarCounts = null;

function deviceStorageGet(key) {
  try { return localStorage.getItem(key); } catch (_) { return null; }
}
function deviceStorageSet(key, value) {
  try { localStorage.setItem(key, value); } catch (_) {}
}
function deviceStorageRemove(key) {
  try { localStorage.removeItem(key); } catch (_) {}
}
function deviceIsLocalBypass() {
  try {
    const loc = (typeof location !== 'undefined' && location) || {};
    const protocol = String(loc.protocol || '');
    let hostname = String(loc.hostname || '').toLowerCase();
    if (!hostname && loc.href) {
      const m = String(loc.href).match(/^[a-z][a-z0-9+.-]*:\/\/([^/:?#]+)/i);
      if (m) hostname = m[1].toLowerCase();
      if (!protocol && /^file:/i.test(String(loc.href))) return true;
    }
    if (hostname === 'bhata.gov.bd' || hostname.endsWith('.bhata.gov.bd')) return false;
    if (protocol === 'file:') return true;
    return hostname === 'localhost' || hostname === '127.0.0.1';
  } catch (_) { return false; }
}
function deviceBase() {
  const override = String(deviceStorageGet(DEVICE_BASE_OVERRIDE_KEY) || '').trim().replace(/\/+$/, '');
  if (override && (typeof validateEndpointUrl !== 'function' || validateEndpointUrl(override).ok)) return override;
  const proxy = String(deviceStorageGet('fc_pro_check_proxy') || '').trim().replace(/\/+$/, '');
  if (proxy && (typeof validateEndpointUrl !== 'function' || validateEndpointUrl(proxy).ok)) return proxy;
  return DEVICE_DEFAULT_BASE;
}
function deviceRandomId(prefix) {
  try {
    if (typeof crypto !== 'undefined' && crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch (_) {}
  deviceEventCounter++;
  return prefix + '-' + Date.now().toString(36) + '-' + deviceEventCounter.toString(36)
    + '-' + Math.floor(Math.random() * 0xffffffff).toString(36);
}
function deviceInstallationId() {
  let id = String(deviceStorageGet(DEVICE_INSTALLATION_KEY) || '').trim();
  if (!id) {
    id = deviceRandomId('inst');
    deviceStorageSet(DEVICE_INSTALLATION_KEY, id);
  }
  return id;
}
function deviceToken() {
  return String(deviceStorageGet(DEVICE_TOKEN_KEY) || '').trim();
}
function deviceAuthHeaders() {
  const token = deviceToken();
  return token ? { 'x-device-token': token } : {};
}
function deviceCachedStatus() {
  try {
    const raw = deviceStorageGet(DEVICE_STATUS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.device) return null;
    return { device: parsed.device, verifiedAt: Number(parsed.verifiedAt) || 0 };
  } catch (_) { return null; }
}
function deviceExpiryPassed(device) {
  if (!device || !device.expiresAt) return false;
  const t = Date.parse(device.expiresAt);
  return Number.isFinite(t) && t <= Date.now();
}
// The block code a device payload itself carries (status field /
// expiry), or '' when the device may work.
function devicePayloadBlockCode(device) {
  if (!device) return 'token_invalid';
  const status = String(device.status || '').trim().toLowerCase();
  if (status === 'off' || status === 'disabled' || status === 'inactive' || status === 'blocked') return 'device_off';
  if (status === 'expired' || deviceExpiryPassed(device)) return 'device_expired';
  if (status === 'replaced') return 'device_replaced';
  return '';
}
function deviceErrorMessage(code) {
  switch (String(code || '')) {
    case 'invalid_key': return 'Invalid activation key — check the key and try again.';
    case 'device_off': return 'This device is turned off. Contact the admin, or enter another key.';
    case 'device_expired': return 'This device has expired. Contact the admin, or enter another key.';
    case 'device_replaced': return 'This device was replaced by another device. Enter another key to activate here.';
    case 'token_invalid': return 'This device activation is no longer valid. Enter another key.';
    case 'rate_limited': return 'Too many tries — wait a little and try again.';
    case 'store_unavailable': return 'Activation server is unavailable right now — try again shortly.';
    default: return 'Activation could not be verified — try again.';
  }
}
function deviceErrorCode(payload) {
  if (!payload || typeof payload !== 'object') return '';
  if (typeof payload.code === 'string' && payload.code) return payload.code;
  if (typeof payload.error === 'string' && payload.error) return payload.error;
  if (payload.error && typeof payload.error.code === 'string') return payload.error.code;
  return '';
}
async function deviceFetch(path, opts) {
  opts = opts || {};
  const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 10000) : null;
  try {
    const res = await fetch(deviceBase() + path, {
      method: opts.method || 'GET',
      headers: opts.headers || {},
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      signal: ctrl ? ctrl.signal : undefined,
      cache: 'no-store',
    });
    const payload = await res.json().catch(() => null);
    return { httpOk: !!res.ok, status: res.status, payload, networkError: false };
  } catch (_) {
    return { httpOk: false, status: 0, payload: null, networkError: true };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
function deviceSetStatus(message, mode) {
  if (typeof setStatus === 'function') setStatus(message, mode || 'err');
}
function ensureDeviceModal() {
  if (deviceModalEls) return deviceModalEls;
  if (typeof document === 'undefined' || !document.createElement || !document.body) return null;
  const existing = document.getElementById && document.getElementById('deviceActivationModal');
  if (existing && existing._deviceEls) { deviceModalEls = existing._deviceEls; return deviceModalEls; }
  const modal = document.createElement('div');
  modal.id = 'deviceActivationModal';
  modal.style.cssText = 'position:fixed; inset:0; z-index:9999; display:none; align-items:center; justify-content:center; background:rgba(9,9,11,0.72); padding:16px; box-sizing:border-box;';
  const card = document.createElement('div');
  card.className = 'device-activation-card';
  card.style.cssText = 'width:min(420px,100%); background:var(--surface,#fff); color:var(--text-main,#111); border:1px solid var(--border,#ddd); border-radius:14px; padding:18px; box-sizing:border-box; box-shadow:0 18px 50px rgba(0,0,0,.35);';
  const title = document.createElement('div');
  title.textContent = 'Activate Family Card Pro';
  title.style.cssText = 'font-size:17px; font-weight:800; margin-bottom:8px;';
  const msg = document.createElement('div');
  msg.id = 'deviceActivationMsg';
  msg.style.cssText = 'font-size:13px; line-height:1.45; margin-bottom:12px;';
  const input = document.createElement('input');
  input.id = 'deviceKeyInput';
  input.type = 'password';
  input.placeholder = 'Activation key';
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('spellcheck', 'false');
  input.style.cssText = 'width:100%; box-sizing:border-box; padding:10px; font-size:14px; border:1px solid var(--border,#ccc); border-radius:8px; margin-bottom:10px;';
  const activateBtn = document.createElement('button');
  activateBtn.id = 'deviceActivateBtn';
  activateBtn.type = 'button';
  activateBtn.textContent = 'Activate';
  activateBtn.style.cssText = 'width:100%; padding:11px; font-size:14px; font-weight:800; background:var(--accent,#2563eb); color:#fff; border:none; border-radius:8px; cursor:pointer; margin-bottom:8px;';
  const anotherBtn = document.createElement('button');
  anotherBtn.id = 'deviceEnterAnotherKeyBtn';
  anotherBtn.type = 'button';
  anotherBtn.textContent = 'Enter another key';
  anotherBtn.style.cssText = 'width:100%; padding:11px; font-size:14px; font-weight:800; background:var(--accent,#2563eb); color:#fff; border:none; border-radius:8px; cursor:pointer; margin-bottom:8px; display:none;';
  const whatsappStyle = document.createElement('style');
  whatsappStyle.textContent = '#deviceWhatsAppContact.fc-wa-pulse{animation:fcWaPulse 2.4s ease-in-out infinite}'
    + '@keyframes fcWaPulse{0%,100%{transform:scale(1);box-shadow:0 0 0 rgba(37,211,102,0)}'
    + '50%{transform:scale(1.02);box-shadow:0 0 14px rgba(37,211,102,.45)}}'
    + '@media (prefers-reduced-motion: reduce){#deviceWhatsAppContact.fc-wa-pulse{animation:none}}';
  const whatsappContact = document.createElement('div');
  whatsappContact.id = 'deviceWhatsAppContact';
  whatsappContact.className = 'fc-wa-pulse';
  whatsappContact.setAttribute('aria-label', 'WhatsApp contact number');
  whatsappContact.style.cssText = 'display:flex; align-items:center; justify-content:center; gap:8px; width:100%; box-sizing:border-box; padding:10px; background:#128c4a; color:#fff; border-radius:8px; margin-bottom:8px;';
  const whatsappLogo = document.createElement('span');
  whatsappLogo.setAttribute('aria-hidden', 'true');
  whatsappLogo.style.cssText = 'display:inline-flex; flex:0 0 auto; width:20px; height:20px;';
  whatsappLogo.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
  const whatsappNumber = document.createElement('span');
  whatsappNumber.id = 'deviceWhatsAppNumber';
  whatsappNumber.textContent = SUPPORT_WHATSAPP_NUMBER;
  whatsappNumber.style.cssText = 'font-size:15px; font-weight:800; letter-spacing:.5px; user-select:all; -webkit-user-select:all; cursor:text;';
  whatsappContact.appendChild(whatsappLogo);
  whatsappContact.appendChild(whatsappNumber);
  const closeBtn = document.createElement('button');
  closeBtn.id = 'deviceActivationCloseBtn';
  closeBtn.type = 'button';
  closeBtn.textContent = 'Close';
  closeBtn.style.cssText = 'width:100%; padding:9px; font-size:13px; font-weight:700; background:transparent; color:var(--muted,#666); border:1px solid var(--border,#ccc); border-radius:8px; cursor:pointer;';
  const note = document.createElement('div');
  note.textContent = 'Extract and Auto-Fill stay blocked until this device is activated.';
  note.style.cssText = 'font-size:11.5px; color:var(--muted,#666); margin-top:10px; text-align:center;';
  card.appendChild(title);
  card.appendChild(msg);
  card.appendChild(input);
  card.appendChild(activateBtn);
  card.appendChild(anotherBtn);
  card.appendChild(whatsappStyle);
  card.appendChild(whatsappContact);
  card.appendChild(closeBtn);
  card.appendChild(note);
  modal.appendChild(card);
  document.body.appendChild(modal);
  deviceModalEls = { modal, msg, input, activateBtn, anotherBtn, whatsappContact, closeBtn };
  modal._deviceEls = deviceModalEls;
  activateBtn.addEventListener('click', () => { void deviceActivateFromInput(); });
  input.addEventListener('keydown', (e) => {
    if (e && (e.key === 'Enter' || e.keyCode === 13)) { if (e.preventDefault) e.preventDefault(); void deviceActivateFromInput(); }
  });
  anotherBtn.addEventListener('click', () => {
    if (typeof deviceSocketDisconnect === 'function') deviceSocketDisconnect();
    deviceStorageRemove(DEVICE_TOKEN_KEY);
    deviceStorageRemove(DEVICE_STATUS_KEY);
    deviceState.allowed = false;
    deviceState.checkedAt = 0;
    deviceState.verifiedAt = 0;
    deviceState.device = null;
    deviceState.blockedCode = '';
    deviceState.blockedAt = 0;
    deviceState.blockedMessage = '';
    if (input) input.value = '';
    showDeviceActivation('Enter your activation key to activate this device.');
  });
  closeBtn.addEventListener('click', () => { hideDeviceActivation(); });
  return deviceModalEls;
}
function showDeviceActivation(message) {
  const els = ensureDeviceModal();
  if (!els) return;
  els.msg.textContent = message || 'Enter your activation key to activate this device.';
  els.input.style.display = '';
  els.activateBtn.style.display = '';
  els.anotherBtn.style.display = 'none';
  els.modal.style.display = 'flex';
}
function showDeviceBlocked(message) {
  const els = ensureDeviceModal();
  if (!els) return;
  els.msg.textContent = message || deviceErrorMessage(deviceState.blockedCode);
  els.input.style.display = 'none';
  els.activateBtn.style.display = 'none';
  els.anotherBtn.style.display = '';
  els.modal.style.display = 'flex';
}
function hideDeviceActivation() {
  const els = deviceModalEls || ensureDeviceModal();
  if (els) els.modal.style.display = 'none';
}
function deviceSaveVerified(device) {
  const now = Date.now();
  deviceState.allowed = true;
  deviceState.checkedAt = now;
  deviceState.verifiedAt = now;
  deviceState.device = device || null;
  deviceState.offlineGrace = false;
  deviceState.blockedCode = '';
  deviceState.blockedAt = 0;
  deviceState.blockedMessage = '';
  deviceStorageSet(DEVICE_STATUS_KEY, JSON.stringify({ device: device || null, verifiedAt: now }));
}
function deviceMarkBlocked(code, message) {
  deviceState.allowed = false;
  deviceState.offlineGrace = false;
  deviceState.blockedCode = code || '';
  deviceState.blockedAt = Date.now();
  deviceState.blockedMessage = message || deviceErrorMessage(code);
  showDeviceBlocked(deviceState.blockedMessage);
  deviceSetStatus(deviceState.blockedMessage, 'err');
}
async function deviceActivateFromInput() {
  const els = ensureDeviceModal();
  if (!els) return false;
  const key = String(els.input.value || '').trim();
  if (!key) {
    els.msg.textContent = 'Enter your activation key first.';
    return false;
  }
  els.activateBtn.disabled = true;
  try {
    return await deviceActivate(key);
  } finally {
    els.activateBtn.disabled = false;
  }
}
async function deviceActivate(key) {
  const r = await deviceFetch('/api/device/activate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: Object.assign({
      key: String(key || '').trim(),
      installationId: deviceInstallationId(),
      panelVersion: (typeof CURRENT_VERSION_TAG !== 'undefined' ? CURRENT_VERSION_TAG : ''),
    }, devicePageInfoExtras()),
  });
  if (!r.networkError && r.payload && r.payload.ok === true && r.payload.token) {
    const blockCode = devicePayloadBlockCode(r.payload.device);
    if (blockCode) {
      deviceMarkBlocked(blockCode);
      return false;
    }
    deviceStorageSet(DEVICE_TOKEN_KEY, String(r.payload.token));
    deviceSaveVerified(r.payload.device || null);
    hideDeviceActivation();
    deviceSocketConnect();
    const name = r.payload.device && r.payload.device.name ? ' (' + r.payload.device.name + ')' : '';
    deviceSetStatus('Device activated' + name + ' — Extract and Auto-Fill are ready.', 'ok');
    void deviceFlushEventQueue();
    return true;
  }
  const code = r.networkError ? '' : deviceErrorCode(r.payload);
  const message = r.networkError
    ? 'Could not reach the activation server — check the connection and try again.'
    : deviceErrorMessage(code || 'invalid_key');
  const els = ensureDeviceModal();
  if (els) {
    els.msg.textContent = message;
    els.input.style.display = '';
    els.activateBtn.style.display = '';
    els.anotherBtn.style.display = 'none';
    els.modal.style.display = 'flex';
  }
  deviceSetStatus(message, 'err');
  return false;
}
async function deviceEnsureAllowed(opts) {
  if (deviceIsLocalBypass()) return true;
  deviceInstallationId();
  if (!deviceToken()) {
    deviceState.allowed = false;
    showDeviceActivation('Enter your activation key to activate this device.');
    deviceSetStatus('Activate this device first — Extract and Auto-Fill are blocked.', 'err');
    return false;
  }
  const now = Date.now();
  const force = !!(opts && opts.force);
  if (!force && deviceState.allowed && now - deviceState.checkedAt < DEVICE_STATUS_CACHE_MS
    && !devicePayloadBlockCode(deviceState.device)) return true;
  if (!force && deviceState.blockedCode && now - deviceState.blockedAt < DEVICE_STATUS_CACHE_MS) {
    showDeviceBlocked(deviceState.blockedMessage);
    return false;
  }
  const cached = deviceCachedStatus();
  if (!force && cached && now - cached.verifiedAt < DEVICE_STATUS_CACHE_MS && !devicePayloadBlockCode(cached.device)) {
    deviceState.allowed = true;
    deviceState.checkedAt = cached.verifiedAt;
    deviceState.verifiedAt = cached.verifiedAt;
    deviceState.device = cached.device;
    deviceState.offlineGrace = false;
    hideDeviceActivation();
    return true;
  }
  if (deviceStatusPromise) return deviceStatusPromise;
  deviceStatusPromise = (async () => {
    // (v4.9.177) Identity/counts ride the POST body, never the
    // query string (PII in URLs lands in logs). The server keeps a
    // query fallback for old panels; an old server that 404/405s
    // the POST gets a plain GET with no PII (heartbeat body still
    // carries identity/counts).
    let r = await deviceFetch('/api/device/status', {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, deviceAuthHeaders()),
      body: devicePageInfoExtras(),
    });
    if (!r.networkError && (r.status === 404 || r.status === 405)) {
      r = await deviceFetch('/api/device/status', {
        method: 'GET',
        headers: deviceAuthHeaders(),
      });
    }
    if (!r.networkError && r.payload && r.payload.ok === true && r.payload.device) {
      const blockCode = devicePayloadBlockCode(r.payload.device);
      if (blockCode) {
        deviceMarkBlocked(blockCode);
        return false;
      }
      deviceSaveVerified(r.payload.device);
      hideDeviceActivation();
      void deviceFlushEventQueue();
      return true;
    }
    const code = r.networkError ? '' : deviceErrorCode(r.payload);
    if (code === 'token_invalid' || code === 'device_off' || code === 'device_expired' || code === 'device_replaced') {
      deviceMarkBlocked(code);
      return false;
    }
    // Unreachable / store down / rate limited / bad answer: offline
    // grace only from a recent verification that has not expired.
    const fresh = deviceCachedStatus();
    if (fresh && Date.now() - fresh.verifiedAt <= DEVICE_OFFLINE_GRACE_MS
      && !devicePayloadBlockCode(fresh.device)) {
      deviceState.allowed = true;
      deviceState.checkedAt = Date.now();
      deviceState.verifiedAt = fresh.verifiedAt;
      deviceState.device = fresh.device;
      deviceState.offlineGrace = true;
      hideDeviceActivation();
      deviceSetStatus('Warning: could not reach the activation server — working offline from the last verification (24h grace).', 'err');
      return true;
    }
    const message = 'Could not reach the activation server, and this device has no recent verification — Extract and Auto-Fill are blocked until it can be verified.';
    deviceState.allowed = false;
    deviceState.offlineGrace = false;
    showDeviceBlocked(message);
    deviceSetStatus(message, 'err');
    return false;
  })();
  const statusPromise = deviceStatusPromise;
  try {
    return await statusPromise;
  } finally {
    if (deviceStatusPromise === statusPromise) deviceStatusPromise = null;
  }
}
function deviceRequestBhataPageInfo() {
  try {
    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      postToParent({ action: 'FC_REQUEST_BHATA_PAGE_INFO' });
    }
  } catch (_) {}
}
let deviceHeartbeatTimer = null;
async function deviceHeartbeatTick() {
  try {
    if (deviceIsLocalBypass() || !deviceToken()) return false;
    deviceSocketConnect();
    if (typeof document !== 'undefined' && document && document.hidden) return false;
    deviceRequestBhataPageInfo();
    const r = await deviceFetch('/api/device/heartbeat', {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, deviceAuthHeaders()),
      body: Object.assign({
        panelVersion: (typeof CURRENT_VERSION_TAG !== 'undefined' ? CURRENT_VERSION_TAG : ''),
      }, devicePageInfoExtras()),
    });
    if (!r.networkError && r.payload && r.payload.ok === true) {
      if (r.payload.device && !devicePayloadBlockCode(r.payload.device)) {
        deviceSaveVerified(r.payload.device);
      }
      return true;
    }
    const code = r.networkError ? '' : deviceErrorCode(r.payload);
    if (code === 'token_invalid' || code === 'device_off' || code === 'device_expired' || code === 'device_replaced') {
      deviceMarkBlocked(code);
    }
    return false;
  } catch (_) {
    return false;
  }
}
function deviceHeartbeatStart() {
  if (deviceHeartbeatTimer !== null || deviceIsLocalBypass()) return;
  if (typeof setInterval !== 'function') return;
  deviceHeartbeatTimer = setInterval(() => { void deviceHeartbeatTick(); }, 60000);
  if (typeof document !== 'undefined' && document && document.addEventListener) {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) void deviceHeartbeatTick();
    });
  }
}
async function deviceInitOnOpen() {
  deviceRequestBhataPageInfo();
  deviceInstallationId();
  deviceHeartbeatStart();
  deviceSocketConnect();
  if (deviceIsLocalBypass()) {
    hideDeviceActivation();
    return true;
  }
  if (!deviceToken()) {
    showDeviceActivation('Enter your activation key to activate this device.');
    deviceSetStatus('Activate this device first — Extract and Auto-Fill are blocked.', 'err');
    return false;
  }
  const allowed = await deviceEnsureAllowed();
  if (allowed) void deviceFlushEventQueue();
  return allowed;
}
function deviceLoadEventQueue() {
  try {
    const parsed = JSON.parse(deviceStorageGet(DEVICE_EVENT_QUEUE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((e) => e && e.type && e.eventId) : [];
  } catch (_) { return []; }
}
function deviceSaveEventQueue(queue) {
  deviceStorageSet(DEVICE_EVENT_QUEUE_KEY, JSON.stringify(queue.slice(-500)));
}
function deviceRecordEvent(type, extra) {
  deviceRequestBhataPageInfo();
  try {
    if (deviceIsLocalBypass() || !deviceToken()) return Promise.resolve(false);
    const queue = deviceLoadEventQueue();
    const entry = Object.assign({ type, eventId: deviceRandomId('evt'), at: Date.now() }, devicePageInfoExtras());
    if (extra && extra.fingerprint) entry.fingerprint = String(extra.fingerprint);
    queue.push(entry);
    deviceSaveEventQueue(queue);
    return deviceFlushEventQueue();
  } catch (_) {
    return Promise.resolve(false);
  }
}
function deviceFlushEventQueue() {
  if (deviceEventFlushPromise) return deviceEventFlushPromise;
  if (deviceIsLocalBypass() || !deviceToken()) return Promise.resolve(false);
  deviceEventFlushPromise = (async () => {
    try {
      for (;;) {
        const queue = deviceLoadEventQueue();
        if (!queue.length) return true;
        const ev = queue[0];
        const r = await deviceFetch('/api/device/event', {
          method: 'POST',
          headers: Object.assign({ 'Content-Type': 'application/json' }, deviceAuthHeaders()),
          body: Object.assign({ type: ev.type, eventId: ev.eventId },
            ev.bhataUser ? { bhataUser: ev.bhataUser } : {},
            ev.sidebarCounts ? { sidebarCounts: ev.sidebarCounts } : {},
            ev.fingerprint ? { fingerprint: ev.fingerprint } : {}),
        });
        if (!r.networkError && r.payload && r.payload.ok === true) {
          deviceSaveEventQueue(deviceLoadEventQueue().filter((e) => e.eventId !== ev.eventId));
          continue;
        }
        const code = r.networkError ? '' : deviceErrorCode(r.payload);
        if (code === 'token_invalid' || code === 'device_off' || code === 'device_expired' || code === 'device_replaced') {
          // The server will never accept this event now — drop it and
          // block further work with the clear message.
          deviceSaveEventQueue(deviceLoadEventQueue().filter((e) => e.eventId !== ev.eventId));
          deviceMarkBlocked(code);
          return false;
        }
        // Network / store / rate limit: keep the event (same eventId)
        // for the next flush on open or the next event.
        return false;
      }
    } catch (_) {
      return false;
    }
  })();
  const flushPromise = deviceEventFlushPromise;
  flushPromise.then(() => {
    if (deviceEventFlushPromise === flushPromise) deviceEventFlushPromise = null;
  });
  return deviceEventFlushPromise;
}
// Bhata identity + sidebar counts (v4.9.136): the bookmarklet runs
// in the bhata page and posts FC_BHATA_PAGE_INFO with the logged-in
// user (Vuex familyCardUserData: id/full_name/username/role/mobile)
// and the sidebar list counts, read from the Vue store
// (familyCardCounts) or the sidebar DOM labels. Passwords, cookies
// and Bearer tokens are never read or sent — only those picked
// fields, re-sanitized here. Session-only (never cached across
// panel opens, so a shared device cannot misattribute work); when
// unavailable the fields are omitted and the key still works.
// They ride activate/event/heartbeat/status JSON bodies, so daily
// server snapshots stay fresh (v4.9.177: never in a URL query).
function deviceCleanText(v, max) {
  const t = String(v === undefined || v === null ? '' : v).replace(/\s+/g, ' ').trim();
  return t ? t.slice(0, max || 120) : '';
}
function deviceSanitizeBhataUser(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const out = {};
  if (raw.id !== undefined && raw.id !== null && String(raw.id).trim() !== '') {
    out.id = (typeof raw.id === 'number' && Number.isFinite(raw.id)) ? raw.id : deviceCleanText(raw.id, 40);
  }
  const name = deviceCleanText(raw.name || raw.full_name || raw.fullName || raw.username);
  if (name) out.name = name;
  const username = deviceCleanText(raw.username, 80);
  if (username) out.username = username;
  let role = deviceCleanText(raw.role, 60);
  if (!role && Array.isArray(raw.roleNames) && raw.roleNames.length) role = deviceCleanText(raw.roleNames[0], 60);
  if (role) out.role = role;
  const mobile = deviceCleanText(raw.mobile || raw.mobile_number || raw.phone, 24);
  if (mobile) out.mobile = mobile;
  const email = deviceCleanText(raw.email, 120);
  if (email) out.email = email;
  const nameOf = (v) => deviceCleanText(
    (v && typeof v === 'object') ? (v.name_bn || v.name_en || v.name) : v);
  const office = nameOf(raw.office);
  if (office) out.office = office;
  const assignedLocation = nameOf(raw.assignedLocation || raw.location);
  if (assignedLocation) out.assignedLocation = assignedLocation;
  // Area names: flat fields (bookmarklet-picked) or the verified
  // location_hierarchy.chain items ({id,type,name_bn,name_en};
  // thana = upazila) + hierarchy ids. Missing stays omitted.
  const hierarchy = (raw.location_hierarchy && typeof raw.location_hierarchy === 'object')
    ? raw.location_hierarchy : {};
  const chain = Array.isArray(hierarchy.chain) ? hierarchy.chain : [];
  const chainName = (types) => {
    const item = chain.find((c) => c && types.includes(String(c.type || '').toLowerCase()));
    return item ? deviceCleanText(item.name_bn || item.name_en || item.name) : '';
  };
  const areaFields = [
    ['division', ['division'], hierarchy.division_id],
    ['district', ['district'], hierarchy.district_id],
    ['upazila', ['upazila', 'thana'], hierarchy.upazila_id],
    ['union', ['union'], hierarchy.union_id],
    ['ward', ['ward'], hierarchy.ward_id],
  ];
  for (const [key, types, idValue] of areaFields) {
    const value = deviceCleanText(raw[key]) || chainName(types);
    if (value) out[key] = value;
    const idRaw = raw[key + 'Id'] !== undefined ? raw[key + 'Id'] : idValue;
    if (idRaw !== undefined && idRaw !== null && String(idRaw).trim() !== '') {
      const n = Number(idRaw);
      out[key + 'Id'] = Number.isFinite(n) ? n : deviceCleanText(idRaw, 40);
    }
  }
  const area = deviceCleanText(raw.area) || assignedLocation || out.union || out.upazila || office;
  if (area) out.area = area;
  return Object.keys(out).length ? out : null;
}
function deviceNormalizeCount(v) {
  if (v === undefined || v === null || v === '') return null;
  const digits = String(v).replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[^0-9]/g, '');
  if (!digits) return null;
  const n = Number(digits);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}
function deviceSanitizeSidebarCounts(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const out = {};
  for (const key of ['draftNew', 'draftTransferred', 'submittedNew', 'submittedTransferred', 'unlisted']) {
    const n = deviceNormalizeCount(raw[key]);
    if (n !== null) out[key] = n;
  }
  return Object.keys(out).length ? out : null;
}
// Same-origin fallback (dummy / panel hosted on the bhata origin):
// read ONLY the user object out of the persisted Vuex state. The
// token fields in that blob are never accessed or sent.
function deviceCaptureBhataUserFromLocalStorage() {
  try {
    const raw = deviceStorageGet('vuex');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return deviceSanitizeBhataUser(parsed.familyCardUserData || parsed.userData);
  } catch (_) { return null; }
}
function deviceSetBhataPageInfo(info) {
  if (!info || typeof info !== 'object') return;
  const user = deviceSanitizeBhataUser(info.bhataUser);
  const counts = deviceSanitizeSidebarCounts(info.sidebarCounts);
  const changed = JSON.stringify(user) !== JSON.stringify(deviceBhataUser)
    || JSON.stringify(counts) !== JSON.stringify(deviceSidebarCounts);
  if (user) deviceBhataUser = user;
  if (counts) deviceSidebarCounts = counts;
  // Fresh identity/counts: report them to the server promptly with a
  // forced status check (daily snapshots), unless bypass/no token.
  if (changed && (user || counts) && !deviceIsLocalBypass() && deviceToken()) {
    void deviceEnsureAllowed({ force: true });
  }
}
function devicePageInfoExtras() {
  if (!deviceBhataUser) deviceBhataUser = deviceCaptureBhataUserFromLocalStorage();
  const out = {};
  if (deviceBhataUser) out.bhataUser = deviceBhataUser;
  if (deviceSidebarCounts) out.sidebarCounts = deviceSidebarCounts;
  return out;
}
// Status (v4.9.177) is a POST: full bhataUser + sidebarCounts ride
// the JSON body (devicePageInfoExtras), like activate/event/
// heartbeat. No identity/count PII in the URL query any more.
// Work fingerprint (v4.9.136): identifies one family's completed
// Auto-Fill for server-side dedupe without sending citizen data.
// Draft/application id when the record carries one, else the head
// ID + DOB — normalized, then SHA-256 with the device token +
// installationId as salt material, so the stored hash alone cannot
// be brute-forced back to an NID/BRN (a plain sha256(ID|DOB)
// could) and the same family on another device hashes differently.
// Refills still send the event with the same fingerprint: the
// server dedupes the count and updates lastSeen.
function deviceSha256HexSync(ascii) {
  const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const bytes = [];
  for (let i = 0; i < ascii.length; i++) bytes.push(ascii.charCodeAt(i) & 0xff);
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(Math.floor(bitLen / Math.pow(2, i * 8)) & 0xff);
  let h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const rotr = (x, n) => ((x >>> n) | (x << (32 - n))) >>> 0;
  const w = new Array(64);
  for (let block = 0; block < bytes.length; block += 64) {
    for (let t = 0; t < 16; t++) {
      const j = block + t * 4;
      w[t] = ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) >>> 0;
    }
    for (let t = 16; t < 64; t++) {
      const s0 = (rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3)) >>> 0;
      const s1 = (rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10)) >>> 0;
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let t = 0; t < 64; t++) {
      const S1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const temp1 = (hh + S1 + ch + K[t] + w[t]) >>> 0;
      const S0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const temp2 = (S0 + maj) >>> 0;
      hh = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h = [(h[0] + a) >>> 0, (h[1] + b) >>> 0, (h[2] + c) >>> 0, (h[3] + d) >>> 0,
      (h[4] + e) >>> 0, (h[5] + f) >>> 0, (h[6] + g) >>> 0, (h[7] + hh) >>> 0];
  }
  return h.map((x) => x.toString(16).padStart(8, '0')).join('');
}
async function deviceSha256Hex(text) {
  try {
    if (typeof crypto !== 'undefined' && crypto && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (_) {}
  // Pure-JS fallback (input is ASCII by construction: hex/digits/dates).
  return deviceSha256HexSync(text);
}
function deviceNormalizeDobIso(rawDob) {
  const clean = String(rawDob || '').replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d))
    .replace(/\[.*?\]/g, '').trim();
  let m = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  m = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
  return '';
}
async function deviceWorkFingerprint(data) {
  try {
    if (!data || typeof data !== 'object') return '';
    const salt = deviceToken() + '|' + deviceInstallationId();
    const dump = (data.full_form_dump && typeof data.full_form_dump === 'object') ? data.full_form_dump : {};
    const dumpHead = (dump.head_data && typeof dump.head_data === 'object') ? dump.head_data : {};
    const draftId = [data.application_id, data.draft_id, data.applicationId, data.draftId,
      dump.application_id, dump.draft_id, dumpHead.application_id, dumpHead.draft_id]
      .map((v) => String(v === undefined || v === null ? '' : v).trim()).find((v) => v);
    if (draftId) return deviceSha256Hex(salt + '|draft|' + draftId);
    const head = (data.head && typeof data.head === 'object') ? data.head : {};
    const rawId = [head.nid, head.nid_or_brn, head.brn_id]
      .map((v) => String(v === undefined || v === null ? '' : v).trim()).find((v) => v) || '';
    const idDigits = rawId.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D+/g, '');
    const dobIso = deviceNormalizeDobIso(head.dob);
    if (!idDigits || !dobIso) return '';
    return deviceSha256Hex(salt + '|' + idDigits + '|' + dobIso);
  } catch (_) {
    return '';
  }
}
// Live device socket (v4.9.162): instant Admin control + presence.
// Connects after activation/token available; auth is the first
// message (device token, never the URL). Admin turn off/expire/
// regenerate/unbind/delete pushes device_status here and blocks
// Extract/Auto-Fill at once; turn on/extend unblocks. The 60s HTTP
// heartbeat stays as fallback — socket failure never blocks by
// itself and offline grace is unchanged. Dummy/localhost bypass
// never opens a socket.
let deviceSocket = null;
let deviceSocketToken = '';
let deviceSocketBackoffMs = 1000;
let deviceSocketReconnectTimer = null;
let deviceSocketStop = false;
function deviceSocketUrl() {
  const base = deviceBase();
  if (/^https:\/\//i.test(base)) return 'wss://' + base.slice(8) + '/api/device/socket';
  if (/^http:\/\/(localhost|127\.0\.0\.1)([:/]|$)/i.test(base)) return 'ws://' + base.slice(7) + '/api/device/socket';
  return '';
}
function deviceSocketScheduleReconnect() {
  if (deviceSocketStop || deviceSocketReconnectTimer !== null) return;
  if (typeof setTimeout !== 'function') return;
  const wait = deviceSocketBackoffMs;
  deviceSocketBackoffMs = Math.min(deviceSocketBackoffMs * 2, 30000);
  deviceSocketReconnectTimer = setTimeout(() => {
    deviceSocketReconnectTimer = null;
    deviceSocketConnect();
  }, wait);
}
function deviceSocketHandleMessage(socketToken, raw) {
  // A stale socket (token rotated by re-activation) must not block
  // the fresh activation.
  if (socketToken !== deviceToken()) return;
  let message;
  try { message = JSON.parse(String(raw)); } catch (_) { return; }
  if (!message || typeof message !== 'object') return;
  if (message.type === 'auth_ok') {
    deviceSocketBackoffMs = 1000;
    if (message.device && !devicePayloadBlockCode(message.device)) {
      deviceSaveVerified(message.device);
      hideDeviceActivation();
    }
    return;
  }
  if (message.type === 'auth_error') {
    const code = String(message.code || '');
    if (code === 'token_invalid' || code === 'device_replaced') {
      deviceSocketStop = true;
      deviceMarkBlocked(code);
    }
    // store_unavailable etc.: stay on heartbeat fallback.
    return;
  }
  if (message.type === 'device_status') {
    const code = String(message.code || '');
    if (message.ok === true && message.device
      && !devicePayloadBlockCode(message.device)) {
      deviceSaveVerified(message.device);
      hideDeviceActivation();
      void deviceFlushEventQueue();
      return;
    }
    if (code === 'device_off' || code === 'device_expired'
      || code === 'device_replaced' || code === 'token_invalid') {
      if (code === 'device_replaced' || code === 'token_invalid') {
        deviceSocketStop = true;
      }
      deviceMarkBlocked(code);
    }
  }
}
function deviceSocketConnect() {
  try {
    if (deviceIsLocalBypass()) return false;
    if (typeof WebSocket === 'undefined') return false;
    const token = deviceToken();
    if (!token) return false;
    if (deviceSocket && deviceSocketToken === token
      && (deviceSocket.readyState === 0 || deviceSocket.readyState === 1)) {
      return true;
    }
    if (deviceSocketToken !== token) deviceSocketStop = false;
    if (deviceSocketStop) return false;
    if (deviceSocket) {
      try { deviceSocket.close(); } catch (_) {}
      deviceSocket = null;
    }
    const url = deviceSocketUrl();
    if (!url) return false;
    const socket = new WebSocket(url);
    deviceSocket = socket;
    deviceSocketToken = token;
    socket.onopen = () => {
      try {
        socket.send(JSON.stringify({ type: 'auth', role: 'device', token }));
      } catch (_) {}
    };
    socket.onmessage = (event) => {
      deviceSocketHandleMessage(token, event && event.data);
    };
    socket.onclose = () => {
      if (deviceSocket === socket) deviceSocket = null;
      deviceSocketScheduleReconnect();
    };
    socket.onerror = () => {
      try { socket.close(); } catch (_) {}
    };
    return true;
  } catch (_) {
    deviceSocketScheduleReconnect();
    return false;
  }
}
function deviceSocketDisconnect() {
  deviceSocketStop = true;
  if (deviceSocketReconnectTimer !== null) {
    try { clearTimeout(deviceSocketReconnectTimer); } catch (_) {}
    deviceSocketReconnectTimer = null;
  }
  if (deviceSocket) {
    try { deviceSocket.close(); } catch (_) {}
    deviceSocket = null;
  }
  deviceSocketToken = '';
}
// --- end device activation (v4.9.136) ---

function getItemRefs(item) {
  if (!item) return [];
  if (Array.isArray(item.boundRefs)) return item.boundRefs;
  if (item.boundRef) return [item.boundRef];
  return [];
}

function addItemRef(item, ref) {
  if (!item || !ref) return;
  if (!Array.isArray(item.boundRefs)) item.boundRefs = [];
  const exists = item.boundRefs.some((r) => r.type === ref.type && r.index === ref.index);
  if (!exists) item.boundRefs.push(ref);
  item.boundRef = item.boundRefs[0] || null;
}

function saveCredentialsEverywhere(apiKey, model, presetsObj) {
  try {
    if (apiKey !== undefined) localStorage.setItem(STORAGE_KEY, apiKey);
    if (model !== undefined) localStorage.setItem(STORAGE_MODEL, model);
    if (presetsObj !== undefined) localStorage.setItem(STORAGE_AREA_PRESETS, JSON.stringify(presetsObj));
  } catch (err) {}
  postToParent({ action: 'FC_SAVE_API_KEY', apiKey, model, areaPresets: presetsObj });
}

function loadAreaPresetsFromLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_AREA_PRESETS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (parsed.village !== undefined) areaPresets.village = String(parsed.village);
        if (parsed.ward_no !== undefined) areaPresets.ward_no = String(parsed.ward_no);
        if (parsed.post_code !== undefined) areaPresets.post_code = String(parsed.post_code);
        if (parsed.area_type_id !== undefined) areaPresets.area_type_id = Number(parsed.area_type_id) || 1;
        if (parsed.is_ethnic !== undefined) areaPresets.is_ethnic = Number(parsed.is_ethnic) || 0;
      }
    }
  } catch (e) {}
  syncAreaPresetInputs();
}

function syncAreaPresetInputs() {
  if ($('presetVillageInput')) $('presetVillageInput').value = areaPresets.village || '';
  if ($('presetWardInput')) $('presetWardInput').value = areaPresets.ward_no || '';
  if ($('presetPostCodeInput')) $('presetPostCodeInput').value = areaPresets.post_code || '';
  if ($('presetAreaTypeSelect')) $('presetAreaTypeSelect').value = String(areaPresets.area_type_id ?? 1);
  if ($('presetEthnicSelect')) $('presetEthnicSelect').value = String(areaPresets.is_ethnic ?? 0);
}

function handleAreaPresetChange() {
  areaPresets.village = ($('presetVillageInput')?.value || '').trim();
  areaPresets.ward_no = toEnglishDigits($('presetWardInput')?.value || '').trim();
  areaPresets.post_code = toEnglishDigits($('presetPostCodeInput')?.value || '').replace(/\D+/g, '').trim();
  areaPresets.area_type_id = Number($('presetAreaTypeSelect')?.value || 1);
  areaPresets.is_ethnic = Number($('presetEthnicSelect')?.value || 0);

  if ($('presetWardInput') && $('presetWardInput').value !== areaPresets.ward_no) {
    $('presetWardInput').value = areaPresets.ward_no;
  }
  if ($('presetPostCodeInput') && $('presetPostCodeInput').value !== areaPresets.post_code) {
    $('presetPostCodeInput').value = areaPresets.post_code;
  }

  saveCredentialsEverywhere(undefined, undefined, areaPresets);

  if (state.lastExtracted) {
    recalculateHouseholdSummary(state.lastExtracted);
    $('rawJsonOutput').textContent = JSON.stringify(state.lastExtracted, null, 2);
    saveSessionState();
  }
}

function bindQuickCopyBtn(btnId, getValFn) {
  const btn = $(btnId);
  if (!btn) return;
  btn.addEventListener('click', async () => {
    await copyTextSafe(String(getValFn() ?? ''));
    const orig = btn.textContent;
    btn.textContent = 'Copied';
    btn.classList.add('is-copied');
    setTimeout(() => {
      btn.textContent = orig;
      btn.classList.remove('is-copied');
    }, 800);
  });
}

function applyModelToUI(modelName) {
  const sel = $('modelSelect');
  const customInp = $('customModelInput');
  if (!sel) return;
  const cleanModel = (modelName || 'gemini-2.5-flash').trim();
  const isPreset = Array.from(sel.options).some((o) => o.value !== 'custom' && o.value === cleanModel);

  if (isPreset) {
    sel.value = cleanModel;
    if (customInp) customInp.style.display = 'none';
  } else {
    sel.value = 'custom';
    if (customInp) {
      customInp.style.display = 'block';
      customInp.value = cleanModel;
    }
  }
}

function getActiveModel() {
  const sel = $('modelSelect');
  const customInp = $('customModelInput');
  const prov = $('apiProviderSelect') ? $('apiProviderSelect').value : (localStorage.getItem(STORAGE_PROVIDER) || 'google');
  // (v4.9.177) A custom model is used EXACTLY as typed — never
  // silently swapped for a preset/default. Empty stays empty and
  // extraction errors clearly instead of using another model.
  let chosen = (sel && sel.value === 'custom')
    ? (customInp ? customInp.value.trim() : '')
    : ((sel ? sel.value.trim() : '') || 'gemini-2.5-flash');

  return chosen;
}

function initApp() {
  // Form Photos starts hidden; only member+household timing opens it.
  if ($('pulledCard')) $('pulledCard').style.display = 'none';
  let savedKey = '';
  let savedModel = 'gemini-2.5-flash';
  try {
    savedKey = localStorage.getItem(STORAGE_KEY) || '';
    savedModel = localStorage.getItem(STORAGE_MODEL) || 'gemini-2.5-flash';

    if ($('apiProviderSelect')) $('apiProviderSelect').value = localStorage.getItem(STORAGE_PROVIDER) || 'google';
    if ($('customBaseUrl')) $('customBaseUrl').value = localStorage.getItem(STORAGE_CUSTOM_URL) || '';
    if ($('checkProxyInput')) $('checkProxyInput').value = localStorage.getItem('fc_pro_check_proxy') || '';
    if ($('customBearerToken')) $('customBearerToken').value = localStorage.getItem(STORAGE_CUSTOM_BEARER) || '';
    if ($('customThinkingMode')) $('customThinkingMode').value = localStorage.getItem(STORAGE_CUSTOM_THINKING) || 'off';
  } catch (err) {}

  $('apiKeyInput').value = savedKey;
  applyModelToUI(savedModel);

  async function fetchCustomApiModels() {
    const prov = $('apiProviderSelect').value;
    if (prov !== 'custom' && prov !== 'custom_fast') return;
    const baseUrl = $('customBaseUrl').value.trim().replace(/\/$/, '');
    const bearer = $('customBearerToken').value.trim();
    if (!baseUrl) return;
    const endpointCheck = validateEndpointUrl(baseUrl);
    if (!endpointCheck.ok) { setStatus(endpointCheck.error, 'err'); return; }

    const btn = $('refreshModelsBtn');
    if (btn) btn.textContent = '...';

    try {
      const res = await fetch(`${baseUrl}/api/models`, {
        headers: Object.assign(bearer ? { 'Authorization': `Bearer ${bearer}` } : {},
          (typeof deviceAuthHeaders === 'function' ? deviceAuthHeaders() : {}))
      });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      const sel = $('modelSelect');

      Array.from(sel.options).forEach(o => {
        if (!['gemini-3.5-flash', 'gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-3.8-flash', 'custom'].includes(o.value)) o.remove();
      });

      const modelList = Array.isArray(data.models) ? data.models : (Array.isArray(data.data) ? data.data : []);
      modelList.forEach(m => {
        if (!Array.from(sel.options).some(o => o.value === m.id)) {
          const opt = document.createElement('option');
          opt.value = m.id;
          opt.textContent = m.displayName ? `${m.displayName} — ${m.description || m.id}` : m.id;
          sel.insertBefore(opt, sel.lastElementChild);
        }
      });

      // (v4.9.177) Never silently swap the chosen model: a saved
      // model not in the fetched list stays selected as Custom
      // with its exact name; no server default is substituted.
      const sModel = localStorage.getItem(STORAGE_MODEL);
      if (sModel) applyModelToUI(sModel);
      if (btn) { btn.textContent = '✓'; setTimeout(() => btn.textContent = 'Refresh', 1200); }
    } catch (e) {
      if (btn) { btn.textContent = 'Error'; setTimeout(() => btn.textContent = 'Refresh', 1500); }
    }
  }

  const toggleProviderUI = () => {
    const prov = $('apiProviderSelect').value;
    const isCustomAny = prov === 'custom' || prov === 'custom_fast';

    $('googleSettingsGroup').style.display = isCustomAny ? 'none' : 'block';
    $('customSettingsGroup').style.display = isCustomAny ? 'block' : 'none';
    $('refreshModelsBtn').style.display = isCustomAny ? 'block' : 'none';

    const thinkingSelect = $('customThinkingMode');
    if (thinkingSelect) {
      thinkingSelect.style.display = isCustomAny ? 'block' : 'none';
      if (thinkingSelect.previousElementSibling) {
        thinkingSelect.previousElementSibling.style.display = isCustomAny ? 'block' : 'none';
      }
    }

    if (isCustomAny) fetchCustomApiModels();
  };

  if ($('apiProviderSelect')) {
    toggleProviderUI();
    $('apiProviderSelect').addEventListener('change', (e) => {
      localStorage.setItem(STORAGE_PROVIDER, e.target.value);
      toggleProviderUI();
    });
  }

  let fetchModelsTimer = null;
  const fetchCustomApiModelsDebounced = () => {
    if (fetchModelsTimer) clearTimeout(fetchModelsTimer);
    fetchModelsTimer = setTimeout(() => { fetchModelsTimer = null; fetchCustomApiModels(); }, 900);
  };
  if ($('customBaseUrl')) $('customBaseUrl').addEventListener('input', e => {
    localStorage.setItem(STORAGE_CUSTOM_URL, e.target.value.trim());
    fetchCustomApiModelsDebounced();
  });
  // (v4.9.112) NID/BRN check proxy address: typing a new address
  // re-points every check URL at once. NID availability has no memo
  // or probe (v4.9.130); the BRN health memo is cleared so its next
  // probe hits the new host instead of the old answer.
  if ($('checkProxyInput')) $('checkProxyInput').addEventListener('input', e => {
    checkProxyBase = (e.target.value || '').trim();
    if (checkProxyBase && !validateEndpointUrl(checkProxyBase).ok) {
      setStatus(validateEndpointUrl(checkProxyBase).error, 'err');
    }
    try { localStorage.setItem('fc_pro_check_proxy', checkProxyBase); } catch (_) {}
    brnCheckAvailablePromise = null;
    if (typeof paintUniversalCheckBtn === 'function') paintUniversalCheckBtn();
  });
  if ($('customBearerToken')) $('customBearerToken').addEventListener('input', e => {
    localStorage.setItem(STORAGE_CUSTOM_BEARER, e.target.value.trim());
    fetchCustomApiModelsDebounced();
  });
  if ($('customThinkingMode')) $('customThinkingMode').addEventListener('change', e => localStorage.setItem(STORAGE_CUSTOM_THINKING, e.target.value));

  if ($('refreshModelsBtn')) {
    $('refreshModelsBtn').addEventListener('click', fetchCustomApiModels);
  }

  if (!savedKey && $('apiProviderSelect').value === 'google') $('settingsDrawer').classList.add('open');

  loadAreaPresetsFromLocal();

  $('apiKeyInput').addEventListener('input', (e) => saveCredentialsEverywhere(e.target.value.trim(), undefined, undefined));
  $('modelSelect').addEventListener('change', (e) => {
    const val = e.target.value;
    const customInp = $('customModelInput');
    if (val === 'custom') {
      if (customInp) {
        customInp.style.display = 'block';
        customInp.focus();
        const customVal = customInp.value.trim();
        if (customVal) saveCredentialsEverywhere(undefined, customVal, undefined);
      }
    } else {
      if (customInp) customInp.style.display = 'none';
      saveCredentialsEverywhere(undefined, val, undefined);
    }
  });

  if ($('customModelInput')) {
    $('customModelInput').addEventListener('input', (e) => {
      const customVal = e.target.value.trim();
      if (customVal) saveCredentialsEverywhere(undefined, customVal, undefined);
    });
  }

  ['presetVillageInput', 'presetWardInput', 'presetPostCodeInput'].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener('input', handleAreaPresetChange);
  });
  ['presetAreaTypeSelect', 'presetEthnicSelect'].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener('change', handleAreaPresetChange);
  });

  bindQuickCopyBtn('copyPresetVillageBtn', () => areaPresets.village);
  bindQuickCopyBtn('copyPresetWardBtn', () => areaPresets.ward_no);
  bindQuickCopyBtn('copyPresetPostCodeBtn', () => areaPresets.post_code);
  bindQuickCopyBtn('copyPresetAreaBtn', () => AREA_TYPE_OPTIONS.find(a => a.value === areaPresets.area_type_id)?.label || 'পল্লী / ইউনিয়ন');
  bindQuickCopyBtn('copyPresetEthnicBtn', () => areaPresets.is_ethnic === 1 ? 'হ্যাঁ' : 'না');

  const navIcons = document.querySelector('.nav-icons') || document.querySelector('.nav-right');
  if (navIcons && !$('closeSheetBtn')) {
    const closeBtn = document.createElement('button');
    closeBtn.id = 'closeSheetBtn';
    closeBtn.type = 'button';
    closeBtn.className = 'icon-btn';
    closeBtn.title = 'Close panel';
    closeBtn.setAttribute('aria-label', 'Close panel');
    closeBtn.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
    closeBtn.addEventListener('click', () => { stopPanelCamera(); postToParent({ action: 'FC_CLOSE_SHEET' }); });
    navIcons.append(closeBtn);
  }

  $('settingsToggleBtn').addEventListener('click', () => {
    const drawer = $('settingsDrawer');
    drawer.classList.toggle('open');
    $('settingsToggleBtn').setAttribute('aria-expanded', drawer.classList.contains('open') ? 'true' : 'false');
  });
  // (v4.9.177) Escape closes the top open dialog/drawer.
  document.addEventListener('keydown', (e) => {
    if (!(e.key === 'Escape')) return;
    const viewer = $('fcViewerModal');
    if (viewer && viewer.style.display && viewer.style.display !== 'none') {
      viewer.style.display = 'none';
      if (typeof setPanelWide === 'function') setPanelWide(false);
      return;
    }
    const camera = $('cameraModal');
    if (camera && camera.classList.contains('open')) { cancelPanelCamera(); return; }
    const crop = $('cropModal');
    if (crop && crop.classList.contains('open')) { crop.classList.remove('open'); return; }
    const drawer = $('settingsDrawer');
    if (drawer && drawer.classList.contains('open')) drawer.classList.remove('open');
  });
  $('toggleKeyBtn').addEventListener('click', () => {
    const inp = $('apiKeyInput');
    inp.type = inp.type === 'password' ? 'text' : 'password';
    $('toggleKeyBtn').textContent = inp.type === 'password' ? 'Show' : 'Hide';
  });

  $('uploadHeadBtn').addEventListener('click', () => $('headUpload').click());
  $('uploadOtherBtn').addEventListener('click', () => $('otherUpload').click());
  $('headUpload').addEventListener('change', (e) => handleUpload(e, 'head'));
  $('otherUpload').addEventListener('change', (e) => handleUpload(e, 'other'));
  const pulledResetBtn = $('pulledResetBtn');
  if (pulledResetBtn) pulledResetBtn.addEventListener('click', resetPulledImages);
  // (v4.9.83) Tap the Form Photos header to expand/collapse the empty
  // card — but a tap on the Reset button must not toggle it.
  const pulledHead = document.querySelector('#pulledCard .card-head');
  if (pulledHead) pulledHead.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('button')) return;
    togglePulledCard();
  });
  const pulledChevron = $('pulledChevron');
  if (pulledChevron) pulledChevron.addEventListener('click', togglePulledCard);

  $('captureHeadBtn').addEventListener('click', () => openCamera('head'));
  $('captureOtherBtn').addEventListener('click', () => openCamera('other'));
  bindPanelCameraIntent($('captureHeadBtn'));
  bindPanelCameraIntent($('captureOtherBtn'));
  // (v4.9.90) Form-photo slot upload: one file per slot — the crop
  // editor OPENS so the user crops the picture himself; the panel
  // never crops on its own (v4.9.88's silent centre-crop is
  // reverted). The camera still opens the crop editor, and a
  // manual re-crop stays available from the saved photo.
  const photoSlotInput = $('photoSlotUpload');
  if (photoSlotInput) {
    photoSlotInput.addEventListener('change', (e) => {
      const slot = photoSlotUploadTarget;
      photoSlotUploadTarget = null;
      const file = e.target.files && e.target.files[0];
      if (!file || !slot) { if (e.target) e.target.value = ''; return; }
      if (!file.type.startsWith('image/')) {
        setStatus('That is not a photo.', 'err');
        if (e.target) e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = (evt) => {
        const b64 = String(evt.target.result || '').split(',')[1] || '';
        if (!b64) { setStatus('Could not read this photo.', 'err'); return; }
        openCropForPhotoSlot(slot, b64, file.name, 'upload');
      };
      reader.onerror = () => setStatus('Could not read this photo.', 'err');
      reader.readAsDataURL(file);
      if (e.target) e.target.value = '';
    });
  }

  $('capturePhotoBtn').addEventListener('click', capturePanelPhoto);
  $('cancelCameraBtn').addEventListener('click', cancelPanelCamera);
  $('closeCameraBtn').addEventListener('click', cancelPanelCamera);
  $('switchCameraBtn').addEventListener('click', switchPanelCamera);
  const perspCamBtn = $('perspectiveToggleCamBtn');
  if (perspCamBtn) perspCamBtn.addEventListener('click', togglePerspective);
  setupBurstToggle();
  const frameBtn = $('frameRotateBtn');
  if (frameBtn) frameBtn.addEventListener('click', toggleFrameOrientation);
  const zoomRange = $('cameraZoomRange');
  if (zoomRange) zoomRange.addEventListener('input', (e) => { const v = parseFloat(e.target.value); if (!Number.isNaN(v)) applyCameraZoom(v); });
  const zoomOutBtn = $('zoomOutBtn');
  if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => applyCameraZoom(panelCameraZoom.value - Math.max(panelCameraZoom.step, 0.1)));
  const zoomInBtn = $('zoomInBtn');
  if (zoomInBtn) zoomInBtn.addEventListener('click', () => applyCameraZoom(panelCameraZoom.value + Math.max(panelCameraZoom.step, 0.1)));
  // Device rotation: the frame/guide/outline are drawn from live sizes,
  // but a stored green-lock quad belongs to the old orientation — drop it
  // and re-draw immediately instead of waiting for the next 400ms tick.
  let cameraResizeRaf = 0;
  let cameraStageW = 0;
  let cameraStageH = 0;
  const resyncCameraView = (force) => {
    // (v4.9.239) Skip resize frame work while opening: the widen
    // resize must not redraw/detect before the first frame; the
    // deferred setup draws at the final size.
    if (panelCameraOpening) return;
    if (cameraResizeRaf) return; // coalesce resize bursts to one frame
    const raf = window.requestAnimationFrame || ((fn) => setTimeout(fn, 16));
    cameraResizeRaf = raf(() => {
      cameraResizeRaf = 0;
      const modal = $('cameraModal');
      if (!modal || !modal.classList.contains('open')) return;
      const overlay = $('cameraOverlay');
      const stage = overlay && overlay.parentElement;
      const w = stage ? stage.clientWidth : 0;
      const h = stage ? stage.clientHeight : 0;
      if (!force && w === cameraStageW && h === cameraStageH) return;
      cameraStageW = w; cameraStageH = h;
      panelCameraQuad = null;
      runCameraEdgeDetect();
    });
  };
  window.addEventListener('orientationchange', () => resyncCameraView(true));
  window.addEventListener('resize', () => resyncCameraView(false));
  updateFrameButton();

  $('extractBtn').addEventListener('click', runExtraction);
  $('stopExtractBtn').addEventListener('click', () => {
    if (extractionController) extractionController.abort();
  });
  $('autofillBtn').addEventListener('click', () => triggerFormAutofill(false));
  { const rb = $('requestBtn'); if (rb) rb.addEventListener('click', () => { if (requestModeEnabled) { startRequestProgressPopup(); triggerFormAutofill(true); } }); }

  $('copyJsonBtn').addEventListener('click', async () => {
    if (!state.lastExtracted) return;
    await copyTextSafe($('rawJsonOutput').textContent);
    const copyJsonBtn = $('copyJsonBtn');
    const copyJsonLabel = copyJsonBtn.querySelector('.copy-json-label');
    if (copyJsonLabel) copyJsonLabel.textContent = 'Copied';
    copyJsonBtn.classList.add('is-copied');
    setTimeout(() => {
      if (copyJsonLabel) copyJsonLabel.textContent = 'Copy JSON';
      copyJsonBtn.classList.remove('is-copied');
    }, 900);
    setStatus('Raw JSON copied to clipboard.', 'ok');
  });

  $('exportJsonBtn').addEventListener('click', exportExtractedJson);
  $('importJsonBtn').addEventListener('click', () => $('importJsonInput').click());
  $('importJsonInput').addEventListener('change', importExtractedJson);

  $('clearAllBtn').addEventListener('click', clearAll);

  $('pullFromWebBtn').addEventListener('click', async () => {
    if (!(await ensureInjectorVersionOk())) {
      setStatus('Injector (' + injectorVersionKnown + ') is updating — Pull blocked for a moment. Tap the bookmarklet again if it stays.', 'err');
      return;
    }
    postToParent({ action: 'FC_PULL_DRAFT' });
    setStatus('Pulling all tabs & fields from web form...', 'loading');
  });

  // Optional helper: AI | Helper switch stays hidden unless helper.js
  // reports in (missing helper = panel unchanged).
  const helperSwitch = $('helperSwitch');
  const aiTabBtn = $('aiTabBtn');
  const helperOpenBtn = $('helperOpenBtn');
  const helperCheckCurrentBtn = $('helperCheckCurrentBtn');
  // Switch is visible instantly (pending); Helper activates on page
  // info. A pending click queues the open instead of doing nothing.
  let helperReady = !!(helperSwitch && helperSwitch.classList.contains('helper-ready'));
  let helperOpenQueued = false;
  let helperCheckQueued = false;
  let helperCheckPendingId = '';
  let helperCheckTimer = 0;
  let helperMissingTimer = 0;
  function setHelperSwitch(mode) {
    const helperActive = mode === 'helper';
    if (helperSwitch) helperSwitch.dataset.mode = helperActive ? 'helper' : 'ai';
    if (aiTabBtn) {
      aiTabBtn.classList.toggle('active', !helperActive);
      aiTabBtn.setAttribute('aria-selected', helperActive ? 'false' : 'true');
    }
    if (helperOpenBtn) {
      helperOpenBtn.classList.toggle('active', helperActive);
      helperOpenBtn.setAttribute('aria-selected', helperActive ? 'true' : 'false');
    }
    scheduleHelperSwitchDroplet();
  }
  // Exposed for FC_HELPER_SWITCH_STATE (drawer return / panel reopen):
  // without this the message handler could not reach the init-local
  // function and Helper stayed blue after clicking AI.
  window.setHelperSwitch = setHelperSwitch;
  window.__fcHelperReady = () => {
    helperReady = true;
    if (helperMissingTimer) { clearTimeout(helperMissingTimer); helperMissingTimer = 0; }
    if (helperSwitch) {
      helperSwitch.classList.add('helper-ready');
      helperSwitch.classList.remove('helper-pending', 'helper-missing');
    }
    if (helperCheckCurrentBtn) helperCheckCurrentBtn.classList.remove('helper-missing');
    scheduleHelperSwitchDroplet();
    if (helperCheckQueued) {
      helperCheckQueued = false;
      if (helperCheckCurrentBtn) helperCheckCurrentBtn.click();
    }
    if (helperOpenQueued) {
      helperOpenQueued = false;
      if (helperOpenBtn) helperOpenBtn.click();
    }
  };
  function armHelperMissingTimer() {
    if (helperMissingTimer) clearTimeout(helperMissingTimer);
    helperMissingTimer = setTimeout(() => {
      helperMissingTimer = 0;
      if (helperReady) return;
      const wasQueued = helperOpenQueued || helperCheckQueued;
      helperOpenQueued = false;
      helperCheckQueued = false;
      if (helperSwitch) helperSwitch.classList.add('helper-missing');
      if (helperCheckCurrentBtn) helperCheckCurrentBtn.classList.add('helper-missing');
      if (wasQueued) setStatus('Helper did not load — rerun the bookmarklet, then tap Helper again.', 'err');
    }, 6000);
  }
  if (helperReady) window.__fcHelperReady();
  else armHelperMissingTimer();
  bindLiquidGlassPointer();
  setHelperSwitch(helperSwitch && helperSwitch.dataset.mode === 'helper' ? 'helper' : 'ai');
  if (aiTabBtn) aiTabBtn.addEventListener('click', () => { helperOpenQueued = false; setHelperSwitch('ai'); postToParent({ action: 'FC_PANEL_MODE', mode: 'ai' }); });
  if (helperOpenBtn) helperOpenBtn.addEventListener('click', () => {
    if (!helperReady) {
      helperOpenQueued = true;
      armHelperMissingTimer();
      setStatus('Helper loading…', 'loading');
      return;
    }
    const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    setHelperSwitch('helper');
    if (!postToParent({ action: 'FC_HELPER_OPEN', theme })) {
      setHelperSwitch('ai');
      setStatus('Helper not available on this page.', 'err');
    }
  });

  // Current AI-panel family check (v4.9.195): send a photo-free
  // snapshot to Helper's audit engine; result returns here, so the
  // working family is neither left nor overwritten.
  function helperCurrentSnapshot() {
    if (!state.lastExtracted) return null;
    let payload;
    try {
      payload = JSON.parse(JSON.stringify(state.lastExtracted, (key, value) => (
        key === 'base64' || key === 'dataUrl' || key === 'source_images' || key === 'images' ? undefined : value
      )));
    } catch (_) { return null; }
    payload.form_defaults = payload.form_defaults || {};
    if (!payload.form_defaults.village && areaPresets.village) payload.form_defaults.village = areaPresets.village;
    if (!payload.form_defaults.ward_no && areaPresets.ward_no) payload.form_defaults.ward_no = areaPresets.ward_no;
    if (!payload.form_defaults.post_code && areaPresets.post_code) payload.form_defaults.post_code = areaPresets.post_code;
    const slots = {};
    (state.pulledImages || []).forEach((im) => { if (im && im.slot) slots[im.slot] = true; });
    return {
      payload,
      photoPresence: {
        applicant: !!slots.image,
        signature: !!slots.signature,
        house: !!slots.house_image,
        nidUploads: (state.head || []).length + (state.other || []).length,
      },
    };
  }
  function renderHelperCheckResult(detail) {
    const box = $('helperCheckResult');
    if (!box) return;
    box.textContent = '';
    const audit = detail && detail.audit;
    if (!detail || !detail.success || !audit) {
      box.hidden = false;
      const head = document.createElement('div');
      head.className = 'helper-check-result-head';
      const title = document.createElement('strong');
      title.textContent = 'Current check failed';
      const close = document.createElement('button');
      close.type = 'button'; close.className = 'helper-check-close'; close.textContent = '×';
      close.setAttribute('aria-label', 'Close check result');
      close.addEventListener('click', () => { box.hidden = true; });
      head.append(title, close);
      const msg = document.createElement('div');
      msg.textContent = (detail && detail.message) || 'Helper check unavailable.';
      box.append(head, msg);
      return;
    }
    const head = document.createElement('div');
    head.className = 'helper-check-result-head';
    const title = document.createElement('strong');
    title.textContent = 'Current family check';
    const score = document.createElement('span');
    score.className = 'helper-check-score' + (audit.score >= 85 ? '' : audit.score >= 60 ? ' warn' : ' bad');
    score.textContent = 'Score ' + audit.score;
    const close = document.createElement('button');
    close.type = 'button'; close.className = 'helper-check-close'; close.textContent = '×';
    close.setAttribute('aria-label', 'Close check result');
    close.addEventListener('click', () => { box.hidden = true; });
    head.append(title, score, close);
    const meta = document.createElement('div');
    meta.className = 'helper-check-meta';
    const photos = audit.photos || {};
    [
      [(audit.summary && audit.summary.headName) || 'Head name missing', 'chip-head'],
      ['Members ' + ((audit.summary && audit.summary.memberCount) || 0), 'chip-members'],
      ['High ' + ((audit.counts && audit.counts.high) || 0), 'chip-high'],
      ['Medium ' + ((audit.counts && audit.counts.medium) || 0), 'chip-medium'],
      ['Low ' + ((audit.counts && audit.counts.low) || 0), 'chip-low'],
      ['Applicant photo ' + (photos.applicant ? '✓' : 'missing'), photos.applicant ? 'chip-photo-ok' : 'chip-photo-missing'],
      ['Signature ' + (photos.signature ? '✓' : 'missing'), photos.signature ? 'chip-photo-ok' : 'chip-photo-missing'],
      ['House photo ' + (photos.house ? '✓' : 'missing'), photos.house ? 'chip-photo-ok' : 'chip-photo-missing'],
      ['NID uploads ' + (photos.nidUploads || 0), 'chip-uploads'],
    ].forEach(([text, cls]) => {
      const chip = document.createElement('span');
      chip.className = cls;
      chip.textContent = text;
      meta.appendChild(chip);
    });
    box.append(head, meta);
    if (Array.isArray(audit.findings) && audit.findings.length) {
      const list = document.createElement('ul');
      list.className = 'helper-check-findings';
      const severityLabels = { high: 'High', medium: 'Medium', low: 'Low' };
      audit.findings.forEach((f) => {
        const li = document.createElement('li');
        const sevKey = ['high', 'medium', 'low'].includes(f.severity) ? f.severity : 'low';
        li.className = 'finding-' + sevKey;
        const sev = document.createElement('b');
        sev.className = 'helper-check-severity severity-' + sevKey;
        sev.textContent = severityLabels[sevKey];
        li.append(sev, document.createTextNode(' ' + String(f.message || '')));
        list.appendChild(li);
      });
      box.appendChild(list);
    } else {
      const ok = document.createElement('div');
      ok.textContent = 'No findings.';
      ok.style.marginTop = '8px';
      box.appendChild(ok);
    }
    box.hidden = false;
    try { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) {}
  }
  window.__fcRenderHelperCheckResult = renderHelperCheckResult;
  window.__fcClearHelperCheckResult = () => {
    helperCheckQueued = false;
    helperCheckPendingId = '';
    if (helperCheckTimer) { clearTimeout(helperCheckTimer); helperCheckTimer = 0; }
    if (helperCheckCurrentBtn) {
      helperCheckCurrentBtn.disabled = false;
      helperCheckCurrentBtn.textContent = '✓ Check';
    }
    const box = $('helperCheckResult');
    if (box) { box.textContent = ''; box.hidden = true; }
    postToParent({ action: 'FC_HELPER_CLEAR_CURRENT_CHECK' });
  };
  if (helperCheckCurrentBtn) helperCheckCurrentBtn.addEventListener('click', () => {
    if (!helperReady) {
      helperCheckQueued = true;
      armHelperMissingTimer();
      setStatus('Helper loading…', 'loading');
      return;
    }
    const snapshot = helperCurrentSnapshot();
    if (!snapshot) {
      setStatus('Nothing to check yet — Extract, Pull Draft, Import or New Form first.', 'err');
      return;
    }
    const requestId = 'current-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    helperCheckPendingId = requestId;
    helperCheckCurrentBtn.disabled = true;
    helperCheckCurrentBtn.textContent = 'Checking…';
    setStatus('Checking current family…', 'loading');
    if (helperCheckTimer) clearTimeout(helperCheckTimer);
    helperCheckTimer = setTimeout(() => {
      if (helperCheckPendingId !== requestId) return;
      helperCheckPendingId = '';
      helperCheckCurrentBtn.disabled = false;
      helperCheckCurrentBtn.textContent = '✓ Check';
      renderHelperCheckResult({ success: false, message: 'Helper did not answer. Current family unchanged.' });
      setStatus('Current check unavailable — family unchanged.', 'err');
    }, 10000);
    if (!postToParent({ action: 'FC_HELPER_CHECK_CURRENT', detail: { requestId, ...snapshot } })) {
      clearTimeout(helperCheckTimer);
      helperCheckPendingId = '';
      helperCheckCurrentBtn.disabled = false;
      helperCheckCurrentBtn.textContent = '✓ Check';
      setStatus('Helper check not available on this page.', 'err');
    }
  });
  window.__fcFinishHelperCheck = (detail) => {
    if (detail && detail.requestId && detail.requestId !== helperCheckPendingId) return;
    helperCheckPendingId = '';
    if (helperCheckTimer) { clearTimeout(helperCheckTimer); helperCheckTimer = 0; }
    if (helperCheckCurrentBtn) {
      helperCheckCurrentBtn.disabled = false;
      helperCheckCurrentBtn.textContent = '✓ Check';
    }
    renderHelperCheckResult(detail || {});
    if (detail && detail.success && detail.audit) setStatus('Current family check score ' + detail.audit.score + ' — family unchanged.', 'ok');
    else setStatus((detail && detail.message) || 'Current check failed — family unchanged.', 'err');
  };

  // New Form (v4.9.48): a blank form to type every name by hand —
  // replaces the Pull All button (the user asked for New Form, not a
  // second pull). Purely panel-side: no message to the injector.
  $('newFormBtn').addEventListener('click', newBlankForm);

  // Banglish toggle (v4.9.48): on = typing a Bangla name fills the
  // English name (the v4.9.40 behaviour); off = the English fields
  // stay blank for hand-typing. Remembered across sessions.
  const banglishBtn = $('banglishToggleBtn');
  const paintBanglishBtn = () => { if (banglishBtn) { banglishBtn.textContent = banglishEnabled ? 'Banglish: On' : 'Banglish: Off'; banglishBtn.setAttribute('aria-pressed', banglishEnabled ? 'true' : 'false'); } };
  paintBanglishBtn();
  if (banglishBtn) banglishBtn.addEventListener('click', () => {
    banglishEnabled = !banglishEnabled;
    try { localStorage.setItem('fc_pro_banglish', banglishEnabled ? '1' : '0'); } catch (_) {}
    paintBanglishBtn();
    setStatus(banglishEnabled ? 'Banglish on — typing Bangla fills the English name.' : 'Banglish off — English names stay blank for hand-typing.', 'ok');
  });

  // NID/BRN check toggle (v4.9.99, v4.9.100): off by default. Turning
  // it on shows the Check NID / Check BRN button beside প্রধান করুন
  // and runs the auto-check on the data already on screen; turning it
  // off hides the button and stops the auto-check. Remembered across
  // sessions.
  const nidCheckToggleBtn = $('nidCheckToggleBtn');
  const paintNidCheckBtn = () => { if (nidCheckToggleBtn) { nidCheckToggleBtn.textContent = nidCheckEnabled ? 'NID/BRN যাচাই: On' : 'NID/BRN যাচাই: Off'; nidCheckToggleBtn.setAttribute('aria-pressed', nidCheckEnabled ? 'true' : 'false'); } };
  paintNidCheckBtn();
  if (typeof wireRequestResultCard === 'function') wireRequestResultCard();
  paintRequestMode();
  document.querySelectorAll('[data-fill-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      fillMode = btn.dataset.fillMode;
      try { localStorage.setItem('fc_pro_fill_mode', fillMode); } catch (_) {}
      paintRequestMode();
      setStatus(fillMode === 'tabview'
        ? 'Tab View — direct request draft; website tabs open visually.'
        : fillMode === 'submit'
          ? 'Submit — pure request final submit; stay on current page.'
          : 'Draft — pure request draft; stay on current page, not submitted.', 'ok');
    });
  });
  if (nidCheckToggleBtn) nidCheckToggleBtn.addEventListener('click', () => {
    nidCheckEnabled = !nidCheckEnabled;
    try { localStorage.setItem('fc_pro_nid_check', nidCheckEnabled ? '1' : '0'); } catch (_) {}
    brnCheckAvailablePromise = null;
    paintNidCheckBtn();
    if (typeof paintUniversalCheckBtn === 'function') paintUniversalCheckBtn();
    if (state.lastExtracted) renderExtractedCards(state.lastExtracted);
    setStatus(nidCheckEnabled ? 'NID/BRN check on — extracted NIDs and BRNs are checked automatically; Check NID / Check BRN sits beside প্রধান করুন.' : 'NID/BRN check off — nothing is checked.', 'ok');
    if (nidCheckEnabled && state.lastExtracted) {
      // Toggle-on reruns the batches (v4.9.177): bump the landing so
      // the once-per-landing guards pass; decided verdicts still skip.
      state._nidAutoCheckLanding = (state._nidAutoCheckLanding || 0) + 1;
      runNidBatchCheck(state.lastExtracted); runBrnBatchCheck(state.lastExtracted); runMobileBatchCheck(state.lastExtracted); runBenefitBatchCheck(state.lastExtracted);
    }
  });

  // Universal Check (v4.9.121): one button that checks ALL
  // members' NIDs and BRNs at once. Visible when the check setting
  // is on and either check is available: NID needs no health probe
  // (v4.9.130 e-Passport transport), while BRN still uses its health
  // probe; each batch no-ops on its own when unavailable. Hidden
  // otherwise. The click bumps the landing (same
  // as an extraction landing) so the batches' once-per-landing
  // guard passes, runs both batches, and stays disabled until
  // both settle. Progress/summary comes from the shared
  // identity-check tracker — no second status line. (v4.9.131)
  // Head NID is included; head BRN is not (batches enforce it).
  const universalCheckBtn = $('universalCheckBtn');
  const paintUniversalCheckBtn = async () => {
    if (!universalCheckBtn) return;
    universalCheckBtn.style.display = 'none';
    if (typeof nidCheckEnabled === 'undefined' || !nidCheckEnabled) return;
    let ok = false;
    try {
      const results = await Promise.all([
        (typeof nidCheckAvailable === 'function' ? nidCheckAvailable() : Promise.resolve(false)),
        (typeof brnCheckAvailable === 'function' ? brnCheckAvailable() : Promise.resolve(false)),
      ]);
      ok = !!(results[0] || results[1]);
    } catch (_) { ok = false; }
    if (ok) universalCheckBtn.style.display = '';
  };
  paintUniversalCheckBtn();
  if (universalCheckBtn) universalCheckBtn.addEventListener('click', async () => {
    const hasHeadNid = !!(state.lastExtracted && state.lastExtracted.head && String(state.lastExtracted.head.doc_type || '').toUpperCase().trim() !== 'BRN');
    if (!state.lastExtracted || (!hasHeadNid && (!Array.isArray(state.lastExtracted.family_members) || !state.lastExtracted.family_members.length))) {
      setStatus('Nothing to check yet', 'ok');
      return;
    }
    state._nidAutoCheckLanding = (state._nidAutoCheckLanding || 0) + 1;
    universalCheckBtn.disabled = true;
    try {
      await Promise.all([runNidBatchCheck(state.lastExtracted), runBrnBatchCheck(state.lastExtracted), runMobileBatchCheck(state.lastExtracted), runBenefitBatchCheck(state.lastExtracted)]);
    } finally {
      universalCheckBtn.disabled = false;
    }
  });

  ['headDropZone', 'otherDropZone'].forEach(id => {
    const zone = $(id);
    if (!zone) return;
    const category = id === 'headDropZone' ? 'head' : 'other';
    zone.addEventListener('dragenter', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
    zone.addEventListener('dragleave', (e) => {
      e.preventDefault();
      if (!e.relatedTarget || !zone.contains(e.relatedTarget)) zone.classList.remove('drag-over');
    });
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      handleUpload(null, category, e.dataTransfer.files);
    });
  });

  ['dragend', 'drop'].forEach((type) => window.addEventListener(type, () => {
    document.querySelectorAll('.upload-Zone.drag-over').forEach((zone) => zone.classList.remove('drag-over'));
  }));
  setupNativeCropper();
  setupImageViewerModal();
  setupUpdateChecker();

  window.addEventListener('message', handleIncomingMessages);

  // (v4.9.136) Device activation check on open (modal when no
  // token, status check when one is stored; localhost bypass).
  if (typeof deviceInitOnOpen === 'function') void deviceInitOnOpen();
  postToParent({ action: 'FC_CHECK_STATUS' });
  postToParent({ action: 'FC_GET_API_KEY' });
  // (v4.9.255) bfcache-restored panel: init does not re-run, so a
  // stale injector banner would stay. Re-ask on pageshow.
  window.addEventListener('pageshow', () => {
    postToParent({ action: 'FC_CHECK_STATUS' });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  // Defer past the rest of this script: initApp touches lets
  // declared further down (camera/burst state), which are still
  // in TDZ if init runs synchronously mid-evaluation.
  setTimeout(initApp, 0);
}

let sessionRestored = false;
let helperPageLabel = '';

function handleIncomingMessages(e) {
  if (e.source !== window.parent || !e.data) return;
  // (v4.9.177) Origin check both directions: only the bhata parent
  // (or localhost/file dummy) may drive the panel.
  if (!isAllowedParentOrigin(e.origin)) return;
  learnedParentOrigin = String(e.origin || '');
  if (e.data.action === 'FC_BENEFIT_RESPONSE') { if (typeof handleBenefitBridgeResponse === 'function') handleBenefitBridgeResponse(e.data.detail); return; }
  if (e.data.action === 'FC_HELPER_PAGE_INFO') {
    const kind = e.data.page && e.data.page.kind;
    helperPageLabel = kind === 'form' ? 'Form Ready' : kind === 'list' ? 'List Page'
      : kind === 'preview' ? 'Preview' : kind === 'halnagad' ? 'Halnagad Update' : 'Bhata Page';
    const pill = $('connStatus');
    if (pill) pill.classList.add('online');
    if ($('connText')) $('connText').textContent = helperPageLabel;
    const helperSwitchEl = $('helperSwitch');
    if (helperSwitchEl) {
      helperSwitchEl.classList.add('helper-ready');
      helperSwitchEl.classList.remove('helper-pending', 'helper-missing');
    }
    if (typeof window.__fcHelperReady === 'function') window.__fcHelperReady();
    else scheduleHelperSwitchDroplet();
    return;
  }
  if (e.data.action === 'FC_THEME_SET') {
    const theme = e.data.theme === 'dark' ? 'dark' : 'light';
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('fc_pro_theme', theme); } catch (_) {}
    const themeBtn = $('themeToggleBtn');
    if (themeBtn) themeBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    return;
  }
  if (e.data.action === 'FC_HELPER_SWITCH_STATE') {
    if (typeof setHelperSwitch === 'function') setHelperSwitch(e.data.mode === 'helper' ? 'helper' : 'ai');
    return;
  }
  if (e.data.action === 'FC_HELPER_CHECK_CURRENT_RESPONSE') {
    if (typeof window.__fcFinishHelperCheck === 'function') window.__fcFinishHelperCheck(e.data.detail || {});
    return;
  }

  if (e.data.action === 'FC_RESTORE_SESSION' && !sessionRestored) {
    sessionRestored = true;
    const s = e.data.sessionData;
    if (s) {
      // (v4.9.243) A late restore must never swap verdicts/photos
      // under a family already started in this tab, and byte-less
      // photo entries (quota-stripped snapshot) are ghosts.
      const restoreHadData = !!(state.lastExtracted || state.head.length || state.other.length || state.pulledImages.length);
      const usablePhoto = (im) => !!(im && (im.base64 || im.dataUrl || im.url));
      if (Array.isArray(s.head) && !state.head.length) state.head = s.head.filter(usablePhoto);
      if (Array.isArray(s.other) && !state.other.length) state.other = s.other.filter(usablePhoto);
      if (Array.isArray(s.pulledImages) && !state.pulledImages.length) {
        const strippedSlots = s.pulledImages.filter(isStrippedPhotoEntry)
          .map((im) => normalizePhotoSlot(im.slot) || im.slot);
        if (strippedSlots.length) state._strippedPhotoSlots = [...new Set(strippedSlots)];
        state.pulledImages = dedupePhotoEntries(s.pulledImages.map((im) => (im && (im.captured || im.source === 'camera' || im.source === 'upload') && !im.replace)
          ? { ...im, replace: true } : im));
        // Panel blob photos restored from session: convert bytes now.
        if (stateHasBlobPhotos()) convertBlobPhotosInState().catch(() => {});
      }
      if (s.nextId) nextId = s.nextId;
      // (v4.9.84) Restore the extraction-attempt flag with the rest
      // of the session (see saveSessionState).
      if (typeof s.extractionAttempted === 'boolean') state.extractionAttempted = s.extractionAttempted;
      // (v4.9.85) Restore the manual-New-Form flag the same way, so
      // a reloaded blank form keeps all four cards visible.
      if (typeof s.manualNewForm === 'boolean') state.manualNewForm = s.manualNewForm;
      renderPreviews('head');
      renderPreviews('other');
      // (v4.9.103) Restore the NID/BRN check verdicts BEFORE the
      // cards render, so the wrappers re-show them — a reload wiped
      // the in-memory Maps, and without this every restored card came
      // back blank even for NIDs already checked. Runs even when
      // lastExtracted is already set (the verdicts ride with the
      // session, not the render).
      if (!restoreHadData && Array.isArray(s.nidVerdicts) && typeof nidCheckVerdicts !== 'undefined') {
        try { nidCheckVerdicts.clear(); for (const [k, v] of s.nidVerdicts) if (k) nidCheckVerdicts.set(String(k), v); } catch (_) {}
      }
      if (!restoreHadData && Array.isArray(s.mobileVerdicts) && typeof mobileCheckVerdicts !== 'undefined') {
        try { mobileCheckVerdicts.clear(); for (const [k, v] of s.mobileVerdicts) if (k) mobileCheckVerdicts.set(String(k), v); } catch (_) {}
      }
      if (!restoreHadData && Array.isArray(s.benefitVerdicts) && typeof benefitVerdicts !== 'undefined') {
        try { benefitVerdicts.clear(); for (const [k, v] of s.benefitVerdicts) if (k) benefitVerdicts.set(String(k), v); } catch (_) {}
      }
      if (!restoreHadData && Array.isArray(s.brnVerdicts) && typeof brnCheckVerdicts !== 'undefined') {
        try { brnCheckVerdicts.clear(); for (const [k, v] of s.brnVerdicts) if (k) brnCheckVerdicts.set(String(k), v); } catch (_) {}
      }
      // (v4.9.104) Restore the BRN name notes with the verdicts, so
      // the wrappers re-show them — same in-memory-Map problem as
      // the verdicts had.
      if (!restoreHadData && Array.isArray(s.brnNameNotes) && typeof brnNameNotes !== 'undefined') {
        try { brnNameNotes.clear(); for (const [k, v] of s.brnNameNotes) if (k) brnNameNotes.set(String(k), v); } catch (_) {}
      }
      // (v4.9.107) Restore the portal spellings and the picked names
      // with the notes, so the wrappers rebuild the dropdowns and
      // the picked lines — same in-memory-Map problem.
      if (!restoreHadData && Array.isArray(s.brnPortalData) && typeof brnPortalData !== 'undefined') {
        try { brnPortalData.clear(); for (const [k, v] of s.brnPortalData) if (k) brnPortalData.set(String(k), v); } catch (_) {}
      }
      if (!restoreHadData && Array.isArray(s.brnNamePicked) && typeof brnNamePicked !== 'undefined') {
        try { brnNamePicked.clear(); for (const [k, v] of s.brnNamePicked) if (k) brnNamePicked.set(String(k), v); } catch (_) {}
      }
      // (v4.9.113) Restore the saved AI spellings with the portal
      // picks, so a reopen re-offers the AI spelling without
      // re-checking. (v4.9.129) No manual-AI picks are restored any
      // more — the portal is absolute, and a stale pick from an older
      // session must never block a re-apply.
      if (!restoreHadData && Array.isArray(s.brnNameAi) && typeof brnNameAi !== 'undefined') {
        try { brnNameAi.clear(); for (const [k, v] of s.brnNameAi) if (k) brnNameAi.set(String(k), v); } catch (_) {}
      }
      // (v4.9.131) Restore the NID portal names + match state
      // the same way. A session saved before v4.9.131 has none of
      // these fields — the guards leave the maps empty and restore
      // proceeds; a manual Check tap then fetches the names once.
      if (!restoreHadData && Array.isArray(s.nidNameNotes) && typeof nidNameNotes !== 'undefined') {
        try { nidNameNotes.clear(); for (const [k, v] of s.nidNameNotes) if (k) nidNameNotes.set(String(k), v); } catch (_) {}
      }
      if (!restoreHadData && Array.isArray(s.nidPortalData) && typeof nidPortalData !== 'undefined') {
        try { nidPortalData.clear(); for (const [k, v] of s.nidPortalData) if (k) nidPortalData.set(String(k), v); } catch (_) {}
      }
      if (!restoreHadData && Array.isArray(s.nidNamePicked) && typeof nidNamePicked !== 'undefined') {
        try { nidNamePicked.clear(); for (const [k, v] of s.nidNamePicked) if (k) nidNamePicked.set(String(k), v); } catch (_) {}
      }
      if (!restoreHadData && Array.isArray(s.nidNameAi) && typeof nidNameAi !== 'undefined') {
        try { nidNameAi.clear(); for (const [k, v] of s.nidNameAi) if (k) nidNameAi.set(String(k), v); } catch (_) {}
      }
      // (v4.9.143) Restore never auto-pushes; Auto-Fill is manual.
      if (s.lastExtracted && !state.lastExtracted) {
        state.lastExtracted = normalizeOutput(s.lastExtracted, true, null, { source: 'session' });
        renderExtractedCards(state.lastExtracted);
        $('autofillBtn').disabled = false; { const rb=$('requestBtn'); if(rb) rb.disabled=false; }
        setStatus('Restored previous session data automatically!', 'ok');
        // (v4.9.129) The editable cards rebuild from lastExtracted
        // (the raw AI JSON), so portal spellings applied before the
        // reload are gone from the rebuilt records — re-apply them
        // from the stored verdict + stored portal data, with no
        // network check. Runs only after the cards exist; members
        // without a stored 'correct' verdict or stored portal data
        // are untouched (the batches below still check them).
        if (typeof reapplyStoredIdentityPortalSpellings === 'function') reapplyStoredIdentityPortalSpellings();
        // (v4.9.103) The restored family was never checked in THIS
        // page — re-run the batches for the members who have no stored
        // verdict yet (the batches skip the ones already verdicted, so
        // a good verdict is never overwritten by a transient failure).
        if (nidCheckEnabled) { runNidBatchCheck(state.lastExtracted); runBrnBatchCheck(state.lastExtracted); runMobileBatchCheck(state.lastExtracted); runBenefitBatchCheck(state.lastExtracted); }
      }
      // (v4.9.83) After lastExtracted is restored: the Form Photos
      // gate reads it, so a photo-less restored record still opens it.
      renderPulledImages();
    }
  }

  if (e.data.action === 'FC_API_KEY_DATA') {
    if (e.data.apiKey) {
      if (!$('apiKeyInput').value) $('apiKeyInput').value = e.data.apiKey;
      try { localStorage.setItem(STORAGE_KEY, e.data.apiKey); } catch (_) {}
      $('settingsDrawer').classList.remove('open');
    }
    if (e.data.model) {
      applyModelToUI(e.data.model);
      try { localStorage.setItem(STORAGE_MODEL, e.data.model); } catch (_) {}
    }
    if (e.data.areaPresets && typeof e.data.areaPresets === 'object') {
      const p = e.data.areaPresets;
      if (!areaPresets.village && p.village) areaPresets.village = String(p.village);
      if (!areaPresets.ward_no && p.ward_no) areaPresets.ward_no = String(p.ward_no);
      if (!areaPresets.post_code && p.post_code) areaPresets.post_code = String(p.post_code);
      if (p.area_type_id !== undefined) areaPresets.area_type_id = Number(p.area_type_id) || 1;
      if (p.is_ethnic !== undefined) areaPresets.is_ethnic = Number(p.is_ethnic) || 0;
      try { localStorage.setItem(STORAGE_AREA_PRESETS, JSON.stringify(areaPresets)); } catch (_) {}
      syncAreaPresetInputs();
      if (state.lastExtracted) syncJsonOutput();
    }
  }

  if (e.data.action === 'FC_BHATA_PAGE_INFO' || e.data.action === 'FC_BHATA_USER') {
    if (typeof deviceSetBhataPageInfo === 'function') {
      deviceSetBhataPageInfo({ bhataUser: e.data.bhataUser, sidebarCounts: e.data.sidebarCounts });
    }
  }

  if (e.data.action === 'FC_PHOTO_STOPPED') {
    const stopped = e.data.detail && Array.isArray(e.data.detail.stopped)
      ? e.data.detail.stopped : [];
    if (stopped.length) {
      setStatus('⚠ ' + stopped.map((x) => x.reason || (x.slot + ' photo could not be restored')).join('; ')
        + '. Please upload it on the website.', 'err');
    }
  }

  if (e.data.action === 'FC_HALNAGAD_AUTO_START') {
    const detail = e.data.detail || {};
    const tok = halnagadAutoStartToken;
    const ack = (ok, reason, retry) => {
      try {
        postToParent({ action: 'FC_HALNAGAD_AUTO_START_ACK',
          detail: { ok: !!ok, reason: reason || '', retry: !!retry,
            retryable: !!retry, id: detail.id || '',
            ackNonce: detail.ackNonce || '', dialogKey: detail.dialogKey || '',
            fingerprint: detail.fingerprint || '' } });
      } catch (_) {}
    };
    if (!tok) { ack(false, 'no auto-start token', false); return; }
    if (tok.requestMode && requestProgressCancelledRun
        && requestProgressCancelledRun === requestProgressActiveRun) {
      halnagadAutoStartToken = null;
      ack(false, 'stopped by user', false); return;
    }
    // Duplicate ask after a lost ACK: re-ACK, never redispatch.
    if (tok.used) {
      if (detail.ackNonce && tok.ackNonce && detail.ackNonce === tok.ackNonce
          && detail.dialogKey && tok.dialogKey && detail.dialogKey === tok.dialogKey
          && detail.fingerprint && detail.fingerprint === tok.fingerprint
          && halnagadIdsMatch(tok.id, detail.id)) {
        ack(true, 'already dispatched', false);
      } else ack(false, 'stale auto-start ask', false);
      return;
    }
    if (tok.terminalAck) {
      if (detail.ackNonce && detail.ackNonce === tok.terminalAck.ackNonce) {
        ack(tok.terminalAck.ok, tok.terminalAck.reason, tok.terminalAck.retry);
      } else ack(false, 'stale auto-start ask', false);
      return;
    }
    if (tok.pendingClaim) { ack(false, 'auto-start dispatch pending', true); return; }
    // Fail-closed: nonce/dialog/fingerprint/id all required exact.
    if (!detail.ackNonce || !detail.dialogKey || !detail.fingerprint
        || !detail.id || !halnagadIdsMatch(tok.id, detail.id)
        || (tok.ackNonce && detail.ackNonce !== tok.ackNonce)
        || (tok.dialogKey && detail.dialogKey !== tok.dialogKey)
        || detail.fingerprint !== tok.fingerprint) {
      ack(false, 'stale auto-start ask', false); return;
    }
    const deadline = halnagadAutoStartDeadline(tok, detail);
    if (Date.now() > deadline) {
      tok.terminalAck = { ok: false, reason: 'auto-start expired', retry: false,
        ackNonce: detail.ackNonce || '' };
      ack(false, 'auto-start expired', false);
      setStatus('Halnagad: auto-start expired — press Auto-Fill.', 'err');
      return;
    }
    const fpNow0 = halnagadPayloadFingerprint(state.lastExtracted);
    if (!halnagadIdsMatch(tok.id, detail.id)
        || !halnagadIdsMatch(tok.id, halnagadHeadIdOf(state.lastExtracted))
        || tok.fingerprint !== fpNow0
        || detail.fingerprint !== fpNow0) {
      tok.terminalAck = { ok: false,
        reason: 'panel data changed or identity mismatch', retry: false,
        ackNonce: detail.ackNonce || '' };
      ack(false, 'panel data changed or identity mismatch', false);
      setStatus('Halnagad: auto-start cancelled — panel data changed. Press Auto-Fill.', 'err');
      return;
    }
    // Synchronous pending claim before any await: duplicate asks
    // cannot dispatch twice while the injector-version check waits.
    tok.pendingClaim = true;
    tok.ackNonce = detail.ackNonce || tok.ackNonce || '';
    tok.dialogKey = detail.dialogKey || tok.dialogKey || '';
    ensureInjectorVersionOk().then((versionOk) => {
      try {
        if (halnagadAutoStartToken !== tok || tok.used || tok.terminalAck) return;
        if (!versionOk) {
          ack(false, 'injector updating', true);
          setStatus('Halnagad: auto-start blocked — injector updating. Press Auto-Fill.', 'err');
          return;
        }
        if (Date.now() > halnagadAutoStartDeadline(tok, detail)) {
          tok.terminalAck = { ok: false, reason: 'auto-start expired', retry: false,
            ackNonce: detail.ackNonce || '' };
          ack(false, 'auto-start expired', false);
          setStatus('Halnagad: auto-start expired — press Auto-Fill.', 'err');
          return;
        }
        const fpNow = halnagadPayloadFingerprint(state.lastExtracted);
        if (!halnagadIdsMatch(tok.id, detail.id)
            || !halnagadIdsMatch(tok.id, halnagadHeadIdOf(state.lastExtracted))
            || tok.fingerprint !== fpNow
            || detail.fingerprint !== fpNow) {
          tok.terminalAck = { ok: false,
            reason: 'panel data changed or identity mismatch', retry: false,
            ackNonce: detail.ackNonce || '' };
          ack(false, 'panel data changed or identity mismatch', false);
          setStatus('Halnagad: auto-start cancelled — panel data changed. Press Auto-Fill.', 'err');
          return;
        }
        setStatus('Halnagad: auto-starting sequential fill — Stop is on the form if needed.', 'idle');
        try {
          const dispatched = sendAutofillPayload({ requestMode: !!tok.requestMode, requestTest: !!tok.requestTest, tabVisual: !!tok.tabVisual, autoStartAck: {
            id: detail.id, ackNonce: detail.ackNonce,
            dialogKey: detail.dialogKey, fingerprint: detail.fingerprint } });
          if (dispatched !== true) {
            ack(false, 'auto-start dispatch failed', true);
            setStatus('Halnagad: auto-start dispatch failed — press Auto-Fill.', 'err');
            return;
          }
          // ACK ok only after injector sequence acceptance.
          tok.awaitingAcceptance = { ackNonce: detail.ackNonce,
            dialogKey: detail.dialogKey, fingerprint: detail.fingerprint,
            id: detail.id, at: Date.now() };
          setTimeout(() => {
            if (halnagadAutoStartToken === tok && !tok.used
                && tok.awaitingAcceptance
                && tok.awaitingAcceptance.ackNonce === detail.ackNonce) {
              tok.awaitingAcceptance = null; tok.pendingClaim = false;
              ack(false, 'auto-start not accepted by injector', true);
            }
          }, 4000);
        } catch (_) {
          ack(false, 'auto-start dispatch failed', true);
          setStatus('Halnagad: auto-start dispatch failed — press Auto-Fill.', 'err');
        }
      } finally {
        if (!tok.awaitingAcceptance) tok.pendingClaim = false;
      }
    }).catch(() => {
      tok.pendingClaim = false;
      ack(false, 'auto-start dispatch failed', true);
    });
  }
  if (e.data.action === 'FC_HALNAGAD_AUTO_START_ACCEPTED'
      || e.data.action === 'FC_AUTOFILL_DISPATCH_FAILED') {
    const d = e.data.detail || {};
    const tokA = halnagadAutoStartToken;
    if (tokA && tokA.awaitingAcceptance
        && d.ackNonce === tokA.awaitingAcceptance.ackNonce
        && d.dialogKey === tokA.awaitingAcceptance.dialogKey
        && d.fingerprint === tokA.awaitingAcceptance.fingerprint
        && halnagadIdsMatch(tokA.id, d.id)) {
      const acc = tokA.awaitingAcceptance;
      tokA.awaitingAcceptance = null; tokA.pendingClaim = false;
      if (e.data.action === 'FC_HALNAGAD_AUTO_START_ACCEPTED') {
        tokA.used = true;
        tokA.ackNonce = acc.ackNonce; tokA.dialogKey = acc.dialogKey;
        postToParent({ action: 'FC_HALNAGAD_AUTO_START_ACK',
          detail: { ok: true, reason: '', retry: false, retryable: false,
            id: acc.id, ackNonce: acc.ackNonce, dialogKey: acc.dialogKey,
            fingerprint: acc.fingerprint } });
      } else {
        postToParent({ action: 'FC_HALNAGAD_AUTO_START_ACK',
          detail: { ok: false, reason: d.reason || 'dispatch blocked',
            retry: true, retryable: true, id: acc.id,
            ackNonce: acc.ackNonce, dialogKey: acc.dialogKey,
            fingerprint: acc.fingerprint } });
        setStatus('Halnagad: auto-start dispatch blocked — press Auto-Fill.', 'err');
      }
    }
  }
  if (e.data.action === 'FC_HALNAGAD_ARM_ONLY_FALLBACK') {
    const d = e.data.detail || {};
    const tokF = halnagadAutoStartToken;
    if (tokF && tokF.knownBenefit && !tokF.used && !tokF.pendingClaim
        && halnagadIdsMatch(tokF.id, d.id)
        && d.fingerprint === tokF.fingerprint) {
      halnagadAutoStartToken = null;
      postToParent({ action: 'FC_HALNAGAD_GATE', clear: true });
      setStatus('Verify succeeded but no halnagad offer appeared — filling normal form.', 'err');
      if (!(tokF.requestMode && requestProgressCancelledRun
          && requestProgressCancelledRun === requestProgressActiveRun)) {
        sendAutofillPayload({ requestMode: !!tokF.requestMode, requestTest: !!tokF.requestTest, tabVisual: !!tokF.tabVisual,
          _progressRun: requestProgressActiveRun });
      }
    }
  }
  if (e.data.action === 'FC_WEBSITE_TOAST') {
    const toastText = e.data.detail && e.data.detail.text ? String(e.data.detail.text).slice(0, 300) : '';
    if (toastText) setStatus('Website: ' + toastText, 'err');
  }

  if (e.data.action === 'FC_AUTOFILL_RESPONSE') {
    if (e.data.detail && e.data.detail.requestResult) {
      saveRequestResult(e.data.detail.requestResult);
      const rr = e.data.detail.requestResult;
      const cstage = String((rr.captcha && rr.captcha.stage) || '');
      if (['accepted', 'brn-no-captcha', 'user-stopped', 'captcha-timeout'].includes(cstage)
          || (['draft-ready', 'submitted'].includes(rr.status))
          || (rr.status === 'stopped'
            && !['captcha-fetch-failed', 'captcha-wait-timeout',
                 'image-not-found', 'input-not-found', 'fill-failed',
                 'verify-button-unavailable', 'answer-rejected'].includes(cstage))) {
        removeRequestCaptchaBox();
      }
    }
    if (e.data.detail && e.data.detail.captchaOcrRequest && requestModeEnabled) {
      void runRequestCaptchaOcr(e.data.detail);
      return;
    }
    if (e.data.detail && (e.data.detail.captchaImageUpdate || e.data.detail.captchaStatus)
        && requestModeEnabled) {
      updateRequestCaptchaBox(e.data.detail);
      if (!e.data.detail.requestProgress) return;
    }
    if (e.data.detail && e.data.detail.version) noteInjectorVersion(e.data.detail.version);
    if (e.data.detail && e.data.detail.requestProgress && requestModeEnabled) {
      if (e.data.detail.message) setStatus(e.data.detail.message, 'idle');
      return;
    }
    if (e.data.detail && e.data.detail.verificationOnly) {
      const vd = e.data.detail;
      if (typeof noteRequestProgressVerificationOnly === 'function') {
        noteRequestProgressVerificationOnly(vd);
      }
      if (vd.armOnlyFailed || vd.continuationCancelled) {
        halnagadAutoStartToken = null;
        postToParent({ action: 'FC_HALNAGAD_GATE', clear: true });
        if (typeof failRequestProgressPopup === 'function') {
          failRequestProgressPopup('verification', vd.message
            || 'Verification could not be armed — not submitted.');
        }
      }
      setStatus(vd.message || (vd.success
        ? 'Verification filled — press Verify. Full Auto-Fill will continue automatically.'
        : 'Verification could not be filled — press Auto-Fill again.'),
        vd.success ? 'ok' : 'err');
      return;
    }
    // (v4.9.166) Photo failure/deferred is not a green success.
    const photoBad = !!(e.data.detail && e.data.detail.photos
      && ((Array.isArray(e.data.detail.photos.failed) && e.data.detail.photos.failed.length)
        || e.data.detail.photos.deferred));
    // (v4.9.213) Cash-usage 2500 warning stays in the final status:
    // the injector reports the effective total (website rows merged
    // with panel overwrites), so a website-filled 2500 never
    // false-warns and a wrong effective total is not overwritten
    // by the success message. Unverified totals use soft wording.
    let statusMessage = e.data.detail.message;
    const cashWarning = (e.data.detail.success && typeof cashAutofillWarning === 'function')
      ? cashAutofillWarning(e.data.detail.cashUsage, state.lastExtracted) : '';
    const cashBad = !!cashWarning;
    if (cashWarning) statusMessage += ' ' + cashWarning;
    setStatus(statusMessage, (e.data.detail.success && !photoBad && !cashBad) ? 'ok' : 'err');
    // (v4.9.136) One autofill work event per fill run that actually
    // ran: only the injector's final 'Auto-filled ...' success —
    // never 'Filling...', 'already running' or the 'Already filled'
    // no-op. The salted work fingerprint lets the server dedupe a
    // refill of the same family (event still sent, lastSeen moves).
    if (e.data.detail && e.data.detail.success
      && typeof e.data.detail.message === 'string'
      && e.data.detail.message.indexOf('Auto-filled ') === 0
      && typeof deviceRecordEvent === 'function') {
      const fillData = state.lastExtracted;
      void (async () => {
        const fingerprint = (typeof deviceWorkFingerprint === 'function')
          ? await deviceWorkFingerprint(fillData) : '';
        await deviceRecordEvent('autofill', fingerprint ? { fingerprint } : undefined);
      })().catch(() => {});
    }
    // Halnagad (v4.9.36): the injector reports the other programme it
    // found for the head — show it and mirror the benefit onto the
    // head record.
    if (e.data.detail && e.data.detail.halnagad) applyHalnagadBenefit(e.data.detail.halnagad);
    // Head corrections (v4.9.33): the injector reports how many it
    // applied. Only clear on a report from an injector that knows
    // about corrections (v25+) — an older injector has no such field,
    // so the corrections stay for the next fill after it is updated.
    // (v4.9.95) The v60 injector reports WHICH corrections actually
    // landed (correctionsLanded) — clear only those, plus stale ones
    // whose person is gone. A correction that did not land stays for
    // the next Auto-Fill instead of being consumed by a fill that
    // merely ran (the Sharmin case: Divorced/Unemployed picked in the
    // panel, never landing, then gone from the corrections).
    const applied = e.data.detail && e.data.detail.correctionsApplied;
    const landed = e.data.detail && e.data.detail.correctionsLanded;
    const stale = e.data.detail && e.data.detail.correctionsStale;
    const fpBeforeCorrectionClear = (typeof halnagadAutoStartToken !== 'undefined'
      && halnagadAutoStartToken && typeof halnagadPayloadFingerprint === 'function')
      ? halnagadPayloadFingerprint(state.lastExtracted) : '';
    if (e.data.detail.success && state.lastExtracted && state.lastExtracted.corrections) {
      if (Array.isArray(landed)) {
        const clearKeys = landed.concat(Array.isArray(stale) ? stale : []);
        for (const key of clearKeys) {
          if (typeof key !== 'string') continue;
          if (key.indexOf('head:') === 0) {
            const k = key.slice(5);
            if (state.lastExtracted.corrections.head) delete state.lastExtracted.corrections.head[k];
          } else if (key.indexOf('member:') === 0) {
            const rest = key.slice(7);
            const sep = rest.lastIndexOf(':');
            if (sep < 0) continue;
            const idKey = rest.slice(0, sep), k = rest.slice(sep + 1);
            const mem = state.lastExtracted.corrections.members && state.lastExtracted.corrections.members[idKey];
            if (mem) {
              delete mem[k];
              // The marital key has two spellings (card 'marital_status'
              // vs row 'maritial_status_id') — clear both, so a stale
              // spelling never survives.
              if (k === 'maritial_status_id') delete mem.marital_status;
              if (k === 'marital_status') delete mem.maritial_status_id;
            }
          }
        }
        const c = state.lastExtracted.corrections;
        if (c.head && !Object.keys(c.head).length) delete c.head;
        if (c.members) {
          for (const idKey of Object.keys(c.members)) {
            if (!Object.keys(c.members[idKey]).length) delete c.members[idKey];
          }
          if (!Object.keys(c.members).length) delete c.members;
        }
        if (!Object.keys(c).length) delete state.lastExtracted.corrections;
        if (clearKeys.length) saveSessionState();
      } else if (typeof applied === 'number' && applied > 0) {
        // Older injector (no correctionsLanded): clear all, as before.
        delete state.lastExtracted.corrections;
        saveSessionState();
      }
      if (fpBeforeCorrectionClear
          && typeof refreshHalnagadAutoStartFingerprint === 'function') {
        refreshHalnagadAutoStartFingerprint(fpBeforeCorrectionClear);
      }
    }
  }
  if (e.data.action === 'FC_STATUS_REPLY') {
    noteInjectorVersion(e.data.injectorVersion, e.data.injectorLoadFailed);
    const pill = $('connStatus');
    if (e.data.online) {
      pill.classList.add('online');
      $('connText').textContent = helperPageLabel || 'Form Ready';
    }
  }

  if (e.data.action === 'FC_PULL_RESPONSE') {
    const res = e.data.detail;
    if (res && res.version) noteInjectorVersion(res.version);
    if (injectorVersionBlocked()) {
      setStatus('Injector (' + injectorVersionKnown + ') is updating — Pull blocked for a moment. Tap the bookmarklet again if it stays.', 'err');
      return;
    }
    if (res.success && res.payload) {
      // Photos ride separately from the text data: keep base64 out of
      // lastExtracted (and the Raw JSON view) — they live in state.
      // (v4.9.57) A pulled photo's dataUrl is a data: URL when the
      // bytes were fetched, or the site's own https preview URL
      // (gateway) when the byte fetch failed — both display in a
      // plain <img>, so keep both; anything else is dropped.
      const pulled = Array.isArray(res.payload.images)
        ? res.payload.images.filter((im) => im && typeof im.dataUrl === 'string' && (isTrustedPhotoDataUrl(im.dataUrl)))
        : [];
      const payloadForNorm = { ...res.payload };
      delete payloadForNorm.images;
      delete payloadForNorm.imagesMissing;
      state.lastExtracted = normalizeOutput(payloadForNorm, true, state.lastExtracted, {
        source: 'pull',
        halnagadBeneficiary: !!(res.payload.halnagad && res.payload.halnagad.isBeneficiary),
      });
      renderExtractedCards(state.lastExtracted);
      runMobileBatchCheck(state.lastExtracted);
      // Halnagad (v4.9.36): the programme the site found for the head.
      if (res.payload.halnagad) applyHalnagadBenefit(res.payload.halnagad);
      $('autofillBtn').disabled = false; { const rb=$('requestBtn'); if(rb) rb.disabled=false; }
      // (v4.9.166) Pull must not wipe a captured replacement: keep
      // captured/replace entries over the pulled same-slot photo.
      {
        const kept = dedupePhotoEntries(state.pulledImages).filter((im) => im.replace || im.captured || im.source === 'camera' || im.source === 'upload');
        const keptSlots = new Set(kept.map((im) => im.slot));
        state.pulledImages = dedupePhotoEntries(pulled.filter((im) => !keptSlots.has(normalizePhotoSlot(im.slot))).concat(kept));
      }
      renderPulledImages();
      saveSessionState();
      const missing = Array.isArray(res.payload.imagesMissing) ? res.payload.imagesMissing : [];
      const imgNote = pulled.length
        ? ` + ${pulled.length} draft photo(s)`
        : (missing.length ? ` (photos not found: ${missing.join(', ')})` : '');
      setStatus(`Pulled Head + ${state.lastExtracted.family_members.length} member(s) & all website tabs${imgNote}!`, 'ok');
    } else {
      setStatus(res.message || 'Could not pull draft data.', 'err');
    }
  }
}

function setStatus(message, mode = 'idle') {
  const banner = $('statusBanner');
  banner.className = `status-banner ${mode}`;
  $('statusText').textContent = message;
}

// Halnagad / other-programme note (v4.9.36): the programme the site
// found for the head when their NID was verified, and whether they
// only applied or already receive it. A beneficiary gets SSNP Yes +
// the matching card on the head record (and on the form, by the
// injector); an applicant is NOT counted as receiving.
function halnagadNoteText(hg) {
  if (!hg || !hg.program) return '';
  const cardLabel = hg.cardId ? ` — card ${hg.cardId}` : ' — pick the card below';
  const status = hg.statusLabel ? ` — ${hg.statusLabel}` : '';
  if (hg.isBeneficiary) {
    const head = state.lastExtracted && state.lastExtracted.head;
    if (head && head.ssnp_explicit === true && Number(head.is_ssnp_covered) === 0) {
      return `অন্য প্রোগ্রাম: ${hg.program} (পাচ্ছেন${status}) — SSNP হাতে No করা আছে, তাই Yes বসানো হয়নি।`;
    }
    return `অন্য প্রোগ্রাম: ${hg.program} (পাচ্ছেন${status}) — SSNP Yes${cardLabel}.`;
  }
  if (hg.source === 'beneficiary') {
    return `অন্য প্রোগ্রাম: ${hg.program}${status} (পাচ্ছেন না) — SSNP No, DSS No.`;
  }
  return `অন্য প্রোগ্রাম: ${hg.program}${status} (শুধু আবেদন করেছেন, এখনো পাননি) — SSNP No, DSS No.`;
}
function renderHalnagadNote() {
  const el = $('halnagadNote');
  if (!el) return;
  const txt = halnagadNoteText(state.halnagad);
  el.style.display = txt ? '' : 'none';
  el.textContent = txt;
}
function applyHalnagadBenefit(hg) {
  const fpBeforeMirror = (typeof halnagadAutoStartToken !== 'undefined'
    && halnagadAutoStartToken && typeof halnagadPayloadFingerprint === 'function')
    ? halnagadPayloadFingerprint(state.lastExtracted) : '';
  if (!hg || !hg.program) { state.halnagad = null; renderHalnagadNote(); return; }
  if (hg.isBeneficiary && !Number(hg.cardId || 0)) {
    hg = { ...hg, cardId: benefitAutoCardIdFromProgram(hg.program) };
  }
  state.halnagad = hg;
  renderHalnagadNote();
  const d = state.lastExtracted;
  if (d && d.head) {
    d.head.benefit_status_code = hg.statusCode ?? null;
    d.head.benefit_status_label = hg.statusLabel || '';
    d.head.benefit_status_source = hg.source || '';
    d.head.benefit_status_program = hg.program || '';
    if (!hg.isBeneficiary) {
      // Waiting/inactive/deleted/application: clear only auto
      // SSNP/card/DSS; hand picks stand (clearAutoBenefitCard).
      d.head.benefit_program = ''; d.head.benefit_card_id = 0;
      d.head.benefit_is_disability = false;
      if (typeof clearAutoBenefitCard === 'function') clearAutoBenefitCard(d.head);
    } else {
      const handSsnpNo = d.head.ssnp_explicit === true && Number(d.head.is_ssnp_covered) === 0;
      if (handSsnpNo) {
        d.head.benefit_program = hg.program || '';
        d.head.benefit_card_id = hg.cardId || 0;
        if (hg.cardId) d.head.benefit_card_hand_deselected = hg.cardId;
        sanitizeBenefitCards(d.head, { autoCardId: Number(hg.cardId || 0), benefitEvidence: true });
      } else {
        d.head.is_ssnp_covered = 1;
        d.head.ssnp_explicit = true;
        d.head.benefit_ssnp_auto = true;
        d.head.benefit_program = hg.program || '';
        d.head.benefit_card_id = hg.cardId || 0;
        sanitizeBenefitCards(d.head, { autoCardId: Number(hg.cardId || 0), benefitEvidence: true });
        if (syncDssFromGovCards(d.head)) d.head.benefit_dss_auto = true;
      }
    }
    saveSessionState();
    const headCard = (typeof document !== 'undefined' && document.querySelector)
      ? document.querySelector('.record-card[data-head="1"]') : null;
    if (headCard && typeof syncBenefitCardDom === 'function') {
      syncBenefitCardDom(headCard, d.head);
    }
    syncJsonOutput();
    if (fpBeforeMirror && typeof refreshHalnagadAutoStartFingerprint === 'function') {
      refreshHalnagadAutoStartFingerprint(fpBeforeMirror);
    }
  }
}
function toEnglishDigits(str) {
  if (!str) return '';
  return String(str).replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
}

// The site's name rules (app.js: bangla_character / english): a Bangla
// name holds only Bangla letters, spaces and . : ( ) - , — no English
// letters; an English name holds only English letters, dots, spaces,
// commas, hyphens, parentheses. Strip anything else, so a wrong-script
// letter typed in a name field never reaches the form.
// Digits-only "name" (v4.9.171): halnagad's self_member_source merge
// can put someone's NID digits in father_name_bn. That is never a
// real name — Pull/normalize must drop it, not store it.
function isDigitsOnlyName(str) {
  const t = toEnglishDigits(String(str || '')).trim();
  return t !== '' && /^[+\d][\d\s-]*$/.test(t) && t.replace(/\D/g, '').length >= 4;
}
// Exact names (v4.9.174): only wrong-script characters are stripped
// and the ends trimmed — internal spaces are never collapsed or
// removed, so "MD.APTAB" / "MD.  APTAB" survive as printed. The one
// exception is the gap a removed wrong-script run leaves behind
// ("ফাতেমা Karim বেগম" -> "ফাতেমা বেগম", not a double space).
function stripWrongScript(str, wrongRun) {
  return String(str)
    .replace(wrongRun, '\u0001')
    .replace(/[ \t]*\u0001[ \t]*/g, (m, offset, whole) =>
      (offset === 0 || offset + m.length === whole.length) ? '' : ' ')
    .trim();
}
function stripLatinLetters(str) {
  if (!str) return '';
  return stripWrongScript(str, /[A-Za-z]+/g);
}
function stripNonEnglishName(str) {
  if (!str) return '';
  return stripWrongScript(str, /[^a-zA-Z. ,()\-]+/g);
}

function normalizeDob(rawDob) {
  let s = toEnglishDigits(rawDob).trim();
  if (!s) return '';
  s = s.replace(/\[.*?\]/g, '');

  let dd, mm, yyyy;
  const dmy = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmy) { dd = dmy[1]; mm = dmy[2]; yyyy = dmy[3]; }
  else {
    // Two-digit year (v4.9.53, fixed v4.9.54): a year typed short —
    // 06, 11 — counts as the 2000s, so 2006 / 2011. (v4.9.53 had it
    // backwards as 19xx — the user corrected it: 06 means 2006.)
    // Unambiguous years already expanded live in formatDobInput
    // (v4.9.55); this is the blur backstop for 19 / 20, which could
    // still be the start of a 4-digit year while typing.
    const dmy2 = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2})$/);
    if (dmy2) { dd = dmy2[1]; mm = dmy2[2]; yyyy = '20' + dmy2[3]; }
    else {
      const ymd = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
      if (ymd) { yyyy = ymd[1]; mm = ymd[2]; dd = ymd[3]; }
      else return s;
    }
  }

  dd = dd.padStart(2, '0');
  mm = mm.padStart(2, '0');
  const mIndex = parseInt(mm, 10) - 1;
  const monStr = (mIndex >= 0 && mIndex < 12) ? `[${MONTH_NAMES[mIndex]}]` : '';

  return `${dd}-${mm}${monStr}-${yyyy}`;
}

// DOB auto-format (v4.9.43, v4.9.53): typing just the digits fills in
// the hyphens — the hyphen appears as soon as two digits are typed, so
// 20 becomes 20- and 2001 becomes 20-01-, and the hyphen never
// needs typing. Day-first only: the panel, the NID card and the way
// dates are typed here are all DD-MM-YYYY, so a year-first value
// (19900115) is NOT flipped any more — it is read as day-first like
// everything else. The month name shows up immediately too (v4.9.53):
// once the month's two digits are typed, 1501 becomes 15-01[Jan]-
// while typing, not only on blur — only for a real month (01–12).
// A short year updates immediately too (v4.9.55): 150106 becomes
// 15-01[Jan]-2006 the moment the 6th digit lands — unless the year
// is 19 or 20, which could still be the start of a 4-digit year, so
// those wait for blur.
// Pure function, so it is easy to test. `deleting` is true when the
// user just pressed backspace: the trailing hyphen is then left off,
// so deleting 20- gives 20 instead of getting stuck on the hyphen.
function formatDobInput(raw, deleting) {
  const digits = toEnglishDigits(String(raw || '')).replace(/\D+/g, '').slice(0, 8);
  if (!digits) return '';
  const mm = digits.length >= 4 ? digits.slice(2, 4) : '';
  const mIndex = parseInt(mm, 10) - 1;
  const monStr = (mm && mIndex >= 0 && mIndex < 12) ? `[${MONTH_NAMES[mIndex]}]` : '';
  // Two-digit year, immediately (v4.9.55): once the 6th digit lands,
  // a short year shows as the 2000s at once — 150106 becomes
  // 15-01[Jan]-2006 while typing, not only on blur. Only when it is
  // UNAMBIGUOUS: a year part of 19 or 20 could still be the start of
  // a 4-digit year (1990, 2006), so those wait for blur — 06 or 11
  // can never start a 4-digit year (06XX / 11XX are not real years),
  // so they expand at once. Never while deleting.
  if (digits.length === 6 && !deleting) {
    const yy = digits.slice(4, 6);
    if (yy !== '19' && yy !== '20') {
      return `${digits.slice(0, 2)}-${digits.slice(2, 4)}${monStr}-20${yy}`;
    }
  }
  if (digits.length > 4) return `${digits.slice(0, 2)}-${digits.slice(2, 4)}${monStr}-${digits.slice(4)}`;
  if (digits.length === 4) return deleting ? `${digits.slice(0, 2)}-${digits.slice(2, 4)}` : `${digits.slice(0, 2)}-${digits.slice(2, 4)}${monStr}-`;
  if (digits.length > 2) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  if (digits.length === 2) return deleting ? digits : `${digits}-`;
  return digits;
}

function calculateAgeYears(rawDob) {
  const clean = toEnglishDigits(String(rawDob || '')).replace(/\[.*?\]/g, '').trim();
  if (!clean) return null;
  let dd, mm, yyyy;
  const dmy = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmy) {
    dd = parseInt(dmy[1], 10);
    mm = parseInt(dmy[2], 10);
    yyyy = parseInt(dmy[3], 10);
  } else {
    const ymd = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (ymd) {
      yyyy = parseInt(ymd[1], 10);
      mm = parseInt(ymd[2], 10);
      dd = parseInt(ymd[3], 10);
    } else {
      return null;
    }
  }
  const today = new Date();
  let age = today.getFullYear() - yyyy;
  const mDiff = (today.getMonth() + 1) - mm;
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < dd)) {
    age--;
  }
  return age >= 0 && age < 130 ? age : null;
}

// Exact (fractional) age in years from a DOB — whole years plus the
// fraction of the current year since the last birthday. Only the
// education ladder uses it (HSC below 23.5, Graduate below 25.5, PG
// below 27.5); everything else keeps whole years from
// calculateAgeYears. Pure function, so it is easy to test.
function calculateAgeFractional(rawDob) {
  const whole = calculateAgeYears(rawDob);
  if (whole === null || whole < 0) return null;
  const clean = toEnglishDigits(String(rawDob || '')).replace(/\[.*?\]/g, '').trim();
  if (!clean) return null;
  let dd, mm, yyyy;
  const dmy = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmy) {
    dd = parseInt(dmy[1], 10);
    mm = parseInt(dmy[2], 10);
    yyyy = parseInt(dmy[3], 10);
  } else {
    const ymd = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (ymd) {
      yyyy = parseInt(ymd[1], 10);
      mm = parseInt(ymd[2], 10);
      dd = parseInt(ymd[3], 10);
    } else {
      return null;
    }
  }
  const today = new Date();
  let lastBday = new Date(today.getFullYear(), mm - 1, dd);
  if (lastBday > today) lastBday = new Date(today.getFullYear() - 1, mm - 1, dd);
  const nextBday = new Date(lastBday.getFullYear() + 1, mm - 1, dd);
  const span = nextBday - lastBday;
  if (!span || span <= 0) return whole;
  const age = whole + (today - lastBday) / span;
  return age >= 0 && age < 130 ? age : null;
}

function dobToSortable(dobStr) {
  const clean = String(dobStr || '').replace(/\[.*?\]/g, '');
  const dmy = clean.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  return dmy ? `${dmy[3]}-${dmy[2]}-${dmy[1]}` : String(dobStr || '');
}

// NID/BRN digit checker (v4.9.47): the site's own checkNumber rule —
// NID: 10 digits not starting with 0, or 17 digits starting 19/20;
// BRN: 17 digits starting 19/20 only. A 13-digit old NID fails the
// site rule, so it is converted by prepending the birth year from the
// person's DOB (13 + 4 = 17 digits, starting 19/20 — which passes).
// Returns { value, ok, warning } — `value` is the (possibly converted)
// digits, `warning` is '' when the number is fine, otherwise a short
// Bangla message for the card. Pure function, so it is easy to test.
function idBirthYear(rawDob) {
  const clean = toEnglishDigits(String(rawDob || '')).replace(/\[.*?\]/g, '').trim();
  if (!clean) return null;
  let yyyy = null;
  const dmy = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmy) yyyy = Number(dmy[3]);
  else {
    const ymd = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (ymd) yyyy = Number(ymd[1]);
  }
  return (yyyy !== null && yyyy >= 1900 && yyyy <= 2099) ? String(yyyy) : null;
}

function checkIdNumber(rawId, rawDob, docType) {
  const digits = toEnglishDigits(String(rawId || '')).replace(/\s+/g, '');
  if (!digits) return { value: '', ok: false, warning: '' };
  const isBrn = String(docType || '').toUpperCase().trim() === 'BRN';
  if (!isBrn && /^[1-9][0-9]{9}$/.test(digits)) return { value: digits, ok: true, warning: '' };
  if (/^(19|20)[0-9]{15}$/.test(digits)) return { value: digits, ok: true, warning: '' };
  // 13-digit conversion is NID-only (v4.9.177): a BRN is 17 digits
  // starting 19/20 and a 13-digit BRN is never converted.
  if (!isBrn && /^[0-9]{13}$/.test(digits)) {
    const y = idBirthYear(rawDob);
    if (y) return { value: y + digits, ok: true, warning: '' };
    return { value: digits, ok: false, warning: '১৩ সংখ্যার NID — জন্মসাল লাগবে (DOB দিন)' };
  }
  if (isBrn) return { value: digits, ok: false, warning: 'BRN ১৭ সংখ্যা হতে হবে (১৯/২০ দিয়ে শুরু)' };
  return { value: digits, ok: false, warning: 'NID ভুল — ১০ বা ১৭ সংখ্যা হতে হবে' };
}

// Doc Type reconciler (v4.9.177), pure: manual typing reconciles
// by length (17 -> BRN, correcting to 10/13 -> NID), a hand-picked
// type for the EXACT value wins, a converted 13-digit NID stays
// NID, and a trusted AI/site value is never flipped without a
// manual edit.
function reconcileDocType(opts) {
  const o = opts || {};
  const digits = toEnglishDigits(String(o.digits || '')).replace(/\s+/g, '');
  const current = String(o.current || '').toUpperCase().trim() === 'BRN' ? 'BRN' : 'NID';
  if (o.converted13) return 'NID';
  const hand = String(o.handPicked || '').toUpperCase().trim();
  if ((hand === 'NID' || hand === 'BRN')
      && toEnglishDigits(String(o.handValue || '')).replace(/\s+/g, '') === digits && digits) return hand;
  if (!o.manualEdit) return current;
  if (digits.length === 17) return 'BRN';
  if (digits.length === 10 || digits.length === 13) return 'NID';
  return current;
}
// Canonical correction key (v4.9.177): English digits, no spaces,
// and a 13-digit NID converted with the DOB year — so a correction
// recorded before conversion still matches the converted person.
function canonicalCorrectionIdKey(rawId, rawDob, docType) {
  const digits = toEnglishDigits(String(rawId || '')).replace(/\s+/g, '');
  if (!digits) return '';
  if (String(docType || '').toUpperCase().trim() !== 'BRN' && digits.length === 13) {
    const y = (typeof idBirthYear === 'function') ? idBirthYear(rawDob) : null;
    if (y) return y + digits;
  }
  return digits;
}
function inferDocType(idStr, explicitType) {
  const up = String(explicitType || '').toUpperCase().trim();
  if (up === 'NID' || up === 'BRN') return up;
  const clean = String(idStr || '').replace(/\s+/g, '');
  if (clean.length === 10 || clean.length === 13) return 'NID';
  if (clean.length === 17) return 'BRN';
  return 'NID';
}

// NID check (v4.9.98)
// Transport changed in v4.9.130: validate a member's NID + DOB
// through the no-captcha e-Passport endpoint on
// the configured check proxy. Empty proxy address = the same-origin
// path (/__nid__/epassport, the dummy — if the dummy does not serve
// it, the result is unverifiable, never mismatch); a set address =
// <base>/api/nid/epassport. The panel sends only { nid, dob } with
// dob canonicalised to YYYY-MM-DD. (v4.9.131) A PASSED result's
// holder English + father/mother Bangla names are stored for the same
// portal-absolute name match/fill as BRN (English only — e-Passport
// returns no Bangla names). The server serializes e-Passport
// checks, so the panel also runs NID checks one at a time through a
// global queue (manual, batch, mid-stream and Universal Check share
// it) while BRN remains parallel. Verdicts live in the module-level
// nidCheckVerdicts Map keyed by cleaned NID, so they survive card
// re-renders; a stored verdict is re-shown when a card is rebuilt.
// Block ends at the end marker below (tests extract this whole block
// by marker).
// (v4.9.134) Tolerant identity-ID reader: manual/blank records can
// carry BOTH nid:'' and nid_or_brn:'' (typing fills nid_or_brn), and
// pulled/imported records may carry the number under brn_id. A blank
// or whitespace-only key must never shadow a filled one — the old
// ('nid' in record) choice read the blank nid and reported
// "NID needed" beside a filled number. Role precedence matches
// normalizeOutput's canonical keys (head nid first, member
// nid_or_brn first); unknown role reads nid_or_brn -> nid -> brn_id.
// Returns the raw filled value (checkIdNumber normalises digits).
function identityRecordId(record, isHead) {
  if (!record) return '';
  const isBrn = String(record.doc_type || '').toUpperCase().trim() === 'BRN';
  const keys = isBrn ? ['brn_id', 'nid_or_brn', 'nid']
    : (isHead ? ['nid', 'nid_or_brn', 'brn_id'] : ['nid_or_brn', 'nid', 'brn_id']);
  for (const k of keys) {
    const v = record[k];
    if (v !== undefined && v !== null && String(v).trim() !== '') return v;
  }
  return '';
}
// (v4.9.112) Proxy address for the NID/BRN check, remembered on the
// device (localStorage fc_pro_check_proxy), set in the Settings drawer.
// One helper builds every check URL so no call site keeps a hardcoded
// path: empty base = relative /__nid__/ + /__brn__/ (dummy), set base
// = <base>/api/nid/* + <base>/api/brn/*, trailing slash stripped.
let checkProxyBase = '';
try { checkProxyBase = (localStorage.getItem('fc_pro_check_proxy') || '').trim(); } catch (_) {}
function checkProxyUrl(kind, action) {
  const base = String(checkProxyBase || '').replace(/\/+$/, '');
  if (!base) return '/__' + kind + '__/' + action;
  // (v4.9.177) Never send identity checks to a plain-http remote
  // proxy; an invalid base falls back to same-origin dummy paths.
  if (typeof validateEndpointUrl === 'function' && !validateEndpointUrl(base).ok) return '/__' + kind + '__/' + action;
  return base + '/api/' + kind + '/' + action;
}
const nidCheckVerdicts = new Map();
// (v4.9.131) NID portal names (holder EN, parent BN) + match state,
// NID — the NID counterparts of brnPortalData / brnNamePicked /
// brnNameAi / brnNameNotes. They ride in the saved session so a
// stored-correct tap, batch skip and restore can fill/apply from
// stored data with no network call.
const nidNameNotes = new Map();
const nidPortalData = new Map();
const nidNamePicked = new Map();
const nidNameAi = new Map();
// (v4.9.125) Mid-stream checks still running, keyed 'nid|<id>' or
// 'brn|<id>' — the landing batches skip these, so a member is never
// checked twice at once. A key is removed when its check settles
// (see startMidstreamCheck); a settled check's verdict is in the
// maps above, which the batches already skip.
const midstreamCheckInFlight = new Set();
// (v4.9.130) NID availability is the toggle alone: the e-Passport
// POST itself reports not_configured / unauthorized / upstream as
// unverifiable, so there is no old captcha health probe to gate the
// button, batch, mid-stream check or Universal Check. Setting off =
// no button and no auto-check. The typeof-guard keeps this block
// runnable standalone (tests extract it by marker, without the
// toggle's let declaration).
function nidCheckAvailable() {
  return Promise.resolve(!(typeof nidCheckEnabled === 'undefined' || !nidCheckEnabled));
}
// (v4.9.130) Global NID queue: the e-Passport server serializes
// checks in-process, so the panel sends one NID POST at a time no
// matter which surface started it. The per-request timeout starts
// inside nidCheckPost when the fetch actually begins, so time spent
// waiting in this queue never counts against a queued member.
// nidCheckInFlight also joins overlapping checks for the same NID
// instead of sending a duplicate.
let nidCheckQueue = Promise.resolve();
const nidCheckInFlight = new Map();
function parseNidDob(rawDob) {
  const clean = toEnglishDigits(String(rawDob || '')).replace(/\[.*?\]/g, '').trim();
  if (!clean) return null;
  let dd = null, mm = null, yyyy = null;
  const dmy = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmy) { dd = Number(dmy[1]); mm = Number(dmy[2]); yyyy = Number(dmy[3]); }
  else {
    const ymd = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (!ymd) return null;
    yyyy = Number(ymd[1]); mm = Number(ymd[2]); dd = Number(ymd[3]);
  }
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31 || yyyy < 1900 || yyyy > 2099) return null;
  return { day: dd, month: mm, year: yyyy };
}
// (v4.9.153) Stored verdicts carry the dob they were checked with
// (YYYY-MM-DD): verdict maps are keyed by ID only, so without this
// a changed birth date + Check tap repainted the old verdict and
// never re-checked. Legacy verdicts without dob keep repainting.
function normalizeVerdictDob(dob) {
  const p = (dob && typeof dob === 'object') ? dob : parseNidDob(dob);
  if (!p || !p.day || !p.month || !p.year) return '';
  return p.year + '-' + String(p.month).padStart(2, '0') + '-' + String(p.day).padStart(2, '0');
}
function storedVerdictMatchesDob(stored, dob) {
  if (!stored || !stored.dob) return true;
  return normalizeVerdictDob(stored.dob) === normalizeVerdictDob(dob);
}
function classifyNidCheckResult(input) {
  const inp = input || {};
  if (inp.timedOut) return { verdict: 'unverifiable', reason: 'check timed out — try again' };
  const payload = inp.payload;
  const status = Number(inp.status || 0);
  if (status === 200) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return { verdict: 'unverifiable', reason: 'invalid response from e-Passport check' };
    }
    const result = payload.result;
    const resultStatus = result && typeof result === 'object' && !Array.isArray(result) && typeof result.status === 'string'
      ? result.status.trim().toUpperCase() : '';
    if (resultStatus === 'PASSED' && payload.ok === true) {
      // (v4.9.131) Name languages, verified live: fullName is the
      // holder's ENGLISH name; fatherFullName / motherFullName are
      // BANGLA names. No holder Bangla and no father/mother English
      // come back. dateOfBirth / placeOfBirth are not stored/used.
      const cleanName = (v) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '';
      return {
        verdict: 'correct', reason: '',
        data: {
          name_english: cleanName(result.fullName),
          father_bangla: cleanName(result.fatherFullName),
          mother_bangla: cleanName(result.motherFullName),
        },
      };
    }
    if (resultStatus && resultStatus !== 'PASSED' && payload.ok === false) {
      return { verdict: 'mismatch', reason: 'NID/DOB do not match' };
    }
    return { verdict: 'unverifiable', reason: 'invalid response from e-Passport check' };
  }
  const code = payload && typeof payload === 'object' ? String(payload.code || '').toLowerCase() : '';
  if (code === 'not_configured') return { verdict: 'unverifiable', reason: 'e-Passport check not configured' };
  if (status === 401 || code === 'unauthorized') return { verdict: 'unverifiable', reason: 'e-Passport check unauthorized' };
  if (status === 400) return { verdict: 'unverifiable', reason: 'invalid NID/DOB request' };
  if (status === 404) return { verdict: 'unverifiable', reason: 'e-Passport check unavailable' };
  if (status === 502 || code === 'upstream_error') return { verdict: 'unverifiable', reason: 'e-Passport service unreachable' };
  if (!status) return { verdict: 'unverifiable', reason: 'network error' };
  return { verdict: 'unverifiable', reason: 'e-Passport check unavailable' };
}
// (v4.9.105) A check must ALWAYS answer: the panel used to wait on
// the proxy with no timeout at all, so a stalled upstream or mobile
// connection left the card on "Checking…" for minutes with no
// verdict. 60s covers a slow-but-working network with margin; past
// it the check lands "timed out — try again" and the user can retry.
// For NID this timer starts only when the queued e-Passport POST
// actually begins (v4.9.130).
let NID_CHECK_TIMEOUT_MS = 60000;
async function nidCheckPost(url, body) {
  const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), NID_CHECK_TIMEOUT_MS) : null;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' },
        (typeof deviceAuthHeaders === 'function' ? deviceAuthHeaders() : {})),
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined,
    });
    const payload = await res.json().catch(() => null);
    return { httpOk: !!res.ok, status: res.status, payload };
  } catch (_) {
    // An abort is a timeout, not a network error — the user needs to
    // know the check timed out (and can be retried), not that the
    // network is down.
    if (ctrl && ctrl.signal.aborted) return { httpOk: false, status: 0, payload: null, timedOut: true };
    return { httpOk: false, status: 0, payload: null };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
function formatNidDobForEpassport(dob) {
  const pad = (n) => String(n).padStart(2, '0');
  return dob.year + '-' + pad(dob.month) + '-' + pad(dob.day);
}
async function checkNidViaEpassport(nid, dob) {
  const r = await nidCheckPost(checkProxyUrl('nid', 'epassport'), {
    nid,
    dob: formatNidDobForEpassport(dob),
  });
  return classifyNidCheckResult(r);
}
// Mobile-vs-NID check (v4.9.148, auto v4.9.149): Income Tax TIN
// endpoint via the check proxy — POST <base>/api/nid/mobile
// {nid, dob, mobile} with the device token (nidCheckPost adds it).
// Auto when the identity toggle is ON and NID+DOB+mobile complete;
// manual tap always works. Success names who the mobile/NID
// belongs to; a failure answer is invalid; anything else is
// couldn't verify, never invalid. Decided verdicts are stored by
// the exact triple and repainted with no repeat network call.
// (v4.9.162) The HEAD's mobile number is checked against the head
// NID and every member NID too — a member's own different mobile
// never replaces the head number for this check (own number is
// only a fallback when the head has none). BRN members are never
// mobile-checked: no line, no auto, no manual request.
// (v4.9.165) ONE summary result only, in the household number
// section: a SIM belongs to one person, so per-person
// not-registered lines are noise. Owner found -> only
// '✓ Mobile belongs to <name>'. No owner after every eligible
// check -> one not-registered summary. Any couldn't-verify with
// no owner -> one couldn't-verify summary (never not-registered).
// Checking is one compact line. Member cards carry nothing.
const mobileCheckVerdicts = new Map();
const mobileCheckInFlight = new Map();
const mobileCheckTimers = new Map();
let mobileCheckSummary = null;
function normalizeMobileForCheck(raw) {
  const digits = toEnglishDigits(String(raw || '')).replace(/\D+/g, '');
  if (/^8801[3-9]\d{8}$/.test(digits)) return '0' + digits.slice(3);
  if (/^01[3-9]\d{8}$/.test(digits)) return digits;
  return '';
}
function classifyMobileCheckResult(input) {
  const inp = input || {};
  if (inp.timedOut) return { verdict: 'unverifiable', text: "⚠ Couldn't verify — check timed out, try again" };
  const payload = inp.payload;
  const status = Number(inp.status || 0);
  if (status === 200 && payload && payload.ok === true && payload.success === true
      && typeof payload.name === 'string' && payload.name.trim()) {
    return { verdict: 'belongs', name: payload.name.trim(), text: '✓ Mobile belongs to ' + payload.name.trim() };
  }
  if (status === 200 && payload && payload.ok === true && payload.success === false) {
    const why = typeof payload.error === 'string' && payload.error.trim() ? payload.error.trim() : 'Invalid National ID (NID)';
    return { verdict: 'invalid', text: '✗ ' + why };
  }
  if (status === 401 || status === 403) return { verdict: 'unverifiable', text: "⚠ Couldn't verify — check unauthorized" };
  if (status === 404) return { verdict: 'unverifiable', text: "⚠ Couldn't verify — mobile check unavailable" };
  if (!status) return { verdict: 'unverifiable', text: "⚠ Couldn't verify — network error" };
  return { verdict: 'unverifiable', text: "⚠ Couldn't verify — try again" };
}
function setMobileVerdict(el, result) {
  if (!el) return;
  el.textContent = result.text || '';
  el.style.color = result.verdict === 'belongs' ? '#059669'
    : (result.verdict === 'invalid' ? 'var(--danger)'
    : (result.verdict === 'checking' ? 'var(--text-muted)' : '#d97706'));
}
function headMobileForCheck(data) {
  const head = data && data.head ? data.head
    : (typeof state !== 'undefined' && state.lastExtracted ? state.lastExtracted.head : null);
  return normalizeMobileForCheck(head && head.mobile_number);
}
function mobileCheckTriple(record, isHead, mobileOverride) {
  if (!record || String(record.doc_type || '').toUpperCase().trim() === 'BRN') return null;
  const chk = checkIdNumber(identityRecordId(record, !!isHead), record.dob, record.doc_type);
  if (!chk.value) return null;
  const dob = parseNidDob(record.dob);
  if (!dob) return null;
  // Member: head number wins over any own mobile_number.
  const mobile = normalizeMobileForCheck(mobileOverride)
    || (!isHead ? headMobileForCheck(null) : '')
    || normalizeMobileForCheck(record.mobile_number);
  if (!mobile) return null;
  const dobIso = formatNidDobForEpassport(dob);
  return { nid: chk.value, dob: dobIso, mobile, key: chk.value + '|' + dobIso + '|' + mobile };
}
function isBrnRecord(record) {
  return String((record && record.doc_type) || '').toUpperCase().trim() === 'BRN';
}
function mobileSummaryHeadMobile() {
  if (!mobileCheckSummary) return '';
  const headEntry = mobileCheckSummary.entries.find((e) => e.isHead);
  return normalizeMobileForCheck(headEntry && headEntry.record && headEntry.record.mobile_number);
}
function mobileSummaryTriple(entry) {
  return mobileCheckTriple(entry.record, entry.isHead, entry.isHead ? '' : mobileSummaryHeadMobile());
}
function mobileSummaryResult(entry) {
  if (!mobileCheckSummary) return null;
  const held = mobileCheckSummary.results.get(entry);
  if (!held) return null;
  const triple = mobileSummaryTriple(entry);
  // A result only counts for the exact triple it was checked
  // with; incomplete-record results (key '') count only while
  // the record is still incomplete.
  if (triple) return held.key === triple.key ? held.result : null;
  return held.key === '' ? held.result : null;
}
function renderMobileCheckSummary() {
  if (!mobileCheckSummary || !mobileCheckSummary.verdictEl) return;
  const entries = mobileCheckSummary.entries;
  // BRN entries never count, except a lone BRN head manually
  // checked (its couldn't-verify is the only possible answer).
  const active = entries.filter((e) => !isBrnRecord(e.record)
    || (mobileSummaryResult(e) && mobileSummaryResult(e).verdict === 'unverifiable'));
  const ownerEntry = active.find((e) => {
    const r = mobileSummaryResult(e);
    return r && r.verdict === 'belongs';
  });
  if (ownerEntry) {
    setMobileVerdict(mobileCheckSummary.verdictEl, mobileSummaryResult(ownerEntry));
    return;
  }
  const anyPending = active.some((e) => {
    // A landed result for this entry is final even though its
    // in-flight entry is cleared only after painting.
    if (mobileSummaryResult(e)) return false;
    const triple = mobileSummaryTriple(e);
    if (mobileCheckSummary.pending.has(e)) {
      const heldKey = mobileCheckSummary.pending.get(e);
      if (!triple || heldKey === triple.key) return true;
    }
    if (triple && mobileCheckInFlight.has(triple.key)) return true;
    if (triple && mobileCheckTimers.has(e.record)) return true;
    return false;
  });
  if (anyPending) {
    setMobileVerdict(mobileCheckSummary.verdictEl, { verdict: 'checking', text: 'Checking…' });
    return;
  }
  const anyUnverifiable = active.some((e) => {
    const r = mobileSummaryResult(e);
    return r && r.verdict === 'unverifiable';
  });
  if (anyUnverifiable) {
    setMobileVerdict(mobileCheckSummary.verdictEl,
      { verdict: 'unverifiable', text: "⚠ Couldn't verify — try again" });
    return;
  }
  const allInvalid = active.length > 0 && active.every((e) => {
    const r = mobileSummaryResult(e);
    return r && r.verdict === 'invalid';
  });
  if (allInvalid) {
    setMobileVerdict(mobileCheckSummary.verdictEl,
      { verdict: 'invalid', text: '✗ Mobile number not registered to any checked NID' });
    return;
  }
  setMobileVerdict(mobileCheckSummary.verdictEl, { verdict: '', text: '' });
}
function mobileSummaryEntriesFor(record, isHead) {
  if (!mobileCheckSummary) return [];
  return mobileCheckSummary.entries.filter((e) => e.record === record && !!e.isHead === !!isHead);
}
function markMobileSummaryPending(record, isHead, mobileOverride) {
  const entries = mobileSummaryEntriesFor(record, isHead);
  if (!entries.length) return false;
  entries.forEach((e) => {
    const triple = mobileCheckTriple(record, isHead, mobileOverride);
    mobileCheckSummary.pending.set(e, triple ? triple.key : '');
  });
  renderMobileCheckSummary();
  return true;
}
function recordMobileSummaryResult(record, isHead, result, key) {
  const entries = mobileSummaryEntriesFor(record, isHead);
  if (!entries.length) return false;
  entries.forEach((e) => {
    mobileCheckSummary.pending.delete(e);
    mobileCheckSummary.results.set(e, { result, key: key || '' });
  });
  renderMobileCheckSummary();
  return true;
}
async function checkSingleMobile(record, verdictEl, isHead, mobileOverride) {
  const triple0 = mobileCheckTriple(record, isHead, mobileOverride);
  const done = (result) => {
    if (!recordMobileSummaryResult(record, isHead, result, triple0 ? triple0.key : '')) {
      setMobileVerdict(verdictEl, result);
    }
    return result;
  };
  if (!record) return done({ verdict: 'unverifiable', text: "⚠ Couldn't verify — no record" });
  if (isBrnRecord(record)) {
    return done({ verdict: 'unverifiable', text: "⚠ Couldn't verify — birth certificate, not NID" });
  }
  const chk = checkIdNumber(identityRecordId(record, !!isHead), record.dob, record.doc_type);
  if (!chk.value) return done({ verdict: 'unverifiable', text: "⚠ Couldn't verify — NID needed" });
  const dob = parseNidDob(record.dob);
  if (!dob) return done({ verdict: 'unverifiable', text: "⚠ Couldn't verify — DOB needed" });
  const triple = triple0;
  const mobile = triple ? triple.mobile : '';
  if (!mobile) return done({ verdict: 'unverifiable', text: "⚠ Couldn't verify — valid mobile needed" });
  const stored = triple && mobileCheckVerdicts.get(triple.key);
  if (stored && (stored.verdict === 'belongs' || stored.verdict === 'invalid')) return done(stored);
  if (!markMobileSummaryPending(record, isHead, mobileOverride) && verdictEl) {
    setMobileVerdict(verdictEl, { verdict: 'checking', text: 'Checking…' });
  }
  const existing = triple && mobileCheckInFlight.get(triple.key);
  if (existing) return done(await existing);
  const task = (async () => {
    const r = await nidCheckPost(checkProxyUrl('nid', 'mobile'), {
      nid: chk.value,
      dob: formatNidDobForEpassport(dob),
      mobile,
    });
    const out = classifyMobileCheckResult(r);
    if (triple && (out.verdict === 'belongs' || out.verdict === 'invalid')) {
      mobileCheckVerdicts.set(triple.key, out);
      if (typeof saveSessionState === 'function') saveSessionState();
    }
    return out;
  })();
  if (triple) mobileCheckInFlight.set(triple.key, task);
  try { return done(await task); }
  finally { if (triple && mobileCheckInFlight.get(triple.key) === task) mobileCheckInFlight.delete(triple.key); }
}
async function runMobileBatchCheck(data) {
  if (typeof nidCheckEnabled === 'undefined' || !nidCheckEnabled) return [];
  const headMobile = headMobileForCheck(data);
  const people = [];
  if (data && data.head) people.push({ record: data.head, isHead: true, mobile: headMobile });
  if (data && Array.isArray(data.family_members)) data.family_members.forEach((m) => people.push({ record: m, isHead: false, mobile: headMobile }));
  const jobs = people.filter((p) => mobileCheckTriple(p.record, p.isHead, p.mobile))
    .map((p) => checkSingleMobile(p.record, null, p.isHead, p.mobile));
  return Promise.all(jobs);
}
function scheduleMobileAutoCheck(record, isHead, mobileOverride) {
  if (typeof nidCheckEnabled === 'undefined' || !nidCheckEnabled) return;
  // Typed head mobile/NID/DOB: member checks use the head number,
  // so reschedule every member too (per-record debounce + stored/
  // in-flight dedupe keep this from becoming a duplicate storm).
  if (isHead && typeof state !== 'undefined' && state.lastExtracted
      && Array.isArray(state.lastExtracted.family_members)) {
    const headMobile = normalizeMobileForCheck(record && record.mobile_number);
    state.lastExtracted.family_members.forEach((m) => scheduleMobileAutoCheck(m, false, headMobile));
  }
  if (!mobileCheckTriple(record, isHead, mobileOverride)) return;
  markMobileSummaryPending(record, isHead, mobileOverride);
  const prev = mobileCheckTimers.get(record);
  if (prev) clearTimeout(prev);
  mobileCheckTimers.set(record, setTimeout(() => {
    mobileCheckTimers.delete(record);
    if (typeof nidCheckEnabled !== 'undefined' && nidCheckEnabled) {
      void checkSingleMobile(record, null, isHead, mobileOverride);
    } else {
      mobileSummaryEntriesFor(record, isHead).forEach((e) => mobileCheckSummary.pending.delete(e));
      renderMobileCheckSummary();
    }
  }, 800));
}
// Manual Check Mobile (v4.9.165): the one button in the household
// number section checks the head number against the head NID and
// every member NID. BRN members are skipped outright (no request).
// Only the single summary result shows. Works with the auto
// toggle OFF, like the old per-card button.
async function runMobileManualCheck(entries) {
  const headEntry = entries.find((e) => e.isHead);
  const headMobile = normalizeMobileForCheck(headEntry && headEntry.record && headEntry.record.mobile_number);
  const eligible = entries.filter((e) => !isBrnRecord(e.record));
  const toRun = eligible.length ? eligible : entries;
  const jobs = toRun.map((e) => checkSingleMobile(e.record, null, e.isHead, headMobile));
  return Promise.all(jobs);
}
// Household number section (v4.9.165): ONE summary row with the
// one Check Mobile button. Stored verdicts repaint into the
// single result; otherwise the auto check is scheduled exactly
// as before (toggle/dedupe unchanged).
function createMobileCheckRows(headRecord, members) {
  const entries = [{ record: headRecord, isHead: true }];
  (Array.isArray(members) ? members : []).forEach((m) => {
    if (isBrnRecord(m)) return;
    entries.push({ record: m, isHead: false });
  });
  const row = document.createElement('div');
  row.className = 'record-row';
  row.style.gridTemplateColumns = '105px 1fr auto';
  row.dataset.mobileCheckRow = '1';
  const kEl = document.createElement('span');
  kEl.className = 'row-key';
  kEl.textContent = 'Mobile check';
  kEl.title = 'Mobile check';
  kEl.style.overflowWrap = 'anywhere';
  const verdictEl = document.createElement('span');
  verdictEl.dataset.mobileVerdict = '1';
  verdictEl.style.cssText = 'font-size:12px; font-weight:600; align-self:center;';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-xs';
  btn.dataset.mobileCheckBtn = '1';
  btn.textContent = 'Check Mobile';
  btn.title = 'Check the head mobile number against the head NID and every member NID + DOB (Income Tax TIN register)';
  btn.style.cssText = 'padding:2px 7px; font-size:10px; background:var(--accent-soft); color:var(--accent); border:1px solid var(--accent);';
  btn.addEventListener('click', () => runMobileManualCheck(entries));
  row.append(kEl, verdictEl, btn);
  mobileCheckSummary = { entries, verdictEl, results: new Map(), pending: new Map() };
  const headMobile = normalizeMobileForCheck(headRecord && headRecord.mobile_number);
  entries.forEach((entry) => {
    const triple = mobileCheckTriple(entry.record, entry.isHead, entry.isHead ? '' : headMobile);
    const stored = triple && mobileCheckVerdicts.get(triple.key);
    if (stored) mobileCheckSummary.results.set(entry, { result: stored, key: triple.key });
    else scheduleMobileAutoCheck(entry.record, entry.isHead, entry.isHead ? '' : headMobile);
  });
  renderMobileCheckSummary();
  return [row];
}
async function guessBrnCaptcha(sessionId) {
  // BRN only (v4.9.130): the OCR read is its own call — start
  // returns the image at once, and the panel fires this in parallel
  // so a slow AI never blocks a manual answer. Never rejects: a
  // failed guess is { guess: '', ocrError } and the panel says why.
  const r = await nidCheckPost(checkProxyUrl('brn', 'guess'), { session_id: sessionId });
  if (r.timedOut) return { guess: '', ocrError: 'timeout', question: '' };
  if (!r.httpOk || !r.payload || r.payload.ok !== true) return { guess: '', ocrError: 'failed', question: '' };
  return { guess: r.payload.captcha_guess || '', ocrError: r.payload.ocr_error || '', question: r.payload.captcha_question || '' };
}
function nidVerdictText(verdict, reason) {
  if (verdict === 'checking') return 'Checking…';
  if (verdict === 'correct') return '✓ NID correct';
  if (verdict === 'mismatch') return '✗ NID/DOB mismatch';
  return '⚠ Couldn\'t verify — ' + (reason || 'try again');
}
function setNidVerdict(cardEl, nid, verdict, reason, dob) {
  const key = String(nid || '').replace(/\s+/g, '');
  // (v4.9.131) A name note/pickers only belong to a correct NID+DOB:
  // checking / mismatch / unverifiable clears stale NID name state
  // (never the BRN state — the kinds are separate).
  if (verdict !== 'correct' && key) {
    if (typeof setIdentityNameNote === 'function') setIdentityNameNote('nid', cardEl, key, '');
    if (typeof clearIdentityNamePickers === 'function') clearIdentityNamePickers('nid', cardEl, key);
  }
  if (verdict !== 'checking' && key) {
    const prevNid = nidCheckVerdicts.get(key);
    nidCheckVerdicts.set(key, { verdict, reason: reason || '', dob: normalizeVerdictDob(dob) || (prevNid && prevNid.dob) || '' });
    // (v4.9.103) A final verdict is saved into the session at once, so
    // a close + reopen restores it instead of showing a blank card.
    // typeof-guard: this block also runs standalone in tests, where
    // saveSessionState does not exist.
    if (typeof saveSessionState === 'function') saveSessionState();
  }
  if (!cardEl || !cardEl.querySelector) return;
  // (v4.9.103) The header "Checking…" beside the Check button mirrors
  // the running state; it hides on the final verdict (the verdict by
  // the number stays).
  const statusEl = cardEl.querySelector('[data-check-status="1"]');
  if (statusEl) {
    statusEl.style.display = verdict === 'checking' ? '' : 'none';
    if (verdict === 'checking') statusEl.textContent = 'Checking…';
  }
  const span = cardEl.querySelector('[data-nid-verdict="1"]');
  if (!span) return;
  span.textContent = nidVerdictText(verdict, reason);
  span.style.color = verdict === 'correct' ? '#059669' : (verdict === 'mismatch' ? 'var(--danger)' : (verdict === 'checking' ? 'var(--text-muted)' : '#d97706'));
}
function findNidCardForRecord(record, isHead, idx) {
  if (typeof document === 'undefined' || !document.querySelectorAll) return null;
  const cards = document.querySelectorAll('.record-card');
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    if (!c || !c.dataset) continue;
    if (isHead && c.dataset.head) return c;
    if (!isHead && c.dataset.memberIdx !== undefined && Number(c.dataset.memberIdx) === idx) return c;
  }
  return null;
}

async function checkSingleNid(record, cardEl, opts) {
  opts = opts || {};
  if (!record) return { verdict: 'unverifiable', reason: 'no record' };
  if (String(record.doc_type || '').toUpperCase().trim() === 'BRN') {
    setNidVerdict(cardEl, '', 'unverifiable', 'birth certificate, not NID');
    return { verdict: 'unverifiable', reason: 'birth certificate, not NID' };
  }
  const chk = checkIdNumber(identityRecordId(record, typeof opts.isHead === 'boolean' ? opts.isHead
    : !!(cardEl && cardEl.dataset && cardEl.dataset.head)
      || (typeof state !== 'undefined' && state && state.lastExtracted && state.lastExtracted.head === record)), record.dob, record.doc_type);
  if (!chk.ok) {
    setNidVerdict(cardEl, '', 'unverifiable', chk.warning || 'NID needed');
    return { verdict: 'unverifiable', reason: chk.warning || 'NID needed' };
  }
  const dob = parseNidDob(record.dob);
  if (!dob) {
    setNidVerdict(cardEl, chk.value, 'unverifiable', 'DOB needed');
    return { verdict: 'unverifiable', reason: 'DOB needed' };
  }
  const nid = chk.value;
  const isHead = typeof opts.isHead === 'boolean' ? opts.isHead
    : !!(cardEl && cardEl.dataset && cardEl.dataset.head)
      || (typeof state !== 'undefined' && state && state.lastExtracted && state.lastExtracted.head === record);
  const applyOpts = { manual: !!opts.manual, isHead: !!isHead, storeOnly: !!opts.storeOnly };
  const applyOut = (out) => {
    if (out && out.verdict === 'correct' && typeof applyNidNameCheck === 'function') {
      applyNidNameCheck(record, cardEl, nid, out, applyOpts);
    }
    return out;
  };
  // (v4.9.117) Manual tap on a member with a stored verdict just
  // shows that verdict — no fresh e-Passport call. The batch already
  // skips verdicted members (v4.9.103); the manual tap forced a
  // fresh check until now. A failed ('couldn't verify') verdict
  // still re-checks: there is nothing good stored.
  // (v4.9.131) A stored correct WITH portal names fills/applies
  // from stored data on the tap (zero network). A stored correct
  // WITHOUT portal names (checked under v4.9.130, which discarded
  // them) fresh-checks once on a MANUAL tap so Check can fill/match
  // names; batch/auto paths never network-check it.
  const storedNid = nidCheckVerdicts.get(nid);
  if (storedNid && storedVerdictMatchesDob(storedNid, dob) && (storedNid.verdict === 'correct' || storedNid.verdict === 'mismatch' || storedNid.verdict === 'not_found')) {
    if (storedNid.verdict !== 'correct') {
      setNidVerdict(cardEl, nid, storedNid.verdict, storedNid.reason);
      return { verdict: storedNid.verdict, reason: storedNid.reason };
    }
    const storedPortal = (typeof nidPortalData !== 'undefined') ? nidPortalData.get(nid) : null;
    const storedHasNames = !!storedPortal && ['name_english', 'father_bangla', 'mother_bangla'].some((f) => String(storedPortal[f] || '').trim());
    if (storedHasNames || !opts.manual) {
      setNidVerdict(cardEl, nid, storedNid.verdict, storedNid.reason);
      if (storedHasNames) applyOut({ verdict: 'correct', reason: '', data: storedPortal });
      return { verdict: storedNid.verdict, reason: storedNid.reason };
    }
    // Manual tap, stored correct, no names: fall through to one
    // fresh e-Passport check to fetch the names.
  }
  setNidVerdict(cardEl, nid, 'checking', '');
  // Join an overlapping check for the same NID instead of sending a
  // duplicate; this card still shows Checking… and paints/applies
  // the final result when the shared check settles.
  const existing = nidCheckInFlight.get(nid + '|' + normalizeVerdictDob(dob));
  if (existing) {
    const joined = await existing;
    setNidVerdict(cardEl, nid, joined.verdict, joined.reason, dob);
    return applyOut(joined);
  }
  const task = nidCheckQueue.then(async () => {
    // Another surface may have stored a final verdict while this
    // check waited (the in-flight map normally prevents that); never
    // send a second POST for an already-decided NID — except the
    // manual stored-correct-without-names case above, which exists
    // precisely to fetch the names once.
    const queuedStored = nidCheckVerdicts.get(nid);
    if (queuedStored && storedVerdictMatchesDob(queuedStored, dob) && (queuedStored.verdict === 'correct' || queuedStored.verdict === 'mismatch' || queuedStored.verdict === 'not_found')) {
      if (queuedStored.verdict !== 'correct') return { verdict: queuedStored.verdict, reason: queuedStored.reason };
      const queuedPortal = (typeof nidPortalData !== 'undefined') ? nidPortalData.get(nid) : null;
      const queuedHasNames = !!queuedPortal && ['name_english', 'father_bangla', 'mother_bangla'].some((f) => String(queuedPortal[f] || '').trim());
      if (queuedHasNames) return { verdict: 'correct', reason: '', data: queuedPortal };
      if (!opts.manual) return { verdict: queuedStored.verdict, reason: queuedStored.reason };
    }
    const freshOut = await checkNidViaEpassport(nid, dob);
    // (v4.9.136) Completed fresh identity check (correct/mismatch/
    // not-found — never a stored repaint, never couldn't-verify).
    if (freshOut && (freshOut.verdict === 'correct' || freshOut.verdict === 'mismatch' || freshOut.verdict === 'not_found')
      && typeof deviceRecordEvent === 'function') {
      void deviceRecordEvent('identity_check');
    }
    return freshOut;
  });
  nidCheckInFlight.set(nid + '|' + normalizeVerdictDob(dob), task);
  nidCheckQueue = task.catch(() => {});
  try {
    const out = await task;
    setNidVerdict(cardEl, nid, out.verdict, out.reason, dob);
    const applied = applyOut(out);
    return applied;
  } finally {
    if (nidCheckInFlight.get(nid + '|' + normalizeVerdictDob(dob)) === task) nidCheckInFlight.delete(nid + '|' + normalizeVerdictDob(dob));
  }
}
async function runNidBatchCheck(data, findCard) {
  // (v4.9.99) Setting off = no auto-check; the landing is not even
  // marked done, so turning the setting on later still checks.
  // typeof-guard: see nidCheckAvailable.
  if (typeof nidCheckEnabled === 'undefined' || !nidCheckEnabled) return [];
  const st = (typeof state !== 'undefined') ? state : null;
  const landing = st ? (st._nidAutoCheckLanding || 0) : 0;
  if (st && st._nidAutoCheckDoneLanding === landing) return [];
  if (st) st._nidAutoCheckDoneLanding = landing;
  if (!(await nidCheckAvailable())) return [];
  // (v4.9.131) Head NID is checked everywhere: the head joins the
  // NID batch (extraction landing, restore, toggle-on, Universal
  // Check). A head BRN is filtered out by the doc-type check below
  // — head BRN stays manual-New-Form only.
  const people = [];
  if (data && data.head) people.push({ record: data.head, isHead: true, idx: -1 });
  if (data && Array.isArray(data.family_members)) data.family_members.forEach((m, i) => people.push({ record: m, isHead: false, idx: i }));
  let started = 0;
  const jobs = people.map(async (p) => {
    const rec = p.record;
    if (String(rec.doc_type || '').toUpperCase().trim() === 'BRN') return null;
    const chk = checkIdNumber(identityRecordId(rec, p.isHead), rec.dob, rec.doc_type);
    if (!chk.ok || !chk.value) return null;
    const dob = parseNidDob(rec.dob);
    if (!dob) return null;
    const nid = chk.value;
    // (v4.9.103) Already verdicted (restored from the saved session) —
    // do not re-check: the card already shows it, and a transient
    // NID-site failure must not overwrite a good verdict. A manual
    // Check tap shows the stored verdict too (v4.9.117) — no fresh
    // check for a stored correct/mismatch/not_found.
    // (v4.9.125) Or a mid-stream check for this NID is still
    // running — it lands its verdict in the map when it settles,
    // and the settle repaint puts it on the card; a second check
    // here would duplicate the same member.
    if ((nidCheckVerdicts.has(nid) && storedVerdictMatchesDob(nidCheckVerdicts.get(nid), dob)) || (typeof midstreamCheckInFlight !== 'undefined' && midstreamCheckInFlight.has('nid|' + nid + '|' + normalizeVerdictDob(dob)))) {
      // (v4.9.131) Stored-verdict skip repaints and fills/applies
      // stored portal names with no network, like the BRN skip.
      // In-flight members are untouched: their settle repaint owns
      // the card.
      if (nidCheckVerdicts.has(nid) && storedVerdictMatchesDob(nidCheckVerdicts.get(nid), dob)) {
        const stored = nidCheckVerdicts.get(nid);
        const cardEl = (typeof findCard === 'function') ? findCard(rec, p.isHead, p.idx) : findNidCardForRecord(rec, p.isHead, p.idx);
        if (stored) setNidVerdict(cardEl, nid, stored.verdict, stored.reason);
        const portal = (typeof nidPortalData !== 'undefined') ? nidPortalData.get(nid) : null;
        if (stored && stored.verdict === 'correct' && portal && typeof applyNidNameCheck === 'function') {
          applyNidNameCheck(rec, cardEl, nid, { verdict: 'correct', reason: '', data: portal }, { manual: false, isHead: p.isHead });
        }
      }
      return null;
    }
    const cardEl = (typeof findCard === 'function') ? findCard(rec, p.isHead, p.idx) : findNidCardForRecord(rec, p.isHead, p.idx);
    // (v4.9.101) Show the card is being checked while its check runs
    // or waits in the global e-Passport queue (v4.9.130) — before
    // this the batch went straight from blank to the final verdict
    // and nothing said a check was running. Jobs are created together
    // so every queued member shows Checking… at once, while the
    // queue sends only one NID POST at a time.
    setNidVerdict(cardEl, nid, 'checking', '');
    started++;
    const out = await checkSingleNid(rec, cardEl, { manual: false, isHead: p.isHead });
    return { nid, verdict: out.verdict, reason: out.reason, superseded: !!out.superseded };
  });
  identityCheckTrackStart(started, landing);
  const results = await Promise.all(jobs);
  const checked = results.filter(Boolean);
  if (started > 0) identityCheckTrackFinish(checked, landing);
  return checked;
}

// BENEFIT_CHECK_START
// Benefit check (v4.9.183, manual visible v4.9.186): head + ALL members with NID/BRN+DOB via
// bhata halnagad eligibility preview (no token). Panel origin is
// GitHub Pages, so the request goes through the bookmarklet/injector
// bridge on the bhata page (CORS); direct fetch is the fallback
// (dummy / bridge absent). beneficiary_id = benefit YES even on
// HTTP 422 gender_not_female / can_offer_migrate false;
// application_id only = applied, not receiving.
const benefitVerdicts = new Map();
const benefitCheckInFlight = new Map();
const benefitBridgePending = new Map();
let benefitBridgeSeq = 0;
const BENEFIT_CARD_KEYWORDS = [
  [/উপবৃত্তি|শিক্ষা|scholarship|stipend|education/i, 168],
  [/বয়স্ক|বয়স্ক|বিধবা|প্রতিবন্ধী|প্রতিবন্ধিতা|অক্ষম|গর্ভবতী|মাতৃত্ব|old[ -]?age|widow|disabilit|disabled|elderly|pregnant|senior citizen|maternity/i, 162],
  [/ভিজিডি|ভিজিএফ|\bvgd\b|\bvgf\b/i, 163],
  [/রেশন|ration/i, 164],
  [/সার|fertilizer/i, 165],
  [/টিসিবি|\btcb\b/i, 166],
  [/মুক্তিযোদ্ধা|muktijoddha|freedom fighter/i, 167],
  [/প্রবাসী|migrant/i, 169],
  [/পেনশন|pension/i, 170],
  [/কৃষি|agricultur/i, 171],
  [/মৎস্য|মৎস্যজীবী|fisher/i, 172],
];
function benefitCardId(programText) {
  const s = String(programText || '');
  if (!s.trim()) return 0;
  for (const [re, id] of BENEFIT_CARD_KEYWORDS) if (re.test(s)) return id;
  return 0;
}
const BENEFICIARY_STATUS_LABELS = { 1: 'Active', 2: 'Inactive', 3: 'Waiting', 4: 'Deleted' };
const APPLICATION_STATUS_LABELS = { 0: 'Not Selected', 1: 'Forwarded', 2: 'Approved', 3: 'Waiting', 4: 'Rejected', 5: 'Recommendation' };
function benefitStatusLabel(source, code) {
  if (code === null || code === undefined || code === '') return '';
  const n = Number(code);
  if (!Number.isFinite(n)) return '';
  return (source === 'application' ? APPLICATION_STATUS_LABELS : BENEFICIARY_STATUS_LABELS)[n] || ('Status ' + n);
}
function classifyBenefitResult(input) {
  const inp = input || {};
  const payload = (inp.payload && typeof inp.payload === 'object' && !Array.isArray(inp.payload)) ? inp.payload : null;
  if (!payload) return { verdict: 'unverifiable', program: '', cardId: 0, isDisability: false };
  const cp = payload.current_program;
  const programBn = cp && typeof cp === 'object' ? String(cp.name_bn || '') : '';
  const programEn = cp && typeof cp === 'object' ? String(cp.name_en || '') : (typeof cp === 'string' ? cp : '');
  const program = (programBn || programEn).trim();
  const mainId = Number(payload.main_program_id || (cp && typeof cp === 'object' ? cp.id : 0) || 0);
  const rawStatus = cp && typeof cp === 'object' ? cp.status : null;
  const statusCode = (rawStatus === null || rawStatus === undefined || rawStatus === '')
    ? null : Number(rawStatus);
  const isDisabilityProgram = mainId === 3 || /প্রতিবন্ধী|প্রতিবন্ধিতা|অক্ষম|disabilit|disabled/i.test(programBn + ' ' + programEn);
  const cardId = benefitCardId(programBn + ' ' + programEn) || (isDisabilityProgram ? 162 : 0);
  if (payload.beneficiary_id || payload.migrate_source === 'beneficiary') {
    // (v4.9.250) Only Active (1) is receiving. Inactive/Waiting/
    // Deleted do not count. Missing status keeps legacy benefit
    // behaviour (older confirmed payloads carry no status).
    if (statusCode !== null && statusCode !== 1) {
      return { verdict: 'not_receiving', program, programEn, cardId: 0,
        isDisability: false, mainProgramId: mainId,
        statusCode, statusLabel: benefitStatusLabel('beneficiary', statusCode),
        statusSource: 'beneficiary' };
    }
    return { verdict: 'benefit', program, programEn, cardId,
      isDisability: isDisabilityProgram, mainProgramId: mainId,
      statusCode, statusLabel: benefitStatusLabel('beneficiary', statusCode),
      statusSource: 'beneficiary' };
  }
  const errCodes = Array.isArray(payload.errors) ? payload.errors.map(e => e && e.code) : [];
  if (errCodes.includes('application_missing')) {
    return { verdict: 'none', program, programEn, cardId: 0, isDisability: false, mainProgramId: mainId };
  }
  if (payload.application_id || payload.migrate_source === 'application' || payload.can_offer_migrate) {
    return { verdict: 'application', program, programEn, cardId: 0,
      isDisability: false, mainProgramId: mainId,
      statusCode, statusLabel: benefitStatusLabel('application', statusCode),
      statusSource: 'application' };
  }
  if (Number(inp.status || 0) === 200 || Number(inp.status || 0) === 422) {
    return { verdict: 'none', program, programEn, cardId: 0, isDisability: false, mainProgramId: mainId };
  }
  return { verdict: 'unverifiable', program, programEn, cardId: 0, isDisability: false, mainProgramId: mainId };
}
function stampBenefitStatus(rec, result) {
  if (!rec || !result) return;
  rec.benefit_status_code = result.statusCode ?? null;
  rec.benefit_status_label = result.statusLabel || '';
  rec.benefit_status_source = result.statusSource || '';
  rec.benefit_status_program = result.program || '';
}
function applyBenefitToRecord(rec, result) {
  if (!rec || !result || result.verdict !== 'benefit') return false;
  stampBenefitStatus(rec, result);
  rec.benefit_program = result.program || '';
  rec.benefit_card_id = Number(result.cardId || 0)
    || benefitAutoCardIdFromProgram(rec.benefit_program)
    || (result.isDisability ? 162 : 0);
  rec.benefit_is_disability = !!result.isDisability;
  const handSsnpNo = rec.ssnp_explicit === true && Number(rec.is_ssnp_covered) === 0;
  if (!handSsnpNo) {
    rec.is_ssnp_covered = 1;
    rec.ssnp_explicit = true;
    rec.benefit_ssnp_auto = true;
  } else if (rec.benefit_card_id) {
    rec.benefit_card_hand_deselected = Number(rec.benefit_card_id);
  }
  sanitizeBenefitCards(rec, { autoCardId: Number(rec.benefit_card_id || 0), benefitEvidence: true });
  if (!handSsnpNo && typeof syncDssFromGovCards === 'function'
      && syncDssFromGovCards(rec)) rec.benefit_dss_auto = true;
  if (result.isDisability) {
    if (!(rec.disabled_explicit === true && Number(rec.is_disabled) === 0)) rec.is_disabled = 1;
    if (!(rec.health_explicit === true && Number(rec.health_condition_id) !== 206)) rec.health_condition_id = 206;
  }
  return true;
}
// Definitive non-receiving verdict: clear only auto SSNP/card/DSS.
// Strong-proof/hand/pulled cards, hand SSNP Yes and hand DSS Yes
// stand. Legacy auto is inferred from auto card/source/evidence.
function clearAutoBenefitCard(rec) {
  if (!rec) return;
  const sources = (rec.facilities_card_sources && typeof rec.facilities_card_sources === 'object')
    ? rec.facilities_card_sources : {};
  const proof = (typeof strongBenefitCardProof === 'function') ? strongBenefitCardProof(rec) : {};
  const hadAutoCard = Number(rec.benefit_auto_card_id || 0) > 0
    || Object.values(sources).includes('auto');
  const hadEvidence = hadAutoCard || !!rec.benefit_program
    || !!rec.benefit_status_program
    || Number(rec.benefit_card_id || 0) > 0;
  const autoSsnp = rec.benefit_ssnp_auto === true
    || (rec.benefit_ssnp_auto !== false && hadEvidence);
  const autoDss = rec.benefit_dss_auto === true
    || (rec.benefit_dss_auto !== false && hadEvidence
      && (Number(rec.benefit_card_id || rec.benefit_auto_card_id || 0) === 162
        || (Array.isArray(rec.facilities_ids) && rec.facilities_ids.map(Number).includes(162))));
  sanitizeBenefitCards(rec, { clearAuto: true });
  const kept = Array.isArray(rec.facilities_ids) ? rec.facilities_ids.map(Number) : [];
  const keptHandCard = kept.some(id => proof[String(id)]
    || sources[String(id)] === 'hand' || sources[String(id)] === 'pulled');
  if (keptHandCard) {
    rec.is_ssnp_covered = 1; rec.ssnp_explicit = true;
  } else if (autoSsnp && Number(rec.is_ssnp_covered) === 1) {
    rec.is_ssnp_covered = 0; rec.ssnp_explicit = true;
  }
  rec.benefit_ssnp_auto = false;
  if (!(keptHandCard && kept.includes(162)) && autoDss
      && Number(rec.is_dss_training_or_financial_benefit) === 1) {
    rec.is_dss_training_or_financial_benefit = 0;
    rec.dss_explicit = true;
  }
  rec.benefit_dss_auto = false;
}
function settleBenefitRecord(record, out) {
  if (!record || !out) return out;
  if (out.verdict === 'none' || out.verdict === 'application'
      || out.verdict === 'not_receiving') {
    record.benefit_program = ''; record.benefit_card_id = 0;
    record.benefit_is_disability = false;
    if (out.verdict === 'none') {
      record.benefit_status_code = null; record.benefit_status_label = '';
      record.benefit_status_source = ''; record.benefit_status_program = '';
    } else stampBenefitStatus(record, out);
    clearAutoBenefitCard(record);
  }
  applyBenefitToRecord(record, out);
  return out;
}

// (v4.9.244) Selected Govt Cards must be unmistakable in both
// themes: native multi-select highlighting alone was invisible on
// the tablet (first three rows merely looked selected). Paint the
// exact record ids with a checkmark + accent highlight; unselected
// rows keep their plain label. Called on build, change and every
// benefit-note DOM sync, so display always mirrors the record.
function paintGovCardSelect(selectEl, ids) {
  if (!selectEl || !selectEl.options) return;
  const wanted = new Set((Array.isArray(ids) ? ids : []).map(v => String(Number(v))));
  Array.from(selectEl.options).forEach(o => {
    const base = o.dataset && o.dataset.baseLabel
      ? o.dataset.baseLabel : String(o.textContent || '').replace(/^✓\s*/, '');
    if (o.dataset) o.dataset.baseLabel = base;
    const selected = wanted.has(String(Number(o.value)));
    o.selected = selected;
    o.textContent = (selected ? '✓ ' : '') + base;
    if (o.dataset) o.dataset.selected = selected ? '1' : '0';
    if (o.style) {
      o.style.background = selected ? 'var(--accent)' : '';
      o.style.color = selected ? '#ffffff' : '';
      o.style.fontWeight = selected ? '800' : '';
    }
  });
  if (selectEl.dataset) selectEl.dataset.selectedIds = [...wanted].join(',');
}
function syncBenefitCardDom(cardEl, rec) {
  if (!cardEl || !rec || !cardEl.querySelector) return;
  const setSel = (field, val) => {
    const s = cardEl.querySelector('[data-field="' + field + '"]');
    if (s && val !== undefined && val !== null) s.value = String(val);
    return s;
  };
  setSel('is_ssnp_covered', rec.is_ssnp_covered);
  setSel('is_dss_training_or_financial_benefit', rec.is_dss_training_or_financial_benefit);
  setSel('is_disabled', rec.is_disabled);
  setSel('health_condition_id', rec.health_condition_id);
  const fac = cardEl.querySelector('[data-field="facilities_ids"]');
  if (fac) {
    const ids = (Array.isArray(rec.facilities_ids) ? rec.facilities_ids : []).map(Number);
    paintGovCardSelect(fac, ids);
    const row = fac.closest ? fac.closest('.record-row') : null;
    if (row) row.style.display = Number(rec.is_ssnp_covered) === 1 ? '' : 'none';
  }
}
function paintBenefitNote(cardEl, rec, result, opts) {
  if (!cardEl || typeof document === 'undefined' || !document.createElement) return;
  // (v4.9.239) Sanitize + DOM sync on EVERY paint path, before any
  // return: a restored/open card can never show a grown list, and
  // the select always mirrors the record (no stale DOM extras for
  // a later change event to launder into hand cards).
  const fpBeforePaintSanitize = (rec && typeof state !== 'undefined' && state
      && state.lastExtracted && rec === state.lastExtracted.head
      && typeof halnagadAutoStartToken !== 'undefined' && halnagadAutoStartToken
      && typeof halnagadPayloadFingerprint === 'function')
    ? halnagadPayloadFingerprint(state.lastExtracted) : '';
  if (rec && typeof sanitizeBenefitCards === 'function'
      && sanitizeBenefitCards(rec)
      && typeof saveSessionState === 'function') {
    try { saveSessionState(); } catch (_) {}
  }
  if (fpBeforePaintSanitize
      && typeof refreshHalnagadAutoStartFingerprint === 'function') {
    refreshHalnagadAutoStartFingerprint(fpBeforePaintSanitize);
  }
  syncBenefitCardDom(cardEl, rec);
  // (v4.9.237) Benefit flips Disabled Yes AFTER the card rendered
  // (type row hidden then) — refresh the type row on EVERY paint
  // path, including checking/none/render-time, not only benefit.
  if (rec && typeof refreshDisabilityTypeAsk === 'function') {
    try { refreshDisabilityTypeAsk(cardEl, rec); } catch (_) {}
  }
  let el = cardEl.querySelector ? cardEl.querySelector('[data-benefit-note]') : null;
  const manual = !!(opts && opts.manual);
  const verdict = result && result.verdict;
  const statusProgram = (result && result.program)
    || (rec && rec.benefit_status_program) || '';
  const statusLabel = (result && result.statusLabel)
    || (rec && rec.benefit_status_label) || '';
  const statusSource = (result && result.statusSource)
    || (rec && rec.benefit_status_source) || '';
  const statusVerdict = verdict
    || (statusSource === 'beneficiary'
      && [2, 3, 4].includes(Number(rec && rec.benefit_status_code))
      ? 'not_receiving'
      : (statusSource === 'application' ? 'application' : ''));
  const program = (result && result.program) || (rec && rec.benefit_program) || '';
  if (statusVerdict === 'not_receiving' || statusVerdict === 'application') {
    if (!el) {
      el = document.createElement('div');
      el.dataset.benefitNote = '1';
      el.style.cssText = 'font-size:11px; font-weight:600; color:var(--accent); padding:4px 8px;';
      cardEl.appendChild(el);
    }
    const labelPart = statusLabel ? ' — ' + statusLabel : '';
    el.textContent = statusVerdict === 'application'
      ? 'অন্য প্রোগ্রাম: ' + (statusProgram || program) + labelPart
        + ' (শুধু আবেদন, পাচ্ছেন না) — SSNP No, DSS No'
      : 'অন্য প্রোগ্রাম: ' + (statusProgram || program) + labelPart
        + ' (পাচ্ছেন না) — SSNP No, DSS No';
    el.style.display = '';
    syncBenefitCardDom(cardEl, rec);
    return;
  }
  if (verdict === 'checking' || (manual && (verdict === 'none' || verdict === 'application' || verdict === 'unverifiable'))) {
    if (!el) {
      el = document.createElement('div');
      el.dataset.benefitNote = '1';
      el.style.cssText = 'font-size:11px; font-weight:600; color:var(--accent); padding:4px 8px;';
      cardEl.appendChild(el);
    }
    el.textContent = verdict === 'checking' ? 'Benefit checking…'
      : verdict === 'unverifiable' ? "Benefit: couldn't verify" : 'Benefit: nai';
    el.style.display = '';
    syncBenefitCardDom(cardEl, rec);
    return;
  }
  if ((result && verdict !== 'benefit') || (!program && !manual)) {
    if (el) el.style.display = 'none';
    syncBenefitCardDom(cardEl, rec);
    return;
  }
  if (!el) {
    el = document.createElement('div');
    el.dataset.benefitNote = '1';
    el.style.cssText = 'font-size:11px; font-weight:600; color:var(--accent); padding:4px 8px;';
    cardEl.appendChild(el);
  }
  let txt = program ? 'অন্য প্রোগ্রাম: ' + program + ' (পাচ্ছেন' + (statusLabel ? ' — ' + statusLabel : '') + ') — SSNP Yes' : 'Benefit: ache — SSNP Yes';
  if (rec && Number(rec.is_disabled) === 1 && !(rec.disability_type_id !== undefined && rec.disability_type_id !== null && String(rec.disability_type_id).trim() !== '')) {
    txt += ' — Disability Type select করুন';
  }
  el.textContent = txt;
  el.style.display = '';
  syncBenefitCardDom(cardEl, rec);
  if (rec && typeof refreshDisabilityTypeAsk === 'function') {
    try { refreshDisabilityTypeAsk(cardEl, rec); } catch (_) {}
  }
}
function handleBenefitBridgeResponse(detail) {
  if (!detail || !detail.requestId) return;
  const pending = benefitBridgePending.get(detail.requestId);
  if (!pending) return;
  benefitBridgePending.delete(detail.requestId);
  pending(detail);
}
async function benefitCheckFetch(nid, dob, verificationType) {
  const body = { verification_number: nid, verification_type: verificationType, date_of_birth: formatNidDobForEpassport(dob), preview: true };
  // Bridge first (bhata page origin passes CORS, no token).
  if (typeof postToParent === 'function') {
    const requestId = 'ben' + (++benefitBridgeSeq) + '-' + Date.now();
    const bridged = await new Promise((resolve) => {
      const timer = setTimeout(() => { benefitBridgePending.delete(requestId); resolve(null); }, 8000);
      benefitBridgePending.set(requestId, (detail) => { clearTimeout(timer); resolve(detail); });
      const sent = postToParent({ action: 'FC_BENEFIT_CHECK', requestId, nid, verification_type: verificationType, dob: body.date_of_birth });
      if (!sent) { clearTimeout(timer); benefitBridgePending.delete(requestId); resolve(null); }
    });
    if (bridged && bridged.payload !== undefined) return classifyBenefitResult(bridged);
  }
  try {
    const res = await fetch('https://familycard-api.bhata.gov.bd/api/v1/global/online-application/family-card-halnagad/eligibility', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body),
    });
    const payload = await res.json().catch(() => null);
    return classifyBenefitResult({ status: res.status, payload });
  } catch (_) {
    return { verdict: 'unverifiable', program: '', cardId: 0, isDisability: false };
  }
}
async function checkSingleBenefit(record, cardEl, opts) {
  opts = opts || {};
  const manual = !!opts.manual;
  const chk = checkIdNumber(identityRecordId(record, !!opts.isHead), record.dob, record.doc_type);
  const dob = chk.ok && chk.value ? parseNidDob(record.dob) : null;
  if (!chk.ok || !chk.value || !dob) {
    const out = { verdict: 'unverifiable' };
    if (manual) paintBenefitNote(cardEl, record, out, opts);
    return out;
  }
  const verificationType = String(record.doc_type || '').toUpperCase().trim() === 'BRN' ? 2 : 1;
  const key = verificationType + '|' + chk.value + '|' + normalizeVerdictDob(dob);
  // Auto batch reuses the stored verdict; a manual Check NID/BRN tap
  // always fresh-checks the benefit and shows its state on the card.
  const settle = (out, showManual) => {
    settleBenefitRecord(record, out);
    // (v4.9.254) Publish head benefit verdict for halnagad
    // auto-Yes. Migration record (benefit/not_receiving incl.
    // Waiting/application) arms it directly; checker off (no
    // verdict) or stale none/unverifiable is overridden by the
    // live server dialog in the injector, with announcement.
    if (opts.isHead && typeof postToParent === 'function') {
      try { postToParent({ action: 'FC_HALNAGAD_GATE', id: chk.value,
        verdict: out && out.verdict, program: (out && (out.program || out.statusSource)) || '' }); } catch (_) {}
    }
    paintBenefitNote(cardEl, record, out, { manual: showManual });
    return out;
  };
  const stored = benefitVerdicts.get(key);
  if (!manual && !opts.forceFresh && stored && stored.verdict && stored.verdict !== 'unverifiable') {
    settle(stored, false);
    if (typeof saveSessionState === 'function') saveSessionState();
    if (typeof syncJsonOutput === 'function') syncJsonOutput();
    return stored;
  }
  if (manual) paintBenefitNote(cardEl, record, { verdict: 'checking' }, opts);
  if (benefitCheckInFlight.has(key)) {
    const entry = benefitCheckInFlight.get(key);
    if (manual) entry.manual = true;
    const joined = await entry.promise;
    return settle(joined, manual || entry.manual);
  }
  const task = (async () => {
    const out = await benefitCheckFetch(chk.value, dob, verificationType);
    out.at = Date.now();
    if (out.verdict !== 'unverifiable') benefitVerdicts.set(key, out);
    return out;
  })();
  const entry = { promise: task, manual };
  benefitCheckInFlight.set(key, entry);
  try {
    const out = await task;
    settle(out, manual || entry.manual);
    if (typeof saveSessionState === 'function') saveSessionState();
    if (typeof syncJsonOutput === 'function') syncJsonOutput();
    return out;
  } finally {
    if (benefitCheckInFlight.get(key) === entry) benefitCheckInFlight.delete(key);
  }
}
async function runBenefitBatchCheck(data, findCard) {
  if (typeof nidCheckEnabled === 'undefined' || !nidCheckEnabled) return [];
  const people = [];
  if (data && data.head) people.push({ record: data.head, isHead: true, idx: -1 });
  if (data && Array.isArray(data.family_members)) data.family_members.forEach((m, i) => people.push({ record: m, isHead: false, idx: i }));
  // (v4.9.239) Duplicate same-ID records check once; the verdict
  // then settles on every duplicate through the sanitize gate,
  // so a duplicate can never grow its own card list.
  const groups = new Map();
  for (const p of people) {
    const id = String((p.record && (p.record.nid || p.record.nid_or_brn || p.record.brn_id)) || '')
      .replace(/\s+/g, '');
    const key = id || ('row:' + p.idx);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }
  const jobs = [...groups.values()].map(async (group) => {
    const first = group[0];
    const cardOf = (p) => (typeof findCard === 'function') ? findCard(p.record, p.isHead, p.idx)
      : (typeof findNidCardForRecord === 'function' ? findNidCardForRecord(p.record, p.isHead, p.idx) : null);
    const out = await checkSingleBenefit(first.record, cardOf(first), { isHead: first.isHead });
    for (const dup of group.slice(1)) {
      settleBenefitRecord(dup.record, out);
      paintBenefitNote(cardOf(dup), dup.record, out, { manual: false });
    }
    return out;
  });
  return Promise.all(jobs);
}
// (v4.9.254) Imported JSON runs no benefit batch, so no verdict
// may exist even with the checker on. Publish head identity
// (stored verdict if one exists, else verdict '') so the
// injector live-dialog fallback can identity-match the popup.
function publishHalnagadGateIdentity(data) {
  try {
    if (!data || !data.head || typeof postToParent !== 'function') return;
    const head = data.head;
    const chk = checkIdNumber(identityRecordId(head, true), head.dob, head.doc_type);
    const id = (chk && chk.value) || String(identityRecordId(head, true) || '').replace(/\D+/g, '');
    if (!id) return;
    let verdict = ''; let program = '';
    const dob = chk && chk.ok ? parseNidDob(head.dob) : null;
    if (dob && typeof benefitVerdicts !== 'undefined' && benefitVerdicts) {
      const type = String(head.doc_type || '').toUpperCase().trim() === 'BRN' ? 2 : 1;
      const stored = benefitVerdicts.get(type + '|' + chk.value + '|' + normalizeVerdictDob(dob));
      if (stored && stored.verdict) { verdict = stored.verdict; program = stored.program || stored.statusSource || ''; }
    }
    if (!verdict && typeof knownHalnagadBenefitForHead === 'function') {
      const known = knownHalnagadBenefitForHead(data);
      if (known) { verdict = known.verdict; program = known.program || program; }
    }
    postToParent({ action: 'FC_HALNAGAD_GATE', id, verdict, program });
  } catch (_) {}
}
// BENEFIT_CHECK_END

// (v4.9.102) Shared status-line tracker for both identity batches.
// The NID and BRN batches run independently and concurrently, so they
// share one count through `state`: while any check runs the top status
// says "Checking NIDs/BRNs… n of m done", and when the last one lands
// it shows one summary ("Identity check done: 2 correct, 1
// mismatch"). Keyed by extraction landing, so a new landing starts a
// fresh count instead of mixing with a still-running old batch.
// typeof-guards keep this block runnable standalone (tests extract it
// by marker, without setStatus).
function identityCheckTrackStart(count, landing) {
  const st = (typeof state !== 'undefined') ? state : null;
  if (!st || !count) return;
  if (!st._identityCheck || st._identityCheck.landing !== landing) {
    st._identityCheck = { landing, running: 0, total: 0, correct: 0, mismatch: 0, unverifiable: 0 };
  }
  const t = st._identityCheck;
  t.running += count;
  t.total += count;
  if (typeof setStatus === 'function') setStatus('Checking NIDs/BRNs… ' + (t.total - t.running) + ' of ' + t.total + ' done', 'ok');
}
function identityCheckTrackFinish(results, landing) {
  const st = (typeof state !== 'undefined') ? state : null;
  if (!st || !st._identityCheck || st._identityCheck.landing !== landing) return;
  const t = st._identityCheck;
  for (const r of (results || [])) {
    if (!r) continue;
    // (v4.9.116) A superseded run finished without a verdict — it
    // still counts as done (running must reach 0), but it is not a
    // verdict and never reaches the summary.
    if (r.superseded) { t.running--; continue; }
    if (r.verdict === 'correct') t.correct++;
    else if (r.verdict === 'mismatch' || r.verdict === 'not_found') t.mismatch++;
    else t.unverifiable++;
    t.running--;
  }
  if (t.running > 0) {
    if (typeof setStatus === 'function') setStatus('Checking NIDs/BRNs… ' + (t.total - t.running) + ' of ' + t.total + ' done', 'ok');
    return;
  }
  if (typeof setStatus === 'function') {
    const parts = [];
    if (t.correct) parts.push(t.correct + ' correct');
    if (t.mismatch) parts.push(t.mismatch + ' mismatch');
    if (t.unverifiable) parts.push(t.unverifiable + ' couldn\'t verify');
    setStatus('Identity check done: ' + (parts.join(', ') || 'nothing to check'), 'ok');
  }
  st._identityCheck = null;
}
// (v4.9.99) The Check NID button moved to the card header, beside
// প্রধান করুন — the NID row keeps only the verdict span, so the row
// stays clean. The span stays hidden until the setting is on (NID
// needs no health probe since v4.9.130; BRN still does).
// (v4.9.131) Head NID is checked everywhere, so a stored NID
// verdict/note paints on any head card. Head BRN is manual-New-Form
// only: outside it, no BRN verdict/note paints on the head.
function wrapNidInputWithVerdict(inputEl, targetObj, isHeadCard) {
  const wrap = document.createElement('div');
  // (v4.9.104) flex-wrap so the BRN name note (flex-basis:100%)
  // drops to its own line under the input row.
  wrap.style.cssText = 'display:flex; flex-wrap:wrap; align-items:center; gap:4px; width:100%; min-width:0;';
  inputEl.style.flex = '1 1 auto';
  inputEl.style.minWidth = '0';
  inputEl.style.width = 'auto';
  wrap.appendChild(inputEl);
  const verdict = document.createElement('span');
  verdict.dataset.nidVerdict = '1';
  verdict.style.cssText = 'font-size:11px; font-weight:600; white-space:nowrap; display:none;';
  verdict.style.display = 'none';
  const storedIdValue = String(checkIdNumber(identityRecordId(targetObj, !!isHeadCard), targetObj.dob, targetObj.doc_type).value || '').replace(/\s+/g, '');
  // (v4.9.100) A BRN card reads its stored verdict from the BRN map
  // with BRN wording; an NID card reads the NID map. typeof-guards
  // keep this block runnable standalone (tests extract it by marker).
  const isBrnCard = String(targetObj.doc_type || '').toUpperCase().trim() === 'BRN';
  const verdictsMap = isBrnCard
    ? (typeof brnCheckVerdicts !== 'undefined' ? brnCheckVerdicts : null)
    : nidCheckVerdicts;
  const verdictTextFn = isBrnCard
    ? (typeof brnVerdictText === 'function' ? brnVerdictText : nidVerdictText)
    : nidVerdictText;
  const stored = verdictsMap ? verdictsMap.get(storedIdValue) : null;
  const manualHeadCard = !!isHeadCard && typeof state !== 'undefined' && !!state && !!state.manualNewForm;
  const canPaintCard = !isHeadCard || !isBrnCard || manualHeadCard;
  if (stored && canPaintCard) {
    verdict.textContent = verdictTextFn(stored.verdict, stored.reason);
    verdict.style.color = stored.verdict === 'correct' ? '#059669' : ((stored.verdict === 'mismatch' || stored.verdict === 'not_found') ? 'var(--danger)' : '#d97706');
  }
  wrap.appendChild(verdict);
  // (v4.9.104) Name note: a small Bangla line under the ID row,
  // shown when the ID+DOB is correct but a card name differs from
  // the portal response. (v4.9.131) Both kinds have one now — BRN
  // (Bangla + English) and NID (English only) — each with its own
  // dataset so clearing one never touches the other.
  const nameNote = document.createElement('div');
  nameNote.dataset.brnNameNote = '1';
  nameNote.style.cssText = 'flex-basis:100%; font-size:11px; font-weight:600; color:#d97706; white-space:pre-line; display:none;';
  nameNote.style.display = 'none';
  if (isBrnCard && canPaintCard && typeof brnNameNotes !== 'undefined') {
    const storedNote = brnNameNotes.get(storedIdValue);
    if (storedNote) { nameNote.textContent = storedNote; nameNote.style.display = ''; }
  }
  wrap.appendChild(nameNote);
  const nidNameNote = document.createElement('div');
  nidNameNote.dataset.nidNameNote = '1';
  nidNameNote.style.cssText = 'flex-basis:100%; font-size:11px; font-weight:600; color:#d97706; white-space:pre-line; display:none;';
  nidNameNote.style.display = 'none';
  if (!isBrnCard && canPaintCard && typeof nidNameNotes !== 'undefined') {
    const storedNote = nidNameNotes.get(storedIdValue);
    if (storedNote) { nidNameNote.textContent = storedNote; nidNameNote.style.display = ''; }
  }
  wrap.appendChild(nidNameNote);
  const availFn = isBrnCard
    ? (typeof brnCheckAvailable === 'function' ? brnCheckAvailable : null)
    : nidCheckAvailable;
  if (availFn && canPaintCard) availFn().then((ok) => {
    if (!ok) return;
    verdict.style.display = '';
  });
  return wrap;
}
// (v4.9.116; BRN-only since v4.9.130) BRN captcha flow. NID checks
// no longer enter this code at all — they use the no-captcha
// e-Passport POST above. The rule the user asked for: show the BRN
// captcha IMMEDIATELY, so a slow AI never blocks a manual answer —
// and when he submits, it must actually submit, never hang silent.
//   * The box (image + input + Submit) goes on the card the moment
//     start returns. The OCR guess is fired in parallel.
//   * Guess arrives, nothing submitted, input still empty -> the
//     guess auto-submits, as before.
//   * Guess arrives, the user already typed something -> the guess
//     is offered as an "AI: X" chip beside the input; a tap fills
//     the input AND submits it. Typed text is never overwritten.
//   * Guess arrives after a submit -> ignored entirely.
//   * A manual Submit fires validate at once — it never waits for
//     the guess. First validate started wins: a late guess never
//     triggers another validate, and a later manual submit after an
//     auto-validate is ignored (the verdict stands).
//   * Every submit shows its result (or the error) — the 60s
//     timeout and the 'couldn't verify' verdict still apply. An
//     empty Submit shows 'captcha needed' but does NOT consume the
//     session or end the run.
//   * A fresh run on the same card supersedes the old one: its box
//     is removed, its run is marked dead, and its promise resolves
//     { verdict: 'unverifiable', reason: 'superseded', superseded:
//     true } without painting — a stale verdict never overwrites
//     the newer run, and the old batch still resolves.
// cfg: record, cardEl, start { sessionId, captchaImage }, idValue,
// dob, validate(sessionId, idValue, dob, answer) -> { verdict,
// reason, ... }, setVerdict(cardEl, idValue, verdict, reason),
// onValidated(record, cardEl, idValue, out)?, solveAnswer(text)?,
// placeholder, inputTitle?, hintText, hintNoToken, hintUnreadable.
// Returns a promise resolving to the final verdict.
async function runBrnCaptchaFlow(cfg) {
  const record = cfg.record, cardEl = cfg.cardEl, start = cfg.start;
  const idValue = cfg.idValue, dob = cfg.dob;
  const setVerdict = cfg.setVerdict;
  const solve = cfg.solveAnswer || function (t) { return t; };
  const boxSel = '[data-brn-captcha-box="1"]';

  // Headless (no card — the batch's () => null findCard, or a
  // standalone run): guess, then validate with it. A failed guess
  // does NOT land unverifiable here — there is no card to show the
  // captcha box on, so the check must not die invisible; it is
  // deferred to a run WITH a card (see below).
  if (!cardEl || !cardEl.appendChild) {
    const g = await guessBrnCaptcha(start.sessionId);
    if (g.guess) {
      const out = await cfg.validate(start.sessionId, idValue, dob, g.guess);
      setVerdict(cardEl, idValue, out.verdict, out.reason, dob);
      if (cfg.onValidated) cfg.onValidated(record, cardEl, idValue, out);
      return out;
    }
    const reason = g.ocrError === 'no_token' ? 'captcha unreadable — OCR token not set' : 'captcha unreadable';
    // (v4.9.128) OCR guess failed on a headless (mid-stream) check:
    // do NOT store an 'unverifiable' verdict — the captcha stage
    // would end invisible and the stored verdict would make the
    // landing batch skip the member too, so the card would keep the
    // AI spelling with no box to answer. Leave the member
    // un-verdicted (no setVerdict call: that is what stores it);
    // the startMidstreamCheck done() clears the in-flight flag, and
    // the landing batch then runs this member WITH the card — the
    // captcha box appears and "Checking..." shows until the result.
    // Edge case: if the guess fails AFTER the landing batch already
    // ran, the member stays un-verdicted until a manual tap or the
    // Universal Check button runs it — acceptable, no re-run here.
    return { verdict: 'unverifiable', reason: reason, deferred: true };
  }

  const state = { submitted: false, settled: false, dead: false };
  let resolveFlow = null;
  const flowPromise = new Promise((resolve) => { resolveFlow = resolve; });
  // finish is only ever called after the box exists (from a submit
  // or a superseding run), so the box reference below is safe.
  const boxRef = { el: null };
  function finish(out) {
    if (state.settled) return;
    state.settled = true;
    if (boxRef.el && boxRef.el.remove) boxRef.el.remove();
    if (resolveFlow) resolveFlow(out);
  }
  // A fresh run on the same card supersedes the old one.
  const oldBox = cardEl.querySelector(boxSel);
  if (oldBox) {
    if (oldBox._flowState) oldBox._flowState.dead = true;
    if (oldBox._flowFinish) oldBox._flowFinish({ verdict: 'unverifiable', reason: 'superseded', superseded: true });
    if (oldBox.remove) oldBox.remove();
  }
  const box = document.createElement('div');
  box.dataset.brnCaptchaBox = '1';
  box._flowState = state;
  box._flowFinish = finish;
  boxRef.el = box;
  box.style.cssText = 'display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin:4px 10px 8px; padding:6px; border:1px solid var(--border); border-radius:6px; background:var(--surface-muted);';
  const hint = document.createElement('div');
  hint.textContent = cfg.hintText;
  hint.style.cssText = 'font-size:11px; color:var(--muted); width:100%;';
  box.appendChild(hint);
  // (v4.9.125) start returned ok but no captcha image: a src-less
  // <img> shows a broken-image cross, so do not create one — show a
  // short line instead. The input + Submit stay usable, and a retry
  // (tap Check again) re-runs start.
  if (start.captchaImage) {
    const img = document.createElement('img');
    img.setAttribute('alt', 'BRN captcha');
    img.style.cssText = 'height:36px; border-radius:4px; background:#fff;';
    img.src = start.captchaImage;
    box.appendChild(img);
  } else {
    const noCaptcha = document.createElement('div');
    noCaptcha.textContent = "couldn't load captcha — tap Check again";
    noCaptcha.style.cssText = 'font-size:11px; color:var(--muted); width:100%;';
    box.appendChild(noCaptcha);
  }
  const capInput = document.createElement('input');
  capInput.type = 'text';
  capInput.dataset.brnCaptchaInput = '1';
  capInput.placeholder = cfg.placeholder || 'Captcha';
  if (cfg.inputTitle) capInput.title = cfg.inputTitle;
  capInput.style.cssText = 'padding:4px 8px; font-size:12.5px; font-weight:600; border:1px solid var(--border); border-radius:5px; width:110px;';
  const submitBtn = document.createElement('button');
  submitBtn.type = 'button';
  submitBtn.dataset.brnCaptchaSubmit = '1';
  submitBtn.textContent = 'Submit';
  submitBtn.style.cssText = 'padding:4px 10px; font-size:11.5px; font-weight:700; background:var(--accent); color:#fff; border:none; border-radius:5px; cursor:pointer;';
  async function submitAnswer(answer) {
    if (state.dead) return { verdict: 'unverifiable', reason: 'superseded', superseded: true };
    if (state.submitted) return flowPromise;
    state.submitted = true;
    const typed = String(answer || '').trim();
    if (!typed) {
      // Empty Submit: say so, but do NOT consume the session or
      // end the run — the user can still type and submit.
      state.submitted = false;
      setVerdict(cardEl, idValue, 'unverifiable', 'captcha needed', dob);
      return { verdict: 'unverifiable', reason: 'captcha needed' };
    }
    setVerdict(cardEl, idValue, 'checking', '');
    // A solved answer passes through: solveBrnMathCaptcha returns
    // '' for a plain answer (only a typed question is counted), so
    // fall back to the typed text — never submit an empty captcha.
    const toSend = solve(typed) || typed;
    const out = await cfg.validate(start.sessionId, idValue, dob, toSend);
    if (state.dead) return { verdict: 'unverifiable', reason: 'superseded', superseded: true };
    setVerdict(cardEl, idValue, out.verdict, out.reason, dob);
    if (cfg.onValidated) cfg.onValidated(record, cardEl, idValue, out);
    finish(out);
    return out;
  }
  submitBtn.addEventListener('click', () => {
    box._brnValidatePromise = submitAnswer(capInput.value);
  });
  box.appendChild(capInput);
  box.appendChild(submitBtn);
  cardEl.appendChild(box);
  // The guess runs in parallel with the box already on the card.
  guessBrnCaptcha(start.sessionId).then((g) => {
    if (state.dead || state.settled || state.submitted) return;
    if (g.guess) {
      const typed = String(capInput.value || '').trim();
      if (!typed) {
        box._brnValidatePromise = submitAnswer(g.guess);
      } else {
        // Typed already: offer the guess as a chip, never overwrite.
        if (box.querySelector('[data-brn-captcha-guess="1"]')) return;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.dataset.brnCaptchaGuess = '1';
        chip.textContent = 'AI: ' + g.guess;
        chip.style.cssText = 'padding:4px 10px; font-size:11.5px; font-weight:700; background:var(--surface); color:var(--accent); border:1px solid var(--accent); border-radius:5px; cursor:pointer;';
        chip.addEventListener('click', () => {
          capInput.value = g.guess;
          box._brnValidatePromise = submitAnswer(g.guess);
        });
        box.appendChild(chip);
      }
    } else {
      hint.textContent = g.ocrError === 'no_token' ? cfg.hintNoToken : cfg.hintUnreadable;
    }
  });
  return flowPromise;
}
// --- end NID check (v4.9.98) ---

// BRN check (v4.9.100): validate a member's BRN + DOB against the
// real BDRIS birth register through a proxy (same proxy-address
// helper as the NID check: empty proxy address = same-origin
// /__brn__/, the dummy; a set address = that host's /api/brn/*
// endpoints). Unlike NID (no-captcha e-Passport since v4.9.130),
// BRN keeps its captcha flow: the proxy holds the BDRIS session
// server-side; the panel only passes the BRN, DOB and a captcha
// answer. The BDRIS captcha is a GIF maths problem ("35 + 20 = ?")
// — the proxy OCRs it on a separate /guess call and solves the
// maths, so captcha_guess is the ANSWER (55), and the manual box
// asks for the answer, not the question; BirthDate is sent as
// YYYY-MM-DD (the site rejects DD/MM/YYYY). Same immediate-captcha
// flow as before (runBrnCaptchaFlow, v4.9.116): the box shows the
// moment start returns, the guess runs in parallel. Verdicts live
// in the module-level brnCheckVerdicts Map keyed by cleaned BRN;
// the verdict span is the same [data-nid-verdict] span the NID check
// uses (one card is either NID or BRN). Reuses nidCheckPost,
// parseNidDob and findNidCardForRecord from the NID block. Block
// ends at the end marker below (tests extract this whole block by
// marker).
const brnCheckVerdicts = new Map();
let brnCheckAvailablePromise = null;
function brnCheckAvailable() {
  if (typeof nidCheckEnabled === 'undefined' || !nidCheckEnabled) return Promise.resolve(false);
  if (!brnCheckAvailablePromise) {
    brnCheckAvailablePromise = (async () => {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 3000);
        let res = null;
        try {
          res = await fetch(checkProxyUrl('brn', 'health'), { cache: 'no-store', signal: ctrl.signal,
            headers: (typeof deviceAuthHeaders === 'function' ? deviceAuthHeaders() : {}) });
        } finally {
          clearTimeout(timer);
        }
        if (!res || !res.ok) {
          brnCheckAvailablePromise = null; // transient failure: retry next call
          return false;
        }
        const body = await res.json().catch(() => null);
        if (!(body && body.ok === true)) brnCheckAvailablePromise = null; // transient
        return !!(body && body.ok === true);
      } catch (_) {
        brnCheckAvailablePromise = null; // transient network failure: retry next call
        return false;
      }
    })();
  }
  return brnCheckAvailablePromise;
}
function classifyBrnCheckResult(input) {
  const inp = input || {};
  const result = inp.result || null;
  const errText = String(inp.error || (result && (result.error || result.message)) || '');
  // (v4.9.104) A wrong BRN + DOB comes back as "No Record Found" —
  // say so plainly instead of the generic mismatch. (The "Record not
  // found or wrong Captcha answer." message is different: it also
  // fires on a misread captcha, so it stays on the captcha branch
  // below and is never called not-found.)
  if (/no record found/i.test(errText)) return { verdict: 'not_found', reason: '' };
  if (result && result.status === 'SUCCESS') return { verdict: 'correct', reason: '' };
  if (/captcha/i.test(errText)) return { verdict: 'unverifiable', reason: 'captcha misread — try again' };
  if (inp.httpOk === false) return { verdict: 'unverifiable', reason: 'network error' };
  const code = String(inp.error || '').toLowerCase();
  if (code === 'bad_session' || code === 'brn_unreachable' || code.indexOf('brn_unreachable') !== -1) return { verdict: 'unverifiable', reason: 'BDRIS site unreachable' };
  if (result && (result.status || result.error || result.message)) return { verdict: 'mismatch', reason: 'BRN/DOB do not match' };
  if (errText) return { verdict: 'mismatch', reason: errText };
  return { verdict: 'unverifiable', reason: 'no result from BDRIS site' };
}
async function startBrnCheck(brn, dob) {
  const r = await nidCheckPost(checkProxyUrl('brn', 'start'));
  if (r.timedOut) return { ok: false, reason: 'check timed out — try again' };
  if (!r.httpOk || !r.payload || r.payload.ok !== true) {
    const code = r.payload && r.payload.code;
    if (code === 'brn_unreachable') return { ok: false, reason: 'BDRIS site unreachable' };
    return { ok: false, reason: (r.payload && r.payload.error) || (r.httpOk ? 'could not start BRN check' : 'network error') };
  }
  return { ok: true, sessionId: r.payload.session_id, captchaImage: r.payload.captcha_image || '' };
}
async function validateBrnCheck(sessionId, brn, dob, captcha) {
  const r = await nidCheckPost(checkProxyUrl('brn', 'validate'), { session_id: sessionId, brn, day: dob.day, month: dob.month, year: dob.year, captcha });
  if (r.timedOut) return { verdict: 'unverifiable', reason: 'check timed out — try again' };
  const out = classifyBrnCheckResult({
    httpOk: r.httpOk,
    result: r.payload && r.payload.result,
    error: (r.payload && (r.payload.error || r.payload.code)) || (!r.httpOk ? 'HTTP ' + (r.status || '') : ''),
  });
  // (v4.9.104) The BRN-only name check needs the BDRIS record: the
  // portal's Bangla names, compared exactly with the AI-extracted
  // names on the card. Attached only on a SUCCESS.
  if (out.verdict === 'correct' && r.payload && r.payload.result) out.data = r.payload.result.data || null;
  return out;
}
function brnVerdictText(verdict, reason) {
  if (verdict === 'checking') return 'Checking…';
  if (verdict === 'correct') return '✓ BRN correct';
  if (verdict === 'mismatch') return '✗ BRN/DOB mismatch';
  if (verdict === 'not_found') return '✗ Not found';
  return '⚠ Couldn\'t verify — ' + (reason || 'try again');
}
function setBrnVerdict(cardEl, brn, verdict, reason, dob) {
  const key = String(brn || '').replace(/\s+/g, '');
  if (verdict !== 'checking' && key) {
    const prevBrn = brnCheckVerdicts.get(key);
    brnCheckVerdicts.set(key, { verdict, reason: reason || '', dob: normalizeVerdictDob(dob) || (prevBrn && prevBrn.dob) || '' });
    // (v4.9.103) Save a final verdict into the session at once (see
    // setNidVerdict).
    if (typeof saveSessionState === 'function') saveSessionState();
  }
  // (v4.9.104) A name note only belongs to a correct BRN+DOB — a
  // fresh check or any other verdict clears the stale one.
  if (verdict !== 'correct' && typeof setBrnNameNote === 'function') setBrnNameNote(cardEl, brn, '');
  // (v4.9.107) The pickers go with the note: a fresh check drops the
  // stale portal data and pickers, and the next correct check brings
  // fresh ones.
  if (verdict !== 'correct' && typeof clearBrnNamePickers === 'function') clearBrnNamePickers(cardEl, brn);
  if (!cardEl || !cardEl.querySelector) return;
  // (v4.9.103) The header "Checking…" beside the Check button (same
  // span as the NID side — one card is either NID or BRN).
  const statusEl = cardEl.querySelector('[data-check-status="1"]');
  if (statusEl) {
    statusEl.style.display = verdict === 'checking' ? '' : 'none';
    if (verdict === 'checking') statusEl.textContent = 'Checking…';
  }
  const span = cardEl.querySelector('[data-nid-verdict="1"]');
  if (!span) return;
  span.textContent = brnVerdictText(verdict, reason);
  span.style.color = verdict === 'correct' ? '#059669' : ((verdict === 'mismatch' || verdict === 'not_found') ? 'var(--danger)' : (verdict === 'checking' ? 'var(--text-muted)' : '#d97706'));
}
// (v4.9.104) BRN name check: the AI-extracted Bangla names on the
// card (own, father, mother) against the BDRIS response, EXACT —
// character for character, only whitespace is trimmed/collapsed. A
// ু/ূ difference (মুসকান নুর vs মুসকান নূর) IS a mismatch: the point
// is to catch exactly these portal spellings — the portal is the
// authority, so its spelling is applied to the card on a mismatch
// (v4.9.113), with the AI spelling saved as a manual pick.
// (v4.9.113) The three English names are checked too, but
// case-insensitively — the certificate prints them in capitals and
// the portal sends title case. A wrong BRN + DOB already comes back
// "No Record Found", so the name check only ever runs on a SUCCESS.
// (v4.9.131) NID does the same AI-name match for the names its
// portal returns: e-Passport gives holder English + father/mother
// Bangla only (no holder Bangla, no parent English),
// so NID match/fill is English-only and no Bangla name is invented.
// Missing (blank) names fill from the portal and mismatched names
// are corrected to the portal spelling in the same check, for both
// kinds. Members only ever get their own English name filled /
// corrected — parent English names are head-card fields.
const brnNameNotes = new Map();
// (v4.9.107) The portal spellings behind a name check, and which
// names the user picked the portal spelling for — both ride with the
// verdicts in the saved session, so a close + reopen keeps the
// dropdowns and the picked lines without re-checking.
const brnPortalData = new Map();
const brnNamePicked = new Map();
// (v4.9.113) The AI spellings saved before an auto-apply overwrote
// them — the dropdown's AI option reads from here, never from the
// record (which now holds the portal spelling). BRN key → { who:
// spelling }.
const brnNameAi = new Map();
const BRN_NAME_FIELDS = { 'নাম': 'name_bn', 'বাবার নাম': 'father_name_bn', 'মায়ের নাম': 'mother_name_bn', 'নাম (EN)': 'name_en', 'বাবার নাম (EN)': 'father_name_en', 'মায়ের নাম (EN)': 'mother_name_en' };
const BRN_PORTAL_FIELDS = { 'নাম': 'name_bangla', 'বাবার নাম': 'father_bangla', 'মায়ের নাম': 'mother_bangla', 'নাম (EN)': 'name_english', 'বাবার নাম (EN)': 'father_english', 'মায়ের নাম (EN)': 'mother_english' };
// (v4.9.113) All six names the BRN check covers, in display order.
const BRN_NAME_WHOS = ['নাম', 'বাবার নাম', 'মায়ের নাম', 'নাম (EN)', 'বাবার নাম (EN)', 'মায়ের নাম (EN)'];
// (v4.9.131) NID covers the holder English name + father/mother
// Bangla names — exactly what e-Passport returns. Head father/mother
// EN is derived from the filled/corrected Bangla (Banglish), never
// from the portal.
const NID_NAME_FIELDS = { 'নাম': 'name_bn', 'নাম (EN)': 'name_en', 'বাবার নাম': 'father_name_bn', 'মায়ের নাম': 'mother_name_bn' };
const NID_PORTAL_FIELDS = { 'নাম': 'name_bangla', 'নাম (EN)': 'name_english', 'বাবার নাম': 'father_bangla', 'মায়ের নাম': 'mother_bangla' };
const NID_NAME_WHOS = ['নাম', 'নাম (EN)', 'বাবার নাম', 'মায়ের নাম'];
function identityNameConfig(kind) {
  if (kind === 'nid') {
    return {
      kind: 'nid',
      notes: (typeof nidNameNotes !== 'undefined') ? nidNameNotes : new Map(),
      portalData: (typeof nidPortalData !== 'undefined') ? nidPortalData : new Map(),
      picked: (typeof nidNamePicked !== 'undefined') ? nidNamePicked : new Map(),
      ai: (typeof nidNameAi !== 'undefined') ? nidNameAi : new Map(),
      fields: NID_NAME_FIELDS, portalFields: NID_PORTAL_FIELDS, whos: NID_NAME_WHOS,
    };
  }
  return {
    kind: 'brn', notes: brnNameNotes, portalData: brnPortalData,
    picked: brnNamePicked, ai: brnNameAi,
    fields: BRN_NAME_FIELDS, portalFields: BRN_PORTAL_FIELDS, whos: BRN_NAME_WHOS,
  };
}
function identityNameIsHead(record, cardEl, opts) {
  if (opts && typeof opts.isHead === 'boolean') return opts.isHead;
  if (cardEl && cardEl.dataset) {
    if (cardEl.dataset.head) return true;
    if (cardEl.dataset.memberIdx !== undefined) return false;
  }
  return !!(typeof state !== 'undefined' && state && state.lastExtracted && state.lastExtracted.head === record);
}
function identityNameWhos(kind, record, cardEl, opts) {
  const cfg = identityNameConfig(kind);
  // Legacy compareBrnNames(record, portal) with no card/opts keeps
  // covering all six names; every real apply/render path passes a
  // card or opts, where parent-EN is head-only.
  if (kind === 'brn' && !cardEl && !opts) return cfg.whos.slice();
  const isHead = identityNameIsHead(record, cardEl, opts);
  return cfg.whos.filter((who) => isHead || (who !== 'বাবার নাম (EN)' && who !== 'মায়ের নাম (EN)'));
}
function brnNameKey(s) {
  // (v4.9.108) The same visible glyph can be different code points
  // (ো as one code point vs ে + া), and the AI text or the BDRIS
  // HTML can carry an invisible zero-width space — both look
  // identical on screen but are different strings, so an exact
  // compare flagged names that are really the same (the user's
  // Muskan screenshot: father and mother looked identical yet
  // "mismatched"). NFC merges the equivalent spellings and the
  // zero-width space is dropped; real spelling differences (ু/ূ,
  // ি/ী) are distinct code points with no canonical equivalent, so
  // they still flag — that is the point of the exact check.
  return String(s || '').replace(/[\u200B\uFEFF]/g, '').normalize('NFC').replace(/\s+/g, ' ').trim();
}
function brnNameKeyEn(s) {
  // (v4.9.113, v4.9.120) English names compare case-insensitively:
  // the certificate prints English names in capitals and the portal
  // sends title case, so an exact compare would flag every name.
  // Same invisible-difference protection as brnNameKey, then lower.
  // (v4.9.120) The dot is ignored too: the portal writes "Mst" /
  // "Md" with no full stop while the card prints "Mst." / "Md." —
  // that dot alone must never flag a name as wrong.
  return brnNameKey(s).toLowerCase().replace(/\./g, '');
}
function brnNameKeyFor(who) {
  return String(who || '').indexOf('(EN)') >= 0 ? brnNameKeyEn : brnNameKey;
}
function compareIdentityNames(kind, record, portal, opts, cardEl) {
  if (!record || !portal) return [];
  const cfg = identityNameConfig(kind);
  const out = [];
  for (const who of identityNameWhos(kind, record, cardEl, opts)) {
    const keyFn = brnNameKeyFor(who);
    const a = keyFn(portal[cfg.portalFields[who]]);
    const b = keyFn(record[cfg.fields[who]]);
    if (!a || !b) continue; // missing on either side: fill, not mismatch
    // The note shows the portal spelling as printed (case kept).
    if (a !== b) { const pv = brnNameKey(portal[cfg.portalFields[who]]); out.push({ who, portal: who.indexOf('(EN)') >= 0 ? pv.toUpperCase() : pv }); }
  }
  return out;
}
function compareBrnNames(record, portal, opts, cardEl) {
  return compareIdentityNames('brn', record, portal, opts, cardEl);
}
function compareNidNames(record, portal, opts, cardEl) {
  return compareIdentityNames('nid', record, portal, opts, cardEl);
}
function identityNameNoteText(mismatches) {
  return (mismatches || []).map((m) => m.who + ' মেলেনি — পোর্টালে ‘' + m.portal + '’').join('\n');
}
function brnNameNoteText(mismatches) {
  return identityNameNoteText(mismatches);
}
function setIdentityNameField(cardEl, record, field, value, opts) {
  if (field && field.endsWith('_en') && typeof value === 'string') value = value.toUpperCase();
  // Write one name onto the card through its own input handler
  // (Banglish / gender refresh run as on a hand edit); the direct
  // record write is the backstop for when there is no input
  // (headless) or no input event (test sandbox).
  let input = null;
  if (cardEl && cardEl.querySelector) input = cardEl.querySelector('input[data-field="' + field + '"]');
  if (input) {
    input.value = value;
    try { if (typeof Event !== 'undefined' && input.dispatchEvent) input.dispatchEvent(new Event('input', { bubbles: true })); } catch (_) {}
  }
  record[field] = value;
  // (v4.9.120, v4.9.131) A portal-applied/filled spelling supersedes
  // any hand correction for this name — the portal spelling is the
  // authority, and a stale correction would re-apply the old
  // spelling on the next fill while the card shows this one. Head
  // corrections and member corrections are both cleared.
  try {
    const data = (typeof state !== 'undefined' && state) ? state.lastExtracted : null;
    const corrections = data && data.corrections;
    if (corrections) {
      if (identityNameIsHead(record, cardEl, opts)) {
        if (corrections.head && corrections.head[field] !== undefined) {
          delete corrections.head[field];
          if (!Object.keys(corrections.head).length) delete corrections.head;
        }
      } else if (corrections.members) {
        const idKey = canonicalCorrectionIdKey(identityRecordId(record, false) || '', record.dob, record.doc_type);
        const mem = idKey && corrections.members[idKey];
        if (mem && mem[field] !== undefined) {
          if (typeof recordMemberCorrection === 'function') recordMemberCorrection(record, field, '');
          else {
            delete mem[field];
            if (!Object.keys(mem).length) delete corrections.members[idKey];
          }
        }
      }
    }
  } catch (_) {}
  if (typeof syncJsonOutput === 'function') { try { syncJsonOutput(); } catch (_) {} }
}
function setBrnNameField(cardEl, record, field, value, opts) {
  return setIdentityNameField(cardEl, record, field, value, opts);
}
function setNidNameField(cardEl, record, field, value, opts) {
  return setIdentityNameField(cardEl, record, field, value, opts);
}
// (v4.9.162) A pending hand correction wins over a portal repaint:
// the user typed a name and has not Auto-Filled yet — a stored
// verdict repaint / restore re-apply / batch skip must not put the
// portal spelling back over the hand edit or clear its correction
// before the fill lands it. After it lands (correction cleared),
// the next check re-applies the portal spelling as before.
function pendingNameCorrection(record, field, cardEl, opts) {
  try {
    const data = (typeof state !== 'undefined' && state) ? state.lastExtracted : null;
    const corrections = data && data.corrections;
    if (!corrections) return '';
    const picker = data.nameCorrectionPicker || {};
    let corr = '';
    if (identityNameIsHead(record, cardEl, opts)) {
      if (picker.head && picker.head[field]) return '';
      corr = String((corrections.head && corrections.head[field]) || '');
    } else {
      const idKey = canonicalCorrectionIdKey(identityRecordId(record, false) || '', record.dob, record.doc_type);
      if (picker.members && picker.members[idKey] && picker.members[idKey][field]) return '';
      const mem = idKey && corrections.members && corrections.members[idKey];
      corr = String((mem && mem[field]) || '');
    }
    // Only a correction the card actually shows is a live hand
    // edit; a stale correction on a blank/different record must
    // not block the portal fill (New Form check-fill clears it).
    if (!corr || String(record[field] || '').trim() !== corr.trim()) return '';
    return corr;
  } catch (_) { return ''; }
}
function applyIdentityPortalSpellings(kind, record, cardEl, id, portal, opts) {
  // Fresh mismatch: the portal is the authority, so its spelling is
  // APPLIED to the card (not just displayed). The original card/AI
  // spelling is saved first so the dropdown can still offer it.
  // (v4.9.129) The portal is ABSOLUTE: every call applies the portal
  // spelling to EVERY mismatched name — no saved choice ever blocks
  // a re-apply. Never runs on re-render.
  const cfg = identityNameConfig(kind);
  const key = String(id || '').replace(/\s+/g, '');
  if (!record || !portal || !key) return;
  const mismatches = compareIdentityNames(kind, record, portal, opts, cardEl);
  if (!mismatches.length) return;
  let ai = cfg.ai.get(key) || {};
  let picked = cfg.picked.get(key) || [];
  let changed = false;
  for (const m of mismatches) {
    const f = cfg.fields[m.who];
    if (!f) continue;
    if (pendingNameCorrection(record, f, cardEl, opts)) continue;
    ai[m.who] = brnNameKey(record[f]);
    setIdentityNameField(cardEl, record, f, m.portal, opts);
    if (!picked.includes(m.who)) picked = picked.concat([m.who]);
    changed = true;
  }
  if (!changed) return;
  cfg.ai.set(key, ai);
  cfg.picked.set(key, picked);
  if (typeof saveSessionState === 'function') saveSessionState();
}
function applyBrnPortalSpellings(record, cardEl, brn, portal, opts) {
  return applyIdentityPortalSpellings('brn', record, cardEl, brn, portal, opts);
}
function applyNidPortalSpellings(record, cardEl, nid, portal, opts) {
  return applyIdentityPortalSpellings('nid', record, cardEl, nid, portal, opts);
}
function setIdentityNameNote(kind, cardEl, id, noteText) {
  const cfg = identityNameConfig(kind);
  const key = String(id || '').replace(/\s+/g, '');
  if (key) {
    if (noteText) cfg.notes.set(key, noteText); else cfg.notes.delete(key);
    if (typeof saveSessionState === 'function') saveSessionState();
  }
  if (!cardEl || !cardEl.querySelector) return;
  const note = cardEl.querySelector('[data-' + kind + '-name-note="1"]');
  if (!note) return;
  if (noteText) { note.textContent = noteText; note.style.display = ''; }
  else { note.textContent = ''; note.style.display = 'none'; }
}
function setBrnNameNote(cardEl, brn, noteText) {
  return setIdentityNameNote('brn', cardEl, brn, noteText);
}
function setNidNameNote(cardEl, nid, noteText) {
  return setIdentityNameNote('nid', cardEl, nid, noteText);
}
function fillIdentityBlankNames(kind, record, cardEl, portal, opts, phase) {
  // Missing names fill from the portal, blank-only: a filled name
  // is never touched here (mismatches are corrected separately).
  // English fills run before Bangla fills so the Banglish input
  // handler on a Bangla fill can never replace a portal English
  // spelling with a transliteration.
  const cfg = identityNameConfig(kind);
  if (!record || !portal) return false;
  let filled = false;
  for (const who of identityNameWhos(kind, record, cardEl, opts)) {
    const isEn = who.indexOf('(EN)') >= 0;
    if (phase === 'en' && !isEn) continue;
    if (phase === 'bn' && isEn) continue;
    const field = cfg.fields[who];
    const portalVal = portal[cfg.portalFields[who]];
    if (pendingNameCorrection(record, field, cardEl, opts)) continue;
    if (!String(record[field] || '').trim() && String(portalVal || '').trim()) {
      setIdentityNameField(cardEl, record, field, brnNameKey(portalVal), opts);
      filled = true;
    }
  }
  return filled;
}
function applyIdentityNameCheck(kind, record, cardEl, id, out, opts) {
  if (!out || out.verdict !== 'correct') return;
  const cfg = identityNameConfig(kind);
  const key = String(id || '').replace(/\s+/g, '');
  let portal = null;
  if (out.data) {
    portal = {};
    const existingPortal = key ? cfg.portalData.get(key) : null;
    for (const who of cfg.whos) {
      const pf = cfg.portalFields[who];
      let pv = out.data[pf];
      if (!String(pv || '').trim() && existingPortal) pv = existingPortal[pf];
      portal[pf] = (pf.endsWith('_english') && typeof pv === 'string') ? pv.toUpperCase() : pv;
    }
  }
  if (key && portal) {
    cfg.portalData.set(key, portal);
    // (v4.9.125) Mid-stream (opts.storeOnly): store the portal
    // record and stop. The names the extraction is still streaming
    // in must win — no auto-apply, no blank fills onto a record
    // that is about to be replaced by the end-of-stream render, and
    // no clearing of hand corrections on a record that is not the
    // final one. The landing repaint applies/fills against the
    // final record (see repaintMidstreamVerdict).
    if (opts && opts.storeOnly) {
      if (typeof saveSessionState === 'function') saveSessionState();
      return;
    }
    // Missing + mismatch together: fill blank English names, correct
    // every mismatched name to the portal spelling (portal absolute,
    // v4.9.129), then fill blank Bangla names — all in this check.
    // The Banglish BN->EN input hook can fire during a Bangla
    // correction/fill and transliterate over an English name; the
    // portal English name is final whenever the portal returns one
    // (BRN BN+EN, NID holder EN), so re-assert it afterwards. A
    // case/dot-only English match keeps its card spelling.
    const cfgForEn = identityNameConfig(kind);
    // (v4.9.131) NID head parent EN: remember the parent Bangla
    // before fill/correct so the EN derivation below only fires
    // when this check actually filled or corrected that Bangla.
    const nidParentBnBefore = (kind === 'nid')
      ? { father: record.father_name_bn, mother: record.mother_name_bn } : null;
    const enFinal = [];
    for (const who of identityNameWhos(kind, record, cardEl, opts)) {
      if (who.indexOf('(EN)') < 0) continue;
      const field = cfgForEn.fields[who];
      const portalVal = portal[cfgForEn.portalFields[who]];
      if (!String(portalVal || '').trim()) continue;
      const original = record[field];
      const isMatch = !!String(original || '').trim() && brnNameKeyEn(original) === brnNameKeyEn(portalVal);
      enFinal.push({ field, target: isMatch ? String(original).toUpperCase() : brnNameKey(portalVal) });
    }
    fillIdentityBlankNames(kind, record, cardEl, portal, opts, 'en');
    applyIdentityPortalSpellings(kind, record, cardEl, id, portal, opts);
    fillIdentityBlankNames(kind, record, cardEl, portal, opts, 'bn');
    for (const item of enFinal) {
      if (pendingNameCorrection(record, item.field, cardEl, opts)) continue;
      if (record[item.field] !== item.target) setIdentityNameField(cardEl, record, item.field, item.target, opts);
    }
    // (v4.9.131) e-Passport returns no father/mother English, so the
    // head parent EN is regenerated from the final portal Bangla —
    // but only for a parent whose Bangla this check filled or
    // corrected, and only with Banglish on. A parent Bangla that
    // already matched leaves the existing EN untouched. Forced
    // past the input hook's blank/old-translit limitation.
    if (kind === 'nid' && nidParentBnBefore && identityNameIsHead(record, cardEl, opts)
      && (typeof banglishEnabled === 'undefined' || banglishEnabled)
      && typeof transliterateBanglaToEnglish === 'function') {
      for (const parent of ['father', 'mother']) {
        const portalBn = portal[parent + '_bangla'];
        if (!String(portalBn || '').trim()) continue;
        const before = nidParentBnBefore[parent];
        const changed = !String(before || '').trim() || brnNameKey(before) !== brnNameKey(portalBn);
        if (!changed) continue;
        if (brnNameKey(record[parent + '_name_bn']) !== brnNameKey(portalBn)) continue;
        const derived = transliterateBanglaToEnglish(brnNameKey(portalBn));
        if (derived && record[parent + '_name_en'] !== derived) {
          setIdentityNameField(cardEl, record, parent + '_name_en', derived, opts);
        }
      }
    }
    if (typeof saveSessionState === 'function') saveSessionState();
  }
  setIdentityNameNote(kind, cardEl, id, identityNameNoteText(compareIdentityNames(kind, record, portal, opts, cardEl)));
  renderIdentityNamePickers(kind, cardEl, id, record, opts);
}
function applyBrnNameCheck(record, cardEl, brn, out, opts) {
  return applyIdentityNameCheck('brn', record, cardEl, brn, out, opts);
}
function applyNidNameCheck(record, cardEl, nid, out, opts) {
  return applyIdentityNameCheck('nid', record, cardEl, nid, out, opts);
}
// (v4.9.107, v4.9.113) Per-name picker: the portal spelling is the
// authority — on a fresh mismatch it is APPLIED to the card and
// preselected in the dropdown; the card/AI spelling is offered only
// as a manual pick. Picking it writes it back and brings that
// name's note line back — but the pick is NOT saved: (v4.9.129) the
// portal is absolute, so a later check/repaint re-applies the
// portal spelling. A match (or a blank fill) stays silent — no
// dropdown, no line. The green line marks a corrected name and
// shows BOTH spellings.
function clearElChildren(el) {
  if (!el || !el.children) return;
  for (const c of [...el.children]) { if (typeof c.remove === 'function') c.remove(); }
}
function removeIdentityNamePickerRows(kind, cardEl) {
  const cfg = identityNameConfig(kind);
  if (!cardEl || !cardEl.querySelector) return;
  for (const who of cfg.whos) {
    const row = cardEl.querySelector('[data-' + kind + '-name-picker-row="' + who + '"]');
    if (row && typeof row.remove === 'function') row.remove();
  }
}
function clearIdentityNamePickers(kind, cardEl, id) {
  const cfg = identityNameConfig(kind);
  const key = String(id || '').replace(/\s+/g, '');
  if (key) { cfg.portalData.delete(key); cfg.picked.delete(key); cfg.ai.delete(key); }
  removeIdentityNamePickerRows(kind, cardEl);
  if (typeof saveSessionState === 'function') saveSessionState();
}
function clearBrnNamePickers(cardEl, brn) {
  return clearIdentityNamePickers('brn', cardEl, brn);
}
function clearNidNamePickers(cardEl, nid) {
  return clearIdentityNamePickers('nid', cardEl, nid);
}
function renderIdentityNamePickers(kind, rootEl, id, record, opts) {
  // One dropdown per corrected name, under that name's own field
  // row. rootEl may be the card itself or a child of it.
  const cfg = identityNameConfig(kind);
  const card = (rootEl && rootEl.classList && typeof rootEl.classList.contains === 'function' && rootEl.classList.contains('record-card')) ? rootEl
    : (rootEl && typeof rootEl.closest === 'function' ? rootEl.closest('.record-card') : null);
  if (!card || !card.querySelector) return;
  const key = String(id || '').replace(/\s+/g, '');
  const portal = key ? cfg.portalData.get(key) : null;
  // No portal data: drop the picker rows only. Rendering must never
  // wipe stored portal/picked/AI state for a key it has no data for.
  if (!portal) { removeIdentityNamePickerRows(kind, card); return; }
  const whos = identityNameWhos(kind, record, card, opts);
  // Drop picked marks whose name no longer equals the portal
  // spelling (hand-edited away after the pick) or is not visible on
  // this card (member parent-EN).
  let picked = cfg.picked.get(key) || [];
  const kept = picked.filter((who) => {
    if (!whos.includes(who)) return false;
    const f = cfg.fields[who]; const pf = cfg.portalFields[who];
    const k = brnNameKeyFor(who);
    return f && pf && k(record ? record[f] : '') && k(record[f]) === k(portal[pf]);
  });
  if (kept.length !== picked.length) {
    if (kept.length) cfg.picked.set(key, kept); else cfg.picked.delete(key);
    picked = kept;
  }
  const mismatches = compareIdentityNames(kind, record, portal, opts, card);
  for (const who of cfg.whos) {
    const field = cfg.fields[who];
    const m = whos.includes(who) ? mismatches.find((x) => x.who === who) : null;
    const isPicked = !m && whos.includes(who) && picked.includes(who);
    let row = card.querySelector('[data-' + kind + '-name-picker-row="' + who + '"]');
    if (!m && !isPicked) { if (row && typeof row.remove === 'function') row.remove(); continue; }
    if (!row) {
      const input = card.querySelector('input[data-field="' + field + '"]');
      const fieldRow = input && typeof input.closest === 'function' ? input.closest('.record-row') : (input && input.parentElement);
      if (!fieldRow || !fieldRow.parentNode) continue; // no such name on this card
      row = document.createElement('div');
      row.className = 'record-row';
      row.style.gridTemplateColumns = '105px 1fr auto';
      row.dataset[kind + 'NamePickerRow'] = who;
      const lab = document.createElement('span');
      lab.className = 'row-key';
      lab.textContent = who + ' — বেছে নিন';
      const slot = document.createElement('div');
      slot.dataset[kind + 'NamePickerSlot'] = '1';
      const spacer = document.createElement('span');
      row.append(lab, slot, spacer);
      if (typeof fieldRow.parentNode.insertBefore === 'function') fieldRow.parentNode.insertBefore(row, fieldRow.nextSibling || null);
      else if (typeof fieldRow.parentNode.appendChild === 'function') fieldRow.parentNode.appendChild(row);
    }
    const slot = row.querySelector('[data-' + kind + '-name-picker-slot="1"]');
    if (!slot) continue;
    clearElChildren(slot);
    const portalVal = m ? m.portal : brnNameKey(portal[cfg.portalFields[who]]);
    const aiVal = m ? brnNameKey(record[field]) : (((cfg.ai.get(key) || {})[who]) || brnNameKey(record[field]));
    {
      const sel = document.createElement('select');
      sel.dataset[kind + 'NamePicker'] = who;
      sel.style.cssText = 'flex:1; min-width:0; font-size:11px; padding:2px 4px; border:1px solid var(--border); border-radius:5px; background:var(--surface); color:var(--text); width:100%;';
      const optCard = document.createElement('option');
      optCard.value = aiVal;
      optCard.textContent = aiVal + ' — card';
      const optPortal = document.createElement('option');
      optPortal.value = portalVal;
      optPortal.textContent = portalVal + ' — portal';
      sel.appendChild(optCard);
      sel.appendChild(optPortal);
      const curKey = brnNameKeyFor(who)(record[field]);
      sel.value = brnNameKeyFor(who)(portalVal) === curKey ? portalVal : (brnNameKeyFor(who)(aiVal) === curKey ? aiVal : brnNameKey(record[field]));
      sel.addEventListener('change', () => {
        const pickedVal = sel.value;
        if (!pickedVal) return;
        const isPortal = brnNameKeyFor(who)(pickedVal) === brnNameKeyFor(who)(portalVal);
        const prevVal = brnNameKey(record[field]);
        setIdentityNameField(card, record, field, pickedVal, opts);
        // (v4.9.162) Picking a spelling is an explicit hand pick:
        // record it as a correction so Auto-Fill overwrites the
        // site's locked name with the picked spelling (the portal
        // apply above cleared any correction).
        try {
          if (identityNameIsHead(record, card, opts)) {
            if (typeof recordHeadCorrection === 'function') recordHeadCorrection(field, pickedVal, true);
          } else if (typeof recordMemberCorrection === 'function') {
            recordMemberCorrection(record, field, pickedVal, true);
          }
        } catch (_) {}
        const cur = cfg.picked.get(key) || [];
        if (isPortal) {
          if (!cur.includes(who)) cfg.picked.set(key, cur.concat([who]));
          if (prevVal && brnNameKeyFor(who)(prevVal) !== brnNameKeyFor(who)(portalVal)) {
            const savedAi = cfg.ai.get(key) || {};
            if (!savedAi[who]) { savedAi[who] = prevVal; cfg.ai.set(key, savedAi); }
          }
        } else {
          cfg.picked.set(key, cur.filter((w) => w !== who));
        }
        if ((cfg.picked.get(key) || []).length === 0) cfg.picked.delete(key);
        if (typeof saveSessionState === 'function') saveSessionState();
        setIdentityNameNote(kind, card, id, identityNameNoteText(compareIdentityNames(kind, record, portal, opts, card)));
        renderIdentityNamePickers(kind, card, id, record, opts);
      });
      slot.appendChild(sel);
    }
    if (isPicked) {
      const line = document.createElement('div');
      line.dataset[kind + 'NamePicked'] = '1';
      line.style.cssText = 'font-size:11px; font-weight:600; color:#059669;';
      line.textContent = (aiVal && aiVal !== portalVal)
        ? '✓ ' + who + ': ‘' + aiVal + '’ → ‘' + portalVal + '’ — portal spelling used'
        : '✓ ' + who + ' — portal spelling used';
      slot.appendChild(line);
    }
    row.style.display = '';
  }
}
function renderBrnNamePickers(rootEl, brn, record, opts) {
  return renderIdentityNamePickers('brn', rootEl, brn, record, opts);
}
function renderNidNamePickers(rootEl, nid, record, opts) {
  return renderIdentityNamePickers('nid', rootEl, nid, record, opts);
}
function solveBrnMathCaptcha(text) {
  // (v4.9.110) Count a BRN maths captcha answer automatically, in
  // both shapes BDRIS uses: "2+2=?" and bare "2+2". The server
  // solves the OCR text the same way; this one is for the manual box
  // — the user types the question they see and the panel counts the
  // answer, for + or -. Returns the answer, or '' when it is not
  // maths (a plain typed answer passes through unchanged).
  let t = String(text || '');
  try { if (typeof toEnglishDigits === 'function') t = toEnglishDigits(t); } catch (_) {}
  const m = t.match(/^\s*(\d+)\s*([+\-\u2212x*\u00d7\u00f7/])\s*(\d+)\s*(?:=\s*\??)?\s*$/);
  if (!m) return '';
  const a = parseInt(m[1], 10), op = m[2], b = parseInt(m[3], 10);
  if (op === '+') return String(a + b);
  if (op === '-' || op === '\u2212') return String(a - b);
  if (op === 'x' || op === '*' || op === '\u00d7') return String(a * b);
  if ((op === '/' || op === '\u00f7') && b !== 0 && a % b === 0) return String(a / b);
  return '';
}
async function checkSingleBrn(record, cardEl, opts) {
  opts = opts || {};
  if (!record) return { verdict: 'unverifiable', reason: 'no record' };
  if (String(record.doc_type || '').toUpperCase().trim() !== 'BRN') {
    setBrnVerdict(cardEl, '', 'unverifiable', 'not a birth certificate');
    return { verdict: 'unverifiable', reason: 'not a birth certificate' };
  }
  const chk = checkIdNumber(identityRecordId(record, !!opts.isHead), record.dob, record.doc_type);
  if (!chk.ok) {
    setBrnVerdict(cardEl, '', 'unverifiable', chk.warning || 'BRN needed');
    return { verdict: 'unverifiable', reason: chk.warning || 'BRN needed' };
  }
  const dob = parseNidDob(record.dob);
  if (!dob) {
    setBrnVerdict(cardEl, chk.value, 'unverifiable', 'DOB needed');
    return { verdict: 'unverifiable', reason: 'DOB needed' };
  }
  const brn = chk.value;
  // (v4.9.117) Manual tap on a member with a stored verdict just
  // shows that verdict — no new captcha, no fresh start call. A
  // failed ('couldn't verify') verdict still
  // re-checks. A stored correct verdict re-paints the BRN name note
  // + pickers from the saved session data, exactly as a restored
  // card shows them.
  // (v4.9.127) Two exceptions on the stored-'correct' tap. (1) The
  // stored portal record HAS names: apply them first (same order as
  // a fresh check and the landing repaint — apply, blank fills,
  // note, pickers), so a member checked mid-stream under v4.9.125
  // — whose repaint never applied — heals on the next tap instead
  // of keeping the AI spelling forever. (2) The stored portal
  // record has NO names at all (the broken-gateway shape: SUCCESS
  // with one garbage field): the tap does NOT take the stored
  // branch at all — it falls through to the fresh check below, so
  // the tap actually re-checks against the fixed gateway and the
  // portal spelling lands. The fresh check goes through the normal
  // captcha flow, never a silent bypass. Stored 'mismatch' /
  // 'not_found' repaint exactly as before.
  const storedBrn = brnCheckVerdicts.get(brn);
  const storedPortal = (typeof brnPortalData !== 'undefined') ? brnPortalData.get(brn) : null;
  const storedPortalHasNames = !!storedPortal && ['name_bangla', 'name_english', 'father_bangla', 'mother_bangla'].some((f) => String(storedPortal[f] || '').trim());
  const takeStoredBranch = storedBrn && storedVerdictMatchesDob(storedBrn, dob) && (storedBrn.verdict === 'mismatch' || storedBrn.verdict === 'not_found' || (storedBrn.verdict === 'correct' && storedPortalHasNames));
  if (takeStoredBranch) {
    setBrnVerdict(cardEl, brn, storedBrn.verdict, storedBrn.reason);
    if (storedBrn.verdict === 'correct') {
      // (v4.9.127, v4.9.131) Stored portal names fill missing names
      // and correct mismatches on the tap, exactly as a fresh check
      // (portal absolute), with no captcha and no network.
      applyBrnNameCheck(record, cardEl, brn, { verdict: 'correct', reason: '', data: storedPortal }, opts);
    }
    return { verdict: storedBrn.verdict, reason: storedBrn.reason };
  }
  setBrnVerdict(cardEl, brn, 'checking', '');
  const start = await startBrnCheck(brn, dob);
  if (!start.ok) {
    setBrnVerdict(cardEl, brn, 'unverifiable', start.reason, dob);
    return { verdict: 'unverifiable', reason: start.reason };
  }
  // (v4.9.116) The BRN captcha shows the moment start returns, the
  // guess is read in parallel, and a manual Submit validates at
  // once (see runBrnCaptchaFlow).
  const brnOut = await runBrnCaptchaFlow({
    record: record, cardEl: cardEl, start: start, idValue: brn, dob: dob,
    validate: validateBrnCheck,
    setVerdict: setBrnVerdict,
    onValidated: function (rec, card, id, out) { applyBrnNameCheck(rec, card, id, out, opts); },
    solveAnswer: solveBrnMathCaptcha,
    placeholder: 'Answer or 2+2',
    inputTitle: 'Type the answer — or the question itself, like 2+2, and the panel counts it',
    hintText: 'Type the answer, or the question itself (2+2) and it counts the answer, then tap Submit.',
    hintNoToken: 'Couldn\'t read this captcha automatically (no OCR token set on this device) — type the answer, or the question itself (2+2) and it counts the answer, then tap Submit.',
    hintUnreadable: 'Couldn\'t read this captcha automatically — type the answer, or the question itself (2+2) and it counts the answer, then tap Submit.',
  });
  // (v4.9.136) Completed fresh identity check (see the NID side).
  if (brnOut && (brnOut.verdict === 'correct' || brnOut.verdict === 'mismatch' || brnOut.verdict === 'not_found')
    && typeof deviceRecordEvent === 'function') {
    void deviceRecordEvent('identity_check');
  }
  return brnOut;
}
async function runBrnBatchCheck(data, findCard) {
  // Same once-per-landing rule as runNidBatchCheck, with its own done
  // marker so the two batches run independently.
  if (typeof nidCheckEnabled === 'undefined' || !nidCheckEnabled) return [];
  const st = (typeof state !== 'undefined') ? state : null;
  const landing = st ? (st._nidAutoCheckLanding || 0) : 0;
  if (st && st._brnAutoCheckDoneLanding === landing) return [];
  if (st) st._brnAutoCheckDoneLanding = landing;
  if (!(await brnCheckAvailable())) return [];
  // (v4.9.114) Members only in batches — same as the NID batch:
  // the head is never auto-checked (manual New Form head check is
  // by hand only, v4.9.131).
  const people = [];
  if (data && Array.isArray(data.family_members)) data.family_members.forEach((m, i) => people.push({ record: m, isHead: false, idx: i }));
  let started = 0;
  const jobs = people.map(async (p) => {
    const rec = p.record;
    if (String(rec.doc_type || '').toUpperCase().trim() !== 'BRN') return null;
    const chk = checkIdNumber(identityRecordId(rec, false), rec.dob, rec.doc_type);
    if (!chk.ok || !chk.value) return null;
    const dob = parseNidDob(rec.dob);
    if (!dob) return null;
    const brn = chk.value;
    // (v4.9.103) Already verdicted — do not re-check (see the NID
    // batch; a manual Check BRN tap shows the stored verdict too,
    // v4.9.117).
    // (v4.9.125) Or a mid-stream check for this BRN is still
    // running — same rule as the NID batch above.
    if ((brnCheckVerdicts.has(brn) && storedVerdictMatchesDob(brnCheckVerdicts.get(brn), dob)) || (typeof midstreamCheckInFlight !== 'undefined' && midstreamCheckInFlight.has('brn|' + brn + '|' + normalizeVerdictDob(dob)))) {
      // (v4.9.129) A skipped member keeps its stored verdict, but
      // its card may have no note + pickers — after a restore the
      // card rebuilds from the AI JSON, and সব যাচাই skips
      // verdicted members — so repaint the stored verdict and
      // re-apply the stored portal spelling from stored data only,
      // no network call. In-flight members are untouched: their
      // settle repaint still owns the card.
      if (brnCheckVerdicts.has(brn) && storedVerdictMatchesDob(brnCheckVerdicts.get(brn), dob)) {
        const stored = brnCheckVerdicts.get(brn);
        const cardEl = (typeof findCard === 'function') ? findCard(rec, p.isHead, p.idx) : findNidCardForRecord(rec, p.isHead, p.idx);
        if (stored) setBrnVerdict(cardEl, brn, stored.verdict, stored.reason);
        const portal = (typeof brnPortalData !== 'undefined') ? brnPortalData.get(brn) : null;
        if (stored && stored.verdict === 'correct' && portal && typeof applyBrnNameCheck === 'function') {
          applyBrnNameCheck(rec, cardEl, brn, { verdict: 'correct', reason: '', data: portal }, { manual: false, isHead: false });
        }
      }
      return null;
    }
    const cardEl = (typeof findCard === 'function') ? findCard(rec, p.isHead, p.idx) : findNidCardForRecord(rec, p.isHead, p.idx);
    // (v4.9.101) Show the card is being checked (same as the NID batch).
    // (v4.9.116) The batch shares the manual tap's flow (see the NID
    // batch): each card shows its own captcha as soon as its start
    // returns, and the job resolves only when that card's validation
    // completes.
    setBrnVerdict(cardEl, brn, 'checking', '');
    started++;
    const out = await checkSingleBrn(rec, cardEl, { manual: false, isHead: false });
    return { brn, verdict: out.verdict, reason: out.reason, superseded: !!out.superseded };
  });
  identityCheckTrackStart(started, landing);
  const results = await Promise.all(jobs);
  const checked = results.filter(Boolean);
  if (started > 0) identityCheckTrackFinish(checked, landing);
  return checked;
}
// (v4.9.154) Hand-editing the DOB invalidates the stored verdict:
// legacy verdicts carry no dob, so storedVerdictMatchesDob cannot
// tell the date changed and a Check tap repainted the old verdict
// forever. Called ONLY from the DOB input handler — programmatic
// fill/restore/extraction never fires it.
function invalidateVerdictOnDobEdit(record, cardEl, isHead) {
  if (!record) return;
  const raw = identityRecordId(record, !!isHead);
  const chk = checkIdNumber(raw, record.dob, record.doc_type);
  const keys = [chk.value, String(raw || '').replace(/\s+/g, '')].filter(Boolean);
  let removed = false;
  for (const key of keys) {
    if (typeof nidCheckVerdicts !== 'undefined' && nidCheckVerdicts.delete(key)) removed = true;
    if (brnCheckVerdicts.delete(key)) removed = true;
  }
  if (!removed) return;
  if (cardEl && cardEl.querySelector) {
    const span = cardEl.querySelector('[data-nid-verdict="1"]');
    if (span) span.textContent = '';
    const statusEl = cardEl.querySelector('[data-check-status="1"]');
    if (statusEl) statusEl.style.display = 'none';
  }
  for (const key of keys) {
    if (typeof setIdentityNameNote === 'function') setIdentityNameNote('nid', cardEl, key, '');
    if (typeof clearIdentityNamePickers === 'function') clearIdentityNamePickers('nid', cardEl, key);
    if (typeof setBrnNameNote === 'function') setBrnNameNote(cardEl, key, '');
    if (typeof clearBrnNamePickers === 'function') clearBrnNamePickers(cardEl, key);
  }
  if (typeof saveSessionState === 'function') saveSessionState();
}
// --- end BRN check (v4.9.100) ---

// Pure code Gender detection (no neutral surnames like mondol/sarkar/das/roy)
function inferGender(relation, explicitGender, nameEn, nameBn) {
  relation = canonicalRelationName(relation);
  if (relation && relation !== 'Auto' && RELATION_GENDER_MAP[relation]) {
    return RELATION_GENDER_MAP[relation];
  }
  const explicitCanon = typeof canonicalGenderName === 'function' ? canonicalGenderName(explicitGender) : '';
  const explicitRaw = String(explicitGender || '').trim();
  if (explicitCanon && (explicitCanon === 'Other' || /[^\x00-\x7F()]/.test(explicitRaw) || explicitRaw.includes('('))) return explicitCanon;
  const combined = `${nameEn || ''} ${nameBn || ''}`;
  // 1. Female name markers (মোছাঃ, মোসাঃ, খাতুন, বেগম, আক্তার, রানি, দেবী, etc.)
  if (/\b(?:mst|mosammat|mosa|mosha|begum|khatun|akter|akhter|bibi|parvin|pervin|sultana|jahan|nahar|yasmin|sharmin|nasrin|fatema|ayesha|khadija|rani|bala|devi|kumari)\b|মোছা|মোসা|বেগম|খাতুন|আক্তার|বিবি|পারভীন|সুলতানা|জাহান|নাহার|ইয়াসমিন|শারমিন|নাসরিন|ফাতেমা|আয়েশা|খাদিজা|রানী|রাণী|বালা|দেবী|কুমারী/i.test(combined)) {
    return 'Female';
  }
  // 2. Male-only name markers (মোঃ, হোসেন, রহমান, উদ্দিন, আলী, মিয়া, চন্দ্র, কুমার, etc.)
  if (/\b(?:md|mohd|mohammad|muhammad|hossain|husain|hossen|rahman|uddin|ahammad|ali|mia|miah|hasan|hassan|abdul|abul|chandra|kumar)\b|মোঃ|মো:|মুহাম্মদ|মোহাম্মদ|হোসেন|হুসাইন|রহমান|উদ্দিন|আহম্মদ|আলী|মিয়া|মিয়া|হাসান|আব্দুল|আবদুল|আবুল|চন্দ্র|কুমার/i.test(combined)) {
    return 'Male';
  }
  // 3. Explicit gender fallback from card
  if (explicitCanon) return explicitCanon;
  return 'Male';
}

// Gender from a name, strict: 'Male' / 'Female' / null. Same markers
// as inferGender, but NO default — when the name carries no marker
// it returns null so the panel leaves the gender blank for the user
// to pick, instead of guessing Male (v4.9.37).
function detectGenderFromName(nameEn, nameBn) {
  const combined = `${nameEn || ''} ${nameBn || ''}`;
  if (/\b(?:mst|mosammat|mosa|mosha|begum|khatun|akter|akhter|bibi|parvin|pervin|sultana|jahan|nahar|yasmin|sharmin|nasrin|fatema|ayesha|khadija|rani|bala|devi|kumari)\b|মোছা|মোসা|বেগম|খাতুন|আক্তার|বিবি|পারভীন|সুলতানা|জাহান|নাহার|ইয়াসমিন|শারমিন|নাসরিন|ফাতেমা|আয়েশা|খাদিজা|রানী|রাণী|বালা|দেবী|কুমারী/i.test(combined)) {
    return 'Female';
  }
  if (/\b(?:md|mohd|mohammad|muhammad|hossain|husain|hossen|rahman|uddin|ahammad|ali|mia|miah|hasan|hassan|abdul|abul|chandra|kumar)\b|মোঃ|মো:|মুহাম্মদ|মোহাম্মদ|হোসেন|হুসাইন|রহমান|উদ্দিন|আহম্মদ|আলী|মিয়া|মিয়া|হাসান|আব্দুল|আবদুল|আবুল|চন্দ্র|কুমার/i.test(combined)) {
    return 'Male';
  }
  return null;
}

// Head change — relation recalculation (v4.9.37). Every member's
// relation is stored relative to the head, so a new head means every
// relation is recomputed. The table is keyed by the NEW head's
// relation to the OLD head, then by the member's relation to the OLD
// head. A value is the new relation, a function resolves it from the
// genders (gM = member, gH = new head, gO = old head), and null (or
// a missing entry) means "cannot derive — the panel asks the user to
// pick". Non-kinship roles (Other Relative, Non-Relative, Paid
// Domestic Worker) carry over unchanged.
const RELATION_RECALC = {
  'Wife': {
    'Self': 'Husband', 'Son': 'Son', 'Daughter': 'Daughter',
    'Father': 'Father-in-law', 'Mother': 'Mother-in-law',
    'Father-in-law': 'Father', 'Mother-in-law': 'Mother',
    'Brother': 'Brother-in-law', 'Sister': 'Sister-in-law',
    'Daughter-in-law': 'Daughter-in-law',
    'Grandson': 'Grandson', 'Granddaughter': 'Granddaughter',
    'Son-in-law': 'Son-in-law',
    'Brother-in-law': 'Brother', 'Sister-in-law': 'Sister'
  },
  'Husband': {
    'Self': 'Wife', 'Son': 'Son', 'Daughter': 'Daughter',
    'Father': 'Father-in-law', 'Mother': 'Mother-in-law',
    'Father-in-law': 'Father', 'Mother-in-law': 'Mother',
    'Brother': 'Brother-in-law', 'Sister': 'Sister-in-law',
    'Daughter-in-law': 'Daughter-in-law',
    'Grandson': 'Grandson', 'Granddaughter': 'Granddaughter',
    'Son-in-law': 'Son-in-law',
    'Brother-in-law': 'Brother', 'Sister-in-law': 'Sister'
  },
  'Son': {
    'Self': (gM, gH, gO) => (gO === 'Female' ? 'Mother' : 'Father'),
    'Husband': 'Father', 'Wife': 'Mother',
    'Son': 'Brother', 'Daughter': 'Sister',
    'Father': 'Grandfather', 'Mother': 'Grandmother',
    'Father-in-law': 'Grandfather', 'Mother-in-law': 'Grandmother',
    'Son-in-law': 'Brother-in-law'
  },
  'Daughter': {
    'Self': (gM, gH, gO) => (gO === 'Female' ? 'Mother' : 'Father'),
    'Husband': 'Father', 'Wife': 'Mother',
    'Son': 'Brother', 'Daughter': 'Sister',
    'Father': 'Grandfather', 'Mother': 'Grandmother',
    'Father-in-law': 'Grandfather', 'Mother-in-law': 'Grandmother',
    'Son-in-law': 'Brother-in-law'
  },
  'Father': {
    'Self': (gM, gH, gO) => (gO === 'Female' ? 'Daughter' : 'Son'),
    'Husband': 'Son-in-law', 'Wife': 'Daughter-in-law',
    'Son': 'Grandson', 'Daughter': 'Granddaughter',
    'Mother': 'Wife',
    'Brother': 'Son', 'Sister': 'Daughter',
    'Son-in-law': 'Son-in-law'
  },
  'Mother': {
    'Self': (gM, gH, gO) => (gO === 'Female' ? 'Daughter' : 'Son'),
    'Husband': 'Son-in-law', 'Wife': 'Daughter-in-law',
    'Son': 'Grandson', 'Daughter': 'Granddaughter',
    'Father': 'Husband',
    'Brother': 'Son', 'Sister': 'Daughter',
    'Son-in-law': 'Son-in-law'
  },
  // The user's example: head was the son's wife (ছেলের বউ), the new
  // head is the mother-in-law (শাশুড়ি). Old head -> Daughter-in-law
  // (182), son -> Son, grandchildren -> Grandson/Granddaughter,
  // father-in-law -> Husband.
  'Mother-in-law': {
    'Self': (gM, gH, gO) => (gO === 'Female' ? 'Daughter-in-law' : 'Son-in-law'),
    'Husband': 'Son',
    'Son': 'Grandson', 'Daughter': 'Granddaughter',
    'Father-in-law': 'Husband',
    'Brother-in-law': 'Son', 'Sister-in-law': 'Daughter'
  },
  'Father-in-law': {
    'Self': (gM, gH, gO) => (gO === 'Female' ? 'Daughter-in-law' : 'Son-in-law'),
    'Husband': 'Son',
    'Wife': 'Daughter-in-law',
    'Son': 'Grandson', 'Daughter': 'Granddaughter',
    'Mother-in-law': 'Wife',
    'Brother-in-law': 'Son', 'Sister-in-law': 'Daughter'
  }
};

function deriveRelationToNewHead(memberOldRel, memberGender, newHeadOldRel, newHeadGender, oldHeadGender) {
  memberOldRel = canonicalRelationName(memberOldRel);
  newHeadOldRel = canonicalRelationName(newHeadOldRel);
  if (!memberOldRel || !newHeadOldRel) return null;
  // Non-kinship roles describe the person's place, not a kinship to
  // the head — they carry over unchanged.
  if (memberOldRel === 'Other Relative' || memberOldRel === 'Non-Relative' || memberOldRel === 'Paid Domestic Worker') {
    return memberOldRel;
  }
  const row = RELATION_RECALC[newHeadOldRel];
  if (!row) return null;
  const v = row[memberOldRel];
  if (v === undefined || v === null) return null;
  if (typeof v === 'function') return v(memberGender, newHeadGender, oldHeadGender) || null;
  return v;
}

// For a head change: returns the old head's new relation and, for
// every other member (by original index), the derived new relation
// (null = cannot derive, the panel asks the user). The member at
// newHeadIdx becomes the head and is not in relsByIdx.
function recalculateRelationsForNewHead(oldHead, members, newHeadIdx) {
  const newHead = members[newHeadIdx];
  if (!newHead) return null;
  const newHeadOldRel = newHead.relation || null;
  const gH = newHead.gender || null;
  const gO = oldHead.gender || null;
  const oldHeadNewRel = deriveRelationToNewHead('Self', gO, newHeadOldRel, gH, gO);
  const relsByIdx = {};
  members.forEach((m, i) => {
    if (i === newHeadIdx) return;
    relsByIdx[i] = deriveRelationToNewHead(m.relation, m.gender, newHeadOldRel, gH, gO);
  });
  return { oldHeadNewRel, relsByIdx };
}
function inferHouseholdReligion(peopleList) {
  const allNames = peopleList.map(p =>
    `${p?.name_bn || ''} ${p?.name_en || ''} ${p?.father_name_bn || ''} ${p?.father_name_en || ''} ${p?.mother_name_bn || ''} ${p?.mother_name_en || ''}`
  ).join(' ');

  const muslimRegex = /\b(?:md|mohd|mohammad|muhammad|mst|mosammat|mosa|mosha|khatun|begum|hossain|husain|hossen|islam|rahman|rahim|karim|uddin|ahmed|ahammad|ali|mia|miah|akter|akhter|sheikh|kazi|khandaker|sultana|parvin|bibi|hasan|hassan|abdul|abul|molla|mollah|fatema|ayesha|khadija|jahan|nahar)\b|মোঃ|মো:|মোছাঃ|মোসাঃ|মোছা|মোসা|খাতুন|হোসেন|হুসাইন|ইসলাম|বেগম|আক্তার|রহমান|রহিম|করিম|উদ্দিন|আহমেদ|আহম্মদ|আলী|মিয়া|মিয়া|শেখ|কাজী|খন্দকার|সুলতানা|পারভীন|বিবি|হাসান|আব্দুল|আবদুল|আবুল|মোল্লা|মুহাম্মদ|মোহাম্মদ|ফাতেমা|আয়েশা|খাদিজা|জাহান|নাহার/i;

  if (muslimRegex.test(allNames)) return 'Islam';

  const hinduRegex = /\b(?:chandra|kumar|rani|bala|devi|chakraborty|bhattacharya|chatterjee|mukherjee|banerjee|barman|ghosh|bose)\b|চন্দ্র|কুমার|রানী|রাণী|বালা|দেবী|চক্রবর্তী|ভট্টাচার্য|চ্যাটার্জী|মুখার্জী|ব্যানার্জী|বর্মন|ঘোষ|বসু/i;

  if (hinduRegex.test(allNames)) return 'Hinduism';

  return 'Islam';
}

function formatEnglishName(rawName) {
  if (!rawName) return '';
  // Exact names (v4.9.174): internal spacing is preserved as printed
  // — no collapse, and a no-space "MD.APTAB" never gains a space.
  // Only the spelled-out prefix variants swap to MD./MST., keeping
  // whatever whitespace followed them.
  let s = String(rawName).trim();
  s = s.replace(/^(?:mosha|mosa|most|mst|mosammat|musammat|মোছাঃ|মোসাঃ|মোছা|মোসা)[:.]?(\s+)/i, 'MST.$1');
  // A bare prefix (v4.9.55): মোসাঃ on its own is MST., not MOSAH.
  s = s.replace(/^(?:mosha|mosa|most|mst|mosammat|musammat|মোছাঃ|মোসাঃ|মোছা|মোসা)[:.]?$/i, 'MST.');
  s = s.replace(/^(?:md|mohd|मोঃ|মোঃ|মো)[:.]?(\s+)/i, 'MD.$1');
  s = s.replace(/^(?:md|mohd|मोঃ|মোঃ|মো)[:.]?$/i, 'MD.');
  return s.toUpperCase();
}
// (v4.9.149) English names are UPPER CASE in the panel — portal
// check-fill names arrive title-case and must be uppercased.
function uppercaseEnglishNames(data) {
  if (!data) return data;
  const keys = ['name_en', 'father_name_en', 'mother_name_en', 'spouse_name_en', 'nominee_en'];
  const fix = (rec) => { if (rec) for (const k of keys) if (typeof rec[k] === 'string' && rec[k]) rec[k] = rec[k].toUpperCase(); };
  fix(data.head);
  if (Array.isArray(data.family_members)) data.family_members.forEach(fix);
  const corr = data.corrections;
  if (corr) { fix(corr.head); if (corr.members) Object.values(corr.members).forEach(fix); }
  return data;
}

// (v4.9.226) Coalesced session saves: bursts (verdict batches,
// per-keystroke preset edits) collapse into one trailing save
// 150ms after the last call, built from current state at flush
// time. Flush on hide/unload so nothing is lost on close.
let saveSessionTimer = null;
// (v4.9.239) Camera-opening work deferral: a pending session save
// or Raw-JSON sync (both serialize the whole record) must not land
// mid-open and steal the first frame. Work requested while the
// camera opens is remembered and flushed after the first frame,
// on camera close, and forcibly on pagehide/hidden — no data loss.
let panelCameraWorkDeferred = false;
let deferredSessionSavePending = false;
let deferredJsonSyncPending = false;
function beginPanelCameraWorkDefer() { panelCameraWorkDeferred = true; }
function endPanelCameraWorkDefer() {
  if (!panelCameraWorkDeferred) return;
  panelCameraWorkDeferred = false;
  const jsonPending = deferredJsonSyncPending;
  const savePending = deferredSessionSavePending;
  deferredJsonSyncPending = false;
  deferredSessionSavePending = false;
  if (jsonPending && typeof syncJsonOutput === 'function') syncJsonOutput();
  else if (savePending) saveSessionState();
}
function saveSessionState() {
  if (panelCameraWorkDeferred) { deferredSessionSavePending = true; return; }
  if (saveSessionTimer) return;
  saveSessionTimer = setTimeout(() => {
    saveSessionTimer = null;
    if (panelCameraWorkDeferred) { deferredSessionSavePending = true; return; }
    saveSessionStateNow();
  }, 150);
  try { if (saveSessionTimer && typeof saveSessionTimer.unref === 'function') saveSessionTimer.unref(); } catch (e) {}
}
function cancelSaveSessionState() {
  if (saveSessionTimer) { clearTimeout(saveSessionTimer); saveSessionTimer = null; }
  deferredSessionSavePending = false;
}
function flushSaveSessionState(force) {
  if (panelCameraWorkDeferred && !force) { deferredSessionSavePending = true; return; }
  // (v4.9.243) Hide/pagehide flushes only work actually pending —
  // an idle tab must not republish its stale family as the latest
  // cross-tab snapshot merely by being hidden or closed.
  const pending = !!saveSessionTimer || deferredSessionSavePending;
  if (force) {
    panelCameraWorkDeferred = false;
    deferredSessionSavePending = false;
    deferredJsonSyncPending = false;
  }
  if (!pending) return;
  if (saveSessionTimer) { clearTimeout(saveSessionTimer); saveSessionTimer = null; }
  saveSessionStateNow();
}
try {
  window.addEventListener('pagehide', () => flushSaveSessionState(true));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSaveSessionState(true);
  });
} catch (e) {}
function saveSessionStateNow() {
  try {
    if (state.lastExtracted) sanitizeBenefitCardsInData(state.lastExtracted);
    const payload = {
      head: state.head,
      other: state.other,
      pulledImages: state.pulledImages,
      lastExtracted: state.lastExtracted,
      // (v4.9.84) Keep People visible after a reload that follows a
      // failed extraction — without this the flag resets and the blank
      // cards hide again with no way back except re-extracting.
      extractionAttempted: state.extractionAttempted,
      // (v4.9.85) Keep a manual New Form's cards visible after a
      // reload — without this the gate would close again on the
      // restored blank form.
      manualNewForm: state.manualNewForm,
      nextId,
      // (v4.9.103) The NID/BRN check verdicts, so a close + reopen
      // restores them instead of blank cards — the Maps are in-memory
      // only, and a reload wiped every verdict the user already had.
      // Serialised as [key, value] arrays (a Map stringifies to {}).
      nidVerdicts: (typeof nidCheckVerdicts !== 'undefined') ? [...nidCheckVerdicts.entries()] : [],
      mobileVerdicts: (typeof mobileCheckVerdicts !== 'undefined') ? [...mobileCheckVerdicts.entries()] : [],
      benefitVerdicts: (typeof benefitVerdicts !== 'undefined') ? [...benefitVerdicts.entries()] : [],
      brnVerdicts: (typeof brnCheckVerdicts !== 'undefined') ? [...brnCheckVerdicts.entries()] : [],
      // (v4.9.104) The BRN name notes ride with the verdicts, so a
      // close + reopen re-shows them without re-checking.
      brnNameNotes: (typeof brnNameNotes !== 'undefined') ? [...brnNameNotes.entries()] : [],
      // (v4.9.107) The portal spellings behind the notes and the
      // picked names ride with them, so a close + reopen keeps the
      // dropdowns and the picked lines without re-checking.
      brnPortalData: (typeof brnPortalData !== 'undefined') ? [...brnPortalData.entries()] : [],
      brnNamePicked: (typeof brnNamePicked !== 'undefined') ? [...brnNamePicked.entries()] : [],
      // (v4.9.113) The saved AI spellings ride with the portal
      // picks, so a reopen re-offers the AI spelling without
      // re-checking. (v4.9.129) No manual-AI picks are saved any
      // more — the portal is absolute.
      brnNameAi: (typeof brnNameAi !== 'undefined') ? [...brnNameAi.entries()] : [],
      // (v4.9.131) The NID portal names + match state ride
      // the same way, so stored taps / batch skips / restore fill
      // and correct from stored data with no network call.
      nidNameNotes: (typeof nidNameNotes !== 'undefined') ? [...nidNameNotes.entries()] : [],
      nidPortalData: (typeof nidPortalData !== 'undefined') ? [...nidPortalData.entries()] : [],
      nidNamePicked: (typeof nidNamePicked !== 'undefined') ? [...nidNamePicked.entries()] : [],
      nidNameAi: (typeof nidNameAi !== 'undefined') ? [...nidNameAi.entries()] : [],
    };
    postToParent({ action: 'FC_SAVE_SESSION', sessionData: payload });
  } catch (e) {}
}

// --- DOB derivation: pure helpers (v4.9.39) ---
// The same age / gender / relation rules the injector uses on Auto-Fill,
// run live in the panel when a DOB is typed so the user sees the
// defaults before filling. A derived value only ever fills a BLANK
// field — a value the user picked by hand is never overwritten.
// Education for a 27.5+ person defaults to Class 1-4 (190), the
// same guess the removed education popup offered on skip. The user
// can correct it by hand via the card dropdown; an explicit value
// is never overwritten.
const MARRIED_RELATIONS_PANEL = ['Husband', 'Wife', 'Father', 'Mother', 'Father-in-law', 'Mother-in-law', 'Son-in-law', 'Daughter-in-law'];

// Fractional ladder (v4.9.47): `age` is the EXACT age in years —
// calculateAgeFractional(dob) — not whole years. The school bands
// below 18 still use whole years (a 10.7-year-old is still in
// Class 1-4), but the top bands switch mid-year: HSC below 23.5,
// Graduate 23.5–25.5 (honours finishes at 24, masters takes 1.2–1.8
// years in BD), Post Graduate 25.5–27.5, and Class 1-4 from 27.5.
function educationIdForAge(age) {
  if (age === null || age === undefined || age < 0) return null;
  const whole = Math.floor(age);
  if (whole < 3) return 88;      // নিরক্ষর
  if (whole <= 5) return 188;    // Play/Nursery/KG/Pre-Primary
  if (whole === 6) return 189;   // Class 1
  if (whole <= 10) return 190;   // Class 1-4
  if (whole === 11) return 191;  // Class 5/PSC
  if (whole <= 13) return 192;   // Class 6-7
  if (whole === 14) return 89;   // JSC/8th
  if (whole === 15) return 193;  // Class 9
  if (whole < 18) return 90;     // SSC
  if (age < 23.5) return 91;     // HSC
  if (age < 25.5) return 92;     // Graduate
  if (age < 27.5) return 93;     // Post Graduate
  return 190;                    // 27.5+ Class 1-4 guess (v4.9.133, popup removed)
}

// Profession for the head (type-34) or livelihood for a member
// (type-44). Adult male defaults to Farmer / Agriculture (v4.9.39 —
// the user chose কৃষিকাজ over দিনমজুর for their families).
function professionIdForAgeGender(age, gender, isHead) {
  if (age === null || age === undefined || age < 0) return null;
  if (age < 6) return isHead ? 110 : 275;   // little child: Others / Not Applicable
  if (age <= 24) return isHead ? 106 : 220; // student age: Student
  if (gender === 'Female') return isHead ? 181 : 225; // Housewife / Homemaker
  return isHead ? 151 : 210;                 // adult male: Farmer / Agriculture
}

// Spouse-presence marital inference (v4.9.47): a Son is married when
// the household has his wife (a Daughter-in-law), a Daughter when it
// has her husband (a Son-in-law). Only when there is exactly ONE son
// / daughter — with several, nobody knows which one is married, so
// they stay Unmarried and the user picks it by hand. `members` is the
// panel's family_members list. Returns { son, daughter }.
function spousePresenceFlags(members) {
  const list = Array.isArray(members) ? members : [];
  const count = (rel) => list.filter((m) => m && canonicalRelationName(m.relation) === rel).length;
  return {
    son: count('Daughter-in-law') > 0 && count('Son') === 1,
    daughter: count('Son-in-law') > 0 && count('Daughter') === 1
  };
}

function maritalIdForAgeGenderRel(age, gender, relation, isHead, hasSpouse, flags) {
  relation = canonicalRelationName(relation);
  if (age === null || age === undefined || age < 0) return null;
  if (age < 18) return 102; // Unmarried
  // Head: Married / বিবাহিত (101) is the default, with or without a
  // spouse listed yet — the head is married in almost every family
  // here, and the spouse is added by hand afterwards. (Blank was
  // tried in v4.9.44 and reverted: with a blank marital the site
  // hides the spouse-name field and the injector skips the spouse
  // name, so nothing got added when Husband was selected.) A real
  // widow / widower is picked by hand (a hand-picked value is never
  // overwritten).
  if (isHead) return 101; // Married
  if (MARRIED_RELATIONS_PANEL.includes(relation) || relation === 'Head/Self') return 101; // Married
  // Spouse-presence (v4.9.47): a Daughter-in-law in the household
  // proves the (only) Son is married; a Son-in-law proves the (only)
  // Daughter is. Age alone never makes anyone married.
  if (flags && flags.son && relation === 'Son') return 101; // Married
  if (flags && flags.daughter && relation === 'Daughter') return 101; // Married
  return 102; // Unmarried
}

// The three derived ids for one person, or null per field.
// `ageFrac` is the exact age (calculateAgeFractional) — the education
// ladder reads it; when it is not given, the whole-year `age` is used
// (the old whole-year behaviour). `flags` is spousePresenceFlags().
function derivedIdsFor(age, gender, relation, isHead, hasSpouse, ageFrac, flags) {
  if (age === null || age === undefined || age < 0) return { education: null, profession: null, marital: null };
  const education = educationIdForAge(ageFrac !== undefined && ageFrac !== null ? ageFrac : age);
  const profession = professionIdForAgeGender(age, gender, isHead);
  const marital = maritalIdForAgeGenderRel(age, gender, relation, isHead, hasSpouse, flags);
  return { education, profession, marital };
}

function isBlankVal(v) {
  return v === undefined || v === null || String(v).trim() === '';
}

// Student flag (v4.9.78): the site's member-row question
// "বর্তমানে শিক্ষার্থী?" (Currently Student? Age 3–34) rides on the
// record as `is_currently_student` (1 Yes / 0 No). The injector fills
// the row radio from it; the panel now stores and shows it on the
// person's own card, next to the profession. The PROFESSION drives it:
// Student (member livelihood 220 / head profession 106) => Yes — at
// any age, so a hand-picked 25+ student still gets Yes. A hand pick
// of the flag itself wins over the derivation (see studentFlagHandSet).
//
// studentFlagHandSet holds the person keys ('head' or the member's
// nid_or_brn) whose flag was picked BY HAND on the card — for those
// people the derivation never touches the flag. It is cleared on a
// Pull/Import/restore (normalizeOutput preserveOrder), because the
// record the form holds IS the hand value then.
const studentFlagHandSet = new Set();

function studentIdKey(record, isHead) {
  return isHead ? 'head' : (record && record.nid_or_brn ? String(record.nid_or_brn) : null);
}

// The flag a record SHOULD have right now: profession Student => 1.
// (v4.9.80) An explicitly set non-Student profession beats the age
// rule: the profession the user picked wins — a 6-24-year-old
// Farmer/Housewife is NOT a student. The age rule (6-24 => 1, 25+ => 0,
// 0-5 => 0) only applies when no profession is set. The age-24 cap on
// DERIVING the Student profession itself is NOT changed here (open
// question for the user).
function studentFlagForRecord(record, isHead) {
  if (!record) return 0;
  const prof = isHead ? record.profession : record.livelihood_profession_id;
  if (Number(prof) === (isHead ? 106 : 220)) return 1;
  if (prof !== undefined && prof !== null && String(prof).trim() !== '') return 0;
  const age = calculateAgeYears(record.dob);
  if (age === null || age < 0) return 0;
  if (age <= 5) return 0;
  return age <= 24 ? 1 : 0;
}

// Sync the record's flag to what it should be. force=true (a hand
// profession pick) overwrites even a hand-set flag — the profession
// drives it. force=false (a DOB re-derivation) skips a hand-set flag.
// Returns true when the flag changed.
function syncStudentFlag(record, isHead, force) {
  if (!record) return false;
  const key = studentIdKey(record, isHead);
  if (!force && key && studentFlagHandSet.has(key)) return false;
  const want = studentFlagForRecord(record, isHead);
  if (Number(record.is_currently_student) === want) return false;
  record.is_currently_student = want;
  return true;
}

// Govt job holder (v4.9.122): the member's profession drives it —
// Govt Job (213) => Yes (1), any other profession => No (0). The
// site's member form has the is_gov_job_holder Yes/No radio but never
// derives it from the profession, and the card has no row for it
// (removed v4.9.65 as unnecessary), so this derivation is the only
// source. The head has no such field on the site — members only.
// With no profession on file the flag is 0 (the radio's No is the
// safe fill); a pulled Yes is never clobbered here — only in
// normalizeOutput, when a profession is set, does the profession win.
function govtJobFlagForRecord(record) {
  if (!record) return 0;
  const aliasDef = typeof professionAliasDef === 'function' ? professionAliasDef(record.profession_alias) : null;
  if (aliasDef) return aliasDef.govJobHolder;
  const prof = record.livelihood_profession_id;
  if (prof === undefined || prof === null || String(prof).trim() === '') return 0;
  return Number(prof) === 213 ? 1 : 0;
}

// Sync the record's govt-job flag to what the profession implies.
// There is no hand-set to respect — no card row for the flag — so
// every sync follows the profession. Returns true when it changed.
function syncGovtJobFlag(record) {
  if (!record) return false;
  const want = govtJobFlagForRecord(record);
  if (Number(record.is_gov_job_holder) === want) return false;
  record.is_gov_job_holder = want;
  return true;
}

// Fill a record's blank education / profession / marital from its DOB.
// isHead: the head uses the type-34 profession list and the
// `profession` + `marital_status` keys; a member uses the type-44
// livelihood list and `livelihood_profession_id` + `maritial_status_id`.
// Returns the keys that were filled, so the caller can refresh the
// matching selects in place.
function deriveFromDob(targetObj, isHead, hasSpouse, flags) {
  const filled = [];
  if (!targetObj) return filled;
  const age = calculateAgeYears(targetObj.dob);
  if (age === null || age < 0) return filled;
  const ageFrac = calculateAgeFractional(targetObj.dob);
  const ids = derivedIdsFor(age, targetObj.gender, isHead ? 'Head/Self' : (targetObj.relation || ''), isHead, hasSpouse, ageFrac, flags);
  if (ids.education !== null && isBlankVal(targetObj.education_status_id)) {
    targetObj.education_status_id = ids.education; filled.push('education_status_id');
  }
  if (isHead) {
    if (ids.profession !== null && isBlankVal(targetObj.profession)) { targetObj.profession = ids.profession; filled.push('profession'); }
    if (isHead) syncHeadProfession(targetObj);
  } else {
    if (ids.profession !== null && isBlankVal(targetObj.livelihood_profession_id)) { targetObj.livelihood_profession_id = ids.profession; filled.push('livelihood_profession_id'); }
  }
  if (ids.marital !== null) {
    if (isHead) {
      if (isBlankVal(targetObj.marital_status)) { targetObj.marital_status = ids.marital; targetObj.maritial_status_id = ids.marital; filled.push('marital_status'); }
    } else {
      if (isBlankVal(targetObj.maritial_status_id)) { targetObj.maritial_status_id = ids.marital; targetObj.marital_status = ids.marital; filled.push('marital_status'); }
    }
  }
  // Student flag (v4.9.78): the derived profession may make the person
  // a student (6-24) — fill the flag when it is still BLANK, unless it
  // was hand-picked. Like every other field deriveFromDob fills, a
  // value already on the record (typed on the card, pulled, imported)
  // is never overwritten here: recalculateHouseholdSummary re-runs
  // this on every normalizeOutput, and a hand-set No next to a Student
  // profession must survive it. The profession pick itself syncs the
  // flag (force=true) when it changes, and a DOB correction re-syncs
  // it through applyDerivedChange.
  if (isBlankVal(targetObj.is_currently_student) && syncStudentFlag(targetObj, isHead, false)) filled.push('is_currently_student');
  // Govt job holder (v4.9.122, members only): a DOB-derived Govt Job
  // (213) marks the flag Yes. Blank-only, like the student flag —
  // a value already on the record (pulled, imported) is never
  // overwritten here.
  if (!isHead && isBlankVal(targetObj.is_gov_job_holder) && syncGovtJobFlag(targetObj)) filled.push('is_gov_job_holder');
  return filled;
}

// Apply a re-derivation: for each field, if it is blank or still holds
// the OLD derivation (it was auto-filled, not hand-picked), set it to
// the NEW derivation — or clear it when the new age/relation has no
// derivation. A
// hand-picked value differs from the old derivation and is left alone.
// Returns the changed keys.
function applyDerivedChange(targetObj, oldIds, newIds, isHead) {
  if (!targetObj || !oldIds || !newIds) return [];
  const changed = [];
  const maybe = (key, oldVal, newVal) => {
    const cur = targetObj[key];
    const blank = isBlankVal(cur);
    const wasDerived = oldVal !== null && oldVal !== undefined && !blank && Number(cur) === Number(oldVal);
    if (!blank && !wasDerived) return; // hand-picked — leave alone
    if (newVal === null || newVal === undefined) {
      if (wasDerived) { targetObj[key] = undefined; changed.push(key); }
      return;
    }
    if (Number(cur) !== Number(newVal)) { targetObj[key] = Number(newVal); changed.push(key); }
  };
  maybe('education_status_id', oldIds.education, newIds.education);
  if (isHead) {
    const beforeProf = targetObj.profession;
    maybe('profession', oldIds.profession, newIds.profession);
    // A derived profession change re-mirrors the head-row livelihood
    // (unless it is the explicit গৃহকর্মী 219, which is a hand pick).
    if (changed.includes('profession') && Number(targetObj.livelihood_profession_id) !== 219) {
      const ageNow = calculateAgeYears(targetObj.dob);
      targetObj.livelihood_profession_id = (ageNow !== null && ageNow >= 0 && ageNow < 6 && Number(targetObj.profession) === 110)
        ? 275 : HEAD_TO_LIVELIHOOD_PROFESSION[Number(targetObj.profession)];
    } else if (beforeProf !== targetObj.profession) {
      syncHeadProfession(targetObj);
    }
  }
  else maybe('livelihood_profession_id', oldIds.profession, newIds.profession);
  if (isHead) maybe('marital_status', oldIds.marital, newIds.marital);
  else maybe('maritial_status_id', oldIds.marital, newIds.marital);
  // Keep the two marital spellings in sync.
  if (changed.includes('marital_status') && isHead) targetObj.maritial_status_id = targetObj.marital_status;
  if (changed.includes('maritial_status_id') && !isHead) targetObj.marital_status = targetObj.maritial_status_id;
  // Student flag (v4.9.78): a profession change (e.g. the age crossing
  // 24, or a hand-picked Student) re-syncs the flag — unless hand-set.
  if (syncStudentFlag(targetObj, isHead, false)) changed.push('is_currently_student');
  // Govt job holder (v4.9.122, members only): a profession change
  // re-syncs the flag the same way — there is no hand-set flag to
  // protect, the profession is the source of truth.
  if (!isHead && syncGovtJobFlag(targetObj)) changed.push('is_gov_job_holder');
  return changed;
}

// After a DOB change, re-derive the fields that still hold the OLD
// age's derived value (they were auto-filled, not hand-picked).
// `oldAgeFrac` is the exact age before the change — the old education
// was derived from it, so the comparison must use it too (a whole-year
// old age would misread a 23.7-year-old's Graduate as hand-picked).
function rederiveFromDobChange(targetObj, oldAge, isHead, hasSpouse, oldAgeFrac, flags) {
  if (!targetObj) return [];
  const newAge = calculateAgeYears(targetObj.dob);
  if (newAge === null || newAge < 0) return [];
  // No whole-year shortcut here: a DOB change inside one whole year
  // can still cross a fractional band (23.2 -> 23.7 is HSC -> Graduate).
  const newAgeFrac = calculateAgeFractional(targetObj.dob);
  const rel = isHead ? 'Head/Self' : (targetObj.relation || '');
  const oldIds = derivedIdsFor(oldAge, targetObj.gender, rel, isHead, hasSpouse, oldAgeFrac, flags);
  const newIds = derivedIdsFor(newAge, targetObj.gender, rel, isHead, hasSpouse, newAgeFrac, flags);
  return applyDerivedChange(targetObj, oldIds, newIds, isHead);
}

// After a relation change, re-derive the fields that still hold the
// derivation for the OLD relation (marital + profession depend on it).
function rederiveFromRelationChange(targetObj, oldRelation, isHead, hasSpouse, flags) {
  if (!targetObj) return [];
  const age = calculateAgeYears(targetObj.dob);
  if (age === null || age < 0) return [];
  const ageFrac = calculateAgeFractional(targetObj.dob);
  const newRel = isHead ? 'Head/Self' : (targetObj.relation || '');
  if (oldRelation === newRel) return [];
  const oldIds = derivedIdsFor(age, targetObj.gender, oldRelation, isHead, hasSpouse, ageFrac, flags);
  const newIds = derivedIdsFor(age, targetObj.gender, newRel, isHead, hasSpouse, ageFrac, flags);
  return applyDerivedChange(targetObj, oldIds, newIds, isHead);
}

// After a gender change, re-derive the profession (it depends on gender).
function rederiveFromGenderChange(targetObj, oldGender, isHead, hasSpouse, flags) {
  if (!targetObj) return [];
  const age = calculateAgeYears(targetObj.dob);
  if (age === null || age < 0) return [];
  if (oldGender === targetObj.gender) return [];
  const ageFrac = calculateAgeFractional(targetObj.dob);
  const rel = isHead ? 'Head/Self' : (targetObj.relation || '');
  const oldIds = derivedIdsFor(age, oldGender, rel, isHead, hasSpouse, ageFrac, flags);
  const newIds = derivedIdsFor(age, targetObj.gender, rel, isHead, hasSpouse, ageFrac, flags);
  return applyDerivedChange(targetObj, oldIds, newIds, isHead);
}

// A grandchild's father (v4.9.48): the head's Son, or the Son-in-law
// (the Daughter's husband — the father of the Daughter's children).
// Never the Husband: he is the grandfather, not the father. Names
// only — a member with no name typed yet is not a candidate.
function fatherCandidatesFor(data) {
  const out = [];
  if (!data || !Array.isArray(data.family_members)) return out;
  data.family_members.forEach((m) => {
    if (!m || (m.relation !== 'Son' && m.relation !== 'Son-in-law')) return;
    const name = (m.name_bn && String(m.name_bn).trim()) || (m.name_en && String(m.name_en).trim());
    if (name) out.push({ name, relation: m.relation });
  });
  return out;
}

// A son/daughter's parents: the mother is the female head (or the Wife
// member when the head is male); the father is the male head (or the
// Husband member when the head is female). Names only — no guessing.
function parentNamesFor(data) {
  let father = '', mother = '';
  const head = data && data.head;
  if (head) {
    if (head.gender === 'Male' && (head.name_bn || head.name_en)) father = head.name_bn || head.name_en;
    if (head.gender === 'Female' && (head.name_bn || head.name_en)) mother = head.name_bn || head.name_en;
  }
  if (Array.isArray(data && data.family_members)) {
    for (const m of data.family_members) {
      if (!father && m.relation === 'Husband' && (m.name_bn || m.name_en)) father = m.name_bn || m.name_en;
      if (!mother && m.relation === 'Wife' && (m.name_bn || m.name_en)) mother = m.name_bn || m.name_en;
    }
  }
  return { father, mother };
}

// Fill a son/daughter's blank father/mother names from the parents
// above. Never overwrites a name the user typed. Returns the member
// indexes that gained a name, so the caller can refresh those inputs.
function applyChildParentNames(data) {
  const changed = [];
  if (!data || !Array.isArray(data.family_members)) return changed;
  const parents = parentNamesFor(data);
  data.family_members.forEach((m, idx) => {
    if (m.relation !== 'Son' && m.relation !== 'Daughter') return;
    let did = false;
    if (parents.father && (!m.father_name_bn || !String(m.father_name_bn).trim())) { m.father_name_bn = parents.father; did = true; }
    if (parents.mother && (!m.mother_name_bn || !String(m.mother_name_bn).trim())) { m.mother_name_bn = parents.mother; did = true; }
    if (did) changed.push(idx);
  });
  // Grandchildren (v4.9.48): a Nati/Natni's father is one of the
  // candidates above. With exactly one candidate it is determined,
  // not a guess — fill it. With several, leave it blank: the card's
  // father-picker dropdown lets the user choose.
  const grandFathers = fatherCandidatesFor(data);
  data.family_members.forEach((m, idx) => {
    if (m.relation !== 'Grandson' && m.relation !== 'Granddaughter') return;
    if (grandFathers.length === 1 && (!m.father_name_bn || !String(m.father_name_bn).trim())) {
      m.father_name_bn = grandFathers[0].name;
      changed.push(idx);
    }
  });
  return changed;
}
// --- end DOB derivation pure helpers ---

// --- Bangla name -> Banglish transliteration (v4.9.64) ---
// Typing a Bangla name fills the matching English (Banglish) field.
// Pure functions, so they are easy to test. Orthographic
// transliteration: each consonant carries its inherent 'o' unless a
// vowel sign (kar), a hasanta (join) or a word-end follows — the
// user writes O more than A (সুমন -> SUMON, রতন -> ROTON, করিম ->
// KORIM, জীবন -> JIBON). A plain word-final consonant takes no
// vowel (করিম -> KORIM, আব্দুল -> ABDUL). A plain consonant in the
// middle of a word drops its 'o' only when the next consonant
// carries a vowel sign (শারমিন -> SHARMIN, সুলতানা -> SULTANA);
// it keeps the 'o' when the next consonant is word-final (সুজন ->
// SUJON), when the next consonant is itself hasanta-joined (বসন্ত
// -> BOSONTA), or before য় (বিজয়া -> BIJOYA). The old rule
// dropped it for every medial consonant and mangled common names
// (সুজন -> SUJN, জীবন -> JIBN); dropping it for none mangled the
// other side (শারমিন -> SHARAMIN, ইসলাম -> ISALAM). Only the
// plain inherent vowel is 'o': the conjunct paths keep 'a' — a
// word-final consonant closing a conjunct (চন্দ্র -> CHANDRA),
// the স/শ/জ + hasanta + ব block (স্বপন -> SWAPAN, বিশ্বাস ->
// BISHWAS, উজ্জ্বল -> UJJWAL), and a consonant before a sign
// (বাংলা -> BANGLA).
// Conjuncts with their own sound: জ্জ -> ZZ (রাজ্জাক -> RAZZAK,
// ইজ্জত -> IZZAT), স/শ/জ + hasanta + ব -> SW/SHW/JW (স্বপন ->
// SWAPAN, স্বাধীন -> SWADHIN, বিশ্বাস -> BISHWAS, ঈশ্বর ->
// ISHWAR), word-initial ইউ -> YU (ইউসুফ -> YUSUF, ইউনুস ->
// YUNUS) and ইয় -> YA (ইয়াসিন -> YASIN, ইয়াকুব -> YAKUB), and
// ো/ু + য় -> W (আনোয়ার -> ANOWAR, জুয়েল -> JUWEL, মনোয়ারা ->
// MONOWARA). A standalone ও after a vowel is a W glide too
// (তাওহীদ -> TAWHID, আওলাদ -> AWLAD). The য় rules are scoped
// to after ো/ু/ও on purpose: মায়া -> MAYA and আয়েশা -> AYESHA
// keep YA/YE, and a bare য় -> W would break both. Common name
// words no rule can get right (one spelling, two sounds — আজিজ
// -> AZIZ but সাজিদ -> SAJID, ছ as S in নেছা/মুরছালিন, জ as Z
// in রেজা/নজরুল/গাজী, the OY names জয়/বিজয়া/ভয়, and the
// surnames চৌধুরী/ভূঁইয়া/শেখ, and the names that keep 'a' —
// আলম, সরকার, চন্দ্র, প্রদীপ, অঞ্জন, জয়া, ওমর, তসলিমা, সঞ্জয়)
// live in BN_NAME_FIXES. The result is
// always uppercase, and মোঃ / মোছাঃ become MD. / MST. like
// formatEnglishName. If the transliteration is wrong for a name,
// the user edits the EN field by hand — the panel never overwrites
// a hand-edited EN value.
const BN_NAME_FIXES = {
  'বেগম': 'BEGUM',
  'রহমান': 'RAHMAN',
  'পারভীন': 'PARVIN',
  'হোসেন': 'HOSSAIN',
  'হুসাইন': 'HUSSAIN',
  'মোহাম্মদ': 'MOHAMMAD',
  'মুহাম্মদ': 'MUHAMMAD',
  'কমল': 'KOMOL',
  'অমল': 'OMOL',
  'বিমল': 'BIMOL',
  'রাজ্জাক': 'RAZZAK',
  'আনোয়ার': 'ANOWAR',
  'আনোয়ারা': 'ANOWARA',
  'মনোয়ারা': 'MONOWARA',
  'নেছা': 'NESA',
  'হোসাইন': 'HOSSAIN',
  'ইউসুফ': 'YUSUF',
  'ইউনুস': 'YUNUS',
  'স্বপন': 'SWAPAN',
  'উজ্জ্বল': 'UJJWAL',
  'উজ্জ্বলা': 'UJJWALA',
  'তানভীর': 'TANVIR',
  'পারভেজ': 'PARVEZ',
  'শাহনোয়াজ': 'SHAHNAWAZ',
  'আজিজ': 'AZIZ',
  'আজম': 'AZAM',
  'রেজা': 'REZA',
  'রেজাউল': 'REZAUL',
  'নজরুল': 'NAZRUL',
  'ফজল': 'FAZL',
  'নাজমুল': 'NAZMUL',
  'ওয়াজেদ': 'WAZED',
  'মোয়াজ্জেম': 'MOAZZEM',
  'বিজয়া': 'BIJOYA',
  'বিজয়': 'BIJOY',
  'অজয়': 'AJOY',
  'জয়': 'JOY',
  'সুজয়': 'SUJOY',
  'জয়নাল': 'JOYNAL',
  'শাহনাওয়াজ': 'SHAHNAWAZ',
  // ছ as S (the user's own drafts spell it so), জ as Z, the
  // OY names no rule can spell, and the surnames.
  'মুরছালিন': 'MURSALIN',
  'মুছা': 'MUSA',
  'ছালাম': 'SALAM',
  'ছাত্তার': 'SATTAR',
  'আইয়ুব': 'AYUB',
  'ইলিয়াস': 'ILIAS',
  'জিয়া': 'ZIA',
  'জিয়াউর': 'ZIAUR',
  'আজিজুল': 'AZIZUL',
  'আজাদ': 'AZAD',
  'ফজলুল': 'FAZLUL',
  'সাজ্জাদ': 'SAJJAD',
  'ইকবাল': 'IQBAL',
  'মিজান': 'MIZAN',
  'মিজানুর': 'MIZANUR',
  'রমজান': 'RAMZAN',
  'আলমগীর': 'ALAMGIR',
  'গাজী': 'GAZI',
  'কাজী': 'KAZI',
  'মির্জা': 'MIRZA',
  'সৈয়দ': 'SYED',
  'চৌধুরী': 'CHOWDHURY',
  'ভূঁইয়া': 'BHUIYAN',
  'শেখ': 'SHEIKH',
  'চক্রবর্তী': 'CHAKRABARTY',
  'আওয়াজ': 'AWAZ',
  'স্নেহা': 'SNEHA',
  'স্মৃতি': 'SMRITI',
  'ভয়': 'BHOY',
  'নয়ন': 'NOYON',
  'নয়না': 'NOYONA',
  'অভয়': 'ABHOY',
  'ডালিমন': 'DALIMON',
  'কুয়াশা': 'KUASHA',
  // Names that keep 'a' under the O-default (v4.9.64) — the rule
  // would give them 'o' (ALOM, SORKAR, CHONDRA), but the NID
  // spelling keeps 'a'.
  'চন্দ্র': 'CHANDRA',
  'প্রদীপ': 'PRADIP',
  'অঞ্জন': 'ANJAN',
  'জয়া': 'JAYA',
  'সরকার': 'SARKAR',
  'কাঞ্চন': 'KANCHAN',
  'অঞ্জলি': 'ANJALI',
  'আলম': 'ALAM',
  'রজব': 'RAJAB',
  'কেশব': 'KESHAB',
  'ওমর': 'OMAR',
  'নজিরুল': 'NAJIRUL',
  'তসলিমা': 'TASLIMA',
  'সঞ্জয়': 'SANJOY'
};
const BN_CONSONANT = {
  'ক': 'K', 'খ': 'KH', 'গ': 'G', 'ঘ': 'GH', 'ঙ': 'NG',
  'চ': 'CH', 'ছ': 'CH', 'জ': 'J', 'ঝ': 'JH', 'ঞ': 'N',
  'ট': 'T', 'ঠ': 'TH', 'ড': 'D', 'ঢ': 'DH', 'ণ': 'N',
  'ত': 'T', 'থ': 'TH', 'দ': 'D', 'ধ': 'DH', 'ন': 'N',
  'প': 'P', 'ফ': 'F', 'ব': 'B', 'ভ': 'BH', 'ম': 'M',
  'য': 'Y', 'র': 'R', 'ল': 'L', 'শ': 'SH', 'ষ': 'SH', 'স': 'S', 'হ': 'H',
  'ড়': 'R', 'ঢ়': 'RH', 'য়': 'Y', 'ৎ': 'T'
};
const BN_VOWEL = {
  'অ': 'A', 'আ': 'A', 'ই': 'I', 'ঈ': 'I', 'উ': 'U', 'ঊ': 'U',
  'ঋ': 'RI', 'এ': 'E', 'ঐ': 'OI', 'ও': 'O', 'ঔ': 'OU'
};
const BN_KAR = {
  'া': 'A', 'ি': 'I', 'ী': 'I', 'ু': 'U', 'ূ': 'U',
  'ৃ': 'RI', 'ে': 'E', 'ৈ': 'OI', 'ো': 'O', 'ৌ': 'OU'
};
const BN_SIGN = { 'ং': 'NG', 'ঃ': 'H', 'ঁ': 'N' };
const BN_HASANTA = '্';
const BN_NUKTA = '়';
// A nukta after a consonant changes its sound (য + ় = য়). The
// nukta is a separate code point, so it is handled here rather than
// as its own letter.
const BN_NUKTA_FORM = {
  'য': 'Y', 'ড': 'R', 'ঢ': 'RH', 'ক': 'Q', 'খ': 'KH',
  'গ': 'GH', 'জ': 'Z', 'ফ': 'F'
};

function transliterateBanglaWord(word) {
  if (!word) return '';
  if (BN_NAME_FIXES[word]) return BN_NAME_FIXES[word];
  const chs = [...word];
  let out = '';
  for (let i = 0; i < chs.length; i++) {
    const ch = chs[i];
    const prev = chs[i - 1];
    // Word-initial ইউ -> YU (ইউসুফ -> YUSUF): two vowels in a row
    // would otherwise come out IU.
    if (i === 0 && ch === 'ই' && (chs[1] === 'উ' || chs[1] === 'ু')) {
      out += 'YU';
      i = 1;
      continue;
    }
    // Word-initial ইয় -> YA (ইয়াসিন -> YASIN, ইয়াসমিন ->
    // YASMIN, ইয়াকুব -> YAKUB): the য় is silent as a
    // consonant here, the ই is the Y.
    if (i === 0 && ch === 'ই' && chs[1] === 'য়') {
      out += 'Y';
      i = 1;
      continue;
    }
    if (i === 0 && ch === 'ই' && chs[1] === 'য' && chs[2] === BN_NUKTA) {
      out += 'Y';
      i = 2;
      continue;
    }
    // ও + য়া -> WA (ওয়াসিম -> WASIM, আওয়াল -> AWAL): the ও is
    // the W's vowel, not a separate O — without this, ওয়াসিম
    // comes out OWASIM.
    if (ch === 'ও' && chs[i + 1] === 'য' && chs[i + 2] === BN_NUKTA && chs[i + 3] === 'া') {
      out += 'WA';
      i = i + 3;
      continue;
    }
    if (ch === 'ও' && chs[i + 1] === '\u09DF' && chs[i + 2] === 'া') {
      out += 'WA';
      i = i + 2;
      continue;
    }
    if (BN_CONSONANT[ch]) {
      // জ্জ -> ZZ (রাজ্জাক -> RAZZAK, ইজ্জত -> IZZAT): both halves
      // of the geminate are Z. Not applied when the second জ opens
      // another conjunct (জ্জ্ব, as in উজ্জ্বল — covered by
      // BN_NAME_FIXES), where the J sound stays.
      if (ch === 'জ' && chs[i + 1] === BN_HASANTA && chs[i + 2] === 'জ' && chs[i + 3] !== BN_HASANTA) {
        const after2 = chs[i + 3];
        if (after2 && BN_KAR[after2]) { out += 'ZZ' + BN_KAR[after2]; i = i + 3; }
        else if (after2 && BN_SIGN[after2]) { out += 'ZZA' + BN_SIGN[after2]; i = i + 3; }
        else if (!after2) { out += 'ZZ'; i = i + 2; }
        else { out += 'ZZA'; i = i + 2; }
        continue;
      }
      // স/শ/জ + hasanta + ব -> SW/SHW/JW (স্বপন -> SWAPAN,
      // স্বাধীন -> SWADHIN, বিশ্বাস -> BISHWAS, ঈশ্বর -> ISHWAR,
      // অশ্বিনী -> ASHWINI, উজ্জ্বল -> UJJWAL via the জ্জ rule
      // falling through here).
      if ((ch === 'স' || ch === 'শ' || ch === 'জ') && chs[i + 1] === BN_HASANTA && chs[i + 2] === 'ব') {
        const afterB = chs[i + 3];
        const bw = BN_CONSONANT[ch] + 'W';
        if (afterB && BN_KAR[afterB]) { out += bw + BN_KAR[afterB]; i = i + 3; }
        else { out += bw + 'A'; i = i + 2; }
        continue;
      }
      // ো/ু + য় -> W (আনোয়ার -> ANOWAR, জুয়েল -> JUWEL,
      // মনোয়ারা -> MONOWARA). The য় is য + nukta in real text
      // (or the standalone U+09DF letter); the following kar
      // rides along. Scoped to after ো/ু/ও on purpose: মায়া ->
      // MAYA and আয়েশা -> AYESHA keep YA/YE. Known limit:
      // native খোয়া/ধোয়া-style words come out KHOWA/DHOWA —
      // they are not person names; কুয়াশা is covered by
      // BN_NAME_FIXES (KUASHA, not KUWASHA).
      if (prev === 'ো' || prev === 'ু' || prev === 'ও') {
        if (ch === 'য' && chs[i + 1] === BN_NUKTA && chs[i + 2] && BN_KAR[chs[i + 2]]) {
          out += 'W' + BN_KAR[chs[i + 2]];
          i = i + 2;
          continue;
        }
        if (ch === '\u09DF' && chs[i + 1] && BN_KAR[chs[i + 1]]) {
          out += 'W' + BN_KAR[chs[i + 1]];
          i = i + 1;
          continue;
        }
      }
      // A nukta right after the consonant changes its sound.
      let base = BN_CONSONANT[ch];
      let j = i + 1;
      if (chs[j] === BN_NUKTA) {
        base = BN_NUKTA_FORM[ch] || base;
        j++;
      }
      const next = chs[j];
      if (next && BN_KAR[next]) { out += base + BN_KAR[next]; i = j; }
      else if (next === BN_HASANTA) { out += base; i = j; }
      else if (next && BN_SIGN[next]) { out += base + 'A' + BN_SIGN[next]; i = j; }
      else if (!next) { out += base + (prev === BN_HASANTA ? 'A' : ''); }
      // A plain consonant in the middle of the word (next is another
      // consonant): drop the inherent 'o' only when that next
      // consonant carries a vowel sign — শারমিন -> SHARMIN, সুলতানা
      // -> SULTANA. Keep it otherwise: next consonant word-final
      // (সুজন -> SUJON), next consonant hasanta-joined (বসন্ত ->
      // BOSONTA), this consonant is the second half of a conjunct,
      // or the next consonant is য় (বিজয়া -> BIJOYA). Names that
      // keep 'a' instead (প্রদীপ, অঞ্জন, জয়া, সরকার) live in
      // BN_NAME_FIXES.
      else {
        let afterNext = chs[j + 1];
        if (afterNext === BN_NUKTA) afterNext = chs[j + 2];
        // The next consonant is য/য় (a glide, either spelling) if
        // it is য or the standalone U+09DF letter.
        const nextIsGlide = next === 'য' || next === '\u09DF';
        const drops = i > 0 && prev !== BN_HASANTA && !nextIsGlide && afterNext && BN_KAR[afterNext];
        out += base + (drops ? '' : 'O');
      }
    } else if (BN_VOWEL[ch]) {
      if (ch === 'ও' && prev && (BN_VOWEL[prev] || BN_KAR[prev])) {
        // A standalone ও after a vowel is a W glide (তাওহীদ ->
        // TAWHID, আওলাদ -> AWLAD). Before য় it is handled
        // above (ওয়াসিম -> WASIM, দেওয়ান -> DEWAN);
        // word-initially it stays O (ওমর -> OMAR, ওসমান -> OSMAN).
        out += 'W';
      } else {
        out += BN_VOWEL[ch];
      }
    } else if (BN_KAR[ch]) {
      out += BN_KAR[ch];
    } else if (BN_SIGN[ch]) {
      out += BN_SIGN[ch];
    } else if (ch === BN_HASANTA || ch === BN_NUKTA) {
      // stray hasanta / nukta — skip
    } else if (/[A-Za-z0-9]/.test(ch)) {
      out += ch;
    } else if (ch === '.' || ch === '-') {
      out += ch;
    }
    // other punctuation is dropped
  }
  return out;
}

function transliterateBanglaToEnglish(bn) {
  if (!bn) return '';
  let s = String(bn).trim().replace(/\s+/g, ' ');
  if (!s) return '';
  // মোঃ / মোছাঃ prefixes become MD. / MST. (same as formatEnglishName).
  // A bare prefix (v4.9.55): মোসাঃ typed alone — no following name
  // yet — is MST. too, not the orthographic MOSAH. Same for মোঃ.
  let prefix = '';
  const mstM = s.match(/^(?:মোছাঃ|মোসাঃ|মোছা|মোসা)[:.]?(?:\s+|$)/);
  const mdM = s.match(/^(?:মোঃ|মো)[:.]?(?:\s+|$)/);
  if (mstM) { prefix = 'MST. '; s = s.slice(mstM[0].length); }
  else if (mdM) { prefix = 'MD. '; s = s.slice(mdM[0].length); }
  const words = s.split(' ').map((w) => transliterateBanglaWord(w)).filter(Boolean);
  return (prefix + words.join(' ')).replace(/\s+/g, ' ').trim().toUpperCase();
}
// --- end Bangla name -> Banglish transliteration ---

// --- Household count groups (v4.9.40) ---
// Who is counted in each group, so the user can verify the counts.
// Pure helpers: the breakdown is shown under the Household Counts
// card, and the hand-typed count (count_overrides) is shown next to
// the auto count when they differ.
function householdCountGroups(data) {
  const people = [];
  if (data.head && (data.head.nid || data.head.name_bn || data.head.name_en || data.head.dob)) {
    people.push({ ...data.head, _isHead: true });
  }
  if (Array.isArray(data.family_members)) {
    data.family_members.forEach((m) => people.push({ ...m, _isHead: false }));
  }
  const label = (p) => p.name_bn || p.name_en || (p._isHead ? 'প্রধান' : (p.relation || 'সদস্য'));
  const males = people.filter((p) => (p.gender || '').toLowerCase() === 'male');
  const females = people.filter((p) => (p.gender || '').toLowerCase() === 'female');
  const children = people.filter((p) => {
    const a = calculateAgeYears(p.dob);
    return a !== null && a >= 0 && a < 18;
  });
  return {
    total: people.length || 1,
    male: males.map(label),
    female: females.map(label),
    children: children.map(label)
  };
}

function countBreakdownHtml(data) {
  const groups = householdCountGroups(data);
  const overrides = (data.form_defaults && data.form_defaults.count_overrides) || {};
  const line = (label, names, auto, key) => {
    // A group with nobody in it says nothing (v4.9.41) — the counts
    // are already on the pills, so "অটো 0 জন: কেউ নেই" is just noise.
    // Only groups that actually have members are listed.
    if (!names.length) return '';
    const eff = overrides[key];
    const effNote = (eff !== undefined && eff !== null && eff !== auto) ? `, হাতে লেখা ${eff} জন` : '';
    return `<div>${escapeHtml(label)} — অটো ${escapeHtml(auto)} জন${escapeHtml(effNote)}: ${names.map(escapeHtml).join(', ')}</div>`;
  };
  return [
    line('পুরুষ', groups.male, groups.male.length, 'male_count'),
    line('মহিলা', groups.female, groups.female.length, 'female_count'),
    line('শিশু (<18)', groups.children, groups.children.length, 'children_under_18')
  ].filter(Boolean).join('');
}
// --- end household count groups ---

// Household Q29 + abroad-count selects (v4.9.156): show the derived
// values and disable hand edits while member toggles drive them, so
// the two never fight. Before any toggle is touched they stay
// editable (a pulled draft's values can still be corrected by hand).
function updateAbroadHouseholdControls(data, active) {
  if (typeof document === 'undefined' || !document.querySelectorAll) return;
  const head = (data && data.head) || {};
  ['pmt_remittance', 'program_abroad_male', 'program_abroad_female', 'program_abroad_hijra'].forEach((k) => {
    document.querySelectorAll(`select[data-field="${k}"]`).forEach((sel) => {
      const v = head[k];
      sel.value = (v === undefined || v === null || String(v).trim() === '') ? '' : String(v);
      sel.disabled = !!active;
      sel.title = active ? 'সদস্যদের বিদেশে আছে কিনা থেকে অটো' : '';
      if (typeof toggleWarning === 'function') toggleWarning(sel);
      if (k !== 'pmt_remittance') {
        const row = sel.closest ? sel.closest('.record-row') : null;
        if (row) row.style.display = Number(head.pmt_remittance) === 275 ? '' : 'none';
      }
    });
  });
}

// Household Q22 select (v4.9.172): reflect agriculture derivation
// live and lock while active, so hand pick never fights profession.
function updatePmtOccupationControl(data, active) {
  if (typeof document === 'undefined' || !document.querySelectorAll) return;
  const head = (data && data.head) || {};
  document.querySelectorAll('select[data-field="pmt_occupation"]').forEach((sel) => {
    const v = head.pmt_occupation;
    sel.value = (v === undefined || v === null || String(v).trim() === '') ? '' : String(v);
    sel.disabled = !!active;
    sel.title = active ? 'কৃষিকাজ থেকে অটো' : '';
  });
}

function recalculateHouseholdSummary(data) {
  if (!data) return;
  if (typeof uppercaseEnglishNames === 'function') uppercaseEnglishNames(data);
  const allPeople = [];
  if (data.head && (data.head.nid || data.head.name_bn || data.head.name_en || data.head.dob)) {
    // Gender from the name (v4.9.37): typing মোঃ / মোছাঃ fills the
    // gender live, the same way the religion already fills. Only when
    // the gender is blank — a gender the user picked by hand is never
    // overwritten, and a name with no marker leaves it blank.
    if ((!data.head.gender || !GENDER_ID_MAP[data.head.gender]) && (data.head.name_bn || data.head.name_en)) {
      const dg = detectGenderFromName(data.head.name_en, data.head.name_bn);
      if (dg) data.head.gender = dg;
    }
    data.head.age = calculateAgeYears(data.head.dob);
    enforceRelationGenderAndProfession(data.head, true);
    syncHeadProfession(data.head);
    data.head.gender_id = GENDER_ID_MAP[data.head.gender] || 2;
    allPeople.push(data.head);
  }
  if (Array.isArray(data.family_members)) {
    data.family_members.forEach((m) => {
      if ((!m.gender || !GENDER_ID_MAP[m.gender]) && (m.name_bn || m.name_en)) {
        const dg = detectGenderFromName(m.name_en, m.name_bn);
        if (dg) m.gender = dg;
      }
      m.age = calculateAgeYears(m.dob);
      if (typeof applyProfessionAliasToRecord === 'function' && m.profession_alias) applyProfessionAliasToRecord(m, m.profession_alias, false);
      if (!validLivelihoodId(m.livelihood_profession_id)) {
        m.livelihood_profession_id = validHeadProfessionId(m.livelihood_profession_id)
          ? HEAD_TO_LIVELIHOOD_PROFESSION[Number(m.livelihood_profession_id)]
          : (validHeadProfessionId(m.profession) ? HEAD_TO_LIVELIHOOD_PROFESSION[Number(m.profession)] : undefined);
      }
      enforceRelationGenderAndProfession(m, false);
      m.is_child_under_18 = m.age !== null && m.age < 18;
      m.gender_id = GENDER_ID_MAP[m.gender] || 1;
      allPeople.push(m);
    });
  }

  // DOB derivation (v4.9.39): fill a blank education / profession /
  // marital from the DOB, using the same rules the injector uses on
  // Auto-Fill. Runs here so it happens on every change (typing a DOB,
  // a Pull, an AI extract) and stays in sync. A son/daughter's blank
  // father/mother names come from the head + spouse. Only blank fields
  // are filled — a hand-picked value is never overwritten.
  const hasSpouse = Array.isArray(data.family_members) && data.family_members.some((m) => m.relation === 'Husband' || m.relation === 'Wife');
  const flags = spousePresenceFlags(data.family_members);
  if (data.head && (data.head.nid || data.head.name_bn || data.head.name_en || data.head.dob)) {
    // Remember the age the fields were derived from (v4.9.54): a
    // wrong year fills wrong values, and only this age identifies
    // that derivation when the year is corrected later.
    if (deriveFromDob(data.head, true, hasSpouse, flags).length) {
      dobDerivedAge.set(data.head, { age: calculateAgeYears(data.head.dob), ageFrac: calculateAgeFractional(data.head.dob) });
    }
  }
  if (Array.isArray(data.family_members)) {
    data.family_members.forEach((m) => {
      if (deriveFromDob(m, false, hasSpouse, flags).length) {
        dobDerivedAge.set(m, { age: calculateAgeYears(m.dob), ageFrac: calculateAgeFractional(m.dob) });
      }
    });
  }
  applyChildParentNames(data);

  // Propagate detected family religion (e.g., Islam) to every family member if not manually overridden
  const detectedReligion = inferHouseholdReligion(allPeople);
  const detectedReligionId = RELIGION_ID_MAP[detectedReligion] || 1;
  allPeople.forEach(p => {
    if (!p.religion || !RELIGION_ID_MAP[p.religion]) {
      p.religion = detectedReligion;
    }
    p.religion_id = RELIGION_ID_MAP[p.religion] || detectedReligionId;
  });

  const totalMembers = allPeople.length || 1;
  // Count by the gender string only (v4.9.37): a member whose gender
  // is still blank (a hand-added member with no marker in the name)
  // must not be counted as Male just because gender_id defaults to 1.
  // AI-extracted and pulled members always carry a gender string, so
  // their counts are unchanged.
  const maleCount = allPeople.filter(p => (p.gender || '').toLowerCase() === 'male').length;
  const femaleCount = allPeople.filter(p => (p.gender || '').toLowerCase() === 'female').length;
  const otherGenderCount = allPeople.filter(p => (p.gender || '').toLowerCase() === 'other').length;
  const childrenUnder18 = allPeople.filter((p) => {
    const a = calculateAgeYears(p.dob);
    return a !== null && a >= 0 && a < 18;
  }).length;

  const finalReligion = data.head?.religion || detectedReligion || 'Islam';
  const finalReligionId = RELIGION_ID_MAP[finalReligion] || 1;

  // Rebuilding form_defaults from scratch used to wipe user choices
  // that live there (an explicit head_options education pick, PMT /
  // program overrides). Keep them across the rebuild.
  const prevDefaults = data.form_defaults || {};
  // Hand-typed counts (v4.9.40): a count the user typed by hand in
  // the summary card is stored in form_defaults.count_overrides and
  // wins over the auto count on every rebuild — before this, the
  // rebuild wiped the hand-typed value back to the auto count on the
  // next change.
  const prevOverrides = (prevDefaults.count_overrides && typeof prevDefaults.count_overrides === 'object') ? prevDefaults.count_overrides : {};
  // A hand/stale total of 0 is never a real household (v4.9.162).
  const effTotal = (Number.isFinite(prevOverrides.total_members) && prevOverrides.total_members > 0) ? prevOverrides.total_members : totalMembers;
  const effMale = Number.isFinite(prevOverrides.male_count) ? prevOverrides.male_count : maleCount;
  const effFemale = Number.isFinite(prevOverrides.female_count) ? prevOverrides.female_count : femaleCount;
  const effChildren = Number.isFinite(prevOverrides.children_under_18) ? prevOverrides.children_under_18 : childrenUnder18;
  // MFS (v4.9.49): the head's MFS pick fills PMT field 138 via
  // form_defaults.program_fields — the injector's existing override
  // path. Other program-field overrides are preserved; clearing the
  // pick drops 138 so the old value stops filling.
  const prevProgFields = (prevDefaults.program_fields && typeof prevDefaults.program_fields === 'object') ? { ...prevDefaults.program_fields } : {};
  const headMfs = Number(data.head && data.head.mfs_provider_id) || 0;
  if (headMfs) prevProgFields['138'] = headMfs; else delete prevProgFields['138'];
  // Abroad (v4.9.156): member toggles derive Q29 + counts onto the
  // head record first (once touched / any Yes); a pulled draft's
  // values stand until then. Program fields 139/140/141 then take
  // the head record's counts (value id = base + count) while Q29 is
  // Yes; No fills 0 for all three.
  const abroad = (typeof applyAbroadDerivation === 'function') ? applyAbroadDerivation(data) : { active: false, total: 0 };
  const remittanceId = Number(data.head && data.head.pmt_remittance);
  const abroadCount = (key) => { const n = Number(data.head && data.head[key]); return Number.isFinite(n) ? Math.min(6, Math.max(0, n)) : 0; };
  if (remittanceId === 275) {
    prevProgFields['139'] = 688 + abroadCount('program_abroad_male');
    prevProgFields['140'] = 695 + abroadCount('program_abroad_female');
    prevProgFields['141'] = 702 + abroadCount('program_abroad_hijra');
  } else {
    prevProgFields['139'] = 688;
    prevProgFields['140'] = 695;
    prevProgFields['141'] = 702;
  }
  // PMT leftover picks (v4.9.69, assets v4.9.72): the head card's picks
  // flow into form_defaults.pmt — the injector's existing override
  // path. Preserved pmt entries for questions the panel does not own
  // stay; the head's picks win for the leftover questions.
  const occupationDerived = (typeof applyPmtOccupationDerivation === 'function') ? applyPmtOccupationDerivation(data) : false;
  const prevPmt = (prevDefaults.pmt && typeof prevDefaults.pmt === 'object') ? { ...prevDefaults.pmt } : {};
  Object.assign(prevPmt, pmtOverridesFromHead(data.head || {}));
  delete prevPmt[1]; delete prevPmt['1'];
  // Q22 blank on head record means no override (labour-like with no
  // hand pick): drop any stale 402/404 left in form_defaults.
  if (!data.head || data.head.pmt_occupation === undefined || data.head.pmt_occupation === null || String(data.head.pmt_occupation).trim() === '') delete prevPmt['22'];
  [['pmt_water', '40'], ['pmt_latrine', '41'], ['pmt_electricity', '567'], ['pmt_fuel', '548']].forEach(([k, qid]) => {
    if (!data.head || data.head[k] === undefined || data.head[k] === null || String(data.head[k]).trim() === '') delete prevPmt[qid];
  });
  data.form_defaults = {
    total_members: effTotal,
    male_count: effMale,
    female_count: effFemale,
    other_gender_count: otherGenderCount,
    bidesh_count: abroad.total,
    children_under_18: effChildren,
    religion: finalReligion,
    religion_id: finalReligionId,
    religion_label: RELIGION_OPTIONS.find(r => r.value === finalReligion)?.label || 'ইসলাম (Islam)',
    village: String(prevDefaults.village || '').trim() || areaPresets.village || '',
    village_custom: !!(prevDefaults.village_custom && String(prevDefaults.village || '').trim()),
    ward_no: areaPresets.ward_no || '',
    post_code: areaPresets.post_code || '',
    is_ethnic: Number(areaPresets.is_ethnic ?? 0),
    khudro_nrigosthi_label: Number(areaPresets.is_ethnic) === 1 ? 'হ্যাঁ (Yes)' : 'না (No)',
    area_type_id: Number(areaPresets.area_type_id ?? 1),
    area_type_label: AREA_TYPE_OPTIONS.find(a => a.value === Number(areaPresets.area_type_id || 1))?.label || 'পল্লী / ইউনিয়ন (Polli / Union)',
    ...(Object.keys(prevOverrides).length ? { count_overrides: prevOverrides } : {}),
    ...(prevDefaults.head_options ? { head_options: prevDefaults.head_options } : {}),
    ...(Object.keys(prevPmt).length ? { pmt: prevPmt } : {}),
    ...(Object.keys(prevProgFields).length ? { program_fields: prevProgFields } : {}),
    ...(prevDefaults.member_options ? { member_options: prevDefaults.member_options } : {})
  };

  if ($('fcSummaryTotalMembers')) $('fcSummaryTotalMembers').value = String(data.form_defaults.total_members);
  if ($('fcSummaryMaleCount')) $('fcSummaryMaleCount').value = String(data.form_defaults.male_count);
  if ($('fcSummaryFemaleCount')) $('fcSummaryFemaleCount').value = String(data.form_defaults.female_count);
  if ($('fcSummaryChildrenCount')) $('fcSummaryChildrenCount').value = String(data.form_defaults.children_under_18);
  if ($('fcSummaryReligion')) $('fcSummaryReligion').value = data.form_defaults.religion;

  if ($('fcPillTotalMembers')) $('fcPillTotalMembers').textContent = `${data.form_defaults.total_members} জন`;
  if ($('fcPillMaleCount')) $('fcPillMaleCount').textContent = `${data.form_defaults.male_count} জন`;
  if ($('fcPillFemaleCount')) $('fcPillFemaleCount').textContent = `${data.form_defaults.female_count} জন`;
  if ($('fcPillChildrenCount')) $('fcPillChildrenCount').textContent = `${data.form_defaults.children_under_18} জন`;
  const bdEl = $('fcCountBreakdown');
  if (bdEl) {
    const bdHtml = countBreakdownHtml(data);
    bdEl.innerHTML = bdHtml;
    bdEl.style.display = bdHtml ? '' : 'none';
  }
  // Abroad (v4.9.156): household Q29/count selects reflect the
  // derivation live and lock while it is active.
  if (typeof updateAbroadHouseholdControls === 'function') updateAbroadHouseholdControls(data, abroad.active);
  if (typeof updatePmtOccupationControl === 'function') updatePmtOccupationControl(data, occupationDerived);
  // PMT score line (v4.9.69): refresh the head card's running total.
  updatePmtScoreLine();
}

let deferSyncJsonOutput = false;
let deferredSyncScheduled = false;
function syncJsonOutput() {
  if (!state.lastExtracted) return;
  if (panelCameraWorkDeferred) { deferredJsonSyncPending = true; return; }
  sanitizeBenefitCardsInData(state.lastExtracted);
  recalculateHouseholdSummary(state.lastExtracted);
  if (deferSyncJsonOutput) {
    if (!deferredSyncScheduled) {
      deferredSyncScheduled = true;
      const run = () => { deferredSyncScheduled = false; if (!state.lastExtracted) return; if (panelCameraWorkDeferred) { deferredJsonSyncPending = true; return; } sanitizeBenefitCardsInData(state.lastExtracted); $('rawJsonOutput').textContent = JSON.stringify(state.lastExtracted, null, 2); saveSessionState(); };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(run, 0)); else setTimeout(run, 0);
    }
    return;
  }
  $('rawJsonOutput').textContent = JSON.stringify(state.lastExtracted, null, 2);
  saveSessionState();
}

function addImage(category, base64, name, source) {
  // source: 'upload' (file / import — the crop editor auto-scans it) or
  // 'camera' (in-panel capture — a green lock straightens the shot on
  // Capture, so the crop editor never auto-scans it).
  state[category].push({ id: nextId++, base64, name: name || 'Card.jpg', relation: 'Auto', boundRef: null, boundRefs: [], source: source || 'upload' });
  // (v4.9.84) A new photo starts a new pending extraction: the People
  // cards hide again until an extraction attempt ends. (Hand-typed
  // content keeps them visible via peopleCardsVisible.)
  state.extractionAttempted = false;
  renderPreviews(category);
  // (v4.9.81) Fill-while-extracting: as soon as the first photo lands
  // and there is no record yet, show blank household + cash-usage
  // cards so the user can fill them while the AI works (or if it
  // fails) — instead of waiting at an empty results area. The blank
  // record carries the PMT defaults + area presets (floor/wall/roof
  // stay empty — v4.9.122, no sticky default). This is NOT
  // newBlankForm, which would wipe the photos.
  if (!state.lastExtracted) {
    state.lastExtracted = blankFormData();
    renderExtractedCards(state.lastExtracted);
    $('autofillBtn').disabled = false; { const rb=$('requestBtn'); if(rb) rb.disabled=false; }
  } else {
    // (v4.9.84) A photo on an existing record re-opens the Household
    // / 2500 gate and re-checks People visibility — without this the
    // Form Photos card would show while Household / 2500 stayed
    // hidden (or vice versa). Re-rendering only rebuilds the cards
    // from the record; hand-typed values live in the record and are
    // never overwritten.
    renderExtractedCards(state.lastExtracted);
  }
  // Re-render Form Photos too: an NID photo before extraction must
  // keep it hidden until member+household are both visible.
  renderPulledImages();
  saveSessionState();
  if (typeof socketPreconnectExtraction === 'function') socketPreconnectExtraction();
}

// Downscale a base64 JPEG for keeping as the pre-crop original. The crop
// editor outputs at most 900px wide, so a 1000px original is more than
// enough for a re-crop — and it keeps the saved session small.
function downscaleBase64(b64, maxDim = 1000, quality = 0.78) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      if (scale >= 1) { resolve(b64); return; }
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(img.width * scale));
      cv.height = Math.max(1, Math.round(img.height * scale));
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      resolve(cv.toDataURL('image/jpeg', quality).split(',')[1] || b64);
    };
    img.onerror = () => resolve(b64);
    img.src = `data:image/jpeg;base64,${b64}`;
  });
}

function removeImage(category, id) {
  state[category] = state[category].filter((item) => item.id !== id);
  renderPreviews(category);
  // (v4.9.84) Removing the last photo may close the gate again:
  // Form Photos, Household / 2500 and People all re-evaluate, so
  // they hide and show together.
  if (state.lastExtracted) renderExtractedCards(state.lastExtracted);
  renderPulledImages();
  saveSessionState();
}

// Which list ('head' / 'other') an item lives in, or null.
function itemCategory(item) {
  if (!item) return null;
  if (state.head.includes(item)) return 'head';
  if (state.other.includes(item)) return 'other';
  return null;
}

function moveImage(category, idx, dir) {
  const list = state[category];
  const target = idx + dir;
  if (target < 0 || target >= list.length) return;
  [list[idx], list[target]] = [list[target], list[idx]];
  renderPreviews(category);
  saveSessionState();
}

function setupUpdateChecker() {
  const updateBtn = $('updateCheckBtn');
  if (!updateBtn) return;
  updateBtn.addEventListener('click', async () => {
    const originalText = updateBtn.textContent;
    updateBtn.textContent = 'Checking...';
    updateBtn.disabled = true;
    setStatus('Checking for updates...', 'loading');
    try {
      const cleanUrl = location.href.split('?')[0];
      const baseDir = cleanUrl.substring(0, cleanUrl.lastIndexOf('/') + 1);
      const [jsRes] = await Promise.all([
        fetch(`${baseDir}sidepanel.js?u=${Date.now()}`, { cache: 'reload' }),
        fetch(`${cleanUrl}?u=${Date.now()}`, { cache: 'reload' })
      ]);
      if (jsRes.ok) {
        const jsText = await jsRes.text();
        const match = jsText.match(/CURRENT_VERSION_TAG\s*=\s*['"]([^'"]+)['"]/);
        const remoteVer = match ? match[1] : CURRENT_VERSION_TAG;
        setStatus(`Up to Date (${remoteVer})!`, 'ok');
        updateBtn.textContent = 'Up to Date ✓';
        if (remoteVer !== CURRENT_VERSION_TAG) {
          // Reload to the NEW version URL so cacheable ?v= URLs
          // still pick the update up at once (v4.9.177).
          const num = String(remoteVer).replace(/^v/, '').replace(/-live$/, '');
          const parentQ = new URLSearchParams(location.search).get('parent');
          setTimeout(() => {
            location.href = cleanUrl + '?v=' + encodeURIComponent(num)
              + (parentQ ? '&parent=' + encodeURIComponent(parentQ) : '');
          }, 600);
          return;
        }
        setTimeout(() => { updateBtn.textContent = originalText; updateBtn.disabled = false; }, 2500);
      } else throw new Error('HTTP ' + jsRes.status);
    } catch (err) {
      setStatus('Update check failed. Check connection.', 'err');
      updateBtn.textContent = 'Error';
      setTimeout(() => { updateBtn.textContent = originalText; updateBtn.disabled = false; }, 2500);
    }
  });
}

function toggleWarning(el) {
  if (!el.value || el.value.trim() === '') el.classList.add('field-warning');
  else el.classList.remove('field-warning');
}

// Disability type ask (v4.9.97): Disabled Yes with no type picked
// warns on the type select and shows a "pick the type" hint under
// the row — the site requires the type for a disabled member, so a
// blank type must not sit unnoticed. Clears the moment a type is
// picked (disability_select change) or Disabled is toggled off.
// Called from the is_disabled change handler, the type change
// handler, and the card render loop (a card loading with Disabled
// Yes and no type).
function refreshDisabilityTypeAsk(cardContainer, targetObj) {
  if (!cardContainer || !targetObj) return;
  const typeSel = cardContainer.querySelector('[data-field="disability_type_id"]');
  const hint = cardContainer.querySelector('[data-disability-type-hint="1"]');
  const hasType = !(targetObj.disability_type_id === undefined || targetObj.disability_type_id === null || String(targetObj.disability_type_id).trim() === '');
  const needsType = (targetObj.is_disabled === 1 || targetObj.is_disabled === '1') && !hasType;
  if (typeSel) {
    // (v4.9.237) Central visibility: the type dropdown shows
    // whenever Disabled is Yes OR a type is stored, on every path
    // (hand toggle, benefit post-render, pull/import/restore
    // render) — the render gate alone hid it when benefit flipped
    // Disabled Yes after the card was built. The type itself stays
    // blank/manual; nothing here picks one.
    const typeRow = typeSel.closest ? typeSel.closest('.record-row') : null;
    if (typeRow) {
      typeRow.style.display = (Number(targetObj.is_disabled) === 1 || hasType) ? '' : 'none';
    }
    if (needsType) typeSel.classList.add('field-warning');
    else typeSel.classList.remove('field-warning');
    typeSel.title = needsType ? 'প্রতিবন্ধিতার ধরণ বাছুন' : '';
  }
  if (hint) hint.style.display = needsType ? '' : 'none';
}

// NID/BRN digit warning (v4.9.47): the site rejects a wrong-length
// ID, so the card flags it — amber + a Bangla reason on hover —
// instead of failing silently on the form. Runs after toggleWarning,
// so it wins for an ID field. A 13-digit NID with no DOB yet warns
// that the birth year is needed; once the DOB is typed the blur
// handler converts it and the warning clears.
function toggleIdWarning(el, targetObj, key) {
  if (!el || !targetObj) return;
  const chk = checkIdNumber(targetObj[key], targetObj.dob, targetObj.doc_type);
  el.title = chk.warning || '';
  if (chk.warning) el.classList.add('field-warning');
  else if (el.value && el.value.trim() !== '') el.classList.remove('field-warning');
}

// Mobile number check (v4.9.49): the site accepts English digits only,
// 11 digits starting with 01 (app.ea9222ad mobile rule — Bangla digits
// are rejected with "Mobile must contain only English digits"). The
// panel converts Bangla digits on blur, like the NID.
function checkMobileNumber(raw) {
  const v = toEnglishDigits(String(raw || '')).replace(/\D+/g, '');
  if (!v) return { value: '', warning: '' };
  if (!/^01[0-9]{9}$/.test(v)) return { value: v, warning: 'সঠিক মোবাইল নম্বর দিন (০১ দিয়ে শুরু, ১১ সংখ্যা)' };
  return { value: v, warning: '' };
}

// Convert a card's mobile number to English digits on blur (v4.9.49).
// Returns true when it changed anything.
function convertCardMobile(inputEl, targetObj) {
  if (!inputEl || !targetObj) return false;
  const chk = checkMobileNumber(targetObj.mobile_number);
  if (chk.value && chk.value !== targetObj.mobile_number) {
    targetObj.mobile_number = chk.value;
    inputEl.value = chk.value;
    return true;
  }
  return false;
}

// Mobile warning (v4.9.49): amber + a Bangla reason on hover, like the
// NID warning — a wrong-length number fails on the form otherwise.
function toggleMobileWarning(el, targetObj) {
  if (!el || !targetObj) return;
  const chk = checkMobileNumber(targetObj.mobile_number);
  el.title = chk.warning || '';
  if (chk.warning) el.classList.add('field-warning');
  else if (el.value && el.value.trim() !== '') el.classList.remove('field-warning');
}

// Records whose Doc Type the user picked by hand (v4.9.49): a hand
// pick wins over the 17-digit rule below, so a genuine 17-digit NID
// stays NID. WeakSet — it never enters the JSON.
const manualDocTypePicked = new WeakSet();
// 17-digit values that started life as a 13-digit NID (v4.9.49):
// the birth year was prepended, so they are NIDs, not BRNs. A Set of
// digit strings — it survives rebuilds, unlike a record flag.
const converted13NidValues = new Set();
// ID values the user actually typed on this card (v4.9.177): blur
// reconciliation only flips for a manual edit — a trusted AI/site
// 17-digit NID merely blurred through stays NID.
const manualIdEditValues = new WeakMap();

// The age a record's derived fields were last based on (v4.9.54):
// deriveFromDob fills blank fields from the DOB as soon as it parses,
// so a wrong year leaves wrong values behind — correcting the year
// must re-derive them, and the only age that identifies the wrong
// derivation is the one it was filled from. WeakMap — it never enters
// the JSON.
const dobDerivedAge = new WeakMap();

// Convert a 13-digit NID on the card to 17 digits with the birth year
// (v4.9.47). Returns true when it changed anything — the caller then
// refreshes the input and the JSON. Only ever runs on blur / after a
// DOB change, never while typing (a 17-digit number passes through
// 13 digits mid-typing).
function convertCardIdNumber(inputEl, targetObj, key, opts) {
  if (!inputEl || !targetObj) return false;
  const rawDigits = toEnglishDigits(String(targetObj[key] || '')).replace(/\s+/g, '');
  const was13 = rawDigits.length === 13
    && String(targetObj.doc_type || '').toUpperCase().trim() !== 'BRN';
  const chk = checkIdNumber(targetObj[key], targetObj.dob, targetObj.doc_type);
  let changed = false;
  if (chk.value && chk.value !== targetObj[key]) {
    targetObj[key] = chk.value;
    inputEl.value = chk.value;
    changed = true;
    if (was13) converted13NidValues.add(chk.value);
  }
  // Doc Type reconciliation (v4.9.177): manual 17 -> BRN, correcting
  // to 10/13 -> NID, hand-picked exact value and converted-13 stay,
  // trusted AI/site values never flip on a plain blur.
  const nowDigits = toEnglishDigits(String(targetObj[key] || '')).replace(/\s+/g, '');
  const manualEdit = opts && typeof opts.manualEdit === 'boolean'
    ? opts.manualEdit
    : (manualIdEditValues.get(targetObj) === rawDigits || manualIdEditValues.get(targetObj) === nowDigits
       || (!manualIdEditValues.has(targetObj) && !(opts && opts.trusted)));
  const nextType = (typeof reconcileDocType === 'function')
    ? reconcileDocType({
        digits: nowDigits,
        current: targetObj.doc_type,
        manualEdit: manualEdit,
        handPicked: targetObj.doc_type_hand_picked ? targetObj.doc_type : (manualDocTypePicked.has(targetObj) ? targetObj.doc_type : ''),
        handValue: targetObj.doc_type_hand_value || (manualDocTypePicked.has(targetObj) ? nowDigits : ''),
        trusted: !manualEdit,
        converted13: was13 || converted13NidValues.has(nowDigits),
      })
    : targetObj.doc_type;
  if (nextType && nextType !== targetObj.doc_type) {
    targetObj.doc_type = nextType;
    const card = inputEl.closest ? inputEl.closest('.record-card') : null;
    const docSel = card ? card.querySelector('select[data-field="doc_type"]') : null;
    if (docSel) docSel.value = nextType;
    const checkBtn = card ? card.querySelector('[data-nid-check-btn="1"]') : null;
    if (checkBtn) {
      checkBtn.textContent = nextType === 'BRN' ? 'Check BRN' : 'Check NID';
      checkBtn.title = nextType === 'BRN'
        ? 'Check this BRN + DOB against the BDRIS birth register'
        : 'Check this NID + DOB';
      if (card.dataset && card.dataset.head && nextType === 'BRN'
          && !(typeof state !== 'undefined' && state && state.manualNewForm)) checkBtn.style.display = 'none';
      else if (checkBtn.style) checkBtn.style.display = '';
    }
    changed = true;
  }
  return changed;
}

// Live 17-digit flip (v4.9.52): while typing, the moment the number
// reaches 17 digits the Doc Type becomes BRN automatically — the user
// does not have to leave the field first. Same guards as the blur
// flip: not a converted 13-digit NID, and a hand-picked NID stays
// NID — if the user personally selected NID for this 17-digit
// number, that is it, and the flip never overrides it.
function flipDocTypeLive(inputEl, targetObj, key) {
  if (!inputEl || !targetObj) return false;
  const digits = toEnglishDigits(String(targetObj[key] || '')).replace(/\s+/g, '');
  manualIdEditValues.set(targetObj, digits);
  const nextType = (typeof reconcileDocType === 'function')
    ? reconcileDocType({
        digits: digits,
        current: targetObj.doc_type,
        manualEdit: true,
        handPicked: targetObj.doc_type_hand_picked ? targetObj.doc_type : (manualDocTypePicked.has(targetObj) ? targetObj.doc_type : ''),
        handValue: targetObj.doc_type_hand_value || (manualDocTypePicked.has(targetObj) ? digits : ''),
        converted13: converted13NidValues.has(digits),
      })
    : targetObj.doc_type;
  if (!nextType || nextType === targetObj.doc_type) return false;
  targetObj.doc_type = nextType;
  const card = inputEl.closest ? inputEl.closest('.record-card') : null;
  const docSel = card ? card.querySelector('select[data-field="doc_type"]') : null;
  if (docSel) docSel.value = nextType;
  const checkBtn = card ? card.querySelector('[data-nid-check-btn="1"]') : null;
  if (checkBtn) {
    checkBtn.textContent = nextType === 'BRN' ? 'Check BRN' : 'Check NID';
    checkBtn.title = nextType === 'BRN'
      ? 'Check this BRN + DOB against the BDRIS birth register'
      : 'Check this NID + DOB';
    if (card.dataset && card.dataset.head && nextType === 'BRN'
        && !(typeof state !== 'undefined' && state && state.manualNewForm)) checkBtn.style.display = 'none';
    else if (checkBtn.style) checkBtn.style.display = '';
  }
  return true;
}

// Refresh a card's derived selects from its record, in place (no
// re-render, so the user does not lose focus). Called after a DOB /
// relation / gender change fills a derived value. Always syncs to the
// record — including a blank, when a re-derivation cleared the field.
function refreshDerivedSelects(cardContainer, targetObj, isHead) {
  if (!cardContainer || !targetObj) return;
  const setSel = (field, val) => {
    const sel = cardContainer.querySelector(`select[data-field="${field}"]`);
    if (!sel) return;
    sel.value = (val === undefined || val === null || String(val).trim() === '') ? '' : String(val);
    toggleWarning(sel);
  };
  setSel('education_status_id', targetObj.education_status_id);
  if (isHead) setSel('profession', headProfessionSelectValue(targetObj));
  else setSel('livelihood_profession_id', memberProfessionSelectValue(targetObj));
  // Student flag (v4.9.78): it rides with the derived values, so a
  // DOB re-derivation refreshes its select in place too.
  setSel('is_currently_student', targetObj.is_currently_student);
  setSel('marital_status', targetObj.marital_status !== undefined ? targetObj.marital_status : targetObj.maritial_status_id);
}

// Refresh every son/daughter card's father/mother name inputs from the
// current data, in place. Called after a parent's name is typed or a
// relation changes. Only an input that is currently empty is filled —
// a name the user typed stays.
// Rebuild a grandchild's father-picker options from the household
// right now (a Son's name may have been typed since the card was
// built). Keeps the pick that matches the record's father name.
function rebuildFatherPickOptions(sel, selectedName) {
  if (!sel) return;
  sel.replaceChildren();
  const blank = document.createElement('option');
  blank.value = '';
  blank.textContent = '— বাবা বেছে নিন —';
  sel.appendChild(blank);
  fatherCandidatesFor(state.lastExtracted).forEach((c) => {
    const o = document.createElement('option');
    o.value = c.name;
    o.textContent = `${c.name} (${c.relation})`;
    sel.appendChild(o);
  });
  const want = selectedName || '';
  sel.value = [...sel.options].some((o) => o.value === want) ? want : '';
}

function refreshChildParentInputs() {
  const data = state.lastExtracted;
  if (!data || !Array.isArray(data.family_members)) return;
  data.family_members.forEach((m, idx) => {
    const isChild = m.relation === 'Son' || m.relation === 'Daughter';
    const isGrand = m.relation === 'Grandson' || m.relation === 'Granddaughter';
    if (!isChild && !isGrand) return;
    const card = document.querySelector(`.record-card[data-member-idx="${idx}"]`);
    if (!card) return;
    const fIn = card.querySelector('input[data-field="father_name_bn"]');
    if (fIn && !fIn.value.trim() && m.father_name_bn) { fIn.value = m.father_name_bn; toggleWarning(fIn); }
    if (isChild) {
      const mIn = card.querySelector('input[data-field="mother_name_bn"]');
      if (mIn && !mIn.value.trim() && m.mother_name_bn) { mIn.value = m.mother_name_bn; toggleWarning(mIn); }
    }
    if (isGrand) {
      rebuildFatherPickOptions(card.querySelector('select[data-field="father_pick"]'), m.father_name_bn);
    }
  });
}

// --- Text display value (v4.9.68) ---
// What a text field shows for a stored value. A value of 0 IS a
// value — String(0) is '0', not empty — so an income of 0 shows "0"
// in the card. The old `value || ''` swallowed 0, and the card showed
// the "—" placeholder with a red border even though the record held 0
// (v4.9.66 set it in the data). Undefined / null / blank still show
// empty. Used by the card inputs and by Copy.
function displayTextValue(v) {
  return v !== undefined && v !== null && String(v).trim() !== '' ? String(v) : '';
}
// --- end Text display value ---

function createFieldControl(f, targetObj, onUpdateMeta, cardContainer, onChange, isHeadCard) {
  const notifyChange = (key, value) => { if (typeof onChange === 'function') onChange(key, value); };
  let inputEl;
  if (f.type === 'rel_select') {
    inputEl = document.createElement('select');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    RELATION_OPTIONS.filter((opt) => opt.id !== null).forEach((opt) => {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    if (targetObj.relation) targetObj.relation = canonicalRelationName(targetObj.relation);
    inputEl.value = targetObj.relation || 'Son';
    inputEl.addEventListener('change', (e) => {
      const oldRel = targetObj.relation;
      const newRel = e.target.value;
      targetObj.relation = newRel;
      targetObj.relationship_id = RELATION_ID_MAP[newRel] || 263;
      if (RELATION_GENDER_MAP[newRel]) {
        targetObj.gender = RELATION_GENDER_MAP[newRel];
        targetObj.gender_id = GENDER_ID_MAP[targetObj.gender] || 1;
        if (cardContainer) {
          const gSel = cardContainer.querySelector('select[data-field="gender"]');
          if (gSel) { gSel.value = targetObj.gender; toggleWarning(gSel); }
        }
      }
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      // A new relation re-derives marital + profession (both depend on
      // it) for values that were auto-filled under the old relation;
      // hand-picked values stay. A Son/Daughter gains the parents'
      // names (the data fill runs in syncJsonOutput below).
      const isHead = state.lastExtracted && state.lastExtracted.head === targetObj;
      const hasSpouse = !!(state.lastExtracted && Array.isArray(state.lastExtracted.family_members) && state.lastExtracted.family_members.some((m) => m.relation === 'Husband' || m.relation === 'Wife'));
      const flags = spousePresenceFlags(state.lastExtracted && state.lastExtracted.family_members);
      rederiveFromRelationChange(targetObj, oldRel, !!isHead, hasSpouse, flags);
      syncJsonOutput();
      // The data was just re-derived by syncJsonOutput; refresh the
      // selects and the father/mother inputs in place so the user sees
      // it now.
      if (cardContainer) {
        refreshDerivedSelects(cardContainer, targetObj, !!isHead);
        const fIn = cardContainer.querySelector('input[data-field="father_name_bn"]');
        if (fIn && !fIn.value.trim() && targetObj.father_name_bn) { fIn.value = targetObj.father_name_bn; toggleWarning(fIn); }
        const mIn = cardContainer.querySelector('input[data-field="mother_name_bn"]');
        if (mIn && !mIn.value.trim() && targetObj.mother_name_bn) { mIn.value = targetObj.mother_name_bn; toggleWarning(mIn); }
        // Father picker (v4.9.48): show it when the relation becomes
        // a grandchild, hide it otherwise — and rebuild its options
        // from the household now.
        const pickRow = cardContainer.querySelector('[data-father-pick-row="1"]');
        if (pickRow) {
          const isGrand = newRel === 'Grandson' || newRel === 'Granddaughter';
          pickRow.style.display = isGrand ? '' : 'none';
          if (isGrand) rebuildFatherPickOptions(pickRow.querySelector('select[data-field="father_pick"]'), targetObj.father_name_bn);
        }
      }
      // The head's derived values can change too when a spouse appears
      // (its marital follows hasSpouse) — refresh the head card as
      // well, or it keeps showing the old value while the data already
      // changed. (v4.9.239) The head card is [data-head], never the
      // first .record-card (that is the household summary).
      const headCard = document.querySelector('.record-card[data-head="1"]');
      if (headCard && headCard !== cardContainer && state.lastExtracted && state.lastExtracted.head) {
        refreshDerivedSelects(headCard, state.lastExtracted.head, true);
      }
      refreshChildParentInputs();
      notifyChange('relation', targetObj.relation);
      notifyChange('gender', targetObj.gender);
    });
  } else if (f.type === 'gender_select') {
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', 'gender');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    // The head is always a woman (v4.9.47): the head card offers
    // Female only — a male head is not possible any more.
    const isHeadCard = state.lastExtracted && state.lastExtracted.head === targetObj;
    if (isHeadCard && targetObj.gender !== 'Female') { targetObj.gender = 'Female'; targetObj.gender_id = 2; }
    GENDER_OPTIONS.filter((opt) => !isHeadCard || opt.value === 'Female').forEach((opt) => {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    inputEl.value = targetObj.gender || 'Male';
    inputEl.addEventListener('change', (e) => {
      const oldGender = targetObj.gender;
      // (v4.9.140) Gendered relation wins over a hand gender pick.
      if (RELATION_GENDER_MAP[targetObj.relation]) e.target.value = RELATION_GENDER_MAP[targetObj.relation];
      targetObj.gender = e.target.value;
      targetObj.gender_id = GENDER_ID_MAP[e.target.value] || 1;
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      // A new gender re-derives the profession (it depends on gender)
      // for a value that was auto-filled under the old gender.
      const isHead = state.lastExtracted && state.lastExtracted.head === targetObj;
      const hasSpouse = !!(state.lastExtracted && Array.isArray(state.lastExtracted.family_members) && state.lastExtracted.family_members.some((m) => m.relation === 'Husband' || m.relation === 'Wife'));
      const flags = spousePresenceFlags(state.lastExtracted && state.lastExtracted.family_members);
      rederiveFromGenderChange(targetObj, oldGender, !!isHead, hasSpouse, flags);
      syncJsonOutput();
      if (cardContainer) refreshDerivedSelects(cardContainer, targetObj, !!isHead);
      notifyChange('gender', targetObj.gender);
    });
  } else if (f.type === 'religion_select') {
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', 'religion');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid #bbf7d0; background:var(--emerald-soft); color:var(--emerald); border-radius:5px; cursor:pointer; width:100%;';
    RELIGION_OPTIONS.forEach((opt) => {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    inputEl.value = targetObj.religion || 'Islam';
    inputEl.addEventListener('change', (e) => {
      targetObj.religion = e.target.value;
      targetObj.religion_id = RELIGION_ID_MAP[e.target.value] || 1;
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange('religion', targetObj.religion);
    });
  } else if (f.type === 'doc_select') {
    inputEl = document.createElement('select');
    // data-field (v4.9.55): the 17-digit flip finds this select with
    // querySelector('select[data-field="doc_type"]') — without the
    // tag it found nothing, so the flip updated the record to BRN
    // but the card kept showing NID (Pull Draft re-renders the whole
    // card, which is why Pull looked right and typing did not).
    inputEl.setAttribute('data-field', 'doc_type');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:700; border:1px solid #cbd5e1; background:var(--accent-soft); color:var(--accent); border-radius:5px; cursor:pointer; width:100%;';
    DOC_TYPE_OPTIONS.forEach((opt) => {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    inputEl.value = targetObj.doc_type || 'NID';
    inputEl.addEventListener('change', (e) => {
      targetObj.doc_type = e.target.value;
      // A hand pick wins over the 17-digit rule (v4.9.49): if the user
      // says this 17-digit number is an NID, it stays an NID.
      // (v4.9.177) Persisted tied to the exact value, so it survives
      // rebuilds and a changed number reconciles afresh.
      manualDocTypePicked.add(targetObj);
      targetObj.doc_type_hand_picked = true;
      targetObj.doc_type_hand_value = toEnglishDigits(String(targetObj.nid_or_brn || targetObj.nid || '')).replace(/\s+/g, '');
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange('doc_type', targetObj.doc_type);
    });
  } else if (f.type === 'card_multi') {
    // Government cards (multi-select, v4.9.36). Only meaningful when
    // SSNP is Yes; the injector ignores cards when SSNP is No.
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', 'facilities_ids');
    inputEl.multiple = true;
    inputEl.size = 3;
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    GOV_CARD_OPTIONS.forEach((opt) => {
      const o = document.createElement('option');
      o.value = String(opt.id);
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    // (v4.9.239) Sanitize before DOM build: the select is built
    // from the invariant list only, never a grown stored list.
    sanitizeBenefitCards(targetObj);
    const curIds = Array.isArray(targetObj.facilities_ids) ? targetObj.facilities_ids.map(v => String(v)) : [];
    paintGovCardSelect(inputEl, curIds);
    // What this select last showed from the record. A change whose
    // DOM selection differs from the record by MORE than the one
    // card a tap toggles is stale DOM (painted before a prune):
    // resync and ignore it — no proof is earned. The deliberate
    // next tap then toggles exactly one card and proves it.
    let shownIds = curIds.map(Number);
    inputEl.addEventListener('change', () => {
      const prevIds = (Array.isArray(targetObj.facilities_ids) ? targetObj.facilities_ids : []).map(Number);
      const nextIds = Array.from(inputEl.selectedOptions).map(o => Number(o.value));
      const domStale = JSON.stringify([...shownIds].sort((a, b) => a - b))
        !== JSON.stringify([...prevIds].sort((a, b) => a - b));
      const toggled = nextIds.filter(id => !shownIds.includes(id)).length
        + shownIds.filter(id => !nextIds.includes(id)).length;
      if (domStale || toggled !== 1) {
        paintGovCardSelect(inputEl, prevIds);
        shownIds = prevIds.slice();
        toggleWarning(inputEl);
        return;
      }
      // SSNP Yes + newly selected 162 (সমাজকল্যাণ ভাতা) -> DSS Yes
      // (v4.9.159), shown on the card's DSS select at once.
      if (applyGovCardSelection(targetObj, prevIds, nextIds) && cardContainer) {
        const dssSel = cardContainer.querySelector('[data-field="is_dss_training_or_financial_benefit"]');
        if (dssSel) { dssSel.value = '1'; toggleWarning(dssSel); }
      }
      shownIds = (Array.isArray(targetObj.facilities_ids) ? targetObj.facilities_ids : []).map(Number);
      paintGovCardSelect(inputEl, shownIds);
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange('facilities_ids', Array.isArray(targetObj.facilities_ids) ? targetObj.facilities_ids.slice() : []);
      notifyChange('is_dss_training_or_financial_benefit', targetObj.is_dss_training_or_financial_benefit);
    });
  } else if (f.type === 'abroad_country_select') {
    // Country (v4.9.173): panel-only pick under the abroad toggle,
    // shown only when abroad Yes (row hidden in buildEditableCard).
    // Default Other country; a change re-derives a guess income by
    // the new country, a hand income never moves.
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', 'abroad_country');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    ABROAD_COUNTRY_OPTIONS.forEach((opt) => {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    inputEl.value = normalizeAbroadCountry(targetObj.abroad_country);
    inputEl.addEventListener('change', (e) => {
      const oldMids = memberIncomeOldGuessMids(targetObj, targetObj.livelihood_profession_id);
      targetObj.abroad_country = normalizeAbroadCountry(e.target.value);
      if (rederiveMemberIncome(targetObj, oldMids) && cardContainer) {
        const incIn = cardContainer.querySelector('input[data-field="estimate_annual_income"]');
        if (incIn) { incIn.value = displayTextValue(targetObj.estimate_annual_income); toggleWarning(incIn); }
      }
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange('abroad_country', targetObj.abroad_country);
    });
  } else if (f.type === 'yesno_select') {
    // Yes / No (v4.9.36): SSNP and DSS. Blank means "not set" — the
    // injector then uses its default (No).
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', f.key);
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    // Abroad (v4.9.156): default No — no blank option, the toggle is
    // always Yes or No.
    if (f.key !== 'is_abroad') {
      const blank = document.createElement('option');
      blank.value = ''; blank.textContent = '—';
      inputEl.appendChild(blank);
    }
    [['1', 'Yes (হ্যাঁ)'], ['0', 'No (না)']].forEach(([v, l]) => {
      const o = document.createElement('option');
      o.value = v; o.textContent = l;
      inputEl.appendChild(o);
    });
    inputEl.value = (targetObj[f.key] === 0 || targetObj[f.key] === 1 || targetObj[f.key] === '0' || targetObj[f.key] === '1') ? String(targetObj[f.key]) : (f.key === 'is_abroad' ? '0' : '');
    inputEl.addEventListener('change', (e) => {
      const v = e.target.value;
      // Country income (v4.9.173): capture the OLD guess ranges
      // before the toggle flips, so abroad Yes re-derives a
      // profession guess to the country guess and abroad No
      // restores the profession guess — hand income never moves.
      const abroadOldMids = f.key === 'is_abroad'
        ? memberIncomeOldGuessMids(targetObj, targetObj.livelihood_profession_id)
        : null;
      if (v === '') { delete targetObj[f.key]; }
      else { targetObj[f.key] = Number(v); }
      // Hand pick provenance (v4.9.177): blank = unknown again.
      if (f.key === 'is_ssnp_covered') { targetObj.ssnp_explicit = v !== ''; targetObj.benefit_ssnp_auto = false; }
      if (f.key === 'is_dss_training_or_financial_benefit') { targetObj.dss_explicit = v !== ''; targetObj.benefit_dss_auto = false; }
      if (f.key === 'is_disabled') targetObj.disabled_explicit = v !== '';
      if (f.key === 'is_abroad') {
        if (Number(v) === 1) targetObj.abroad_country = normalizeAbroadCountry(targetObj.abroad_country);
        rederiveMemberIncome(targetObj, abroadOldMids);
        if (cardContainer) {
          const incIn = cardContainer.querySelector('input[data-field="estimate_annual_income"]');
          if (incIn) { incIn.value = displayTextValue(targetObj.estimate_annual_income); toggleWarning(incIn); }
          const countrySel = cardContainer.querySelector('select[data-field="abroad_country"]');
          if (countrySel) {
            countrySel.value = normalizeAbroadCountry(targetObj.abroad_country);
            const countryRow = countrySel.closest('.record-row');
            if (countryRow) countryRow.style.display = Number(v) === 1 ? '' : 'none';
          }
        }
      }
      // Abroad (v4.9.156): touching a member toggle makes the toggles
      // the source of truth for Q29 + counts from now on.
      if (f.key === 'is_abroad' && typeof state !== 'undefined' && state.lastExtracted && state.lastExtracted.head) {
        state.lastExtracted.head.abroad_derived_from_members = true;
      }
      // প্রবাসী display (v4.9.160): abroad No while প্রবাসী shows
      // reverts the profession select to Others (226); abroad Yes
      // with Others shows প্রবাসী. Stored values already match.
      if (f.key === 'is_abroad' && cardContainer) {
        const profSel = cardContainer.querySelector('select[data-field="livelihood_profession_id"]');
        if (profSel) { profSel.value = memberProfessionSelectValue(targetObj); toggleWarning(profSel); }
      }
      // SSNP No clears the cards and hides the card row; SSNP Yes
      // shows it again.
      if (f.key === 'is_ssnp_covered' && cardContainer) {
        const facSel = cardContainer.querySelector('[data-field="facilities_ids"]');
        const facRow = facSel ? facSel.closest('.record-row') : null;
        if (v === '0') {
          const clearedAuto = Number(targetObj.benefit_auto_card_id || 0)
            || Number(targetObj.benefit_card_id || 0)
            || benefitAutoCardIdFromProgram(benefitProgramTextOf(targetObj));
          if (clearedAuto) targetObj.benefit_card_hand_deselected = clearedAuto;
          targetObj.facilities_ids = [];
          targetObj.facilities_card_sources = {};
          delete targetObj.facilities_card_proof;
          targetObj.benefit_auto_card_id = 0;
          if (facSel) Array.from(facSel.options).forEach(o => { o.selected = false; });
          if (facRow) facRow.style.display = 'none';
        } else if (v === '1') {
          if (facRow) facRow.style.display = '';
          // (v4.9.240) SSNP Yes on a 162 programme selects exactly
          // 162 at once (stale suppression cleared by the gate).
          sanitizeBenefitCards(targetObj);
          if (facSel) {
            const idsNow = (Array.isArray(targetObj.facilities_ids) ? targetObj.facilities_ids : []).map(Number);
            Array.from(facSel.options).forEach(o => { o.selected = idsNow.includes(Number(o.value)); });
          }
          // SSNP turned Yes with 162 already picked -> DSS Yes
          // (v4.9.159), same rule as selecting the card.
          if (syncDssFromGovCards(targetObj)) {
            const dssSel = cardContainer.querySelector('[data-field="is_dss_training_or_financial_benefit"]');
            if (dssSel) { dssSel.value = '1'; toggleWarning(dssSel); }
          }
        }
      }
      // Disabled No clears the type and hides the type row (v4.9.49);
      // Disabled Yes shows it again. Blank hides it too.
      if (f.key === 'is_disabled' && cardContainer) {
        const typeSel = cardContainer.querySelector('[data-field="disability_type_id"]');
        const typeRow = typeSel ? typeSel.closest('.record-row') : null;
        if (v === '1' && typeRow) {
          typeRow.style.display = '';
        } else {
          targetObj.disability_type_id = undefined;
          if (typeSel) typeSel.value = '';
          if (typeRow) typeRow.style.display = 'none';
        }
        // Health (v4.9.49, v4.9.51): Disabled Yes means Health
        // প্রতিবন্ধী (206); Disabled No means Health কর্মক্ষম (203).
        // The select follows the toggle, stored in the record as well
        // as shown — the user can still refine it by hand afterwards
        // (204 সম্পূর্ণ অক্ষম / 205 আংশিক কর্মক্ষম).
        const hSel = cardContainer.querySelector('[data-field="health_condition_id"]');
        if (hSel) {
          if (v === '1') {
            targetObj.health_condition_id = 206;
            hSel.value = '206';
          } else if (v === '0') {
            targetObj.health_condition_id = 203;
            hSel.value = '203';
          }
        }
        // (v4.9.97) Disabled Yes with no type picked asks for the
        // type (warn + hint); toggling off clears the ask.
        refreshDisabilityTypeAsk(cardContainer, targetObj);
      }
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange(f.key, v === '' ? null : Number(v));
    });
  } else if (f.type === 'edu_select') {
    // Head education (v4.9.33): the field the user most often has to
    // correct after a fill. A change here is a head correction — the
    // injector overwrites the form's education with it on the next fill.
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', 'education_status_id');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    const blank = document.createElement('option');
    blank.value = ''; blank.textContent = '—';
    inputEl.appendChild(blank);
    EDUCATION_OPTIONS.forEach((opt) => {
      const o = document.createElement('option');
      o.value = String(opt.id);
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    inputEl.value = targetObj.education_status_id !== undefined && targetObj.education_status_id !== null && String(targetObj.education_status_id).trim() !== '' ? String(targetObj.education_status_id) : '';
    inputEl.addEventListener('change', (e) => {
      const v = e.target.value;
      targetObj.education_status_id = v === '' ? undefined : Number(v);
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange('education_status_id', v === '' ? null : Number(v));
    });
  } else if (f.type === 'disability_select') {
    // Disability type (type-11 list, v4.9.49). Only meaningful when
    // the member is disabled; the row is hidden otherwise, and the
    // injector fills it from the member record on Auto-Fill.
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', 'disability_type_id');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    const blank = document.createElement('option');
    blank.value = ''; blank.textContent = '—';
    inputEl.appendChild(blank);
    DISABILITY_TYPE_OPTIONS.forEach((opt) => {
      const o = document.createElement('option');
      o.value = String(opt.id);
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    inputEl.value = targetObj.disability_type_id !== undefined && targetObj.disability_type_id !== null && String(targetObj.disability_type_id).trim() !== '' ? String(targetObj.disability_type_id) : '';
    inputEl.addEventListener('change', (e) => {
      const v = e.target.value;
      targetObj.disability_type_id = v === '' ? undefined : Number(v);
      toggleWarning(inputEl);
      // (v4.9.97) Picking a type clears the ask (warn + hint); clearing
      // it back to blank while Disabled is Yes brings the ask back.
      refreshDisabilityTypeAsk(cardContainer, targetObj);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange('disability_type_id', v === '' ? null : Number(v));
    });
  } else if (f.type === 'mfs_select') {
    // MFS provider (PMT field 138, v4.9.49). Blank = leave the form
    // as-is; a pick fills field 138 via form_defaults.program_fields
    // (wired in recalculateHouseholdSummary).
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', 'mfs_provider_id');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    const blank = document.createElement('option');
    blank.value = ''; blank.textContent = '—';
    inputEl.appendChild(blank);
    MFS_PROVIDER_OPTIONS.forEach((opt) => {
      const o = document.createElement('option');
      o.value = String(opt.id);
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    const mfsId = typeof optionIdFromLabel === 'function' ? optionIdFromLabel(targetObj.mfs_provider_id, MFS_PROVIDER_OPTIONS) : Number(targetObj.mfs_provider_id);
    targetObj.mfs_provider_id = MFS_PROVIDER_OPTIONS.some((opt) => opt.id === mfsId) ? mfsId : undefined;
    inputEl.value = targetObj.mfs_provider_id !== undefined ? String(targetObj.mfs_provider_id) : '';
    inputEl.addEventListener('change', (e) => {
      const v = e.target.value;
      targetObj.mfs_provider_id = v === '' ? undefined : Number(v);
      e.target.blur();
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange('mfs_provider_id', v === '' ? null : Number(v));
    });
  } else if (f.type === 'pmt_option_select') {
    // PMT leftover pick (v4.9.69): a site-exact option list from
    // f.options. Blank = no pick (the injector then uses its default
    // or the pulled answer); a pick fills the question via
    // form_defaults.pmt (wired in recalculateHouseholdSummary).
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', f.key);
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    const blank = document.createElement('option');
    blank.value = ''; blank.textContent = '—';
    inputEl.appendChild(blank);
    (f.options || []).forEach((opt) => {
      const o = document.createElement('option');
      o.value = String(opt.id);
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    inputEl.value = targetObj[f.key] !== undefined && targetObj[f.key] !== null && String(targetObj[f.key]).trim() !== '' ? String(targetObj[f.key]) : '';
    // Empty bari part shows red on render (v4.9.123 rule, v4.9.156 split).
    if (f.key === 'pmt_floor' || f.key === 'pmt_wall' || f.key === 'pmt_roof') toggleWarning(inputEl);
    // Abroad derivation lock (v4.9.156): Q29 + counts are derived
    // from member toggles once touched — hand edits would fight it.
    const abroadDerivedKeys = ['pmt_remittance', 'program_abroad_male', 'program_abroad_female', 'program_abroad_hijra'];
    if (abroadDerivedKeys.includes(f.key) && typeof abroadDerivationActive === 'function'
      && abroadDerivationActive(targetObj, typeof state !== 'undefined' && state.lastExtracted ? state.lastExtracted.family_members : [])) {
      inputEl.disabled = true;
      inputEl.title = 'সদস্যদের বিদেশে আছে কিনা থেকে অটো';
    }
    // Agriculture Q22 lock (v4.9.172): profession drives 402.
    if (f.key === 'pmt_occupation' && typeof hasAgricultureProfession === 'function'
      && hasAgricultureProfession(typeof state !== 'undefined' ? state.lastExtracted : null)) {
      inputEl.value = '402';
      inputEl.disabled = true;
      inputEl.title = 'কৃষিকাজ থেকে অটো';
    }
    inputEl.addEventListener('change', (e) => {
      const v = e.target.value;
      targetObj[f.key] = v === '' ? undefined : Number(v);
      // A hand-picked Q22 (even 404) is no longer the no-labour
      // default, so it is preserved if labour appears later.
      if (f.key === 'pmt_occupation') delete targetObj.pmt_occupation_defaulted_no_labour;
      // Floor/wall/roof pulled-value warning follows any of the three.
      if ((f.key === 'pmt_floor' || f.key === 'pmt_wall' || f.key === 'pmt_roof') && cardContainer) {
        const warnEl = cardContainer.querySelector('[data-pmt-warning="1"]');
        if (warnEl) {
          warnEl.textContent = homeComboWarningText(targetObj);
          warnEl.style.display = warnEl.textContent ? '' : 'none';
        }
      }
      // Remittance (v4.9.118): Yes reveals the abroad-count rows;
      // No hides them again (the picked counts stay on the record,
      // so Yes again restores them).
      if (f.key === 'pmt_remittance' && cardContainer) {
        const show = Number(targetObj.pmt_remittance) === 275;
        ['program_abroad_male', 'program_abroad_female', 'program_abroad_hijra'].forEach((k) => {
          const s = cardContainer.querySelector(`select[data-field="${k}"]`);
          const row = s ? s.closest('.record-row') : null;
          if (row) row.style.display = show ? '' : 'none';
        });
      }
      // Rooms (Q500, v4.9.72): the info row shows the Bangla numeral
      // (no_of_room_name), so keep it in step with the picked option.
      if (f.key === 'no_of_room') {
        const opt = (f.options || []).find((o) => String(o.id) === v);
        targetObj.no_of_room_name = opt ? opt.label : undefined;
      }
      toggleWarning(e.target);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange(f.key, v === '' ? null : Number(v));
    });
    if (f.key === 'pmt_floor') {
      // Pulled-value warning rides under the floor select (v4.9.156:
      // it used to sit under the combo dropdown).
      const warnEl = document.createElement('div');
      warnEl.setAttribute('data-pmt-warning', '1');
      warnEl.style.cssText = 'font-size:11px; color:var(--warning, #d97706); margin-top:4px;';
      warnEl.textContent = homeComboWarningText(targetObj);
      warnEl.style.display = warnEl.textContent ? '' : 'none';
      const wrap = document.createElement('div');
      wrap.style.cssText = 'width:100%; min-width:0;';
      wrap.append(inputEl, warnEl);
      inputEl = wrap;
    }
  } else if (f.type === 'pmt_assets_multi') {
    // Durable assets (Q47, v4.9.72): the site's multi-answer question
    // as a checkbox list — the site's exact names, in the site's
    // order. The preset (fan/bed/mobile/tubewell) shows checked until
    // the user changes it; every tick re-totals the PMT score (via
    // syncJsonOutput) and flows to the injector as form_defaults.pmt[47].
    inputEl = document.createElement('div');
    inputEl.setAttribute('data-field', f.key);
    inputEl.style.cssText = 'display:grid; grid-template-columns:1fr 1fr 1fr; gap:4px; width:100%;';
    const picked = Array.isArray(targetObj[f.key]) && (targetObj[f.key].length || targetObj.pmt_assets_explicit === true)
      ? targetObj[f.key].map(Number) : PMT_ASSET_DEFAULT_IDS;
    const boxes = [];
    (PMT_ASSET_OPTIONS || []).forEach((opt) => {
      const lab = document.createElement('label');
      lab.style.cssText = 'display:flex; gap:4px; align-items:center; font-size:11px; font-weight:600; color:var(--text-main); cursor:pointer; padding:3px 2px;';
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.value = String(opt.id);
      box.checked = picked.includes(Number(opt.id));
      box.style.cssText = 'width:16px; height:16px; flex:0 0 auto; accent-color:#2563eb; cursor:pointer;';
      const txt = document.createElement('span');
      txt.textContent = opt.label;
      lab.appendChild(box);
      lab.appendChild(txt);
      boxes.push(box);
      inputEl.appendChild(lab);
    });
    inputEl.addEventListener('change', () => {
      const ids = boxes.filter((b) => b.checked).map((b) => Number(b.value));
      targetObj[f.key] = ids;
      targetObj.pmt_assets_explicit = true;
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange(f.key, ids);
    });
  } else if (f.type === 'pmt_score') {
    // PMT score total (v4.9.69): the running sum of the picked
    // answers' scores. Read-only — it refreshes from
    // recalculateHouseholdSummary whenever anything changes.
    inputEl = document.createElement('div');
    inputEl.setAttribute('data-field', 'pmt_score_total');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12.5px; font-weight:600; color:var(--text-main);';
    inputEl.textContent = pmtScoreLineText();
  } else if (f.type === 'health_select') {
    // Health (type 43, v4.9.49, v4.9.51). Default কর্মক্ষম (203) when the
    // member is not disabled and nothing was picked — the form's own
    // default for an able-bodied member. A disabled member with
    // nothing picked defaults to প্রতিবন্ধী (206), same as the
    // Disabled toggle sets.
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', 'health_condition_id');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    const blank = document.createElement('option');
    blank.value = ''; blank.textContent = '—';
    inputEl.appendChild(blank);
    HEALTH_OPTIONS.forEach((opt) => {
      const o = document.createElement('option');
      o.value = String(opt.id);
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    const defHealth = (targetObj.is_disabled === 1 || targetObj.is_disabled === '1') ? '206' : '203';
    inputEl.value = targetObj.health_condition_id !== undefined && targetObj.health_condition_id !== null && String(targetObj.health_condition_id).trim() !== '' ? String(targetObj.health_condition_id) : defHealth;
    inputEl.addEventListener('change', (e) => {
      const v = e.target.value;
      targetObj.health_condition_id = v === '' ? undefined : Number(v);
      targetObj.health_explicit = v !== '';
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange('health_condition_id', v === '' ? null : Number(v));
    });
  } else if (f.type === 'profession_select') {
    // Head profession (type-34 list + panel-only গৃহকর্মী, v4.9.167).
    // syncHeadProfession keeps a valid derived/explicit value, so
    // this is never blank for a real head record.
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', 'profession');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    const blank = document.createElement('option');
    blank.value = ''; blank.textContent = '—';
    inputEl.appendChild(blank);
    PROFESSION_OPTIONS.forEach((opt) => {
      const o = document.createElement('option');
      o.value = String(opt.id);
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    // Teacher aliases (v4.9.259): panel-only, store Service 107 +
    // row Private/Govt Job; profession_alias keeps the exact choice.
    Object.values(PROFESSION_ALIASES).forEach((def) => {
      const o = document.createElement('option');
      o.value = def.value;
      o.textContent = def.label;
      inputEl.appendChild(o);
    });
    // গৃহকর্মী (v4.9.167): panel-only, stores 109 + row 219.
    const domesticOpt = document.createElement('option');
    domesticOpt.value = HEAD_DOMESTIC_PROFESSION_VALUE;
    domesticOpt.textContent = 'গৃহকর্মী / Domestic Worker';
    inputEl.appendChild(domesticOpt);
    syncHeadProfession(targetObj);
    inputEl.value = headProfessionSelectValue(targetObj);
    inputEl.addEventListener('change', (e) => {
      const v = e.target.value;
      // (v4.9.75) A profession pick re-derives the head income live,
      // like the member livelihood handler (v4.9.74): only while the
      // current income is still a guess — blank, 0, or inside the OLD
      // profession's +/-7% range. A hand-typed income never moves.
      const oldMid = incomeMidForHeadRecord(targetObj);
      const oldLegacyMid = legacyIncomeMidForHead(targetObj);
      const curIncome = targetObj.estimate_annual_income;
      applyHeadProfessionSelection(targetObj, v);
      if (v === '') syncHeadProfession(targetObj);
      if (targetObj.income_explicit !== true && (curIncome === undefined || curIncome === null || String(curIncome).trim() === '' || Number(curIncome) === 0 || isGuessedIncome(Number(curIncome), oldMid) || isLegacyGuessedIncome(Number(curIncome), oldLegacyMid))) {
        targetObj.estimate_annual_income = incomeGuessForHeadRecord(targetObj);
        delete targetObj.income_explicit;
        if (cardContainer) {
          const incIn = cardContainer.querySelector('input[data-field="estimate_annual_income"]');
          if (incIn) { incIn.value = displayTextValue(targetObj.estimate_annual_income); toggleWarning(incIn); }
        }
      }
      // Student flag (v4.9.78): the profession drives it — picking
      // Student (106) marks "Student? Yes", picking anything else
      // clears it. A hand-picked flag is overwritten here: the
      // profession is the source of truth for the flag.
      if (syncStudentFlag(targetObj, true, true)) {
        const stuSel = cardContainer && cardContainer.querySelector('select[data-field="is_currently_student"]');
        if (stuSel) { stuSel.value = String(targetObj.is_currently_student); toggleWarning(stuSel); }
      }
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange('profession', targetObj.profession === undefined ? null : Number(targetObj.profession));
      notifyChange('livelihood_profession_id', targetObj.livelihood_profession_id === undefined ? null : Number(targetObj.livelihood_profession_id));
      notifyChange('profession_alias', targetObj.profession_alias || '');
      notifyChange('is_gov_job_holder', Number(targetObj.is_gov_job_holder) === 1 ? 1 : 0);
      if (String(targetObj.estimate_annual_income ?? '') !== String(curIncome ?? '')) notifyChange('estimate_annual_income', targetObj.estimate_annual_income);
    });
    // (v4.9.168) Re-selecting the SAME profession fires no change
    // event, so a missing/0 income next to an earning profession
    // could never be fixed from the dropdown. Tapping the select
    // refills only a blank/0 income; a real income never moves.
    const refillHeadIncome = () => {
      if (targetObj.income_explicit === true) return;
      const cur = targetObj.estimate_annual_income;
      const curMid = incomeMidForHeadRecord(targetObj);
      const legacyOnly = isLegacyGuessedIncome(Number(cur), legacyIncomeMidForHead(targetObj))
        && !isGuessedIncome(Number(cur), curMid);
      if (!(cur === undefined || cur === null || String(cur).trim() === '' || Number(cur) === 0 || legacyOnly)) return;
      const guess = incomeGuessForHeadRecord(targetObj);
      if (!guess) return;
      targetObj.estimate_annual_income = guess;
      if (cardContainer) {
        const incIn = cardContainer.querySelector('input[data-field="estimate_annual_income"]');
        if (incIn) { incIn.value = displayTextValue(guess); toggleWarning(incIn); }
      }
      syncJsonOutput();
    };
    inputEl.addEventListener('focus', refillHeadIncome);
    inputEl.addEventListener('click', refillHeadIncome);
  } else if (f.type === 'livelihood_select') {
    // Member livelihood (type-44 list). The injector reads
    // livelihood_profession_id from the member record on Auto-Fill,
    // preferring it over its own age/gender derivation.
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', 'livelihood_profession_id');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    const blank = document.createElement('option');
    blank.value = ''; blank.textContent = '—';
    inputEl.appendChild(blank);
    LIVELIHOOD_OPTIONS.forEach((opt) => {
      const o = document.createElement('option');
      o.value = String(opt.id);
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    // Teacher aliases (v4.9.259): panel-only, store Private/Govt Job;
    // profession_alias keeps the exact choice.
    Object.values(PROFESSION_ALIASES).forEach((def) => {
      const o = document.createElement('option');
      o.value = def.value;
      o.textContent = def.label;
      inputEl.appendChild(o);
    });
    // প্রবাসী (v4.9.160): panel-only option, stored as Others 226 +
    // is_abroad 1 (see applyMemberProfessionSelection).
    const bideshiOpt = document.createElement('option');
    bideshiOpt.value = BIDESHI_PROFESSION_VALUE;
    bideshiOpt.textContent = 'প্রবাসী (Bideshi)';
    inputEl.appendChild(bideshiOpt);
    inputEl.value = memberProfessionSelectValue(targetObj);
    inputEl.addEventListener('change', (e) => {
      const v = e.target.value;
      // (v4.9.74) A profession pick re-derives the income live: the
      // income was only ever a guess from the OLD profession (or the
      // no-profession fallback), and nothing recomputed it — picking
      // a profession left it at 0 until the next Extract/Import/Pull
      // re-ran normalizeOutput (user 2026-11-22: "I selected the
      // profession but in panel it stays 0"). A hand-typed income
      // never moves: it only changes while it is still a guess —
      // blank, 0, or inside the old guess's +/-7% range (v4.9.75:
      // guesses are rolled now, so the check is range membership,
      // not equality with a fresh roll).
      const oldProf = targetObj.livelihood_profession_id;
      const oldMids = memberIncomeOldGuessMids(targetObj, oldProf);
      const oldIncome = targetObj.estimate_annual_income;
      const oldAbroad = Number(targetObj.is_abroad) === 1 ? 1 : 0;
      // প্রবাসী (v4.9.160): stores Others 226 + abroad Yes. Leaving
      // প্রবাসী for another profession clears abroad to No
      // (v4.9.235, see applyMemberProfessionSelection); an explicit
      // abroad Yes under a normal profession is left as-is.
      applyMemberProfessionSelection(targetObj, v);
      if (v === BIDESHI_PROFESSION_VALUE) {
        // Country income (v4.9.173): default Other country, show
        // the country row under the abroad toggle.
        targetObj.abroad_country = normalizeAbroadCountry(targetObj.abroad_country);
      }
      // Sync the abroad toggle + country row with the stored state
      // (Yes on প্রবাসী pick, No when leaving প্রবাসী).
      if (cardContainer) {
        const abroadSel = cardContainer.querySelector('select[data-field="is_abroad"]');
        if (abroadSel) { abroadSel.value = Number(targetObj.is_abroad) === 1 ? '1' : '0'; toggleWarning(abroadSel); }
        const countrySel = cardContainer.querySelector('select[data-field="abroad_country"]');
        if (countrySel) {
          countrySel.value = normalizeAbroadCountry(targetObj.abroad_country);
          const countryRow = countrySel.closest('.record-row');
          if (countryRow) countryRow.style.display = Number(targetObj.is_abroad) === 1 ? '' : 'none';
        }
      }
      // A profession-driven abroad change is a touched toggle: Q29 +
      // abroad counts derive from the members from now on, so
      // clearing the last abroad member zeroes them instead of
      // leaving a pulled Yes/counts stale.
      const abroadChanged = (Number(targetObj.is_abroad) === 1 ? 1 : 0) !== oldAbroad;
      if (abroadChanged && typeof state !== 'undefined' && state.lastExtracted && state.lastExtracted.head) {
        state.lastExtracted.head.abroad_derived_from_members = true;
      }
      // Re-derive only a recognized guess (blank/0/old range); while
      // abroad the new guess is the country income, kept exact when
      // already rolled (v4.9.173).
      if (rederiveMemberIncome(targetObj, oldMids) && cardContainer) {
        const incIn = cardContainer.querySelector('input[data-field="estimate_annual_income"]');
        if (incIn) { incIn.value = displayTextValue(targetObj.estimate_annual_income); toggleWarning(incIn); }
      }
      // Student flag (v4.9.78): the profession drives it — picking
      // Student (220) marks "Student? Yes", picking anything else
      // clears it. A hand-picked flag is overwritten here: the
      // profession is the source of truth for the flag.
      if (syncStudentFlag(targetObj, false, true)) {
        const stuSel = cardContainer && cardContainer.querySelector('select[data-field="is_currently_student"]');
        if (stuSel) { stuSel.value = String(targetObj.is_currently_student); toggleWarning(stuSel); }
      }
      // Govt job holder (v4.9.122): the profession drives it — picking
      // Govt Job (213) marks the flag Yes, picking anything else
      // clears it. There is no card row for the flag, so nothing on
      // the card needs refreshing — the value rides to the form on
      // Auto-Fill.
      syncGovtJobFlag(targetObj);
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange('livelihood_profession_id', targetObj.livelihood_profession_id === undefined ? null : targetObj.livelihood_profession_id);
      notifyChange('profession_alias', targetObj.profession_alias || '');
      notifyChange('is_gov_job_holder', Number(targetObj.is_gov_job_holder) === 1 ? 1 : 0);
      if (String(targetObj.estimate_annual_income ?? '') !== String(oldIncome ?? '')) notifyChange('estimate_annual_income', targetObj.estimate_annual_income);
      // Record the profession-driven abroad flip too, so a refill
      // lands abroad No (or Yes) over the pulled state.
      if (abroadChanged) notifyChange('is_abroad', Number(targetObj.is_abroad) === 1 ? 1 : 0);
    });
    // (v4.9.168) Same-value reselect refill, like the head card:
    // tapping the select fills only a blank/0 income from the
    // current profession; a real income never moves.
    const refillMemberIncome = () => {
      // Stale guess (legacy / profession / Husband fallback while
      // abroad, v4.9.233): tapping refreshes to the current guess.
      // Blank/0 fills too; hand-typed income never moves.
      if (!rederiveMemberIncome(targetObj, memberIncomeOldGuessMids(targetObj, targetObj.livelihood_profession_id))) return;
      if (cardContainer) {
        const incIn = cardContainer.querySelector('input[data-field="estimate_annual_income"]');
        if (incIn) { incIn.value = displayTextValue(targetObj.estimate_annual_income); toggleWarning(incIn); }
      }
      syncJsonOutput();
    };
    inputEl.addEventListener('focus', refillMemberIncome);
    inputEl.addEventListener('click', refillMemberIncome);
  } else if (f.type === 'marital_select') {
    // Head marital status (type-32 list). Sets both spellings: the
    // panel's `marital_status` (head form) and the site's typo
    // `maritial_status_id` (head member row).
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', 'marital_status');
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    const blank = document.createElement('option');
    blank.value = ''; blank.textContent = '—';
    inputEl.appendChild(blank);
    const cardGender = targetObj.gender || RELATION_GENDER_MAP[targetObj.relation] || '';
    MARITAL_OPTIONS.forEach((opt) => {
      // Female card shows বিধবা only, male বিপত্নীক only.
      if (opt.id === 103 && String(cardGender).toLowerCase() === 'male') return;
      if (opt.id === 276 && String(cardGender).toLowerCase() === 'female') return;
      const o = document.createElement('option');
      o.value = String(opt.id);
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    if (targetObj.marital_status !== undefined && targetObj.marital_status !== null && String(targetObj.marital_status).trim() !== '') {
      targetObj.marital_status = maritalIdForGender(Number(targetObj.marital_status), cardGender);
      targetObj.maritial_status_id = targetObj.marital_status;
    }
    inputEl.value = targetObj.marital_status !== undefined && targetObj.marital_status !== null && String(targetObj.marital_status).trim() !== '' ? String(targetObj.marital_status) : '';
    inputEl.addEventListener('change', (e) => {
      const v = e.target.value;
      const mv = v === '' ? undefined : maritalIdForGender(Number(v), cardGender);
      targetObj.marital_status = mv;
      targetObj.maritial_status_id = mv;
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange('marital_status', v === '' ? null : maritalIdForGender(Number(v), cardGender));
    });
  } else if (f.type === 'account_type_select' || f.type === 'location_type_select') {
    // (v38) Two static id lists: account type (1 Bank / 2 MFS) and
    // location type (1 Pouroshava / 2 Union). Blank = leave the form
    // as-is; a pick fills back empty-only on Auto-Fill.
    const opts = f.type === 'account_type_select' ? ACCOUNT_TYPE_OPTIONS : LOCATION_TYPE_OPTIONS;
    inputEl = document.createElement('select');
    inputEl.setAttribute('data-field', f.key);
    inputEl.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
    const blank = document.createElement('option');
    blank.value = ''; blank.textContent = '—';
    inputEl.appendChild(blank);
    opts.forEach((opt) => {
      const o = document.createElement('option');
      o.value = String(opt.id);
      o.textContent = opt.label;
      inputEl.appendChild(o);
    });
    inputEl.value = targetObj[f.key] !== undefined && targetObj[f.key] !== null && String(targetObj[f.key]).trim() !== '' ? String(targetObj[f.key]) : '';
    inputEl.addEventListener('change', (e) => {
      const v = e.target.value;
      targetObj[f.key] = v === '' ? undefined : Number(v);
      toggleWarning(inputEl);
      if (onUpdateMeta) onUpdateMeta();
      syncJsonOutput();
      notifyChange(f.key, v === '' ? null : Number(v));
    });
  } else if (f.type === 'info') {
    // (v38) Read-only display: a value the pull resolved from the
    // site's own lists (bank / branch / division / ... name). The
    // panel has no such list to offer a dropdown from, so the name is
    // shown, not edited — the id rides on the record for Auto-Fill.
    // A labelMap turns an id into a friendly label — an options array
    // like DISABILITY_TYPE_OPTIONS, or an id->label map like
    // LITERACY_LABELS; the field lists name it by string and it is
    // resolved through LABEL_MAPS (so the lists stay load-order safe).
    inputEl = document.createElement('div');
    inputEl.setAttribute('data-field', f.key);
    inputEl.style.cssText = 'padding:4px 8px; font-size:12.5px; font-weight:600; color:var(--text-main);';
    const v = targetObj[f.key];
    let shown = '—';
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      shown = String(v);
      const map = typeof f.labelMap === 'string' ? LABEL_MAPS[f.labelMap] : f.labelMap;
      if (Array.isArray(map)) {
        const hit = map.find((o) => o && Number(o.id) === Number(v));
        if (hit) shown = hit.label;
      } else if (map && typeof map === 'object') {
        const hit = map[Number(v)] ?? map[String(v)];
        if (hit !== undefined) shown = String(hit);
      }
    }
    inputEl.textContent = shown;
  } else {
    inputEl = document.createElement('input');
    inputEl.type = 'text';
    inputEl.setAttribute('data-field', f.key);
    inputEl.value = displayTextValue(f.key.endsWith('_en') && typeof targetObj[f.key] === 'string' ? targetObj[f.key].toUpperCase() : targetObj[f.key]);
    inputEl.placeholder = f.key === 'dob' ? 'e.g. 15011990' : '—';
    inputEl.style.cssText = 'padding:4px 8px; font-size:12.5px; font-weight:550; border:1px solid transparent; background:transparent; border-radius:5px; width:100%;';
    if (f.key.endsWith('_en')) inputEl.style.textTransform = 'uppercase';

    inputEl.addEventListener('blur', () => {
      if (f.key === 'dob') {
        // The OLD age comes from dobDerivedAge when the fields were
        // derived (v4.9.54) — targetObj.dob is already the new value
        // by blur time, so computing oldAge from it would equal
        // newAge and the re-derivation would change nothing.
        const stored = dobDerivedAge.get(targetObj);
        const oldAge = stored ? stored.age : calculateAgeYears(targetObj.dob);
        const oldAgeFrac = stored ? stored.ageFrac : calculateAgeFractional(targetObj.dob);
        targetObj.dob = normalizeDob(inputEl.value);
        inputEl.value = targetObj.dob;
        targetObj.age = calculateAgeYears(targetObj.dob);
        if (onUpdateMeta) onUpdateMeta();
        // A changed DOB re-derives the fields that still hold the OLD
        // age's derived value (auto-filled, not hand-picked).
        const isHead = state.lastExtracted && state.lastExtracted.head === targetObj;
        const hasSpouse = !!(state.lastExtracted && Array.isArray(state.lastExtracted.family_members) && state.lastExtracted.family_members.some((m) => m.relation === 'Husband' || m.relation === 'Wife'));
        const flags = spousePresenceFlags(state.lastExtracted && state.lastExtracted.family_members);
        rederiveFromDobChange(targetObj, oldAge, !!isHead, hasSpouse, oldAgeFrac, flags);
        const fixedAge = calculateAgeYears(targetObj.dob);
        if (fixedAge !== null && fixedAge >= 0) dobDerivedAge.set(targetObj, { age: fixedAge, ageFrac: calculateAgeFractional(targetObj.dob) });
        syncJsonOutput();
        if (cardContainer) refreshDerivedSelects(cardContainer, targetObj, !!isHead);
        // A DOB typed after the NID can make a 13-digit NID
        // convertible — convert the card's NID input now.
        if (cardContainer) {
          const idIn = cardContainer.querySelector('input[data-field="nid"], input[data-field="nid_or_brn"]');
          if (idIn) {
            const idKey = idIn.getAttribute('data-field');
            if (convertCardIdNumber(idIn, targetObj, idKey, { manualEdit: false, trusted: true })) syncJsonOutput();
            toggleIdWarning(idIn, targetObj, idKey);
          }
        }
      }
      // Script-sensitive fields: the stored value is stripped as you
      // type, but the field itself keeps showing what was typed (so
      // Bangla conjunct typing is never disturbed mid-word). On blur,
      // show the stored value, so the field matches what will fill.
      if (f.key === 'nid' || f.key === 'nid_or_brn' || f.key.endsWith('_bn') || f.key.endsWith('_en')) {
        inputEl.value = displayTextValue(f.key.endsWith('_en') && typeof targetObj[f.key] === 'string' ? targetObj[f.key].toUpperCase() : targetObj[f.key]);
      }
      toggleWarning(inputEl);
      // NID/BRN (v4.9.47): a finished 13-digit NID converts to 17
      // digits with the birth year; a wrong-length ID is flagged on
      // the card instead of failing on the form.
      if (f.key === 'nid' || f.key === 'nid_or_brn') {
        if (convertCardIdNumber(inputEl, targetObj, f.key, { manualEdit: manualIdEditValues.has(targetObj) })) { syncJsonOutput(); if (onUpdateMeta) onUpdateMeta(); }
        toggleIdWarning(inputEl, targetObj, f.key);
      }
      // Mobile (v4.9.49): Bangla digits convert to English on blur;
      // a wrong-length number is flagged on the card instead of
      // failing on the form.
      if (f.key === 'mobile_number') {
        if (convertCardMobile(inputEl, targetObj)) syncJsonOutput();
        toggleMobileWarning(inputEl, targetObj);
      }
    });

    inputEl.addEventListener('input', (e) => {
      let val = inputEl.value;
      const oldVal = targetObj[f.key];
      if (f.key === 'nid' || f.key === 'nid_or_brn') {
        val = toEnglishDigits(val).replace(/\s+/g, '');
      } else if (f.key === 'mobile_number') {
        // Mobile (v4.9.49): English digits only, as you type.
        val = toEnglishDigits(val).replace(/\D+/g, '');
      } else if (f.key.endsWith('_en')) {
        // English name: only the site's allowed characters survive
        // (Latin letters, dots, spaces, commas, hyphens, parentheses).
        val = stripNonEnglishName(val).toUpperCase();
      } else if (f.key.endsWith('_bn')) {
        // Bangla name: no English letters.
        val = stripLatinLetters(val);
      }
      // DOB (v4.9.43): the hyphens fill themselves in — typing 20
      // shows 20- and 2001 shows 20-01- as you type, so the hyphen
      // never needs typing. The input is rewritten in place (the
      // cursor lands at the end, which is where a left-to-right digit
      // entry is). The [Mon] bracket is added back on blur by
      // normalizeDob. When the user deletes, the trailing hyphen is
      // left off, so backspace on 20- gives 20 instead of sticking.
      if (f.key === 'dob') {
        const deleting = (e && e.inputType && String(e.inputType).indexOf('delete') === 0) || String(val).length < String(oldVal || '').length;
        val = formatDobInput(val, deleting);
        inputEl.value = val;
      }
      targetObj[f.key] = val;
      // Hand-typed income provenance (v4.9.233): a typed income is
      // real and profession/country changes must never move it.
      if (f.key === 'estimate_annual_income') {
        if (String(val).trim() === '' || Number(val) === 0) delete targetObj.income_explicit;
        else targetObj.income_explicit = true;
      }
      if (f.key === 'dob') {
        // (v4.9.154) A hand-edited birth date drops the stored
        // NID/BRN verdict so the next Check runs fresh.
        if (String(oldVal || '') !== String(val || '') && typeof invalidateVerdictOnDobEdit === 'function') {
          invalidateVerdictOnDobEdit(targetObj, cardContainer, !!(state.lastExtracted && state.lastExtracted.head === targetObj));
        }
        targetObj.age = calculateAgeYears(val);
        if (onUpdateMeta) onUpdateMeta();
        // A corrected year re-derives live (v4.9.54): the fields were
        // filled from the age stored when they were derived — a wrong
        // year leaves wrong values behind, and the blur handler alone
        // cannot fix them, because targetObj.dob is already the new
        // value by blur time, so oldAge would equal newAge and the
        // re-derivation would be a no-op. The stored age is the only
        // record of the wrong derivation.
        const stored = dobDerivedAge.get(targetObj);
        const newAgeLive = calculateAgeYears(val);
        if (stored && newAgeLive !== null && newAgeLive >= 0 && stored.age !== newAgeLive) {
          const isHeadLive = state.lastExtracted && state.lastExtracted.head === targetObj;
          const hasSpouseLive = !!(state.lastExtracted && Array.isArray(state.lastExtracted.family_members) && state.lastExtracted.family_members.some((m) => m.relation === 'Husband' || m.relation === 'Wife'));
          const flagsLive = spousePresenceFlags(state.lastExtracted && state.lastExtracted.family_members);
          rederiveFromDobChange(targetObj, stored.age, !!isHeadLive, hasSpouseLive, stored.ageFrac, flagsLive);
          dobDerivedAge.set(targetObj, { age: newAgeLive, ageFrac: calculateAgeFractional(val) });
        }
      }
      toggleWarning(inputEl);
      if (f.key === 'nid' || f.key === 'nid_or_brn') {
        toggleIdWarning(inputEl, targetObj, f.key);
        // Live 17-digit flip (v4.9.52): the Doc Type becomes BRN the
        // moment the 17th digit lands — automatic, no blur needed.
        // Refresh the header too (v4.9.55): its tag shows the Doc
        // Type as well, or it keeps saying NID after the flip.
        if (flipDocTypeLive(inputEl, targetObj, f.key) && onUpdateMeta) onUpdateMeta();
      }
      if (f.key === 'mobile_number') toggleMobileWarning(inputEl, targetObj);
      if ((f.key === 'mobile_number' || f.key === 'nid' || f.key === 'nid_or_brn' || f.key === 'dob')
        && typeof scheduleMobileAutoCheck === 'function') {
        scheduleMobileAutoCheck(targetObj, !!(state.lastExtracted && state.lastExtracted.head === targetObj));
      }
      syncJsonOutput();
      // Typing a DOB fills blank derived fields live (the fill runs in
      // syncJsonOutput above); show them in the selects right away.
      if (f.key === 'dob' && cardContainer) {
        const isHead = state.lastExtracted && state.lastExtracted.head === targetObj;
        refreshDerivedSelects(cardContainer, targetObj, !!isHead);
      }
      // Name typing (v4.9.37): the gender/religion are auto-detected
      // from the name in recalculateHouseholdSummary (above), but the
      // card's selects only refresh on a re-render. Update them here
      // so the user sees মোঃ -> Male / মোছাঃ -> Female immediately,
      // and refresh the header (it shows the gender).
      if ((f.key === 'name_bn' || f.key === 'name_en') && cardContainer) {
        const gSel = cardContainer.querySelector('select[data-field="gender"]');
        if (gSel && targetObj.gender) { gSel.value = targetObj.gender; toggleWarning(gSel); }
        const rSel = cardContainer.querySelector('select[data-field="religion"]');
        if (rSel && targetObj.religion) { rSel.value = targetObj.religion; toggleWarning(rSel); }
        if (onUpdateMeta) onUpdateMeta();
        // A parent's name just changed: a son/daughter's blank
        // father/mother names (filled in the data by syncJsonOutput)
        // show in their cards now.
        refreshChildParentInputs();
      }
      // Bangla name -> Banglish (v4.9.40): typing a BN name fills the
      // matching EN field with the transliteration, but only when the
      // EN field is blank or still holds the transliteration of the
      // OLD BN name (auto-filled, not hand-edited). A hand-edited EN
      // value is never overwritten — if the transliteration is wrong,
      // the user fixes the EN field and it stays. The EN input is
      // refreshed in place. Member cards have no father/mother EN
      // fields (head only), so the hook only fires where the EN input
      // exists on the card — the member's OWN name_bn -> name_en fires
      // (the member card has the Name (EN) input), and the landing
      // fallback (v4.9.114) covers the same derivation on extraction.
      // Gated on the Banglish toggle (v4.9.48):
      // off = no auto-fill, the EN field stays blank for hand-typing.
      if (banglishEnabled && (f.key === 'name_bn' || f.key === 'father_name_bn' || f.key === 'mother_name_bn') && cardContainer) {
        const enKey = f.key === 'name_bn' ? 'name_en' : (f.key === 'father_name_bn' ? 'father_name_en' : 'mother_name_en');
        const enInput = cardContainer.querySelector(`input[data-field="${enKey}"]`);
        if (enInput) {
          const newTranslit = transliterateBanglaToEnglish(val);
          const oldTranslit = transliterateBanglaToEnglish(oldVal || '');
          const curEn = targetObj[enKey];
          if (isBlankVal(curEn) || curEn === oldTranslit) {
            targetObj[enKey] = newTranslit;
            enInput.value = newTranslit;
            toggleWarning(enInput);
            // (v4.9.162) The derived EN came from a hand BN edit, so
            // it records a correction too — otherwise a locked EN
            // name never moves. A portal BN apply clears it again
            // through setIdentityNameField / the EN re-assert.
            notifyChange(enKey, newTranslit);
          }
        }
      }
    });

    // Name correction (v4.9.120, v4.9.162): a hand edit of a name
    // on the card records a correction, so the next Auto-Fill
    // overwrites the form's locked name instead of skipping it.
    // Recorded on 'input' as well as 'change': typing a name and
    // tapping Auto-Fill at once (no blur/change first on the
    // tablet) used to send the fill with no correction, so the
    // locked website name never moved. The portal apply dispatches
    // 'input' too, but setIdentityNameField clears the correction
    // right after, so a portal spelling never becomes one. A blank
    // clears the correction (a blank never wipes a filled name).
    inputEl.addEventListener('input', () => {
      if (['name_bn', 'name_en', 'father_name_bn', 'father_name_en', 'mother_name_bn', 'mother_name_en', 'mobile_number'].includes(f.key)) {
        notifyChange(f.key, targetObj[f.key]);
      }
    });
    inputEl.addEventListener('change', () => {
      if (['name_bn', 'name_en', 'father_name_bn', 'father_name_en', 'mother_name_bn', 'mother_name_en', 'mobile_number'].includes(f.key)) {
        notifyChange(f.key, targetObj[f.key]);
      }
    });
  }
  toggleWarning(inputEl);
  // (v4.9.236) An invalid mobile arriving by extraction/Pull/Import/
  // restore warns on first render, not only after typing/blur.
  if (f.key === 'mobile_number') toggleMobileWarning(inputEl, targetObj);
  if (f.key === 'nid' || f.key === 'nid_or_brn') {
    toggleIdWarning(inputEl, targetObj, f.key);
    // NID check (v4.9.99): the NID row keeps only the verdict span —
    // the Check NID button moved to the card header, beside
    // প্রধান করুন. The verdict stays hidden until the setting is on
    // and the configured proxy answers health.
    return wrapNidInputWithVerdict(inputEl, targetObj, isHeadCard);
  }
  return inputEl;
}

function setupImageViewerModal() {
  if ($('fcViewerModal')) return;
  const modal = document.createElement('div');
  modal.id = 'fcViewerModal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Photo viewer');
  modal.style.cssText = 'display:none; position:fixed; inset:0; z-index:99999; background:rgba(9,9,11,0.92); backdrop-filter:blur(6px); flex-direction:column; align-items:center; justify-content:flex-start; padding:12px; overflow-y:auto;';

  modal.innerHTML = `
    <div style="position:relative; width:100%; max-width:680px; display:flex; flex-direction:column; gap:10px; margin:auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; color:#fff; padding:2px 4px;">
        <span id="fcViewerTitle" style="font-weight:700; font-size:13.5px; color:#38bdf8;">Card Inspector</span>
        <div style="display:flex; gap:6px; align-items:center;">
          <button type="button" id="fcCropImgBtn" aria-label="CropImg" style="background:#059669; color:#fff; border:none; border-radius:6px; padding:3px 10px; font-size:11px; font-weight:700; cursor:pointer; margin-right:4px;">Crop</button>
          <button type="button" id="fcRestoreOrigBtn" aria-label="RestoreOrig" style="display:none; background:#475569; color:#fff; border:none; border-radius:6px; padding:3px 10px; font-size:11px; font-weight:700; cursor:pointer; margin-right:4px;" title="Undo the crop — bring back the original photo">↩ Original</button>
          <button type="button" id="fcZoomOutBtn" aria-label="ZoomOut" style="background:#27272a; color:#fff; border:1px solid #3f3f46; border-radius:6px; padding:3px 9px; font-size:12px; font-weight:700; cursor:pointer;">−</button>
          <button type="button" id="fcZoomResetBtn" aria-label="ZoomReset" style="background:#27272a; color:#fff; border:1px solid #3f3f46; border-radius:6px; padding:3px 8px; font-size:11px; cursor:pointer;">100%</button>
          <button type="button" id="fcZoomInBtn" aria-label="ZoomIn" style="background:#27272a; color:#fff; border:1px solid #3f3f46; border-radius:6px; padding:3px 9px; font-size:12px; font-weight:700; cursor:pointer;">+</button>
          <button type="button" id="fcViewerClose" aria-label="ViewerClose" style="background:#dc2626; color:#fff; border:none; border-radius:6px; width:28px; height:28px; font-weight:bold; font-size:14px; cursor:pointer; margin-left:4px;">✕</button>
        </div>
      </div>
      <div style="width:100%; max-height:60vh; overflow:auto; display:flex; align-items:center; justify-content:center; border-radius:8px;">
        <img id="fcViewerImg" style="max-width:100%; max-height:60vh; object-fit:contain; transition:transform 0.12s ease; transform-origin:center center;">
      </div>
      <div id="fcViewerMeta" style="width:100%; background:#18181b; color:#f8fafc; padding:12px; border-radius:10px; border:1px solid #27272a; font-size:12px; box-shadow:0 10px 25px rgba(0,0,0,0.5); max-height:30vh; overflow-y:auto;"></div>
    </div>`;
  document.body.appendChild(modal);

  const updateZoom = (val) => {
    viewerZoom = Math.min(3.5, Math.max(0.5, val));
    $('fcViewerImg').style.transform = `scale(${viewerZoom})`;
    $('fcZoomResetBtn').textContent = `${Math.round(viewerZoom * 100)}%`;
  };

  modal.querySelector('#fcZoomInBtn').onclick = () => updateZoom(viewerZoom + 0.25);
  modal.querySelector('#fcZoomOutBtn').onclick = () => updateZoom(viewerZoom - 0.25);
  modal.querySelector('#fcZoomResetBtn').onclick = () => updateZoom(1);

  const closeViewer = () => {
    modal.style.display = 'none';
    setPanelWide(false); // back to the normal panel width
    if (state.lastExtracted) renderExtractedCards(state.lastExtracted);
  };
  modal.querySelector('#fcViewerClose').onclick = closeViewer;
  modal.onclick = (e) => { if (e.target === modal) closeViewer(); };
}

function showImageViewer(item) {
  const modal = $('fcViewerModal');
  if (!modal) return;
  // A pulled-photo preview hides the Crop button (it is not a panel
  // photo) — put it back for a real photo (v4.9.37).
  const cropBtn0 = modal.querySelector('#fcCropImgBtn');
  if (cropBtn0) cropBtn0.style.display = '';
  setPanelWide(true); // bigger view on tablet/desktop while inspecting
  modal.querySelector('#fcCropImgBtn').onclick = () => openCropForImage(item);
  // Undo a crop: bring back the original photo (only shown when the
  // photo was cropped at least once — the original is kept on first crop).
  const restoreBtn = modal.querySelector('#fcRestoreOrigBtn');
  if (restoreBtn) {
    restoreBtn.style.display = item.originalBase64 ? '' : 'none';
    restoreBtn.onclick = () => {
      if (!item.originalBase64) return;
      item.base64 = item.originalBase64;
      item.originalBase64 = null;
      renderPreviews(itemCategory(item));
      saveSessionState();
      setStatus('Original photo restored.', 'ok');
      showImageViewer(item); // rebuild the viewer on the original
    };
  }
  viewerZoom = 1;
  $('fcViewerImg').src = `data:image/jpeg;base64,${item.base64}`;
  $('fcViewerImg').style.transform = 'scale(1)';
  $('fcZoomResetBtn').textContent = '100%';

  const metaBox = $('fcViewerMeta');
  metaBox.replaceChildren();

  const refs = getItemRefs(item);
  if (refs.length > 0 && state.lastExtracted) {
    $('fcViewerTitle').textContent = refs.length > 1
      ? `Card Inspector (${refs.length} People in Photo)`
      : `Card Inspector — Edit`;

    const headerNote = document.createElement('div');
    headerNote.style.cssText = 'font-size:11px; color:#94a3b8; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;';
    headerNote.innerHTML = `<span>Showing ${refs.length} person(s) linked to this photo</span><span style="color:#38bdf8; font-weight:600;">● Manual Mode</span>`;
    metaBox.appendChild(headerNote);

    const multiContainer = document.createElement('div');
    multiContainer.style.cssText = 'display:flex; flex-direction:column; gap:14px;';

    refs.forEach((ref, refIdx) => {
      const isHead = ref.type === 'head';
      const targetObj = isHead ? state.lastExtracted.head : state.lastExtracted.family_members[ref.index];
      if (!targetObj) return;

      const personBox = document.createElement('div');
      personBox.className = 'fc-viewer-person';
      personBox.style.cssText = 'background:#09090b; border:1px solid #27272a; border-radius:8px; padding:10px;';

      const personHeader = document.createElement('div');
      personHeader.style.cssText = 'font-size:12px; font-weight:700; color:#38bdf8; margin-bottom:8px; padding-bottom:5px; border-bottom:1px solid #27272a; display:flex; justify-content:space-between;';

      const updatePersonTitle = () => {
        const age = calculateAgeYears(targetObj.dob);
        const ageTxt = age !== null ? ` • ${age} yrs${age < 18 ? ' (শিশু <18)' : ''}` : '';
        personHeader.innerHTML = isHead
          ? `<span>Person #${refIdx + 1}: Primary Applicant (Wife)</span><span style="color:#a1a1aa; font-size:11px;">${escapeHtml(targetObj.doc_type || 'NID')}${escapeHtml(ageTxt)}</span>`
          : `<span>Person #${refIdx + 1}: Member #${ref.index + 2} (${escapeHtml(targetObj.relation)})</span><span style="color:#a1a1aa; font-size:11px;">${escapeHtml(targetObj.gender)} • ${escapeHtml(targetObj.doc_type || 'NID')}${escapeHtml(ageTxt)}</span>`;
      };
      updatePersonTitle();
      personBox.appendChild(personHeader);

      const fields = isHead ? HEAD_FIELDS : MEMBER_FIELDS;
      const formList = document.createElement('div');
      formList.style.cssText = 'display:flex; flex-direction:column; gap:7px;';

      fields.forEach((f) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:grid; grid-template-columns:105px 1fr auto; align-items:center; gap:6px;';
        const lbl = document.createElement('label');
        lbl.style.cssText = 'color:#a1a1aa; font-size:11px; font-weight:500;';
        lbl.textContent = f.label;

        const inputEl = createFieldControl(f, targetObj, updatePersonTitle, formList, isHead ? recordHeadCorrection : (k, v) => recordMemberCorrection(targetObj, k, v), isHead);
        if (inputEl.tagName === 'INPUT' && !inputEl.classList.contains('field-warning')) {
          inputEl.style.color = '#f8fafc';
          inputEl.style.background = '#18181b';
          inputEl.style.borderColor = '#3f3f46';
        }

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.textContent = 'Copy';
        copyBtn.className = 'fc-viewer-copy field-copy-btn';
        copyBtn.addEventListener('click', async () => {
          await copyTextSafe(copyValueForField(f, targetObj));
          copyBtn.textContent = 'Copied!';
          copyBtn.classList.add('is-copied');
          setTimeout(() => {
            copyBtn.textContent = 'Copy';
            copyBtn.classList.remove('is-copied');
          }, 800);
        });

        row.append(lbl, inputEl, copyBtn);
        formList.appendChild(row);
      });

      personBox.appendChild(formList);
      multiContainer.appendChild(personBox);
    });

    metaBox.appendChild(multiContainer);
    modal.style.display = 'flex';
    return;
  }

  if (state.lastExtracted) {
    $('fcViewerTitle').textContent = 'Card Preview';
    metaBox.innerHTML = '<div style="color:#a1a1aa; text-align:center; padding:10px;">No person linked to this photo.<br>It was not matched to anyone in the extracted data.</div>';
    modal.style.display = 'flex';
    return;
  }

  $('fcViewerTitle').textContent = 'Card Preview';
  metaBox.innerHTML = '<div style="color:#a1a1aa; text-align:center; padding:10px;">Run <b>1. Extract with AI</b> first to inspect &amp; edit parsed fields here.</div>';
  modal.style.display = 'flex';
}

function renderPreviews(category) {
  const grid = $(category === 'head' ? 'headPreviews' : 'otherPreviews');
  const badge = $(category === 'head' ? 'headCount' : 'otherCount');
  badge.textContent = `${state[category].length} file(s)`;
  grid.replaceChildren();

  state[category].forEach((item, idx) => {
    const refs = getItemRefs(item);
    const hasData = refs.length > 0;
    const card = document.createElement('div');
    card.className = `thumb-item${hasData ? ' has-data' : ''}`;

    const img = document.createElement('img');
    img.src = `data:image/jpeg;base64,${item.base64}`;
    img.title = 'Tap to view photo and edit extracted data';
    img.style.cursor = 'pointer';
    img.addEventListener('click', () => showImageViewer(item));
    card.appendChild(img);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'thumb-remove';
    delBtn.textContent = '×';
    delBtn.addEventListener('click', (e) => { e.stopPropagation(); removeImage(category, item.id); });
    card.appendChild(delBtn);

    const cropBtn = document.createElement('button');
    cropBtn.type = 'button';
    cropBtn.className = 'thumb-crop';
    cropBtn.textContent = '✂️';
    cropBtn.addEventListener('click', (e) => { e.stopPropagation(); openCropForImage(item); });
    card.appendChild(cropBtn);

    const bar = document.createElement('div');
    bar.className = 'thumb-bar';
    const label = document.createElement('span');
    label.className = 'thumb-label';
    const countTag = refs.length > 1 ? `✓${refs.length} ` : (hasData ? '✓ ' : '');
    label.textContent = `${idx + 1}. ${countTag}${item.name}`;
    label.title = item.name || '';

    const moves = document.createElement('div');
    moves.className = 'thumb-moves';
    const left = document.createElement('button');
    left.type = 'button';
    left.className = 'thumb-move thumb-move-left';
    left.title = 'Move photo left';
    left.textContent = '←';
    left.disabled = idx === 0;
    left.addEventListener('click', (e) => { e.stopPropagation(); moveImage(category, idx, -1); });

    const right = document.createElement('button');
    right.type = 'button';
    right.className = 'thumb-move thumb-move-right';
    right.title = 'Move photo right';
    right.textContent = '→';
    right.disabled = idx === state[category].length - 1;
    right.addEventListener('click', (e) => { e.stopPropagation(); moveImage(category, idx, 1); });

    moves.append(left, right);
    bar.append(label, moves);
    card.appendChild(bar);

    if (category === 'other') {
      const select = document.createElement('select');
      RELATION_OPTIONS.forEach((opt) => {
        const o = document.createElement('option');
        o.value = opt.value;
        o.textContent = opt.label;
        select.appendChild(o);
      });
      select.value = item.relation;
      select.addEventListener('change', (e) => { item.relation = e.target.value; });
      card.appendChild(select);
    }
    grid.appendChild(card);
  });
}

// Draft photos pulled from the website (applicant photo, signature, house
// photo...). They are display-only: they never enter the NID/BRN upload
// lists, so the AI never tries to read an ID card from a house photo.
// Pulled draft photo (v4.9.37): tap a pulled thumbnail to see it
// big. This is a plain preview — no crop / edit, because the photo
// lives on the form, not in the panel's photo records.
function showPulledPhoto(item) {
  const modal = $('fcViewerModal');
  if (!modal || !item || !item.dataUrl) return;
  setPanelWide(true);
  const cropBtn = modal.querySelector('#fcCropImgBtn');
  // (v4.9.82) A photo captured in the panel can be re-cropped here —
  // a pulled photo cannot (it lives on the form, not in the panel).
  if (cropBtn) {
    cropBtn.style.display = item.captured ? '' : 'none';
    if (item.captured) cropBtn.onclick = () => openCropForImage(item);
  }
  const restoreBtn = modal.querySelector('#fcRestoreOrigBtn');
  if (restoreBtn) restoreBtn.style.display = 'none';
  viewerZoom = 1;
  $('fcViewerImg').src = item.dataUrl;
  $('fcViewerImg').style.transform = 'scale(1)';
  $('fcZoomResetBtn').textContent = '100%';
  $('fcViewerTitle').textContent = item.name || 'Draft photo';
  const metaBox = $('fcViewerMeta');
  metaBox.innerHTML = item.captured
    ? '<div style="color:#a1a1aa; text-align:center; padding:10px;">Captured in the panel — Auto-Fill will upload this to the form.</div>'
    : '<div style="color:#a1a1aa; text-align:center; padding:10px;">Pulled from the form — this is the photo the site has on file.</div>';
  modal.style.display = 'flex';
}

// (v4.9.83) Gate for the Form Photos, Household and cash-usage
// cards: they stay hidden while the form is still blank — no
// extraction has landed, no pull/import has brought a real record,
// and no photo exists anywhere. The first photo (normally the NID
// photo for extraction) opens the gate, as does any landed record: a
// blank form (blankFormData — empty names/NID/DOB, no members, no
// pulled detail) keeps them hidden. This reads the record's content,
// so hand-typed names or an imported family also open it — that is
// the escape hatch for a photo-less manual form, which would
// otherwise never reach the Household fields at all.
function recordHasFamilyContent(data) {
  if (!data) return false;
  const head = data.head || {};
  if (String(head.name_bn || '').trim() || String(head.name_en || '').trim()
      || String(head.nid || '').trim() || String(head.nid_or_brn || '').trim()
      || String(head.dob || '').trim()) return true;
  if (Array.isArray(data.family_members) && data.family_members.length > 0) return true;
  if (Array.isArray(data.pmt_answers) && data.pmt_answers.length > 0) return true;
  if (Array.isArray(data.program_fields) && data.program_fields.length > 0) return true;
  if (Array.isArray(data.cash_usages) && data.cash_usages.length > 0) return true;
  if (data.full_form_dump) return true;
  return false;
}
function formCardsGateOpen(data) {
  // (v4.9.85) A manual New Form shows all four cards from the start
  // (Photo, Members, Household, 2500) — the user types everything by
  // hand there, so the gate never hides them for it.
  if (state.manualNewForm) return true;
  const anyPhoto = (state.head || []).length + (state.other || []).length + (state.pulledImages || []).length > 0;
  if (anyPhoto) return true;
  return recordHasFamilyContent(data);
}
// Form Photos has a stricter gate than Household: it must appear only
// with member+household. Initial/blank/restore-with-only-form-photos
// and NID-photo-before-extraction stay hidden. Manual New Form, a real
// landed/pulled/imported record, or extraction-ended blank hand-entry
// (member+household both visible) opens it.
function formPhotosVisible(data) {
  if (!data || !peopleCardsVisible(data)) return false;
  if (state.manualNewForm || recordHasFamilyContent(data)) return true;
  return !!state.extractionAttempted
    && ((state.head || []).length + (state.other || []).length > 0);
}

// (v4.9.84) People visibility: after an NID photo lands but before
// any extraction result, the head/member cards are blank defaults with
// no data — the user does not want to see them. They stay hidden
// until an extraction attempt ends (success or failure), the record
// carries real content, or there are no NID photos at all (a manual
// New Form, where the user types names by hand). Form photos
// (pulledImages) do not trigger the hide — only NID photos do.
function peopleCardsVisible(data) {
  if ((state.head || []).length + (state.other || []).length === 0) return true;
  if (state.extractionAttempted) return true;
  const head = (data && data.head) || {};
  if (String(head.name_bn || '').trim() || String(head.name_en || '').trim()
      || String(head.nid || '').trim() || String(head.nid_or_brn || '').trim()
      || String(head.dob || '').trim()) return true;
  if (Array.isArray(data && data.family_members) && data.family_members.length > 0) return true;
  return false;
}

function renderPulledImages() {
  const card = $('pulledCard');
  const badge = $('pulledCount');
  if (!card) return;
  // (v4.9.199) Form Photos appears at the same time/condition as
  // the member and household cards: people visible AND household
  // gate open. It defaults expanded/open; the user can minimize it
  // manually with the control (or header tap).
  const list = (state.pulledImages || []).filter((im) => im && ['image', 'signature', 'house_image'].includes(im.slot));
  const data = state.lastExtracted;
  card.style.display = formPhotosVisible(data) ? '' : 'none';
  const collapsed = state.pulledCardExpanded === false;
  if (collapsed) card.classList.add('collapsed'); else card.classList.remove('collapsed');
  const chev = $('pulledChevron');
  if (chev) {
    chev.textContent = collapsed ? '▸' : '▾';
    if (chev.setAttribute) {
      chev.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      chev.setAttribute('title', collapsed ? 'Expand Form Photos' : 'Minimize Form Photos');
    }
  }
  if (badge) badge.textContent = `${list.length} photo(s)`;
  // (v4.9.93) The duplicate thumbnail grid below the rows is gone:
  // every photo showed twice in this card — once in its slot row and
  // once in the grid — both from the same list. The slot rows are now
  // the single display for the three photos (tap a row thumbnail to
  // view, as before).
  if (typeof renderFormPhotoSlots === 'function') renderFormPhotoSlots();
}

// (v4.9.198) Tap the Form Photos header / expand control to
// expand or minimize the card, with or without photos.
function togglePulledCard() {
  state.pulledCardExpanded = state.pulledCardExpanded === false;
  renderPulledImages();
}

// --- Form photos: capture the applicant photo, signature and house
// photo in the panel (v4.9.82) ---
// The form needs photos the AI never sees: the applicant's
// portrait, her signature, and the house. Before this they could only
// arrive via Pull Draft — there was no way to take or upload them in
// the panel. Each slot takes the in-panel camera or a file upload,
// goes through the crop editor, and lands in state.pulledImages, so
// Auto-Fill uploads it with the pulled photos (uploadPulledPhotos).
// Captures NEVER enter state.head/state.other, so the AI never tries
// to read an ID card from a house photo. Nominee photo/signature
// slots do NOT exist for Atik's users (removed v4.9.178): pulled
// nominee photo data, if a draft ever carries it, stays invisible
// in state.pulledImages and still rides Auto-Fill — no visible slot.
// Halnagad image save accepts at most 200 KB (204800) for every
// slot, house included. A capture is compressed to fit before it is
// stored, so the upload cannot be rejected for size.
const PHOTO_SLOTS = [
  { slot: 'image', name: 'Applicant photo', maxBytes: 204800 },
  { slot: 'signature', name: 'Signature', maxBytes: 204800 },
  { slot: 'house_image', name: 'House photo', maxBytes: 204800 }
];
function photoSlotDef(slot) {
  return PHOTO_SLOTS.find((s) => s.slot === slot) || null;
}
function photoSlotMaxBytes(slot) {
  const d = photoSlotDef(slot);
  return d ? d.maxBytes : 204800;
}
// Byte length of a base64 string — the site's own Tt() math.
function base64ByteLength(b64) {
  if (!b64 || typeof b64 !== 'string') return 0;
  const a = b64.indexOf(',') >= 0 ? b64.slice(b64.indexOf(',') + 1) : b64;
  const pad = (a.match(/=+$/) || [''])[0].length;
  return Math.max(0, Math.floor(3 * a.length / 4) - pad);
}
// Shrink a base64 JPEG until it fits maxBytes — the site's own Ft()
// approach: JPEG quality 0.85 down to 0.35 in 0.07 steps, then shrink
// dimensions by 0.85 (up to 4 rounds, quality steps again each round).
// A photo that already fits is returned untouched.
function compressBase64ToLimit(b64, maxBytes) {
  return new Promise((resolve) => {
    if (!b64 || base64ByteLength(b64) <= maxBytes) { resolve(b64); return; }
    const img = new Image();
    img.onload = () => {
      let w = img.width, h = img.height;
      const draw = (ww, hh, q) => {
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(ww));
        cv.height = Math.max(1, Math.round(hh));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        return cv.toDataURL('image/jpeg', q).split(',')[1] || b64;
      };
      let q = 0.85;
      let out = draw(w, h, q);
      const qualityPass = () => {
        while (base64ByteLength(out) > maxBytes && q > 0.35) {
          q = Math.round(100 * (q - 0.07)) / 100;
          out = draw(w, h, q);
        }
      };
      qualityPass();
      let rounds = 0;
      while (base64ByteLength(out) > maxBytes && rounds < 4) {
        w = Math.max(90, Math.round(0.85 * w));
        h = Math.max(100, Math.round(0.85 * h));
        q = 0.85;
        out = draw(w, h, q);
        qualityPass();
        rounds++;
      }
      resolve(out);
    };
    img.onerror = () => resolve(b64);
    img.src = `data:image/jpeg;base64,${b64}`;
  });
}
// Store a captured/uploaded form photo into state.pulledImages.
// Replaces any entry already in the slot — and marks it replace: true
// for any deliberate camera/upload store, so Auto-Fill uploads it over
// the photo already on the form instead of skipping the slot (the
// injector's empty-only guard). A pulled photo keeps replace unset:
// it IS the form's own photo, so skipping an occupied slot is correct
// for it. A capture never touches state.head/state.other.
function setPulledPhoto(slot, b64, source) {
  const def = photoSlotDef(slot);
  if (!def || !b64) return null;
  const list = state.pulledImages || (state.pulledImages = []);
  const existing = list.find((im) => im && im.slot === slot);
  const entry = {
    slot,
    name: def.name,
    dataUrl: 'data:image/jpeg;base64,' + b64,
    captured: true,
    source: source || 'camera',
    replace: source === 'camera' || source === 'upload' || !!existing
  };
  if (existing) list[list.indexOf(existing)] = entry;
  else list.push(entry);
  renderPulledImages();
  saveSessionState();
  return entry;
}
// Remove one form photo from the panel (the photo stays on the form
// itself — with no panel entry for the slot, Auto-Fill leaves the
// form's photo alone).
function removePulledPhoto(slot) {
  if (!slot) return;
  state.pulledImages = (state.pulledImages || []).filter((im) => im && im.slot !== slot);
  renderPulledImages();
  saveSessionState();
}

// The three capture rows in the Form Photos card: a thumbnail of the
// photo in the slot (or "No photo yet"), Camera + Upload buttons, and
// Remove when a photo is there. A row that replaces a pulled photo
// says so — Auto-Fill will upload the new photo over the old one.
function renderFormPhotoSlots() {
  const wrap = $('formPhotoSlots');
  if (!wrap) return;
  wrap.replaceChildren();
  PHOTO_SLOTS.forEach((def) => {
    const entry = (state.pulledImages || []).find((im) => im && im.slot === def.slot);
    const row = document.createElement('div');
    row.className = 'form-photo-row';
    row.style.cssText = 'display:flex; align-items:center; gap:10px; padding:8px 4px; border-bottom:1px solid var(--border);';
    const thumb = document.createElement('div');
    thumb.style.cssText = 'flex:0 0 auto; width:64px; height:64px; border-radius:8px; overflow:hidden; background:var(--surface-muted); border:1px solid var(--border); display:flex; align-items:center; justify-content:center;';
    if (entry) {
      const img = document.createElement('img');
      img.src = entry.dataUrl;
      img.alt = def.name;
      img.style.cssText = 'display:block; width:100%; height:100%; object-fit:cover; cursor:pointer;';
      img.addEventListener('click', () => showPulledPhoto(entry));
      thumb.appendChild(img);
    } else {
      const ph = document.createElement('span');
      ph.style.cssText = 'font-size:11px; color:var(--text-sub); text-align:center; padding:4px;';
      ph.textContent = 'No photo yet';
      thumb.appendChild(ph);
    }
    row.appendChild(thumb);
    const mid = document.createElement('div');
    mid.style.cssText = 'flex:1 1 auto; min-width:0;';
    const name = document.createElement('div');
    name.style.cssText = 'font-size:13px; font-weight:700;';
    name.textContent = def.name;
    mid.appendChild(name);
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:11px; color:var(--text-sub);';
    hint.textContent = entry && entry.replace
      ? 'Replaces the pulled photo on Auto-Fill'
      : `Max ${Math.round(def.maxBytes / 1024)} KB — Auto-Fill uploads it to the form`;
    mid.appendChild(hint);
    row.appendChild(mid);
    const camBtn = document.createElement('button');
    camBtn.type = 'button';
    camBtn.className = 'btn btn-xs form-photo-camera';
    camBtn.style.cssText = 'background:#059669; color:#fff; border-color:#059669;';
    camBtn.textContent = '📷 Camera';
    camBtn.addEventListener('click', () => openPhotoSlotCamera(def.slot));
    bindPanelCameraIntent(camBtn);
    row.appendChild(camBtn);
    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'btn btn-xs form-photo-upload';
    upBtn.textContent = '📁 Upload';
    upBtn.addEventListener('click', () => openPhotoSlotUpload(def.slot));
    row.appendChild(upBtn);
    if (entry) {
      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn btn-xs form-photo-remove';
      rmBtn.textContent = '✕';
      rmBtn.title = 'Remove this photo from the panel';
      rmBtn.addEventListener('click', () => removePulledPhoto(def.slot));
      row.appendChild(rmBtn);
    }
    wrap.appendChild(row);
  });
}

// The slot the in-panel camera is shooting for (null = an NID/BRN
// list, 'head'/'other'), and the slot a file upload is for.
let panelCameraPhotoSlot = null;
let photoSlotUploadTarget = null;
// The crop editor destination for a fresh form-photo capture, with
// its source ('camera' | 'upload') for the Retake label.
let activePhotoSlot = null;
let activePhotoSource = null;

// Open the in-panel camera for one form-photo slot. Falls back to
// the slot's file picker when the camera is blocked or missing.
async function openPhotoSlotCamera(slot) {
  if (!photoSlotDef(slot)) return;
  panelCameraPhotoSlot = slot;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    panelCameraPhotoSlot = null;
    openPhotoSlotUpload(slot);
    return;
  }
  try {
    panelCameraDeviceId = null;
    await startPanelCamera();
  } catch (_) {
    panelCameraPhotoSlot = null;
    stopPanelCamera();
    setStatus('Camera is blocked here — opening the phone camera instead.', 'err');
    openPhotoSlotUpload(slot);
  }
}

// Open the file picker for one form-photo slot.
function openPhotoSlotUpload(slot) {
  if (!photoSlotDef(slot)) return;
  photoSlotUploadTarget = slot;
  const input = $('photoSlotUpload');
  if (!input) return;
  input.value = '';
  input.click();
}

// Open the crop editor on a fresh form-photo capture (camera shot or
// uploaded file). Never auto-scans: a portrait/signature/house photo
// is not a document. Apply Crop stores it via setPulledPhoto.
function openCropForPhotoSlot(slot, b64, name, source) {
  if (!photoSlotDef(slot) || !b64) return;
  activePhotoSlot = slot;
  activePhotoSource = source || 'camera';
  activeCategory = null;
  activeCropItem = null;
  activeCropName = name || (photoSlotDef(slot).name + '.jpg');
  const titleEl = $('cropModalTitle');
  if (titleEl) titleEl.textContent = 'Crop, Rotate & Zoom Photo';
  updateSlotCropControls();
  rawImage = new Image();
  rawImage.onload = () => {
    // (v4.9.86) A slot crop uses the slot's own frame — never the
    // orientation pick, so the photo fills the frame edge to edge.
    pickSlotCropRatio(slot);
    const canvas = $('cropCanvas');
    applyCropCanvasSize();
    zoomLevel = 1;
    rotationAngle = 0;
    panX = 0;
    panY = 0;
    $('zoomRange').value = 1;
    drawCropCanvas();
    cropOriginalImage = rawImage;
    cropAutoScanned = false;
    updateUndoScanBtn();
    setRetakeLabel(source === 'camera');
  };
  rawImage.onerror = () => {
    $('cropModal').classList.remove('open');
    activePhotoSlot = null;
    activePhotoSource = null;
    setStatus('Could not load this photo for cropping.', 'err');
  };
  $('cropModal').classList.add('open');
  rawImage.src = 'data:image/jpeg;base64,' + b64;
}

// (v38) Reset the Draft Photos (from website): the pulled photos
// persist in the session, so a stale set from another draft/family
// stays until a new pull replaces it — and an import merges more in.
// Reset clears just this section (the record and the upload lists
// are untouched) and saves the empty state, so a reload does not
// bring the stale photos back. A re-pull re-fills it.
function resetPulledImages() {
  state.pulledImages = [];
  state.pulledCardExpanded = true;
  renderPulledImages();
  saveSessionState();
}

// (v40) The RED Reset: clears EVERYTHING — the upload lists, the
// record, AND the pulled draft photos. Before v40 it left
// state.pulledImages alone, so the Draft Photos (from website)
// stayed on screen after a Reset and the user had to use the small
// section Reset (or New Form) to get rid of them. The session is
// wiped too (sessionData: null), so a reload does not bring any of
// it back. Saved Area settings are untouched. Top-level (not inside
// initApp) so the reset test can extract it.
// (v4.9.177) Identity verdicts/portal names belong to one family:
// Clear All / New Form drop them so the next family never inherits
// a verdict (and citizen names are not kept longer than needed).
function clearIdentityVerdicts() {
  const maps = [
    typeof nidCheckVerdicts !== 'undefined' ? nidCheckVerdicts : null,
    typeof brnCheckVerdicts !== 'undefined' ? brnCheckVerdicts : null,
    typeof mobileCheckVerdicts !== 'undefined' ? mobileCheckVerdicts : null,
    typeof benefitVerdicts !== 'undefined' ? benefitVerdicts : null,
    typeof nidNameNotes !== 'undefined' ? nidNameNotes : null,
    typeof nidPortalData !== 'undefined' ? nidPortalData : null,
    typeof nidNamePicked !== 'undefined' ? nidNamePicked : null,
    typeof nidNameAi !== 'undefined' ? nidNameAi : null,
    typeof brnNameNotes !== 'undefined' ? brnNameNotes : null,
    typeof brnPortalData !== 'undefined' ? brnPortalData : null,
    typeof brnNamePicked !== 'undefined' ? brnNamePicked : null,
    typeof brnNameAi !== 'undefined' ? brnNameAi : null,
  ];
  for (const m of maps) { try { if (m && m.clear) m.clear(); } catch (_) {} }
  try { if (typeof halnagadAutoStartToken !== 'undefined') halnagadAutoStartToken = null; } catch (_) {}
  try { if (typeof postToParent === 'function') postToParent({ action: 'FC_HALNAGAD_GATE', clear: true }); } catch (_) {}
  try { if (typeof nidCheckInFlight !== 'undefined') nidCheckInFlight.clear(); } catch (_) {}
  try { if (typeof brnCheckInFlight !== 'undefined') brnCheckInFlight.clear(); } catch (_) {}
}
function clearCurrentFamilyCheckResult() {
  try {
    if (typeof window !== 'undefined' && window.__fcClearHelperCheckResult) {
      window.__fcClearHelperCheckResult();
      return;
    }
  } catch (_) {}
  try {
    const box = document.getElementById('helperCheckResult');
    if (box) { box.textContent = ''; box.hidden = true; }
  } catch (_) {}
}
function clearAll() {
  if (typeof clearCurrentFamilyCheckResult === 'function') clearCurrentFamilyCheckResult();
  clearIdentityVerdicts();
  state.head = [];
  state.other = [];
  state.pulledImages = [];
  state.extractionAttempted = false;
  state.manualNewForm = false;
  state.pulledCardExpanded = true;
  state.lastExtracted = null;
  cancelSaveSessionState();
  postToParent({ action: 'FC_SAVE_SESSION', sessionData: null });
  renderPreviews('head');
  renderPreviews('other');
  renderPulledImages();
  $('resultsWrap').classList.remove('visible');
  $('autofillBtn').disabled = true; { const rb=$('requestBtn'); if(rb) rb.disabled=true; }
  setStatus('All cleared — uploads, record and draft photos (Saved Area settings kept for next family).', 'idle');
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Cannot read ${file.name}`));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error(`Invalid image ${file.name}`));
      img.onload = () => {
        const maxDim = 1500;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82).split(',')[1]);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleUpload(e, category, droppedFiles = null) {
  const files = Array.from(droppedFiles || (e ? e.target.files : []));
  if (!files.length) return;
  // A retake is only valid for its own category; a pending retake for a
  // different list means the user moved on — drop it.
  const replacing = retakeItem && itemCategory(retakeItem) === category ? retakeItem : null;
  if (retakeItem && !replacing) retakeItem = null;

  if (files.length === 1 && files[0].type.startsWith('image/')) {
    const file = files[0];
    const reader = new FileReader();
    reader.onload = (evt) => {
      rawImage = new Image();
      rawImage.onload = () => {
        autoPickCropRatio();
        const canvas = $('cropCanvas');
        applyCropCanvasSize();
        zoomLevel = 1;
        rotationAngle = 0;
        panX = 0;
        panY = 0;
        $('zoomRange').value = 1;
        drawCropCanvas();
        cropOriginalImage = rawImage;
        cropAutoScanned = false;
        updateUndoScanBtn();
        setRetakeLabel(false); // a fresh upload is always a Re-upload
        autoScanCrop(false);
      };
      rawImage.onerror = () => {
        $('cropModal').classList.remove('open');
        setStatus('Could not load this photo for cropping.', 'err');
      };
      activeCategory = category;
      activeCropItem = null;
      activeCropName = file.name;
      // Show the crop screen immediately; the photo draws as soon as it decodes.
      $('cropModal').classList.add('open');
      rawImage.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  } else {
    const beforeCount = state[category].length;
    let replacedDone = false;
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      try {
        const b64 = await fileToBase64(file);
        if (replacing && !replacedDone) {
          // Retake via several picked files: the first one replaces the
          // old photo; the rest are added as usual.
          replacing.base64 = b64;
          replacing.name = file.name;
          replacing.originalBase64 = null; // the old original belongs to the old shot
          replacing.source = 'upload';
          replacedDone = true;
        } else {
          addImage(category, b64, file.name, 'upload');
        }
      } catch (err) {
        setStatus(err.message, 'err');
      }
    }
    const added = state[category].slice(beforeCount);
    if (replacing) {
      retakeItem = null; // consumed either way — a later upload must not replace by surprise
      if (replacedDone) { renderPreviews(category); saveSessionState(); added.unshift(replacing); }
    }
    setStatus(`${files.length} images added.`, 'ok');
    // Many photos at once: crop them one by one, auto-opening each in turn.
    if (added.length >= 2) queueCrops(added);
    else if (replacing) openCropForImage(replacing);
  }
  if (e && e.target) e.target.value = '';
}

// In-panel camera: capture directly in the panel — the phone's camera app
// never opens. The panel iframe already allows the camera (bookmarklet sets
// allow="camera"), so the browser asks once and then it just works. If the
// camera is denied, blocked, or missing, it falls back to the old file
// input, which opens the phone's camera app as before.
let panelCameraStream = null;
let panelCameraFacing = 'environment';
let panelCameraDeviceId = null;
let panelCameraCategory = 'head';
let panelCameraQuad = null; // {points, at} — last live-detected quad, raw video px
let panelCameraDetectTimer = null;
let panelCameraKnownDeviceIds = {}; // facing -> deviceId, repeat opens skip facing search
let panelCameraKnownDevicesLoaded = false;
let panelCameraScanCanvas = null;
let panelCameraScanGray = null;
let panelCameraStartPromise = null;
let panelCameraSwitching = false;
let panelCameraZoomChipsHeight = 0;
// Camera zoom (the camera's own zoom control). {min, max, step, value}
// come from the video track's capabilities; supported is false when the
// camera reports no zoom range at all.
let panelCameraZoom = { min: 1, max: 1, step: 0.1, value: 1, supported: false };
// (v4.9.239) Timing marks only — no UI, no citizen data. Read in
// DevTools console: performance.getEntriesByType('mark')
//   .filter(m => m.name.indexOf('fc-camera-') === 0)
function cameraMark(name) {
  try {
    if (typeof performance !== 'undefined' && performance.mark) {
      performance.mark('fc-camera-' + name);
    }
  } catch (_) {}
}
// (v4.9.239) Known camera deviceIds persist across panel reloads,
// so a repeat open goes straight to the exact device instead of a
// facing search. DeviceIds are opaque per-origin strings; no
// stream is ever parked between opens (no LED-on background hold).
function loadPanelCameraKnownDevices() {
  if (panelCameraKnownDevicesLoaded) return panelCameraKnownDeviceIds;
  panelCameraKnownDevicesLoaded = true;
  try {
    const raw = localStorage.getItem('fc_pro_camera_devices');
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const k of ['environment', 'user', 'alternate']) {
        if (typeof parsed[k] === 'string' && parsed[k]) panelCameraKnownDeviceIds[k] = parsed[k];
      }
      if (Array.isArray(parsed.all)) {
        panelCameraKnownDeviceIds.all = parsed.all.filter(v => typeof v === 'string' && v);
      }
    }
  } catch (_) {}
  return panelCameraKnownDeviceIds;
}
function savePanelCameraKnownDevices() {
  try {
    localStorage.setItem('fc_pro_camera_devices', JSON.stringify(panelCameraKnownDeviceIds));
  } catch (_) {}
}
function rememberPanelCameraDevice(facing, deviceId) {
  if (!deviceId) return;
  loadPanelCameraKnownDevices();
  if (panelCameraKnownDeviceIds[facing] !== deviceId) {
    panelCameraKnownDeviceIds[facing] = deviceId;
    savePanelCameraKnownDevices();
  }
}
function forgetPanelCameraDevice(facing) {
  loadPanelCameraKnownDevices();
  if (panelCameraKnownDeviceIds[facing]) {
    delete panelCameraKnownDeviceIds[facing];
    savePanelCameraKnownDevices();
  }
}
// Ask the bookmarklet (parent page) to widen the panel while the camera
// is open, so the popup is bigger on a tablet/desktop. Phones already
// show the panel full-width, so the wide class does nothing there.
function setPanelWide(wide) {
  try { postToParent({ action: 'FC_PRO_PANEL_WIDE', wide: !!wide }); } catch (_) {}
}
// (v4.9.239) Freeze the covered panel content during the widen:
// content-visibility:hidden skips layout/paint of the whole record
// list while the iframe resizes, instead of reflowing every card.
// Scroll position and intrinsic size are preserved; unfreeze on
// close restores the exact design/scroll.
let panelContentFrozen = false;
function setPanelContentFrozen(frozen) {
  if (typeof document === 'undefined' || !document.querySelectorAll) return;
  if (!!frozen === panelContentFrozen) return;
  panelContentFrozen = !!frozen;
  try {
    const els = document.querySelectorAll('.navbar, .container, .bottom-dock');
    els.forEach((el) => {
      if (!el || !el.style) return;
      if (frozen) {
        el._fcFrozen = {
          contentVisibility: el.style.contentVisibility || '',
          containIntrinsicSize: el.style.containIntrinsicSize || '',
          scrollTop: el.scrollTop || 0,
        };
        const h = el.classList && el.classList.contains('container')
          ? (el.scrollHeight || el.offsetHeight || 0) : (el.offsetHeight || 0);
        if (h) el.style.containIntrinsicSize = 'auto ' + h + 'px';
        el.style.contentVisibility = 'hidden';
      } else {
        const prev = el._fcFrozen || {};
        el.style.contentVisibility = prev.contentVisibility || '';
        el.style.containIntrinsicSize = prev.containIntrinsicSize || '';
        delete el._fcFrozen;
        if (prev.scrollTop) el.scrollTop = prev.scrollTop;
      }
    });
  } catch (_) {}
  if (!frozen && typeof scheduleHelperSwitchDroplet === 'function') {
    scheduleHelperSwitchDroplet();
  }
}
// (v4.9.239) Reserve zoom geometry during opening so the stage
// never shifts when the zoom row/chips appear after first frame.
function reservePanelCameraZoomGeometry() {
  const row = $('cameraZoomRow');
  if (row) { row.style.display = 'flex'; row.style.visibility = 'hidden'; }
  const chips = $('cameraZoomChips');
  if (chips) {
    chips.style.display = 'flex';
    chips.style.visibility = 'hidden';
    if (panelCameraZoomChipsHeight) chips.style.minHeight = panelCameraZoomChipsHeight + 'px';
  }
}
function releasePanelCameraZoomGeometry() {
  const row = $('cameraZoomRow');
  if (row) row.style.visibility = '';
  const chips = $('cameraZoomChips');
  if (chips) {
    chips.style.visibility = '';
    if (chips.offsetHeight) panelCameraZoomChipsHeight = chips.offsetHeight;
  }
}
// (v4.9.239) Privacy-safe intent prewarm: pointerdown/focus on a
// camera button prepares the scan canvas/buffer and loads known
// deviceIds. It never starts acquisition — no stream, no LED —
// until the actual tap opens the camera.
function prewarmPanelCameraIntent() {
  cameraMark('intent');
  loadPanelCameraKnownDevices();
  try {
    if (!panelCameraScanCanvas && typeof document !== 'undefined' && document.createElement) {
      panelCameraScanCanvas = document.createElement('canvas');
      panelCameraScanCanvas.width = 320;
      panelCameraScanCanvas.height = 240;
    }
    if (!panelCameraScanGray) panelCameraScanGray = new Float32Array(320 * 240);
  } catch (_) {}
}
function bindPanelCameraIntent(el) {
  if (!el || !el.addEventListener || el._fcCameraIntentBound) return;
  el._fcCameraIntentBound = true;
  el.addEventListener('pointerdown', prewarmPanelCameraIntent, { passive: true });
  el.addEventListener('focus', prewarmPanelCameraIntent);
}
// (v4.9.223) Opening state: the modal and the wide panel appear at
// tap time, before getUserMedia resolves, instead of after the first
// frame. The sequence token makes Cancel during that wait final — a
// late stream is stopped and never reopens the modal. (v4.9.239)
// Opening now lasts until the first frame's deferred setup, so
// Capture/Switch stay disabled until a frame actually exists.
let panelCameraOpening = false;
let panelCameraStartSeq = 0;
function setPanelCameraOpening(opening) {
  panelCameraOpening = !!opening;
  const capture = $('capturePhotoBtn');
  if (capture) capture.disabled = panelCameraOpening;
  const switchBtn = $('switchCameraBtn');
  if (switchBtn) switchBtn.disabled = panelCameraOpening;
}
function showPanelCameraOpening() {
  cameraMark('open-start');
  beginPanelCameraWorkDefer();
  setPanelContentFrozen(true); // freeze before the widen reflow
  setPanelWide(true); // widen at tap time, before the first frame
  const modal = $('cameraModal');
  if (modal) modal.classList.add('open');
  reservePanelCameraZoomGeometry();
  setCameraHint('Opening camera…', '');
  updateFrameButton();
  setPanelCameraOpening(true);
}
// Photo frame for Capture when there is no green-lock warp: landscape
// 4:3 (the viewfinder) or portrait 3:4 (tall documents). Remembered
// across sessions, like the perspective toggle.
let cameraFramePortrait = false;
try { cameraFramePortrait = localStorage.getItem('fc_pro_frame_portrait') === '1'; } catch (_) {}

function stopPanelCameraTracks() {
  if (panelCameraDetectTimer) { clearInterval(panelCameraDetectTimer); panelCameraDetectTimer = null; }
  if (panelCameraStream) {
    panelCameraStream.getTracks().forEach((t) => t.stop());
    panelCameraStream = null;
  }
  const video = $('cameraVideo');
  if (video) video.srcObject = null;
  panelCameraQuad = null;
  panelCameraZoom = { min: 1, max: 1, step: 0.1, value: 1, supported: false };
  // (v4.9.239) Keep zoom geometry reserved (hidden) instead of
  // collapsing it — the next open reuses the exact stage size.
  reservePanelCameraZoomGeometry();
  drawCameraOverlay(null);
  setCameraHint('Point the camera at the card…', '');
}

function stopPanelCamera() {
  panelCameraStartSeq++; // a pending open must not resurrect the camera
  setPanelCameraOpening(false);
  burstRunId++; // cancel a burst in progress (e.g. Cancel mid-burst)
  hideBurstPicker();
  stopPanelCameraTracks();
  // (v4.9.85) Clear the slot target on every camera close: Cancel
  // used to leave it set, so the next NID camera would draw a slot
  // frame and route its shot to the crop editor as a form photo.
  panelCameraPhotoSlot = null;
  updateFrameButton();
  setPanelWide(false); // back to the normal panel width
  const modal = $('cameraModal');
  if (modal) modal.classList.remove('open');
  // (v4.9.239) Unfreeze the covered panel and flush any session /
  // JSON work deferred during opening — after the close, so the
  // serialization never steals the opening frames.
  setPanelContentFrozen(false);
  endPanelCameraWorkDefer();
}

// Camera dismissed (Cancel / X): the retake is abandoned and the old
// photo stays exactly as it was.
function cancelPanelCamera() {
  retakeItem = null;
  stopPanelCamera();
}

function drawCameraOverlay(quad, color) {
  const overlay = $('cameraOverlay');
  const video = $('cameraVideo');
  if (!overlay || !video) return;
  const stage = overlay.parentElement;
  const sw = stage ? stage.clientWidth : 0;
  const sh = stage ? stage.clientHeight : 0;
  if (!sw || !sh) return;
  if (overlay.width !== sw) overlay.width = sw;
  if (overlay.height !== sh) overlay.height = sh;
  const ctx = overlay.getContext('2d');
  ctx.clearRect(0, 0, sw, sh);
  if (!quad || !video.videoWidth) return;
  const m = scanCoverMap(sw, sh, video.videoWidth, video.videoHeight);
  const c = color || '#22c55e';
  ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.beginPath();
  quad.forEach((p, i) => {
    const x = p.x * m.scale + m.offsetX, y = p.y * m.scale + m.offsetY;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.closePath(); ctx.stroke();
  ctx.fillStyle = c;
  quad.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x * m.scale + m.offsetX, p.y * m.scale + m.offsetY, 5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawCameraGuide() {
  // Corner brackets that are always visible, so there is something to aim
  // the card at even before the detector locks on.
  const overlay = $('cameraOverlay');
  const video = $('cameraVideo');
  if (!overlay || !video || !video.videoWidth) return;
  const stage = overlay.parentElement;
  const sw = stage ? stage.clientWidth : 0;
  const sh = stage ? stage.clientHeight : 0;
  if (!sw || !sh) return;
  if (overlay.width !== sw) overlay.width = sw;
  if (overlay.height !== sh) overlay.height = sh;
  const ctx = overlay.getContext('2d');
  ctx.clearRect(0, 0, sw, sh);
  const m = 0.14;
  const x0 = sw * m, x1 = sw * (1 - m), y0 = sh * m, y1 = sh * (1 - m);
  const L = Math.min(sw, sh) * 0.09;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0 + L); ctx.lineTo(x0, y0); ctx.lineTo(x0 + L, y0);
  ctx.moveTo(x1 - L, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + L);
  ctx.moveTo(x1, y1 - L); ctx.lineTo(x1, y1); ctx.lineTo(x1 - L, y1);
  ctx.moveTo(x0 + L, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - L);
  ctx.stroke();
}

// The white frame in the viewfinder, in stage (display) px. Landscape
// 4:3 fills the stage; portrait 3:4 is a centred upright rectangle.
// (v4.9.92) For the NID/BRN camera Capture still crops to exactly
// this rect. For a form-photo slot camera the frame is an aiming
// guide only — Capture saves the full video frame (see
// grabCameraFrame) and the user positions the photo in the slot
// frame in the crop editor afterwards.
// (v4.9.85) A form-photo slot camera frames to the website's per-slot
// guide shape instead — applicant photo portrait, signature a wide
// strip, house photo 3:2, like the site's own camera.
function cameraFrameRect() {
  const video = $('cameraVideo');
  const sw = video ? video.clientWidth : 0;
  const sh = video ? video.clientHeight : 0;
  if (!sw || !sh) return null;
  if (panelCameraPhotoSlot) {
    const fr = slotFrameRect(sw, sh, panelCameraPhotoSlot);
    if (fr) return fr;
  }
  return fitFrameRect(sw, sh, cameraFramePortrait);
}

function frameHintText() {
  // (v4.9.85) A form-photo slot camera frames to the website's
  // per-slot guide shape — (v4.9.92) the frame is a guide only: the
  // whole photo is saved, and the user positions it in the slot
  // frame in the crop editor afterwards.
  if (panelCameraPhotoSlot) {
    const def = photoSlotDef(panelCameraPhotoSlot);
    return (def ? def.name : 'Photo') + ' — the dashed frame shows the photo shape; the whole photo is saved, crop it in the editor.';
  }
  return cameraFramePortrait ? 'Portrait frame — the white frame is the photo.' : 'Perspective is off — the white frame is the photo.';
}

function updateFrameButton() {
  const btn = $('frameRotateBtn');
  if (!btn) return;
  // (v4.9.85) A form-photo slot camera has a fixed per-slot frame —
  // the 4:3/3:4 toggle would do nothing, so it hides while a slot
  // camera is open.
  btn.style.display = panelCameraPhotoSlot ? 'none' : '';
  const label = btn.querySelector('.frame-state');
  if (label) label.textContent = cameraFramePortrait ? '3:4' : '4:3';
  btn.title = cameraFramePortrait ? 'Photo frame: portrait 3:4 — tap for landscape 4:3' : 'Photo frame: landscape 4:3 — tap for portrait 3:4';
}

function toggleFrameOrientation() {
  cameraFramePortrait = !cameraFramePortrait;
  try { localStorage.setItem('fc_pro_frame_portrait', cameraFramePortrait ? '1' : '0'); } catch (_) {}
  updateFrameButton();
  if (!perspectiveEnabled) {
    drawCameraFrame();
    setCameraHint(frameHintText(), '');
  }
}

function drawCameraFrame() {
  // Perspective off: mark the frame that Capture will save, so the user
  // can see exactly what the photo will include.
  const overlay = $('cameraOverlay');
  if (!overlay) return;
  const stage = overlay.parentElement;
  const sw = stage ? stage.clientWidth : 0;
  const sh = stage ? stage.clientHeight : 0;
  if (!sw || !sh) return;
  if (overlay.width !== sw) overlay.width = sw;
  if (overlay.height !== sh) overlay.height = sh;
  const ctx = overlay.getContext('2d');
  ctx.clearRect(0, 0, sw, sh);
  const fr = cameraFrameRect();
  if (!fr) return;
  // (v4.9.85) A form-photo slot camera draws the website's guide
  // frame instead of the generic one: a dashed white border with the
  // area outside dimmed, and no centre cross — the site's frame is
  // clean. (v4.9.92) The frame is a guide only; Capture saves the
  // full video frame, not this rect (see grabCameraFrame).
  if (panelCameraPhotoSlot) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, 0, sw, sh);
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(fr.x, fr.y, fr.w, fr.h, 16); else ctx.rect(fr.x, fr.y, fr.w, fr.h);
    ctx.fill();
    ctx.restore();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(fr.x, fr.y, fr.w, fr.h, 16); else ctx.rect(fr.x, fr.y, fr.w, fr.h);
    ctx.stroke();
    ctx.setLineDash([]);
    return;
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(fr.x, fr.y, fr.w, fr.h, 8);
    ctx.stroke();
  } else {
    ctx.strokeRect(fr.x, fr.y, fr.w, fr.h);
  }
  // Grid: one vertical + one horizontal line through the frame centre,
  // so several documents can be framed — one per cell. Two is the
  // common case (head's card in one half, husband's in the other).
  // Viewfinder aid only: the photo stays one photo, nothing is split.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(fr.x + fr.w / 2, fr.y);
  ctx.lineTo(fr.x + fr.w / 2, fr.y + fr.h);
  ctx.moveTo(fr.x, fr.y + fr.h / 2);
  ctx.lineTo(fr.x + fr.w, fr.y + fr.h / 2);
  ctx.stroke();
}
function setCameraHint(text, kind) {
  const hint = $('cameraHint');
  if (!hint) return;
  hint.textContent = text;
  hint.classList.remove('found', 'warn');
  if (kind) hint.classList.add(kind);
}

function runCameraEdgeDetect() {
  // (v4.9.85) A form-photo slot camera never runs document detection
  // — a face, signature or house is not a document, and the website
  // has no equivalent. Just draw the slot guide frame.
  if (panelCameraPhotoSlot) { drawCameraFrame(); setCameraHint(frameHintText(), ''); return; }
  if (!perspectiveEnabled) { drawCameraFrame(); return; } // perspective off: show the 4:3 frame Capture will save
  const video = $('cameraVideo');
  const modal = $('cameraModal');
  if (!video || !video.videoWidth || !modal || !modal.classList.contains('open')) return;
  try {
    const maxW = 320;
    const scale = Math.min(1, maxW / video.videoWidth);
    const w = Math.max(2, Math.round(video.videoWidth * scale));
    const h = Math.max(2, Math.round(video.videoHeight * scale));
    if (!panelCameraScanCanvas) panelCameraScanCanvas = document.createElement('canvas');
    const cv = panelCameraScanCanvas;
    if (cv.width !== w) cv.width = w;
    if (cv.height !== h) cv.height = h;
    const ctx = cv.getContext('2d');
    ctx.drawImage(video, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    if (!panelCameraScanGray || panelCameraScanGray.length !== w * h) panelCameraScanGray = new Float32Array(w * h);
    const gray = panelCameraScanGray;
    for (let i = 0; i < w * h; i++) {
      gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
    }
    const res = detectLiveQuad(gray, w, h);
    if (res && res.support >= 0.55) {
      // Green lock — good enough to straighten the shot on Capture.
      const back = 1 / scale;
      panelCameraQuad = { points: res.quad.map((p) => ({ x: p.x * back, y: p.y * back })), at: Date.now() };
      drawCameraOverlay(panelCameraQuad.points, '#22c55e');
      setCameraHint('Document found — tap Capture', 'found');
    } else if (res) {
      // Yellow — a document is probably there; hold steady for a lock.
      panelCameraQuad = null;
      const back = 1 / scale;
      drawCameraOverlay(res.quad.map((p) => ({ x: p.x * back, y: p.y * back })), '#eab308');
      setCameraHint('Hold steady — almost there', 'warn');
    } else {
      panelCameraQuad = null;
      drawCameraGuide();
      setCameraHint('Point the camera at the card…', '');
    }
  } catch (_) { /* detection never breaks the camera */ }
}

// Camera zoom: uses the camera's own zoom control (MediaStreamTrack
// zoom capability). The preview zooms live, so the frame/edge overlay
// and the capture need no changes — the zoomed picture is what the
// video element already shows, and Capture saves exactly that.
function cameraVideoTrack() {
  return (panelCameraStream && panelCameraStream.getVideoTracks
    && panelCameraStream.getVideoTracks()[0]) || null;
}
function updateCameraZoomUI() {
  const row = $('cameraZoomRow');
  const range = $('cameraZoomRange');
  const label = $('zoomLabel');
  const outBtn = $('zoomOutBtn');
  const inBtn = $('zoomInBtn');
  if (!row || !range || !label) return;
  const z = panelCameraZoom;
  row.style.display = 'flex';
  if (!z.supported) {
    // No zoom on this camera — say so instead of showing a dead slider.
    if (outBtn) outBtn.style.display = 'none';
    range.style.display = 'none';
    if (inBtn) inBtn.style.display = 'none';
    label.style.minWidth = '0';
    label.textContent = 'This camera has no zoom';
  } else {
    if (outBtn) outBtn.style.display = '';
    range.style.display = '';
    if (inBtn) inBtn.style.display = '';
    label.style.minWidth = '42px';
    range.min = z.min; range.max = z.max; range.step = z.step; range.value = z.value;
    label.textContent = `${Number(z.value).toFixed(1)}×`;
  }
  updateCameraZoomChips();
}
// Zoom preset chips (1×, 2×, 3× …): one tap jumps straight to that level,
// the slider and the label follow. Only the whole-number levels the camera
// really offers are shown, so there is never a dead chip.
function updateCameraZoomChips() {
  const wrap = $('cameraZoomChips');
  if (!wrap) return;
  const z = panelCameraZoom;
  wrap.innerHTML = '';
  if (!z.supported) { wrap.style.display = 'none'; return; }
  const first = Math.max(1, Math.ceil(z.min));
  const levels = [];
  for (let lv = first; lv <= Math.floor(z.max) && levels.length < 4; lv++) levels.push(lv);
  if (!levels.length) levels.push(first);
  wrap.style.display = 'flex';
  levels.forEach((lv) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn camera-zoom-chip';
    b.textContent = `${lv}×`;
    b.dataset.level = String(lv);
    b.addEventListener('click', () => applyCameraZoom(lv));
    wrap.appendChild(b);
  });
  updateCameraZoomChipActive();
}
function updateCameraZoomChipActive() {
  const wrap = $('cameraZoomChips');
  if (!wrap) return;
  const z = panelCameraZoom;
  wrap.querySelectorAll('.camera-zoom-chip').forEach((b) => {
    const lv = parseFloat(b.dataset.level);
    b.classList.toggle('active', z.supported && Math.abs(z.value - lv) < 0.001);
  });
}
async function applyCameraZoom(value) {
  const track = cameraVideoTrack();
  const z = panelCameraZoom;
  if (!track || !track.applyConstraints || !z.supported) return false;
  const v = Math.min(z.max, Math.max(z.min, value));
  try {
    await track.applyConstraints({ advanced: [{ zoom: v }] });
    const settings = track.getSettings ? track.getSettings() : null;
    z.value = (settings && typeof settings.zoom === 'number') ? settings.zoom : v;
    const range = $('cameraZoomRange');
    if (range) range.value = z.value;
    const label = $('zoomLabel');
    if (label) label.textContent = `${Number(z.value).toFixed(1)}×`;
    updateCameraZoomChipActive();
    return true;
  } catch (_) {
    // The camera refused it — put the slider back where the zoom is.
    const range = $('cameraZoomRange');
    if (range) range.value = z.value;
    return false;
  }
}
function setupCameraZoom() {
  const track = cameraVideoTrack();
  panelCameraZoom = { min: 1, max: 1, step: 0.1, value: 1, supported: false };
  try {
    const caps = track && track.getCapabilities ? track.getCapabilities() : null;
    if (caps && caps.zoom) {
      const min = caps.zoom.min || 1;
      const max = caps.zoom.max || 1;
      panelCameraZoom = {
        min,
        max,
        step: caps.zoom.step || 0.1,
        value: Math.max(1, min),
        supported: max > min,
      };
    }
  } catch (_) {}
  updateCameraZoomUI();
}

// (v4.9.236) Periodic work only for live document detection. Slot and
// perspective-off frames are static: drawn once, redrawn on resize.
function syncPanelCameraDetectTimer() {
  if (panelCameraDetectTimer) { clearInterval(panelCameraDetectTimer); panelCameraDetectTimer = null; }
  if (panelCameraStream && !panelCameraPhotoSlot && perspectiveEnabled) {
    panelCameraDetectTimer = setInterval(runCameraEdgeDetect, 400);
  }
}

// (v4.9.239) Deferred first-frame setup: zoom capability/UI,
// frame/guide final draw and the detect timer wait for the first
// presented frame (requestVideoFrameCallback, else
// loadeddata/canplay, else play() resolution), then run in
// rAF/idle. Sequence+stream guarded, so Cancel/switch makes a
// late callback a no-op. Capture stays disabled until this runs.
function schedulePanelCameraFirstFrameSetup(seq, stream, video, playPromise) {
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    if (seq !== panelCameraStartSeq || panelCameraStream !== stream) return;
    cameraMark('first-frame');
    const setup = () => {
      if (seq !== panelCameraStartSeq || panelCameraStream !== stream) return;
      setupCameraZoom();
      releasePanelCameraZoomGeometry();
      if (panelCameraPhotoSlot || !perspectiveEnabled) {
        setCameraHint(frameHintText(), '');
        drawCameraFrame();
      } else {
        setCameraHint('Point the camera at the card…', '');
      }
      updateFrameButton();
      syncPanelCameraDetectTimer();
      if (!panelCameraPhotoSlot && perspectiveEnabled) {
        // One immediate detect so the lock does not wait 400ms.
        try { runCameraEdgeDetect(); } catch (_) {}
      }
      setPanelCameraOpening(false);
      cameraMark('setup-done');
      endPanelCameraWorkDefer();
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(setup);
    else if (typeof requestIdleCallback === 'function') requestIdleCallback(setup);
    else setTimeout(setup, 0);
  };
  try {
    if (video && typeof video.requestVideoFrameCallback === 'function') {
      video.requestVideoFrameCallback(run);
    } else if (video && video.addEventListener) {
      video.addEventListener('loadeddata', run, { once: true });
      video.addEventListener('canplay', run, { once: true });
    }
  } catch (_) {}
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise.then(() => {
      if (video && video.readyState >= 2) run();
    }).catch(() => {});
  }
  // Fallback: a frame signal that never fires must not wedge
  // Capture disabled forever.
  const fallback = setTimeout(run, 1500);
  try { if (fallback && typeof fallback.unref === 'function') fallback.unref(); } catch (_) {}
}
async function startPanelCameraInner() {
  const video = $('cameraVideo');
  loadPanelCameraKnownDevices();
  const constraints = {
    // (v4.9.239) Right-sized uniform ideal 2560x1920 (4:3, the
    // stage/frame shape): document capture still caps at 1500px,
    // live scan reads 320px, and slot output/compression are far
    // below this — the old 3840x2160 ideal only made acquisition
    // and preview heavier. No frameRate ideal: detection ticks at
    // 400ms and burst is stills, so an fps preference only
    // constrains the device's mode choice; its default stands.
    video: { facingMode: panelCameraFacing, width: { ideal: 2560 }, height: { ideal: 1920 } },
    audio: false,
  };
  const knownDeviceId = !panelCameraDeviceId && panelCameraKnownDeviceIds[panelCameraFacing];
  if (panelCameraDeviceId || knownDeviceId) constraints.video.deviceId = { exact: panelCameraDeviceId || knownDeviceId };
  // (v4.9.223) Modal + wide panel + Opening state at tap time,
  // before the camera is acquired.
  const seq = ++panelCameraStartSeq;
  showPanelCameraOpening();
  cameraMark('gum-start');
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia(constraints);
  } catch (err) {
    // (v4.9.239) Retry by facing ONLY when the remembered device
    // is stale (Overconstrained/NotFound). Any other error —
    // permission, busy, abort — surfaces at once, no second
    // acquisition hiding the real cause.
    const staleDevice = err && (err.name === 'OverconstrainedError' || err.name === 'NotFoundError');
    if (!knownDeviceId || !staleDevice || seq !== panelCameraStartSeq) throw err;
    forgetPanelCameraDevice(panelCameraFacing);
    delete constraints.video.deviceId;
    stream = await navigator.mediaDevices.getUserMedia(constraints);
  }
  cameraMark('gum-resolve');
  if (seq !== panelCameraStartSeq) {
    // Cancelled while opening: stop the late stream, stay closed.
    stream.getTracks().forEach((t) => t.stop());
    return false;
  }
  panelCameraStream = stream;
  try {
    const track = stream.getVideoTracks && stream.getVideoTracks()[0];
    const settings = track && track.getSettings ? track.getSettings() : null;
    if (settings && settings.deviceId) rememberPanelCameraDevice(panelCameraFacing, settings.deviceId);
  } catch (_) {}
  video.srcObject = panelCameraStream;
  const modal = $('cameraModal');
  if (modal) modal.classList.add('open');
  // (v4.9.239) play() immediately after srcObject — no synchronous
  // zoom/layout/frame/timer setup in between. That work is
  // deferred to the first frame (schedulePanelCameraFirstFrameSetup).
  cameraMark('play-call');
  const playPromise = video.play();
  schedulePanelCameraFirstFrameSetup(seq, stream, video, playPromise);
  await playPromise;
  if (seq !== panelCameraStartSeq) {
    if (panelCameraStream === stream) stopPanelCameraTracks();
    else stream.getTracks().forEach((t) => t.stop());
    return false;
  }
  return true;
}
function startPanelCamera() {
  // (v4.9.239) Double-start joins the in-flight acquisition
  // instead of racing a second getUserMedia.
  if (panelCameraStartPromise) return panelCameraStartPromise;
  const promise = startPanelCameraInner();
  panelCameraStartPromise = promise;
  const clear = () => {
    if (panelCameraStartPromise === promise) panelCameraStartPromise = null;
  };
  promise.then(clear, clear);
  return promise;
}

async function openPanelCamera(category) {
  panelCameraCategory = category;
  panelCameraDeviceId = null;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    openCameraFileInput(category); // very old browser — use the camera app
    return;
  }
  try {
    await startPanelCamera();
  } catch (_) {
    stopPanelCamera();
    setStatus('Camera is blocked here — opening the phone camera instead.', 'err');
    openCameraFileInput(category);
  }
}

function openCameraFileInput(category) {
  const input = $('cameraInput');
  input.value = '';
  input.onchange = (e) => handleUpload(e, category);
  // Picker dismissed without a photo: the retake is abandoned, so the
  // old photo must not be replaced by some later unrelated upload.
  input.addEventListener('cancel', () => { retakeItem = null; }, { once: true });
  input.click();
}

function openCamera(category) {
  openPanelCamera(category);
}

// --- Burst sharpness (v4.9.67) ---
const BURST_SHOTS = 3; // v4.9.76: was 5 — three shots are enough to pick from, and faster on a slow tablet.
const BURST_GAP_MS = 120;
// Laplacian variance: how sharp is this photo? Pure — takes an
// ImageData-like {width, height, data} (RGBA) and returns a number;
// higher = sharper. Only used to RANK the burst shots (the sharpest
// gets a star), never to reject one — the user picks.
function laplacianSharpness(img) {
  const w = img && img.width, h = img && img.height, d = img && img.data;
  if (!w || !h || !d || d.length < w * h * 4) return 0;
  const g = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    g[i] = 0.299 * d[o] + 0.587 * d[o + 1] + 0.114 * d[o + 2];
  }
  let n = 0, sum = 0, sumSq = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const l = g[i - w] + g[i - 1] - 4 * g[i] + g[i + 1] + g[i + w];
      sum += l; sumSq += l * l; n++;
    }
  }
  if (!n) return 0;
  const mean = sum / n;
  return Math.max(0, sumSq / n - mean * mean);
}
// Index of the sharpest shot in [{sharp}], or -1 when there is none.
function sharpestShotIndex(shots) {
  let best = -1, bestSharp = -Infinity;
  for (let i = 0; i < (shots || []).length; i++) {
    const s = shots[i] && shots[i].sharp;
    if (typeof s === 'number' && s > bestSharp) { bestSharp = s; best = i; }
  }
  return best;
}
// --- end Burst sharpness ---

// Sharpness of a captured canvas: downscale to ~160px wide first so
// the score stays cheap on a tablet, then the Laplacian variance.
function scoreCanvas(canvas) {
  try {
    const w = 160;
    const h = Math.max(1, Math.round(canvas.height * w / Math.max(1, canvas.width)));
    const small = document.createElement('canvas');
    small.width = w; small.height = h;
    small.getContext('2d').drawImage(canvas, 0, 0, w, h);
    return laplacianSharpness(small.getContext('2d').getImageData(0, 0, w, h));
  } catch (_) { return 0; }
}

// Burst state (v4.9.67): one Capture tap takes BURST_SHOTS shots and
// the picker lets the user choose one. burstRunId cancels a burst in
// progress (Cancel mid-burst bumps it via stopPanelCamera).
let burstRunId = 0;
let burstShots = [];
let burstSelected = 0;

// One frame from the live video, exactly as Capture used to take it:
// straightened when the green lock is fresh, else the white frame's
// crop. (v4.9.92) A form-photo slot capture saves the FULL video
// frame instead — full native resolution, JPEG 0.92, like the
// website's snap(). The dashed guide frame is an aiming aid only;
// the crop editor opens after and the user positions the photo in
// the slot frame himself. Returns { b64, sharp } — sharp is the
// Laplacian score of the shot (0 when it could not be scored).
function grabCameraFrame() {
  const video = $('cameraVideo');
  if (!video || !video.videoWidth) return { b64: '', sharp: 0 };
  const maxDim = 1500;
  const cv = document.createElement('canvas');
  // If the live edge view found the document, straighten the shot now —
  // the crop editor then opens on an already-straight photo.
  let b64 = '';
  let shotCanvas = null;
  // (v4.9.92) A form-photo slot saves the full frame — never the
  // guide frame's crop and never a warp. The user tested live v4.9.90
  // and the camera was still cropping: Capture saved only what was
  // inside the frame (v4.9.85), while the website captures the whole
  // photo. The frame stays on screen as a guide only.
  if (panelCameraPhotoSlot) {
    cv.width = video.videoWidth;
    cv.height = video.videoHeight;
    cv.getContext('2d').drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    b64 = cv.toDataURL('image/jpeg', 0.92).split(',')[1] || '';
    if (b64) shotCanvas = cv;
  }
  // (v4.9.85, kept) Never warp a form-photo slot shot: the green
  // lock is a document straightener, and a face/signature/house is
  // not a document. A slot capture already saved the full frame
  // above (v4.9.92), so the quad is null here in any case; the guard
  // keeps the slot path independent of the detector.
  const quad = panelCameraPhotoSlot ? null
    : (panelCameraQuad && (Date.now() - panelCameraQuad.at < 1500) ? panelCameraQuad.points : null);
  if (quad) {
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    cv.width = Math.max(1, Math.round(video.videoWidth * scale));
    cv.height = Math.max(1, Math.round(video.videoHeight * scale));
    cv.getContext('2d').drawImage(video, 0, 0, cv.width, cv.height);
    try {
      const qscale = cv.width / video.videoWidth;
      const warped = warpQuadImage(cv, quad.map((p) => ({ x: p.x * qscale, y: p.y * qscale })));
      b64 = warped.toDataURL('image/jpeg', 0.82).split(',')[1] || '';
      if (b64) shotCanvas = warped;
    } catch (_) { b64 = ''; }
  }
  if (!b64) {
    // No green lock (NID/BRN only — a slot capture already saved the
    // full frame above, v4.9.92): save exactly what the white frame
    // showed — the frame's crop of the video (4:3 landscape, or 3:4
    // portrait) — so the photo has less background outside the card
    // instead of the full wide video frame.
    const m = scanCoverMap(video.clientWidth, video.clientHeight, video.videoWidth, video.videoHeight);
    const fr = cameraFrameRect();
    let sx = 0, sy = 0, sw = video.videoWidth, sh = video.videoHeight;
    if (fr) {
      sx = Math.max(0, (fr.x - m.offsetX) / m.scale);
      sy = Math.max(0, (fr.y - m.offsetY) / m.scale);
      sw = Math.min(video.videoWidth - sx, fr.w / m.scale);
      sh = Math.min(video.videoHeight - sy, fr.h / m.scale);
    }
    const csc = Math.min(1, maxDim / Math.max(sw, sh));
    cv.width = Math.max(1, Math.round(sw * csc));
    cv.height = Math.max(1, Math.round(sh * csc));
    cv.getContext('2d').drawImage(video, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
    b64 = cv.toDataURL('image/jpeg', 0.82).split(',')[1] || '';
    if (b64) shotCanvas = cv;
  }
  if (!b64) return { b64: '', sharp: 0 };
  return { b64, sharp: shotCanvas ? scoreCanvas(shotCanvas) : 0 };
}

// Burst (v4.9.67): one Capture tap takes BURST_SHOTS shots, then the
// picker lets the user choose one — the sharpest is starred, but the
// user decides. The camera keeps running until a shot is used.
// Burst off (v4.9.76): one tap takes a single photo straight into
// the crop editor instead — no picker, no extra shots.
async function capturePanelPhoto() {
  const video = $('cameraVideo');
  if (panelCameraOpening || !video || !video.videoWidth) {
    setStatus('Camera is not ready yet — wait a second and try again.', 'err');
    return;
  }
  if (!burstEnabled) {
    const shot = grabCameraFrame();
    if (!shot.b64) {
      setStatus('Could not capture this photo — try again.', 'err');
      setCameraHint(frameHintText(), '');
      return;
    }
    useCameraShot(shot.b64);
    return;
  }
  const runId = ++burstRunId;
  const capBtn = $('capturePhotoBtn');
  if (capBtn) { capBtn.disabled = true; capBtn.style.opacity = '0.5'; }
  burstShots = [];
  burstSelected = 0;
  for (let i = 0; i < BURST_SHOTS; i++) {
    if (runId !== burstRunId) return; // cancelled mid-burst
    setCameraHint('Shooting… ' + (i + 1) + ' of ' + BURST_SHOTS, '');
    const shot = grabCameraFrame();
    if (shot.b64) burstShots.push(shot);
    if (i < BURST_SHOTS - 1) await new Promise((r) => setTimeout(r, BURST_GAP_MS));
  }
  if (runId !== burstRunId) return;
  if (capBtn) { capBtn.disabled = false; capBtn.style.opacity = ''; }
  if (!burstShots.length) {
    setStatus('Could not capture this photo — try again.', 'err');
    setCameraHint(frameHintText(), '');
    return;
  }
  burstSelected = sharpestShotIndex(burstShots);
  if (burstSelected < 0) burstSelected = 0;
  showBurstPicker();
}

// The burst picker: thumbnails of the shots — tap one and it opens big
// in the burst preview (v4.9.71) so framing and glare can actually be
// judged, which the 72px thumbnails never allowed. "Use this shot"
// sends it to the crop editor, "Retake" shoots another burst. Built
// in JS (no sidepanel.html change).
function showBurstPicker() {
  const pv = $('burstPreview');
  if (pv) pv.style.display = 'none';
  let picker = $('burstPicker');
  if (!picker) {
    picker = document.createElement('div');
    picker.id = 'burstPicker';
    picker.style.cssText = 'padding:10px 4px 0;';
    const card = $('cameraModal') && $('cameraModal').querySelector('.dialog-card');
    const actions = $('cameraModal') && $('cameraModal').querySelector('.dialog-actions');
    if (card && actions) card.insertBefore(picker, actions);
    else if (card) card.appendChild(picker);
  }
  const sharpest = sharpestShotIndex(burstShots);
  picker.innerHTML = '';
  const label = document.createElement('div');
  label.textContent = 'Tap a shot to see it big — ★ is the sharpest:';
  label.style.cssText = 'font-size:13px; font-weight:700; margin-bottom:8px;';
  picker.appendChild(label);
  const row = document.createElement('div');
  row.style.cssText = 'display:flex; gap:8px; overflow-x:auto; padding-bottom:4px;';
  burstShots.forEach((shot, i) => {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; flex:0 0 auto; cursor:pointer;';
    const img = document.createElement('img');
    img.src = 'data:image/jpeg;base64,' + shot.b64;
    img.alt = 'Shot ' + (i + 1);
    img.style.cssText = 'display:block; width:72px; height:96px; object-fit:cover; border-radius:8px; border:3px solid ' + (i === burstSelected ? '#2563eb' : '#cbd5e1') + ';';
    wrap.appendChild(img);
    if (i === sharpest) {
      const star = document.createElement('span');
      star.textContent = '★ Sharpest';
      star.className = 'burst-badge burst-badge-sharp';
      star.style.cssText = 'position:absolute; left:2px; top:2px; background:rgba(22,163,74,.92); color:#fff; font-size:10px; font-weight:700; padding:2px 5px; border-radius:999px;';
      wrap.appendChild(star);
    }
    const zoom = document.createElement('span');
    zoom.textContent = '🔍';
    zoom.className = 'burst-badge';
    zoom.style.cssText = 'position:absolute; right:2px; bottom:2px; background:rgba(15,23,42,.75); color:#fff; font-size:10px; padding:2px 5px; border-radius:999px;';
    wrap.appendChild(zoom);
    wrap.addEventListener('click', () => { burstSelected = i; showBurstPreview(i); });
    row.appendChild(wrap);
  });
  picker.appendChild(row);
  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex; gap:8px; margin-top:8px;';
  const useBtn = document.createElement('button');
  useBtn.type = 'button';
  useBtn.className = 'btn';
  useBtn.textContent = 'Use this shot';
  useBtn.style.cssText = 'flex:1; background:#2563eb; color:#fff;';
  useBtn.addEventListener('click', useBurstShot);
  btnRow.appendChild(useBtn);
  const retakeBtn = document.createElement('button');
  retakeBtn.type = 'button';
  retakeBtn.className = 'btn';
  retakeBtn.textContent = 'Retake';
  retakeBtn.style.cssText = 'flex:1; background:#475569; color:#fff;';
  retakeBtn.addEventListener('click', () => { hideBurstPicker(); capturePanelPhoto(); });
  btnRow.appendChild(retakeBtn);
  picker.appendChild(btnRow);
  picker.style.display = 'block';
  setCameraHint('Pick the sharpest shot below.', '');
  // Hide Capture while picking, so a second burst cannot start.
  const capBtn = $('capturePhotoBtn');
  if (capBtn) capBtn.style.display = 'none';
}

function hideBurstPicker() {
  const picker = $('burstPicker');
  if (picker) picker.style.display = 'none';
  const pv = $('burstPreview');
  if (pv) pv.style.display = 'none';
  const capBtn = $('capturePhotoBtn');
  if (capBtn) { capBtn.style.display = ''; capBtn.disabled = false; capBtn.style.opacity = ''; }
  setCameraHint(frameHintText(), '');
}

// The burst preview (v4.9.71): tap a thumbnail and the shot opens big
// enough to judge — framing, glare, whether it is the right page —
// which the 72px thumbnails never allowed. "Use this shot" sends the
// previewed shot to the crop editor; "← All shots" goes back to the
// thumbnails with this shot selected. Built in JS (no sidepanel.html change).
function showBurstPreview(i) {
  burstSelected = i;
  const shot = burstShots[i];
  if (!shot || !shot.b64) return;
  const picker = $('burstPicker');
  if (picker) picker.style.display = 'none';
  let pv = $('burstPreview');
  if (!pv) {
    pv = document.createElement('div');
    pv.id = 'burstPreview';
    pv.style.cssText = 'padding:10px 4px 0;';
    const card = $('cameraModal') && $('cameraModal').querySelector('.dialog-card');
    const actions = $('cameraModal') && $('cameraModal').querySelector('.dialog-actions');
    if (card && actions) card.insertBefore(pv, actions);
    else if (card) card.appendChild(pv);
  }
  const sharpest = sharpestShotIndex(burstShots);
  pv.innerHTML = '';
  const caption = document.createElement('div');
  caption.textContent = 'Shot ' + (i + 1) + ' of ' + burstShots.length + (i === sharpest ? ' — ★ Sharpest' : '');
  caption.style.cssText = 'font-size:13px; font-weight:700; margin-bottom:8px;';
  pv.appendChild(caption);
  const img = document.createElement('img');
  img.src = 'data:image/jpeg;base64,' + shot.b64;
  img.alt = 'Shot ' + (i + 1) + ' full size';
  img.style.cssText = 'display:block; width:100%; max-height:60vh; object-fit:contain; border-radius:8px; background:#0f172a;';
  pv.appendChild(img);
  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex; gap:8px; margin-top:8px;';
  const useBtn = document.createElement('button');
  useBtn.type = 'button';
  useBtn.className = 'btn';
  useBtn.textContent = 'Use this shot';
  useBtn.style.cssText = 'flex:1; background:#2563eb; color:#fff;';
  useBtn.addEventListener('click', () => { burstSelected = i; useBurstShot(); });
  btnRow.appendChild(useBtn);
  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'btn';
  backBtn.textContent = '← All shots';
  backBtn.style.cssText = 'flex:1; background:#475569; color:#fff;';
  backBtn.addEventListener('click', () => { burstSelected = i; showBurstPicker(); });
  btnRow.appendChild(backBtn);
  pv.appendChild(btnRow);
  pv.style.display = 'block';
  setCameraHint('Shot ' + (i + 1) + ' of ' + burstShots.length + ' — check it, then Use this shot or go back.', '');
}

// A captured frame — the single shot, or the burst shot the user
// picked — goes to the crop editor: retake replaces the old photo in
// place, otherwise it is added. The camera stops either way.
function useCameraShot(b64) {
  if (!b64) return;
  // (v4.9.82) A shot for a form-photo slot goes to the crop editor as
  // a photo-slot capture — never into the NID/BRN lists. A retake of
  // a captured photo replaces it in place; a fresh capture opens the
  // crop editor and Apply stores it via setPulledPhoto.
  if (panelCameraPhotoSlot) {
    const slot = panelCameraPhotoSlot;
    panelCameraPhotoSlot = null;
    const replacing = (retakeItem && retakeItem.slot === slot) ? retakeItem : null;
    retakeItem = null;
    stopPanelCamera();
    if (replacing) {
      replacing.dataUrl = 'data:image/jpeg;base64,' + b64;
      replacing.originalDataUrl = null; // the old original belongs to the old shot
      replacing.source = 'camera';
      openCropForImage(replacing);
      return;
    }
    openCropForPhotoSlot(slot, b64, null, 'camera');
    return;
  }
  const replacing = retakeItem;
  retakeItem = null;
  stopPanelCamera();
  if (replacing) {
    replacing.base64 = b64;
    replacing.name = 'Camera.jpg';
    replacing.originalBase64 = null; // the old original belongs to the old shot
    replacing.source = 'camera';
    renderPreviews(panelCameraCategory);
    saveSessionState();
    openCropForImage(replacing);
    const titleEl = $('cropModalTitle');
    if (titleEl && cropQueue.length) titleEl.textContent = `Crop ${cropQueueTotal - cropQueue.length} of ${cropQueueTotal} — ${replacing.name}`;
    return;
  }
  addImage(panelCameraCategory, b64, 'Camera.jpg', 'camera');
  const item = state[panelCameraCategory][state[panelCameraCategory].length - 1];
  if (item) openCropForImage(item); // straight into the crop editor (no auto-scan for a camera photo)
}

// The chosen burst shot goes through the same path a single Capture
// used to: retake replaces the old photo in place, otherwise it is
// added and opens in the crop editor. The other shots are discarded.
function useBurstShot() {
  const shot = burstShots[burstSelected];
  if (!shot || !shot.b64) return;
  const b64 = shot.b64;
  burstShots = [];
  useCameraShot(b64);
}

async function switchPanelCamera() {
  // (v4.9.239) One acquisition at a time: opening or an in-flight
  // switch makes a second tap a no-op (no double start).
  if (panelCameraOpening || panelCameraSwitching || panelCameraStartPromise) return;
  panelCameraSwitching = true;
  cameraMark('switch-start');
  try {
    const prevFacing = panelCameraFacing;
    const prevDeviceId = panelCameraStream && panelCameraStream.getVideoTracks
      && panelCameraStream.getVideoTracks()[0] && panelCameraStream.getVideoTracks()[0].getSettings
      ? panelCameraStream.getVideoTracks()[0].getSettings().deviceId : null;
    const targetFacing = prevFacing === 'environment' ? 'user' : 'environment';
    panelCameraFacing = targetFacing;
    panelCameraDeviceId = null;
    // (v4.9.239) Reuse the known target device (persisted) or the
    // cached alternate — enumerateDevices only when neither is
    // known, and cache its result for every later switch.
    loadPanelCameraKnownDevices();
    const knownTarget = panelCameraKnownDeviceIds[targetFacing];
    const cachedAlternate = panelCameraKnownDeviceIds.alternate;
    if (knownTarget && knownTarget !== prevDeviceId) {
      panelCameraDeviceId = knownTarget;
    } else if (cachedAlternate && cachedAlternate !== prevDeviceId) {
      panelCameraDeviceId = cachedAlternate;
    } else if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const inputs = devices.filter((d) => d.kind === 'videoinput' && d.deviceId);
        panelCameraKnownDeviceIds.all = inputs.map((d) => d.deviceId);
        const other = inputs.find((d) => d.deviceId !== prevDeviceId);
        if (other) {
          panelCameraDeviceId = other.deviceId;
          panelCameraKnownDeviceIds.alternate = other.deviceId;
        }
        savePanelCameraKnownDevices();
      } catch (_) {}
    }
    stopPanelCameraTracks();
    try {
      await startPanelCamera();
    } catch (_) {
      // Switch failed — go back to the previous camera.
      panelCameraFacing = prevFacing;
      panelCameraDeviceId = null;
      try {
        await startPanelCamera();
      } catch (_) {
        stopPanelCamera();
        setStatus('Could not switch camera.', 'err');
      }
    }
  } finally {
    panelCameraSwitching = false;
  }
}

// Auto-crop queue: after a multi-photo upload, the crop editor opens for
// each new photo one by one. Apply Crop saves and advances; Retake opens
// the camera for a fresh shot of that photo (the queue resumes after it).
function queueCrops(items) {
  cropQueue.push(...items);
  cropQueueTotal += items.length;
  // Fresh queue (nothing was waiting): open the first crop now.
  // If a queue is already running, the new photos join the end of it.
  if (cropQueue.length === items.length) openNextQueuedCrop();
}

function openNextQueuedCrop() {
  const titleEl = $('cropModalTitle');
  const item = cropQueue.shift();
  if (!item) {
    cropQueueTotal = 0;
    if (titleEl) titleEl.textContent = 'Crop, Scan, Rotate & Zoom Image';
    return;
  }
  openCropForImage(item);
  if (titleEl) titleEl.textContent = `Crop ${cropQueueTotal - cropQueue.length} of ${cropQueueTotal} — ${item.name}`;
}

function openCropForImage(item) {
  activeCropItem = item;
  activeCategory = null;
  setRetakeLabel(item.source === 'camera');
  setPanelWide(false); // crop editor uses the normal panel width
  const titleEl = $('cropModalTitle');
  if (titleEl) titleEl.textContent = item.slot ? 'Crop, Rotate & Zoom Photo' : 'Crop, Scan, Rotate & Zoom Image';
  updateSlotCropControls();

  // Show the crop screen immediately; the photo draws as soon as it decodes.
  $('fcViewerModal').style.display = 'none';
  $('cropModal').classList.add('open');

  rawImage = new Image();
  rawImage.onload = () => {
    // (v4.9.86) A form-photo slot re-crop keeps its own frame and
    // never auto-scans; an NID photo keeps the orientation pick +
    // upload auto-scan.
    if (item.slot) pickSlotCropRatio(item.slot);
    else autoPickCropRatio();
    const canvas = $('cropCanvas');
    applyCropCanvasSize();
    zoomLevel = 1;
    rotationAngle = 0;
    panX = 0;
    panY = 0;
    $('zoomRange').value = 1;
    drawCropCanvas();
    // Auto-crop (CamScanner-style) is upload-only: a camera photo was
    // already straightened on Capture when the green lock was on — with
    // no lock it stays as-shot for manual crop. Items without a source
    // (older sessions, imports) keep the old behaviour.
    cropOriginalImage = rawImage;
    cropAutoScanned = false;
    updateUndoScanBtn();
    if (cropAutoScanAllowed(item)) autoScanCrop(false);
  };
  rawImage.onerror = () => {
    $('cropModal').classList.remove('open');
    setStatus('Could not load this photo for cropping.', 'err');
  };
  // Re-cropping always starts from the original photo, never from a
  // previous crop — so a crop you didn't like can simply be done again.
  // A form photo (pulledImages entry) keeps its bytes in dataUrl, not
  // base64 — and its pre-crop original in originalDataUrl.
  rawImage.src = item.slot
    ? (item.originalDataUrl || item.dataUrl)
    : `data:image/jpeg;base64,${item.originalBase64 || item.base64}`;
}

// --- Document scanner: pure functions (no DOM) — tested by tests/sidepanel_scan_test.js ---
// CamScanner-style: find the document's four corners in a photo and return
// them ordered [top-left, top-right, bottom-right, bottom-left], or null.
function scanQuadArea(quad) {
  let a = 0;
  for (let i = 0; i < 4; i++) {
    const p = quad[i], q = quad[(i + 1) % 4];
    a += p.x * q.y - q.x * p.y;
  }
  return Math.abs(a) / 2;
}

function scanConvexHull(points) {
  // Andrew's monotone chain. points: [{x, y}]. Returns hull, CCW order.
  const pts = points.slice().sort((a, b) => (a.x - b.x) || (a.y - b.y));
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  lower.pop(); upper.pop();
  return lower.concat(upper);
}

function scanOrderCorners(pts) {
  // Order 4 points as [top-left, top-right, bottom-right, bottom-left].
  // In screen coords (y down), ascending atan2 runs clockwise.
  const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  const sorted = pts.slice().sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
  let tlIdx = 0;
  sorted.forEach((p, i) => { if (p.y + p.x < sorted[tlIdx].y + sorted[tlIdx].x) tlIdx = i; });
  const ordered = [];
  for (let i = 0; i < 4; i++) ordered.push(sorted[(tlIdx + i) % 4]);
  return ordered;
}

function scanQuadFromHull(hull) {
  if (!hull || hull.length < 4) return null;
  if (hull.length === 4) return scanOrderCorners(hull);
  // A rectangle's corners are the extreme points in the 4 diagonal
  // directions from its centre (y down: +x+y = bottom-right, etc.).
  const cx = hull.reduce((s, p) => s + p.x, 0) / hull.length;
  const cy = hull.reduce((s, p) => s + p.y, 0) / hull.length;
  const dirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const corners = dirs.map(([dx, dy]) => {
    let best = hull[0], bestD = -Infinity;
    for (const p of hull) {
      const d = (p.x - cx) * dx + (p.y - cy) * dy;
      if (d > bestD) { bestD = d; best = p; }
    }
    return best;
  });
  return scanOrderCorners(corners);
}

function scanValidateQuad(quad, w, h, opts) {
  const o = opts || {};
  const minArea = o.minArea !== undefined ? o.minArea : 0.12;
  const maxArea = o.maxArea !== undefined ? o.maxArea : 0.98;
  if (!quad || quad.length !== 4) return false;
  // Distinct corners (at least 8px apart).
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    const dx = quad[i].x - quad[j].x, dy = quad[i].y - quad[j].y;
    if (dx * dx + dy * dy < 64) return false;
  }
  const area = scanQuadArea(quad);
  const imgArea = w * h;
  if (area < imgArea * minArea || area > imgArea * maxArea) return false;
  // Convex: all turns the same way.
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = quad[i], b = quad[(i + 1) % 4], c = quad[(i + 2) % 4];
    const cr = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (cr === 0) continue;
    if (sign === 0) sign = Math.sign(cr);
    else if (Math.sign(cr) !== sign) return false;
  }
  if (sign === 0) return false;
  // Each edge at least 8% of the smaller image side.
  const minEdge = Math.min(w, h) * 0.08;
  for (let i = 0; i < 4; i++) {
    const a = quad[i], b = quad[(i + 1) % 4];
    if (Math.hypot(b.x - a.x, b.y - a.y) < minEdge) return false;
  }
  return true;
}

function scanBlur(gray, w, h, passes) {
  let src = Float32Array.from(gray);
  let dst = new Float32Array(w * h);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let s = 0, c = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy; if (yy < 0 || yy >= h) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx; if (xx < 0 || xx >= w) continue;
            s += src[yy * w + xx]; c++;
          }
        }
        dst[y * w + x] = s / c;
      }
    }
    const tmp = src; src = dst; dst = tmp;
  }
  return src;
}

function scanSobel(blur, w, h) {
  const n = w * h;
  const mag = new Float32Array(n);
  let maxMag = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = -blur[i - w - 1] - 2 * blur[i - 1] - blur[i + w - 1]
        + blur[i - w + 1] + 2 * blur[i + 1] + blur[i + w + 1];
      const gy = -blur[i - w - 1] - 2 * blur[i - w] - blur[i - w + 1]
        + blur[i + w - 1] + 2 * blur[i + w] + blur[i + w + 1];
      const m = Math.sqrt(gx * gx + gy * gy);
      mag[i] = m;
      if (m > maxMag) maxMag = m;
    }
  }
  return { mag, maxMag };
}

function scanThreshold(mag, thr) {
  const edge = new Uint8Array(mag.length);
  for (let i = 0; i < mag.length; i++) if (mag[i] >= thr) edge[i] = 1;
  return edge;
}

function scanDilate(edge, w, h) {
  // 3x3 dilation: closes 1-2px gaps in a broken outline.
  const out = new Uint8Array(edge.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let v = 0;
      for (let dy = -1; dy <= 1 && !v; dy++) {
        const yy = y + dy; if (yy < 0 || yy >= h) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx; if (xx < 0 || xx >= w) continue;
          if (edge[yy * w + xx]) { v = 1; break; }
        }
      }
      out[y * w + x] = v;
    }
  }
  return out;
}

function scanComponents(edge, w, h, topK) {
  // Connected components (4-connectivity), largest `topK` by pixel count.
  const n = w * h;
  const label = new Int32Array(n).fill(-1);
  const comps = [];
  const stack = [];
  for (let s = 0; s < n; s++) {
    if (!edge[s] || label[s] !== -1) continue;
    const pts = [];
    stack.length = 0;
    stack.push(s);
    label[s] = s;
    while (stack.length) {
      const cur = stack.pop();
      pts.push(cur);
      const cx = cur % w, cy = (cur / w) | 0;
      if (cx > 0 && edge[cur - 1] && label[cur - 1] === -1) { label[cur - 1] = s; stack.push(cur - 1); }
      if (cx < w - 1 && edge[cur + 1] && label[cur + 1] === -1) { label[cur + 1] = s; stack.push(cur + 1); }
      if (cy > 0 && edge[cur - w] && label[cur - w] === -1) { label[cur - w] = s; stack.push(cur - w); }
      if (cy < h - 1 && edge[cur + w] && label[cur + w] === -1) { label[cur + w] = s; stack.push(cur + w); }
    }
    comps.push(pts);
  }
  comps.sort((a, b) => b.length - a.length);
  return comps.slice(0, topK);
}

function scanQuadSupport(quad, mag, thr, w, h) {
  // Fraction of the quad's perimeter that has a real edge within 2px.
  // This is the quality test that separates a document from clutter.
  let hits = 0, total = 0;
  for (let e = 0; e < 4; e++) {
    const a = quad[e], b = quad[(e + 1) % 4];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(8, Math.round(len / 10));
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(a.x + (b.x - a.x) * (s / steps));
      const y = Math.round(a.y + (b.y - a.y) * (s / steps));
      total++;
      let found = false;
      for (let dy = -2; dy <= 2 && !found; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          if (mag[yy * w + xx] >= thr) { found = true; break; }
        }
      }
      if (found) hits++;
    }
  }
  return total ? hits / total : 0;
}

function scanHoughLines(mag, thr, w, h) {
  // Classic Hough transform: finds the long straight lines in the image,
  // so a document is found even when its outline is broken into pieces.
  const pts = [];
  for (let i = 0; i < w * h; i++) if (mag[i] >= thr) pts.push(i);
  if (pts.length < 40) return [];
  const D = Math.ceil(Math.hypot(w, h));
  const RHO_BINS = 2 * D + 1;
  const acc = new Float32Array(180 * RHO_BINS);
  const cosT = [], sinT = [];
  for (let t = 0; t < 180; t++) {
    const r = (t * Math.PI) / 180;
    cosT.push(Math.cos(r)); sinT.push(Math.sin(r));
  }
  for (const idx of pts) {
    const x = idx % w, y = (idx / w) | 0;
    for (let t = 0; t < 180; t++) {
      const rho = Math.round(x * cosT[t] + y * sinT[t]) + D;
      acc[t * RHO_BINS + rho]++;
    }
  }
  let maxVotes = 0;
  for (let i = 0; i < acc.length; i++) if (acc[i] > maxVotes) maxVotes = acc[i];
  const minVotes = Math.max(30, maxVotes * 0.25);
  const suppressed = new Uint8Array(acc.length);
  const lines = [];
  for (let k = 0; k < 14; k++) {
    let bi = -1, bv = 0;
    for (let i = 0; i < acc.length; i++) {
      if (!suppressed[i] && acc[i] > bv) { bv = acc[i]; bi = i; }
    }
    if (bi < 0 || bv < minVotes) break;
    const t = (bi / RHO_BINS) | 0, rho = (bi % RHO_BINS) - D;
    lines.push({ theta: t, rho, votes: bv });
    for (let dt = -4; dt <= 4; dt++) {
      const tt = t + dt; if (tt < 0 || tt >= 180) continue;
      for (let dr = -8; dr <= 8; dr++) {
        const rr = rho + dr; if (rr < -D || rr > D) continue;
        suppressed[tt * RHO_BINS + (rr + D)] = 1;
      }
    }
  }
  return lines;
}

function scanQuadsFromLines(lines) {
  // Two roughly-parallel line pairs, roughly perpendicular to each other,
  // make a quad from their four intersections.
  const quads = [];
  const lineAngle = (l) => (l.theta + 90) % 180;
  const angDiff = (a, b) => { const d = Math.abs(a - b) % 180; return d > 90 ? 180 - d : d; };
  const inter = (l1, l2) => {
    const t1 = (l1.theta * Math.PI) / 180, t2 = (l2.theta * Math.PI) / 180;
    const c1 = Math.cos(t1), s1 = Math.sin(t1), c2 = Math.cos(t2), s2 = Math.sin(t2);
    const det = c1 * s2 - c2 * s1;
    if (Math.abs(det) < 0.08) return null;
    return {
      x: (l1.rho * s2 - l2.rho * s1) / det,
      y: (c1 * l2.rho - c2 * l1.rho) / det,
    };
  };
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      if (angDiff(lineAngle(lines[i]), lineAngle(lines[j])) > 20) continue;
      for (let k = 0; k < lines.length; k++) {
        if (k === i || k === j) continue;
        for (let m = k + 1; m < lines.length; m++) {
          if (m === i || m === j) continue;
          if (angDiff(lineAngle(lines[k]), lineAngle(lines[m])) > 20) continue;
          const d = angDiff(lineAngle(lines[i]), lineAngle(lines[k]));
          if (d < 65 || d > 115) continue;
          const p1 = inter(lines[i], lines[k]);
          const p2 = inter(lines[i], lines[m]);
          const p3 = inter(lines[j], lines[m]);
          const p4 = inter(lines[j], lines[k]);
          if (!p1 || !p2 || !p3 || !p4) continue;
          quads.push(scanOrderCorners([p1, p2, p3, p4]));
        }
      }
    }
  }
  return quads;
}

function scanRefineCorners(quad, mag, w, h, thr) {
  // Snap each corner to the strongest edge within 5px — tighter crop.
  return quad.map((p) => {
    let best = { x: p.x, y: p.y }, bestM = -1;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const x = Math.round(p.x) + dx, y = Math.round(p.y) + dy;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const m = mag[y * w + x];
        if (m > bestM) { bestM = m; best = { x, y }; }
      }
    }
    return bestM >= thr ? best : { x: p.x, y: p.y };
  });
}

function scanDetectDocument(gray, w, h, opts) {
  // Full pipeline. Returns {quad, support} or null. opts: minSupport
  // (default 0.55), minArea / maxArea (defaults 0.12 / 0.98).
  const o = opts || {};
  const minSupport = o.minSupport !== undefined ? o.minSupport : 0.55;
  const blur = scanBlur(gray, w, h, 2);
  const { mag, maxMag } = scanSobel(blur, w, h);
  if (maxMag < 40) return null; // no strong edge at all
  let best = null, bestScore = -1, bestSupport = 0;
  const consider = (quad, thr) => {
    if (!quad || !scanValidateQuad(quad, w, h, o)) return;
    const support = scanQuadSupport(quad, mag, thr, w, h);
    if (support < minSupport) return;
    const areaFrac = scanQuadArea(quad) / (w * h);
    const score = support + 0.1 * Math.min(1, areaFrac / 0.4);
    if (score > bestScore) { bestScore = score; best = quad; bestSupport = support; }
  };
  // Contour candidates at several thresholds; dilate to close small gaps.
  for (const f of [0.45, 0.3, 0.18]) {
    const thr = Math.max(25, maxMag * f);
    const closed = scanDilate(scanThreshold(mag, thr), w, h);
    for (const comp of scanComponents(closed, w, h, 5)) {
      const hullPts = comp.map((idx) => ({ x: idx % w, y: (idx / w) | 0 }));
      consider(scanQuadFromHull(scanConvexHull(hullPts)), thr);
    }
    if (bestScore >= 0.9) break; // clean hit — no need to try more
  }
  // Line candidates when the outline is fragmented (shadow, glare, gaps).
  if (bestScore < 0.8) {
    const thr = Math.max(25, maxMag * 0.25);
    for (const quad of scanQuadsFromLines(scanHoughLines(mag, thr, w, h))) {
      consider(quad, thr);
    }
  }
  if (!best) return null;
  // Snap corners to the strongest nearby edge.
  const refined = scanRefineCorners(best, mag, w, h, Math.max(25, maxMag * 0.25));
  if (refined && scanValidateQuad(refined, w, h, o)) return { quad: refined, support: bestSupport };
  return { quad: best, support: bestSupport };
}

function detectDocumentQuad(gray, w, h) {
  // gray: 0..255 values, w*h. Returns ordered quad or null (strict: used
  // for the crop editor's warp, where a bad quad is worse than no quad).
  const r = scanDetectDocument(gray, w, h, {});
  return r ? r.quad : null;
}

function detectLiveQuad(gray, w, h) {
  // Relaxed for the live viewfinder: a faint or frame-filling card still
  // gets a guide outline; only a strong lock is used for the capture warp.
  return scanDetectDocument(gray, w, h, { minSupport: 0.4, minArea: 0.08, maxArea: 0.995 });
}
function scanCoverMap(stageW, stageH, videoW, videoH) {
  // object-fit: cover — how a raw video frame maps onto the displayed stage.
  // Returns {scale, offsetX, offsetY}: display = raw * scale + offset.
  const scale = Math.max(stageW / videoW, stageH / videoH);
  return { scale, offsetX: (stageW - videoW * scale) / 2, offsetY: (stageH - videoH * scale) / 2 };
}

// --- end document scanner pure functions ---

// --- Freeform crop box + camera frame: pure helpers (no DOM) — tested by tests/sidepanel_freeform_test.js ---
// Camera frame: 92% of the stage, centred — clamped so the frame always
// fits inside the stage even when the dialog squeezes it short
// (landscape): a 4:3 frame taller than a squished stage used to lose its
// top and bottom borders. Raised from 86% (v4.9.34): a bigger frame
// captures more of the video, so the clicked photo is sharper.
function fitFrameRect(sw, sh, portrait) {
  const S = 0.92;
  if (portrait) {
    let h = sh * S, w = h * 3 / 4;
    if (w > sw * S) { w = sw * S; h = w * 4 / 3; }
    return { x: (sw - w) / 2, y: (sh - h) / 2, w, h };
  }
  let w = sw * S, h = w * 3 / 4;
  if (h > sh * S) { h = sh * S; w = h * 4 / 3; }
  return { x: (sw - w) / 2, y: (sh - h) / 2, w, h };
}
// Form-photo slot guide frames (v4.9.85): the website's own camera
// guide (verified in its app.js, component data-v-ba197eea) — a
// dashed white frame with the outside dimmed, one shape per slot:
// Applicant photo portrait 180:200, Signature a wide 200:80 strip,
// House photo 3:2 landscape (600:400). Width is min(frac% of the
// stage, cap px), exactly the site's guideFrameStyle numbers.
const SLOT_FRAME_SPECS = {
  image: { frac: 0.56, cap: 280, w: 180, h: 200 },
  signature: { frac: 0.85, cap: 360, w: 200, h: 80 },
  house_image: { frac: 0.92, cap: 560, w: 600, h: 400 }
};
// The slot guide rect in stage px, centred — clamped to fit the
// stage height (same 92% rule as fitFrameRect). Pure — tested by
// tests/sidepanel_freeform_test.js. Returns null for an unknown slot.
function slotFrameRect(sw, sh, slot) {
  const spec = SLOT_FRAME_SPECS[slot];
  if (!spec || !sw || !sh) return null;
  let w = Math.min(sw * spec.frac, spec.cap);
  let h = w * spec.h / spec.w;
  if (h > sh * 0.92) { h = sh * 0.92; w = h * spec.w / spec.h; }
  return { x: (sw - w) / 2, y: (sh - h) / 2, w, h };
}
// (v4.9.86) The website's output size for a slot crop — the saved
// photo is exactly this size (outputWidth/outputHeight, component
// data-v-ba197eea): Applicant 180×200, Signature 200×80, House
// 600×400. Same w/h as SLOT_FRAME_SPECS above. Pure — tested.
function photoSlotOutputSize(slot) {
  const spec = SLOT_FRAME_SPECS[slot];
  if (!spec) return null;
  return { w: spec.w, h: spec.h };
}
// (v4.9.86) Editor canvas size for a slot crop — same aspect as the
// output, big enough to edit on: Applicant 675×750, Signature
// 900×360, House 900×600. Pure — tested.
function slotCropCanvasSize(slot) {
  const spec = SLOT_FRAME_SPECS[slot];
  if (!spec) return null;
  const w = spec.w >= spec.h ? 900 : 675;
  return { w, h: Math.round(w * spec.h / spec.w) };
}
// (v4.9.86) Affine map from original-image px to crop-canvas px for
// the crop view drawCropCanvas shows — translate(centre + pan) ·
// scale(totalScale) · rotate · drawImage centred. cover=true uses the
// cover fit (photo fills the frame edge to edge, never letterboxed);
// cover=false uses the fit-inside the NID flow keeps. Pure — tested
// by tests/sidepanel_freeform_test.js: with cover=true every canvas
// corner must inverse-map inside the source image (no black bars).
function cropViewMatrix(imgW, imgH, cw, ch, rotationDeg, zoom, panXv, panYv, cover) {
  const rad = ((rotationDeg || 0) * Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const boundW = imgW * Math.abs(cos) + imgH * Math.abs(sin);
  const boundH = imgW * Math.abs(sin) + imgH * Math.abs(cos);
  const fit = cover
    ? Math.max(cw / boundW, ch / boundH)
    : Math.min(cw / boundW, ch / boundH);
  const s = fit * (zoom || 1);
  const cx = imgW / 2, cy = imgH / 2;
  const tx = cw / 2 + (panXv || 0), ty = ch / 2 + (panYv || 0);
  return {
    a: s * cos, b: s * sin, c: -s * sin, d: s * cos,
    e: tx - s * (cos * cx - sin * cy),
    f: ty - s * (sin * cx + cos * cy)
  };
}
// Keep a Freeform box inside the canvas, at least minSize on a side.
function clampFreeRect(r, cw, ch, minSize) {
  const m = minSize || 20;
  let w = Math.max(m, Math.min(r.w, cw));
  let h = Math.max(m, Math.min(r.h, ch));
  let x = Math.max(0, Math.min(r.x, cw - w));
  let y = Math.max(0, Math.min(r.y, ch - h));
  return { x, y, w, h };
}
// Which part of the box is under (x, y) — a corner/edge handle, inside
// (move), or null (outside). tol is in the same units as the rect.
function freeRectHandleAt(r, x, y, tol) {
  const t = tol || 14;
  const near = (a, b) => Math.abs(a - b) <= t;
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  if (near(x, r.x) && near(y, r.y)) return 'nw';
  if (near(x, r.x + r.w) && near(y, r.y)) return 'ne';
  if (near(x, r.x) && near(y, r.y + r.h)) return 'sw';
  if (near(x, r.x + r.w) && near(y, r.y + r.h)) return 'se';
  if (near(y, r.y) && x > r.x && x < r.x + r.w) return 'n';
  if (near(y, r.y + r.h) && x > r.x && x < r.x + r.w) return 's';
  if (near(x, r.x) && y > r.y && y < r.y + r.h) return 'w';
  if (near(x, r.x + r.w) && y > r.y && y < r.y + r.h) return 'e';
  if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return 'inside';
  return null;
}
// Move/resize a box by (dx, dy) from a handle, clamped so the box stays
// inside the canvas and never shrinks below minSize (the drag stops at
// the limit instead of sliding the box).
function resizeFreeRect(r, handle, dx, dy, cw, ch, minSize) {
  const m = minSize || 20;
  let { x, y, w, h } = r;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
  if (handle === 'inside') {
    dx = clamp(dx, -x, cw - (x + w));
    dy = clamp(dy, -y, ch - (y + h));
    return { x: x + dx, y: y + dy, w, h };
  }
  if (handle === 'se' || handle === 'ne' || handle === 'e') dx = clamp(dx, -(w - m), cw - (x + w));
  if (handle === 'se' || handle === 'sw' || handle === 's') dy = clamp(dy, -(h - m), ch - (y + h));
  if (handle === 'nw' || handle === 'sw' || handle === 'w') dx = clamp(dx, -x, w - m);
  if (handle === 'nw' || handle === 'ne' || handle === 'n') dy = clamp(dy, -y, h - m);
  if (handle === 'nw' || handle === 'sw' || handle === 'w') { x += dx; w -= dx; }
  if (handle === 'ne' || handle === 'se' || handle === 'e') { w += dx; }
  if (handle === 'nw' || handle === 'ne' || handle === 'n') { y += dy; h -= dy; }
  if (handle === 'sw' || handle === 'se' || handle === 's') { h += dy; }
  return clampFreeRect({ x, y, w, h }, cw, ch, m);
}
// (v4.9.89) One step of a two-finger pinch zoom in the crop
// editor — pure. s is the pinch state the previous move left
// ({ dist, zoom, panX, panY, cx, cy }); p1/p2 are the two current
// touch points in the same units pan uses (client px, the space the
// drag handler already works in). The zoom follows the
// finger-distance ratio, snapped to the slider step (0.05) and
// clamped to the slider's live min/max, and pan moves so the photo
// point under the fingers' midpoint stays put. Pure — tested by
// tests/sidepanel_freeform_test.js.
function pinchStep(s, p1, p2, minZoom, maxZoom) {
  const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  if (!dist || !s.dist || !s.zoom) return s;
  const midX = (p1.x + p2.x) / 2, midY = (p1.y + p2.y) / 2;
  let zoom = s.zoom * (dist / s.dist);
  zoom = Math.round(zoom / 0.05) * 0.05;
  zoom = Math.round(zoom * 100) / 100;
  zoom = Math.max(minZoom, Math.min(maxZoom, zoom));
  const k = zoom / s.zoom;
  const panX = midX - s.cx - k * (midX - s.cx - s.panX);
  const panY = midY - s.cy - k * (midY - s.cy - s.panY);
  return { dist, zoom, panX, panY, cx: s.cx, cy: s.cy };
}
// --- end freeform crop box pure helpers ---

function drawCropCanvas(drawBox = true) {
  const canvas = $('cropCanvas');
  if (!rawImage || !canvas) return;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(canvas.width / 2 + panX, canvas.height / 2 + panY);

  // Fit the ROTATED bounding box into the canvas so a sideways photo is
  // never clipped at the edges.
  const rad = (rotationAngle * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  const boundW = rawImage.width * cos + rawImage.height * sin;
  const boundH = rawImage.width * sin + rawImage.height * cos;
  // (v4.9.86) A slot crop COVERS the frame — the photo fills it edge
  // to edge (drag/zoom to position, like the website's crop), so no
  // black bars are ever baked into a slot photo. An NID crop keeps
  // the fit-inside: the whole document stays visible.
  const fitScale = cropSlotActive()
    ? Math.max(canvas.width / boundW, canvas.height / boundH)
    : Math.min(canvas.width / boundW, canvas.height / boundH);
  const totalScale = fitScale * zoomLevel;
  lastCropFit = { boundW, boundH, fitScale };
  ctx.scale(totalScale, totalScale);
  ctx.rotate(rad);

  ctx.drawImage(rawImage, -rawImage.width / 2, -rawImage.height / 2);
  ctx.restore();
  if (drawBox) drawFreeCropBox();
}

// Freeform box (DOM helpers — the geometry lives in the pure section).
function cropCanvasPoint(clientX, clientY) {
  const canvas = $('cropCanvas');
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height)
  };
}
function freeHandleTol() {
  const canvas = $('cropCanvas');
  if (!canvas) return 14;
  const rect = canvas.getBoundingClientRect();
  return rect.width ? 14 * (canvas.width / rect.width) : 14;
}
// The photo's drawn bounds in canvas px — what the Freeform box starts as.
function fittedPhotoRect() {
  const canvas = $('cropCanvas');
  if (!rawImage || !canvas) return null;
  if (!lastCropFit) drawCropCanvas();
  if (!lastCropFit) return null;
  const w = lastCropFit.boundW * lastCropFit.fitScale * zoomLevel;
  const h = lastCropFit.boundH * lastCropFit.fitScale * zoomLevel;
  return clampFreeRect({
    x: canvas.width / 2 + panX - w / 2,
    y: canvas.height / 2 + panY - h / 2,
    w, h
  }, canvas.width, canvas.height, 20);
}
function initFreeCropBox() {
  if (cropRatio !== 'free') return;
  freeCropRect = fittedPhotoRect();
}
function drawFreeCropBox() {
  const canvas = $('cropCanvas');
  if (cropRatio !== 'free' || !freeCropRect || !canvas) return;
  const ctx = canvas.getContext('2d');
  const r = freeCropRect;
  // Dim everything outside the box, so the selection reads clearly.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, canvas.width, r.y);
  ctx.fillRect(0, r.y + r.h, canvas.width, canvas.height - (r.y + r.h));
  ctx.fillRect(0, r.y, r.x, r.h);
  ctx.fillRect(r.x + r.w, r.y, canvas.width - (r.x + r.w), r.h);
  // White border + corner/edge handles. Handles are sized in display px
  // so they stay grabbable however the canvas is shown.
  const disp = canvas.getBoundingClientRect();
  const scale = disp.width ? canvas.width / disp.width : 1;
  const hs = 11 * scale; // handle half-size (~11 display px)
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  const pts = [
    [r.x, r.y], [r.x + r.w / 2, r.y], [r.x + r.w, r.y],
    [r.x, r.y + r.h / 2], [r.x + r.w, r.y + r.h / 2],
    [r.x, r.y + r.h], [r.x + r.w / 2, r.y + r.h], [r.x + r.w, r.y + r.h]
  ];
  pts.forEach(([px, py]) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px - hs, py - hs, hs * 2, hs * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px - hs, py - hs, hs * 2, hs * 2);
  });
}
// In Free mode Apply saves exactly the boxed region, not the whole canvas.
// The white box outline and handles are drawn on this same canvas while
// editing — so redraw the photo WITHOUT them first, or the box gets baked
// into the saved photo as a white border.
function freeRegionDataUrl(canvas) {
  // (v4.9.86) A slot crop renders from the original at the slot's
  // output size — never from the 900 px display canvas.
  if (cropSlotActive()) {
    const b64 = slotCropDataUrl();
    if (b64) return b64;
  }
  const r = freeCropRect;
  drawCropCanvas(false); // clean redraw: photo only, no box, no handles
  const out = document.createElement('canvas');
  out.width = Math.max(1, Math.round(r.w));
  out.height = Math.max(1, Math.round(r.h));
  const ctx = out.getContext('2d');
  ctx.drawImage(canvas, r.x, r.y, r.w, r.h, 0, 0, out.width, out.height);
  return out.toDataURL('image/jpeg', 0.85).split(',')[1];
}

// (v4.9.86) Render the current slot crop from the ORIGINAL image,
// once, at the website's output size (180×200 / 200×80 / 600×400) —
// the same transform the editor shows (cover fit, pan, zoom, 90°
// rotation), so what you see is what you save: no re-encode of the
// display canvas, no black bars, and the small output fits the
// 200 KB cap at quality 0.85, so compressBase64ToLimit() becomes a
// no-op — exactly like the site. Freeform uses the boxed region,
// mapped through the same transform. Returns null when no slot is
// open (or the editor has no photo yet); the caller falls back to
// the old display-canvas save.
function slotCropDataUrl() {
  const slot = activePhotoSlot || (activeCropItem && activeCropItem.slot);
  const size = slot ? photoSlotOutputSize(slot) : null;
  const canvas = $('cropCanvas');
  if (!size || !rawImage || !canvas) return null;
  const out = document.createElement('canvas');
  out.width = size.w; out.height = size.h;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size.w, size.h);
  const rad = (rotationAngle * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
  const boundW = rawImage.width * cos + rawImage.height * sin;
  const boundH = rawImage.width * sin + rawImage.height * cos;
  // Cover fit, exactly as drawCropCanvas shows it.
  const fitScale = Math.max(canvas.width / boundW, canvas.height / boundH);
  const totalScale = fitScale * zoomLevel;
  if (cropRatio === 'free' && freeCropRect) {
    const r = freeCropRect;
    ctx.scale(size.w / r.w, size.h / r.h);
    ctx.translate(-r.x, -r.y);
  } else {
    ctx.scale(size.w / canvas.width, size.h / canvas.height);
  }
  ctx.translate(canvas.width / 2 + panX, canvas.height / 2 + panY);
  ctx.scale(totalScale, totalScale);
  ctx.rotate(rad);
  ctx.drawImage(rawImage, -rawImage.width / 2, -rawImage.height / 2);
  return out.toDataURL('image/jpeg', 0.85).split(',')[1];
}

function detectDocumentInImage(img) {
  // Downscale, greyscale, detect the quad, scale corners back to full size.
  const maxW = 480;
  const scale = Math.min(1, maxW / img.naturalWidth);
  const w = Math.max(2, Math.round(img.naturalWidth * scale));
  const h = Math.max(2, Math.round(img.naturalHeight * scale));
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  }
  const quad = detectDocumentQuad(gray, w, h);
  if (!quad) return null;
  const back = 1 / scale;
  return quad.map((p) => ({ x: p.x * back, y: p.y * back }));
}

function affineFromTriangles(src, dst) {
  // Canvas setTransform (a,b,c,d,e,f) mapping 3 source points to 3 dest points.
  const x1 = src[0].x, y1 = src[0].y, x2 = src[1].x, y2 = src[1].y, x3 = src[2].x, y3 = src[2].y;
  const u1 = dst[0].x, v1 = dst[0].y, u2 = dst[1].x, v2 = dst[1].y, u3 = dst[2].x, v3 = dst[2].y;
  const det = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1);
  if (Math.abs(det) < 1e-6) return null;
  const a = ((u2 - u1) * (y3 - y1) - (u3 - u1) * (y2 - y1)) / det;
  const b = ((v2 - v1) * (y3 - y1) - (v3 - v1) * (y2 - y1)) / det;
  const c = ((u3 - u1) * (x2 - x1) - (u2 - u1) * (x3 - x1)) / det;
  const d = ((v3 - v1) * (x2 - x1) - (v2 - v1) * (x3 - x1)) / det;
  const e = u1 - a * x1 - c * y1;
  const f = v1 - b * x1 - d * y1;
  return [a, b, c, d, e, f];
}

function warpQuadImage(img, quad) {
  // Straighten the detected quad into a rectangle, strip by strip
  // (each strip is near-affine, so 32 strips approximate perspective well).
  const [tl, tr, br, bl] = quad;
  const topLen = Math.hypot(tr.x - tl.x, tr.y - tl.y);
  const botLen = Math.hypot(br.x - bl.x, br.y - bl.y);
  const leftLen = Math.hypot(bl.x - tl.x, bl.y - tl.y);
  const rightLen = Math.hypot(br.x - tr.x, br.y - tr.y);
  const scale = Math.min(1, 1200 / Math.max(topLen, botLen, leftLen, rightLen));
  const W = Math.max(200, Math.round(Math.max(topLen, botLen) * scale));
  const H = Math.max(200, Math.round(Math.max(leftLen, rightLen) * scale));
  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);
  const STRIPS = 32;
  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  for (let i = 0; i < STRIPS; i++) {
    const v0 = i / STRIPS, v1 = (i + 1) / STRIPS;
    const y0 = v0 * H, y1 = v1 * H;
    const p00 = lerp(tl, bl, v0), p10 = lerp(tr, br, v0), p01 = lerp(tl, bl, v1);
    const m = affineFromTriangles(
      [p00, p10, p01],
      [{ x: 0, y: y0 }, { x: W, y: y0 }, { x: 0, y: y1 }]
    );
    if (!m) continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y0, W, y1 - y0 + 0.5);
    ctx.clip();
    ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }
  return out;
}

// Retake button label/icon follows the photo's source: a camera photo
// is retaken with the camera, an upload is replaced by picking a new
// file (Re-upload).
function setRetakeLabel(isCamera) {
  const btn = $('cancelCropBtn');
  if (!btn) return;
  const camIc = btn.querySelector('.retake-ic-cam');
  const upIc = btn.querySelector('.retake-ic-up');
  const label = btn.querySelector('.retake-label');
  if (camIc) camIc.style.display = isCamera ? '' : 'none';
  if (upIc) upIc.style.display = isCamera ? 'none' : '';
  if (label) label.textContent = isCamera ? 'Retake' : 'Re-upload';
  btn.title = isCamera ? 'Retake this photo with the camera' : 'Re-upload a different photo';
}

function updateUndoScanBtn() {
  const btn = $('undoScanBtn');
  if (!btn) return;
  btn.style.display = cropAutoScanned ? '' : 'none';
}

// Undo a wrong auto-crop: put the photo back exactly as it arrived,
// so it can be cropped by hand or scanned again with the Scan button.
function undoAutoScan() {
  if (!cropAutoScanned || !cropOriginalImage) return;
  rawImage = cropOriginalImage;
  cropAutoScanned = false;
  rotationAngle = 0;
  zoomLevel = 1;
  panX = 0;
  panY = 0;
  $('zoomRange').value = 1;
  const canvas = $('cropCanvas');
  applyCropCanvasSize();
  drawCropCanvas();
  updateUndoScanBtn();
  if (cropRatio === 'free') { initFreeCropBox(); drawCropCanvas(); }
  setStatus('Auto-crop undone — the original photo is back. Crop it by hand or tap Scan to try again.', 'ok');
}

async function autoScanCrop(manual) {
  // Upload auto-scan always runs — exactly like v4.6. The Perspective
  // toggle only switches the camera's live detection (outlines + the
  // capture straightening); it never blocks an upload's auto-crop.
  const srcImg = rawImage;
  if (!srcImg) return false;
  try {
    const quad = detectDocumentInImage(srcImg);
    if (!quad) {
      if (manual) setStatus('No document edge found — crop it by hand.', 'err');
      return false;
    }
    const warped = warpQuadImage(srcImg, quad);
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = warped.toDataURL('image/jpeg', 0.82);
    });
    // The user may have moved on (crop queue) while the scan ran.
    if (rawImage !== srcImg) return false;
    rawImage = img;
    cropAutoScanned = true;
    updateUndoScanBtn();
    const canvas = $('cropCanvas');
    canvas.width = warped.width;
    canvas.height = warped.height;
    rotationAngle = 0;
    zoomLevel = 1;
    panX = 0;
    panY = 0;
    $('zoomRange').value = 1;
    drawCropCanvas();
    if (cropRatio === 'free') { initFreeCropBox(); drawCropCanvas(); }
    setStatus('Document detected — auto-cropped.', 'ok');
    return true;
  } catch (_) {
    if (manual) setStatus('Scan failed — crop it by hand.', 'err');
    return false;
  }
}

function updatePerspectiveToggle() {
  for (const id of ['perspectiveToggleBtn', 'perspectiveToggleCamBtn']) {
    const btn = $(id);
    if (!btn) continue;
    btn.style.background = perspectiveEnabled ? '#2563eb' : '#475569';
    if (btn.dataset) btn.dataset.state = perspectiveEnabled ? 'on' : 'off';
    btn.title = perspectiveEnabled ? 'Perspective detection: On — tap to turn off' : 'Perspective detection: Off — tap to turn on';
    const label = btn.querySelector('.persp-state');
    if (label) label.textContent = perspectiveEnabled ? 'On' : 'Off';
  }
}

function togglePerspective() {
  perspectiveEnabled = !perspectiveEnabled;
  try { localStorage.setItem('fc_pro_perspective', perspectiveEnabled ? '1' : '0'); } catch (_) {}
  updatePerspectiveToggle();
  syncPanelCameraDetectTimer();
  if (perspectiveEnabled) {
    setStatus('Perspective detection on.', 'ok');
  } else {
    setStatus('Perspective detection off — no outlines in the camera.');
    drawCameraOverlay(null);
    setCameraHint(frameHintText(), '');
    drawCameraFrame();
  }
}

// Burst toggle (v4.9.76): on = one Capture tap takes BURST_SHOTS
// shots and the picker lets the user choose; off = one tap takes a
// single photo. Same blue/grey paint as the perspective toggle, and
// remembered across sessions like it. Built in JS (no sidepanel.html
// change), next to the perspective toggle in the camera actions row.
// The toggle only affects the NEXT capture — a burst already running
// finishes and shows its picker.
function updateBurstToggle() {
  const btn = $('burstToggleCamBtn');
  if (!btn) return;
  btn.style.background = burstEnabled ? '#2563eb' : '#475569';
  if (btn.dataset) btn.dataset.state = burstEnabled ? 'on' : 'off';
  btn.title = burstEnabled ? 'Burst: On — one tap takes 3 shots, pick the sharpest' : 'Burst: Off — one tap takes a single photo';
  const label = burstToggleLabel || btn.querySelector('.burst-state');
  if (label) label.textContent = burstEnabled ? 'On' : 'Off';
}
function toggleBurst() {
  burstEnabled = !burstEnabled;
  try { localStorage.setItem('fc_pro_burst', burstEnabled ? '1' : '0'); } catch (_) {}
  updateBurstToggle();
  setStatus(burstEnabled ? 'Burst on — one tap takes 3 shots.' : 'Burst off — one tap takes a single photo.', 'ok');
}
function setupBurstToggle() {
  if (burstToggleBuilt) return;
  const perspBtn = $('perspectiveToggleCamBtn');
  if (!perspBtn || !perspBtn.parentNode) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn';
  btn.id = 'burstToggleCamBtn';
  btn.style.cssText = 'background:#2563eb; color:#fff; padding: 8px 10px; font-size:12px; font-weight:600; gap:6px;';
  btn.textContent = 'Burst ';
  const label = document.createElement('span');
  label.className = 'burst-state';
  label.textContent = 'On';
  btn.appendChild(label);
  burstToggleLabel = label;
  btn.addEventListener('click', toggleBurst);
  perspBtn.parentNode.insertBefore(btn, perspBtn.nextSibling);
  burstToggleBuilt = true;
  updateBurstToggle();
}

// (v4.9.86) True while the crop editor holds a form-photo slot
// (fresh capture via activePhotoSlot, or a pulled photo re-crop via
// activeCropItem.slot). NID/BRN crops are never slot crops.
function cropSlotActive() {
  return !!(activePhotoSlot || (activeCropItem && activeCropItem.slot));
}
// (v4.9.86) A re-crop auto-scans only for a non-camera NID photo —
// never for a form-photo slot: a portrait/signature/house photo is
// not a document, and a scan can warp it like one.
function cropAutoScanAllowed(item) {
  return !!item && item.source !== 'camera' && !item.slot;
}
// (v4.9.86) Pick the slot's own crop frame ('slot:image' etc.) —
// never the orientation pick, so the photo fills the frame edge to
// edge. The zoom floor stays 1: at zoom 1 the photo already fills
// the frame, zooming in only crops tighter.
function pickSlotCropRatio(slot) {
  if (!photoSlotDef(slot)) return;
  cropRatio = 'slot:' + slot;
  updateCropRatioButtons();
  const zr = $('zoomRange');
  if (zr) zr.min = '1';
}
// (v4.9.86) Crop-modal controls for a slot crop: hide the FRAME row,
// the Scan button and the perspective toggle — a slot photo is never
// re-framed or scanned as a document. Shown again for every NID crop.
function updateSlotCropControls() {
  const slot = cropSlotActive();
  const row = $('cropRatioRow');
  if (row) row.style.display = slot ? 'none' : '';
  const scan = $('scanCropBtn');
  if (scan) scan.style.display = slot ? 'none' : '';
  const persp = $('perspectiveToggleBtn');
  if (persp) persp.style.display = slot ? 'none' : '';
}

function cropCanvasSize() {
  // (v4.9.86) A slot crop uses the slot's own canvas — same aspect as
  // the website's output, so the frame fits the photo with no bars.
  if (cropRatio && cropRatio.indexOf('slot:') === 0) {
    const s = slotCropCanvasSize(cropRatio.slice(5));
    if (s) return s;
  }
  if (cropRatio === '3:4') return { w: 675, h: 900 };
  if (cropRatio === '4:3') return { w: 900, h: 675 };
  return { w: 900, h: 600 }; // free — the photo as it is
}
function applyCropCanvasSize() {
  const canvas = $('cropCanvas');
  if (!canvas) return;
  const s = cropCanvasSize();
  canvas.width = s.w;
  canvas.height = s.h;
}
function updateCropRatioButtons() {
  const map = { '4:3': 'cropRatio43Btn', '3:4': 'cropRatio34Btn', 'free': 'cropRatioFreeBtn' };
  Object.entries(map).forEach(([ratio, id]) => {
    const btn = $(id);
    if (btn) { btn.style.background = cropRatio === ratio ? '#2563eb' : '#475569'; if (btn.dataset) btn.dataset.state = cropRatio === ratio ? 'on' : 'off'; }
  });
}
function setCropRatio(r) {
  if (!rawImage || cropRatio === r) return;
  // (v4.9.86) A slot crop keeps its own frame — the FRAME row is
  // hidden anyway; ignore any re-pick while a slot is open.
  if (cropSlotActive()) return;
  cropRatio = r;
  updateCropRatioButtons();
  // The frame changed — start from a clean fit (zoom 1, centred).
  zoomLevel = 1; panX = 0; panY = 0;
  const zr = $('zoomRange');
  if (zr) { zr.min = cropRatio === 'free' ? '0.5' : '1'; zr.value = 1; }
  applyCropCanvasSize();
  drawCropCanvas();
  // Entering Free: the box starts as the full photo.
  if (cropRatio === 'free') { initFreeCropBox(); drawCropCanvas(); }
}
function autoPickCropRatio() {
  // Pick the frame that matches the photo: landscape photo → 4:3,
  // portrait photo → 3:4. Free is a manual choice, never auto-picked.
  // In a ratio frame the zoom can never go below 1, so the photo can
  // never shrink below the frame and bake black bars into the save.
  if (!rawImage) return;
  cropRatio = rawImage.width >= rawImage.height ? '4:3' : '3:4';
  updateCropRatioButtons();
  const zr = $('zoomRange');
  if (zr) zr.min = '1';
}

function setupNativeCropper() {
  const canvas = $('cropCanvas');
  const zoomRange = $('zoomRange');
  const rotateBtn = $('rotateCropBtn');
  const rotateLeftBtn = $('rotateLeftCropBtn');
  const scanBtn = $('scanCropBtn');
  const perspBtn = $('perspectiveToggleBtn');

  if (perspBtn) {
    perspBtn.addEventListener('click', togglePerspective);
  }
  updatePerspectiveToggle();

  const ratio43Btn = $('cropRatio43Btn');
  if (ratio43Btn) ratio43Btn.addEventListener('click', () => setCropRatio('4:3'));
  const ratio34Btn = $('cropRatio34Btn');
  if (ratio34Btn) ratio34Btn.addEventListener('click', () => setCropRatio('3:4'));
  const ratioFreeBtn = $('cropRatioFreeBtn');
  if (ratioFreeBtn) ratioFreeBtn.addEventListener('click', () => setCropRatio('free'));
  updateCropRatioButtons();

  if (rotateBtn) {
    rotateBtn.addEventListener('click', () => {
      rotationAngle = (rotationAngle + 90) % 360;
      drawCropCanvas();
    });
  }

  if (rotateLeftBtn) {
    rotateLeftBtn.addEventListener('click', () => {
      rotationAngle = (rotationAngle - 90 + 360) % 360;
      drawCropCanvas();
    });
  }

  if (scanBtn) {
    scanBtn.addEventListener('click', () => { autoScanCrop(true); });
  }

  const undoBtn = $('undoScanBtn');
  if (undoBtn) {
    undoBtn.addEventListener('click', undoAutoScan);
  }
  updateUndoScanBtn();

  if (zoomRange) {
    zoomRange.addEventListener('input', (e) => {
      zoomLevel = parseFloat(e.target.value);
      drawCropCanvas();
    });
  }

  if (canvas) {
    canvas.addEventListener('mousedown', (e) => {
      // Freeform: grabbing a handle resizes the box, grabbing inside it
      // moves it — only a grab outside the box pans the photo.
      if (cropRatio === 'free' && freeCropRect) {
        const p = cropCanvasPoint(e.clientX, e.clientY);
        if (p) {
          const mode = freeRectHandleAt(freeCropRect, p.x, p.y, freeHandleTol());
          if (mode) {
            freeDrag = { mode, startX: p.x, startY: p.y, rect: { ...freeCropRect } };
            return;
          }
        }
      }
      isDragging = true;
      startX = e.clientX - panX;
      startY = e.clientY - panY;
    });

    window.addEventListener('mousemove', (e) => {
      if (freeDrag) {
        const p = cropCanvasPoint(e.clientX, e.clientY);
        const cv = $('cropCanvas');
        if (p && cv) {
          freeCropRect = resizeFreeRect(freeDrag.rect, freeDrag.mode, p.x - freeDrag.startX, p.y - freeDrag.startY, cv.width, cv.height);
          drawCropCanvas();
        }
        return;
      }
      if (!isDragging) return;
      panX = e.clientX - startX;
      panY = e.clientY - startY;
      drawCropCanvas();
    });

    window.addEventListener('mouseup', () => { isDragging = false; freeDrag = null; });

    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        // (v4.9.89) Two-finger pinch: take over the gesture — cancel
        // any one-finger drag and track the finger distance from here.
        // The camera is out of scope: this is the crop canvas only.
        e.preventDefault();
        isDragging = false;
        freeDrag = null;
        const r = canvas.getBoundingClientRect();
        pinchStart = {
          dist: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY),
          zoom: zoomLevel,
          panX, panY,
          cx: r.left + r.width / 2, cy: r.top + r.height / 2
        };
        return;
      }
      if (e.touches.length === 1) {
        e.preventDefault();
        if (cropRatio === 'free' && freeCropRect) {
          const p = cropCanvasPoint(e.touches[0].clientX, e.touches[0].clientY);
          if (p) {
            const mode = freeRectHandleAt(freeCropRect, p.x, p.y, freeHandleTol());
            if (mode) {
              freeDrag = { mode, startX: p.x, startY: p.y, rect: { ...freeCropRect } };
              return;
            }
          }
        }
        isDragging = true;
        startX = e.touches[0].clientX - panX;
        startY = e.touches[0].clientY - panY;
      }
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
      if (pinchStart && e.touches.length === 2) {
        // (v4.9.89) Pinch zoom: two fingers drive the same zoom the
        // slider uses (clamped to the slider's live min/max), so
        // slider, buttons and pinch never disagree — and the slider
        // value follows, so the two always show the same zoom.
        e.preventDefault();
        const zr = $('zoomRange');
        const minZ = zr ? (parseFloat(zr.min) || 0.5) : 0.5;
        const maxZ = zr ? (parseFloat(zr.max) || 3.5) : 3.5;
        const next = pinchStep(pinchStart,
          { x: e.touches[0].clientX, y: e.touches[0].clientY },
          { x: e.touches[1].clientX, y: e.touches[1].clientY },
          minZ, maxZ);
        pinchStart = next;
        zoomLevel = next.zoom;
        panX = next.panX;
        panY = next.panY;
        if (zr) zr.value = zoomLevel;
        drawCropCanvas();
        return;
      }
      if (freeDrag && e.touches.length === 1) {
        const p = cropCanvasPoint(e.touches[0].clientX, e.touches[0].clientY);
        const cv = $('cropCanvas');
        if (p && cv) {
          freeCropRect = resizeFreeRect(freeDrag.rect, freeDrag.mode, p.x - freeDrag.startX, p.y - freeDrag.startY, cv.width, cv.height);
          drawCropCanvas();
        }
        return;
      }
      if (!isDragging || e.touches.length !== 1) return;
      panX = e.touches[0].clientX - startX;
      panY = e.touches[0].clientY - startY;
      drawCropCanvas();
    }, { passive: false }); // (v4.9.89) not passive: the pinch branch above must preventDefault, or the page itself pinch-zooms/scrolls while pinching the photo. The one-finger path never prevents default, so it behaves exactly as before.

    window.addEventListener('touchend', (e) => {
      if (pinchStart) {
        // (v4.9.89) Pinch over: with two fingers left (a third finger
        // came and went), re-baseline from the two that remain so the
        // next move does not jump; with one finger left, hand the drag
        // back to it from its current spot, so the photo does not jump.
        if (e.touches.length === 2) {
          const cv = $('cropCanvas');
          const r = cv ? cv.getBoundingClientRect() : null;
          pinchStart = {
            dist: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY),
            zoom: zoomLevel,
            panX, panY,
            cx: r ? r.left + r.width / 2 : 0, cy: r ? r.top + r.height / 2 : 0
          };
        } else if (e.touches.length === 1) {
          pinchStart = null;
          isDragging = true;
          startX = e.touches[0].clientX - panX;
          startY = e.touches[0].clientY - panY;
        } else {
          pinchStart = null;
          isDragging = false;
          freeDrag = null;
        }
        return;
      }
      isDragging = false; freeDrag = null;
    });
    window.addEventListener('touchcancel', () => { pinchStart = null; isDragging = false; freeDrag = null; });

    // (v4.9.89) iOS Safari: stop its own pinch-zoom gesture on the
    // crop canvas (the CSS touch-action: none already covers modern
    // browsers; this is the belt for older Safari).
    canvas.addEventListener('gesturestart', (e) => e.preventDefault());
    canvas.addEventListener('gesturechange', (e) => e.preventDefault());
  }

  $('cancelCropBtn').addEventListener('click', () => {
    $('cropModal').classList.remove('open');
    // Real Retake: discard this shot and take a fresh one in its place.
    // Camera photo → the camera opens; Capture replaces THIS photo.
    // Upload photo → pick a replacement file instead (Re-upload).
    // Cancelling keeps the old photo exactly as it was.
    const item = activeCropItem;
    const cat = (item && itemCategory(item)) || activeCategory || 'head';
    const isCamera = !!item && item.source === 'camera';
    // (v4.9.82) A form-photo crop cancels back to a retake of that
    // slot — camera or file picker, same as it was taken. Cancelling
    // keeps the old photo exactly as it was.
    const photoSlot = (item && item.slot) || activePhotoSlot;
    const photoSource = (item && item.slot) ? (item.source || 'camera') : (activePhotoSource || 'camera');
    activeCropItem = null;
    activeCategory = null;
    activePhotoSlot = null;
    activePhotoSource = null;
    if (photoSlot) {
      if (photoSource === 'camera') openPhotoSlotCamera(photoSlot);
      else openPhotoSlotUpload(photoSlot);
      return;
    }
    if (item && itemCategory(item)) retakeItem = item;
    if (isCamera) {
      openPanelCamera(cat);
      return;
    }
    const input = $(cat === 'head' ? 'headUpload' : 'otherUpload');
    if (input) {
      // Picker dismissed without a file: the re-upload is abandoned, so
      // the old photo must not be replaced by a later unrelated upload.
      input.addEventListener('cancel', () => { retakeItem = null; }, { once: true });
      input.click();
    } else {
      openCameraFileInput(cat);
    }
  });

  $('saveCropBtn').addEventListener('click', async () => {
    const canvas = $('cropCanvas');
    if (!canvas) return;
    // (v4.9.94) Disable Auto-Fill while a crop save is pending: the
    // modal closes below before the async compress finishes, and an
    // Auto-Fill clicked in that window sends a payload without the
    // new photo. Re-enabled in the finally at the end of this
    // handler, always — including on error.
    $('autofillBtn').disabled = true; { const rb=$('requestBtn'); if(rb) rb.disabled=true; }
    try {
    // (v4.9.86) A slot crop renders once from the original at the
    // site's output size — no re-encode of the display canvas, no
    // black bars, no quality drop. Any other crop keeps the old
    // display-canvas save.
    const slotB64 = cropSlotActive() ? slotCropDataUrl() : null;
    const b64 = slotB64 || ((cropRatio === 'free' && freeCropRect)
      ? freeRegionDataUrl(canvas)
      : canvas.toDataURL('image/jpeg', 0.85).split(',')[1]);
    $('cropModal').classList.remove('open');

    if (activeCropItem) {
      const croppedItem = activeCropItem;
      activeCropItem = null; // claim it before the async downscale, so a tap during the wait can't steal it
      activePhotoSlot = null;
      activePhotoSource = null;
      // (v4.9.82) A form photo (pulledImages entry) keeps its bytes in
      // dataUrl, not base64 — and its pre-crop original in
      // originalDataUrl, so a re-crop starts from the original. The
      // cropped photo is compressed to the site's size limit for the
      // slot before it is stored.
      if (croppedItem.slot) {
        if (!croppedItem.originalDataUrl) croppedItem.originalDataUrl = croppedItem.dataUrl;
        croppedItem.dataUrl = 'data:image/jpeg;base64,' + await compressBase64ToLimit(b64, photoSlotMaxBytes(croppedItem.slot));
        // (v4.9.94) A re-crop is a deliberate edit of a camera/upload
        // photo — mark it to replace the form's photo on Auto-Fill,
        // even when the entry was restored from an old export/session
        // without the flag. A re-cropped pulled photo keeps its flag
        // (unset): it is the form's own photo.
        if (croppedItem.captured || croppedItem.source === 'camera' || croppedItem.source === 'upload') croppedItem.replace = true;
        renderPulledImages();
      } else {
        // Keep the original (first crop only) so a crop you didn't like can
        // be re-done from the original or undone — the true original is
        // never lost. Later crops never overwrite it.
        if (!croppedItem.originalBase64) {
          croppedItem.originalBase64 = await downscaleBase64(croppedItem.base64);
        }
        croppedItem.base64 = b64;
        renderPreviews('head');
        renderPreviews('other');
      }
      saveSessionState();

      // Cropping queue: advance to the next photo. Otherwise Apply just
      // returns to the list — no preview pops open after a crop.
      if (cropQueue.length) {
        setStatus(`Cropped ${cropQueueTotal - cropQueue.length} of ${cropQueueTotal}.`, 'ok');
        openNextQueuedCrop();
      } else {
        setStatus('Image cropped and updated.', 'ok');
      }
    } else if (activePhotoSlot) {
      // (v4.9.82) A fresh form-photo capture: compress to the site's
      // size limit for the slot, then store it in pulledImages — never
      // in the NID/BRN lists. Replacing a pulled photo marks it so
      // Auto-Fill uploads it over the form's photo.
      const slot = activePhotoSlot;
      const source = activePhotoSource || 'camera';
      activePhotoSlot = null;
      activePhotoSource = null;
      const fitted = await compressBase64ToLimit(b64, photoSlotMaxBytes(slot));
      setPulledPhoto(slot, fitted, source);
      const def = photoSlotDef(slot);
      setStatus(`${def ? def.name : 'Photo'} saved — ready for Auto-Fill.`, 'ok');
    } else if (activeCategory) {
      // Single upload (or retake via the file picker): the photo is only
      // added when Apply Crop is tapped. A retake replaces the old photo
      // instead of adding a new one.
      const cat = activeCategory;
      const replacing = retakeItem;
      retakeItem = null;
      activeCategory = null;
      if (replacing) {
        replacing.base64 = b64;
        replacing.name = activeCropName || replacing.name;
        replacing.originalBase64 = null; // the old original belongs to the old shot
        replacing.source = 'upload';
        renderPreviews(itemCategory(replacing));
        saveSessionState();
        if (cropQueue.length) {
          setStatus(`Cropped ${cropQueueTotal - cropQueue.length} of ${cropQueueTotal}.`, 'ok');
          openNextQueuedCrop();
        } else {
          setStatus('Photo retaken.', 'ok');
        }
      } else {
        // First crop of a fresh upload: the photo isn't in the list yet,
        // so keep the uploaded original (downscaled) alongside the crop —
        // otherwise this first crop could never be undone or re-done.
        const origB64 = rawImage && rawImage.src ? rawImage.src.split(',')[1] : '';
        const item = { id: nextId++, base64: b64, name: activeCropName || 'Cropped_Photo.jpg', relation: 'Auto', boundRef: null, boundRefs: [], source: 'upload' };
        if (origB64 && origB64 !== b64) item.originalBase64 = await downscaleBase64(origB64);
        state[cat].push(item);
        renderPreviews(cat);
        saveSessionState();
        setStatus('Cropped photo added.', 'ok');
      }
    }
    } finally {
      $('autofillBtn').disabled = false; { const rb=$('requestBtn'); if(rb) rb.disabled=false; }
    }
  });
}

function buildPrompt() {
  const allowedRelations = RELATION_OPTIONS.filter((r) => r.id !== null).map((r) => `"${r.value}"`).join(', ');
  return `Extract Bangladeshi NID and Birth Registration (BRN) data from the provided images into strict JSON.

IMAGE TRACKING RULE:
- Each uploaded image has a tag from the IMAGE TAG MAPPING above (S1_1, S1_2, ... for Section 1; S2_1, ... for Section 2). Put the exact tag(s) of the image(s) each person was read from in that person's "source_images" array — never invent a tag that is not in the mapping.

MULTI-CARD / MULTI-PERSON SINGLE IMAGE RULE:
- A single uploaded photo may contain TWO OR MORE NID/BRN cards side-by-side or stacked (for example, Husband and Wife in one photo, or multiple children in one photo, or Front + Back of an NID card).
- Extract EVERY person visible in each image as a separate record, and assign the same image tag (e.g., "S1_1") to the "source_images" array of EACH person found in that image!

RELATION RULE:
- Do NOT return any gender field. Gender is derived by the panel from relation.
- For children in Section 2 where Specified Relation is "Auto", set "relation": "Son" for boys (মোঃ, MD.) or "relation": "Daughter" for girls (মোছাঃ, MST., খাতুন, বেগম).

INTELLIGENT DOCUMENT DETECTION ('doc_type'):
- Birth Certificates ("জন্ম নিবন্ধন সনদ", "Birth Registration Certificate", 17 digits) -> "doc_type": "BRN". Extract ONLY Date of Birth (জন্ম তারিখ), ignore Registration/Issuance dates.
- National ID Cards ("জাতীয় পরিচয়পত্র", "National ID Card", 10/13/17 digits) -> "doc_type": "NID".

STRICT NAME EXTRACTION & CROSS-VERIFICATION RULES:
1. NEVER READ FROM SIGNATURE: Extract 'name_bn' and 'name_en' ONLY from the printed "নাম:" and "Name:" text fields.
2. EXACT NAME COPY: Copy every name character-for-character exactly as printed on the card, including every space, dot and punctuation mark. This applies to 'name_bn', 'name_en', 'father_name_bn', 'father_name_en', 'mother_name_bn' and 'mother_name_en' for the head and every family member. Do not add or remove a space after MD./MST./Mst. or between name parts: if the card prints "MD.APTAB" with no space, return "MD.APTAB", never "MD. APTAB"; if the card prints a space, keep that space. Do not normalize, correct or respell any name, even if the printed spelling looks wrong.
3. PARENTS' ENGLISH NAMES (HEAD ONLY): For 'head' ONLY, phonetically transliterate Bengali father and mother names into uppercase English letters ("মোঃ" -> "MD.", "মোছাঃ" -> "MST.").
4. PRIMARY APPLICANT (WIFE = 'head'): The female cardholder in Section 1 MUST be assigned as 'head'. The Husband MUST be the FIRST item in 'family_members' ("relation": "Husband").
5. All numbers (NID, BRN, DOB) must use English digits (0-9). All dates ('dob') MUST be formatted strictly as DD-MM-YYYY.
6. PROFESSION ALIAS: Only when a document explicitly proves it, set "profession_alias" to "mpo_teacher" for এমপিওভুক্ত/MPO Teacher, "government_teacher" for সরকারি/Government Teacher, or "private_non_mpo_teacher" for বেসরকারি (নন-এমপিও)/Private (Non-MPO) Teacher. Ambiguous "Teacher" or "শিক্ষক" alone MUST stay blank; never guess MPO/Government/Private.

JSON SCHEMA:
{
  "head": {
    "doc_type": "NID", "name_bn": "", "name_en": "", "father_name_bn": "", "father_name_en": "", "mother_name_bn": "", "mother_name_en": "", "nid": "", "dob": "DD-MM-YYYY", "profession_alias": "", "source_images": ["S1_1"]
  },
  "family_members": [
    {
      "relation": "Husband", "doc_type": "NID", "name_bn": "", "name_en": "", "father_name_bn": "", "mother_name_bn": "", "nid_or_brn": "", "dob": "DD-MM-YYYY", "is_disabled": 0, "profession_alias": "", "source_images": ["S1_1"]
    }
  ]
}`;
}

// Find a previous record's benefit values for a member (by NID, else by
// name) so a hand-set Yes survives a re-extract that omits these fields.
function prevMemberBenefit(prev, nidOrBrn, nameBn, nameEn) {
  if (!prev || !Array.isArray(prev.family_members)) return null;
  const id = String(nidOrBrn || '').trim();
  const nb = String(nameBn || '').trim();
  const ne = String(nameEn || '').trim();
  const found = prev.family_members.find((p) => {
    if (id && String(p.nid_or_brn || '').trim() === id) return true;
    if (nb && String(p.name_bn || '').trim() === nb) return true;
    if (ne && String(p.name_en || '').trim() === ne) return true;
    return false;
  });
  return found || null;
}

// Same-person check for benefit inheritance (v4.9.49): two IDs are
// the same person only when both are non-empty and equal after
// digit normalisation. A name alone never proves it.
function samePersonId(a, b) {
  const x = toEnglishDigits(String(a || '')).replace(/\s+/g, '');
  const y = toEnglishDigits(String(b || '')).replace(/\s+/g, '');
  return x.length > 0 && x === y;
}

// Previous benefit values for a member, matched by NID/BRN only
// (v4.9.49) — never by name, so a Yes cannot bleed into a different
// person who happens to share the name (or into a different family
// extracted in the same tab).
function prevMemberBenefitById(prev, nidOrBrn) {
  // (v4.9.239) Prev lookup crosses roles: the same person may have
  // been head in prev and a member now (or the reverse) — proof
  // and benefit state follow the person, never the role slot.
  const want = toEnglishDigits(String(nidOrBrn || '')).replace(/\s+/g, '');
  if (!want || !prev) return null;
  const people = [];
  if (prev.head) people.push(prev.head);
  if (Array.isArray(prev.family_members)) people.push(...prev.family_members);
  for (const m of people) {
    const id = toEnglishDigits(String(m?.nid_or_brn || m?.nid || m?.brn_id || '')).replace(/\s+/g, '');
    if (id && id === want) return m;
  }
  return null;
}

function normalizeOutput(raw, preserveOrder = false, prev = null, normOpts = null) {
  const s = (v) => (v == null ? '' : String(v).trim());
  const legacyId = (v, opts) => (typeof optionIdFromLabel === 'function' ? optionIdFromLabel(v, opts) : Number(v));
  const legacyIds = (arr, opts) => {
    const raw = Array.isArray(arr) ? arr : normalizeFacilityIds(arr);
    return raw.map((v) => {
      if (v && typeof v === 'object') {
        const inner = v.id ?? v.value ?? v.facility_id ?? v.card_id ?? v.lookup_id
          ?? v.name_en ?? v.name_bn ?? v.name ?? v.label;
        return legacyId(inner, opts);
      }
      return legacyId(v, opts);
    }).filter((v) => !Number.isNaN(v) && Number(v) > 0);
  };
  const literacyOpts = typeof LITERACY_LABELS !== 'undefined' ? Object.entries(LITERACY_LABELS).map(([id, label]) => ({ id: Number(id), label })) : null;
  // Student flag (v4.9.78): a Pull / Import / session restore carries
  // the form's own flag values, so any hand-set marks from the
  // previous session are stale — clear them (the values themselves
  // are kept by the branches below).
  if (preserveOrder) studentFlagHandSet.clear();
  const h = raw?.head || {};
  const headDob = normalizeDob(h.dob);
  // 13-digit old NID -> 17 digits with the birth year (v4.9.47); a
  // wrong-length ID stays as typed and the card warns about it.
  // (v4.9.87) Tolerant read: a head record that came from a member
  // role may still carry `nid_or_brn` (makeMemberHead translates the
  // key, but a record saved / imported before the fix may not) — read
  // either key, never let a wrong-key record destroy the NID on
  // rebuild. The canonical output key stays `nid`.
  const headIdRaw = s(h.nid) || s(h.nid_or_brn) || s(h.brn_id);
  const cleanHeadId = checkIdNumber(headIdRaw, headDob, h.doc_type).value;
  // Remember a converted 13-digit NID (v4.9.49): this 17-digit value
  // is an NID, so the manual 17-digit rule must not flip it to BRN.
  if (toEnglishDigits(headIdRaw).replace(/\s+/g, '').length === 13 && cleanHeadId && cleanHeadId.length === 17) converted13NidValues.add(cleanHeadId);
  const headGender = inferGender('Wife', preserveOrder ? (h.gender || h.gender_id || 'Female') : null, h.name_en, h.name_bn);
  const headAge = calculateAgeYears(headDob);

  const head = {
    // A 13-digit number is always an old NID (a BRN is 17 digits), so
    // a converted 13-digit ID stays NID even though it is 17 digits now.
    doc_type: (toEnglishDigits(headIdRaw).replace(/\s+/g, '').length === 13
      && String(h.doc_type || '').toUpperCase().trim() !== 'BRN') ? 'NID' : inferDocType(cleanHeadId, h.doc_type),
    doc_type_hand_picked: h.doc_type_hand_picked === true,
    doc_type_hand_value: h.doc_type_hand_value || '',
    gender: headGender,
    gender_id: GENDER_ID_MAP[headGender] || 2,
    religion: (typeof canonicalReligionName === 'function' ? canonicalReligionName(h.religion || h.religion_id) : s(h.religion)) || 'Islam',
    religion_id: RELIGION_ID_MAP[(typeof canonicalReligionName === 'function' ? canonicalReligionName(h.religion || h.religion_id) : s(h.religion))] || 1,
    name_bn: isDigitsOnlyName(h.name_bn) ? '' : stripLatinLetters(s(h.name_bn)),
    name_en: stripNonEnglishName(formatEnglishName(h.name_en)),
    father_name_bn: isDigitsOnlyName(h.father_name_bn) ? '' : stripLatinLetters(s(h.father_name_bn)),
    father_name_en: stripNonEnglishName(formatEnglishName(h.father_name_en)),
    mother_name_bn: isDigitsOnlyName(h.mother_name_bn) ? '' : stripLatinLetters(s(h.mother_name_bn)),
    mother_name_en: stripNonEnglishName(formatEnglishName(h.mother_name_en)),
    nid: cleanHeadId,
    dob: headDob,
    age: headAge,
    source_images: Array.isArray(h.source_images) ? h.source_images : []
  };
  // An explicit education pick lives on the head record — keep it
  // through rebuilds, or a session restore drops it.
  if (h.education_status_id !== undefined && h.education_status_id !== null && String(h.education_status_id).trim() !== '') {
    head.education_status_id = legacyId(h.education_status_id, typeof EDUCATION_OPTIONS !== 'undefined' ? EDUCATION_OPTIONS : null);
  }
  // Profession (v4.9.167): resolve BOTH head ids from every source —
  // raw profession / profession_id / head-row livelihood (Pull,
  // Import, session), then head_options, then a pending correction,
  // then the SAME person's previous pick (never another family's).
  // syncHeadProfession validates, rescues cross-list ids, and
  // derives/defaults so the head profession is never missing.
  {
    const prevHeadId0 = prev && prev.head ? (prev.head.nid || prev.head.nid_or_brn) : '';
    const sameHead0 = !!(prev && prev.head && samePersonId(cleanHeadId, prevHeadId0));
    const optProf = raw?.form_defaults?.head_options?.profession;
    const corrProf = raw?.corrections?.head?.profession;
    const prevHeadPerson = prevMemberBenefitById(prev, cleanHeadId);
    const corrAliasPresent = !!(raw?.corrections?.head
      && Object.prototype.hasOwnProperty.call(raw.corrections.head, 'profession_alias'));
    const rawHeadAlias = corrAliasPresent ? raw.corrections.head.profession_alias
      : (h.profession_alias ?? h.profession ?? h.livelihood_profession_id
        ?? raw?.form_defaults?.head_options?.profession_alias);
    const rawHeadProfessionPresent = [h.profession, h.profession_id, optProf, corrProf]
      .some((v) => v !== undefined && v !== null && String(v).trim() !== '');
    const rawHeadLivelihoodPresent = h.livelihood_profession_id !== undefined
      && h.livelihood_profession_id !== null && String(h.livelihood_profession_id).trim() !== '';
    head.profession = h.profession !== undefined && h.profession !== null && String(h.profession).trim() !== '' ? h.profession
      : (h.profession_id !== undefined && h.profession_id !== null && String(h.profession_id).trim() !== '' ? h.profession_id
      : (optProf !== undefined && optProf !== null && String(optProf).trim() !== '' ? optProf
      : (corrProf !== undefined && corrProf !== null && String(corrProf).trim() !== '' ? corrProf
      : (sameHead0 ? prev.head.profession : undefined))));
    head.livelihood_profession_id = h.livelihood_profession_id !== undefined && h.livelihood_profession_id !== null && String(h.livelihood_profession_id).trim() !== ''
      ? h.livelihood_profession_id
      : (sameHead0 ? prev.head.livelihood_profession_id : undefined);
    if (head.profession !== undefined && head.profession !== null && String(head.profession).trim() !== '') { const hp = legacyId(head.profession, typeof PROFESSION_OPTIONS !== 'undefined' ? PROFESSION_OPTIONS : null); head.profession = Number.isNaN(hp) ? legacyId(head.profession, typeof LIVELIHOOD_OPTIONS !== 'undefined' ? LIVELIHOOD_OPTIONS : null) : hp; }
    if (head.livelihood_profession_id !== undefined && head.livelihood_profession_id !== null && String(head.livelihood_profession_id).trim() !== '') { const hl = legacyId(head.livelihood_profession_id, typeof LIVELIHOOD_OPTIONS !== 'undefined' ? LIVELIHOOD_OPTIONS : null); head.livelihood_profession_id = Number.isNaN(hl) ? legacyId(head.livelihood_profession_id, typeof PROFESSION_OPTIONS !== 'undefined' ? PROFESSION_OPTIONS : null) : hl; }
    const resolvedHeadAlias = corrAliasPresent && !normalizeProfessionAlias(rawHeadAlias)
      ? '' : resolveProfessionAlias(rawHeadAlias, prevHeadPerson && prevHeadPerson.profession_alias, head, true, {
        preserveOrder, source: normOpts && normOpts.source,
        rawProfessionPresent: rawHeadProfessionPresent,
        rawLivelihoodPresent: rawHeadLivelihoodPresent
      });
    if (resolvedHeadAlias) head.profession_alias = resolvedHeadAlias;
    else delete head.profession_alias;
    syncHeadProfession(head);
  }
  if (h.marital_status !== undefined && h.marital_status !== null && String(h.marital_status).trim() !== '') {
    head.marital_status = maritalIdForGender(legacyId(h.marital_status, typeof MARITAL_OPTIONS !== 'undefined' ? MARITAL_OPTIONS : null), head.gender || h.gender);
    head.maritial_status_id = head.marital_status;
  } else if (prev && prev.head && prev.head.marital_status !== undefined && prev.head.marital_status !== null && String(prev.head.marital_status).trim() !== '') {
    head.marital_status = legacyId(prev.head.marital_status, typeof MARITAL_OPTIONS !== 'undefined' ? MARITAL_OPTIONS : null);
    head.maritial_status_id = head.marital_status;
  } else if (h.maritial_status_id !== undefined && h.maritial_status_id !== null && String(h.maritial_status_id).trim() !== '') {
    head.marital_status = legacyId(h.maritial_status_id, typeof MARITAL_OPTIONS !== 'undefined' ? MARITAL_OPTIONS : null);
    head.maritial_status_id = head.marital_status;
  }
  // Student flag (v4.9.78): the profession drives it — Student (106)
  // => Yes at any age, so a hand-picked 25+ student still gets Yes.
  // A value the user typed on the card wins; a pulled value wins too;
  // otherwise the age rule (6-24 => Yes, 0-5 => No). The injector's
  // head member row reads it from this record (targetMemberList[0]).
  // (v4.9.80) An explicitly non-Student profession re-derives the flag
  // to No — a stale Yes (AI-derived from age, or carried over from a
  // previous session) must not survive the rebuild. A hand-picked flag
  // still wins, and a Pull/Import/restore (preserveOrder) keeps the
  // form's own value: the record the form holds IS the hand value then.
  const headProfSet = head.profession !== undefined && head.profession !== null && String(head.profession).trim() !== '';
  if (!preserveOrder && headProfSet && Number(head.profession) !== 106 && !studentFlagHandSet.has('head')) {
    head.is_currently_student = 0;
  } else if (h.is_currently_student !== undefined && h.is_currently_student !== null && String(h.is_currently_student).trim() !== '') {
    head.is_currently_student = Number(h.is_currently_student);
  } else if (Number(head.profession) === 106) {
    head.is_currently_student = 1;
  } else if (prev && prev.head && prev.head.is_currently_student !== undefined && prev.head.is_currently_student !== null && String(prev.head.is_currently_student).trim() !== '') {
    head.is_currently_student = Number(prev.head.is_currently_student);
  } else {
    head.is_currently_student = studentFlagForRecord(head, true);
  }
  // Benefit (v4.9.36, v4.9.49): the head's SSNP / card / DSS, same as
  // a member. Default is No (0) — the user asked for No as the
  // default, Auto-Fill fills No, and a family that has a benefit sets
  // it by hand. The AI never returns these fields, so after an AI
  // extract they come only from the previous record — and only for the
  // SAME person (matched by NID/BRN): prev may be a different family
  // extracted in the same tab, and a Yes must never bleed across
  // families. A Pull / import / session payload (preserveOrder) carries
  // the form's own values, so those are taken as-is. A Halnagad
  // beneficiary is set to Yes after this runs.
  const headPrev = prevMemberBenefitById(prev, cleanHeadId);
  const headSamePerson = !!headPrev;
  // Household carry (v4.9.81): the head's HOUSEHOLD fields (phone,
  // MFS, bank, address, nominee, program counts, PMT answers/picks)
  // may also come from a previous record whose head has NO NID yet —
  // a blank in-progress form the user typed into while the AI worked.
  // They are blocked only when the previous head has a DIFFERENT
  // non-empty NID (a different family), so nothing bleeds across
  // families. The AI never returns these fields, so raw has no value
  // and prev should win. Person-level fields (SSNP/card/DSS,
  // disability/health, income, student flag) keep the strict
  // same-person headPrev above — those are about the person, not the
  // household.
  const prevHeadId = toEnglishDigits(String(prev?.head?.nid || prev?.head?.nid_or_brn || '')).replace(/\s+/g, '');
  const headHouseholdPrev = (prev && prev.head && (!prevHeadId || samePersonId(cleanHeadId, prevHeadId))) ? prev.head : null;
  // Annual income (v4.9.75): the head card never had an income row,
  // so every old record carries 0 — a 0 only counts as a real income
  // for a 0-value head profession (Housewife/Student/Unemployed/
  // Others). Otherwise a real non-zero income wins, then the same
  // person's previous income, then the rolled guess from the head
  // profession table (incomeGuessForHeadProfession). A rolled guess
  // is stored as the income, so it sticks on the next Extract.
  const headIncRaw = h.estimate_annual_income;
  const headIncKnown = headIncRaw !== undefined && headIncRaw !== null && String(headIncRaw).trim() !== '' && Number(headIncRaw) !== 0;
  const headPrevIncKnown = !!(headPrev && headPrev.estimate_annual_income !== undefined && headPrev.estimate_annual_income !== null && String(headPrev.estimate_annual_income).trim() !== '' && Number(headPrev.estimate_annual_income) !== 0);
  if ((headIncKnown && h.income_explicit === true)
      || (!headIncKnown && headPrevIncKnown && headPrev.income_explicit === true)) {
    head.income_explicit = true;
  }
  const headAliasMid = professionAliasIncomeMid(head);
  const headStaleGenericGuess = (value) => !!headAliasMid
    && !(normOpts && normOpts.source === 'pull')
    && head.income_explicit !== true
    && !isGuessedIncome(Number(value), headAliasMid)
    && [incomeForHeadProfession(head.profession), LEGACY_HEAD_PROFESSION_INCOME[Number(head.profession)] || 0,
      incomeForProfession(head.livelihood_profession_id), LEGACY_PROFESSION_INCOME[Number(head.livelihood_profession_id)] || 0]
      .some((mid) => mid > 0 && isGuessedIncome(Number(value), mid));
  if (headIncKnown && !headStaleGenericGuess(headIncRaw)) {
    head.estimate_annual_income = Number(headIncRaw);
  } else if (!headIncKnown && headPrevIncKnown && !headStaleGenericGuess(headPrev.estimate_annual_income)) {
    head.estimate_annual_income = Number(headPrev.estimate_annual_income);
  } else if (incomeMidForHeadRecord(head) === 0) {
    head.estimate_annual_income = 0;
    delete head.income_explicit;
  } else {
    head.estimate_annual_income = incomeGuessForHeadRecord(head);
    delete head.income_explicit;
  }
  if (preserveOrder && (h.is_ssnp_covered === 0 || h.is_ssnp_covered === 1 || h.is_ssnp_covered === '0' || h.is_ssnp_covered === '1')) {
    head.is_ssnp_covered = Number(h.is_ssnp_covered);
  } else if (headPrev && (headPrev.is_ssnp_covered === 0 || headPrev.is_ssnp_covered === 1)) {
    head.is_ssnp_covered = Number(headPrev.is_ssnp_covered);
  } else {
    head.is_ssnp_covered = 0;
  }
  let headCardOrigin = null;
  // (v4.9.239) An empty facilities_ids array is authoritative —
  // prev cards only fill an ABSENT key, never resurrect extras
  // over a website/panel empty list.
  if (preserveOrder && (h.facilities_ids !== undefined || h.facilities !== undefined)) {
    head.facilities_ids = legacyIds(h.facilities_ids !== undefined ? h.facilities_ids : h.facilities, typeof GOV_CARD_OPTIONS !== 'undefined' ? GOV_CARD_OPTIONS : null);
    headCardOrigin = 'src';
  } else if (headPrev && (headPrev.facilities_ids !== undefined || headPrev.facilities !== undefined)) {
    head.facilities_ids = legacyIds(headPrev.facilities_ids !== undefined ? headPrev.facilities_ids : headPrev.facilities, typeof GOV_CARD_OPTIONS !== 'undefined' ? GOV_CARD_OPTIONS : null);
    headCardOrigin = 'prev';
  } else {
    head.facilities_ids = [];
  }
  if (preserveOrder && (h.is_dss_training_or_financial_benefit === 0 || h.is_dss_training_or_financial_benefit === 1 || h.is_dss_training_or_financial_benefit === '0' || h.is_dss_training_or_financial_benefit === '1')) {
    head.is_dss_training_or_financial_benefit = Number(h.is_dss_training_or_financial_benefit);
  } else if (headPrev && (headPrev.is_dss_training_or_financial_benefit === 0 || headPrev.is_dss_training_or_financial_benefit === 1)) {
    head.is_dss_training_or_financial_benefit = Number(headPrev.is_dss_training_or_financial_benefit);
  } else {
    head.is_dss_training_or_financial_benefit = 0;
  }
  head.dss_benefit_details = (() => { const cur = (preserveOrder && h && typeof h.dss_benefit_details === 'string') ? h.dss_benefit_details.trim() : ''; const prev = (headPrev && typeof headPrev.dss_benefit_details === 'string') ? headPrev.dss_benefit_details.trim() : ''; return (cur || prev).slice(0,255); })(); // string-only, blank key preserves pass-through
  normalizeBenefitProvenance(head, preserveOrder ? h : null, headPrev, headCardOrigin, {
    source: (normOpts && normOpts.source) || (preserveOrder ? 'pull' : ''),
    halnagadBeneficiary: !!(normOpts && normOpts.halnagadBeneficiary),
  });
  // SSNP Yes + card 162 -> DSS Yes (v4.9.159), restored records too.
  syncDssFromGovCards(head);
  // Phone + MFS (v4.9.49, v4.9.81): the head's mobile number and MFS provider.
  // The site rejects Bangla digits in a mobile number, so normalize
  // to English digits here too (the card does it on blur as well). A
  // previous record's phone/MFS carry over for the same person — or
  // from a blank in-progress form with no NID yet (headHouseholdPrev).
  // A phone must never bleed across families (different non-empty NID).
  const cleanHeadMobile = checkMobileNumber(h.mobile_number).value;
  if (cleanHeadMobile) head.mobile_number = cleanHeadMobile;
  else if (headHouseholdPrev && headHouseholdPrev.mobile_number) head.mobile_number = checkMobileNumber(headHouseholdPrev.mobile_number).value || headHouseholdPrev.mobile_number;
  if (h.mfs_provider_id !== undefined && h.mfs_provider_id !== null && String(h.mfs_provider_id).trim() !== '') {
    head.mfs_provider_id = legacyId(h.mfs_provider_id, typeof MFS_PROVIDER_OPTIONS !== 'undefined' ? MFS_PROVIDER_OPTIONS : null);
  } else if (headHouseholdPrev && headHouseholdPrev.mfs_provider_id !== undefined && headHouseholdPrev.mfs_provider_id !== null && String(headHouseholdPrev.mfs_provider_id).trim() !== '') {
    head.mfs_provider_id = legacyId(headHouseholdPrev.mfs_provider_id, typeof MFS_PROVIDER_OPTIONS !== 'undefined' ? MFS_PROVIDER_OPTIONS : null);
  }
  // Disability + Health (v4.9.50): the head card carries the same
  // Disabled / Disability Type / Health fields as a member card — they
  // ride on the head member row. A previous record's values carry over
  // only for the SAME person (headPrev).
  if (h.is_disabled === 0 || h.is_disabled === 1 || h.is_disabled === '0' || h.is_disabled === '1') {
    head.is_disabled = Number(h.is_disabled);
  } else if (headPrev && (headPrev.is_disabled === 0 || headPrev.is_disabled === 1 || headPrev.is_disabled === '0' || headPrev.is_disabled === '1')) {
    head.is_disabled = Number(headPrev.is_disabled);
  } else {
    head.is_disabled = 0;
  }
  if (h.disability_type_id !== undefined && h.disability_type_id !== null && String(h.disability_type_id).trim() !== '') {
    head.disability_type_id = legacyId(h.disability_type_id, typeof DISABILITY_TYPE_OPTIONS !== 'undefined' ? DISABILITY_TYPE_OPTIONS : null);
  } else if (headPrev && headPrev.disability_type_id !== undefined && headPrev.disability_type_id !== null && String(headPrev.disability_type_id).trim() !== '') {
    head.disability_type_id = legacyId(headPrev.disability_type_id, typeof DISABILITY_TYPE_OPTIONS !== 'undefined' ? DISABILITY_TYPE_OPTIONS : null);
  }
  // (v4.9.97) A stored type implies Disabled — an import carrying a
  // type but no flag must not hide the type row or skip the fill.
  if (head.disability_type_id !== undefined && head.disability_type_id !== null && String(head.disability_type_id).trim() !== '' && head.is_disabled !== 1) {
    head.is_disabled = 1;
  }
  if (h.health_condition_id !== undefined && h.health_condition_id !== null && String(h.health_condition_id).trim() !== '') {
    head.health_condition_id = legacyId(h.health_condition_id, typeof HEALTH_OPTIONS !== 'undefined' ? HEALTH_OPTIONS : null);
  } else if (headPrev && headPrev.health_condition_id !== undefined && headPrev.health_condition_id !== null && String(headPrev.health_condition_id).trim() !== '') {
    head.health_condition_id = legacyId(headPrev.health_condition_id, typeof HEALTH_OPTIONS !== 'undefined' ? HEALTH_OPTIONS : null);
  }
  // (v38, v4.9.81) All-tabs pull: the extra head fields the injector now
  // sends — general extras, bank, address, nominee, program counts,
  // PMT answers. Text keys keep the trimmed string, id keys keep the
  // number, name keys keep the resolved display name. A previous
  // record's values carry over for the same person — or from a blank
  // in-progress form with no NID yet (headHouseholdPrev) — so nothing
  // bleeds across families.
  const headTextKeys = ['spouse_name_bn', 'spouse_name_en', 'identification_mark', 'nationality', 'email', 'account_name', 'account_number', 'mfs_number', 'address_text', 'address_post_code', 'permanent_address_text', 'permanent_address_post_code', 'nominee_en', 'nominee_bn', 'nominee_verification_number', 'nominee_date_of_birth', 'nominee_address', 'nominee_relation_with_beneficiary', 'nominee_nationality', 'mobile_operator', 'account_type_label', 'bank_name', 'branch_name', 'bank_division_name', 'bank_district_name', 'account_owner', 'address_division_name', 'address_district_name', 'address_thana_name', 'address_union_name', 'address_pouro_name', 'address_city_name', 'address_city_thana_name', 'address_district_pouro_name', 'address_ward_name', 'address_location_type_name', 'address_ward_key', 'permanent_address_division_name', 'permanent_address_district_name', 'permanent_address_thana_name', 'permanent_address_union_name', 'permanent_address_pouro_name', 'permanent_address_city_name', 'permanent_address_city_thana_name', 'permanent_address_district_pouro_name', 'permanent_address_ward_name', 'permanent_address_location_type_name', 'permanent_address_ward_key', 'house_size', 'no_of_room_name'];
  const headIdKeys = ['mobile_operator_id', 'disability_id', 'account_type', 'bank_name_id', 'branch_name_id', 'bank_division_id', 'bank_district_id', 'account_owner_id', 'address_division_id', 'address_district_id', 'address_thana_id', 'address_union_id', 'address_pouro_id', 'address_city_id', 'address_city_thana_id', 'address_district_pouro_id', 'address_ward_id', 'address_location_type_id', 'address_sub_location_type_id', 'permanent_address_division_id', 'permanent_address_district_id', 'permanent_address_thana_id', 'permanent_address_union_id', 'permanent_address_pouro_id', 'permanent_address_city_id', 'permanent_address_city_thana_id', 'permanent_address_district_pouro_id', 'permanent_address_ward_id', 'permanent_address_location_type_id', 'permanent_address_sub_location_type_id', 'same_as_permanent', 'no_of_room', 'program_male', 'program_female', 'program_hijra', 'program_abroad_male', 'program_abroad_female', 'program_abroad_hijra'];
  for (const k of headTextKeys) {
    if (h[k] !== undefined && h[k] !== null && String(h[k]).trim() !== '') head[k] = String(h[k]).trim();
    else if (headHouseholdPrev && headHouseholdPrev[k] !== undefined && headHouseholdPrev[k] !== null && String(headHouseholdPrev[k]).trim() !== '') head[k] = String(headHouseholdPrev[k]).trim();
  }
  for (const k of headIdKeys) {
    if (h[k] !== undefined && h[k] !== null && String(h[k]).trim() !== '') head[k] = Number(h[k]);
    else if (headHouseholdPrev && headHouseholdPrev[k] !== undefined && headHouseholdPrev[k] !== null && String(headHouseholdPrev[k]).trim() !== '') head[k] = Number(headHouseholdPrev[k]);
  }
  // Bangla names stay Bangla (like the head's own name_bn).
  if (head.spouse_name_en) head.spouse_name_en = stripNonEnglishName(formatEnglishName(head.spouse_name_en));
  if (head.nominee_en) head.nominee_en = stripNonEnglishName(formatEnglishName(head.nominee_en));
  if (head.spouse_name_bn) head.spouse_name_bn = stripLatinLetters(head.spouse_name_bn);
  if (head.nominee_bn) head.nominee_bn = stripLatinLetters(head.nominee_bn);
  // Program fields + PMT answers are arrays — keep the pull's list,
  // else the same person's previous list, else a blank in-progress
  // form's list (headHouseholdPrev, v4.9.81).
  if (preserveOrder && Array.isArray(h.program_fields) && h.program_fields.length) head.program_fields = h.program_fields;
  else if (headHouseholdPrev && Array.isArray(headHouseholdPrev.program_fields) && headHouseholdPrev.program_fields.length) head.program_fields = headHouseholdPrev.program_fields;
  if (preserveOrder && Array.isArray(h.pmt_answers) && h.pmt_answers.length) head.pmt_answers = h.pmt_answers;
  else if (headHouseholdPrev && Array.isArray(headHouseholdPrev.pmt_answers) && headHouseholdPrev.pmt_answers.length) head.pmt_answers = headHouseholdPrev.pmt_answers;
  // PMT leftover picks (v4.9.69): the head card's picks — raw (pull /
  // import) wins, then the same person's previous record, then the
  // pulled draft's answers, then the user defaults. The fuel (for the
  // LPG default) is the imported override, else the pulled fuel, else
  // wood 550.
  const fuelIdForPicks = (raw?.form_defaults && raw.form_defaults.pmt && raw.form_defaults.pmt['548'] !== undefined && raw.form_defaults.pmt['548'] !== null)
    ? Number(raw.form_defaults.pmt['548'])
    : (pmtPulledAnswerId(head.pmt_answers, 548) ?? 550);
  // The imported Q47 override is a source for the assets pick, not a
  // preserved entry — the head pick wins for Q47 now that the panel
  // owns it (v4.9.72).
  const importedAssets = (raw?.form_defaults && raw.form_defaults.pmt && raw.form_defaults.pmt['47'] !== undefined && raw.form_defaults.pmt['47'] !== null)
    ? raw.form_defaults.pmt['47'] : undefined;
  const importedOccupation = (raw?.form_defaults && raw.form_defaults.pmt) ? raw.form_defaults.pmt['22'] : undefined;
  Object.assign(head, resolveHeadPmtPicks(h, headHouseholdPrev, fuelIdForPicks, importedAssets, importedOccupation, raw?.form_defaults?.pmt));
  // Abroad derivation marker (v4.9.156): rides the head record
  // through session/export/import. A previous record's marker only
  // carries on an AI extract (not preserveOrder) — a Pull's own
  // Q29/counts stand until a toggle is touched in this session.
  if (h.abroad_derived_from_members === true || h.abroad_derived_from_members === 1 || h.abroad_derived_from_members === 'true'
    || (!preserveOrder && headHouseholdPrev && headHouseholdPrev.abroad_derived_from_members === true)) {
    head.abroad_derived_from_members = true;
  }
  // Agriculture Q22 derivation state (v4.9.172): rides head record
  // through session/export/import/restore so removing agriculture
  // later restores prior value instead of stale derived 402. Previous
  // record carries only on AI extract, like abroad marker.
  const occSrc = (h.pmt_occupation_derived_from_agriculture === true || h.pmt_occupation_derived_from_agriculture === 1 || h.pmt_occupation_derived_from_agriculture === 'true')
    ? h : (!preserveOrder && headHouseholdPrev && headHouseholdPrev.pmt_occupation_derived_from_agriculture === true ? headHouseholdPrev : null);
  if (occSrc) {
    head.pmt_occupation_derived_from_agriculture = true;
    const beforeOcc = Number(occSrc.pmt_occupation_before_agriculture);
    if ([402, 403, 404].includes(beforeOcc)) head.pmt_occupation_before_agriculture = beforeOcc;
  }
  // No-labour Q22 default marker (v4.9.218): rides the head record
  // through session/export/import/restore like the agriculture
  // marker, so a defaulted 404 still clears if labour appears.
  // Previous JSON without the marker keeps its 404 as a preserved
  // hand/pulled value. Only a resolved 404 can carry it.
  const occDefaultSrc = (h.pmt_occupation_defaulted_no_labour === true || h.pmt_occupation_defaulted_no_labour === 1 || h.pmt_occupation_defaulted_no_labour === 'true')
    ? h : (!preserveOrder && headHouseholdPrev && headHouseholdPrev.pmt_occupation_defaulted_no_labour === true ? headHouseholdPrev : null);
  if (occDefaultSrc && Number(head.pmt_occupation) === 404) {
    head.pmt_occupation_defaulted_no_labour = true;
  }

  const members = Array.isArray(raw?.family_members) ? raw.family_members : [];
  const deduped = [];
  const seen = new Map();

  for (const m of members) {
    // Skip empty ghost entries from NID back-side images
    const rawNameBn = s(m?.name_bn);
    const rawNameEn = s(m?.name_en);
    // (v4.9.87) Tolerant read, like the head above: a member record
    // that came from the head role may still carry `nid` — read either
    // key, never let a wrong-key record destroy the NID on rebuild.
    // The canonical output key stays `nid_or_brn`.
    const rawMemId = toEnglishDigits(s(m?.nid_or_brn) || s(m?.nid) || s(m?.brn_id)).replace(/\s+/g, '');
    const memDobEarly = normalizeDob(m?.dob);
    // 13-digit old NID -> 17 digits with the birth year (v4.9.47).
    const cleanMemId = checkIdNumber(rawMemId, memDobEarly, m?.doc_type).value;
    // Remember a converted 13-digit NID (v4.9.49): this 17-digit value
    // is an NID, so the manual 17-digit rule must not flip it to BRN.
    if (rawMemId.length === 13 && cleanMemId && cleanMemId.length === 17) converted13NidValues.add(cleanMemId);
    if (!rawNameBn && !rawNameEn && !cleanMemId) continue;

    let rel = canonicalRelationName(m?.relation || m?.relationship || m?.relation_name || m?.relation_bn || m?.relation_en);
    if ((!rel || !RELATION_ID_MAP[rel]) && (m?.relationship_id || m?.relation_id) && ID_TO_RELATION_MAP[Number(m.relationship_id || m.relation_id)]) {
      rel = ID_TO_RELATION_MAP[Number(m.relationship_id || m.relation_id)];
    }

    // (v4.9.228) Head-duplicate guard, every mode (Pull / Import /
    // restore / AI): the self/head row must never also become a
    // member card — blank relation used to default it to Son/Male.
    // A genuine Son has a different ID and is untouched.
    const memRelId = Number(m?.relationship_id || m?.relation_id || 0);
    if (m?.is_self === true || rel === 'Head/Self' || rel === 'Self'
      || memRelId === 260 || memRelId === 185
      || (cleanMemId && cleanHeadId && samePersonId(cleanMemId, cleanHeadId))) {
      continue;
    }

    // Infer gender BEFORE defaulting relation so female children (মোছাঃ/খাতুন) become Daughter, not Son!
    const memGender = inferGender(RELATION_ID_MAP[rel] ? rel : null, preserveOrder ? (m?.gender || m?.gender_id) : null, rawNameEn, rawNameBn);

    if (!rel || rel === 'Auto' || !RELATION_ID_MAP[rel]) {
      rel = memGender === 'Female' ? 'Daughter' : 'Son';
    } else if (rel === 'Son' && memGender === 'Female') {
      rel = 'Daughter';
    } else if (rel === 'Daughter' && memGender === 'Male') {
      rel = 'Son';
    }

    const memDob = memDobEarly;
    const memAge = calculateAgeYears(memDob);

    const entry = {
      relation: rel,
      relationship_id: RELATION_ID_MAP[rel] || Number(m?.relationship_id) || 263,
      gender: memGender,
      gender_id: GENDER_ID_MAP[memGender] || 1,
      religion: (typeof canonicalReligionName === 'function' ? canonicalReligionName(m?.religion || m?.religion_id) : s(m?.religion)) || 'Islam',
      religion_id: RELIGION_ID_MAP[(typeof canonicalReligionName === 'function' ? canonicalReligionName(m?.religion || m?.religion_id) : s(m?.religion))] || 1,
      // A 13-digit number is always an old NID (a BRN is 17 digits).
      doc_type: (rawMemId.length === 13
        && String(m?.doc_type || '').toUpperCase().trim() !== 'BRN') ? 'NID' : inferDocType(cleanMemId, m?.doc_type),
      doc_type_hand_picked: m?.doc_type_hand_picked === true,
      doc_type_hand_value: m?.doc_type_hand_value || '',
      name_bn: isDigitsOnlyName(rawNameBn) ? '' : stripLatinLetters(rawNameBn),
      name_en: stripNonEnglishName(formatEnglishName(rawNameEn)),
      father_name_bn: isDigitsOnlyName(m?.father_name_bn) ? '' : stripLatinLetters(s(m?.father_name_bn)),
      mother_name_bn: isDigitsOnlyName(m?.mother_name_bn) ? '' : stripLatinLetters(s(m?.mother_name_bn)),
      nid_or_brn: cleanMemId,
      dob: memDob,
      age: memAge,
      is_child_under_18: memAge !== null && memAge >= 0 && memAge < 18,
      is_disabled: Number(m?.is_disabled) === 1 ? 1 : 0,
      source_images: Array.isArray(m?.source_images) ? m.source_images : []
    };
    // Same: keep a member's explicit education through rebuilds.
    if (m?.education_status_id !== undefined && m?.education_status_id !== null && String(m.education_status_id).trim() !== '') {
      entry.education_status_id = legacyId(m.education_status_id, typeof EDUCATION_OPTIONS !== 'undefined' ? EDUCATION_OPTIONS : null);
    }
    // Livelihood / marital (v4.9.39): keep an explicit pick through
    // rebuilds — a Pull payload carries neither for a member, so the
    // previous record's pick (matched by NID, else name) is the
    // fallback. Otherwise the DOB derivation would refill the display
    // with the guess and disagree with what the user picked.
    // Same-person only (v4.9.50): a previous record's profession /
    // marital / disability / health carry over only when the NID/BRN
    // matches — never by name, so nothing bleeds into a different
    // person who happens to share the name (or into a different
    // family in the same tab). Same rule as the SSNP/phone fix.
    const prevM2 = prevMemberBenefitById(prev, entry.nid_or_brn);
    // (v4.9.114) Member own English name: the AI leaves name_en blank
    // for BRN members (birth certificates), so derive it from the
    // Bangla name with the same Banglish transliteration the hand-edit
    // hook uses — empty-only. A hand-typed (or pulled) name from the
    // previous record wins over the derivation, and the derivation
    // itself is gated on the Banglish toggle like the hook: off means
    // the EN field stays blank for hand-typing.
    if (!entry.name_en) {
      const prevEn = prevM2 && String(prevM2.name_en || '').trim();
      if (prevEn) entry.name_en = stripNonEnglishName(formatEnglishName(prevEn));
      else if (banglishEnabled) entry.name_en = transliterateBanglaToEnglish(entry.name_bn);
    }
    if (m?.livelihood_profession_id !== undefined && m?.livelihood_profession_id !== null && String(m.livelihood_profession_id).trim() !== '') {
      entry.livelihood_profession_id = (() => { const v = legacyId(m.livelihood_profession_id, typeof LIVELIHOOD_OPTIONS !== 'undefined' ? LIVELIHOOD_OPTIONS : null); return Number.isNaN(v) ? legacyId(m.livelihood_profession_id, typeof PROFESSION_OPTIONS !== 'undefined' ? PROFESSION_OPTIONS : null) : v; })();
    } else if (prevM2 && prevM2.livelihood_profession_id !== undefined && prevM2.livelihood_profession_id !== null && String(prevM2.livelihood_profession_id).trim() !== '') {
      entry.livelihood_profession_id = legacyId(prevM2.livelihood_profession_id, typeof LIVELIHOOD_OPTIONS !== 'undefined' ? LIVELIHOOD_OPTIONS : null);
    }
    if (m?.profession !== undefined && m?.profession !== null && String(m.profession).trim() !== '') {
      entry.profession = (() => { const v = legacyId(m.profession, typeof PROFESSION_OPTIONS !== 'undefined' ? PROFESSION_OPTIONS : null); return Number.isNaN(v) ? legacyId(m.profession, typeof LIVELIHOOD_OPTIONS !== 'undefined' ? LIVELIHOOD_OPTIONS : null) : v; })();
    } else if (prevM2 && prevM2.profession !== undefined && prevM2.profession !== null && String(prevM2.profession).trim() !== '') {
      entry.profession = legacyId(prevM2.profession, typeof PROFESSION_OPTIONS !== 'undefined' ? PROFESSION_OPTIONS : null);
    }
    // Cross-list rescue (v4.9.167): a type-34 id in the livelihood
    // key, or only a head profession on a member record, maps to the
    // real type-44 id instead of displaying/sending an invalid one.
    if (!validLivelihoodId(entry.livelihood_profession_id)) {
      if (validHeadProfessionId(entry.livelihood_profession_id)) {
        entry.livelihood_profession_id = HEAD_TO_LIVELIHOOD_PROFESSION[Number(entry.livelihood_profession_id)];
      } else if (validHeadProfessionId(entry.profession)) {
        entry.livelihood_profession_id = HEAD_TO_LIVELIHOOD_PROFESSION[Number(entry.profession)];
      } else {
        entry.livelihood_profession_id = undefined;
      }
    }
    {
      const corrMembers = raw?.corrections?.members || {};
      const corrKey = Object.keys(corrMembers).find((k) => k === String(entry.nid_or_brn || '')
        || (typeof canonicalCorrectionIdKey === 'function'
          && canonicalCorrectionIdKey(k, entry.dob, entry.doc_type)
            === canonicalCorrectionIdKey(entry.nid_or_brn || '', entry.dob, entry.doc_type)));
      const memberCorr = corrKey ? corrMembers[corrKey] : null;
      const corrAliasPresent = !!(memberCorr
        && Object.prototype.hasOwnProperty.call(memberCorr, 'profession_alias'));
      const rawMemberAlias = corrAliasPresent ? memberCorr.profession_alias
        : (m?.profession_alias ?? m?.profession ?? m?.livelihood_profession_id);
      const resolvedMemberAlias = corrAliasPresent && !normalizeProfessionAlias(rawMemberAlias)
        ? '' : resolveProfessionAlias(rawMemberAlias, prevM2 && prevM2.profession_alias, entry, false, {
          preserveOrder, source: normOpts && normOpts.source,
          rawProfessionPresent: m?.profession !== undefined && m?.profession !== null && String(m.profession).trim() !== '',
          rawLivelihoodPresent: m?.livelihood_profession_id !== undefined && m?.livelihood_profession_id !== null && String(m.livelihood_profession_id).trim() !== ''
        });
      if (resolvedMemberAlias) applyProfessionAliasToRecord(entry, resolvedMemberAlias, false);
      else delete entry.profession_alias;
    }
    enforceRelationGenderAndProfession(entry, false);
    // Student flag (v4.9.78): the profession drives it — Student (220)
    // => Yes at any age. A value typed on the card wins; a pulled
    // value wins too; otherwise the age rule (6-24 => Yes, 0-5 => No).
    // (v4.9.80) An explicitly non-Student profession re-derives the
    // flag to No — a stale Yes must not survive the rebuild. A
    // hand-picked flag still wins, and a Pull/Import/restore
    // (preserveOrder) keeps the form's own value.
    const memberProfSet = entry.livelihood_profession_id !== undefined && entry.livelihood_profession_id !== null && String(entry.livelihood_profession_id).trim() !== '';
    const memberFlagKey = String(entry.nid_or_brn || '').replace(/\s+/g, '');
    if (!preserveOrder && memberProfSet && Number(entry.livelihood_profession_id) !== 220 && !studentFlagHandSet.has(memberFlagKey)) {
      entry.is_currently_student = 0;
    } else if (m?.is_currently_student !== undefined && m?.is_currently_student !== null && String(m.is_currently_student).trim() !== '') {
      entry.is_currently_student = Number(m.is_currently_student);
    } else if (Number(entry.livelihood_profession_id) === 220) {
      entry.is_currently_student = 1;
    } else if (prevM2 && prevM2.is_currently_student !== undefined && prevM2.is_currently_student !== null && String(prevM2.is_currently_student).trim() !== '') {
      entry.is_currently_student = Number(prevM2.is_currently_student);
    } else {
      entry.is_currently_student = studentFlagForRecord(entry, false);
    }
    if (m?.maritial_status_id !== undefined && m?.maritial_status_id !== null && String(m.maritial_status_id).trim() !== '') {
      entry.maritial_status_id = maritalIdForGender(legacyId(m.maritial_status_id, typeof MARITAL_OPTIONS !== 'undefined' ? MARITAL_OPTIONS : null), entry.gender || m.gender);
      entry.marital_status = entry.maritial_status_id;
    } else if (m?.marital_status !== undefined && m?.marital_status !== null && String(m.marital_status).trim() !== '') {
      entry.marital_status = maritalIdForGender(legacyId(m.marital_status, typeof MARITAL_OPTIONS !== 'undefined' ? MARITAL_OPTIONS : null), entry.gender || m.gender);
      entry.maritial_status_id = entry.marital_status;
    } else if (prevM2 && prevM2.maritial_status_id !== undefined && prevM2.maritial_status_id !== null && String(prevM2.maritial_status_id).trim() !== '') {
      entry.maritial_status_id = legacyId(prevM2.maritial_status_id, typeof MARITAL_OPTIONS !== 'undefined' ? MARITAL_OPTIONS : null);
      entry.marital_status = entry.maritial_status_id;
    } else if (prevM2 && prevM2.marital_status !== undefined && prevM2.marital_status !== null && String(prevM2.marital_status).trim() !== '') {
      entry.marital_status = legacyId(prevM2.marital_status, typeof MARITAL_OPTIONS !== 'undefined' ? MARITAL_OPTIONS : null);
      entry.maritial_status_id = entry.marital_status;
    }
    // Disabled carry (v4.9.237): an AI extract returns is_disabled
    // 0/absent (it cannot know), which used to erase a same-person
    // Disabled Yes with a still-blank type on rebuild. The previous
    // record (prevM2, same NID/BRN only) wins on extract; a hand
    // Disabled No (disabled_explicit) also stands against the AI.
    // Pull/import/restore (preserveOrder) keep the form's own flag.
    if (!preserveOrder && prevM2) {
      if (Number(prevM2.is_disabled) === 1) entry.is_disabled = 1;
      else if (prevM2.disabled_explicit === true && Number(prevM2.is_disabled) === 0) entry.is_disabled = 0;
    }
    // Disability type (v4.9.49): keep an explicit pick through
    // rebuilds, same as livelihood/marital — the AI cannot know the
    // type, so it is always the user's hand pick (or the form's, on
    // Pull). The previous record's pick (matched by NID, else name)
    // is the fallback.
    if (m?.disability_type_id !== undefined && m?.disability_type_id !== null && String(m.disability_type_id).trim() !== '') {
      entry.disability_type_id = legacyId(m.disability_type_id, typeof DISABILITY_TYPE_OPTIONS !== 'undefined' ? DISABILITY_TYPE_OPTIONS : null);
    } else if (prevM2 && prevM2.disability_type_id !== undefined && prevM2.disability_type_id !== null && String(prevM2.disability_type_id).trim() !== '') {
      entry.disability_type_id = legacyId(prevM2.disability_type_id, typeof DISABILITY_TYPE_OPTIONS !== 'undefined' ? DISABILITY_TYPE_OPTIONS : null);
    }
    // (v4.9.97) A stored type implies Disabled — an import carrying a
    // type but no flag must not hide the type row or skip the fill.
    if (entry.disability_type_id !== undefined && entry.disability_type_id !== null && String(entry.disability_type_id).trim() !== '' && entry.is_disabled !== 1) {
      entry.is_disabled = 1;
    }
    // (No member mobile: the form never renders a mobile input on a
    // member row — the only mobile on the form is data.mobile on the
    // head form. v4.9.50.)
    // Health (v4.9.49): keep an explicit pick through rebuilds, same
    // as disability — blank means the injector derives কর্মক্ষম (203)
    // for a non-disabled member.
    if (m?.health_condition_id !== undefined && m?.health_condition_id !== null && String(m.health_condition_id).trim() !== '') {
      entry.health_condition_id = legacyId(m.health_condition_id, typeof HEALTH_OPTIONS !== 'undefined' ? HEALTH_OPTIONS : null);
    } else if (prevM2 && prevM2.health_condition_id !== undefined && prevM2.health_condition_id !== null && String(prevM2.health_condition_id).trim() !== '') {
      entry.health_condition_id = legacyId(prevM2.health_condition_id, typeof HEALTH_OPTIONS !== 'undefined' ? HEALTH_OPTIONS : null);
    }
    // (v38) The rest of the member row's own fields: literacy (the
    // form's own answer — the panel derives it from education, but
    // the form's value is the ground truth), annual income (the form
    // holds the real number, e.g. 150000 for the husband, not the
    // panel's 0 / 60000 guess), and the government-job flag. Same
    // person only (prevM2, matched by NID/BRN).
    if (m?.literacy_id !== undefined && m?.literacy_id !== null && String(m.literacy_id).trim() !== '') {
      entry.literacy_id = legacyId(m.literacy_id, literacyOpts);
    } else if (prevM2 && prevM2.literacy_id !== undefined && prevM2.literacy_id !== null && String(prevM2.literacy_id).trim() !== '') {
      entry.literacy_id = legacyId(prevM2.literacy_id, literacyOpts);
    }
    // (v4.9.66) Annual income ALWAYS shows a value in the panel so it
    // can be edited: a blank income gets the red field-warning in the
    // card, and the site's income field is required on one form
    // variant, so an empty income glows red there too. A real income
    // wins; otherwise the guess comes from the profession (v4.9.73,
    // PROFESSION_INCOME above): a student-age member (6–24) still
    // gets 0, like the injector, and with no profession on file the
    // old rule stands (Husband 60000, everyone else 0) — so a son
    // with no income still shows 0. This reverses the v4.9.65 hiding:
    // the blank it left behind was the red field the user reported
    // ("show 0, so we can edit it").
    // (v4.9.168) A 0 income is "not filled yet" when the profession
    // earns — the form's blank row starts at 0, so a pulled/imported/
    // restored earning member carrying 0 kept showing 0 and picking
    // the same profession again fired no change to fix it. A real
    // non-zero income still wins; a 0-value profession keeps its 0.
    // Abroad + country (v4.9.156, v4.9.173): resolved BEFORE the
    // income, because the country guess is the income while abroad.
    // Raw wins, then the same person's previous toggle/country
    // (pull-merge / re-extract), else No / Other country default.
    if (m?.is_abroad === 0 || m?.is_abroad === 1 || m?.is_abroad === '0' || m?.is_abroad === '1') {
      entry.is_abroad = Number(m.is_abroad);
    } else if (prevM2 && (prevM2.is_abroad === 0 || prevM2.is_abroad === 1)) {
      entry.is_abroad = Number(prevM2.is_abroad);
    } else {
      entry.is_abroad = 0;
    }
    if (ABROAD_COUNTRY_INCOME[m?.abroad_country] !== undefined) {
      entry.abroad_country = m.abroad_country;
    } else if (prevM2 && ABROAD_COUNTRY_INCOME[prevM2.abroad_country] !== undefined) {
      entry.abroad_country = prevM2.abroad_country;
    } else if (entry.is_abroad === 1) {
      entry.abroad_country = 'other';
    } else {
      delete entry.abroad_country;
    }
    const memIncRaw = m?.estimate_annual_income;
    const memIncKnown = memIncRaw !== undefined && memIncRaw !== null && String(memIncRaw).trim() !== '' && Number(memIncRaw) !== 0;
    const prevIncRaw = prevM2 ? prevM2.estimate_annual_income : undefined;
    const prevIncKnown = prevIncRaw !== undefined && prevIncRaw !== null && String(prevIncRaw).trim() !== '' && Number(prevIncRaw) !== 0;
    // Country income (v4.9.173): a recognized OLD guess re-derives —
    // abroad Yes: a profession/legacy/previous-country guess becomes
    // the country guess (the old প্রবাসী 0 falls through below);
    // abroad No: a stale country guess becomes the profession
    // guess. A hand income outside every range, and an income
    // already inside the current guess range (rolled once, kept),
    // never moves.
    const prevCountryMid = prevM2 && Number(prevM2.is_abroad) === 1
      ? ABROAD_COUNTRY_INCOME[normalizeAbroadCountry(prevM2.abroad_country)] : 0;
    const storedCountryMid = entry.abroad_country
      ? ABROAD_COUNTRY_INCOME[entry.abroad_country] : 0;
    // v4.9.233: abroad, recognize every stale guess (incl. Husband
    // fallback 60000 under প্রবাসী/Japan); not abroad, keep the old
    // country-only recognition plus that fallback.
    const incomeOldMids = entry.is_abroad === 1
      ? [...memberIncomeOldGuessMids(entry, entry.livelihood_profession_id), prevCountryMid, storedCountryMid]
      : [storedCountryMid, prevCountryMid, entry.relation === 'Husband' ? 60000 : 0,
          ...(professionAliasIncomeMid(entry) && !(normOpts && normOpts.source === 'pull')
            ? memberIncomeOldGuessMids(entry, entry.livelihood_profession_id) : [])];
    if ((memIncKnown && m?.income_explicit === true)
      || (!memIncKnown && prevIncKnown && prevM2?.income_explicit === true)) {
      entry.income_explicit = true;
    }
    if (memIncKnown) {
      entry.estimate_annual_income = Number(memIncRaw);
      rederiveMemberIncome(entry, incomeOldMids);
    } else if (entry.livelihood_profession_id !== undefined && entry.livelihood_profession_id !== null && String(entry.livelihood_profession_id).trim() !== '' && incomeGuessMidForMember(entry, entry.livelihood_profession_id) === 0) {
      entry.estimate_annual_income = 0;
      delete entry.income_explicit;
    } else if (prevIncKnown) {
      entry.estimate_annual_income = Number(prevIncRaw);
      rederiveMemberIncome(entry, incomeOldMids);
    } else {
      entry.estimate_annual_income = incomeGuessForMember(entry, entry.livelihood_profession_id);
      delete entry.income_explicit;
    }
    // (v4.9.122) Govt job holder: the profession drives it — Govt Job
    // (213) => Yes (1), any other profession => No (0). The site
    // never derives it and the card has no row for it (removed
    // v4.9.65), so the derivation is the only source. A Pull /
    // Import / restore (preserveOrder) keeps the form's own carried
    // value; otherwise a set profession re-derives — a stale Yes must
    // not survive a profession change (same rule as the student flag,
    // v4.9.80). With no profession on file the carried value stands:
    // a pulled Yes is never clobbered by a blank. The 0 is explicit,
    // never a falsy drop — the injector's payload check is
    // `=== 0 || === 1` for this reason.
    if (entry.profession_alias) {
      entry.is_gov_job_holder = professionAliasDef(entry.profession_alias).govJobHolder;
    } else if (!preserveOrder && memberProfSet) {
      entry.is_gov_job_holder = Number(entry.livelihood_profession_id) === 213 ? 1 : 0;
    } else if (m?.is_gov_job_holder === 0 || m?.is_gov_job_holder === 1 || m?.is_gov_job_holder === '0' || m?.is_gov_job_holder === '1') {
      entry.is_gov_job_holder = Number(m.is_gov_job_holder);
    } else if (prevM2 && (prevM2.is_gov_job_holder === 0 || prevM2.is_gov_job_holder === 1 || prevM2.is_gov_job_holder === '0' || prevM2.is_gov_job_holder === '1')) {
      entry.is_gov_job_holder = Number(prevM2.is_gov_job_holder);
    } else if (memberProfSet) {
      entry.is_gov_job_holder = Number(entry.livelihood_profession_id) === 213 ? 1 : 0;
    }
    // Benefit (v4.9.36, v4.9.49): keep the SSNP / card / DSS values
    // the form (Pull) or the user set, through rebuilds — they are what
    // the injector reads on Auto-Fill. Default is No (0): the user
    // asked for No as the default, Auto-Fill fills No, and a family
    // that has a benefit sets it by hand. The AI never returns these
    // fields, so after an AI extract they come only from the previous
    // record — and only for the SAME person (matched by NID/BRN, never
    // by name): prev may be a different family extracted in the same
    // tab, and a Yes must never bleed across families. A Pull / import
    // / session payload (preserveOrder) carries the form's own values.
    const prevM = prevMemberBenefitById(prev, entry.nid_or_brn);
    if (preserveOrder && (m?.is_ssnp_covered === 0 || m?.is_ssnp_covered === 1 || m?.is_ssnp_covered === '0' || m?.is_ssnp_covered === '1')) {
      entry.is_ssnp_covered = Number(m.is_ssnp_covered);
    } else if (prevM && (prevM.is_ssnp_covered === 0 || prevM.is_ssnp_covered === 1)) {
      entry.is_ssnp_covered = Number(prevM.is_ssnp_covered);
    } else {
      entry.is_ssnp_covered = 0;
    }
    let memberCardOrigin = null;
    if (preserveOrder && (m?.facilities_ids !== undefined || m?.facilities !== undefined)) {
      entry.facilities_ids = legacyIds(m.facilities_ids !== undefined ? m.facilities_ids : m.facilities, typeof GOV_CARD_OPTIONS !== 'undefined' ? GOV_CARD_OPTIONS : null);
      memberCardOrigin = 'src';
    } else if (prevM && (prevM.facilities_ids !== undefined || prevM.facilities !== undefined)) {
      entry.facilities_ids = legacyIds(prevM.facilities_ids !== undefined ? prevM.facilities_ids : prevM.facilities, typeof GOV_CARD_OPTIONS !== 'undefined' ? GOV_CARD_OPTIONS : null);
      memberCardOrigin = 'prev';
    } else {
      entry.facilities_ids = [];
    }
    if (preserveOrder && (m?.is_dss_training_or_financial_benefit === 0 || m?.is_dss_training_or_financial_benefit === 1 || m?.is_dss_training_or_financial_benefit === '0' || m?.is_dss_training_or_financial_benefit === '1')) {
      entry.is_dss_training_or_financial_benefit = Number(m.is_dss_training_or_financial_benefit);
    } else if (prevM && (prevM.is_dss_training_or_financial_benefit === 0 || prevM.is_dss_training_or_financial_benefit === 1)) {
      entry.is_dss_training_or_financial_benefit = Number(prevM.is_dss_training_or_financial_benefit);
    } else {
      entry.is_dss_training_or_financial_benefit = 0;
    }
    entry.dss_benefit_details = (() => { const cur = (preserveOrder && m && typeof m.dss_benefit_details === 'string') ? m.dss_benefit_details.trim() : ''; const prev = (prevM && typeof prevM.dss_benefit_details === 'string') ? prevM.dss_benefit_details.trim() : ''; return (cur || prev).slice(0,255); })();
    normalizeBenefitProvenance(entry, preserveOrder ? m : null, prevM, memberCardOrigin, {
      source: (normOpts && normOpts.source) || (preserveOrder ? 'pull' : ''),
    });
    // SSNP Yes + card 162 -> DSS Yes (v4.9.159), restored records too.
    syncDssFromGovCards(entry);
    // (Abroad + country resolved above, before the income.)

    if (preserveOrder) {
      // (v4.9.239) Duplicate same-ID member rows dedupe to one
      // person (strong proof merges, then the sanitize gate) —
      // a duplicated row must not double-apply benefit state.
      const dup = entry.nid_or_brn
        ? deduped.find((x) => x.nid_or_brn && samePersonId(x.nid_or_brn, entry.nid_or_brn))
        : null;
      if (dup) {
        dup.facilities_card_proof = {
          ...strongBenefitCardProof(entry), ...strongBenefitCardProof(dup),
        };
        if (!Object.keys(dup.facilities_card_proof).length) delete dup.facilities_card_proof;
        sanitizeBenefitCards(dup);
        continue;
      }
      deduped.push(entry);
      continue;
    }

    const key = entry.nid_or_brn || `${entry.name_en.toLowerCase()}|${entry.dob}`;
    if (key && seen.has(key)) {
      const existing = deduped[seen.get(key)];
      for (const k of Object.keys(existing)) {
        if (k === 'source_images') {
          existing.source_images = Array.from(new Set([...existing.source_images, ...entry.source_images]));
        } else if (!existing[k] && entry[k]) {
          existing[k] = entry[k];
        }
      }
    } else {
      if (key) seen.set(key, deduped.length);
      deduped.push(entry);
    }
  }

  if (!preserveOrder) {
    deduped.sort((a, b) => {
      if (a.relation === 'Husband' && b.relation !== 'Husband') return -1;
      if (b.relation === 'Husband' && a.relation !== 'Husband') return 1;
      if (a.dob && b.dob) return dobToSortable(a.dob).localeCompare(dobToSortable(b.dob));
      return 0;
    });
  }

  if (raw?.form_defaults) {
    if (!areaPresets.ward_no && raw.form_defaults.ward_no) areaPresets.ward_no = s(raw.form_defaults.ward_no);
    if (!areaPresets.post_code && raw.form_defaults.post_code) areaPresets.post_code = toEnglishDigits(s(raw.form_defaults.post_code)).replace(/\D+/g, '');
  }
  syncAreaPresetInputs();

  // Set unified family Religion (if any member has মোঃ/মোছাঃ/খাতুন/হোসেন, everyone becomes Islam)
  const allPeople = [head, ...deduped];
  const familyReligion = inferHouseholdReligion(allPeople);
  const familyReligionId = RELIGION_ID_MAP[familyReligion] || 1;
  allPeople.forEach(p => {
    p.religion = familyReligion;
    p.religion_id = familyReligionId;
  });

  // Per-family village (v4.9.181): import/session form_defaults wins,
  // else the pulled head address text. Never seeds the default preset.
  const familyVillage = s(raw?.form_defaults?.village) || s(head.address_text);
  const result = {
    head,
    family_members: deduped,
    form_defaults: familyVillage ? { village: familyVillage, village_custom: raw?.form_defaults?.village_custom === true } : {}
  };

  // Cash usage (v4.9.37): keep the 2500 Tk distribution (and the cap
  // the site sent) across a re-normalize, or the panel's amounts
  // would vanish on the next AI extract / Pull. The form's own values
  // (raw) win when present; otherwise the previous record's (prev)
  // values carry over.
  if (Array.isArray(raw?.cash_usages) && raw.cash_usages.length) {
    result.cash_usages = raw.cash_usages
      .map((u) => ({ lookup_id: legacyId(u && (u.lookup_id ?? u.id), typeof CASH_USAGE_OPTIONS !== 'undefined' ? CASH_USAGE_OPTIONS : null), amount: Number(u && u.amount || 0), other_detail: (u && u.other_detail) || null }))
      .filter((u) => u.lookup_id > 0 && u.amount > 0);
  } else if (prev && Array.isArray(prev.cash_usages) && prev.cash_usages.length) {
    result.cash_usages = canonicalCashUsages(prev.cash_usages);
  }
  if (raw && Number(raw.cash_usage_cap || 0) > 0) result.cash_usage_cap = Number(raw.cash_usage_cap);
  else if (prev && Number(prev.cash_usage_cap || 0) > 0) result.cash_usage_cap = Number(prev.cash_usage_cap);

  recalculateHouseholdSummary(result);

  if (raw && raw.full_form_dump && typeof raw.full_form_dump === 'object') {
    try { result.full_form_dump = JSON.parse(JSON.stringify(raw.full_form_dump)); }
    catch (_) { result.full_form_dump = raw.full_form_dump; }
    const dumpRows = result.full_form_dump && result.full_form_dump.family_members_raw;
    // (v4.9.239) The dump never seeds benefit/panel-owned fields:
    // stale dump cards/SSNP/DSS/proof are stripped at normalize,
    // so no later fill can resurrect them from the dump.
    const stripDumpBenefit = (row) => {
      if (!row || typeof row !== 'object') return;
      for (const k of Object.keys(row)) {
        if (k === 'facilities_ids' || k === 'is_ssnp_covered'
            || k === 'is_dss_training_or_financial_benefit'
            || k.indexOf('benefit_') === 0 || k.indexOf('facilities_card_') === 0
            || k === 'ssnp_explicit' || k === 'dss_explicit' || k === 'dss_benefit_details' || k === 'profession_alias') delete row[k];
      }
    };
    stripDumpBenefit(result.full_form_dump.head_data);
    if (Array.isArray(dumpRows)) dumpRows.forEach((row) => {
      if (!row || typeof row !== 'object') return;
      stripDumpBenefit(row);
      const rel = canonicalRelationName(row.relation || row.relationship || row.relation_name || row.relation_bn || row.relation_en);
      if (rel) row.relation = rel;
      if (rel && RELATION_ID_MAP[rel]) { row.relationship_id = RELATION_ID_MAP[rel]; row.relation_id = RELATION_ID_MAP[rel]; }
    });
  }
  // (v4.9.162) Pending hand corrections ride through a rebuild
  // (session restore / Pull / Import): normalizeOutput used to drop
  // them, so a name fixed before a reload never landed after it.
  // The raw record's own corrections win; the previous record's
  // carry only for the same head person (a different family must
  // never inherit them).
  const corrSource = (raw && raw.corrections && typeof raw.corrections === 'object')
    ? raw.corrections
    : (prev && prev.corrections && headSamePerson ? prev.corrections : null);
  if (corrSource) {
    try { result.corrections = JSON.parse(JSON.stringify(corrSource)); } catch (_) {}
    // (v4.9.171) A pending mobile correction is the hand-edited
    // number — it wins over a pulled/restored old number on the
    // head record too, or the card would show the old one again.
    const corrMobile = result.corrections && result.corrections.head
      ? checkMobileNumber(result.corrections.head.mobile_number).value : '';
    if (corrMobile && result.head) result.head.mobile_number = corrMobile;
    const pickerSource = (raw && raw.nameCorrectionPicker) || (prev && headSamePerson ? prev.nameCorrectionPicker : null);
    if (pickerSource) {
      try { result.nameCorrectionPicker = JSON.parse(JSON.stringify(pickerSource)); } catch (_) {}
    }
  }
  // (v4.9.240) Pull halnagad beneficiary programme/card merges
  // into the head benefit fields here too (not only the later
  // applyHalnagadBenefit paint), so restore/import/pull payloads
  // carrying halnagad alone still yield exactly [162] for a
  // widow/disability/old-age/maternity programme. Hand SSNP No wins.
  const hgRaw = raw && raw.halnagad;
  if (hgRaw && hgRaw.program && result.head) {
    result.head.benefit_status_code = hgRaw.statusCode ?? null;
    result.head.benefit_status_label = hgRaw.statusLabel || '';
    result.head.benefit_status_source = hgRaw.source || '';
    result.head.benefit_status_program = hgRaw.program || '';
    if (!hgRaw.isBeneficiary) {
      result.head.benefit_program = ''; result.head.benefit_card_id = 0;
      result.head.benefit_is_disability = false;
      if (typeof clearAutoBenefitCard === 'function') clearAutoBenefitCard(result.head);
    } else {
      const hgCard = Number(hgRaw.cardId || 0)
        || benefitAutoCardIdFromProgram(hgRaw.program);
      const handNo = result.head.ssnp_explicit === true
        && Number(result.head.is_ssnp_covered) === 0;
      result.head.benefit_program = hgRaw.program;
      result.head.benefit_card_id = hgCard;
      if (handNo) {
        if (hgCard) result.head.benefit_card_hand_deselected = hgCard;
        sanitizeBenefitCards(result.head, { autoCardId: hgCard, benefitEvidence: true });
      } else {
        result.head.is_ssnp_covered = 1;
        result.head.ssnp_explicit = true;
        result.head.benefit_ssnp_auto = true;
        sanitizeBenefitCards(result.head, { autoCardId: hgCard, benefitEvidence: true });
        if (syncDssFromGovCards(result.head)) result.head.benefit_dss_auto = true;
      }
    }
  }
  sanitizeBenefitCardsInData(result);
  return result;
}

// What a field's Copy button puts on the clipboard. The DOB is shown
// with its month name in brackets (15-01[Jan]-1990) so it reads clearly,
// but the website's date box shows DD/MM/YYYY — so the copy strips the
// bracketed month and copies the clean 15/01/1990, the format the site
// reads first. An ISO value (1990-01-15) is reordered, not just slashed.
function copyValueForField(f, targetObj) {
  // PMT leftover picks (v4.9.69): the score copies as its number.
  if (f.key === 'pmt_score_total') {
    return state.lastExtracted ? String(computePmtScoreTotal(state.lastExtracted)) : '';
  }
  // Benefit fields (v4.9.36): cards copy as "162, 163"; Yes/No as words.
  if (f.key === 'facilities_ids') {
    const ids = Array.isArray(targetObj.facilities_ids) ? targetObj.facilities_ids : [];
    return ids.join(', ');
  }
  if (f.key === 'is_ssnp_covered' || f.key === 'is_dss_training_or_financial_benefit' || f.key === 'is_abroad') {
    const v = targetObj[f.key];
    if (v === 1 || v === '1') return 'Yes';
    if (v === 0 || v === '0') return 'No';
    return '';
  }
  if ((f.key === 'profession' || f.key === 'livelihood_profession_id') && targetObj.profession_alias
      && typeof professionAliasDef === 'function' && professionAliasDef(targetObj.profession_alias)) {
    return professionAliasDef(targetObj.profession_alias).label;
  }
  if (f.key === 'abroad_country') {
    const opt = ABROAD_COUNTRY_OPTIONS.find((o) => o.value === normalizeAbroadCountry(targetObj.abroad_country));
    return opt ? opt.label : '';
  }
  const v = displayTextValue(targetObj[f.key]);
  if (f.key !== 'dob') return v;
  const s = String(v).replace(/\[.*?\]/g, '').trim();
  const dmy = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmy) return `${dmy[1].padStart(2, '0')}/${dmy[2].padStart(2, '0')}/${dmy[3]}`;
  const ymd = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (ymd) return `${ymd[3].padStart(2, '0')}/${ymd[2].padStart(2, '0')}/${ymd[1]}`;
  return s;
}

async function copyTextSafe(val) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(val);
      return;
    }
    throw new Error('Fallback to parent window');
  } catch (err) {
    postToParent({ action: 'FC_COPY_TEXT', text: val });
    try {
      const textarea = document.createElement('textarea');
      textarea.value = val;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    } catch (e) {}
  }
}

function bindExtractedDataToThumbnails(data) {
  state.head.forEach((item) => { item.boundRef = null; item.boundRefs = []; });
  state.other.forEach((item) => { item.boundRef = null; item.boundRefs = []; });

  const tagMap = new Map();
  state.head.forEach((item, idx) => tagMap.set(`S1_${idx + 1}`, item));
  state.other.forEach((item, idx) => tagMap.set(`S2_${idx + 1}`, item));

  if (data.head) {
    const h = data.head;
    const ref = { type: 'head' };
    let bound = false;
    if (Array.isArray(h.source_images) && h.source_images.length > 0) {
      h.source_images.forEach((tag) => {
        if (tagMap.has(tag)) {
          addItemRef(tagMap.get(tag), ref);
          bound = true;
        }
      });
    }
    if (!bound && state.head[0]) {
      addItemRef(state.head[0], ref);
    }
  }

  if (Array.isArray(data.family_members)) {
    let fallbackOtherIdx = 0;
    data.family_members.forEach((m, memberIdx) => {
      const ref = { type: 'member', index: memberIdx };
      let bound = false;

      if (Array.isArray(m.source_images) && m.source_images.length > 0) {
        m.source_images.forEach((tag) => {
          if (tagMap.has(tag)) {
            addItemRef(tagMap.get(tag), ref);
            bound = true;
          }
        });
      }

      if (!bound) {
        if (m.relation === 'Husband') {
          const targetHeadImg = state.head.find((it) => getItemRefs(it).length === 0) || state.head[1] || state.head[0];
          if (targetHeadImg) addItemRef(targetHeadImg, ref);
        } else if (state.other[fallbackOtherIdx]) {
          addItemRef(state.other[fallbackOtherIdx], ref);
          fallbackOtherIdx++;
        } else if (state.other[0]) {
          addItemRef(state.other[0], ref);
        }
      }
    });

    // NOTE: photos with no match stay unlinked on purpose. Copying the
    // previous photo's person onto them showed another person's data
    // in the preview, which is worse than showing no link at all.
  }

  renderPreviews('head');
  renderPreviews('other');
}

function renderHouseholdSummaryCard(data) {
  const wrap = $('householdSummaryWrap');
  if (!wrap) return;
  wrap.replaceChildren();

  recalculateHouseholdSummary(data);
  const defs = data.form_defaults;

  const card = document.createElement('div');
  card.className = 'record-card';
  card.style.borderColor = '#bfdbfe';

  const headEl = document.createElement('div');
  headEl.className = 'record-head';
  headEl.style.background = 'var(--accent-soft)';
  headEl.innerHTML = `<span style="color:var(--accent);">Household Counts, Gender &amp; Religion</span><span class="record-tag child-badge">${escapeHtml(defs.religion_label)}</span>`;
  card.appendChild(headEl);

  const pills = document.createElement('div');
  pills.className = 'summary-pills';
  pills.innerHTML = `
    <div class="summary-pill">
      <span class="summary-pill-label">মোট সদস্য (Total)</span>
      <span class="summary-pill-val" id="fcPillTotalMembers">${escapeHtml(defs.total_members)} জন</span>
    </div>
    <div class="summary-pill">
      <span class="summary-pill-label">শিশু &lt;18 (Children)</span>
      <span class="summary-pill-val" id="fcPillChildrenCount">${escapeHtml(defs.children_under_18)} জন</span>
    </div>
    <div class="summary-pill">
      <span class="summary-pill-label">পুরুষ (Male)</span>
      <span class="summary-pill-val" id="fcPillMaleCount">${escapeHtml(defs.male_count)} জন</span>
    </div>
    <div class="summary-pill">
      <span class="summary-pill-label">মহিলা (Female)</span>
      <span class="summary-pill-val" id="fcPillFemaleCount">${escapeHtml(defs.female_count)} জন</span>
    </div>
  `;
  card.appendChild(pills);

  // Who is counted in each group (v4.9.40) — the names behind the
  // numbers, so the user can verify the counts at a glance. Updated
  // on every recalculation.
  const breakdown = document.createElement('div');
  breakdown.id = 'fcCountBreakdown';
  breakdown.style.cssText = 'padding:8px 10px; font-size:12px; line-height:1.7; color:var(--text-main); background:var(--surface-muted); border-radius:6px; margin:0 10px 8px;';
  breakdown.innerHTML = countBreakdownHtml(data);
  // No members yet: hide the box entirely (v4.9.41) — an empty box
  // with "কেউ নেই" lines is noise when the counts are on the pills.
  breakdown.style.display = breakdown.innerHTML ? '' : 'none';
  card.appendChild(breakdown);

  const rows = document.createElement('div');
  rows.className = 'record-rows';

  const makeNumberInput = (id, key, pillId) => {
    const inp = document.createElement('input');
    inp.id = id;
    inp.type = 'number';
    inp.value = String(defs[key] ?? 0);
    inp.style.cssText = 'padding:4px 8px; font-size:12.5px; font-weight:700; border:1px solid var(--border-hover); background:var(--surface); color:var(--text-main); border-radius:5px; width:100%;';
    inp.addEventListener('input', () => {
      // A hand-typed count is an override (v4.9.40): it is stored in
      // form_defaults.count_overrides so the next recalculation keeps
      // it instead of wiping it back to the auto count. Write to the
      // CURRENT form_defaults (state.lastExtracted) — the defs object
      // captured at render time has already been replaced by
      // recalculateHouseholdSummary, so writing to it was lost.
      // Typing the auto value again clears the override, so the count
      // tracks the members once more.
      const n = parseInt(inp.value, 10);
      const val = Number.isFinite(n) ? n : 0;
      const cur = state.lastExtracted && state.lastExtracted.form_defaults;
      if (!cur) return;
      cur[key] = val;
      const groups = householdCountGroups(state.lastExtracted);
      const autoMap = { total_members: groups.total, male_count: groups.male.length, female_count: groups.female.length, children_under_18: groups.children.length };
      if (val === autoMap[key]) {
        if (cur.count_overrides) {
          delete cur.count_overrides[key];
          if (!Object.keys(cur.count_overrides).length) delete cur.count_overrides;
        }
      } else {
        cur.count_overrides = cur.count_overrides || {};
        cur.count_overrides[key] = val;
      }
      if ($(pillId)) $(pillId).textContent = `${val} জন`;
      if ($('fcCountBreakdown')) $('fcCountBreakdown').innerHTML = countBreakdownHtml(state.lastExtracted);
      $('rawJsonOutput').textContent = JSON.stringify(state.lastExtracted, null, 2);
      saveSessionState();
    });
    return inp;
  };

  rows.appendChild(buildCopyRow('মোট সদস্য (Total)', makeNumberInput('fcSummaryTotalMembers', 'total_members', 'fcPillTotalMembers'), () => defs.total_members));
  rows.appendChild(buildCopyRow('পুরুষ সংখ্যা (Male)', makeNumberInput('fcSummaryMaleCount', 'male_count', 'fcPillMaleCount'), () => defs.male_count));
  rows.appendChild(buildCopyRow('মহিলা সংখ্যা (Female)', makeNumberInput('fcSummaryFemaleCount', 'female_count', 'fcPillFemaleCount'), () => defs.female_count));
  rows.appendChild(buildCopyRow('শিশু সংখ্যা (<18)', makeNumberInput('fcSummaryChildrenCount', 'children_under_18', 'fcPillChildrenCount'), () => defs.children_under_18));

  // Religion Selector for Entire Family
  const relSel = document.createElement('select');
  relSel.id = 'fcSummaryReligion';
  relSel.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:700; border:1px solid #bbf7d0; background:var(--emerald-soft); color:var(--emerald); border-radius:5px; width:100%; cursor:pointer;';
  RELIGION_OPTIONS.forEach(opt => {
    const o = document.createElement('option');
    o.value = opt.value;
    o.textContent = opt.label;
    relSel.appendChild(o);
  });
  relSel.value = defs.religion || 'Islam';
  relSel.addEventListener('change', (e) => {
    const newRel = e.target.value;
    const newRelId = RELIGION_ID_MAP[newRel] || 1;
    defs.religion = newRel;
    defs.religion_id = newRelId;
    defs.religion_label = RELIGION_OPTIONS.find(r => r.value === newRel)?.label || newRel;
    if (state.lastExtracted.head) {
      state.lastExtracted.head.religion = newRel;
      state.lastExtracted.head.religion_id = newRelId;
    }
    if (Array.isArray(state.lastExtracted.family_members)) {
      state.lastExtracted.family_members.forEach(m => {
        m.religion = newRel;
        m.religion_id = newRelId;
      });
    }
    renderExtractedCards(state.lastExtracted);
  });
  rows.appendChild(buildCopyRow('ধর্ম (All Religion)', relSel, () => defs.religion_label));

  // Village Name Quick Row (v4.9.181): per-family village like Post
  // Code — editing changes only this family, never the default preset.
  // Blank falls back to the default preset on recalculate/New Form.
  const villageInp = document.createElement('input');
  villageInp.type = 'text';
  villageInp.id = 'fcSummaryVillage';
  villageInp.placeholder = 'গ্রামের নাম';
  villageInp.value = defs.village || areaPresets.village || '';
  villageInp.style.cssText = 'padding:4px 8px; font-size:12.5px; font-weight:700; border:1px solid var(--border-hover); background:var(--surface); color:var(--text-main); border-radius:5px; width:100%;';
  villageInp.addEventListener('input', () => {
    const cur = state.lastExtracted && state.lastExtracted.form_defaults;
    if (!cur) return;
    cur.village = villageInp.value.trim();
    cur.village_custom = !!cur.village;
    $('rawJsonOutput').textContent = JSON.stringify(state.lastExtracted, null, 2);
    saveSessionState();
  });
  rows.appendChild(buildCopyRow('গ্রাম (Village)', villageInp, () => (state.lastExtracted && state.lastExtracted.form_defaults && state.lastExtracted.form_defaults.village) || defs.village));

  // Post Code Quick Row (from NID back or Saved Preset)
  const postInp = document.createElement('input');
  postInp.type = 'text';
  postInp.placeholder = 'e.g. 7030';
  postInp.value = defs.post_code || areaPresets.post_code || '';
  postInp.style.cssText = 'padding:4px 8px; font-size:12.5px; font-weight:700; border:1px solid var(--border-hover); background:var(--surface); color:var(--text-main); border-radius:5px; width:100%;';
  postInp.addEventListener('input', () => {
    const cleanPost = toEnglishDigits(postInp.value).replace(/\D+/g, '');
    postInp.value = cleanPost;
    defs.post_code = cleanPost;
    areaPresets.post_code = cleanPost;
    if ($('presetPostCodeInput')) $('presetPostCodeInput').value = cleanPost;
    saveCredentialsEverywhere(undefined, undefined, areaPresets);
    $('rawJsonOutput').textContent = JSON.stringify(state.lastExtracted, null, 2);
    saveSessionState();
  });
  rows.appendChild(buildCopyRow('পোস্ট কোড (Post Code)', postInp, () => defs.post_code));

  card.appendChild(rows);
  wrap.appendChild(card);
}

// Head-change profession conversion (v4.9.77): the head uses the
// type-34 `profession`, a member the type-44 `livelihood_profession_id`
// — the two lists are different ids for the same work, so a head
// change converts instead of dropping the value (the old code deleted
// both and the DOB derivation refilled Housewife 181 / Homemaker 225,
// wiping a real profession). A type-44 id with no type-34 equivalent
// becomes Labourer 109 (the closest manual work); Service 107 becomes
// Private Job 212 on the way back (the commoner of the two services).
function headProfessionForLivelihood(livelihoodId) {
  if (livelihoodId === undefined || livelihoodId === null || String(livelihoodId).trim() === '') return undefined;
  const v = LIVELIHOOD_TO_HEAD_PROFESSION[Number(livelihoodId)];
  return v === undefined ? undefined : v;
}
function livelihoodForHeadProfession(professionId) {
  if (professionId === undefined || professionId === null || String(professionId).trim() === '') return undefined;
  const v = HEAD_TO_LIVELIHOOD_PROFESSION[Number(professionId)];
  return v === undefined ? undefined : v;
}

// Head-only data (v4.9.77): keys that live on the head record but never
// on a member record — the household's contact, MFS, address, bank,
// PMT picks and pulled PMT answers. A head change moves the ROLE, not
// the household, so these move to the new head instead of being dropped
// with the old head. (The person-level fields — names, DOB, NID,
// education, marital, income, disability, health, SSNP/DSS — already
// travel on the record itself.) Text + id keys mirror normalizeOutput's
// headTextKeys / headIdKeys; the PMT picks come from
// resolveHeadPmtPicks.
const HEAD_ONLY_KEYS = [
  'mobile_number', 'mfs_provider_id', 'mfs_number',
  'pmt_kitchen', 'pmt_dining', 'pmt_land', 'pmt_ownership', 'pmt_water', 'pmt_latrine', 'pmt_electricity', 'pmt_fuel', 'pmt_occupation', 'pmt_occupation_derived_from_agriculture', 'pmt_occupation_before_agriculture', 'pmt_occupation_defaulted_no_labour', 'pmt_lpg', 'pmt_diesel', 'pmt_remittance', 'pmt_assets', 'abroad_derived_from_members', 'pmt_floor', 'pmt_wall', 'pmt_roof', 'pmt_answers', 'program_fields',
  'spouse_name_bn', 'spouse_name_en', 'identification_mark', 'nationality', 'email', 'account_name', 'account_number', 'address_text', 'address_post_code', 'permanent_address_text', 'permanent_address_post_code', 'nominee_en', 'nominee_bn', 'nominee_verification_number', 'nominee_date_of_birth', 'nominee_address', 'nominee_relation_with_beneficiary', 'nominee_nationality', 'mobile_operator', 'account_type_label', 'bank_name', 'branch_name', 'bank_division_name', 'bank_district_name', 'account_owner', 'address_division_name', 'address_district_name', 'address_thana_name', 'address_union_name', 'address_pouro_name', 'address_city_name', 'address_city_thana_name', 'address_district_pouro_name', 'address_ward_name', 'address_location_type_name', 'address_ward_key', 'permanent_address_division_name', 'permanent_address_district_name', 'permanent_address_thana_name', 'permanent_address_union_name', 'permanent_address_pouro_name', 'permanent_address_city_name', 'permanent_address_city_thana_name', 'permanent_address_district_pouro_name', 'permanent_address_ward_name', 'permanent_address_location_type_name', 'permanent_address_ward_key', 'house_size', 'no_of_room_name',
  'mobile_operator_id', 'disability_id', 'account_type', 'bank_name_id', 'branch_name_id', 'bank_division_id', 'bank_district_id', 'account_owner_id', 'address_division_id', 'address_district_id', 'address_thana_id', 'address_union_id', 'address_pouro_id', 'address_city_id', 'address_city_thana_id', 'address_district_pouro_id', 'address_ward_id', 'address_location_type_id', 'address_sub_location_type_id', 'permanent_address_division_id', 'permanent_address_district_id', 'permanent_address_thana_id', 'permanent_address_union_id', 'permanent_address_pouro_id', 'permanent_address_city_id', 'permanent_address_city_thana_id', 'permanent_address_district_pouro_id', 'permanent_address_ward_id', 'permanent_address_location_type_id', 'permanent_address_sub_location_type_id', 'same_as_permanent', 'no_of_room', 'program_male', 'program_female', 'program_hijra', 'program_abroad_male', 'program_abroad_female', 'program_abroad_hijra'
];

// Head corrections (v4.9.33): when the user changes the head's
// education, profession or marital status on the card AFTER a fill,
// the change is recorded here so the next Auto-Fill overwrites the
// form's value instead of skipping the already-filled field. (v4.9.120)
// Name corrections: the same, for the head's name fields — as TEXT,
// not option ids. The old comment claimed the text fields (name,
// DOB, NID, gender, religion) "are already written unconditionally
// by the injector on every fill, so they need no correction" — that
// is wrong for the names the site LOCKED after verification /
// migration: the injector skips a locked name on every pass, so a
// fix typed in the panel never landed. A hand edit of a name now
// records a correction, and only a recorded correction may
// overwrite a locked name — never a derivation, AI extraction or
// pulled value. A blank (—) clears the correction and the
// head_options override, letting the injector derive the value
// again. The corrections are cleared on a successful fill (see the
// FC_AUTOFILL_RESPONSE handler), so a later hand-change on the form
// is never overwritten by a stale one.
const HEAD_CORRECTION_KEYS = ['education_status_id', 'profession', 'profession_alias', 'livelihood_profession_id', 'estimate_annual_income', 'is_gov_job_holder', 'marital_status', 'is_currently_student'];
const HEAD_NAME_CORRECTION_KEYS = ['name_bn', 'name_en', 'father_name_bn', 'father_name_en', 'mother_name_bn', 'mother_name_en'];
// Mobile (v4.9.171): same text-correction path — halnagad locks the
// head mobile, so a hand-edited number never landed without one.
const HEAD_TEXT_CORRECTION_KEYS = [...HEAD_NAME_CORRECTION_KEYS, 'mobile_number'];
function recordHeadCorrection(key, value, fromPicker) {
  const isName = HEAD_NAME_CORRECTION_KEYS.includes(key);
  const isText = HEAD_TEXT_CORRECTION_KEYS.includes(key);
  // (v4.9.228) Any panel change records a correction, so Auto-Fill
  // applies it on refill and never fast-path skips past it.
  if (!key || /(_derived|_explicit|_hand_|_before_|_defaulted)/.test(key)) return;
  if (!state.lastExtracted) return;
  const d = state.lastExtracted;
  d.corrections = d.corrections || {};
  d.corrections.head = d.corrections.head || {};
  if (key === 'profession_alias') {
    // '' is an explicit clear, not a missing correction: it stops a
    // previous teacher alias resurrecting over generic Service.
    const alias = typeof normalizeProfessionAlias === 'function' ? normalizeProfessionAlias(value) : '';
    d.corrections.head[key] = alias;
    d.form_defaults = d.form_defaults || {};
    d.form_defaults.head_options = d.form_defaults.head_options || {};
    if (alias) d.form_defaults.head_options.profession_alias = alias;
    else delete d.form_defaults.head_options.profession_alias;
  } else if (Array.isArray(value)) {
    d.corrections.head[key] = value.map((v) => (v && typeof v === 'object') ? { ...v } : v);
  } else if (isText || typeof value === 'string') {
    const text = (value === null || value === undefined) ? '' : String(value).trim();
    if (text === '') delete d.corrections.head[key];
    else d.corrections.head[key] = text;
  } else {
    d.form_defaults = d.form_defaults || {};
    d.form_defaults.head_options = d.form_defaults.head_options || {};
    if (value === null || value === undefined || value === '') {
      delete d.corrections.head[key];
      if (key === 'education_status_id') delete d.form_defaults.head_options.education_status;
      if (key === 'profession') delete d.form_defaults.head_options.profession;
      if (key === 'marital_status') delete d.form_defaults.head_options.marital_status;
    } else {
      d.corrections.head[key] = Number.isFinite(Number(value)) ? Number(value) : value;
      if (key === 'education_status_id') d.form_defaults.head_options.education_status = Number(value);
      if (key === 'profession') d.form_defaults.head_options.profession = Number(value);
      if (key === 'marital_status') d.form_defaults.head_options.marital_status = Number(value);
    }
  }
  // Student flag (v4.9.78): a hand pick marks the flag hand-set, so
  // later derivations leave it alone; clearing the pick un-marks it.
  // (The injector's head member row reads the flag from the head
  // record — the correction itself is what forces a re-fill to
  // re-write the row.)
  if (key === 'is_currently_student') {
    if (value === null || value === undefined || value === '') studentFlagHandSet.delete('head');
    else studentFlagHandSet.add('head');
  }
  if (!Object.keys(d.corrections.head).length) delete d.corrections.head;
  if (!Object.keys(d.corrections).length) delete d.corrections;
  // (v4.9.162) Picker-origin marker: a spelling-picker pick records
  // a correction for the next fill, but the portal stays absolute
  // on repaint (v4.9.129) — only a typed hand edit is protected
  // from a portal repaint. A typed edit clears the marker.
  if (isName) {
    d.nameCorrectionPicker = d.nameCorrectionPicker || {};
    d.nameCorrectionPicker.head = d.nameCorrectionPicker.head || {};
    if (fromPicker && d.corrections && d.corrections.head && d.corrections.head[key]) d.nameCorrectionPicker.head[key] = 1;
    else delete d.nameCorrectionPicker.head[key];
  }
  saveSessionState();
}

// Member corrections (v4.9.77): the member-card equivalent of
// recordHeadCorrection — when the user changes a member's option field
// on the card after a fill, record it so the injector's option sync
// overwrites the form's value on the next fill instead of skipping it
// as "already filled". Keyed by the member's NID/BRN (the person, not
// the row), so they survive reordering and follow the person if she
// becomes head. Only the option-sync fields are recorded — SSNP/DSS/
// cards flow through the row loop's provided-flags, and income through
// its own differs-rule, so they need no correction. (v4.9.120) Name
// corrections: the same, for the member's name fields — as TEXT, not
// option ids. A member row is never site-locked (only the self/head
// row locks), so a member name fix already lands through the normal
// fill; the correction still records it, so the landing check can
// verify it and the fast path never swallows it. Member cards show
// no EN parent names (the site member form has none), so only the
// four keys a member card shows are recorded. A blank (—) clears
// the correction. The corrections are cleared on a successful fill (see
// the FC_AUTOFILL_RESPONSE handler), so a later hand-change on the form
// is never overwritten by a stale one.
const MEMBER_CORRECTION_KEYS = ['education_status_id', 'livelihood_profession_id', 'profession_alias', 'estimate_annual_income', 'is_gov_job_holder', 'maritial_status_id', 'literacy_id', 'health_condition_id', 'disability_type_id', 'is_currently_student'];
const MEMBER_NAME_CORRECTION_KEYS = ['name_bn', 'name_en', 'father_name_bn', 'mother_name_bn'];
function recordMemberCorrection(memberRecord, key, value, fromPicker) {
  if (!memberRecord) return;
  // The card notifies a marital change as 'marital_status'; the
  // member row's key is the site's typo 'maritial_status_id'.
  const normKey = key === 'marital_status' ? 'maritial_status_id' : key;
  const isName = MEMBER_NAME_CORRECTION_KEYS.includes(normKey);
  if (!normKey || /(_derived|_explicit|_hand_|_before_|_defaulted)/.test(normKey)) return;
  if (!state.lastExtracted) return;
  let idKey = canonicalCorrectionIdKey(memberRecord.nid_or_brn || memberRecord.nid || memberRecord.brn_id || '', memberRecord.dob, memberRecord.doc_type);
  if (!idKey) {
    const idx = Array.isArray(state.lastExtracted.family_members)
      ? state.lastExtracted.family_members.indexOf(memberRecord) : -1;
    if (idx < 0) return;
    idKey = 'idx:' + idx;
  }
  const d = state.lastExtracted;
  d.corrections = d.corrections || {};
  d.corrections.members = d.corrections.members || {};
  if (normKey === 'profession_alias') {
    d.corrections.members[idKey] = d.corrections.members[idKey] || {};
    d.corrections.members[idKey][normKey] = typeof normalizeProfessionAlias === 'function'
      ? normalizeProfessionAlias(value) : '';
  } else if (Array.isArray(value)) {
    d.corrections.members[idKey] = d.corrections.members[idKey] || {};
    d.corrections.members[idKey][normKey] = value.slice();
  } else if (isName || typeof value === 'string') {
    const text = (value === null || value === undefined) ? '' : String(value).trim();
    if (text === '') {
      if (d.corrections.members[idKey]) {
        delete d.corrections.members[idKey][normKey];
        if (!Object.keys(d.corrections.members[idKey]).length) delete d.corrections.members[idKey];
      }
    } else {
      d.corrections.members[idKey] = d.corrections.members[idKey] || {};
      d.corrections.members[idKey][normKey] = text;
    }
  } else if (value === null || value === undefined || value === '') {
    if (d.corrections.members[idKey]) {
      delete d.corrections.members[idKey][normKey];
      if (!Object.keys(d.corrections.members[idKey]).length) delete d.corrections.members[idKey];
    }
    // Student flag (v4.9.78): clearing the pick un-marks it hand-set.
    if (normKey === 'is_currently_student') studentFlagHandSet.delete(idKey);
  } else {
    d.corrections.members[idKey] = d.corrections.members[idKey] || {};
    d.corrections.members[idKey][normKey] = Number.isFinite(Number(value)) ? Number(value) : value;
    // Student flag (v4.9.78): a hand pick marks the flag hand-set, so
    // later derivations leave it alone.
    if (normKey === 'is_currently_student') studentFlagHandSet.add(idKey);
  }
  if (!Object.keys(d.corrections.members).length) delete d.corrections.members;
  if (!Object.keys(d.corrections).length) delete d.corrections;
  if (isName) {
    d.nameCorrectionPicker = d.nameCorrectionPicker || {};
    d.nameCorrectionPicker.members = d.nameCorrectionPicker.members || {};
    d.nameCorrectionPicker.members[idKey] = d.nameCorrectionPicker.members[idKey] || {};
    if (fromPicker && d.corrections && d.corrections.members && d.corrections.members[idKey] && d.corrections.members[idKey][normKey]) {
      d.nameCorrectionPicker.members[idKey][normKey] = 1;
    } else delete d.nameCorrectionPicker.members[idKey][normKey];
  }
  saveSessionState();
}

// Head change (v4.9.37): make the member at memberIdx the head. The
// old head becomes a member at the same position, every other
// member's relation is recomputed for the new head (null = could not
// derive, set to Other Relative for the user to pick), and the
// summary is recalculated. (v4.9.77) The household's head-only data
// (mobile, MFS, address, bank, PMT picks and pulled PMT answers)
// moves to the new head, both professions are converted between the
// type-34 and type-44 lists instead of being dropped, the Halnagad
// detection is kept (the injector re-detects it for the new head on
// the next fill), and corrections follow the PERSON — the old head's
// head-corrections become member corrections keyed by her NID/BRN
// and the new head's member corrections become head corrections.
// Deleting the corrections (the old code) lost the user's hand
// corrections; keeping them under `corrections.head` unchanged would
// force the OLD head's education/profession/marital onto the NEW head.
// The head is always a woman (v4.9.47): a male member cannot be made
// head. Gender comes from the record, falling back to the relation
// (Son / Husband / ... are male). Pure function, so it is easy to test.
function canMakeHead(member) {
  if (!member) return false;
  const g = (member.gender && GENDER_ID_MAP[member.gender])
    ? member.gender
    : (RELATION_GENDER_MAP[canonicalRelationName(member.relation)] || '');
  return g !== 'Male';
}

function makeMemberHead(memberIdx) {
  const data = state.lastExtracted;
  if (!data || !Array.isArray(data.family_members) || !data.family_members[memberIdx]) return;
  const oldHead = data.head;
  const newHead = data.family_members[memberIdx];
  if (!canMakeHead(newHead)) {
    setStatus('প্রধান সবসময় নারী — পুরুষ সদস্যকে প্রধান করা যাবে না।', 'err');
    return;
  }
  const recalc = recalculateRelationsForNewHead(oldHead, data.family_members, memberIdx);
  if (!recalc) return;
  const headRec = { ...newHead, relation: 'Head/Self', relationship_id: 260 };
  const oldHeadRel = recalc.oldHeadNewRel || 'Other Relative';
  const oldHeadRec = { ...oldHead, relation: oldHeadRel, relationship_id: RELATION_ID_MAP[oldHeadRel] || 263 };
  // Role-specific profession (v4.9.77): the head uses the type-34
  // `profession`, a member the type-44 `livelihood_profession_id`.
  // Convert instead of dropping — the old code deleted both and the
  // DOB derivation refilled Housewife 181 / Homemaker 225, wiping a
  // real profession (a Farmer head became a Housewife). A blank stays
  // blank for the derivation to fill. The stale other-role key is
  // removed, so a type-44 value never lands on the head form (or a
  // type-34 value on a member row). A converted value is never blank,
  // so the derivation below leaves it alone.
  // (v4.9.167) The head record carries BOTH ids, so the exact row
  // livelihood survives: member Domestic Worker 219 becomes head
  // 109 + 219 (গৃহকর্মী), never a plain Laborer. The old head keeps
  // her exact livelihood (219 included) as a member.
  const newLivelihood = newHead.livelihood_profession_id;
  if (validLivelihoodId(newLivelihood)) {
    headRec.livelihood_profession_id = Number(newLivelihood);
    const converted = headProfessionForLivelihood(newLivelihood);
    if (converted !== undefined) headRec.profession = converted;
  }
  syncHeadProfession(headRec);
  const oldProf = oldHead.profession;
  delete oldHeadRec.profession;
  delete oldHeadRec._profession_defaulted;
  if (validLivelihoodId(oldHead.livelihood_profession_id)) {
    oldHeadRec.livelihood_profession_id = Number(oldHead.livelihood_profession_id);
  } else if (oldProf !== undefined && oldProf !== null && String(oldProf).trim() !== '') {
    const converted = livelihoodForHeadProfession(oldProf);
    if (converted !== undefined) oldHeadRec.livelihood_profession_id = converted;
  }
  // (v4.9.87) ID key follows the role, like the profession conversion
  // above: a head carries `nid`, a member carries `nid_or_brn`. The
  // plain spreads above copy the number under the WRONG key (the new
  // head's `nid_or_brn`, the old head's `nid`), so both cards went
  // blank at once — and the next rebuild destroyed both NIDs for good.
  // The stale other-role key is removed, so a wrong-key value never
  // survives on the record.
  headRec.nid = newHead.nid_or_brn || newHead.nid || newHead.brn_id || '';
  delete headRec.nid_or_brn;
  oldHeadRec.nid_or_brn = oldHead.nid || oldHead.nid_or_brn || oldHead.brn_id || '';
  delete oldHeadRec.nid;
  // (v4.9.77) The household's head-only data moves to the new head —
  // mobile, MFS, address, bank, PMT picks and pulled PMT answers —
  // and off the old head's member record (it belongs to the role, not
  // the person). The people themselves already travel on the record
  // spreads above.
  for (const k of HEAD_ONLY_KEYS) {
    if (oldHead[k] !== undefined) headRec[k] = oldHead[k];
    delete oldHeadRec[k];
  }
  // Abroad (v4.9.156): the toggle is member-only — the new head
  // drops hers, the old head starts as a member at No.
  delete headRec.is_abroad;
  delete headRec.abroad_country;
  oldHeadRec.is_gov_job_holder = typeof govtJobFlagForRecord === 'function'
    ? govtJobFlagForRecord(oldHeadRec) : (Number(oldHeadRec.livelihood_profession_id) === 213 ? 1 : 0);
  oldHeadRec.is_abroad = 0;
  delete oldHeadRec.abroad_country;
  const members = data.family_members.map((m, i) => {
    if (i === memberIdx) return oldHeadRec;
    const nr = recalc.relsByIdx[i];
    if (nr) return { ...m, relation: nr, relationship_id: RELATION_ID_MAP[nr] || 263 };
    return { ...m, relation: 'Other Relative', relationship_id: 263 };
  });
  data.head = headRec;
  data.family_members = members;
  // (v4.9.77) The Halnagad detection is kept, not nulled: it is the
  // household's migration note, and the injector re-detects the
  // programme for the new head on the next fill (applyHalnagadBenefit
  // then mirrors it onto her). Nulling it dropped the note the user
  // had just pulled.
  renderHalnagadNote();
  // (v4.9.77) Pulled photos are by PERSON, not by role: the Applicant
  // Photo (image) and Signature slots depict the OLD head, so they
  // must not ride along to the new head — the next Auto-Fill would
  // upload her photo as the new head's. The House Photo is the
  // household's, so it stays; nominee slots (if any) stay too. The
  // new head has no photo yet — pull or upload hers.
  if (Array.isArray(state.pulledImages)) {
    state.pulledImages = state.pulledImages.filter((im) => im && im.slot !== 'image' && im.slot !== 'signature');
  }
  // (v4.9.77) Corrections follow the PERSON, not the role — see the
  // comment above makeMemberHead. The old head's head-corrections and
  // head_options become member corrections keyed by her NID/BRN; the
  // new head's member corrections become head corrections and
  // head_options. Any other member's corrections are kept as-is.
  const oldHeadIdKey = canonicalCorrectionIdKey(oldHead.nid_or_brn || oldHead.nid || oldHead.brn_id || '', oldHead.dob, oldHead.doc_type);
  const newHeadIdKey = canonicalCorrectionIdKey(newHead.nid_or_brn || newHead.nid || newHead.brn_id || '', newHead.dob, newHead.doc_type);
  const nextMembers = (data.corrections && data.corrections.members) ? { ...data.corrections.members } : {};
  let nextHead = null;
  const oldHeadCorr = (data.corrections && data.corrections.head) || null;
  const oldHeadOpts = (data.form_defaults && data.form_defaults.head_options) || null;
  if (oldHeadIdKey && (oldHeadCorr || oldHeadOpts)) {
    const mc = { ...(nextMembers[oldHeadIdKey] || {}) };
    const edu = oldHeadCorr && oldHeadCorr.education_status_id !== undefined ? oldHeadCorr.education_status_id : (oldHeadOpts && oldHeadOpts.education_status);
    if (edu !== undefined && edu !== null && String(edu).trim() !== '') mc.education_status_id = Number(edu);
    const prof = oldHeadCorr && oldHeadCorr.profession !== undefined ? oldHeadCorr.profession : (oldHeadOpts && oldHeadOpts.profession);
    const oldAlias = oldHeadCorr && Object.prototype.hasOwnProperty.call(oldHeadCorr, 'profession_alias')
      ? oldHeadCorr.profession_alias : (oldHeadOpts && oldHeadOpts.profession_alias);
    if (oldAlias !== undefined) mc.profession_alias = typeof normalizeProfessionAlias === 'function' ? normalizeProfessionAlias(oldAlias) : '';
    if (prof !== undefined && prof !== null && String(prof).trim() !== '') {
      const aliasDef = typeof professionAliasDef === 'function' ? professionAliasDef(oldAlias || oldHead.profession_alias) : null;
      const conv = aliasDef ? aliasDef.memberProfessionId
        : ((Number(prof) === 109 && Number(oldHead.livelihood_profession_id) === 219)
          ? 219 : livelihoodForHeadProfession(prof));
      if (conv !== undefined) mc.livelihood_profession_id = conv;
    }
    if (oldHeadCorr && oldHeadCorr.estimate_annual_income !== undefined) mc.estimate_annual_income = oldHeadCorr.estimate_annual_income;
    if (oldHeadCorr && oldHeadCorr.is_gov_job_holder !== undefined) mc.is_gov_job_holder = oldHeadCorr.is_gov_job_holder;
    const mar = oldHeadCorr && oldHeadCorr.marital_status !== undefined ? oldHeadCorr.marital_status : (oldHeadOpts && oldHeadOpts.marital_status);
    if (mar !== undefined && mar !== null && String(mar).trim() !== '') mc.maritial_status_id = Number(mar);
    // Student flag (v4.9.78): follows the PERSON, not the seat — the
    // old head's hand-set flag becomes her member correction.
    if (oldHeadCorr && oldHeadCorr.is_currently_student !== undefined && oldHeadCorr.is_currently_student !== null) mc.is_currently_student = Number(oldHeadCorr.is_currently_student);
    // Name corrections (v4.9.120): follow the PERSON too — the old
    // head's name corrections become her member corrections (the
    // four keys a member row carries; her parents' EN corrections
    // are dropped — a member row has no EN parent fields, so there
    // is nothing to force).
    if (oldHeadCorr) {
      for (const k of MEMBER_NAME_CORRECTION_KEYS) {
        if (oldHeadCorr[k] !== undefined && oldHeadCorr[k] !== null && String(oldHeadCorr[k]).trim() !== '') mc[k] = String(oldHeadCorr[k]).trim();
      }
    }
    if (Object.keys(mc).length) nextMembers[oldHeadIdKey] = mc;
    else delete nextMembers[oldHeadIdKey];
  }
  const newHeadMemberCorr = (newHeadIdKey && nextMembers[newHeadIdKey]) || null;
  if (newHeadMemberCorr) {
    const hc = {};
    if (newHeadMemberCorr.education_status_id !== undefined && newHeadMemberCorr.education_status_id !== null) hc.education_status_id = Number(newHeadMemberCorr.education_status_id);
    if (Object.prototype.hasOwnProperty.call(newHeadMemberCorr, 'profession_alias')) {
      hc.profession_alias = typeof normalizeProfessionAlias === 'function'
        ? normalizeProfessionAlias(newHeadMemberCorr.profession_alias) : '';
    }
    if (newHeadMemberCorr.livelihood_profession_id !== undefined && newHeadMemberCorr.livelihood_profession_id !== null) {
      const aliasDef = typeof professionAliasDef === 'function'
        ? professionAliasDef(newHeadMemberCorr.profession_alias || newHead.profession_alias) : null;
      const conv = aliasDef ? aliasDef.headProfessionId
        : headProfessionForLivelihood(newHeadMemberCorr.livelihood_profession_id);
      if (conv !== undefined) hc.profession = conv;
      hc.livelihood_profession_id = Number(newHeadMemberCorr.livelihood_profession_id);
    }
    if (newHeadMemberCorr.estimate_annual_income !== undefined) hc.estimate_annual_income = newHeadMemberCorr.estimate_annual_income;
    if (newHeadMemberCorr.is_gov_job_holder !== undefined) hc.is_gov_job_holder = newHeadMemberCorr.is_gov_job_holder;
    const newMar = newHeadMemberCorr.maritial_status_id !== undefined ? newHeadMemberCorr.maritial_status_id : newHeadMemberCorr.marital_status;
    if (newMar !== undefined && newMar !== null) hc.marital_status = Number(newMar);
    // Student flag (v4.9.78): follows the PERSON — the new head's
    // hand-set member flag becomes her head correction.
    if (newHeadMemberCorr.is_currently_student !== undefined && newHeadMemberCorr.is_currently_student !== null) hc.is_currently_student = Number(newHeadMemberCorr.is_currently_student);
    // Name corrections (v4.9.120): follow the PERSON — the new
    // head's member name corrections become head corrections.
    for (const k of MEMBER_NAME_CORRECTION_KEYS) {
      if (newHeadMemberCorr[k] !== undefined && newHeadMemberCorr[k] !== null && String(newHeadMemberCorr[k]).trim() !== '') hc[k] = String(newHeadMemberCorr[k]).trim();
    }
    if (Object.keys(hc).length) nextHead = hc;
    delete nextMembers[newHeadIdKey];
  }
  const nextCorrections = {};
  if (nextHead) nextCorrections.head = nextHead;
  if (Object.keys(nextMembers).length) nextCorrections.members = nextMembers;
  if (Object.keys(nextCorrections).length) data.corrections = nextCorrections;
  else delete data.corrections;
  // form_defaults.head_options mirrors the head corrections (the
  // persistent copy — the transient corrections are cleared on a
  // successful fill, the options stay). Move them with the person
  // too: the new head's become the options, the old head's are gone
  // (they live on as her member corrections above).
  if (data.form_defaults) {
    if (nextHead) {
      data.form_defaults.head_options = {
        ...(nextHead.education_status_id !== undefined ? { education_status: nextHead.education_status_id } : {}),
        ...(nextHead.profession !== undefined ? { profession: nextHead.profession } : {}),
        ...(nextHead.profession_alias ? { profession_alias: nextHead.profession_alias } : {}),
        ...(nextHead.marital_status !== undefined ? { marital_status: nextHead.marital_status } : {}),
      };
    } else {
      delete data.form_defaults.head_options;
    }
  }
  renderExtractedCards(data);
  const unknown = Object.values(recalc.relsByIdx).filter((r) => !r).length + (recalc.oldHeadNewRel ? 0 : 1);
  setStatus(`Head is now ${headRec.name_bn || headRec.name_en || 'the selected member'} — relations recalculated.${unknown ? ` ${unknown} relation(s) could not be worked out and are set to Other Relative — please pick them.` : ' Please check the relations, then Auto-Fill.'}`, 'ok');
}

// Manual entry (v4.9.37): add a blank member card the user fills by
// hand (no photo, no AI, no internet). The summary recounts
// automatically on every change.
// A blank form (v4.9.48, v4.9.51): the New Form button's record — an
// empty head (Female, the head is always a woman) and no members yet.
// The head carries the fixed defaults (they do not depend on a DOB:
// Housewife 181, Married 101, not disabled, কর্মক্ষম 203, SSNP/DSS
// No) so the card shows them at once; education stays blank until a
// DOB is typed, then the derivation fills it. The user types every
// name by hand and adds members with Add Member; no photos or AI
// extract needed.
function blankFormData() {
  // PMT leftover picks (v4.9.69): the user defaults — kitchen Yes,
  // dining No, land 0.5 acre, diesel 0, LPG 0 (fuel is wood). The
  // floor/wall/roof stay empty on every fresh form (v4.9.122: no
  // sticky default — the user picks them on each form).
  return {
    head: {
      gender: 'Female', gender_id: 2,
      religion: 'Islam', religion_id: 1,
      doc_type: 'NID',
      name_bn: '', name_en: '',
      father_name_bn: '', father_name_en: '',
      mother_name_bn: '', mother_name_en: '',
      nid: '', dob: '', source_images: [],
      // Fixed head defaults (v4.9.51) — education stays blank: it
      // needs an age, and the DOB derivation fills it when a DOB is typed.
      profession: 181, livelihood_profession_id: 225, marital_status: 101,
      is_disabled: 0, health_condition_id: 203,
      // Student flag (v4.9.78): a blank head is a Housewife (181), so
      // No (0) is the right default; a hand-picked Student (106)
      // flips it to Yes, and the DOB derivation syncs it.
      is_currently_student: 0,
      is_ssnp_covered: 0, ssnp_explicit: false, facilities_ids: [],
      is_dss_training_or_financial_benefit: 0, dss_explicit: false,
      dss_benefit_details: '',
      pmt_kitchen: 297, pmt_dining: 292, pmt_land: 405, pmt_diesel: 596, pmt_lpg: 590, pmt_ownership: 572, pmt_remittance: 276, pmt_water: 399, pmt_latrine: 386, pmt_electricity: 568, pmt_fuel: 550,
      // Q22 no-labour default (v4.9.218): a blank form's Housewife
      // head + no members has no labour-like profession.
      pmt_occupation: 404, pmt_occupation_defaulted_no_labour: true,
      program_abroad_male: 0, program_abroad_female: 0, program_abroad_hijra: 0,
      pmt_assets: [559, 563, 435, 591],
      pmt_floor: undefined,
      pmt_wall: undefined,
      pmt_roof: undefined
    },
    family_members: []
  };
}

function newBlankForm() {
  if (typeof clearCurrentFamilyCheckResult === 'function') clearCurrentFamilyCheckResult();
  clearIdentityVerdicts();
  // A fresh form: clear the previous family's photos too, like Reset
  // does — the blank form starts with nothing attached to it.
  state.head = [];
  state.other = [];
  state.pulledImages = [];
  // (v4.9.84) Fresh start: no extraction has been attempted for this form.
  state.extractionAttempted = false;
  // (v4.9.85) A manual New Form: the Form Photos / Household / 2500
  // gate stays open from the start, so all four cards show.
  state.manualNewForm = true;
  state.pulledCardExpanded = true;
  state.lastExtracted = blankFormData();
  renderPreviews('head');
  renderPreviews('other');
  renderExtractedCards(state.lastExtracted);
  // (v4.9.83) Re-render the Form Photos card too, or the previous
  // family's thumbnails stay on screen until some other render.
  renderPulledImages();
  $('autofillBtn').disabled = false; { const rb=$('requestBtn'); if(rb) rb.disabled=false; }
  saveSessionState();
  setStatus('Blank form — type every name by hand. Add members with + সদস্য যোগ করুন.', 'ok');
}

function addManualMember() {
  const data = state.lastExtracted;
  if (!data) return;
  if (!Array.isArray(data.family_members)) data.family_members = [];
  data.family_members.push({
    relation: 'Auto', relationship_id: null,
    gender: '', gender_id: null,
    religion: '', religion_id: null,
    name_bn: '', name_en: '',
    father_name_bn: '', father_name_en: '',
    mother_name_bn: '', mother_name_en: '',
    doc_type: 'NID', dob: '', nid: '', nid_or_brn: '',
    is_disabled: 0, health_condition_id: 203,
    // Student flag (v4.9.78): NOT defaulted here — a blank member has
    // no age and no profession yet, so the derivation sets the flag
    // (6-24 => Yes, 0-5 => No) when a DOB is typed. A 0 here would
    // have looked like a hand-set No.
    // Annual income starts at 0 (v4.9.66) — a blank income glows red
    // in the card, and 0 is what the form gets for a non-husband.
    estimate_annual_income: 0,
    // Benefit defaults are No (0) — the user asked for No as the default.
    is_ssnp_covered: 0, ssnp_explicit: false, facilities_ids: [],
    is_dss_training_or_financial_benefit: 0, dss_explicit: false,
      dss_benefit_details: '',
    is_abroad: 0,
    source_images: []
  });
  renderExtractedCards(data);
  setStatus('Blank member added — type the details by hand. Gender and religion fill themselves from the name (মোঃ / মোছাঃ).', 'ok');
}

// Member order (v4.9.174): ↑/↓ on a member card swaps it with the
// adjacent member. The order IS data.family_members order — the
// session save, Export JSON and the Auto-Fill payload all carry the
// array as-is, and a restore/import (preserveOrder) keeps it. Every
// per-person extra is keyed by the person's NID/BRN, not position
// (corrections, verdicts, portal names, student-flag hand marks),
// and income/country/photos ride on the record itself, so all of it
// follows the person. The head never moves. A pending typed edit is
// flushed first: inputs write to the record on 'input', but the DOB
// normalize / ID conversion run on blur, and the re-render would
// drop the focused field before that blur ever fired.
function moveMember(memberIdx, dir) {
  const data = state.lastExtracted;
  if (!data || !Array.isArray(data.family_members)) return;
  const targetIdx = memberIdx + dir;
  if (!data.family_members[memberIdx] || targetIdx < 0 || targetIdx >= data.family_members.length) return;
  const active = document.activeElement;
  const cardsEl = $('visualCards');
  if (active && active !== document.body && typeof active.blur === 'function'
      && cardsEl && cardsEl.contains(active)) active.blur();
  const tmp = data.family_members[memberIdx];
  data.family_members[memberIdx] = data.family_members[targetIdx];
  data.family_members[targetIdx] = tmp;
  renderExtractedCards(data);
}

// Remove a member card from the panel (not from the form — a re-pull
// brings it back). The head cannot be removed here; use Make Head
// on another member first.
function removeMember(memberIdx) {
  const data = state.lastExtracted;
  if (!data || !Array.isArray(data.family_members) || !data.family_members[memberIdx]) return;
  const m = data.family_members[memberIdx];
  data.family_members.splice(memberIdx, 1);
  renderExtractedCards(data);
  setStatus(`Removed ${m.name_bn || m.name_en || 'member'} from the panel.`, 'ok');
}

// Cash usage — the 2500 Tk distribution (v4.9.37). One amount per
// type-46 category; the total must not pass the cap (2500, or the
// cap the site sent on Pull). Amounts live in data.cash_usages
// (sent to the injector, which writes the form's cashUsageRows).
function cashUsageTotal(data) {
  const usages = data && Array.isArray(data.cash_usages) ? data.cash_usages : [];
  return usages.reduce((s, u) => s + (Number(u && u.amount || 0) > 0 ? Number(u.amount) : 0), 0);
}
function cashCapOf(data){ const c=Number(data&&data.cash_usage_cap||0); return c>0?c:2500; }
function canonicalCashUsages(list){ const by=new Map(); (Array.isArray(list)?list:[]).forEach(u=>{ if(!u)return; const id=Number(u.lookup_id??u.id); if(!(id>=266&&id<=274))return; const amt=Math.max(0,Math.round(Number(u.amount||0)||0)); const prev=by.get(id); by.set(id,{lookup_id:id,amount:prev?Math.max(prev.amount,amt):amt,other_detail:String(u.other_detail||(prev&&prev.other_detail)||'').trim()||null,explicit_zero:u.explicit_zero===true||amt===0}); }); return [...by.values()].filter(u=>u.amount>0||u.other_detail||u.explicit_zero); }
function cashAutofillWarning(cashInfo, data) {
  if (!cashInfo) return '';
  if (cashInfo.cashVerified && Number(cashInfo.effectiveTotal) !== CASH_USAGE_CAP) {
    return `⚠ নগদ অর্থ ব্যবহারের মোট ${Number(cashInfo.effectiveTotal) || 0} টাকা — ঠিক ${CASH_USAGE_CAP} টাকা হতে হবে।`;
  }
  if (!cashInfo.cashVerified && cashUsageTotal(data) !== CASH_USAGE_CAP) {
    return `⚠ নগদ অর্থ ব্যবহারের মোট যাচাই করা যায়নি — ঠিক ${CASH_USAGE_CAP} টাকা আছে কিনা দেখে নিন।`;
  }
  return '';
}
function cashUsageWarningText(total) {
  if (total === CASH_USAGE_CAP) return '';
  if (total > 0) return `⚠ নগদ অর্থ ব্যবহারের মোট ${total} টাকা — ঠিক ${CASH_USAGE_CAP} টাকা হতে হবে।`;
  return `⚠ প্যানেলে নগদ অর্থ ব্যবহার দেওয়া হয়নি — ওয়েবসাইটে দেওয়া না থাকলে ঠিক ${CASH_USAGE_CAP} টাকা দিতে হবে।`;
}
function buildCashUsageCard(data) {
  const card = document.createElement('div');
  card.className = 'record-card';
  const cap = Number(data.cash_usage_cap || CASH_USAGE_CAP) || CASH_USAGE_CAP;

  const headEl = document.createElement('div');
  headEl.className = 'record-head';
  const titleSpan = document.createElement('span');
  titleSpan.textContent = '২৫০০ টাকা বিতরণ (Cash Usage)';
  const tagSpan = document.createElement('span');
  tagSpan.className = 'record-tag';
  headEl.append(titleSpan, tagSpan);
  card.appendChild(headEl);

  const body = document.createElement('div');
  body.className = 'record-rows';
  const inputs = new Map();
  // Live 2500 warning (v4.9.213): visible without pressing Check,
  // updated on every amount change and on card build (extraction /
  // pull / import / restore all rebuild the card). Warning only —
  // it never blocks Auto-Fill and never changes an amount.
  const warnEl = document.createElement('div');
  warnEl.className = 'cash-total-warning';
  warnEl.setAttribute('role', 'alert');
  warnEl.style.cssText = 'margin:8px 12px 0;padding:8px 10px;border:1px solid #f59e0b;border-radius:8px;background:rgba(245,158,11,.14);color:var(--text-main);font-size:12.5px;font-weight:700;line-height:1.45;';
  card.appendChild(warnEl);

  const refreshTotal = () => {
    const total = cashUsageTotal(data);
    tagSpan.textContent = `মোট ${total} / ${cap} টাকা`;
    tagSpan.style.color = total !== cap ? 'var(--danger)' : '';
    const warning = cashUsageWarningText(total);
    warnEl.textContent = warning;
    warnEl.style.display = warning ? '' : 'none';
    return total;
  };

  const setUsage = (lookupId, amount, otherDetail) => {
    if (!Array.isArray(data.cash_usages)) data.cash_usages = [];
    let entry = data.cash_usages.find((u) => Number(u.lookup_id) === lookupId);
    if (!entry) { entry = { lookup_id: lookupId, amount: 0, other_detail: null }; data.cash_usages.push(entry); }
    entry.amount = amount;
    if (otherDetail !== undefined) entry.other_detail = otherDetail || null;
    // Drop empty rows so the payload only carries what the user set.
    data.cash_usages = data.cash_usages.filter((u) => Number(u.amount || 0) > 0 || (u.other_detail || '').trim() !== '');
  };

  CASH_USAGE_OPTIONS.forEach((opt) => {
    const r = document.createElement('div');
    r.className = 'record-row';
    r.style.gridTemplateColumns = '1fr 110px';
    const kEl = document.createElement('span');
    kEl.className = 'row-key';
    kEl.textContent = opt.label;
    kEl.style.whiteSpace = 'normal';
    const amt = document.createElement('input');
    amt.type = 'number';
    amt.min = '0';
    amt.step = '1';
    amt.placeholder = 'টাকা';
    amt.style.cssText = 'padding:4px 8px; font-size:12.5px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; width:100%;';
    const cur = Array.isArray(data.cash_usages) ? data.cash_usages.find((u) => Number(u.lookup_id) === opt.id) : null;
    amt.value = cur && Number(cur.amount || 0) > 0 ? String(cur.amount) : '';
    amt.addEventListener('input', () => {
      let v = Math.max(0, Math.floor(Number(amt.value || 0) || 0));
      // Cap: this row cannot take more than the cap minus the other
      // rows' amounts — the number simply stops at what is left.
      const others = (Array.isArray(data.cash_usages) ? data.cash_usages : [])
        .filter((u) => Number(u.lookup_id) !== opt.id)
        .reduce((s, u) => s + (Number(u.amount || 0) > 0 ? Number(u.amount) : 0), 0);
      const maxHere = Math.max(0, cap - others);
      if (v > maxHere) { v = maxHere; amt.value = v ? String(v) : ''; }
      setUsage(opt.id, v);
      refreshTotal();
      recordHeadCorrection('cash_usages', (data.cash_usages || []).map((u) => ({ ...u })));
      syncJsonOutput();
    });
    inputs.set(opt.id, amt);
    r.append(kEl, amt);
    body.appendChild(r);

    if (opt.other) {
      const or = document.createElement('div');
      or.className = 'record-row';
      or.style.gridTemplateColumns = '1fr';
      const oIn = document.createElement('input');
      oIn.type = 'text';
      oIn.placeholder = 'অন্যান্য হলে এখানে লিখুন (specify)';
      oIn.style.cssText = 'padding:4px 8px; font-size:12.5px; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; width:100%;';
      const curO = Array.isArray(data.cash_usages) ? data.cash_usages.find((u) => Number(u.lookup_id) === opt.id) : null;
      oIn.value = (curO && curO.other_detail) || '';
      oIn.addEventListener('input', () => {
        const amtV = Number((inputs.get(opt.id) || {}).value || 0) || 0;
        setUsage(opt.id, amtV, oIn.value);
        recordHeadCorrection('cash_usages', (data.cash_usages || []).map((u) => ({ ...u })));
        syncJsonOutput();
      });
      or.appendChild(oIn);
      body.appendChild(or);
    }
  });

  card.appendChild(body);
  refreshTotal();
  return card;
}

function renderExtractedCards(data) {
  // (v4.9.239) Invariant before DOM build, every render/open.
  if (data) sanitizeBenefitCardsInData(data);
  const container = $('visualCards');
  // (v4.9.204) Smooth entrance only for cards that newly appear
  // (first extraction/import, added member, household gate opening);
  // re-renders for verdicts/edits keep the same count and never
  // replay the animation.
  const prevCardCount = container.querySelectorAll('.record-card').length;
  container.replaceChildren();
  $('resultsWrap').classList.add('visible');

  renderHouseholdSummaryCard(data);

  // (v4.9.83) Gate: the Household and cash-usage cards stay hidden
  // while the form is still blank — no extraction landed and no photo
  // exists anywhere. The first photo opens the gate, so the
  // fill-while-extracting flow (v4.9.81) is unchanged; the head card
  // and the member form always show.

  // (v4.9.78) opts: { household: true } renders a Step 2 household
  // card (the head record's non-personal fields — mobile, MFS, PMT;
  // the sectioned Bank/Address/etc. fields never render, v4.9.135)
  // with a static
  // title and the pulled program/PMT detail; { title, tag } set that
  // static header. A household card is tagged data-household, NOT
  // data-head, so the head-card lookups still find the person card.
  const buildEditableCard = (targetObj, fields, isMember = false, memberIdx = 0, opts = {}) => {
    const card = document.createElement('div');
    card.className = 'record-card';
    // Tag the card so a change on one card (a parent's name, a DOB)
    // can refresh another card's inputs in place (v4.9.39).
    if (isMember) card.dataset.memberIdx = String(memberIdx);
    else if (opts.household) card.dataset.household = '1';
    else card.dataset.head = '1';

    const headEl = document.createElement('div');
    headEl.className = 'record-head';
    const titleSpan = document.createElement('span');
    const tagSpan = document.createElement('span');
    tagSpan.className = 'record-tag';

    let refreshCheckBtn = null;
    const refreshHeader = () => {
      // A household card has a fixed title — it is not a person.
      if (opts.title) {
        titleSpan.textContent = opts.title;
        tagSpan.textContent = opts.tag || '';
        return;
      }
      const age = calculateAgeYears(targetObj.dob);
      const isChild = age !== null && age >= 0 && age < 18;
      const ageLabel = age !== null ? ` • ${age}y${isChild ? ' (শিশু <18)' : ''}` : '';
      if (isChild) tagSpan.classList.add('child-badge');
      else tagSpan.classList.remove('child-badge');

      if (!isMember) {
        titleSpan.textContent = `Member #1 — Head (${targetObj.gender || 'Female'} • ${targetObj.religion || 'Islam'})`;
        tagSpan.textContent = `Primary • ${targetObj.doc_type || 'NID'}${ageLabel}`;
      } else {
        titleSpan.textContent = `Member #${memberIdx + 2} — ${targetObj.relation} (${targetObj.gender || 'Male'} • ${targetObj.religion || 'Islam'})`;
        tagSpan.textContent = `${targetObj.doc_type || 'NID'}${ageLabel}`;
      }
      if (refreshCheckBtn) refreshCheckBtn();
    };
    refreshHeader();

    headEl.append(titleSpan, tagSpan);
    // NID/BRN check (v4.9.99, v4.9.100, v4.9.114): the Check button
    // sits in the card header, beside প্রধান করুন on member cards.
    // (v4.9.131) Head NID is checked everywhere, so the head card
    // gets Check NID whenever its Doc Type is NID; a manual New
    // Form head also gets Check BRN. Head BRN outside a manual New
    // Form gets no button. Person cards only, never the household
    // card; it
    // only appears when the check setting is on and the matching
    // check is available (NID: toggle only since v4.9.130; BRN: its
    // health probe). The label follows the
    // card's Doc Type (Check NID / Check BRN) and the click dispatches
    // on the Doc Type at click time, so a card flipped to BRN by
    // typing a 17-digit number still checks the right way.
    const nidBtn = (!opts.title && !opts.household) ? document.createElement('button') : null;
    let checkStatus = null;
    if (nidBtn) {
      nidBtn.type = 'button';
      nidBtn.className = 'btn btn-xs';
      nidBtn.dataset.nidCheckBtn = '1';
      const checkBtnEligible = () => isMember || state.manualNewForm || String(targetObj.doc_type || '').toUpperCase().trim() !== 'BRN';
      const paintCheckBtn = () => {
        const isBrn = String(targetObj.doc_type || '').toUpperCase().trim() === 'BRN';
        nidBtn.textContent = isBrn ? 'Check BRN' : 'Check NID';
        nidBtn.title = isBrn ? 'Check this BRN + DOB against the BDRIS birth register' : 'Check this NID + DOB via e-Passport (no captcha)';
        if (!checkBtnEligible()) nidBtn.style.display = 'none';
      };
      paintCheckBtn();
      nidBtn.style.cssText = 'padding:2px 7px; font-size:10px; background:var(--accent-soft); color:var(--accent); border:1px solid var(--accent); display:none;';
      nidBtn.addEventListener('click', () => {
        paintCheckBtn();
        if (!checkBtnEligible()) return;
        const isBrn = String(targetObj.doc_type || '').toUpperCase().trim() === 'BRN';
        if (isBrn) { checkSingleBrn(targetObj, card, { manual: true, isHead: !isMember }); checkSingleBenefit(targetObj, card, { manual: true, isHead: !isMember }); }
        else { checkSingleNid(targetObj, card, { manual: true, isHead: !isMember }); checkSingleBenefit(targetObj, card, { manual: true, isHead: !isMember }); }
      });
      // (v4.9.103) "Checking…" beside the Check button in the header
      // while this card's check runs — the verdict by the number stays,
      // but the header is where the eye is while a check runs. Shown
      // by setNidVerdict/setBrnVerdict, hidden again on the final
      // verdict.
      const checkStatusEl = document.createElement('span');
      checkStatusEl.dataset.checkStatus = '1';
      checkStatusEl.textContent = 'Checking…';
      checkStatusEl.style.cssText = 'font-size:10px; color:var(--muted); align-self:center; display:none;';
      checkStatus = checkStatusEl;
      const checkAvailableFn = () => {
        const isBrn = String(targetObj.doc_type || '').toUpperCase().trim() === 'BRN';
        return isBrn ? brnCheckAvailable() : nidCheckAvailable();
      };
      refreshCheckBtn = () => {
        paintCheckBtn();
        if (!checkBtnEligible()) return;
        checkAvailableFn().then((ok) => {
          paintCheckBtn();
          nidBtn.style.display = (ok && checkBtnEligible()) ? '' : 'none';
        });
      };
      refreshCheckBtn();
    }
    // Head change + remove (v4.9.37): member cards get a "Make Head"
    // button (swap this member to head, relations recalculated) and a
    // Remove button. The head card has neither.
    if (isMember) {
      const btnWrap = document.createElement('span');
      btnWrap.style.cssText = 'display:inline-flex; gap:4px; margin-left:auto;';
      // Member order (v4.9.174): ↑/↓ swap with the adjacent member;
      // disabled at the ends. The head card gets no arrows.
      const memberCount = Array.isArray(data.family_members) ? data.family_members.length : 0;
      const mkMoveBtn = (dir, glyph, label) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-xs member-move-btn';
        b.dataset.memberMove = dir < 0 ? 'up' : 'down';
        b.textContent = glyph;
        b.title = label;
        b.setAttribute('aria-label', label);
        b.disabled = dir < 0 ? memberIdx <= 0 : memberIdx >= memberCount - 1;
        b.addEventListener('click', () => moveMember(memberIdx, dir));
        return b;
      };
      const upBtn = mkMoveBtn(-1, '↑', 'Move this member up (সদস্যকে উপরে নিন)');
      const downBtn = mkMoveBtn(1, '↓', 'Move this member down (সদস্যকে নিচে নিন)');
      const headBtn = document.createElement('button');
      headBtn.type = 'button';
      headBtn.className = 'btn btn-xs make-head-btn';
      headBtn.textContent = 'প্রধান করুন';
      headBtn.title = 'Make this member the family head — relations are recalculated for the new head';
      headBtn.addEventListener('click', () => makeMemberHead(memberIdx));
      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn btn-xs remove-member-btn';
      rmBtn.textContent = 'মুছুন';
      rmBtn.title = 'Remove this member from the panel (a re-pull brings it back)';
      rmBtn.addEventListener('click', () => removeMember(memberIdx));
      if (nidBtn) btnWrap.append(upBtn, downBtn, nidBtn, checkStatus, headBtn, rmBtn);
      else btnWrap.append(upBtn, downBtn, headBtn, rmBtn);
      headEl.appendChild(btnWrap);
    } else if (nidBtn) {
      // (v4.9.131) Head card: Check button + Checking… in the head
      // card header, right-aligned like the members'.
      const btnWrap = document.createElement('span');
      btnWrap.style.cssText = 'display:inline-flex; gap:4px; margin-left:auto;';
      btnWrap.append(nidBtn, checkStatus);
      headEl.appendChild(btnWrap);
    }
    card.appendChild(headEl);

    const body = document.createElement('div');
    body.className = 'record-rows';
    // Bari parts (v4.9.158): মেঝে separate + দেয়াল+ছাদ combo in
    // ONE horizontal row, short label above each select; অন্যরকম
    // reveals separate দেয়াল/ছাদ selects in a fallback row below.
    // minmax(0,1fr) columns shrink instead of overflowing the tablet.
    let homePartsRow = null;
    const HOME_PART_LABELS = { pmt_floor: 'মেঝে', pmt_wall: 'দেয়াল', pmt_roof: 'ছাদ' };

    fields.forEach((f) => {
      // (v4.9.135) A sectioned field (Bank / Address / Permanent
      // Address / Socio-Economic / General / Nominee) never renders —
      // not on a New Form, AI record, Pull, Import, or refresh
      // restore. The data still rides the record for Auto-Fill and
      // export; only the display is hidden.
      if (f.section) return;
      if (f.hideWhenEmpty && (targetObj[f.key] === undefined || targetObj[f.key] === null || String(targetObj[f.key]).trim() === '')) return;
      if (HOME_PART_LABELS[f.key]) {
        // দেয়াল/ছাদ render inside the floor row (combo + fallback).
        if (f.key !== 'pmt_floor') return;
        homePartsRow = document.createElement('div');
        homePartsRow.className = 'record-row';
        homePartsRow.dataset.homePartsRow = '1';
        homePartsRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
        homePartsRow.style.alignItems = 'start';
        body.appendChild(homePartsRow);
        const mkCell = (labelText, title) => {
          const cell = document.createElement('div');
          cell.style.cssText = 'display:flex; flex-direction:column; gap:2px; min-width:0;';
          const lab = document.createElement('span');
          lab.className = 'row-key';
          lab.textContent = labelText;
          if (title) lab.title = title;
          cell.appendChild(lab);
          return cell;
        };
        const floorCell = mkCell(HOME_PART_LABELS.pmt_floor, f.label);
        const floorInput = createFieldControl(f, targetObj, refreshHeader, body, recordHeadCorrection, !isMember);
        floorCell.appendChild(floorInput);
        homePartsRow.appendChild(floorCell);
        // দেয়াল+ছাদ combo select.
        const comboCell = mkCell('দেয়াল+ছাদ', 'খানার প্রধান ঘরের দেয়াল ও ছাদ');
        const comboSel = document.createElement('select');
        comboSel.setAttribute('data-field', 'wall_roof_combo');
        comboSel.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
        const comboBlank = document.createElement('option');
        comboBlank.value = ''; comboBlank.textContent = '—';
        comboSel.appendChild(comboBlank);
        WALL_ROOF_COMBOS.forEach((c) => {
          const o = document.createElement('option');
          o.value = c.wall + ',' + c.roof;
          o.textContent = c.label;
          comboSel.appendChild(o);
        });
        const otherOpt = document.createElement('option');
        otherOpt.value = 'other';
        otherOpt.textContent = 'অন্যরকম';
        comboSel.appendChild(otherOpt);
        comboSel.value = wallRoofComboValue(targetObj.pmt_wall, targetObj.pmt_roof);
        toggleWarning(comboSel);
        comboCell.appendChild(comboSel);
        homePartsRow.appendChild(comboCell);
        // অন্যরকম fallback: separate দেয়াল/ছাদ selects, full options.
        const fallbackRow = document.createElement('div');
        fallbackRow.className = 'record-row';
        fallbackRow.dataset.wallRoofFallback = '1';
        fallbackRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
        fallbackRow.style.alignItems = 'start';
        fallbackRow.style.display = comboSel.value === 'other' ? '' : 'none';
        body.appendChild(fallbackRow);
        const fallbackSels = {};
        ['pmt_wall', 'pmt_roof'].forEach((k) => {
          const fd = fields.find((x) => x.key === k);
          if (!fd) return;
          const cell = mkCell(HOME_PART_LABELS[k], fd.label);
          const inp = createFieldControl(fd, targetObj, refreshHeader, body, recordHeadCorrection, !isMember);
          cell.appendChild(inp);
          fallbackRow.appendChild(cell);
          fallbackSels[k] = inp;
        });
        comboSel.addEventListener('change', () => {
          applyWallRoofCombo(targetObj, comboSel.value);
          fallbackRow.style.display = comboSel.value === 'other' ? '' : 'none';
          ['pmt_wall', 'pmt_roof'].forEach((k) => {
            if (fallbackSels[k]) {
              fallbackSels[k].value = targetObj[k] === undefined || targetObj[k] === null ? '' : String(targetObj[k]);
              toggleWarning(fallbackSels[k]);
            }
            recordHeadCorrection(k, targetObj[k] === undefined ? null : targetObj[k]);
          });
          const warnEl = body.querySelector('[data-pmt-warning="1"]');
          if (warnEl) {
            warnEl.textContent = homeComboWarningText(targetObj);
            warnEl.style.display = warnEl.textContent ? '' : 'none';
          }
          toggleWarning(comboSel);
          refreshHeader();
          syncJsonOutput();
        });
        // The pulled-value warning spans the whole row, not one column.
        const warnEl = floorInput.querySelector ? floorInput.querySelector('[data-pmt-warning="1"]') : null;
        if (warnEl) { warnEl.style.gridColumn = '1 / -1'; homePartsRow.appendChild(warnEl); }
        return;
      }
      const r = document.createElement('div');
      r.className = 'record-row';
      r.style.gridTemplateColumns = '105px 1fr auto';

      const kEl = document.createElement('span');
      kEl.className = 'row-key';
      kEl.textContent = f.label;

      // (v4.9.77) Member cards record option changes as member
      // corrections (keyed by the member's NID/BRN), so a corrected
      // value overwrites the form on the next fill; head cards keep
      // recording head corrections.
      const inputEl = createFieldControl(f, targetObj, refreshHeader, body, isMember ? (k, v) => recordMemberCorrection(targetObj, k, v) : recordHeadCorrection, !isMember);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-xs field-copy-btn';
      copyBtn.textContent = 'Copy';
      copyBtn.style.fontSize = '10px';
      copyBtn.addEventListener('click', async () => {
        await copyTextSafe(copyValueForField(f, targetObj));
        copyBtn.textContent = 'Copied';
        copyBtn.classList.add('is-copied');
        setTimeout(() => {
          copyBtn.textContent = 'Copy';
          copyBtn.classList.remove('is-copied');
        }, 800);
      });

      r.append(kEl, inputEl, copyBtn);
      body.appendChild(r);
      // Mobile check (v4.9.148, v4.9.165): under the Mobile row in
      // the household number section ONLY — one summary result.
      // Member cards get nothing.
      if (f.key === 'mobile_number') createMobileCheckRows(targetObj, opts.mobileMembers).forEach((r) => body.appendChild(r));
      // Father picker (v4.9.48): on a Grandson/Granddaughter card, a
      // dropdown under the Father row lists the household males who
      // can be the father (a Son or a Son-in-law — never the Husband,
      // he is the grandfather). Picking one fills the father's name.
      // Hidden on every other relation.
      if (isMember && f.key === 'father_name_bn') {
        const pickRow = document.createElement('div');
        pickRow.className = 'record-row';
        pickRow.style.gridTemplateColumns = '105px 1fr auto';
        pickRow.dataset.fatherPickRow = '1';
        const pkEl = document.createElement('span');
        pkEl.className = 'row-key';
        pkEl.textContent = 'Father — বেছে নিন';
        const pickSel = document.createElement('select');
        pickSel.dataset.field = 'father_pick';
        pickSel.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';
        rebuildFatherPickOptions(pickSel, targetObj.father_name_bn);
        // Options go stale when a Son's name is typed — rebuild them
        // every time the dropdown is opened, so the list is fresh.
        pickSel.addEventListener('focus', () => rebuildFatherPickOptions(pickSel, targetObj.father_name_bn));
        pickSel.addEventListener('change', () => {
          const name = pickSel.value || '';
          targetObj.father_name_bn = name;
          if (banglishEnabled) targetObj.father_name_en = name ? transliterateBanglaToEnglish(name) : '';
          if (inputEl) { inputEl.value = name; toggleWarning(inputEl); }
          toggleWarning(pickSel);
          syncJsonOutput();
        });
        const pickSpacer = document.createElement('span');
        pickRow.append(pkEl, pickSel, pickSpacer);
        pickRow.style.display = (targetObj.relation === 'Grandson' || targetObj.relation === 'Granddaughter') ? '' : 'none';
        body.appendChild(pickRow);
      }
      // Country (v4.9.173): the row only shows when abroad Yes.
      if (f.key === 'abroad_country' && Number(targetObj.is_abroad) !== 1) {
        r.style.display = 'none';
      }
      // Benefit (v4.9.36): the card row only shows when SSNP is Yes.
      if (f.key === 'facilities_ids' && targetObj.is_ssnp_covered !== 1 && targetObj.is_ssnp_covered !== '1') {
        r.style.display = 'none';
      }
      // Disability (v4.9.49, v4.9.97): the type row shows when
      // Disabled is Yes — or when a type is already stored (an import
      // may carry a type with no flag; the type itself proves the
      // member is disabled).
      const hasDisabilityType = targetObj.disability_type_id !== undefined && targetObj.disability_type_id !== null && String(targetObj.disability_type_id).trim() !== '';
      if (f.key === 'disability_type_id' && targetObj.is_disabled !== 1 && targetObj.is_disabled !== '1' && !hasDisabilityType) {
        r.style.display = 'none';
      }
      // Disability type ask (v4.9.97): the hint is created once per
      // card here; refreshDisabilityTypeAsk owns its visibility (and
      // the select's warning) — shown only while Disabled is Yes and
      // no type is picked, including on a card that loads that way.
      if (f.key === 'disability_type_id') {
        const typeHint = document.createElement('div');
        typeHint.dataset.disabilityTypeHint = '1';
        typeHint.style.cssText = 'font-size:11px; color:var(--danger); padding:0 0 2px 105px;';
        typeHint.textContent = 'প্রতিবন্ধিতার ধরণ বাছুন';
        body.appendChild(typeHint);
        refreshDisabilityTypeAsk(body, targetObj);
      }
      // Remittance (v4.9.118): the abroad-count rows only show when
      // the household receives remittance (Q29 = Yes 275) — No fills
      // all three counts as 0, so the rows would just repeat it.
      if ((f.key === 'program_abroad_male' || f.key === 'program_abroad_female' || f.key === 'program_abroad_hijra') && Number(targetObj.pmt_remittance) !== 275) {
        r.style.display = 'none';
      }
    });
    card.appendChild(body);
    // (v4.9.109) Name pickers sit under each name's own field row:
    // render them here, once the card exists. Stored portal data
    // from a restore re-shows the pickers without re-checking.
    // (v4.9.131) Member cards, head NID everywhere, head BRN only
    // in a manual New Form — and only when stored portal data
    // exists, so the render can never wipe stored state.
    if (!opts.household && typeof renderIdentityNamePickers === 'function') {
      const kind = String(targetObj.doc_type || '').toUpperCase().trim() === 'BRN' ? 'brn' : 'nid';
      const idValue = String(checkIdNumber(identityRecordId(targetObj, !isMember), targetObj.dob, targetObj.doc_type).value || '').replace(/\s+/g, '');
      const portalMap = kind === 'brn'
        ? (typeof brnPortalData !== 'undefined' ? brnPortalData : null)
        : (typeof nidPortalData !== 'undefined' ? nidPortalData : null);
      if ((isMember || kind === 'nid' || state.manualNewForm) && idValue && portalMap && portalMap.has(idValue)) {
        renderIdentityNamePickers(kind, card, idValue, targetObj, { isHead: !isMember });
      }
    }
    // (v38) Program + PMT answers the pull brings (household card
    // only, v4.9.78 — it moved there with the other non-personal
    // info): a collapsible list, so the form's own answers are
    // visible organised instead of only inside the Raw JSON dump.
    if (opts.showProgramDetail && ((Array.isArray(targetObj.program_fields) && targetObj.program_fields.length) || (Array.isArray(targetObj.pmt_answers) && targetObj.pmt_answers.length))) {
      const det = document.createElement('details');
      det.style.cssText = 'margin:6px 10px 10px; border:1px solid var(--border); border-radius:6px; padding:6px 8px;';
      const sum = document.createElement('summary');
      sum.style.cssText = 'font-size:12px; font-weight:700; cursor:pointer; color:var(--text-main);';
      sum.textContent = 'প্রোগ্রাম ও PMT উত্তর (Program & PMT answers — from the website)';
      det.appendChild(sum);
      const list = document.createElement('div');
      list.style.cssText = 'margin-top:6px; display:flex; flex-direction:column; gap:4px;';
      const addDetailRow = (label, value) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex; gap:8px; font-size:12px;';
        const l = document.createElement('span');
        l.style.cssText = 'flex:0 0 55%; color:var(--muted);';
        l.textContent = label;
        const v = document.createElement('span');
        v.style.cssText = 'font-weight:600; color:var(--text-main);';
        v.textContent = value;
        row.append(l, v);
        list.appendChild(row);
      };
      (targetObj.program_fields || []).forEach((pf) => addDetailRow(pf.field_name || `Program field ${pf.field_id}`, pf.value_name || String(pf.value_id ?? '—')));
      (targetObj.pmt_answers || []).forEach((pa) => addDetailRow(pa.question || `প্রশ্ন ${pa.variable_id}`, (pa.answers || []).map((a) => a.name || String(a.id)).join(', ') || '—'));
      det.appendChild(list);
      card.appendChild(det);
    }
    if (!opts.title && !opts.household && typeof paintBenefitNote === 'function') paintBenefitNote(card, targetObj, null);
    return card;
  };

  // (v4.9.84) People section: hidden after an NID photo lands but
  // before any extraction attempt ends — the head/member cards are
  // blank defaults with no data yet. Household / 2500 below are NOT
  // part of People and follow the formCardsGateOpen rule instead.
  if (peopleCardsVisible(data)) {
    if (data.head) container.appendChild(buildEditableCard(data.head, HEAD_FIELDS, false));
    if (Array.isArray(data.family_members)) data.family_members.forEach((m, i) => container.appendChild(buildEditableCard(m, MEMBER_FIELDS, true, i)));

    // Manual entry (v4.9.37): add as many blank member cards as needed.
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn';
    addBtn.textContent = '+ সদস্য যোগ করুন (Add Member)';
    addBtn.style.cssText = 'width:100%; margin:6px 0 2px; padding:8px; font-weight:700;';
    addBtn.addEventListener('click', addManualMember);
    container.appendChild(addBtn);
  }

  // Household / other info (v4.9.78): Step 2 — everything that is
  // NOT one person's personal info, on the head record, in the user's
  // order (mobile + MFS first, then floor/wall/roof, then the rest of
  // the PMT picks + score, and the pulled program/PMT detail; the
  // sectioned fields never render, v4.9.135). It IS the head record,
  // so its fields still record head
  // corrections, and the payload is unchanged.
  // (v4.9.83) Gated: hidden while the form is still blank.
  const gateOpen = formCardsGateOpen(data);
  if (data.head && gateOpen) container.appendChild(buildEditableCard(data.head, HOUSEHOLD_FIELDS, false, 0, { household: true, title: 'Household & Other Info (পরিবার ও অন্যান্য তথ্য)', tag: 'Mobile • MFS • PMT', showProgramDetail: true, mobileMembers: data.family_members }));

  // Cash usage — the 2500 Tk distribution (v4.9.37).
  // (v4.9.83) Gated: hidden while the form is still blank.
  if (gateOpen) container.appendChild(buildCashUsageCard(data));

  // (v4.9.228) Full Data / raw website-tab sections are not
  // rendered. full_form_dump itself stays on the record for
  // Pull -> Auto-Fill round-trip, session and export.

  bindExtractedDataToThumbnails(data);
  // (v4.9.84) The Form Photos card re-evaluates with every cards
  // render, so it can never drift from Household / 2500: extraction
  // landing, import, viewer close and every other render site all
  // re-check its gate here. renderPulledImages only builds DOM and
  // attaches handlers — it never calls back here, so no cycle.
  renderPulledImages();
  syncJsonOutput();
}

const KNOWN_KEY_OPTIONS = {
  verification_type: [{ value: 1, label: 'NID (জাতীয় পরিচয়পত্র)' }, { value: 2, label: 'BRN (জন্ম নিবন্ধন)' }],
  gender: [{ value: 1, label: 'Male (পুরুষ)' }, { value: 2, label: 'Female (নারী)' }, { value: 3, label: 'Other (হিজড়া)' }],
  gender_id: [{ value: 1, label: 'Male (পুরুষ)' }, { value: 2, label: 'Female (নারী)' }, { value: 3, label: 'Other (হিজড়া)' }],
  religion: RELIGION_OPTIONS.map(r => ({ value: r.id, label: r.label })),
  religion_id: RELIGION_OPTIONS.map(r => ({ value: r.id, label: r.label })),
  relationship_id: RELATION_OPTIONS.filter(r => r.id !== null).map(r => ({ value: r.id, label: r.label })),
  relation_id: RELATION_OPTIONS.filter(r => r.id !== null).map(r => ({ value: r.id, label: r.label })),
  is_member_disabled: [{ value: 0, label: 'No (না)' }, { value: 1, label: 'Yes (হ্যাঁ)' }],
  is_disabled: [{ value: 0, label: 'No (না)' }, { value: 1, label: 'Yes (হ্যাঁ)' }],
  disability_type_id: DISABILITY_TYPE_OPTIONS.map(o => ({ value: o.id, label: o.label })),
  health_condition_id: HEALTH_OPTIONS.map(o => ({ value: o.id, label: o.label })),
  mfs_provider_id: MFS_PROVIDER_OPTIONS.map(o => ({ value: o.id, label: o.label })),
  is_gov_job_holder: [{ value: 0, label: 'No (না)' }, { value: 1, label: 'Yes (হ্যাঁ)' }],
  is_ethnic: [{ value: 0, label: 'না (No)' }, { value: 1, label: 'হ্যাঁ (Yes)' }],
  location_type: AREA_TYPE_OPTIONS
};

function prettifyKey(key) {
  return String(key || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function guessOptionsForKey(key, val, vueOptions = {}) {
  if (KNOWN_KEY_OPTIONS[key]) return KNOWN_KEY_OPTIONS[key];
  if (typeof val === 'boolean') return [{ value: 'true', label: 'true (হ্যাঁ)' }, { value: 'false', label: 'false (না)' }];
  if (/^(is_|has_)/i.test(key) && (val === 0 || val === 1 || val === '0' || val === '1')) {
    return [{ value: 0, label: 'No (না)' }, { value: 1, label: 'Yes (হ্যাঁ)' }];
  }
  const baseName = key.replace(/_id$/i, '');
  for (const [optKey, list] of Object.entries(vueOptions)) {
    if (optKey.toLowerCase().includes(baseName.toLowerCase())) return list;
  }
  return null;
}

function categorizeHeadKey(k) {
  const s = k.toLowerCase();
  if (/division|district|upazila|thana|union|ward|village|house|road|post|address|pourashava|city|location_type|area_type/.test(s)) return 'Tab — Address & Location (ঠিকানা)';
  if (/mobile|phone|email|contact|bank|account|branch|routing|mfs|bkash|nagad|rocket|payment/.test(s)) return 'Tab — Contact & Bank/Payment (যোগাযোগ ও ব্যাংক)';
  if (/income|occupation|profession|job|land|house_type|latrine|electricity|asset|allowance|poverty|marital|education|religion|ethnic|tribal|child|male|female/.test(s)) return 'Tab — Socio-Economic & Info (আর্থ-সামাজিক তথ্য)';
  return 'Tab — Applicant & General Info (আবেদনকারীর সব তথ্য)';
}

function buildCopyRow(labelStr, controlEl, getCopyValueFn) {
  const r = document.createElement('div');
  r.className = 'record-row';
  r.style.gridTemplateColumns = '115px 1fr auto';

  const kEl = document.createElement('span');
  kEl.className = 'row-key';
  kEl.style.wordBreak = 'break-word';
  kEl.textContent = labelStr;

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-xs field-copy-btn field-copy-btn-lg';
  copyBtn.textContent = 'Copy';
  copyBtn.style.fontSize = '11.5px';
  copyBtn.addEventListener('click', async () => {
    await copyTextSafe(String(getCopyValueFn() ?? ''));
    copyBtn.textContent = 'Copied';
    copyBtn.classList.add('is-copied');
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
      copyBtn.classList.remove('is-copied');
    }, 800);
  });

  r.append(kEl, controlEl, copyBtn);
  return r;
}

function createDumpFieldControl(targetObj, key, vueOptions) {
  const val = targetObj[key];
  const opts = guessOptionsForKey(key, val, vueOptions);

  if (opts && opts.length) {
    const sel = document.createElement('select');
    sel.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:600; border:1px solid var(--border-hover); background:var(--surface-muted); color:var(--text-main); border-radius:5px; cursor:pointer; width:100%;';

    const currentStr = String(val ?? '');
    let matched = false;
    opts.forEach((o) => {
      const optEl = document.createElement('option');
      optEl.value = String(o.value);
      optEl.textContent = o.label;
      if (String(o.value) === currentStr) matched = true;
      sel.appendChild(optEl);
    });
    if (!matched && currentStr !== '') {
      const customOpt = document.createElement('option');
      customOpt.value = currentStr;
      customOpt.textContent = `${currentStr} (Current)`;
      sel.prepend(customOpt);
    }
    sel.value = currentStr;

    sel.addEventListener('change', (e) => {
      const rawV = e.target.value;
      if (typeof val === 'number') targetObj[key] = Number(rawV);
      else if (typeof val === 'boolean') targetObj[key] = (rawV === 'true');
      else targetObj[key] = rawV;
      syncJsonOutput();
    });

    return {
      el: sel,
      getCopyVal: () => {
        const selectedOpt = sel.options[sel.selectedIndex];
        return selectedOpt ? selectedOpt.value : targetObj[key];
      }
    };
  }

  const inp = document.createElement('input');
  inp.type = 'text';
  const isObj = val !== null && typeof val === 'object';
  inp.value = isObj ? JSON.stringify(val) : (val ?? '');
  inp.placeholder = '—';
  inp.style.cssText = 'padding:4px 8px; font-size:12px; font-weight:550; border:1px solid transparent; background:transparent; border-radius:5px; width:100%;';

  inp.addEventListener('input', () => {
    if (typeof val === 'number' && inp.value.trim() !== '' && !isNaN(Number(inp.value))) {
      targetObj[key] = Number(inp.value);
    } else if (isObj) {
      try { targetObj[key] = JSON.parse(inp.value); } catch (_) {}
    } else {
      targetObj[key] = inp.value;
    }
    syncJsonOutput();
  });

  return { el: inp, getCopyVal: () => inp.value };
}

function renderFullWebsiteTabs(container, dump) {
  const vueOptions = dump.vue_options || {};

  if (dump.head_data && typeof dump.head_data === 'object') {
    const tabGroups = {};
    Object.keys(dump.head_data).forEach((k) => {
      const v = dump.head_data[k];
      if (typeof v === 'function') return;
      const cat = categorizeHeadKey(k);
      if (!tabGroups[cat]) tabGroups[cat] = [];
      tabGroups[cat].push(k);
    });

    Object.entries(tabGroups).forEach(([tabName, keys]) => {
      const details = document.createElement('details');
      details.className = 'record-card';
      details.open = true;

      const summary = document.createElement('summary');
      summary.className = 'record-head';
      summary.style.cursor = 'pointer';
      summary.innerHTML = `<span>${escapeHtml(tabName)}</span><span class="record-tag">${escapeHtml(keys.length)} fields</span>`;
      details.appendChild(summary);

      const body = document.createElement('div');
      body.className = 'record-rows';

      keys.forEach((k) => {
        const { el, getCopyVal } = createDumpFieldControl(dump.head_data, k, vueOptions);
        body.appendChild(buildCopyRow(prettifyKey(k), el, getCopyVal));
      });

      details.appendChild(body);
      container.appendChild(details);
    });
  }

  if (Array.isArray(dump.family_members_raw) && dump.family_members_raw.length > 0) {
    dump.family_members_raw.forEach((rawM, idx) => {
      if (!rawM || typeof rawM !== 'object') return;
      const details = document.createElement('details');
      details.className = 'record-card';

      const summary = document.createElement('summary');
      summary.className = 'record-head';
      summary.style.cursor = 'pointer';
      const memTitle = rawM.name_bn || rawM.name_en || `Row #${idx + 1}`;
      summary.innerHTML = `<span>Tab — Member #${idx + 1} All Website Fields (${escapeHtml(memTitle)})</span><span class="record-tag">Full Data</span>`;
      details.appendChild(summary);

      const body = document.createElement('div');
      body.className = 'record-rows';

      Object.keys(rawM).forEach((k) => {
        if (typeof rawM[k] === 'function') return;
        const { el, getCopyVal } = createDumpFieldControl(rawM, k, vueOptions);
        body.appendChild(buildCopyRow(prettifyKey(k), el, getCopyVal));
      });

      details.appendChild(body);
      container.appendChild(details);
    });
  }
}

let currentKeyIndex = 0;
function getNextApiKey() {
  const raw = $('apiKeyInput').value.trim();
  if (!raw) return '';
  const keys = raw.split(/[,;\s]+/).map(k => k.trim()).filter(Boolean);
  if (keys.length === 0) return '';
  const key = keys[currentKeyIndex % keys.length];
  currentKeyIndex = (currentKeyIndex + 1) % keys.length;
  return key;
}

// (v4.9.124) Streaming extraction: the custom gateways answer
// /api/generate (+ /api/generate/fast) with SSE when stream:true —
// the answer arrives piece by piece and the status line shows it
// arriving, but NOTHING is filled until the whole JSON is in and
// parsed ("Dont give us to fill in before getting full json").
// Shapes per SSE_SHAPES.md (probe 2026-12-02; no live streamed bytes
// could be observed — all three gateways 401 without the stored
// Bearer, so shapes come from each gateway's own server source and
// shipped frontend parser): NEW gateway OpenAI chunks
// (choices[].delta.content, appended); OLD/TEAL the whole answer in
// ONE delta chunk + an empty finish_reason:"stop" chunk + [DONE]
// (progress jumps 0 -> complete there — honest, no invented
// increments); Gemini candidates parts (appended, with a cumulative
// re-send guard); content[] text blocks; delta.text. event:/id:/
// retry: lines are ignored; unparseable data lines are skipped;
// the stream ends on [DONE] or on connection close. Returns the
// full text, or null when this response is not a usable SSE stream
// — the caller then re-sends once with stream:false and reads the
// old JSON way, so extraction still works against a gateway that
// does not stream. An abort rethrows so Stop / the 120 s timeout
// still stop everything.
async function readStreamedText(res, onProgress) {
  const ct = (res.headers && typeof res.headers.get === 'function')
    ? String(res.headers.get('content-type') || '') : '';
  if (ct.toLowerCase().indexOf('text/event-stream') === -1) return null;
  if (!res.body || typeof res.body.getReader !== 'function') return null;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  let text = '';
  let lastProgressAt = 0;
  const report = () => {
    if (!onProgress) return;
    const now = Date.now();
    if (now - lastProgressAt < 120) return;
    lastProgressAt = now;
    onProgress(text);
  };
  // One candidates payload carries the full text (at most once per
  // stream). Append it — unless it is a cumulative re-send of what
  // already arrived (starts with the accumulated text: replace) or
  // a prefix of it (already have it: skip) — so the text is never
  // doubled.
  const appendCandidates = (parts) => {
    const joined = parts.map((p) => (p && typeof p.text === 'string' ? p.text : '')).join('');
    if (!joined) return;
    if (text && joined.indexOf(text) === 0) { text = joined; return; }
    if (text && text.indexOf(joined) === 0) return;
    text += joined;
    report();
  };
  const applyData = (data) => {
    if (!data || data === '[DONE]') return data === '[DONE]' ? 'done' : 'more';
    let obj = null;
    try { obj = JSON.parse(data); } catch (_) { return 'more'; }
    if (!obj || typeof obj !== 'object') return 'more';
    if (typeof obj.error === 'string' && obj.error) return 'failed';
    if (obj.done === true && typeof obj.text === 'string') { text = obj.text; return 'done'; }
    if (typeof obj.delta === 'string') {
      if (obj.delta) { text = obj.reset ? obj.delta : text + obj.delta; report(); }
      return 'more';
    }
    if (Array.isArray(obj.choices)) {
      for (const choice of obj.choices) {
        const delta = choice && choice.delta;
        if (delta && typeof delta.content === 'string' && delta.content) { text += delta.content; report(); }
      }
      return 'more';
    }
    if (obj.delta && typeof obj.delta.text === 'string' && obj.delta.text) { text += obj.delta.text; report(); return 'more'; }
    if (obj.candidates && Array.isArray(obj.candidates)) {
      for (const cand of obj.candidates) {
        const content = cand && cand.content;
        if (content && Array.isArray(content.parts)) {
          appendCandidates(content.parts.filter((p) => !(p && p.thought)));
        }
      }
      return 'more';
    }
    if (Array.isArray(obj.content)) {
      for (const block of obj.content) {
        if (block && block.type === 'text' && typeof block.text === 'string' && block.text) { text += block.text; report(); }
      }
      return 'more';
    }
    if (typeof obj.text === 'string' && obj.text) { text += obj.text; report(); return 'more'; }
    if (typeof obj.response === 'string' && obj.response) { text += obj.response; report(); return 'more'; }
    return 'more';
  };
  const applyEventBlock = (block) => {
    const lines = block.split('\n');
    for (const rawLine of lines) {
      const line = rawLine.replace(/\r$/, '');
      if (!line || line[0] === ':' || line.indexOf('data:') !== 0) continue;
      const outcome = applyData(line.slice(5).trim());
      if (outcome === 'done' || outcome === 'failed') return outcome;
    }
    return 'more';
  };
  try {
    for (;;) {
      const step = await reader.read();
      if (step.done) break;
      if (step.value) buf += decoder.decode(step.value, { stream: true });
      let sep;
      while ((sep = buf.indexOf('\n\n')) !== -1) {
        const block = buf.slice(0, sep);
        buf = buf.slice(sep + 2);
        const outcome = applyEventBlock(block);
        if (outcome === 'done') {
          try { await reader.cancel(); } catch (_) { /* already ended */ }
          return text;
        }
        if (outcome === 'failed') return null;
      }
    }
    buf += decoder.decode();
    if (buf.trim()) {
      const outcome = applyEventBlock(buf);
      if (outcome === 'done') return text;
      if (outcome === 'failed') return null;
    }
    return text.trim() ? text : null;
  } catch (err) {
    if (err && err.name === 'AbortError') throw err;
    return null;
  }
}

// (v4.9.176) Socket extraction: the custom gateways also answer
// generation over a WebSocket (baseUrl http->ws / https->wss +
// /api/ai/socket). Auth is the first message ({type:'auth', token:
// customBearer, deviceToken}) — never in the URL — then one
// generate ({type:'generate', id, fast, model, prompt,
// thinking_mode, thinking, json_mode:true, temporary:true,
// stream:true, images:[data URLs]}). The server answers accepted,
// progress, chunk deltas (text appended, thoughts ignored; each
// chunk feeds the caller's onProgress — the chars status +
// mid-stream identity checks) and a terminal done (its text is the
// extraction text) or error. Fallback rule: an error thrown with
// socketFallback set means the socket failed BEFORE 'accepted'
// (connect / auth / protocol) and no generation was accepted, so
// the caller may run the HTTP path. After accepted/chunks there is
// never a fallback and never a duplicate generation; a server
// error terminal throws that error as-is. Abort (Stop button /
// 120 s timeout, same extractionController) sends
// {type:'cancel', id} when the generate went out, closes the
// socket and rejects AbortError. A dummy/localhost http base maps
// to ws://; a dummy without the socket endpoint fails
// pre-accepted and the HTTP fallback covers it.
async function socketGenerateText(opts) {
  const baseUrl = String((opts && opts.baseUrl) || '').replace(/\/+$/, '');
  let wsUrl = '';
  if (/^https:\/\//i.test(baseUrl)) wsUrl = 'wss://' + baseUrl.slice(8) + '/api/ai/socket';
  else if (/^http:\/\/(localhost|127\.0\.0\.1)([:/]|$)/i.test(baseUrl)) wsUrl = 'ws://' + baseUrl.slice(7) + '/api/ai/socket';
  const fail = (message, fallback) => { const err = new Error(message); if (fallback) err.socketFallback = true; return err; };
  if (!wsUrl) throw fail('Socket extraction: unsupported gateway address', true);
  if (typeof WebSocket === 'undefined') throw fail('Socket extraction: WebSocket unavailable', true);
  const signal = (opts && opts.signal) || null;
  if (signal && signal.aborted) { const a = new Error('Socket extraction aborted'); a.name = 'AbortError'; throw a; }
  const token = (opts && opts.customBearer) || '';
  const devToken = (typeof deviceToken === 'function' ? deviceToken() : '');
  const cacheKey = wsUrl + '|' + token + '|' + devToken;
  // Reused authenticated socket (v4.9.212): connect+auth once, then
  // sequential generates on it. entry.busyId tracks a generation the
  // server still considers active (early-complete cancel in flight);
  // the next generate waits for its terminal before sending.
  let entry = socketGenerateText._entry;
  if (!entry || entry.key !== cacheKey || !entry.ws || entry.ws.readyState > 1) {
    if (entry && entry.ws && entry.ws.readyState <= 1) { try { entry.ws.close(); } catch (_) {} }
    entry = { key: cacheKey, ws: null, authed: false, authWaiters: [], busyId: null, busyWaiters: [], handler: null };
    socketGenerateText._entry = entry;
    let ws;
    try { ws = new WebSocket(wsUrl); } catch (err) { socketGenerateText._entry = null; throw fail('Socket extraction: ' + ((err && err.message) || 'connect failed'), true); }
    entry.ws = ws;
    ws.onopen = () => { try { ws.send(JSON.stringify({ type: 'auth', token: token, deviceToken: devToken })); } catch (_) {} };
    ws.onmessage = (event) => {
      let msg = null;
      try { msg = JSON.parse(String((event && event.data) || '')); } catch (_) {}
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'auth_ok') { entry.authed = true; entry.authWaiters.splice(0).forEach((w) => w(null)); return; }
      if (msg.type === 'auth_error') { const e = fail('Socket extraction: ' + ((msg.error && msg.error.message) || msg.message || 'auth failed'), true); if (socketGenerateText._entry === entry) socketGenerateText._entry = null; entry.authWaiters.splice(0).forEach((w) => w(e)); try { ws.close(); } catch (_) {} return; }
      if (entry.busyId && msg.id === entry.busyId && (msg.type === 'done' || msg.type === 'error')) {
        entry.busyId = null;
        entry.busyWaiters.splice(0).forEach((w) => w());
        // fall through: current handler (if any) ignores old id
      }
      if (entry.handler) entry.handler(msg);
    };
    const drop = () => {
      if (socketGenerateText._entry === entry) socketGenerateText._entry = null;
      const e = fail('Socket extraction: connection closed', true);
      entry.authWaiters.splice(0).forEach((w) => w(e));
      entry.busyId = null; entry.busyWaiters.splice(0).forEach((w) => w());
      if (entry.handler) entry.handler({ type: '_closed' });
    };
    ws.onerror = drop;
    ws.onclose = drop;
  }
  // Wait auth (preconnect warmOnly resolves here).
  if (!entry.authed) {
    await new Promise((resolve, reject) => {
      const onAbort = () => reject(Object.assign(new Error('Socket extraction aborted'), { name: 'AbortError' }));
      if (signal) signal.addEventListener('abort', onAbort, { once: true });
      entry.authWaiters.push((err) => { if (signal) signal.removeEventListener('abort', onAbort); err ? reject(err) : resolve(); });
    });
  }
  if (opts && opts.warmOnly) return '';
  if (entry.busyId) {
    await new Promise((resolve) => {
      const onAbort = () => resolve();
      if (signal) signal.addEventListener('abort', onAbort, { once: true });
      entry.busyWaiters.push(() => { if (signal) signal.removeEventListener('abort', onAbort); resolve(); });
    });
    if (signal && signal.aborted) { const a = new Error('Socket extraction aborted'); a.name = 'AbortError'; throw a; }
    if (!entry.ws || entry.ws.readyState !== 1) throw fail('Socket extraction: connection closed', true);
  }
  const id = 'gen-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 0xffffffff).toString(36);
  return await new Promise((resolve, reject) => {
    let settled = false, accepted = false, generateSent = false, text = '';
    let lastProgressAt = 0, progressTimer = null;
    const flushProgress = () => {
      if (progressTimer) { clearTimeout(progressTimer); progressTimer = null; }
      lastProgressAt = Date.now();
      if (opts && typeof opts.onProgress === 'function') { try { opts.onProgress(text); } catch (_) {} }
    };
    const reportProgress = () => {
      const wait = 120 - (Date.now() - lastProgressAt);
      if (wait <= 0) { flushProgress(); return; }
      if (!progressTimer) progressTimer = setTimeout(flushProgress, wait);
    };
    const completeJson = () => {
      const t = text.trim();
      if (!t.endsWith('}') && !t.endsWith('```')) return false;
      try {
        const cleaned = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
        const parsed = JSON.parse(cleaned);
        return !!(parsed && typeof parsed === 'object' && ('head' in parsed || 'family_members' in parsed));
      } catch (_) { return false; }
    };
    const cleanup = () => {
      if (progressTimer) clearTimeout(progressTimer);
      if (signal) signal.removeEventListener('abort', onAbort);
      if (entry.handler === handler) entry.handler = null;
    };
    const settleResolve = (value, cancelUpstream) => {
      if (settled) return; settled = true; flushProgress(); cleanup();
      if (cancelUpstream && generateSent && entry.ws.readyState === 1) {
        entry.busyId = id;
        try { entry.ws.send(JSON.stringify({ type: 'cancel', id: id })); } catch (_) { entry.busyId = null; }
      }
      resolve(value);
    };
    const settleReject = (err, dropSocket) => {
      if (settled) return; settled = true; cleanup();
      if (dropSocket) { if (socketGenerateText._entry === entry) socketGenerateText._entry = null; try { entry.ws.close(); } catch (_) {} }
      reject(err);
    };
    const onAbort = () => {
      if (settled) return; settled = true; cleanup();
      if (generateSent && entry.ws.readyState === 1) { entry.busyId = id; try { entry.ws.send(JSON.stringify({ type: 'cancel', id: id })); } catch (_) { entry.busyId = null; } }
      const a = new Error('Socket extraction aborted'); a.name = 'AbortError'; reject(a);
    };
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
    const handler = (msg) => {
      if (settled) return;
      if (msg.type === '_closed') { settleReject(fail('Socket extraction: connection closed', !accepted)); return; }
      if (msg.id && msg.id !== id) return;
      if (msg.type === 'accepted' || msg.type === 'progress') { accepted = true; return; }
      if (msg.type === 'chunk') {
        accepted = true;
        if (typeof msg.text === 'string' && msg.text) {
          text += msg.text;
          // Complete JSON in hand: fill now, do not wait done/upstream close.
          if (msg.text.indexOf('}') !== -1 && completeJson()) { settleResolve(text, true); return; }
          reportProgress();
        }
        return;
      }
      if (msg.type === 'done') { settleResolve((typeof msg.text === 'string' && msg.text) ? msg.text : text, false); return; }
      if (msg.type === 'error') {
        const detail = (msg.error && msg.error.message) || (typeof msg.error === 'string' ? msg.error : '') || msg.message || 'Socket extraction failed';
        const err = new Error(detail);
        if (msg.error && typeof msg.error === 'object') { if (msg.error.code !== undefined) err.code = msg.error.code; if (msg.error.status !== undefined) err.status = msg.error.status; }
        settleReject(err, false); return;
      }
      settleReject(fail('Socket extraction: unexpected message', !accepted), !accepted);
    };
    entry.handler = handler;
    generateSent = true;
    try {
      entry.ws.send(JSON.stringify({ type: 'generate', id: id, fast: !!(opts && opts.fast), model: opts && opts.model, prompt: opts && opts.prompt, thinking_mode: opts && opts.thinkingMode, thinking: !!(opts && opts.thinkingMode && opts.thinkingMode !== 'off'), json_mode: !(opts && opts.jsonMode === false), temporary: true, stream: true, images: (opts && opts.images) || [] }));
    } catch (err) { settleReject(fail('Socket extraction: ' + ((err && err.message) || 'generate send failed'), !accepted), true); }
  });
}
function socketPreconnectExtraction() {
  try {
    const provider = localStorage.getItem(STORAGE_PROVIDER) || 'google';
    if (provider !== 'custom' && provider !== 'custom_fast') return;
    const baseUrl = (localStorage.getItem(STORAGE_CUSTOM_URL) || '').replace(/\/$/, '');
    if (!baseUrl) return;
    void socketGenerateText({ baseUrl: baseUrl, customBearer: localStorage.getItem(STORAGE_CUSTOM_BEARER) || '', warmOnly: true }).catch(() => {});
  } catch (_) {}
}

// --- Mid-stream NID/BRN check (v4.9.125) ---
// During the streaming photo extraction, an identity check starts
// MID-STREAM — as soon as the ID number AND date of birth have both
// arrived in the streamed text — before the full JSON is parsed and
// before any fill. The check is verification only: the form still
// fills once, after the full JSON is parsed (v4.9.124).
// (v4.9.131) Head NID is included; head BRN is not. A value only
// counts when its closing quote has arrived, so a half-arrived
// number never triggers.
function scanStreamedMembers(text) {
  const out = [];
  if (typeof text !== 'string' || !text) return out;
  // Head candidate: the "head" object before family_members. Only
  // an NID head is pushed — a BRN head never starts mid-stream.
  const headKey = text.indexOf('"head"');
  if (headKey !== -1) {
    const headOpen = text.indexOf('{', headKey);
    if (headOpen !== -1) {
      let depth = 0, inStr = false, esc = false, headEnd = text.length;
      for (let i = headOpen; i < text.length; i++) {
        const ch = text[i];
        if (inStr) {
          if (esc) { esc = false; continue; }
          if (ch === '\\') { esc = true; continue; }
          if (ch === '"') inStr = false;
          continue;
        }
        if (ch === '"') { inStr = true; continue; }
        if (ch === '{') depth++;
        if (ch === '}') { depth--; if (depth === 0) { headEnd = i + 1; break; } }
      }
      const span = text.slice(headOpen, headEnd);
      const idM = ['nid', 'nid_or_brn', 'brn_id'].map((k) => span.match(new RegExp('"' + k + '"\\s*:\\s*"([^"]*)"'))).find((m) => m && String(m[1]).trim() !== '');
      const dobM = span.match(/"dob"\s*:\s*"([^"]*)"/);
      const typeM = span.match(/"doc_type"\s*:\s*"([^"]*)"/);
      const docType = typeM ? typeM[1] : '';
      if (idM && dobM && String(docType || '').toUpperCase().trim() !== 'BRN') {
        out.push({ id: idM[1], dob: dobM[1], docType: docType || 'NID', relation: 'Head/Self', relationId: 260, isHead: true });
      }
    }
  }
  const fm = text.indexOf('"family_members"');
  if (fm === -1) return out;
  const open = text.indexOf('[', fm);
  if (open === -1) return out;
  // Walk the array, string-aware, tracking brace depth. Each `{` at
  // depth 1 opens a member object; its span runs to its matching `}`
  // or to the end of the text while the object is still arriving.
  // (The head object lives outside this array; it is scanned
  // separately above, NID only.)
  let depth = 0, inStr = false, esc = false, objStart = -1;
  const spans = [];
  for (let i = open + 1; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (esc) { esc = false; continue; }
      if (ch === '\\') { esc = true; continue; }
      if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') { inStr = true; continue; }
    if (ch === '{') {
      if (depth === 0) objStart = i;
      depth++;
      continue;
    }
    if (ch === '}') {
      depth--;
      if (depth === 0 && objStart !== -1) { spans.push([objStart, i + 1]); objStart = -1; }
      continue;
    }
    if (ch === ']' && depth === 0) break;
  }
  if (objStart !== -1) spans.push([objStart, text.length]);
  for (const [a, b] of spans) {
    const span = text.slice(a, b);
    const idM = ['nid_or_brn', 'nid', 'brn_id'].map((k) => span.match(new RegExp('"' + k + '"\\s*:\\s*"([^"]*)"'))).find((m) => m && String(m[1]).trim() !== '');
    const dobM = span.match(/"dob"\s*:\s*"([^"]*)"/);
    if (!idM || !dobM) continue;
    const typeM = span.match(/"doc_type"\s*:\s*"([^"]*)"/);
    const relM = span.match(/"relation"\s*:\s*"([^"]*)"/);
    const relIdM = span.match(/"(?:relationship_id|relation_id)"\s*:\s*(\d+)/);
    out.push({
      id: idM[1], dob: dobM[1],
      docType: typeM ? typeM[1] : '',
      relation: relM ? relM[1] : '',
      relationId: relIdM ? Number(relIdM[1]) : 0,
      isHead: false,
    });
  }
  return out;
}

// One mid-stream candidate: validate the pair, route it to the NID
// or BRN check, and start it — at most once per ID + DOB per
// extraction run (the `started` set, cleared per run). Fire-and-
// forget: the check runs headless (no card exists yet) and stores
// its verdict in the same maps the landing batches use.
async function startMidstreamCheck(cand, started) {
  const id = toEnglishDigits(String(cand.id || '')).replace(/\s+/g, '');
  const dobRaw = String(cand.dob || '').trim();
  if (!id || !dobRaw) return false;
  const dob = parseNidDob(dobRaw);
  if (!dob) return false;
  const docUp = String(cand.docType || '').toUpperCase().trim();
  // A 17-digit number without a doc_type yet is ambiguous (BRN vs a
  // converted 13-digit NID) — wait for the type to arrive.
  if (id.length === 17 && !docUp) return false;
  const kind = docUp === 'BRN' ? 'brn' : 'nid';
  if (cand.isHead && kind === 'brn') return false; // head BRN: manual New Form only
  const chk = checkIdNumber(id, dobRaw, kind === 'brn' ? 'BRN' : 'NID');
  if (!chk.ok || !chk.value) return false;
  const value = chk.value;
  const key = kind + '|' + value + '|' + normalizeVerdictDob(dob);
  if (started.has(key)) return false;
  if (kind === 'nid' && nidCheckVerdicts.has(value)) return false;
  if (kind === 'brn' && brnCheckVerdicts.has(value)) return false;
  // Same gating as the landing batches: setting off means no start;
  // BRN also needs its health probe (memoised), while NID needs no
  // probe since the v4.9.130 e-Passport transport.
  const available = kind === 'nid' ? await nidCheckAvailable() : await brnCheckAvailable();
  if (!available) return false;
  // Re-check after the await: a duplicate trigger may have landed
  // while the probe was in flight.
  if (started.has(key)) return false;
  if (kind === 'nid' && nidCheckVerdicts.has(value)) return false;
  if (kind === 'brn' && brnCheckVerdicts.has(value)) return false;
  started.add(key);
  const record = { doc_type: kind === 'brn' ? 'BRN' : 'NID', nid_or_brn: value, dob: dobRaw };
  if (typeof midstreamCheckInFlight !== 'undefined') midstreamCheckInFlight.add(kind + '|' + value + '|' + normalizeVerdictDob(dob));
  const done = () => {
    if (typeof midstreamCheckInFlight !== 'undefined') midstreamCheckInFlight.delete(kind + '|' + value + '|' + normalizeVerdictDob(dob));
    try { repaintMidstreamVerdict(kind, value); } catch (_) { /* card may be gone */ }
  };
  try {
    const p = kind === 'nid' ? checkSingleNid(record, null, { manual: false, isHead: !!cand.isHead, storeOnly: true }) : checkSingleBrn(record, null, { manual: false, isHead: false, storeOnly: true });
    void Promise.resolve(p).then(done, done);
  } catch (_) {
    done();
  }
  return true;
}

// Repaint a stored/mid-stream verdict onto the rendered card: the
// check may have run headless (no card existed yet), so when it
// settles — or a batch skip / restore repaints it — the card gets
// the verdict span and, for a correct check, missing names fill and
// mismatched names correct from the stored portal data, exactly as
// a manual tap on a stored verdict does. People are looked up by
// ID; head NID repaints everywhere, head BRN only in a manual New
// Form (v4.9.131).
// No-op when the verdict has not landed yet or the card is gone.
function repaintMidstreamVerdict(kind, value) {
  const data = (typeof state !== 'undefined') ? state.lastExtracted : null;
  if (!data) return;
  const idValueOf = (rec, isHead) => {
    if (!rec) return '';
    const raw = identityRecordId(rec, !!isHead);
    const chk = (typeof checkIdNumber === 'function') ? checkIdNumber(raw, rec.dob, rec.doc_type) : null;
    return String((chk && chk.value) || raw || '').replace(/\s+/g, '');
  };
  const matches = [];
  if (Array.isArray(data.family_members)) {
    data.family_members.forEach((m, idx) => {
      if (idValueOf(m, false) && idValueOf(m, false) === value) matches.push({ rec: m, isHead: false, idx });
    });
  }
  // Head NID repaints everywhere; head BRN only in a manual New Form.
  if (data.head && idValueOf(data.head, true) === value && (kind === 'nid' || state.manualNewForm)) {
    matches.push({ rec: data.head, isHead: true, idx: -1 });
  }
  if (!matches.length) return;
  const verdicts = kind === 'nid' ? nidCheckVerdicts : brnCheckVerdicts;
  const setVerdict = kind === 'nid' ? setNidVerdict : setBrnVerdict;
  const stored = verdicts.get(value);
  for (const match of matches) {
    const cardEl = (typeof findNidCardForRecord === 'function') ? findNidCardForRecord(match.rec, match.isHead, match.idx) : null;
    if (!cardEl) continue;
    if (!stored) {
      // (v4.9.128) No verdict yet and the check is still running:
      // show "Checking..." on the card. 'checking' is never stored
      // as a verdict, so the landing batch is not blocked; the
      // settle repaint overwrites it with the final verdict.
      if (typeof midstreamCheckInFlight !== 'undefined'
          && Array.from(midstreamCheckInFlight).some((k) => k.indexOf(kind + '|' + value + '|') === 0)) setVerdict(cardEl, value, 'checking', '');
      continue;
    }
    setVerdict(cardEl, value, stored.verdict, stored.reason);
    if (stored.verdict !== 'correct') continue;
    const portalMap = kind === 'nid'
      ? (typeof nidPortalData !== 'undefined' ? nidPortalData : null)
      : (typeof brnPortalData !== 'undefined' ? brnPortalData : null);
    const portal = portalMap ? portalMap.get(value) : null;
    if (!portal) continue;
    // Portal priority (v4.9.126, v4.9.129, v4.9.131): missing names
    // fill and mismatched names correct to the portal spelling from
    // stored data only — the same order as a fresh check.
    if (typeof applyIdentityNameCheck === 'function') {
      applyIdentityNameCheck(kind, match.rec, cardEl, value, { verdict: 'correct', reason: '', data: portal }, { manual: false, isHead: match.isHead });
    }
  }
}
function reapplyStoredIdentityPortalSpellings() {
  // (v4.9.129, v4.9.131) Restore re-apply: the FC_RESTORE_SESSION
  // handler rebuilds the editable cards from lastExtracted, so
  // portal spellings applied before the reload are gone from the
  // rebuilt records. For every member and the head (NID anywhere,
  // BRN manual-New-Form only) with a stored 'correct' verdict AND
  // stored portal
  // data, re-apply/fill through repaintMidstreamVerdict. Stored
  // data only, no network check. A person without stored portal
  // data is skipped before repaint runs, so picker rendering can
  // never wipe stored portal data.
  if (typeof state === 'undefined' || !state || !state.lastExtracted) return;
  const data = state.lastExtracted;
  const people = [];
  if (data.head) people.push(data.head);
  if (Array.isArray(data.family_members)) people.push(...data.family_members);
  for (const rec of people) {
    if (!rec) continue;
    const kind = String(rec.doc_type || '').toUpperCase().trim() === 'BRN' ? 'brn' : 'nid';
    if (rec === data.head && kind === 'brn' && !state.manualNewForm) continue;
    const raw = identityRecordId(rec, rec === data.head);
    const chk = (typeof checkIdNumber === 'function') ? checkIdNumber(raw, rec.dob, rec.doc_type) : null;
    const value = String((chk && chk.value) || raw || '').replace(/\s+/g, '');
    if (!value) continue;
    const verdicts = kind === 'nid'
      ? (typeof nidCheckVerdicts !== 'undefined' ? nidCheckVerdicts : null)
      : (typeof brnCheckVerdicts !== 'undefined' ? brnCheckVerdicts : null);
    const stored = verdicts ? verdicts.get(value) : null;
    if (!stored || stored.verdict !== 'correct') continue;
    const portalMap = kind === 'nid'
      ? (typeof nidPortalData !== 'undefined' ? nidPortalData : null)
      : (typeof brnPortalData !== 'undefined' ? brnPortalData : null);
    if (!portalMap || !portalMap.get(value)) continue;
    if (typeof repaintMidstreamVerdict === 'function') repaintMidstreamVerdict(kind, value);
  }
}
function reapplyStoredBrnPortalSpellings() {
  if (typeof reapplyStoredIdentityPortalSpellings === 'function') return reapplyStoredIdentityPortalSpellings();
}
// --- end mid-stream NID/BRN check (v4.9.125) ---

async function runExtraction() {
  // (v4.9.136) Device activation gate: no token / off / expired
  // blocks Extract (localhost/dummy bypasses inside the check).
  if (typeof deviceEnsureAllowed === 'function' && !(await deviceEnsureAllowed())) return;
  if (!state.head.length) {
    setStatus('Please upload at least the Head/Husband ID in Step 1.', 'err');
    return;
  }

  const provider = localStorage.getItem(STORAGE_PROVIDER) || 'google';
  const apiKey = getNextApiKey();
  const model = getActiveModel();

  if (!model) {
    $('settingsDrawer').classList.add('open');
    setStatus('Custom model name is empty — type the exact model name in Settings (it is never swapped automatically).', 'err');
    return;
  }
  if (provider === 'custom' || provider === 'custom_fast') {
    const endpointCheck = validateEndpointUrl(localStorage.getItem(STORAGE_CUSTOM_URL) || '');
    if (!endpointCheck.ok) {
      $('settingsDrawer').classList.add('open');
      setStatus(endpointCheck.error, 'err');
      return;
    }
  }
  if (provider === 'google' && !apiKey) {
    $('settingsDrawer').classList.add('open');
    $('apiKeyInput').focus();
    setStatus('Enter your Google Gemini API key in Settings.', 'err');
    return;
  }

  saveCredentialsEverywhere(apiKey, model, areaPresets);

  $('extractBtn').style.display = 'none';
  $('stopExtractBtn').style.display = 'inline-flex';
  setStatus(`Extracting with ${model}... — you can fill Household & Cash Usage below meanwhile`, 'loading');

  // (v4.9.84) A new attempt is pending: the People cards hide until
  // it ends (success or failure), unless the record already carries
  // real content.
  state.extractionAttempted = false;
  if (state.lastExtracted) renderExtractedCards(state.lastExtracted);

  extractionController = new AbortController();
  // (v4.9.81) 120 s timeout: a hung call on a slow network ends with
  // an error instead of waiting forever. It aborts through the same
  // controller the Stop button uses.
  let extractionTimedOut = false;
  let landed = false;
  const extractionTimeout = setTimeout(() => {
    extractionTimedOut = true;
    extractionController.abort();
  }, 120000);

  try {
    const parts = [
      { text: buildPrompt() },
      { text: '\n--- SECTION 1: HEAD (WIFE), HUSBAND & NID BACK ---\n' }
    ];
    state.head.forEach((item, i) => {
      parts.push({ text: `Image Tag: S1_${i + 1} (Section 1 Image #${i + 1}):` });
      parts.push({ inlineData: { mimeType: 'image/jpeg', data: item.base64 } });
    });

    if (state.other.length) {
      parts.push({ text: '\n--- SECTION 2: OTHER FAMILY MEMBERS ---\n' });
      state.other.forEach((item, i) => {
        parts.push({ text: `Image Tag: S2_${i + 1} | Specified Relation: ${item.relation} (Section 2 Image #${i + 1}):` });
        parts.push({ inlineData: { mimeType: 'image/jpeg', data: item.base64 } });
      });
    }

    let text = '';

    const allImagesBase64 = [
      ...state.head.map(item => item.base64),
      ...state.other.map(item => item.base64)
    ];

    const imageTagsArray = [
      ...state.head.map((_, i) => `S1_${i + 1}`),
      ...state.other.map((_, i) => `S2_${i + 1}`)
    ];

    let systemPrompt = buildPrompt();
    systemPrompt = systemPrompt.replace('IMAGE TRACKING RULE:', 'IMAGE TAG MAPPING:\nThe uploaded images are provided in the following order:\n' + imageTagsArray.join(', ') + '\n\nIMAGE TRACKING RULE:');

    // (v4.9.124) Live feel while the answer streams in: the status
    // line grows with what has arrived so far. The form still fills
    // only once, below, after the full JSON is parsed. On the old /
    // gateway the whole answer arrives in one chunk, so this
    // jumps 0 -> complete — that is the gateway, not the panel.
    // (v4.9.125) Mid-stream NID/BRN check: as soon as an ID + DOB
    // have both arrived (head NID included), that check starts —
    // the set is cleared per extraction run, so a re-extract checks
    // again only people with no stored verdict.
    const midstreamStarted = new Set();
    const onStreamProgress = (received) => {
      setStatus(`Extracting with ${model}... receiving answer — ${received.length} chars`, 'loading');
      for (const cand of scanStreamedMembers(received)) {
        // The head object candidate (NID only) is checked; a
        // duplicate Head/Self row inside family_members is skipped.
        if (!cand.isHead && (String(cand.relation || '') === 'Head/Self' || cand.relationId === 260)) continue;
        void startMidstreamCheck(cand, midstreamStarted);
      }
    };

    if (provider === 'custom_fast' || provider === 'custom') {
      const baseUrl = (localStorage.getItem(STORAGE_CUSTOM_URL) || '').replace(/\/$/, '');
      const customBearer = localStorage.getItem(STORAGE_CUSTOM_BEARER) || '';
      const thinkingMode = localStorage.getItem(STORAGE_CUSTOM_THINKING) || 'off';

      // (v4.9.176) Socket first (see socketGenerateText): chunks
      // feed onStreamProgress, the done text is the extraction
      // text. The HTTP paths below (SSE, then plain) run ONLY when
      // the socket fails before 'accepted' (socketFallback) — after
      // accepted there is never a second generation, and a server
      // error terminal throws. The typeof guard keeps vm test
      // harnesses that extract runExtraction alone on the HTTP
      // path; the real panel always defines the helper.
      let socketText = null;
      let socketDone = false;
      if (typeof socketGenerateText === 'function') {
        try {
          socketText = await socketGenerateText({
            baseUrl: baseUrl,
            customBearer: customBearer,
            fast: provider === 'custom_fast',
            model: model,
            prompt: systemPrompt,
            thinkingMode: thinkingMode,
            images: allImagesBase64.map(img => `data:image/jpeg;base64,${img}`),
            onProgress: onStreamProgress,
            signal: extractionController.signal
          });
          socketDone = true;
        } catch (socketErr) {
          if (!socketErr || !socketErr.socketFallback) throw socketErr;
        }
      }
      if (socketDone) {
        text = socketText;
      } else if (provider === 'custom_fast') {

      // (v4.9.124) Stream first (json_mode + temporary + stream),
      // fall back to one plain request when the endpoint does not
      // stream or the stream breaks — the fill below still runs
      // once, on the full text only.
      const sendFast = async (stream) => {
        const formData = new FormData();
        formData.append('model', model);
        formData.append('thinking_mode', thinkingMode);
        formData.append('json_mode', 'true');
        formData.append('temporary', 'true');
        formData.append('stream', stream ? 'true' : 'false');
        formData.append('prompt', systemPrompt);

        for (let i = 0; i < allImagesBase64.length; i++) {
          const blob = await fetch(`data:image/jpeg;base64,${allImagesBase64[i]}`).then(r => r.blob());
          formData.append('files', blob, `image_${i}.jpg`);
        }

        const headers = {};
        if (customBearer) headers['Authorization'] = `Bearer ${customBearer}`;
        Object.assign(headers, (typeof deviceAuthHeaders === 'function' ? deviceAuthHeaders() : {}));

        const res = await fetch(`${baseUrl}/api/generate/fast`, {
          method: 'POST',
          headers: headers,
          body: formData,
          signal: extractionController.signal
        });

        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          throw new Error(payload?.error?.message || payload?.error || payload?.detail || `HTTP ${res.status}`);
        }
        return res;
      };

      const streamedText = await readStreamedText(await sendFast(true), onStreamProgress);
      if (streamedText !== null) {
        text = streamedText;
      } else {
        const plainRes = await sendFast(false);
        const payload = await plainRes.json().catch(() => ({}));
        text = payload?.text || payload?.response || '';
      }

      } else {

      // (v4.9.124) Stream first (json_mode + temporary + stream),
      // fall back to one plain request when the endpoint does not
      // stream or the stream breaks — the fill below still runs
      // once, on the full text only.
      const sendCustom = async (stream) => {
        const res = await fetch(`${baseUrl}/api/generate`, {
          method: 'POST',
          headers: Object.assign({
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${customBearer}`
          }, (typeof deviceAuthHeaders === 'function' ? deviceAuthHeaders() : {})),
          body: JSON.stringify({
            model: model,
            thinking: thinkingMode !== 'off',
            thinking_mode: thinkingMode,
            json_mode: true,
            temporary: true,
            stream: stream,
            prompt: systemPrompt,
            images: allImagesBase64.map(img => `data:image/jpeg;base64,${img}`)
          }),
          signal: extractionController.signal
        });

        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          throw new Error(payload?.error?.message || payload?.error || payload?.detail || `HTTP ${res.status}`);
        }
        return res;
      };

      const streamedText = await readStreamedText(await sendCustom(true), onStreamProgress);
      if (streamedText !== null) {
        text = streamedText;
      } else {
        const plainRes = await sendCustom(false);
        const payload = await plainRes.json().catch(() => ({}));
        text = payload?.text || payload?.response || '';
      }

      }
    } else {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
        }),
        signal: extractionController.signal
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload?.error?.message || `HTTP ${res.status}`);
      text = payload?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n').trim();
    }

    let parsed;
    try {
      const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      const firstBrace = text.indexOf('{');
      const lastBrace = text.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        parsed = JSON.parse(text.substring(firstBrace, lastBrace + 1));
      } else {
        throw new Error(`AI response is not valid JSON: ${text.slice(0, 100)}...`);
      }
    }

    const normalized = normalizeOutput(parsed, false, state.lastExtracted);
    state.lastExtracted = normalized;
    // (v4.9.84) The attempt ended with a result: People shows with
    // the extracted data. Set before rendering, so even an empty-head
    // result shows its cards.
    state.extractionAttempted = true;
    landed = true;

    deferSyncJsonOutput = true;
    try { renderExtractedCards(normalized); } finally { deferSyncJsonOutput = false; }
    // (v4.9.125) Mid-stream verdicts that already landed: repaint
    // them onto the cards that have just rendered (the checks ran
    // headless — no card existed yet). Verdicts still in flight
    // repaint when they settle (see startMidstreamCheck), and the
    // landing batches below skip both verdicted and in-flight
    // members, so nobody is checked twice.
    for (const startedKey of midstreamStarted) {
      const parts = String(startedKey).split('|');
      if (parts.length >= 2) repaintMidstreamVerdict(parts[0], parts[1]);
    }
    // (v4.9.98, v4.9.100) NID/BRN check, once per extraction landing:
    // every member with an NID + DOB is checked against the NID
    // portal and every member with a BRN + DOB against the BDRIS
    // birth register (dummy only — the health checks hide both on the
    // live site). Fire-and-forget: extraction must not wait for
    // either portal.
    state._nidAutoCheckLanding = (state._nidAutoCheckLanding || 0) + 1;
    runNidBatchCheck(normalized);
    runBrnBatchCheck(normalized);
    runMobileBatchCheck(normalized);
    runBenefitBatchCheck(normalized);
    $('autofillBtn').disabled = false; { const rb=$('requestBtn'); if(rb) rb.disabled=false; }
    const defs = normalized.form_defaults;
    setStatus(`Ready! Total: ${defs.total_members} (Male: ${defs.male_count}, Female: ${defs.female_count}, Child: ${defs.children_under_18}) • ${defs.religion}`, 'ok');
    // (v4.9.136) One extract work event per successful landing.
    if (typeof deviceRecordEvent === 'function') void deviceRecordEvent('extract');
  } catch (err) {
    if (err.name === 'AbortError' && extractionTimedOut) {
      setStatus('Extraction timed out after 2 minutes — check your connection and tap Extract to try again.', 'err');
    } else if (err.name === 'AbortError') {
      setStatus('Extraction cancelled by user.', 'err');
    } else {
      setStatus(`Error: ${err.message}`, 'err');
    }
  } finally {
    clearTimeout(extractionTimeout);
    $('extractBtn').style.display = 'inline-flex';
    $('stopExtractBtn').style.display = 'none';
    extractionController = null;
    // (v4.9.84) The attempt ended without a result (failure, timeout
    // or Stop): People comes back blank for hand entry.
    state.extractionAttempted = true;
    if (!landed && state.lastExtracted) renderExtractedCards(state.lastExtracted);
  }
}

// Education options for the card dropdowns (type-8 ids).
const EDUCATION_OPTIONS = [
  { id: 88, label: 'নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি / Illiterate' },
  { id: 188, label: 'প্লে / নার্সারি / কেজি / প্রাক-প্রাথমিক / Pre-Primary' },
  { id: 189, label: '১ম শ্রেণির শিক্ষার্থী / Class 1' },
  { id: 190, label: '১ম–৪র্থ শ্রেণি পাশ / Class 1-4' },
  { id: 191, label: '৫ম/পিইসি/ইবতেদায়ী / Class 5/PSC/Ebtedayi' },
  { id: 192, label: '৬ষ্ঠ–৭ম / Class 6-7' },
  { id: 89, label: 'অষ্টম শ্রেণি / জেএসসি / জেডিসি / JSC' },
  { id: 193, label: '৯ম / Class 9' },
  { id: 90, label: 'এসএসসি / দাখিল / ও-লেভেল / SSC' },
  { id: 91, label: 'এইচএসসি / আলিম / এ-লেভেল / HSC' },
  { id: 92, label: 'স্নাতক (সম্মান) / Graduate' },
  { id: 93, label: 'স্নাতকোত্তর / কামিল / Post Graduate' }
];

// (v4.9.258) One-press halnagad auto-start: the user's normal
// Auto-Fill press arms an identity-bound token; after auto-Yes +
// halnagad hydration the injector asks once and the panel
// dispatches the sequential Auto-Fill itself — no second press.
let halnagadAutoStartToken = null; // {id, at, used, fingerprint, pendingClaim, ackNonce, dialogKey}
function halnagadHeadIdOf(record) {
  const h = (record && record.head) || {};
  const raw = (typeof identityRecordId === 'function')
    ? identityRecordId(h, true)
    : (h.nid || h.nid_or_brn || h.brn_id || '');
  if (typeof checkIdNumber === 'function') {
    const chk = checkIdNumber(raw, h.dob, h.doc_type);
    if (chk && chk.ok && chk.value) return String(chk.value).replace(/\D+/g, '');
  }
  return String(raw || '').replace(/\D+/g, '');
}

function verificationIdentityForHead(record) {
  const head = (record && record.head) || {};
  const corr = (record && record.corrections && record.corrections.head) || {};
  const id = halnagadHeadIdOf(record);
  const docRaw = corr.doc_type || corr.verification_type || head.doc_type
    || head.verification_type || '';
  const docType = (String(docRaw).toUpperCase().trim() === 'BRN'
    || Number(docRaw) === 2) ? 'BRN' : 'NID';
  const pick = (...vals) => {
    for (const v of vals) {
      if (v !== undefined && v !== null && String(v).trim() !== '') return v;
    }
    return '';
  };
  return {
    // Verification-only subset: never send the full record on the
    // known-benefit path, so no personal/address/bank/PMT/member/
    // cash/photo/consent data can be pushed before Verify.
    verification_type: docType === 'BRN' ? 2 : 1,
    doc_type: docType,
    verification_number: id,
    name_bn: String(pick(corr.name_bn, head.name_bn) || '').trim(),
    name_en: String(pick(corr.name_en, head.name_en) || '').trim(),
    dob: pick(corr.dob, corr.date_of_birth, head.dob, head.date_of_birth),
    corrections: {
      ...(corr.name_bn ? { name_bn: corr.name_bn } : {}),
      ...(corr.name_en ? { name_en: corr.name_en } : {}),
      ...(corr.dob || corr.date_of_birth
        ? { dob: corr.dob || corr.date_of_birth } : {}),
      ...(corr.doc_type || corr.verification_type
        ? { verification_type: docType === 'BRN' ? 2 : 1 } : {}),
    },
  };
}

function benefitCheckKeyForHead(record) {
  try {
    const head = record && record.head;
    if (!head || typeof checkIdNumber !== 'function') return '';
    const chk = checkIdNumber(identityRecordId(head, true), head.dob, head.doc_type);
    const dob = chk.ok && chk.value ? parseNidDob(head.dob) : null;
    if (!chk.ok || !chk.value || !dob) return '';
    const type = String(head.doc_type || '').toUpperCase().trim() === 'BRN' ? 2 : 1;
    return type + '|' + chk.value + '|' + normalizeVerdictDob(dob);
  } catch (_) { return ''; }
}
function halnagadIdsMatch(a, b) {
  const x = String(a || '').replace(/\D+/g, '');
  const y = String(b || '').replace(/\D+/g, '');
  if (!x || !y) return false;
  if (x === y) return true;
  const pair = x.length < y.length ? [x, y] : [y, x];
  return pair[0].length === 13 && pair[1].length === 17
    && /^(19|20)/.test(pair[1]) && pair[1].slice(-13) === pair[0];
}
function halnagadAutoStartDeadline(tok, detail) {
  const at = Number(tok && tok.at) || 0;
  const now = Date.now();
  const stamp = (v) => {
    const n = Number(v);
    return (Number.isFinite(n) && n >= at - 5000 && n <= now + 5000) ? n : 0;
  };
  const dialogAt = stamp(detail && detail.dialogAt) || stamp(tok && tok.dialogAt);
  const leaveRouteAt = stamp(detail && detail.leaveRouteAt) || stamp(tok && tok.leaveRouteAt);
  // Short expiry after dialog Yes / leaving the normal route;
  // before that, the user may take time to Verify (30 minutes).
  if (leaveRouteAt) return leaveRouteAt + 300000;
  if (dialogAt) return dialogAt + 300000;
  return at + 1800000;
}
function normalizeFingerprintValue(value, key) {
  const k = String(key || '');
  if (value === undefined || value === null || value === '') return undefined;
  if (Array.isArray(value)) {
    if (k === 'images') {
      const bySlot = new Map();
      for (const im of value) {
        if (!im || typeof im !== 'object') continue;
        let slot = String(im.slot || '').trim().toLowerCase();
        if (slot === 'applicant' || slot === 'photo') slot = 'image';
        if (slot === 'sign') slot = 'signature';
        if (slot === 'house') slot = 'house_image';
        const data = String(im.dataUrl || im.base64 || im.url || '').trim();
        if (!slot || !data) continue;
        let hash = 0;
        for (let i = 0; i < data.length; i++) {
          hash = ((hash << 5) - hash + data.charCodeAt(i)) | 0;
        }
        bySlot.set(slot, { slot, dataHash: hash + ':' + data.length,
          replace: !!(im.replace || im.captured
            || im.source === 'camera' || im.source === 'upload') });
      }
      const out = [...bySlot.values()].sort((a, b) => a.slot.localeCompare(b.slot));
      return out.length ? out : undefined;
    }
    let out = value.map((v) => normalizeFingerprintValue(v, k))
      .filter((v) => v !== undefined);
    if (k === 'facilities_ids' || k === 'facilities') {
      out = [...new Set(out.map(Number).filter((n) => Number.isFinite(n) && n > 0))]
        .sort((a, b) => a - b);
    } else if (k === 'cash_usages') {
      out.sort((a, b) => Number((a && (a.lookup_id ?? a.id)) || 0)
        - Number((b && (b.lookup_id ?? b.id)) || 0));
    }
    return out.length ? out : undefined;
  }
  if (typeof value === 'object') {
    const src = { ...value };
    // Automatic aliases: estimate income mirrors income; head
    // profession mirrors livelihood. Canonicalize so send-time
    // sanitization/sync does not self-cancel one-press, while a
    // genuinely different pair still changes the fingerprint.
    if (src.estimate_annual_income !== undefined) {
      if (src.income === undefined
          || Number(src.income) === Number(src.estimate_annual_income)) {
        if (src.income === undefined) src.income = src.estimate_annual_income;
        delete src.estimate_annual_income;
      }
    }
    if (src.profession === undefined && src.profession_id !== undefined) {
      src.profession = src.profession_id;
    }
    delete src.profession_id;
    const headToLiv = { 151: 210, 149: 211, 107: 212, 150: 214, 109: 214,
      106: 220, 108: 222, 110: 226, 181: 225 };
    const livToHead = { 210: 151, 211: 149, 212: 107, 213: 107, 214: 150,
      215: 109, 216: 109, 217: 109, 218: 109, 219: 109, 220: 106,
      221: 109, 222: 108, 223: 110, 224: 110, 225: 181, 275: 110, 226: 110 };
    if (src.profession === undefined && src.livelihood_profession_id !== undefined
        && livToHead[Number(src.livelihood_profession_id)] !== undefined) {
      src.profession = livToHead[Number(src.livelihood_profession_id)];
      delete src.livelihood_profession_id;
    } else if (src.profession !== undefined
        && src.livelihood_profession_id !== undefined
        && (headToLiv[Number(src.profession)] === Number(src.livelihood_profession_id)
          || (Number(src.profession) === 109
            && Number(src.livelihood_profession_id) === 219))) {
      delete src.livelihood_profession_id;
    }
    const out = {};
    for (const key2 of Object.keys(src).sort()) {
      if (key2.startsWith('_') || key2 === 'originalDataUrl'
          || key2 === 'facilities_card_sources'
          || key2 === 'facilities_card_proof'
          || key2 === 'benefit_ssnp_auto' || key2 === 'benefit_dss_auto') continue;
      const v = normalizeFingerprintValue(src[key2], key2);
      if (v !== undefined) out[key2] = v;
    }
    return Object.keys(out).length ? out : undefined;
  }
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string') {
    const t = value.trim();
    if (!t) return undefined;
    const numericKey = /(^|_)(id|ids)$/.test(k)
      || /^(income|estimate_annual_income|amount|age|score|house_size|total_members|male_count|female_count|other_gender_count|children_under_18|profession|marital_status|education_status|account_type|account_owner|location_type|sub_location_type)$/.test(k)
      || /^is_/.test(k) || k === 'same_as_permanent';
    const identityKey = /^(nid|nid_or_brn|brn_id|verification_number|mobile|mobile_number|mfs_number|account_number|post_code|permanent_post_code|ward_no|permanent_ward_no)$/.test(k);
    if (numericKey && !identityKey && /^-?\d+(\.\d+)?$/.test(t)) return Number(t);
    return t;
  }
  return value;
}
function halnagadPayloadFingerprint(record) {
  try {
    if (!record || typeof record !== 'object') return '';
    const clone = { ...record };
    delete clone._fcHalnagadAutoStart;
    // Effective photos: state.pulledImages is what send attaches;
    // record.images only rides through when pulledImages is empty.
    const pulled = (typeof state !== 'undefined' && state
      && Array.isArray(state.pulledImages)) ? state.pulledImages : [];
    const pulledNorm = normalizeFingerprintValue(pulled, 'images');
    if (pulledNorm) clone.images = pulled;
    const normalized = normalizeFingerprintValue(clone, '') || {};
    const str = JSON.stringify(normalized);
    let hash = 0, hash2 = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
      hash2 = ((hash2 << 5) + hash2 + str.charCodeAt(i)) | 0;
    }
    return hash + ':' + hash2 + ':' + str.length;
  } catch (_) { return ''; }
}
function refreshHalnagadAutoStartFingerprint(beforeFp) {
  try {
    const tok = halnagadAutoStartToken;
    if (!tok || tok.used || tok.pendingClaim || tok.terminalAck) return false;
    if (!beforeFp || tok.fingerprint !== beforeFp) return false;
    if (!halnagadIdsMatch(tok.id, halnagadHeadIdOf(state.lastExtracted))) return false;
    tok.fingerprint = halnagadPayloadFingerprint(state.lastExtracted);
    return true;
  } catch (_) { return false; }
}
// (v4.9.272) Request-mode captcha OCR like BRN check: manual box
// shows immediately, OCR runs parallel through the SAME provider
// route as extraction (socket first for custom/custom_fast, then
// custom_fast multipart /api/generate/fast or custom JSON
// /api/generate, SSE then plain; Google direct with the real MIME).
// v271 sent custom_fast to the wrong JSON route and collapsed every
// failure (non-data image, missing config, HTTP error, empty AI,
// narrow response parsing, hardcoded PNG MIME) into a silent '' —
// that is why the captcha stayed hand-fill. Every stage now reports
// exactly; typed answer always wins; stale attempts are dropped.
function captchaStageError(stage, error) {
  return { ok: false, answer: '', stage, error: String(error || stage) };
}
function captchaMimeFromBase64(b64) {
  const s = String(b64 || '');
  if (s.startsWith('/9j/')) return 'image/jpeg';
  if (s.startsWith('iVBOR')) return 'image/png';
  if (s.startsWith('R0lGOD')) return 'image/gif';
  if (s.startsWith('UklGR')) return 'image/webp';
  if (s.startsWith('PHN2Z') || s.startsWith('PD94b')) return 'image/svg+xml';
  return '';
}
async function blobToDataUrl(blob) {
  return await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || ''));
    r.onerror = () => reject(new Error('image blob could not be read'));
    r.readAsDataURL(blob);
  });
}
async function rasterizeCaptchaDataUrl(dataUrl) {
  // SVG (and any browser-decodable shape) -> PNG canvas data URL so
  // every AI route receives a raster image with a true MIME.
  return await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = Math.max(1, img.naturalWidth || img.width || 300);
        const h = Math.max(1, img.naturalHeight || img.height || 100);
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/png'));
      } catch (e) { reject(e); }
    };
    img.onerror = () => reject(new Error('captcha image could not be decoded'));
    img.src = dataUrl;
  });
}
async function normalizeCaptchaImageInput(input) {
  const raw = String(input || '').trim();
  if (!raw) return captchaStageError('image-not-found', 'captcha image not found');
  let dataUrl = '';
  const m = raw.match(/^data:([^;,]+)?(;base64)?,([\s\S]*)$/i);
  if (m) {
    const mime = (m[1] || 'image/png').toLowerCase();
    if (m[2]) dataUrl = 'data:' + mime + ';base64,' + m[3].replace(/\s+/g, '');
    else {
      try { dataUrl = 'data:' + mime + ';base64,' + btoa(unescape(encodeURIComponent(decodeURIComponent(m[3])))); }
      catch (_) { return captchaStageError('image-unsupported', 'captcha image encoding unsupported'); }
    }
  } else if (/^[A-Za-z0-9+/=\s]+$/.test(raw) && raw.replace(/\s+/g, '').length > 80) {
    const b64 = raw.replace(/\s+/g, '');
    const mime = captchaMimeFromBase64(b64);
    if (!mime) return captchaStageError('image-unsupported', 'captcha image shape unsupported (bare base64, unknown type)');
    dataUrl = 'data:' + mime + ';base64,' + b64;
  } else if (/^(blob:|https?:\/\/|\/)/i.test(raw)) {
    try {
      const res = await fetch(raw, { credentials: 'include' });
      if (!res.ok) return captchaStageError('image-fetch-failed', 'captcha image fetch failed: HTTP ' + res.status);
      const blob = await res.blob();
      if (!blob || !blob.size) return captchaStageError('image-not-found', 'captcha image empty');
      dataUrl = await blobToDataUrl(blob.type ? blob : new Blob([blob], { type: 'image/png' }));
    } catch (e) {
      return captchaStageError('image-fetch-failed', 'captcha image fetch failed: ' + ((e && e.message) || e));
    }
  } else {
    return captchaStageError('image-unsupported', 'captcha image shape unsupported');
  }
  const mime = (dataUrl.match(/^data:([^;]+);/) || [])[1] || '';
  if (mime === 'image/svg+xml' || !/^image\/(png|jpeg|gif|webp)$/i.test(mime)) {
    try { dataUrl = await rasterizeCaptchaDataUrl(dataUrl); }
    catch (e) { return captchaStageError('image-unsupported', 'captcha image unsupported: ' + ((e && e.message) || e)); }
  }
  const parts = dataUrl.match(/^data:([^;]+);base64,([\s\S]+)$/);
  if (!parts || parts[2].length < 40) return captchaStageError('image-not-found', 'captcha image empty');
  return { ok: true, dataUrl, mime: parts[1].toLowerCase(), base64: parts[2] };
}
function parseAiAnswerText(payload) {
  if (payload === null || payload === undefined) return '';
  if (typeof payload === 'string') {
    const t = payload.trim();
    if (/^[{[]/.test(t)) {
      try { return parseAiAnswerText(JSON.parse(t)); } catch (_) {}
    }
    return t;
  }
  if (typeof payload === 'number') return String(payload);
  if (Array.isArray(payload)) {
    return payload.map((x) => parseAiAnswerText(x)).filter(Boolean).join(' ').trim();
  }
  if (typeof payload !== 'object') return '';
  for (const k of ['answer', 'captcha', 'captcha_value', 'text', 'response', 'output', 'result', 'content']) {
    if (payload[k] !== undefined && payload[k] !== null && payload[k] !== '') {
      const v = parseAiAnswerText(payload[k]);
      if (v) return v;
    }
  }
  if (Array.isArray(payload.choices)) {
    const v = payload.choices.map((c) => parseAiAnswerText(
      (c && (c.message || c.delta || c.text)) || '')).filter(Boolean).join(' ').trim();
    if (v) return v;
  }
  if (Array.isArray(payload.candidates)) {
    const v = payload.candidates.map((c) => parseAiAnswerText(
      c && c.content && c.content.parts)).filter(Boolean).join(' ').trim();
    if (v) return v;
  }
  if (payload.delta !== undefined) {
    const v = parseAiAnswerText(payload.delta);
    if (v) return v;
  }
  if (payload.data !== undefined) return parseAiAnswerText(payload.data);
  return '';
}
function cleanCaptchaAnswer(raw) {
  let text = parseAiAnswerText(raw);
  text = text.replace(/```[a-z]*|```/gi, ' ').trim();
  const labelled = text.match(/(?:answer|captcha|result)\s*[:=]\s*([0-9A-Za-z+\-*/= ]{1,24})/i);
  if (labelled) text = labelled[1];
  text = text.replace(/[^0-9A-Za-z+\-*/= ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  const solved = (typeof solveBrnMathCaptcha === 'function')
    ? solveBrnMathCaptcha(text) : text;
  const out = String(solved || '').replace(/[^0-9A-Za-z]/g, '').trim();
  if (!out || out.length > 24) return '';
  return out;
}
async function ocrCaptchaImage(imageInput) {
  const prompt = 'Read this captcha image. If it is a maths question, give only the numeric answer. If it is text/letters, give only the exact characters. Reply with the answer only, no explanation.';
  const norm = await normalizeCaptchaImageInput(imageInput);
  if (!norm.ok) return norm;
  const provider = localStorage.getItem(STORAGE_PROVIDER) || 'google';
  const model = (typeof getActiveModel === 'function') ? getActiveModel() : '';
  if (!model) return captchaStageError('config-missing', 'AI model not set in Settings');
  try {
    if (provider === 'custom' || provider === 'custom_fast') {
      const baseUrl = (localStorage.getItem(STORAGE_CUSTOM_URL) || '').replace(/\/+$/, '');
      if (!baseUrl) return captchaStageError('config-missing', 'custom gateway address not set in Settings');
      const bearer = localStorage.getItem(STORAGE_CUSTOM_BEARER) || '';
      const thinkingMode = localStorage.getItem(STORAGE_CUSTOM_THINKING) || 'off';
      let text = null;
      let route = '';
      if (typeof socketGenerateText === 'function') {
        try {
          text = await socketGenerateText({ baseUrl, customBearer: bearer,
            fast: provider === 'custom_fast', model, prompt,
            thinkingMode, jsonMode: false, images: [norm.dataUrl] });
          route = 'socket';
        } catch (socketErr) {
          if (!socketErr || !socketErr.socketFallback) {
            return captchaStageError('route-failed',
              'captcha OCR socket route failed: ' + ((socketErr && socketErr.message) || socketErr));
          }
        }
      }
      if (text === null) {
        const send = async (stream) => {
          let res;
          if (provider === 'custom_fast') {
            const fd = new FormData();
            fd.append('model', model);
            fd.append('thinking_mode', thinkingMode);
            fd.append('json_mode', 'false');
            fd.append('temporary', 'true');
            fd.append('stream', stream ? 'true' : 'false');
            fd.append('prompt', prompt);
            const bin = atob(norm.base64);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            fd.append('files', new Blob([bytes], { type: norm.mime }), 'captcha.' + norm.mime.split('/')[1]);
            const headers = {};
            if (bearer) headers.Authorization = 'Bearer ' + bearer;
            Object.assign(headers, (typeof deviceAuthHeaders === 'function' ? deviceAuthHeaders() : {}));
            res = await fetch(baseUrl + '/api/generate/fast', { method: 'POST', headers, body: fd });
          } else {
            const headers = { 'Content-Type': 'application/json' };
            if (bearer) headers.Authorization = 'Bearer ' + bearer;
            Object.assign(headers, (typeof deviceAuthHeaders === 'function' ? deviceAuthHeaders() : {}));
            res = await fetch(baseUrl + '/api/generate', { method: 'POST', headers,
              body: JSON.stringify({ model, thinking: thinkingMode !== 'off',
                thinking_mode: thinkingMode, json_mode: false, temporary: true,
                stream, prompt, images: [norm.dataUrl] }) });
          }
          if (!res.ok) {
            const p = await res.json().catch(() => ({}));
            const msg = parseAiAnswerText(p && (p.error || p.detail || p.message)) || ('HTTP ' + res.status);
            const err = new Error(msg); err.status = res.status; throw err;
          }
          return res;
        };
        route = provider === 'custom_fast' ? 'custom_fast multipart' : 'custom JSON';
        const streamed = (typeof readStreamedText === 'function')
          ? await readStreamedText(await send(true)) : null;
        if (streamed !== null && streamed !== undefined) text = streamed;
        else {
          const plain = await send(false);
          const ct = String((plain.headers && plain.headers.get && plain.headers.get('content-type')) || '');
          text = /json/i.test(ct) ? parseAiAnswerText(await plain.json().catch(() => ({})))
            : await plain.text().catch(() => '');
        }
      }
      const answer = cleanCaptchaAnswer(text);
      if (!String(text || '').trim()) return captchaStageError('ai-empty', 'AI returned empty captcha answer (' + route + ')');
      if (!answer) return captchaStageError('answer-unparseable', 'AI captcha answer could not be parsed');
      return { ok: true, answer, stage: 'ocr-ok', route, provider };
    }
    const apiKey = (typeof getNextApiKey === 'function') ? getNextApiKey() : '';
    if (!apiKey) return captchaStageError('config-missing', 'Google API key not set in Settings');
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/'
      + encodeURIComponent(model) + ':generateContent', { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [
        { text: prompt }, { inlineData: { mimeType: norm.mime, data: norm.base64 } }] }],
        generationConfig: { temperature: 0 } }) });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      return captchaStageError('route-failed', 'captcha OCR Google route failed: HTTP ' + res.status
        + (payload && payload.error && payload.error.message ? ' — ' + payload.error.message : ''));
    }
    const text = parseAiAnswerText(payload);
    if (!text) return captchaStageError('ai-empty', 'AI returned empty captcha answer (Google)');
    const answer = cleanCaptchaAnswer(text);
    if (!answer) return captchaStageError('answer-unparseable', 'AI captcha answer could not be parsed');
    return { ok: true, answer, stage: 'ocr-ok', route: 'google', provider };
  } catch (e) {
    return captchaStageError('route-failed', 'captcha OCR route failed: ' + ((e && e.message) || e));
  }
}
let requestCaptchaBoxSeq = 0;
let requestProgressRunSeq = 0;
let requestProgressActiveRun = 0;
let requestProgressCancelledRun = 0;
let requestProgressMinimized = false;
let requestProgressFinished = false;
let requestProgressStartedAt = 0;
let requestProgressTimer = 0;
let requestProgressCaptchaStartedAt = 0;
// (v4.9.274) Manual captcha is created synchronously on the
// Request click, before injector/API work, inside the centered
// progress popup (fixed above its scrolling steps) so scrolled
// panel content can never hide it. The same box is reused when
// the injector arms / the image lands: typed or queued manual
// answers are never lost, OCR never overwrites typing. Refresh /
// Ask Again cancels stale OCR + answer and fetches a fresh direct
// captcha; manual input remains available throughout.
function requestCaptchaDockBottom() {
  const dock = document.querySelector('.bottom-dock');
  return ((dock && dock.offsetHeight) || 96) + 8;
}
function removeRequestCaptchaBox() {
  document.querySelectorAll('[data-request-captcha-box="1"]').forEach((el) => {
    if (el._fcCaptchaWatch) clearTimeout(el._fcCaptchaWatch);
    el.remove();
  });
}
function armRequestCaptchaWatchdog(box, attempt) {
  if (box._fcCaptchaWatch) clearTimeout(box._fcCaptchaWatch);
  box._fcCaptchaWatch = setTimeout(() => {
    if (!box.isConnected || (box._fcCaptchaSubmitted && box._fcCaptchaSubmitted())) return;
    const img = box.querySelector('[data-captcha-img="1"]');
    if (img && img.getAttribute('src')) return;
    const hint = box.querySelector('[data-captcha-hint="1"]');
    if (hint) hint.textContent = 'Captcha image still not loaded (captcha-wait-timeout) — manual answer stays open; it will send when the captcha is ready.';
    setStatus('Captcha wait timeout — manual answer is open in the progress popup.', 'err');
    if (typeof mergeRequestResultCaptcha === 'function') {
      mergeRequestResultCaptcha({ method: 'manual', stage: 'captcha-wait-timeout',
        error: 'captcha image not loaded within 25s', attempt });
    }
  }, 25000);
}
function ensureRequestCaptchaBox(detail) {
  detail = detail || {};
  let box = document.querySelector('[data-request-captcha-box="1"]');
  const attemptIn = detail.captchaAttempt === undefined
    ? null : Number(detail.captchaAttempt || 0);
  if (box && attemptIn !== null && attemptIn > Number(box.dataset.attempt || -1)
      && Number(box.dataset.attempt || -1) >= 0) {
    // Fresh retry attempt: clear the rejected answer/image.
    const input0 = box.querySelector('[data-captcha-input="1"]');
    if (input0) input0.value = '';
    const img0 = box.querySelector('[data-captcha-img="1"]');
    if (img0) { img0.removeAttribute('src'); img0.style.display = 'none'; }
    const ph0 = box.querySelector('[data-captcha-placeholder="1"]');
    if (ph0) ph0.style.display = '';
    box._fcQueuedAnswer = ''; box._fcCaptchaResetSubmitted();
  }
  if (!box) {
    box = document.createElement('div');
    box.dataset.requestCaptchaBox = '1';
    box.dataset.attempt = '-1';
    box.dataset.seq = String(++requestCaptchaBoxSeq);
    box.style.cssText = 'position:absolute;left:10px;right:10px;z-index:80;'
      + 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;'
      + 'margin:0;padding:8px;border:1px solid var(--border);border-radius:8px;'
      + 'background:var(--surface-muted);box-shadow:0 10px 28px rgba(0,0,0,.28);';
    const hint = document.createElement('div');
    hint.dataset.captchaHint = '1';
    hint.textContent = 'Fetching captcha… 0s — or type the answer and tap Verify.';
    hint.style.cssText = 'font-size:11px;color:var(--muted);width:100%;';
    box.appendChild(hint);
    const ph = document.createElement('div');
    ph.dataset.captchaPlaceholder = '1';
    ph.textContent = 'Captcha loading…';
    ph.style.cssText = 'width:110px;height:36px;display:flex;align-items:center;'
      + 'justify-content:center;border:1px dashed var(--border);border-radius:4px;'
      + 'font-size:11px;color:var(--muted);background:#fff;';
    box.appendChild(ph);
    const img = document.createElement('img');
    img.alt = 'Captcha'; img.dataset.captchaImg = '1';
    img.style.cssText = 'height:36px;border-radius:4px;background:#fff;display:none;';
    box.appendChild(img);
    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button'; refreshBtn.className = 'btn btn-xs';
    refreshBtn.dataset.captchaRefresh = '1';
    refreshBtn.textContent = 'Refresh / Ask Again';
    refreshBtn.title = 'Cancel the stale captcha/OCR and fetch a fresh direct captcha';
    box.appendChild(refreshBtn);
    const input = document.createElement('input');
    input.placeholder = 'Captcha answer'; input.dataset.captchaInput = '1';
    input.autocomplete = 'off';
    input.style.cssText = 'flex:1;min-width:90px;padding:6px;border-radius:6px;';
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'btn btn-xs'; btn.textContent = 'Verify';
    let submitted = false;
    box._fcCaptchaArmed = false;
    box._fcQueuedAnswer = '';
    box._fcCaptchaResetSubmitted = () => { submitted = false; delete box.dataset.submitted; };
    box._fcCaptchaSubmit = (answer, source) => {
      const a = String(answer || '').trim();
      if (!a || submitted) return false;
      const attempt = Number(box.dataset.attempt || -1);
      if (!box._fcCaptchaArmed || attempt < 0) {
        // Typed before injector/API ready: queue, send on arm.
        box._fcQueuedAnswer = a;
        hint.textContent = 'Manual captcha answer saved — waiting for the captcha to be ready…';
        setStatus('Captcha manual answer saved — waiting for captcha…', 'idle');
        return true;
      }
      submitted = true; box.dataset.submitted = '1';
      postToParent({ action: 'FC_CAPTCHA_ANSWER',
        detail: { answer: a, attempt, source: source || 'manual' } });
      hint.textContent = source === 'ocr'
        ? 'Captcha OCR filled — verifying…' : 'Captcha manual answer sent — verifying…';
      setStatus('Captcha sent (' + (source === 'ocr' ? 'OCR' : 'manual') + ') — verifying…', 'idle');
      if (typeof mergeRequestResultCaptcha === 'function') {
        mergeRequestResultCaptcha({ method: source === 'ocr' ? 'ocr' : 'manual',
          stage: source === 'ocr' ? 'ocr-filled' : 'manual-filled', attempt });
      }
      return true;
    };
    box._fcCaptchaSubmitted = () => submitted;
    btn.addEventListener('click', () => box._fcCaptchaSubmit(input.value, 'manual'));
    refreshBtn.addEventListener('click', () => requestCaptchaRefresh(box));
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') box._fcCaptchaSubmit(input.value, 'manual'); });
    box.append(input, btn);
  }
  const captchaSlot = document.getElementById('requestProgressCaptchaSlot');
  if (captchaSlot && box.parentNode !== captchaSlot) captchaSlot.appendChild(box);
  else if (!captchaSlot && !box.parentNode) document.body.appendChild(box);
  box.style.bottom = '';
  const hint = box.querySelector('[data-captcha-hint="1"]');
  const refreshBtn0 = box.querySelector('[data-captcha-refresh="1"]');
  if (refreshBtn0 && detail.captchaRefreshing !== undefined) {
    refreshBtn0.disabled = !!detail.captchaRefreshing;
    refreshBtn0.textContent = detail.captchaRefreshing
      ? 'Refreshing…' : 'Refresh / Ask Again';
  }
  if (detail.captchaElapsedMs !== undefined && hint && !detail.captchaImage) {
    hint.textContent = 'Fetching captcha… '
      + Math.max(0, Math.round(Number(detail.captchaElapsedMs || 0) / 1000))
      + 's (' + (detail.captchaStage || 'fetching-captcha')
      + ') — manual answer stays open.';
  } else if (detail.captchaStatus && hint) hint.textContent = detail.captchaStatus;
  else if (detail.captchaStage === 'image-not-found' && hint) {
    hint.textContent = 'Captcha image not found yet — manual answer is open; image will appear when loaded.';
  } else if (detail.captchaImage && hint
      && !(box._fcCaptchaSubmitted && box._fcCaptchaSubmitted())) {
    hint.textContent = 'Captcha: reading automatically — or type the answer and tap Verify.';
  }
  if (attemptIn !== null) box.dataset.attempt = String(attemptIn);
  if (detail.captchaArmed !== undefined) box._fcCaptchaArmed = !!detail.captchaArmed;
  else if (attemptIn !== null && detail.captchaOcrRequest) box._fcCaptchaArmed = true;
  const img = box.querySelector('[data-captcha-img="1"]');
  const ph = box.querySelector('[data-captcha-placeholder="1"]');
  if (detail.captchaImage && img) {
    img.src = detail.captchaImage; img.style.display = '';
    if (ph) ph.style.display = 'none';
    if (box._fcCaptchaWatch) clearTimeout(box._fcCaptchaWatch);
  }
  // Captcha slot is fixed inside the popup; no panel scroll needed.
  if (box._fcCaptchaArmed && box._fcQueuedAnswer
      && !(box._fcCaptchaSubmitted && box._fcCaptchaSubmitted())) {
    const queued = box._fcQueuedAnswer; box._fcQueuedAnswer = '';
    box._fcCaptchaSubmit(queued, 'manual');
  }
  return box;
}
function requestCaptchaRefresh(box) {
  box = box || document.querySelector('[data-request-captcha-box="1"]');
  if (!box) return false;
  const refreshBtn = box.querySelector('[data-captcha-refresh="1"]');
  if (refreshBtn && refreshBtn.disabled) return false;
  // Cancel stale OCR/answer first: seq bump makes any in-flight OCR
  // result stale; input + queued/submitted answer are cleared.
  box.dataset.seq = String(++requestCaptchaBoxSeq);
  const seq = Number(box.dataset.seq || 0);
  const input = box.querySelector('[data-captcha-input="1"]');
  if (input) input.value = '';
  box._fcQueuedAnswer = '';
  if (box._fcCaptchaResetSubmitted) box._fcCaptchaResetSubmitted();
  if (refreshBtn) { refreshBtn.disabled = true; refreshBtn.textContent = 'Refreshing…'; }
  const hint = box.querySelector('[data-captcha-hint="1"]');
  if (hint) hint.textContent = 'Fetching fresh captcha (captcha-refreshing)… manual answer stays open.';
  requestProgressCaptchaStartedAt = Date.now();
  if (typeof mergeRequestResultCaptcha === 'function') {
    mergeRequestResultCaptcha({ method: 'pending', stage: 'captcha-refreshing',
      error: '', attempt: Number(box.dataset.attempt || 0) });
  }
  const posted = postToParent({ action: 'FC_CAPTCHA_REFRESH',
    detail: { attempt: Number(box.dataset.attempt || 0) } }) === true;
  if (!posted) {
    if (refreshBtn) { refreshBtn.disabled = false; refreshBtn.textContent = 'Refresh / Ask Again'; }
    if (hint) hint.textContent = 'Captcha refresh failed (captcha-refresh-failed) — manual answer stays open.';
    if (typeof mergeRequestResultCaptcha === 'function') {
      mergeRequestResultCaptcha({ method: 'manual', stage: 'captcha-refresh-failed',
        error: 'captcha refresh could not reach the form', attempt: Number(box.dataset.attempt || 0) });
    }
    return false;
  }
  setTimeout(() => {
    if (!box.isConnected || Number(box.dataset.seq || 0) !== seq) return;
    const btnNow = box.querySelector('[data-captcha-refresh="1"]');
    if (!btnNow || !btnNow.disabled) return;
    btnNow.disabled = false; btnNow.textContent = 'Refresh / Ask Again';
    const hintNow = box.querySelector('[data-captcha-hint="1"]');
    if (hintNow) hintNow.textContent = 'Captcha refresh timed out (captcha-refresh-timeout) — manual answer stays open; tap Refresh again.';
    if (typeof mergeRequestResultCaptcha === 'function') {
      mergeRequestResultCaptcha({ method: 'manual', stage: 'captcha-refresh-timeout',
        error: 'fresh captcha not received within 20s', attempt: Number(box.dataset.attempt || 0) });
    }
  }, 20000);
  return true;
}
function showRequestCaptchaImmediately() {
  if (!requestModeEnabled || !state.lastExtracted) return null;
  try {
    const v = (typeof verificationIdentityForHead === 'function')
      ? verificationIdentityForHead(state.lastExtracted) : null;
    if (v && v.verification_type === 2) { removeRequestCaptchaBox(); return null; }
  } catch (_) {}
  if (typeof ensureRequestProgressPopup === 'function') ensureRequestProgressPopup();
  const box = ensureRequestCaptchaBox({ captchaStage: 'fetching-captcha' });
  box.dataset.seq = String(++requestCaptchaBoxSeq);
  requestProgressCaptchaStartedAt = Date.now();
  armRequestCaptchaWatchdog(box, 0);
  setStatus('Request: fetching captcha — manual answer is open in the progress popup.', 'idle');
  return box;
}
async function runRequestCaptchaOcr(detail) {
  const attempt = Number(detail.captchaAttempt || 0);
  const box = ensureRequestCaptchaBox(detail);
  const seq = Number(box.dataset.seq || 0);
  if (!detail.captchaImage) {
    armRequestCaptchaWatchdog(box, attempt);
    if (typeof mergeRequestResultCaptcha === 'function'
        && !(box._fcCaptchaSubmitted && box._fcCaptchaSubmitted())) {
      mergeRequestResultCaptcha({ method: 'pending',
        stage: detail.captchaStage || 'waiting-image',
        error: detail.captchaError || '', attempt });
    }
    return; // image update event re-runs OCR on this same box
  }
  await runRequestCaptchaOcrOnBox(box, detail.captchaImage, attempt, seq);
}
async function runRequestCaptchaOcrOnBox(box, image, attempt, seq) {
  const hint = box.querySelector('[data-captcha-hint="1"]');
  const input = box.querySelector('[data-captcha-input="1"]');
  const img = box.querySelector('[data-captcha-img="1"]');
  const ph = box.querySelector('[data-captcha-placeholder="1"]');
  if (img && image) { img.src = image; img.style.display = ''; if (ph) ph.style.display = 'none'; }
  if (box._fcCaptchaWatch) clearTimeout(box._fcCaptchaWatch);
  if (hint && !(box._fcCaptchaSubmitted && box._fcCaptchaSubmitted())) {
    hint.textContent = 'Captcha: reading automatically — or type the answer and tap Verify.';
  }
  const result = await ocrCaptchaImage(image);
  // Stale box / newer attempt / manual submit: OCR never overwrites.
  if (!box.isConnected || Number(box.dataset.seq || 0) !== seq
      || Number(box.dataset.attempt || 0) !== attempt
      || (box._fcCaptchaSubmitted && box._fcCaptchaSubmitted())
      || String(input.value || '').trim()) {
    if (result.ok && String(input.value || '').trim()
        && !(box._fcCaptchaSubmitted && box._fcCaptchaSubmitted())) {
      if (hint) hint.textContent = 'AI read: ' + result.answer + ' — your typed answer stays.';
      if (typeof mergeRequestResultCaptcha === 'function') {
        mergeRequestResultCaptcha({ method: 'manual', stage: 'typed-wins', attempt });
      }
    }
    return;
  }
  if (!result.ok) {
    if (hint) hint.textContent = 'Captcha OCR stopped (' + result.stage + '): '
      + result.error + ' — type the answer and tap Verify.';
    setStatus('Captcha OCR ' + result.stage + ': ' + result.error + ' — manual answer is open.', 'err');
    if (typeof openRequestProgressPopup === 'function') openRequestProgressPopup();
    if (typeof mergeRequestResultCaptcha === 'function') {
      mergeRequestResultCaptcha({ method: 'manual', stage: result.stage,
        error: result.error, attempt });
    }
    return;
  }
  input.value = result.answer;
  box._fcCaptchaSubmit(result.answer, 'ocr');
}
function updateRequestCaptchaBox(detail) {
  const stage = String(detail.captchaStage || '');
  if (typeof ensureRequestProgressPopup === 'function'
      && !['accepted', 'brn-no-captcha', 'user-stopped', 'captcha-timeout'].includes(stage)) {
    ensureRequestProgressPopup(detail);
  }
  if (['image-not-found', 'captcha-fetch-failed', 'captcha-refresh-failed',
       'answer-rejected'].includes(stage)
      && typeof openRequestProgressPopup === 'function') {
    openRequestProgressPopup();
  }
  if (['accepted', 'brn-no-captcha', 'user-stopped', 'captcha-timeout'].includes(stage)) {
    removeRequestCaptchaBox(); return;
  }
  const box = ensureRequestCaptchaBox(detail);
  const attempt = Number(detail.captchaAttempt || 0);
  if (['input-not-found', 'fill-failed', 'verify-button-unavailable',
       'answer-rejected', 'captcha-fetch-failed'].includes(stage)
      && box._fcCaptchaResetSubmitted) {
    // Injector could not use the answer: manual box stays usable.
    box._fcCaptchaResetSubmitted();
  }
  if (detail.captchaImage && !(box._fcCaptchaSubmitted && box._fcCaptchaSubmitted())) {
    void runRequestCaptchaOcrOnBox(box, detail.captchaImage, attempt, Number(box.dataset.seq || 0));
  } else if (!detail.captchaImage) {
    armRequestCaptchaWatchdog(box, attempt);
  }
}

// (v4.9.272) Persistent Request Result card. Injector sends a
// sanitized result object (no token, no full NID/BRN, no account or
// personal payload); panel persists the last one across reload.
const REQUEST_RESULT_KEY = 'fc_pro_request_result_v1';
let requestResultState = null;
try {
  const saved = JSON.parse(localStorage.getItem(REQUEST_RESULT_KEY) || 'null');
  if (saved && typeof saved === 'object') requestResultState = saved;
} catch (_) {}
function requestResultEscape(v) {
  return String(v === undefined || v === null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function sanitizeRequestResultClient(r) {
  if (!r || typeof r !== 'object') return null;
  const clean = JSON.parse(JSON.stringify(r));
  const scrub = (o) => {
    if (!o || typeof o !== 'object') return;
    for (const k of Object.keys(o)) {
      if (/token|nid|brn|verification_number|mobile|account_number|password|secret|authorization/i.test(k)
          && k !== 'maskedId') { delete o[k]; continue; }
      if (typeof o[k] === 'string') {
        o[k] = o[k].replace(/\b\d{13,17}\b/g, (d) => '•••' + d.slice(-4)).slice(0, 600);
      } else scrub(o[k]);
    }
  };
  scrub(clean);
  return clean;
}
function saveRequestResult(r) {
  let clean = sanitizeRequestResultClient(r);
  if (!clean) return;
  const prev = requestResultState;
  if (requestProgressActiveRun && prev
      && prev._progressRun === requestProgressActiveRun
      && (clean._progressRun === undefined
        || clean._progressRun === requestProgressActiveRun)) {
    clean = { ...prev, ...clean, _progressRun: requestProgressActiveRun,
      steps: mergeRequestProgressSteps(prev.steps, clean.steps) };
    if (requestProgressCancelledRun === requestProgressActiveRun
        && clean.status === 'running') {
      clean.status = 'stopped'; clean.stopStage = 'user-stop';
      clean.error = prev.error || 'Stopped by user — not submitted.';
      clean.steps = requestProgressStoppedSteps(clean.steps);
    }
  }
  if (/verified|already beneficiary/i.test(String(clean.verification || ''))
      && clean.captcha && ['pending', 'waiting', 'fetching-captcha',
        'capturing-image', 'ocr-reading'].includes(clean.captcha.stage)) {
    clean.captcha = { ...clean.captcha,
      method: ['ocr', 'manual'].includes(clean.captcha.method)
        ? clean.captcha.method : 'verified',
      stage: 'accepted', error: '' };
  }
  clean.steps = normalizeRequestProgressSteps(clean);
  requestResultState = clean;
  try { localStorage.setItem(REQUEST_RESULT_KEY, JSON.stringify(clean)); } catch (_) {}
  renderRequestResultCard();
  if (typeof renderRequestProgressPopup === 'function') renderRequestProgressPopup();
}
function mergeRequestResultCaptcha(captcha) {
  const base = requestResultState || { mode: 'normal', status: 'running', steps: [] };
  saveRequestResult({ ...base, captcha: { ...(base.captcha || {}), ...captcha },
    updatedAt: new Date().toISOString() });
}
function requestResultCopyText(r) {
  if (!r) return '';
  const lines = ['Family Card Request Result'];
  lines.push('Mode: ' + (r.mode || 'normal') + (r.test ? ' (Request Test / draft)' : ''));
  lines.push('Family ID: ' + (r.familyId || 'unavailable')
    + (!r.familyId && r.familyIdSource ? ' (' + r.familyIdSource + ')' : ''));
  lines.push('Head Name: ' + (r.headName || 'unavailable'));
  lines.push('Head ID: ' + (r.maskedId || '•••'));
  lines.push('Captcha: ' + ((r.captcha && r.captcha.method) || 'pending')
    + ((r.captcha && r.captcha.stage) ? ' (' + r.captcha.stage + ')' : '')
    + ((r.captcha && r.captcha.error) ? ' — ' + r.captcha.error : ''));
  lines.push('Verification: ' + (r.verification || 'pending'));
  if (r.photos) lines.push('Photos: ' + (r.photos.done || 0) + '/' + (r.photos.total || 3));
  for (const s of (r.steps || [])) {
    lines.push('- ' + s.label + ': ' + s.status + (s.detail ? ' — ' + s.detail : ''));
  }
  lines.push('Read-back: ' + ((r.readback && r.readback.status) || 'pending')
    + ((r.readback && r.readback.detail) ? ' — ' + r.readback.detail : ''));
  lines.push('Status: ' + (r.status || 'running'));
  if (r.score !== undefined && r.score !== null && r.score !== '') lines.push('Score: ' + r.score);
  if (r.draftIdMasked) lines.push('Draft ID: ' + r.draftIdMasked);
  if (r.applicationIdMasked) lines.push('Application ID: ' + r.applicationIdMasked);
  if (r.error) lines.push('Stopped: ' + (r.stopStage || 'error') + ' — ' + r.error);
  if (r.finalizeResponse) {
    lines.push('Submitted response: ' + JSON.stringify(r.finalizeResponse));
  } else if (r.test) {
    lines.push('Submitted response: none — draft only, not submitted.');
  }
  if (r.updatedAt) lines.push('Time: ' + r.updatedAt);
  return lines.join('\n');
}
function renderRequestResultCard() {
  const card = $('requestResultCard');
  if (!card) return;
  const r = requestResultState;
  if (!r || !requestModeEnabled) { card.style.display = 'none'; return; }
  card.style.display = '';
  const badge = $('requestResultBadge');
  if (badge) badge.textContent = r.status || 'running';
  const stepIcon = (s) => s === 'done' ? '✓' : s === 'failed' ? '✕'
    : s === 'skipped' ? '–' : s === 'running' ? '…' : '○';
  const rows = [];
  rows.push('<div><b>Mode:</b> ' + requestResultEscape(r.mode || 'normal')
    + (r.test ? ' · Request Test (draft)' : ' · Request Submit') + '</div>');
  rows.push('<div><b>Family ID:</b> ' + requestResultEscape(r.familyId || 'unavailable') + '</div>');
  rows.push('<div><b>Head Name:</b> ' + requestResultEscape(r.headName || 'unavailable')
    + ' <span style="color:var(--muted)">(' + requestResultEscape(r.maskedId || '•••') + ')</span></div>');
  rows.push('<div><b>Captcha:</b> ' + requestResultEscape((r.captcha && r.captcha.method) || 'pending')
    + ((r.captcha && r.captcha.stage) ? ' · ' + requestResultEscape(r.captcha.stage) : '')
    + ((r.captcha && r.captcha.error) ? ' — ' + requestResultEscape(r.captcha.error) : '') + '</div>');
  rows.push('<div><b>Verification:</b> ' + requestResultEscape(r.verification || 'pending') + '</div>');
  rows.push('<div><b>Photos:</b> ' + requestResultEscape((r.photos && r.photos.done) || 0)
    + '/' + requestResultEscape((r.photos && r.photos.total) || 3) + '</div>');
  if (Array.isArray(r.steps) && r.steps.length) {
    rows.push('<div style="margin-top:4px">' + r.steps.map((s) =>
      '<div>' + stepIcon(s.status) + ' ' + requestResultEscape(s.label)
      + (s.detail ? ' <span style="color:var(--muted)">— ' + requestResultEscape(s.detail) + '</span>' : '')
      + '</div>').join('') + '</div>');
  }
  rows.push('<div><b>Read-back:</b> ' + requestResultEscape((r.readback && r.readback.status) || 'pending')
    + ((r.readback && r.readback.detail) ? ' — ' + requestResultEscape(r.readback.detail) : '') + '</div>');
  rows.push('<div><b>Status:</b> ' + requestResultEscape(r.status || 'running')
    + (r.score !== undefined && r.score !== null && r.score !== ''
      ? ' · <b>Score:</b> ' + requestResultEscape(r.score) : '') + '</div>');
  if (r.draftIdMasked) rows.push('<div><b>Draft ID:</b> ' + requestResultEscape(r.draftIdMasked) + '</div>');
  if (r.applicationIdMasked) rows.push('<div><b>Application ID:</b> ' + requestResultEscape(r.applicationIdMasked) + '</div>');
  if (r.error) rows.push('<div style="color:var(--danger,#dc2626)"><b>Stopped at '
    + requestResultEscape(r.stopStage || 'error') + ':</b> ' + requestResultEscape(r.error) + '</div>');
  if (r.finalizeResponse) {
    rows.push('<details style="margin-top:4px"><summary style="cursor:pointer"><b>Submitted response</b></summary>'
      + '<pre style="white-space:pre-wrap;word-break:break-word;font-size:11px">'
      + requestResultEscape(JSON.stringify(r.finalizeResponse, null, 2)) + '</pre></details>');
  } else if (r.test) {
    rows.push('<div><b>Submitted response:</b> none — draft only, not submitted.</div>');
  }
  if (r.updatedAt) rows.push('<div style="color:var(--muted)">' + requestResultEscape(r.updatedAt) + '</div>');
  const body = $('requestResultBody');
  if (body) body.innerHTML = rows.join('');
  const openBtn = $('requestResultOpenBtn');
  if (openBtn) {
    const canOpen = !!(r.openKind && (r.draftId || r.applicationId || r.familyId));
    openBtn.style.display = canOpen ? '' : 'none';
    openBtn.textContent = r.openKind === 'applied' ? 'Open Applied' : 'Open Draft';
  }
}
function wireRequestResultCard() {
  const copyBtn = $('requestResultCopyBtn');
  if (copyBtn && !copyBtn._fcWired) {
    copyBtn._fcWired = true;
    copyBtn.addEventListener('click', async () => {
      const text = requestResultCopyText(requestResultState);
      try { await navigator.clipboard.writeText(text); }
      catch (_) { postToParent({ action: 'FC_COPY_TEXT', text }); }
      setStatus('Request result copied.', 'ok');
    });
  }
  const openBtn = $('requestResultOpenBtn');
  if (openBtn && !openBtn._fcWired) {
    openBtn._fcWired = true;
    openBtn.addEventListener('click', () => {
      const r = requestResultState || {};
      postToParent({ action: 'FC_OPEN_REQUEST_RESULT',
        detail: { kind: r.openKind || 'draft', draftId: r.draftId || '',
          applicationId: r.applicationId || '', familyId: r.familyId || '' } });
    });
  }
  renderRequestResultCard();
  wireRequestProgressPopup();
}
// (v4.9.274) Request progress popup: one-by-one steps in real
// sequence, captcha fixed inside, Stop while running, explicit
// minimize with reopen pill, same popup becomes the final Result.
const REQUEST_PROGRESS_CORE = [
  ['preparing', 'Preparing'],
  ['captcha-image', 'Captcha image'],
  ['captcha-ocr', 'Captcha OCR / manual'],
  ['verification', 'Verification'],
  ['benefit-decision', 'Benefit / halnagad decision'],
];
function requestProgressLabel(key, label) {
  const labels = {
    preparing: 'Preparing', 'captcha-image': 'Captcha image',
    'captcha-ocr': 'Captcha OCR / manual', verification: 'Verification',
    'benefit-decision': 'Benefit / halnagad decision',
    'halnagad-eligibility': 'Halnagad eligibility',
    prepare: 'Prepare form data', personal: 'Personal module',
    'photo-image': 'Applicant photo', 'photo-signature': 'Signature photo',
    'photo-house_image': 'House photo', 'photos-upload': 'Photos upload',
    photos: 'Photos / media module', media: 'Photos / media module',
    address: 'Address module', program: 'Programme module',
    bank: 'Bank / MFS module', nominee: 'Nominee',
    pmt: 'PMT module', family: 'Family members module',
    cash_usage: 'Cash usage module', external: 'External module',
    readback: 'Read-back', consent: 'Consent / final',
    finalize: 'Final Submit', image: 'Image tab',
    personal_info: 'Personal Info tab', family_card_info: 'Family Card Info tab',
    bank_mfs_info: 'Bank / MFS tab', eligibility: 'Eligibility tab',
    family_members: 'Family Members tab',
  };
  if (labels[key]) return labels[key];
  if (label && label !== key) return label;
  return String(key || 'Step').replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
function requestProgressIsFinal(r) {
  if (!r) return false;
  if (r.status === 'submitted' || r.status === 'draft-ready') return true;
  return r.status === 'stopped';
}
function mergeRequestProgressSteps(prevSteps, nextSteps) {
  const order = [];
  const byKey = new Map();
  const add = (step, incoming) => {
    if (!step || !step.key) return;
    const key = step.key === 'media' ? 'photos' : step.key;
    if (!byKey.has(key)) { byKey.set(key, { ...step, key }); order.push(key); }
    else if (incoming) byKey.set(key, { ...byKey.get(key), ...step, key });
  };
  (prevSteps || []).forEach((step) => add(step, false));
  (nextSteps || []).forEach((step) => add(step, true));
  const coreKeys = REQUEST_PROGRESS_CORE.map(([key]) => key);
  const ordered = [...coreKeys.filter((key) => byKey.has(key)),
    ...order.filter((key) => !coreKeys.includes(key))];
  return ordered.map((key) => byKey.get(key));
}
function normalizeRequestProgressSteps(r) {
  const steps = mergeRequestProgressSteps([], r && r.steps);
  const byKey = new Map(steps.map((step) => [step.key, step]));
  for (const [key, label] of REQUEST_PROGRESS_CORE) {
    if (!byKey.has(key)) {
      const step = { key, label, status: 'pending', detail: '' };
      steps.splice(REQUEST_PROGRESS_CORE.findIndex(([k]) => k === key), 0, step);
      byKey.set(key, step);
    }
  }
  const set = (key, status, detail) => {
    const step = byKey.get(key); if (!step) return;
    if (status) step.status = status;
    if (detail !== undefined) step.detail = detail;
    step.label = requestProgressLabel(key, step.label);
  };
  const captcha = (r && r.captcha) || {};
  const stage = String(captcha.stage || '');
  const final = requestProgressIsFinal(r);
  if (stage === 'brn-no-captcha') {
    set('captcha-image', 'skipped', 'BRN — no captcha');
    set('captcha-ocr', 'skipped', 'BRN — no captcha');
  } else if (stage === 'accepted') {
    set('captcha-image', 'done', captcha.source || 'image received');
    set('captcha-ocr', 'done', (captcha.method || 'manual') + ' accepted');
  } else if (['ocr-reading', 'ocr-filled', 'manual-filled', 'typed-wins'].includes(stage)) {
    set('captcha-image', 'done', captcha.source || 'image received');
    if (byKey.get('captcha-ocr').status !== 'done') {
      set('captcha-ocr', 'running', stage);
    }
  } else if (['fetching-captcha', 'capturing-image', 'waiting', 'waiting-image',
      'captcha-fetch-retrying', 'captcha-refreshing'].includes(stage)) {
    if (byKey.get('captcha-image').status !== 'done') {
      set('captcha-image', 'running', stage);
    }
  } else if (stage && !['pending'].includes(stage)) {
    if (byKey.get('captcha-image').status === 'running') {
      set('captcha-image', 'failed', stage);
    }
    if (byKey.get('captcha-ocr').status !== 'done') {
      set('captcha-ocr', 'running', 'manual open · ' + stage);
    }
  }
  const verification = String((r && r.verification) || '');
  if (/verified|already beneficiary/i.test(verification)) {
    set('verification', 'done', verification);
    if (stage !== 'brn-no-captcha') {
      set('captcha-image', 'done', byKey.get('captcha-image').detail || 'image received');
      set('captcha-ocr', 'done', (captcha.method || 'manual') + ' accepted');
    }
  } else if (verification === 'verifying') set('verification', 'running', 'verifying');
  else if (verification === 'failed') set('verification', 'failed', stage || 'failed');
  if (final && r.status !== 'stopped') {
    for (const step of steps) {
      if (step.status === 'pending' || step.status === 'running') {
        step.status = step.key === 'consent' && r.status === 'draft-ready'
          ? 'skipped' : 'done';
        if (step.key === 'consent' && r.status === 'draft-ready') {
          step.detail = 'skipped — Request Test draft only';
        }
      }
    }
  }
  if (final && r.status === 'stopped') {
    let failedSeen = steps.some((step) => step.status === 'failed');
    for (const step of steps) {
      if (step.status === 'running') {
        step.status = failedSeen ? 'skipped' : 'failed';
        if (!failedSeen) { step.detail = r.stopStage || 'stopped'; failedSeen = true; }
      } else if (step.status === 'pending') step.status = 'skipped';
    }
  }
  for (const step of steps) step.label = requestProgressLabel(step.key, step.label);
  return steps;
}
function requestProgressStoppedSteps(steps) {
  let failedSeen = (steps || []).some((step) => step.status === 'failed');
  return (steps || []).map((step) => {
    if (step.status === 'running') {
      if (!failedSeen) { failedSeen = true; return { ...step, status: 'failed', detail: 'stopped by user' }; }
      return { ...step, status: 'skipped' };
    }
    if (step.status === 'pending') return { ...step, status: 'skipped' };
    return step;
  });
}
function requestProgressElapsedText() {
  const secs = requestProgressStartedAt
    ? Math.max(0, Math.round((Date.now() - requestProgressStartedAt) / 1000)) : 0;
  return secs + 's';
}
function startRequestProgressPopup() {
  if (!requestModeEnabled) return null;
  const record = state.lastExtracted || {};
  const head = record.head || {};
  let verification = null;
  try { verification = verificationIdentityForHead(record); } catch (_) {}
  const isBrn = verification && verification.verification_type === 2;
  let known = null; let stored = null;
  try { known = knownHalnagadBenefitForHead(record); } catch (_) {}
  try { stored = storedBenefitVerdictFor(head); } catch (_) {}
  const benefitDone = !!(known || (stored && stored.verdict === 'none'));
  const mode = known ? 'halnagad' : 'normal';
  requestProgressActiveRun = ++requestProgressRunSeq;
  requestProgressCancelledRun = 0;
  requestProgressMinimized = false;
  requestProgressFinished = false;
  requestProgressStartedAt = Date.now();
  requestProgressCaptchaStartedAt = Date.now();
  const steps = REQUEST_PROGRESS_CORE.map(([key, label]) => ({
    key, label,
    status: key === 'preparing' ? 'running'
      : (isBrn && (key === 'captcha-image' || key === 'captcha-ocr')) ? 'skipped'
      : (key === 'benefit-decision' && benefitDone) ? 'done' : 'pending',
    detail: key === 'preparing' ? 'checking panel data'
      : (isBrn && key.startsWith('captcha-')) ? 'BRN — no captcha'
      : (key === 'benefit-decision' && known)
        ? 'halnagad · ' + (known.program || known.verdict || 'benefit known')
      : (key === 'benefit-decision' && benefitDone) ? 'normal · no benefit' : '',
  }));
  if (known) {
    for (const tab of ['image','personal_info','address','family_card_info',
        'bank_mfs_info','nominee','eligibility','family_members','cash_usage']) {
      steps.push({ key: tab, label: requestProgressLabel(tab),
        status: 'pending', detail: 'direct save_tab + /show read-back' });
    }
    for (const f of ['image','signature','house_image']) {
      steps.push({ key: 'photo-' + f, label: requestProgressLabel('photo-' + f),
        status: 'pending', detail: 'halnagad image tab' });
    }
    steps.push({ key: 'readback', label: 'Read-back', status: 'pending',
      detail: 'halnagad /show after every tab' });
    steps.push({ key: 'consent', label: 'Consent / final', status: 'pending',
      detail: requestTestEnabled ? 'skipped in Request Test' : 'direct finalize=true' });
  }
  saveRequestResult({
    _progressRun: requestProgressActiveRun, mode, visual: !!tabVisualEnabled, test: !!requestTestEnabled,
    familyId: '', headName: String(head.name_en || head.name_bn || ''),
    maskedId: verification && verification.verification_number
      ? '•••' + String(verification.verification_number).replace(/\D+/g, '').slice(-4) : '•••',
    captcha: isBrn ? { method: 'none', stage: 'brn-no-captcha', attempt: 0 }
      : { method: 'pending', stage: 'fetching-captcha', attempt: 0 },
    verification: 'pending', photos: { done: 0, total: 3, slots: {} },
    steps, readback: { status: 'pending', detail: '' }, status: 'running',
    score: null, draftId: '', draftIdMasked: '', applicationId: '',
    applicationIdMasked: '', openKind: '', error: '', stopStage: '',
    finalizeResponse: null, startedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  openRequestProgressPopup();
  if (!isBrn) showRequestCaptchaImmediately();
  else removeRequestCaptchaBox();
  startRequestProgressTimer();
  return requestProgressActiveRun;
}
function ensureRequestProgressPopup(detail) {
  if (!requestModeEnabled) return null;
  if (requestProgressActiveRun && !requestProgressFinished) {
    renderRequestProgressPopup(); return requestProgressActiveRun;
  }
  if (requestResultState && requestResultState.status === 'running'
      && requestResultState.stopStage !== 'api-context') {
    requestProgressActiveRun = ++requestProgressRunSeq;
    requestProgressCancelledRun = 0;
    requestProgressMinimized = false;
    requestProgressFinished = false;
    requestProgressStartedAt = Date.now();
    requestProgressCaptchaStartedAt = Date.now();
    saveRequestResult({ ...requestResultState,
      _progressRun: requestProgressActiveRun });
    openRequestProgressPopup();
    startRequestProgressTimer();
    return requestProgressActiveRun;
  }
  return startRequestProgressPopup();
}
function openRequestProgressPopup() {
  const modal = $('requestProgressModal');
  if (!modal) return;
  requestProgressMinimized = false;
  modal.classList.add('open');
  const pill = $('requestProgressReopen');
  if (pill) pill.classList.remove('show');
  renderRequestProgressPopup();
}
function minimizeRequestProgressPopup() {
  const modal = $('requestProgressModal');
  if (modal) modal.classList.remove('open');
  requestProgressMinimized = true;
  renderRequestProgressPopup();
}
function closeRequestProgressPopup(force) {
  const r = requestResultState;
  if (!force && requestProgressActiveRun && !requestProgressIsFinal(r)) {
    minimizeRequestProgressPopup(); return;
  }
  const modal = $('requestProgressModal');
  if (modal) modal.classList.remove('open');
  const pill = $('requestProgressReopen');
  if (pill) pill.classList.remove('show');
  requestProgressMinimized = false;
  requestProgressFinished = true;
  requestProgressActiveRun = 0;
  if (requestProgressTimer) clearInterval(requestProgressTimer);
  requestProgressTimer = 0;
}
function startRequestProgressTimer() {
  if (requestProgressTimer) clearInterval(requestProgressTimer);
  requestProgressTimer = setInterval(() => {
    if (!requestProgressActiveRun || requestProgressIsFinal(requestResultState)) {
      clearInterval(requestProgressTimer); requestProgressTimer = 0;
      renderRequestProgressPopup(); return;
    }
    renderRequestProgressPopup();
  }, 500);
}
function renderRequestProgressPopup() {
  const modal = $('requestProgressModal');
  if (!modal || !requestProgressActiveRun) return;
  const r = requestResultState || { status: 'running', steps: [] };
  const steps = normalizeRequestProgressSteps(r);
  const final = requestProgressIsFinal(r);
  if (final && !requestProgressFinished) {
    requestProgressFinished = true;
    removeRequestCaptchaBox();
    openRequestProgressPopup();
    return;
  }
  const current = steps.find((step) => step.status === 'running')
    || steps.find((step) => step.status === 'failed');
  const title = $('requestProgressTitle');
  if (title) title.textContent = final
    ? (r.status === 'submitted' ? 'Request Result — Submitted'
      : r.status === 'draft-ready' ? 'Request Result — Draft Ready'
      : 'Request Result — Not Submitted')
    : (r.test ? 'Request Draft Progress' : 'Request Submit Progress');
  const sub = $('requestProgressSub');
  if (sub) {
    const captchaStage = r.captcha && r.captcha.stage;
    const fetching = ['fetching-captcha', 'capturing-image', 'waiting',
      'waiting-image', 'captcha-fetch-retrying', 'captcha-refreshing']
      .includes(captchaStage);
    sub.textContent = final
      ? (r.status + ' · ' + requestProgressElapsedText())
      : fetching
        ? 'Fetching captcha… ' + Math.max(0, Math.round(
            (Date.now() - (requestProgressCaptchaStartedAt || requestProgressStartedAt)) / 1000))
          + 's · ' + captchaStage + ' · total ' + requestProgressElapsedText()
        : ((current ? current.label : 'Preparing') + ' · ' + requestProgressElapsedText());
  }
  const stepsEl = $('requestProgressSteps');
  if (stepsEl) {
    stepsEl.innerHTML = steps.map((step) => {
      const cls = step.status === 'running' ? 'current' : step.status;
      const icon = step.status === 'running'
        ? '<span class="request-step-spinner" aria-label="running"></span>'
        : step.status === 'done' ? '✓' : step.status === 'failed' ? '✕'
        : step.status === 'skipped' ? '–' : '○';
      return '<div class="request-progress-step ' + cls + '" data-step-key="'
        + requestResultEscape(step.key) + '"><span class="request-step-icon">'
        + icon + '</span><span>' + requestResultEscape(step.label)
        + (step.detail ? '<span class="request-step-detail">'
          + requestResultEscape(step.detail) + '</span>' : '')
        + '</span></div>';
    }).join('');
    const currentEl = stepsEl.querySelector('.request-progress-step.current,.request-progress-step.failed');
    if (currentEl) {
      stepsEl.scrollTop = Math.max(0, currentEl.offsetTop - stepsEl.offsetTop - 36);
    }
  }
  const finalEl = $('requestProgressFinal');
  if (finalEl) {
    finalEl.classList.toggle('show', final);
    if (final) {
      finalEl.innerHTML =
        '<div><b>Status:</b> ' + requestResultEscape(r.status)
        + (r.test ? ' · Request Test (draft)' : '') + '</div>'
        + '<div><b>Family ID:</b> ' + requestResultEscape(r.familyId || 'unavailable')
        + (!r.familyId && r.familyIdSource
          ? ' <span style="color:var(--muted)">(' + requestResultEscape(r.familyIdSource) + ')</span>' : '')
        + '</div>'
        + '<div><b>Head Name:</b> ' + requestResultEscape(r.headName || 'unavailable') + '</div>'
        + '<div><b>Head ID:</b> ' + requestResultEscape(r.maskedId || '•••') + '</div>'
        + '<div><b>Score:</b> ' + requestResultEscape(
            r.score === null || r.score === undefined || r.score === '' ? 'unavailable' : r.score) + '</div>'
        + '<div><b>Captcha:</b> ' + requestResultEscape((r.captcha && r.captcha.method) || 'pending')
        + ((r.captcha && r.captcha.stage) ? ' · ' + requestResultEscape(r.captcha.stage) : '') + '</div>'
        + '<div><b>Verification:</b> ' + requestResultEscape(r.verification || 'pending') + '</div>'
        + '<div><b>Photos:</b> ' + requestResultEscape((r.photos && r.photos.done) || 0)
        + '/' + requestResultEscape((r.photos && r.photos.total) || 3) + '</div>'
        + '<div><b>Read-back:</b> ' + requestResultEscape((r.readback && r.readback.status) || 'pending')
        + ((r.readback && r.readback.detail) ? ' — ' + requestResultEscape(r.readback.detail) : '') + '</div>'
        + (r.error ? '<div style="color:var(--danger,#dc2626)"><b>Stopped at '
          + requestResultEscape(r.stopStage || 'error') + ':</b> '
          + requestResultEscape(r.error) + '</div>' : '')
        + (r.finalizeResponse
          ? '<details><summary><b>Submitted server response</b></summary><pre>'
            + requestResultEscape(JSON.stringify(r.finalizeResponse, null, 2)) + '</pre></details>'
          : r.test ? '<div><b>Submitted response:</b> none — draft only, not submitted.</div>' : '');
    } else finalEl.innerHTML = '';
  }
  const stopBtn = $('requestProgressStopBtn');
  if (stopBtn) stopBtn.style.display = final ? 'none' : '';
  const openBtn = $('requestProgressOpenBtn');
  if (openBtn) {
    const canOpen = final && !!(r.openKind && (r.draftId || r.applicationId || r.familyId));
    openBtn.style.display = canOpen ? '' : 'none';
    openBtn.textContent = r.openKind === 'applied' ? 'Open Applied' : 'Open Draft';
  }
  const copyBtn = $('requestProgressCopyBtn');
  if (copyBtn) copyBtn.style.display = final ? '' : 'none';
  const doneBtn = $('requestProgressDoneBtn');
  if (doneBtn) doneBtn.style.display = final ? '' : 'none';
  const minBtn = $('requestProgressMinimizeBtn');
  if (minBtn) minBtn.style.display = final ? 'none' : '';
  const closeBtn = $('requestProgressCloseBtn');
  if (closeBtn) {
    closeBtn.title = final ? 'Close request result' : 'Minimize request progress';
    closeBtn.setAttribute('aria-label', closeBtn.title);
  }
  const pill = $('requestProgressReopen');
  const pillText = $('requestProgressReopenText');
  if (pill) {
    const showPill = requestProgressMinimized && !modal.classList.contains('open');
    pill.classList.toggle('show', showPill);
    if (showPill) {
      const dock = document.querySelector('.bottom-dock');
      pill.style.bottom = (((dock && dock.offsetHeight) || 96) + 8) + 'px';
      const captchaStage = r.captcha && r.captcha.stage;
      const captchaNeeded = !final && captchaStage
        && !['accepted', 'brn-no-captcha'].includes(captchaStage)
        && steps.some((step) => step.key === 'captcha-ocr'
          && ['running', 'pending'].includes(step.status));
      if (pillText) pillText.textContent = final
        ? 'Request finished — view result'
        : captchaNeeded ? 'Captcha needed — view progress'
        : 'Request running — view progress';
    }
  }
}
function stopRequestProgressPopup() {
  if (!requestProgressActiveRun || requestProgressIsFinal(requestResultState)) return;
  requestProgressCancelledRun = requestProgressActiveRun;
  postToParent({ action: 'FC_REQUEST_STOP', detail: { run: requestProgressActiveRun } });
  postToParent({ action: 'FC_HALNAGAD_GATE', clear: true });
  try { halnagadAutoStartToken = null; } catch (_) {}
  const r = requestResultState || { steps: [] };
  removeRequestCaptchaBox();
  saveRequestResult({ ...r, status: 'stopped', stopStage: 'user-stop',
    error: 'Stopped by user — not submitted.',
    captcha: { ...(r.captcha || {}), method: 'manual', stage: 'user-stopped',
      error: 'stopped by user' },
    steps: requestProgressStoppedSteps(normalizeRequestProgressSteps(r)) });
  openRequestProgressPopup();
  setStatus('Request stopped by user — not submitted.', 'err');
}
function failRequestProgressPopup(stage, message) {
  if (!requestProgressActiveRun) return;
  const r = requestResultState || { steps: [] };
  const steps = normalizeRequestProgressSteps(r).map((step) => {
    if (step.key === stage || (stage === 'verification'
        && step.key === 'verification')) {
      return { ...step, status: 'failed', detail: message || stage };
    }
    return step.status === 'pending' ? { ...step, status: 'skipped' } : step;
  });
  saveRequestResult({ ...r, status: 'stopped', stopStage: stage || 'request',
    error: message || 'Request failed — not submitted.', steps });
  openRequestProgressPopup();
}
function noteRequestProgressVerificationOnly(detail) {
  if (!requestModeEnabled) return;
  ensureRequestProgressPopup(detail);
  const r = requestResultState || { steps: [] };
  const steps = mergeRequestProgressSteps(r.steps, [
    { key: 'preparing', label: 'Preparing', status: 'done',
      detail: detail.verificationMissing && detail.verificationMissing.length
        ? 'missing: ' + detail.verificationMissing.join(', ') : 'verification filled' },
    { key: 'captcha-image', label: 'Captcha image',
      status: detail.captchaNeeded ? 'running' : 'pending',
      detail: detail.captchaNeeded ? 'fetching-captcha' : '' },
    { key: 'verification', label: 'Verification', status: 'running',
      detail: detail.captchaNeeded ? 'waiting for captcha' : 'waiting for Verify' },
  ]);
  saveRequestResult({ ...r, steps,
    verification: detail.captchaNeeded ? 'waiting for captcha' : 'waiting for Verify' });
}
function wireRequestProgressPopup() {
  const modal = $('requestProgressModal');
  if (!modal || modal._fcWired) return;
  modal._fcWired = true;
  const minBtn = $('requestProgressMinimizeBtn');
  if (minBtn) minBtn.addEventListener('click', minimizeRequestProgressPopup);
  const closeBtn = $('requestProgressCloseBtn');
  if (closeBtn) closeBtn.addEventListener('click', () => closeRequestProgressPopup(false));
  const stopBtn = $('requestProgressStopBtn');
  if (stopBtn) stopBtn.addEventListener('click', stopRequestProgressPopup);
  const doneBtn = $('requestProgressDoneBtn');
  if (doneBtn) doneBtn.addEventListener('click', () => closeRequestProgressPopup(true));
  const pill = $('requestProgressReopen');
  if (pill) pill.addEventListener('click', openRequestProgressPopup);
  const copyBtn = $('requestProgressCopyBtn');
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    const text = requestResultCopyText(requestResultState);
    try { await navigator.clipboard.writeText(text); }
    catch (_) { postToParent({ action: 'FC_COPY_TEXT', text }); }
    setStatus('Request result copied.', 'ok');
  });
  const openBtn = $('requestProgressOpenBtn');
  if (openBtn) openBtn.addEventListener('click', () => {
    const r = requestResultState || {};
    postToParent({ action: 'FC_OPEN_REQUEST_RESULT',
      detail: { kind: r.openKind || 'draft', draftId: r.draftId || '',
        applicationId: r.applicationId || '', familyId: r.familyId || '' } });
  });
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeRequestProgressPopup(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('open')) {
      closeRequestProgressPopup(false);
    }
  });
}

function sendAutofillPayload(opts) {
  if (opts && opts.requestMode && opts._progressRun
      && requestProgressCancelledRun === opts._progressRun) return false;
  // (v4.9.266) Convert panel blob photos to dataURL bytes first.
  if (!(opts && opts._blobConverted) && stateHasBlobPhotos()) {
    convertBlobPhotosInState().then((r) => {
      if (r.failed) setStatus('A photo could not be read — re-add it in Form Photos, then Auto-Fill.', 'err');
      sendAutofillPayload({ ...(opts || {}), _blobConverted: true });
    }).catch(() => sendAutofillPayload({ ...(opts || {}), _blobConverted: true }));
    return true;
  }
  if (injectorVersionBlocked()) {
    setStatus('Injector (' + injectorVersionKnown + ') is updating — Auto-Fill blocked for a moment. Tap the bookmarklet again if it stays.', 'err');
    return false;
  }
  const fpBeforeAutoSettle = (typeof halnagadAutoStartToken !== 'undefined'
    && halnagadAutoStartToken && !(opts && opts.armAutoStart)
    && typeof halnagadPayloadFingerprint === 'function')
    ? halnagadPayloadFingerprint(state.lastExtracted) : '';
  sanitizeBenefitCardsInData(state.lastExtracted);
  if (state.lastExtracted.head && typeof syncHeadProfession === 'function') syncHeadProfession(state.lastExtracted.head);
  if (fpBeforeAutoSettle && typeof refreshHalnagadAutoStartFingerprint === 'function') {
    refreshHalnagadAutoStartFingerprint(fpBeforeAutoSettle);
  }
  // Known migratable head benefit: do NOT push the normal form,
  // consent or photos before Verify. Arm one-press only; after
  // Verify + auto-Yes the sequential halnagad fill pushes data.
  if (opts && opts.armAutoStart && !opts._benefitSettled
      && typeof benefitCheckInFlight !== 'undefined' && benefitCheckInFlight) {
    const bkey = (typeof benefitCheckKeyForHead === 'function')
      ? benefitCheckKeyForHead(state.lastExtracted) : '';
    const entry = bkey ? benefitCheckInFlight.get(bkey) : null;
    if (entry && entry.promise) {
      setStatus('Checking head benefit before Auto-Fill…', 'idle');
      entry.promise.then(() => {
        try { sendAutofillPayload({ ...opts, _benefitSettled: true }); } catch (_) {}
      }).catch(() => {
        try { sendAutofillPayload({ ...opts, _benefitSettled: true }); } catch (_) {}
      });
      return true;
    }
    const storedB = bkey && typeof benefitVerdicts !== 'undefined'
      ? benefitVerdicts.get(bkey) : null;
    const checkerOn = typeof nidCheckEnabled !== 'undefined' && !!nidCheckEnabled;
    if (checkerOn && storedB && storedB.at && Date.now() - storedB.at > 1800000
        && typeof checkSingleBenefit === 'function') {
      setStatus('Rechecking head benefit before Auto-Fill…', 'idle');
      checkSingleBenefit(state.lastExtracted.head, null,
        { isHead: true, forceFresh: true }).then(() => {
          try { sendAutofillPayload({ ...opts, _benefitSettled: true }); } catch (_) {}
        }).catch(() => {
          try { sendAutofillPayload({ ...opts, _benefitSettled: true }); } catch (_) {}
        });
      return true;
    }
  }
  if (opts && opts.armAutoStart
      && typeof knownHalnagadBenefitForHead === 'function') {
    const known = knownHalnagadBenefitForHead(state.lastExtracted);
    if (known && opts && opts.requestMode && !opts._knownBenefit) {
      // (v4.9.273) Request mode from any page: build the full
      // payload below and carry it on the gate. Injector keeps
      // arm-only partial on the form, but on a list/dashboard
      // page (no verification form) it runs any-page direct
      // instead of waiting with captcha pending forever.
      return sendAutofillPayload({ ...opts, _knownBenefit: known });
    }
    if (known && !(opts && opts._knownBenefit)) {
      const id = halnagadHeadIdOf(state.lastExtracted);
      const fingerprint = halnagadPayloadFingerprint(state.lastExtracted);
      halnagadAutoStartToken = id ? { id, at: Date.now(), used: false,
        fingerprint, pendingClaim: false, ackNonce: '', dialogKey: '',
        knownBenefit: true, verdict: known.verdict, program: known.program, requestMode: !!(opts && opts.requestMode), requestTest: !!(opts && opts.requestMode && opts.requestTest), tabVisual: !!(opts && opts.requestMode && opts.tabVisual) } : null;
      const verification = (typeof verificationIdentityForHead === 'function')
        ? verificationIdentityForHead(state.lastExtracted) : null;
      const posted = !!id && postToParent({ action: 'FC_HALNAGAD_GATE',
        id, verdict: known.verdict, program: known.program || '',
        armOnly: true, verification, requestMode: !!(opts && opts.requestMode), requestTest: !!(opts && opts.requestMode && opts.requestTest), tabVisual: !!(opts && opts.requestMode && opts.tabVisual), autoStart: { id, fingerprint } }) === true;
      if (posted) {
        setStatus('Benefit known — filling verification only…', 'idle');
        return true;
      }
      halnagadAutoStartToken = null;
      setStatus('Benefit known, but Auto-Fill could not arm halnagad — tap the bookmarklet again.', 'err');
      return false;
    }
  }
  const payload = { ...state.lastExtracted };
  if (payload.full_form_dump && typeof payload.full_form_dump === 'object') {
    try {
      const dump = JSON.parse(JSON.stringify(payload.full_form_dump));
      const stripDump = (row) => {
        if (!row || typeof row !== 'object') return;
        for (const k of Object.keys(row)) {
          if (k === 'facilities_ids' || k === 'is_ssnp_covered'
              || k === 'is_dss_training_or_financial_benefit'
              || k.indexOf('benefit_') === 0 || k.indexOf('facilities_card_') === 0
              || k === 'ssnp_explicit' || k === 'dss_explicit' || k === 'dss_benefit_details' || k === 'profession_alias') delete row[k];
        }
      };
      stripDump(dump.head_data);
      if (Array.isArray(dump.family_members_raw)) dump.family_members_raw.forEach(stripDump);
      payload.full_form_dump = dump;
    } catch (_) { delete payload.full_form_dump; }
  }
  if (payload.head) { payload.head = { ...payload.head }; delete payload.head._profession_defaulted; }
  if (Array.isArray(state.pulledImages) && state.pulledImages.length) {
    const bySlot = new Map();
    for (const im of state.pulledImages) {
      const slot = normalizePhotoSlot(im && im.slot);
      const dataUrl = normalizePhotoDataUrl(im && (im.dataUrl || im.base64 || im.url));
      if (!slot || !dataUrl) continue;
      if (typeof isTrustedPhotoDataUrl === 'function' && !isTrustedPhotoDataUrl(dataUrl)) continue;
      const entry = { slot, name: im.name, dataUrl };
      if (im.replace || im.captured || im.source === 'camera' || im.source === 'upload') entry.replace = true;
      if (im.captured) entry.captured = true;
      if (im.source) entry.source = im.source;
      bySlot.set(slot, entry);
    }
    if (bySlot.size) payload.images = [...bySlot.values()];
  }
  if (opts && opts.armAutoStart) {
    const id = halnagadHeadIdOf(state.lastExtracted);
    const fingerprint = halnagadPayloadFingerprint(state.lastExtracted);
    halnagadAutoStartToken = id ? { id, at: Date.now(), used: false,
      fingerprint, pendingClaim: false, ackNonce: '', dialogKey: '', requestMode: !!(opts && opts.requestMode), requestTest: !!(opts && opts.requestMode && opts.requestTest), tabVisual: !!(opts && opts.requestMode && opts.tabVisual) } : null;
    if (id) payload._fcHalnagadAutoStart = { id, fingerprint };
  }
  if (opts && opts.autoStartAck) payload._fcAutoStartAck = { ...opts.autoStartAck };
  if (opts && opts.requestMode) { payload._fcRequestMode = true; if (opts.requestTest) payload._fcRequestTest = true; if (opts.tabVisual) payload._fcTabVisual = true; }
  // Unified pre-Verify partial: every panel Auto-Fill carries the
  // verification subset + benefit verdict. Injector writes only
  // verification on an unverified normal form, then continues full
  // after Verify (or halnagad sequence if the live dialog appears).
  try {
    const storedPre = (typeof storedBenefitVerdictFor === 'function'
      && state.lastExtracted.head)
      ? storedBenefitVerdictFor(state.lastExtracted.head) : null;
    payload._fcPreVerify = {
      verdict: String((storedPre && storedPre.verdict) || ''),
      checkerOn: typeof nidCheckEnabled !== 'undefined' && !!nidCheckEnabled,
      verification: (typeof verificationIdentityForHead === 'function')
        ? verificationIdentityForHead(state.lastExtracted) : null,
    };
  } catch (_) {}
  if (opts && opts._knownBenefit && opts.requestMode) {
    const known = opts._knownBenefit;
    const id = halnagadHeadIdOf(state.lastExtracted);
    const fingerprint = halnagadPayloadFingerprint(state.lastExtracted);
    halnagadAutoStartToken = id ? { id, at: Date.now(), used: false,
      fingerprint, pendingClaim: false, ackNonce: '', dialogKey: '',
      knownBenefit: true, verdict: known.verdict, program: known.program,
      requestMode: true, requestTest: !!opts.requestTest, tabVisual: !!opts.tabVisual } : null;
    const verification = (typeof verificationIdentityForHead === 'function')
      ? verificationIdentityForHead(state.lastExtracted) : null;
    const postedGate = !!id && postToParent({ action: 'FC_HALNAGAD_GATE',
      id, verdict: known.verdict, program: known.program || '',
      armOnly: true, verification, requestMode: true,
      requestTest: !!opts.requestTest, tabVisual: !!opts.tabVisual, payload,
      autoStart: { id, fingerprint } }) === true;
    if (postedGate) {
      setStatus('Benefit known — Request mode starting…', 'idle');
      return true;
    }
    halnagadAutoStartToken = null;
    setStatus('Benefit known, but Request mode could not start — tap the bookmarklet again.', 'err');
    return false;
  }
  const posted = postToParent({ action: 'FILL_VUE_FORM', payload }) === true;
  if (!posted) {
    if (opts && opts.armAutoStart) halnagadAutoStartToken = null;
    setStatus('Auto-Fill could not reach the form — tap the bookmarklet again.', 'err');
    return false;
  }
  setStatus('Filling form — please wait…', 'idle');
  return true;
}

async function triggerFormAutofill(requestMode) {
  let progressRun = 0;
  if (requestMode) {
    progressRun = requestProgressActiveRun && !requestProgressFinished
      ? requestProgressActiveRun : startRequestProgressPopup();
    showRequestCaptchaImmediately();
  }
  const stopped = () => !!(requestMode && progressRun
    && requestProgressCancelledRun === progressRun);
  if (!state.lastExtracted) {
    if (requestMode) failRequestProgressPopup('preparing',
      'No family data in panel — extract or pull first. Not submitted.');
    return;
  }
  if (!(await ensureInjectorVersionOk())) {
    if (requestMode && !stopped()) failRequestProgressPopup('preparing',
      'Injector is updating — tap the bookmarklet again. Not submitted.');
    setStatus('Injector (' + injectorVersionKnown + ') is updating — Auto-Fill blocked for a moment. Tap the bookmarklet again if it stays.', 'err');
    return;
  }
  if (stopped()) return;
  // (v4.9.136) Device activation gate (see runExtraction).
  if (typeof deviceEnsureAllowed === 'function' && !(await deviceEnsureAllowed())) {
    if (requestMode && !stopped()) failRequestProgressPopup('preparing',
      'Device activation did not allow this request — not submitted.');
    return;
  }
  if (stopped()) return;
  handleAreaPresetChange();
  // NID/BRN check (v4.9.47): warn about a wrong-length ID before
  // filling — the card already flags it, but name it here too so a
  // bad ID is never missed. The fill still goes ahead (the site
  // rejects only the bad field, and the user may fix it on the form).
  {
    const bad = [];
    const headChk = checkIdNumber(state.lastExtracted.head && state.lastExtracted.head.nid, state.lastExtracted.head && state.lastExtracted.head.dob, state.lastExtracted.head && state.lastExtracted.head.doc_type);
    if (state.lastExtracted.head && state.lastExtracted.head.nid && headChk.warning) bad.push('প্রধান (Head)');
    (Array.isArray(state.lastExtracted.family_members) ? state.lastExtracted.family_members : []).forEach((m) => {
      if (!m || !m.nid_or_brn) return;
      const chk = checkIdNumber(m.nid_or_brn, m.dob, m.doc_type);
      if (chk.warning) bad.push(m.name_bn || m.name_en || m.relation || 'সদস্য');
    });
    if (bad.length) setStatus(`সতর্কতা — NID/BRN ঠিক নয়: ${bad.join(', ')}। ঠিক করে নিন, নাহলে ফর্মে ভুল দেখাবে।`, 'err');
  }
  sendAutofillPayload({ armAutoStart: true, requestMode: !!requestMode,
    requestTest: !!requestMode && requestTestEnabled,
    tabVisual: !!requestMode && tabVisualEnabled, _progressRun: progressRun });
}

// EXPORT_FILENAME_START
// Export JSON filename (v4.9.184): by head + area + NID so saved
// families are easy to find — HeadName_AreaName_NID_date.json.
// English head name preferred, Bangla fallback; area is the
// per-family village, else the preset village, else address_text /
// union; NID from head.nid (nid_or_brn / brn_id fallback), digits
// only. Filesystem-safe (letters/marks/numbers kept, everything
// else one underscore), date suffix so same-name exports do not
// overwrite silently, blank parts omitted. No head name at all
// keeps the FC_backup fallback part.
function exportJsonFilename(record, datePart, presetVillage) {
  const date = (typeof datePart === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(datePart))
    ? datePart : new Date().toISOString().slice(0, 10);
  const clean = (value, max) => String(value == null ? '' : value)
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, max)
    .replace(/_+$/g, '');
  const head = (record && record.head && typeof record.head === 'object') ? record.head : (record || {});
  const defs = (record && record.form_defaults && typeof record.form_defaults === 'object') ? record.form_defaults : {};
  const name = clean(head.name_en, 80) || clean(head.name_bn, 80);
  const area = clean(defs.village, 40) || clean(presetVillage, 40)
    || clean(head.address_text, 40) || clean(head.address_union_name, 40)
    || clean(head.permanent_address_text, 40) || clean(head.permanent_address_union_name, 40);
  const nid = String(head.nid || head.nid_or_brn || head.brn_id || '')
    .replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d))
    .replace(/\D+/g, '');
  const parts = [name || 'FC_backup'];
  if (area) parts.push(area);
  if (nid) parts.push(nid);
  parts.push(date);
  return parts.join('_') + '.json';
}
// EXPORT_FILENAME_END

function exportExtractedJson() {
  if (stateHasBlobPhotos() && !exportExtractedJson._blobConverted) {
    exportExtractedJson._blobConverted = true;
    convertBlobPhotosInState().then(() => {
      exportExtractedJson._blobConverted = false;
      exportExtractedJson();
    }).catch(() => { exportExtractedJson._blobConverted = false; exportExtractedJson(); });
    return;
  }
  if (!state.lastExtracted) {
    setStatus('Nothing to export yet — Extract or Pull Draft first.', 'err');
    return;
  }
  handleAreaPresetChange();
  sanitizeBenefitCardsInData(state.lastExtracted);
  const filename = exportJsonFilename(state.lastExtracted, undefined, areaPresets.village);
  // Save the photos inside the JSON so an import brings them back: the NID
  // uploads (head/other) as bare base64, the draft photos as full data URLs.
  // (v38) A pulled photo can also be the site's own https preview URL
  // (gateway) when the byte fetch failed — the import keeps those too,
  // so the photo survives the export/import round-trip.
  const photoCount = state.head.length + state.other.length + (state.pulledImages || []).length;
  const exportObj = {
    ...state.lastExtracted,
    images: {
      head: state.head.map((it) => ({ name: it.name, base64: it.base64 })),
      other: state.other.map((it) => ({ name: it.name, base64: it.base64 })),
      pulled: (state.pulledImages || []).map((it) => ({ slot: it.slot, name: it.name, dataUrl: it.dataUrl, replace: it.replace || undefined, captured: it.captured || undefined, source: it.source || undefined }))
    }
  };
  const jsonString = JSON.stringify(exportObj, null, 2);

  postToParent({ action: 'FC_DOWNLOAD_JSON', filename, jsonString });
  setStatus(`Exported ${filename}${photoCount ? ` (${photoCount} photo${photoCount > 1 ? 's' : ''} included)` : ''}!`, 'ok');
}

// Import limits (v4.9.177): a legitimate export with photos is a
// few MB; anything bigger, or a shape that is not a Family Card
// record, is refused before it can bloat/crash the panel.
const IMPORT_MAX_BYTES = 16 * 1024 * 1024;
function validateImportShape(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return 'JSON is not an object.';
  const badKey = (obj) => obj && typeof obj === 'object'
    && Object.keys(obj).some((k) => k === '__proto__' || k === 'constructor' || k === 'prototype');
  if (badKey(parsed) || badKey(parsed.head) || badKey(parsed.images)) return 'JSON has unsafe keys.';
  const recognized = !!(parsed.head || parsed.family_members || parsed.full_form_dump
    || parsed.verification_number || parsed.name_bn || parsed.name_en);
  if (!recognized) return 'Unrecognized JSON structure.';
  if (parsed.family_members !== undefined && !Array.isArray(parsed.family_members)) return 'family_members is not a list.';
  if (Array.isArray(parsed.family_members) && parsed.family_members.length > 50) return 'Too many family members.';
  if (parsed.head !== undefined && (typeof parsed.head !== 'object' || Array.isArray(parsed.head))) return 'head is not an object.';
  const imgs = parsed.images;
  if (imgs !== undefined) {
    if (!imgs || typeof imgs !== 'object' || Array.isArray(imgs)) return 'images is not an object.';
    for (const cat of ['head', 'other', 'pulled']) {
      if (imgs[cat] !== undefined && !Array.isArray(imgs[cat])) return 'images.' + cat + ' is not a list.';
      if (Array.isArray(imgs[cat]) && imgs[cat].length > 30) return 'Too many imported photos.';
    }
  }
  return '';
}
function importExtractedJson(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  if (file.size && file.size > IMPORT_MAX_BYTES) {
    setStatus('Import error: file is too large (max 16 MB).', 'err');
    e.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onerror = () => setStatus('Could not read JSON file.', 'err');
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const shapeError = validateImportShape(parsed);
      if (shapeError) throw new Error(shapeError);
      // Photos ride separately: keep base64 out of lastExtracted (and the
      // Raw JSON view) and restore them into the photo lists below.
      const incomingImages = parsed.images && typeof parsed.images === 'object' ? parsed.images : null;
      if (parsed.images) delete parsed.images;
      let normalized;

      if (parsed.head || parsed.family_members || parsed.full_form_dump) {
        normalized = normalizeOutput(parsed, true, null, { source: 'import' });
      } else if (parsed.verification_number || parsed.name_bn || parsed.name_en) {
        normalized = normalizeOutput({
          head: {
            nid: parsed.verification_number || parsed.nid || '',
            dob: parsed.date_of_birth || parsed.dob || '',
            name_bn: parsed.name_bn || '',
            name_en: parsed.name_en || '',
            father_name_bn: parsed.father_name_bn || '',
            father_name_en: parsed.father_name_en || '',
            mother_name_bn: parsed.mother_name_bn || '',
            mother_name_en: parsed.mother_name_en || ''
          },
          family_members: [],
          full_form_dump: { head_data: parsed, family_members_raw: [] }
        }, true, null, { source: 'import' });
      } else {
        throw new Error('Unrecognized JSON structure.');
      }

      state.lastExtracted = normalized;
      renderExtractedCards(normalized);
      publishHalnagadGateIdentity(normalized);
      runMobileBatchCheck(normalized);
      $('autofillBtn').disabled = false; { const rb=$('requestBtn'); if(rb) rb.disabled=false; }
      let restoredPhotos = 0;
      if (incomingImages) restoredPhotos = restoreImportedImages(incomingImages);
      const strippedNote = (state._strippedPhotoSlots && state._strippedPhotoSlots.length)
        ? ` Photo bytes missing for ${state._strippedPhotoSlots.join(', ')} (stripped/placeholder) — re-add in Form Photos.` : '';
      state._strippedPhotoSlots = [];
      setStatus(`Imported ${file.name}${restoredPhotos ? ` — ${restoredPhotos} photo${restoredPhotos > 1 ? 's' : ''} restored` : ''}!${strippedNote} Click 2. Auto-Fill Form to apply.`, strippedNote ? 'err' : 'ok');
    } catch (err) {
      setStatus(`Import error: ${err.message}`, 'err');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

// Put the photos from an exported JSON back into the photo lists. Merges
// with whatever is already there (never wipes current uploads) and skips
// duplicates; old JSON files without an images section restore nothing.
function restoreImportedImages(images) {
  let restored = 0;
  const addBack = (category, list) => {
    if (!Array.isArray(list)) return;
    list.forEach((im) => {
      if (!im || typeof im.base64 !== 'string' || !im.base64) return;
      if (im.base64.length > 8 * 1024 * 1024 || !/^[A-Za-z0-9+/=\s]+$/.test(im.base64)) return;
      if (state[category].some((it) => it.base64 === im.base64)) return;
      state[category].push({ id: nextId++, base64: im.base64, name: im.name || 'Card.jpg', relation: 'Auto', boundRef: null, boundRefs: [], source: 'upload' });
      restored++;
    });
  };
  addBack('head', images.head);
  addBack('other', images.other);
  if (Array.isArray(images.pulled)) {
    images.pulled.forEach((im) => {
      // (v38) A pulled photo's dataUrl is a data: URL when the bytes
      // were fetched, or the site's own https preview URL (gateway)
      // when the byte fetch failed — both display in a plain <img>,
      // so keep both. Before v38 only data: URLs were restored, so a
      // photo exported as a gateway URL vanished on import ("we dont
      // get the photo") even though the export had it.
      const importedSlot = normalizePhotoSlot(im && im.slot);
      const importedDataUrl = normalizePhotoDataUrl(im && (im.dataUrl || im.base64 || im.url));
      if (!importedSlot || !importedDataUrl || !isTrustedPhotoDataUrl(importedDataUrl)) {
        if (isStrippedPhotoEntry(im)) {
          state._strippedPhotoSlots = [...new Set([...(state._strippedPhotoSlots || []), importedSlot || im.slot])];
        }
        return;
      }
      if (importedDataUrl.length > 8 * 1024 * 1024) return;
      im = { ...im, slot: importedSlot, dataUrl: importedDataUrl };
      const sameBytes = (state.pulledImages || []).find((it) => normalizePhotoSlot(it.slot) === im.slot && it.dataUrl === im.dataUrl);
      if (sameBytes) {
        if (im.replace || im.captured) { sameBytes.replace = true; sameBytes.captured = true; }
        return;
      }
      // (v4.9.82) A captured photo keeps its replace/captured marks
      // across the round-trip, so a re-imported capture still
      // replaces the form's photo on Auto-Fill instead of skipping.
      const entry = { slot: im.slot || 'image', name: im.name || 'Photo', dataUrl: im.dataUrl };
      if (im.replace) entry.replace = true;
      if (im.captured) entry.captured = true;
      // (v4.9.163) Keep the capture source across import so a re-crop
      // of an imported capture still marks replace:true (one click).
      if (im.source === 'camera' || im.source === 'upload') entry.source = im.source;
      else if (im.captured) entry.source = 'camera';
      const oldSlot = (state.pulledImages || []).find((it) => normalizePhotoSlot(it.slot) === entry.slot);
      if (oldSlot && (oldSlot.replace || oldSlot.captured)) entry.replace = true;
      state.pulledImages = dedupePhotoEntries((state.pulledImages || []).filter((it) => normalizePhotoSlot(it.slot) !== entry.slot).concat(entry));
      restored++;
    });
  }
  renderPreviews('head');
  renderPreviews('other');
  renderPulledImages();
  saveSessionState();
  return restored;
}
