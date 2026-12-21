/* Family Card Pro — Helper (all phases), isolated optional file.
 * List helper, audit, bulk/search, print/export, and desktop layout. Loaded by a tiny
 * fail-soft hook in bookmarklet.js: if this file is missing or
 * fails, the main bookmarklet/panel work normally. Delete this
 * file (and the loader hook) to remove the helper completely.
 * Selective Helper audit/PDF/batch/field-form upgrade in helper-v55;
 * helper-v56: identical Tk2500 cash split is not a batch problem,
 * and 1 room + separate kitchen/dining (outside the main
 * building) is valid — neither is flagged.
 * helper-v57: name extra space, son/daughter vs current spouse
 * age gap <15 (step-parent), and father name present with no
 * husband member are valid — none is flagged.
 * helper-v58: current-family panel member list is the authority;
 * dump/corrections carrier rows fill matched members only and
 * never add people; blank rows (no name/identity/relation)
 * are dropped before counting.
 * helper-v59: age 4-5 with Student profession (220) is valid
 * (hand student / site student gate); under-age student
 * finding kept only for age 0-3.
 * helper-v62: household annual-income warning when any
 * head/member income is blank/missing or the known total is
 * below Tk20,000 (saved 0 counts; warning only).
 * helper-v63: whole Helper page professional plain redesign
 * (slate/navy, plain table/status/score/PMT, no chips/glass)
 * + খানা নিরীক্ষা wrong-only report in Helper list/JSON/PDF
 * audit: filter, exclude/restore, select-copy with note,
 * Application ID copy. Rules/score/list actions unchanged.
 * helper-v64: Helper List সমস্যার ধরন/গুরুত্ব/স্কোর filter
 * across all applications (problem index at audit save),
 * polished professional box design, full check summary only,
 * one-check popup report (no ধরন filter in popup), Add as
 * note into existing IndexedDB notes record, Application ID
 * copy in row box + popup. Rules/score unchanged.
 * helper-v65: professional glass touch on Helper page only
 * (too subtle — read as solid white/navy on device).
 * helper-v66: Helper glass now uses the AI panel's exact
 * Liquid Glass tokens (ambient gradient, translucent radial
 * cards, glass navbar/buttons/inputs/popup). AI panel design
 * unchanged; rules/score/behaviour unchanged.
 * helper-v67: ধরন/গুরুত্ব/অবস্থা filter removed from every
 * one-check audit (popup, JSON/PDF/current panel, batch);
 * ধরন filter lives only on the All Helper List. One-check
 * header shows PMT calculated, Server Score when present,
 * and audit score clearly. Exclude/select-copy/Add note
 * preserved; rules/score unchanged.
 * helper-v68: Helper glass restored to the previous
 * (pre-plain-redesign) glass look — coloured badge/severity
 * pills, tinted finding boxes, glass step/logo/tabs — with
 * improved letter typography/readability and the professional
 * box layout kept. One-check result always opens in a popup
 * (list row, JSON, PDF, current panel); full/list check and
 * multi-file check show summary only, tap one for its popup.
 * List ধরন filter, PMT scores, Add as note, ID copy kept.
 * helper-v69: Helper vibe matched to previous/AI glass
 * (ambient, button colours, typography, spacing, boxes,
 * popup); আবেদন আইডি display/copy uses exact family_id /
 * application_id only — preview/record/draft IDs are never
 * relabelled as the application ID. */
(function () {
  'use strict';
  try {
    var HELPER_VERSION = 'helper-v69';
    // Version-aware upgrade (v26): a boolean loaded-guard meant an
    // older helper already in the page blocked every newer helper
    // until a full page reload, so rerunning an updated bookmarklet
    // kept showing the old panel/status/toolbar. Same version is a
    // no-op; a different version replaces the old helper. Helpers
    // from v26 on expose destroy(); older helpers have anonymous
    // listeners/intervals that cannot be removed, so they are
    // neutralized instead: their DOM is removed, their settings key
    // is migrated then forced inline-off (their interval then only
    // removes their own legacy inline artifacts), and this helper
    // uses protocol-2 panel/inline/event names the old closure
    // never touches. Audits/notes (IndexedDB), settings and the
    // per-tab last panel mode are preserved.
    var existingHelper = window.__FC_HELPER__;
    if (existingHelper && existingHelper.version === HELPER_VERSION) return;
    if (existingHelper && typeof existingHelper.destroy === 'function') {
      try { existingHelper.destroy(); } catch (e) {}
    } else if (existingHelper || window.__FC_HELPER_LOADED__) {
      try {
        var legacySettings = {};
        try { legacySettings = JSON.parse(localStorage.getItem('fc_pro_helper_settings') || '{}'); } catch (e) {}
        if (!localStorage.getItem('fc_pro_helper_settings_v2')) {
          try { localStorage.setItem('fc_pro_helper_settings_v2', JSON.stringify(legacySettings)); } catch (e) {}
        }
        legacySettings.inlineRows = false;
        try { localStorage.setItem('fc_pro_helper_settings', JSON.stringify(legacySettings)); } catch (e) {}
        window.__FC_HELPER_LEGACY_NEUTRALIZED__ = true;
      } catch (e) {}
      try {
        document.querySelectorAll('#fc-helper-root,#fc-helper-inline-style,'
          + '[data-fc-helper-inline],[data-fc-helper-cell],[data-fc-helper-head],'
          + '[data-fc-helper-badge],[data-fc-helper-toolbar]')
          .forEach(function (el) { try { el.remove(); } catch (e) {} });
        document.querySelectorAll('tr.fch-row-ok,tr.fch-row-warn,tr.fch-row-bad,'
          + 'tr.fch-row-unchecked,tr.fch-row-permanent')
          .forEach(function (tr) {
            tr.classList.remove('fch-row-ok', 'fch-row-warn', 'fch-row-bad',
              'fch-row-unchecked', 'fch-row-permanent');
            if (tr.hasAttribute('data-fc-helper-hidden')) {
              tr.style.display = ''; tr.removeAttribute('data-fc-helper-hidden');
            }
          });
        document.querySelectorAll('script[data-fc-helper]').forEach(function (el) {
          if (el.getAttribute('data-fc-helper') !== HELPER_VERSION) el.remove();
        });
      } catch (e) {}
    }
    window.__FC_HELPER_LOADED__ = true;
    window.__FC_HELPER_VERSION__ = HELPER_VERSION;
    var AUDIT_SCHEMA_VERSION = 20;
    var lastPageJson = '';
    var windowListeners = [];
    function onWindow(type, fn) {
      windowListeners.push([type, fn]);
      window.addEventListener(type, fn);
    }
    var pageInfoInterval = 0, pageInfoTimeouts = [];

    function detectPage(pathname) {
      var path = String(pathname || '');
      try { path = decodeURIComponent(path); } catch (e) {}
      // Accept a full URL or a hash-router URL as well as a pathname.
      var hashAt = path.indexOf('#/');
      if (hashAt >= 0) path = path.slice(hashAt + 1);
      path = path.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
      var base = '/online-application-family-card';
      var at = path.indexOf(base);
      if (at > 0) path = path.slice(at);
      if (path === base) return { kind: 'form', path: path };
      if (path === base + '/update') return { kind: 'halnagad', path: path };
      var lists = ['drafts', 'migration-drafts', 'applied', 'migrated', 'not-listed'];
      for (var i = 0; i < lists.length; i++) {
        if (path === base + '/' + lists[i]) return { kind: 'list', listKind: lists[i], path: path };
      }
      var preview = path.match(new RegExp('^' + base + '/preview/([^/]+)$'));
      if (preview) return { kind: 'preview', previewId: preview[1], path: path };
      if (path === base + '/submitted' || path === base + '/halnagad/submitted') return { kind: 'preview', path: path };
      return { kind: 'other', path: path };
    }

    var ROUTE_NAME_LISTS = {
      FamilyCardDraftList: 'drafts', FamilyCardHalnagadDraftList: 'migration-drafts',
      FamilyCardAppliedList: 'applied', FamilyCardMigratedList: 'migrated',
      FamilyCardNotListedList: 'not-listed'
    };
    var cachedPageKey = '', cachedPage = null;
    function currentPage() {
      // (helper-v35) Unchanged URL with a known page kind is
      // served from cache: the 1.5s tick must not re-run route
      // detection / Vue-router lookup for the same page.
      var pageKey = location.pathname + location.hash + location.search;
      if (cachedPage && cachedPageKey === pageKey && cachedPage.kind !== 'other') {
        return cachedPage;
      }
      var page = detectPage(location.pathname + location.hash);
      // The Vue router is authoritative when the URL shape is unusual
      // (the real screenshot showed list kind "other" on a list page).
      if (page.kind === 'other') {
        try {
          var vm = findAxiosVm();
          var route = vm && (vm.$route || (vm.$router && vm.$router.currentRoute));
          if (route) {
            if (route.name && ROUTE_NAME_LISTS[route.name]) {
              page = { kind: 'list', listKind: ROUTE_NAME_LISTS[route.name], path: route.path || page.path };
            } else if (route.path) {
              var byRoute = detectPage(route.path);
              if (byRoute.kind !== 'other') page = byRoute;
            }
          }
        } catch (e) {}
      }
      try {
        var q = new URLSearchParams(location.search);
        if (q.get('draft_id')) page.draftId = q.get('draft_id');
        if (!page.previewId && q.get('id')) page.previewId = q.get('id');
      } catch (e) {}
      cachedPageKey = pageKey;
      cachedPage = page;
      return page;
    }

    function sendPageInfo(force) {
      var page = null;
      try {
        page = currentPage();
        var json = JSON.stringify(page);
        if (!force && json === lastPageJson) return page;
        lastPageJson = json;
        window.dispatchEvent(new CustomEvent('FC_HELPER_PAGE_INFO', { detail: page }));
        var iframe = document.getElementById('fc-drawer-iframe');
        if (iframe && iframe.contentWindow) {
          var target = '*';
          try { target = new URL(iframe.src).origin; } catch (e) {}
          if (target && target !== 'null') {
            iframe.contentWindow.postMessage({ action: 'FC_HELPER_PAGE_INFO', page: page }, target);
          }
        }
      } catch (e) {}
      return page;
    }

    function positionHelperDroplet() {
      try {
        var tabs = document.querySelector('#fc-helper2-panel .fch-tabs');
        if (!tabs) return;
        var active = tabs.querySelector('.fch-tab.active');
        if (!active || !active.offsetWidth) return;
        tabs.style.setProperty('--drop-x', Math.max(0, active.offsetLeft - 2) + 'px');
        tabs.style.setProperty('--drop-scale', String(active.offsetWidth / 34));
      } catch (e) {}
    }

    function isFormVm(vm) {
      return !!(vm && typeof vm.saveDraftModule === 'function'
        && vm.$axios && typeof vm.$axios.get === 'function');
    }
    // (v34) VM lookup cache: an "other" route with no Vue VM yet
    // repeated a full querySelectorAll('*') scan on every render/
    // tick. Positive hits are reused while connected; misses are
    // negative-cached briefly so a mounting VM is still found fast.
    var cachedFormVm = null, vmMissAt = 0;
    function findFormVm(force) {
      if (cachedFormVm && isFormVm(cachedFormVm)
        && (!cachedFormVm.$el || cachedFormVm.$el.isConnected !== false)) return cachedFormVm;
      cachedFormVm = null;
      if (!force && vmMissAt && Date.now() - vmMissAt < 1000) return null;
      var seen = [];
      function check(vm) {
        if (!vm || seen.indexOf(vm) !== -1) return null;
        seen.push(vm);
        if (isFormVm(vm)) return vm;
        var parents = [vm.$parent, vm.$root];
        for (var i = 0; i < parents.length; i++) {
          var found = check(parents[i]);
          if (found) return found;
        }
        return null;
      }
      try {
        var nodes = document.querySelectorAll('*');
        for (var i = 0; i < nodes.length; i++) {
          var node = nodes[i];
          if (node.closest && node.closest('#fc-floating-root')) continue;
          var found = check(node.__vue__);
          if (found) { cachedFormVm = found; vmMissAt = 0; return found; }
        }
      } catch (e) {}
      vmMissAt = Date.now();
      return null;
    }

    function errorMessage(err, fallback) {
      try {
        var data = err && err.response && err.response.data;
        if (data && typeof data === 'object' && data.message) return String(data.message);
        if (err && err.message) return String(err.message);
      } catch (e) {}
      return fallback;
    }

    function toPdfBlob(data) {
      if (!data) return null;
      if (typeof Blob !== 'undefined' && data instanceof Blob) return data;
      try { return new Blob([data], { type: 'application/pdf' }); } catch (e) { return null; }
    }

    async function validatePdfBlob(blob) {
      if (!blob || !blob.size) return false;
      try {
        var head = await blob.slice(0, 5).text();
        return head === '%PDF-';
      } catch (e) {
        return /pdf/i.test(String(blob.type || ''));
      }
    }

    function downloadBlob(blob, filename) {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { URL.revokeObjectURL(url); } catch (e) {}
        try { a.remove(); } catch (e) {}
      }, 1000);
    }



    /* ===== Helper phases 2-5 (isolated in this file) ===== */
    var LIST_ENDPOINTS = {
      'drafts': 'family-card/applications/drafts',
      'migration-drafts': 'family-card/halnagad/drafts',
      'applied': 'family-card/applications/applied',
      'migrated': 'family-card/applications/migrated',
      'not-listed': 'family-card/not-listed'
    };
    var helperState = {
      rows: [], total: 0, page: 1, selected: {}, audits: {}, notes: {},
      running: false, stop: false, lastAudit: null, jsonAudits: [], jsonPayloads: [], jsonErrors: [], jsonDuplicates: [], jsonProgress: '', pdfAudits: [], pdfErrors: [], pdfProgress: '', referencePayload: null, referenceKind: null, currentPayload: null, currentAudit: null, query: '', status: 'all',
      tag: '', dateFrom: '', dateTo: '', sort: 'default', progress: '',
      siteCheck: 'all', sitePermanent: 'all', siteDate: 'all', siteReason: 'all',
      siteSearchMode: 'applicant', siteQuery: '', siteRowsLoading: false, listKind: '', renderLimit: 25, storedLoaded: false, zipRunning: false, listGeneration: 0, operation: '', auditFindingFilter: 'all', nirikkha491: {}, lastPayload: null, pdfPayloads: [], problemType: 'all', problemSeverity: 'all', problemScore: 'all', popupKey: ''
    };
    var memoryStore = { auditIndex: {}, notes: {}, marks: {}, tags: {}, settings: {} };
    // helper-v33: applications load only when Helper is actually
    // open (or an explicit website-toolbar action asks for them).
    // Stored audits/notes load lazily and in yielded chunks.
    var helperOpenFlag = false, storedLoadPromise = null;
    var listLoadPromise = null, listLoadKey = '', renderQueued = false;
    function helperIsOpen() {
      var panel = document.getElementById('fc-helper2-panel');
      return !!(helperOpenFlag && panel && panel.classList.contains('open'));
    }
    function yieldToBrowser() {
      return new Promise(function (resolve) { setTimeout(resolve, 0); });
    }
    function scheduleRenderHelper() {
      if (renderQueued || !helperIsOpen()) return;
      renderQueued = true;
      var run = function () { renderQueued = false; if (helperIsOpen()) renderHelper(); };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
      else setTimeout(run, 0);
    }
    var dbPromise = null;

    function listEndpoint(kind) { return LIST_ENDPOINTS[kind] || ''; }
    var LIST_KIND_LABELS = {
      'applied': 'Submitted (জমাকৃত)', 'drafts': 'Drafts (খসড়া)',
      'migration-drafts': 'Halnagad drafts', 'migrated': 'Migrated (স্থানান্তরিত)',
      'not-listed': 'Not listed (বাদ পড়া)'
    };
    // List data must load from ANY bhata page (Atik 2026-12-09):
    // on a list page that list wins; elsewhere the last chosen list
    // (default submitted/applied, his 375 list) is fetched directly
    // through the same site API/session the list page uses.
    function effectiveListKind() {
      var page = currentPage();
      if (page.kind === 'list' && LIST_ENDPOINTS[page.listKind]) return page.listKind;
      if (LIST_ENDPOINTS[helperState.listKind]) return helperState.listKind;
      var saved = settings().listKind;
      if (LIST_ENDPOINTS[saved]) return saved;
      return 'applied';
    }
    // The site $axios baseURL is https://familycard-api.bhata.gov.bd/api/v1
    // on the real site and /api/v1 on the dummy. If a VM carries a
    // relative api/v1 base on fc.bhata, a relative endpoint resolves
    // under the page route and Laravel answers "route api/v1 could
    // not be found" — pin those to the real API host (the site auth
    // interceptor still runs). Absolute/gateway bases stay relative.
    function apiUrl(vm, path) {
      var clean = String(path || '').replace(/^\/+/, '');
      if (!clean) return '';
      if (/^https?:\/\//i.test(clean)) return clean;
      var base = '';
      try { base = String((vm && vm.$axios && vm.$axios.defaults && vm.$axios.defaults.baseURL) || ''); } catch (e) {}
      var host = '';
      try { host = location.hostname || ''; } catch (e) {}
      if (/(^|\.)bhata\.gov\.bd$/i.test(host) && !/^https?:\/\//i.test(base)) {
        return 'https://familycard-api.bhata.gov.bd/api/v1/' + clean;
      }
      return clean;
    }
    function esc(v) {
      return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function digits(v) {
      return String(v == null ? '' : v).replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }).replace(/\D/g, '');
    }
    function hashValue(v) {
      var salt = '';
      try {
        salt = localStorage.getItem('fc_pro_helper_hash_salt') || '';
        if (!salt) { salt = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(function(b){return b.toString(16).padStart(2,'0');}).join(''); localStorage.setItem('fc_pro_helper_hash_salt', salt); }
      } catch (e) { salt = 'fc-helper-local'; }
      var s = salt + '|' + (digits(v) || String(v || '').trim().toLowerCase());
      var h1 = 0x811c9dc5, h2 = 0x01000193;
      for (var i = 0; i < s.length; i++) {
        h1 ^= s.charCodeAt(i); h1 = Math.imul(h1, 0x01000193) >>> 0;
        h2 = (Math.imul(h2 ^ s.charCodeAt(i), 0x85ebca6b) >>> 0);
      }
      return 'h2' + h1.toString(16) + h2.toString(16);
    }
    function hashTextValue(v) {
      var salt = '';
      try { salt = localStorage.getItem('fc_pro_helper_hash_salt') || ''; } catch (e) {}
      var text = salt + '|text|' + String(v || '').trim().toLowerCase();
      var h1 = 0x811c9dc5, h2 = 0x01000193;
      for (var i = 0; i < text.length; i++) {
        h1 ^= text.charCodeAt(i); h1 = Math.imul(h1, 0x01000193) >>> 0;
        h2 = (Math.imul(h2 ^ text.charCodeAt(i), 0x85ebca6b) >>> 0);
      }
      return 'h2t' + h1.toString(16) + h2.toString(16);
    }
    function pick(obj, keys) {
      if (!obj || typeof obj !== 'object') return '';
      for (var i = 0; i < keys.length; i++) {
        var v = obj[keys[i]];
        if (v !== undefined && v !== null && v !== '') return v;
      }
      return '';
    }
    function unwrap(data) {
      var d = data && data.data !== undefined ? data.data : data;
      if (d && d.data !== undefined && (d.application || d.family_members || Array.isArray(d.data))) d = d.data;
      return d || {};
    }
    function normalizeListResponse(payload, kind) {
      var root = payload && payload.data !== undefined ? payload.data : payload;
      var rows = [], total = 0;
      if (Array.isArray(root)) { rows = root; total = Number(payload && (payload.total || payload.meta && payload.meta.total) || root.length); }
      else if (root && Array.isArray(root.data)) { rows = root.data; total = Number(root.total || root.meta && root.meta.total || rows.length); }
      else if (payload && Array.isArray(payload.data)) { rows = payload.data; total = Number(payload.total || payload.meta && payload.meta.total || rows.length); }
      return { rows: rows.map(function (r) { return normalizeRow(r, kind); }), total: total || rows.length };
    }
    // Status text from a string or a nested status object
    // ({name}/{label}/{value_en}...). Numeric status IDs are never
    // guessed into a label.
    function statusText(value) {
      if (typeof value === 'string') return value.trim();
      if (value && typeof value === 'object') {
        return statusText(pick(value, ['name', 'label', 'value_en', 'value_bn', 'value', 'title', 'status_name', 'status']));
      }
      return '';
    }
    function statusBadgeClass(status) {
      var text = String(status || '').toLowerCase();
      if (/reject/.test(text)) return 'fch-bad';
      if (/edited|সংশোধিত/.test(text)) return 'fch-info';
      if (/unverified|pending|incomplete|draft|processing|submitted|waiting|not verified/.test(text)) return 'fch-warn';
      if (/verified|approved/.test(text)) return 'fch-ok fch-status-verified';
      return '';
    }
    function locationName(v) {
      if (!v) return '';
      if (typeof v === 'string') return v.trim();
      if (typeof v === 'object') return String(v.name_bn || v.name_en || v.name || v.label || '').trim();
      return '';
    }
    function rowVillage(r, containers) {
      var keys = ['village', 'village_name', 'address_text', 'current_address', 'permanent_address', 'address'];
      for (var i = 0; i < containers.length; i++) {
        var v = pick(containers[i], keys);
        if (v) return String(v);
      }
      return '';
    }
    function rowWard(r, containers) {
      var keys = ['ward_no', 'ward', 'ward_name', 'address_ward_name'];
      for (var i = 0; i < containers.length; i++) {
        var v = pick(containers[i], keys);
        if (v) return String(v);
        var loc = locationName(containers[i].current_location) || locationName(containers[i].permanent_location)
          || locationName(containers[i].ward_id) || locationName(containers[i].permanent_ward_id);
        if (loc) return loc;
      }
      return '';
    }
    function serverScoreFrom(r) {
      if (!r || typeof r !== 'object' || Array.isArray(r)) return null;
      var paths = [['application'], ['data','application'], ['data'], [],
        ['summary'], ['data','summary'], ['beneficiary'], ['data','beneficiary']];
      var keys = ['score', 'pmt_score', 'total_score', 'eligibility_score', 'final_score'];
      for (var i = 0; i < paths.length; i++) {
        var c = r;
        for (var j = 0; j < paths[i].length; j++) c = c && typeof c === 'object' ? c[paths[i][j]] : null;
        if (!c || typeof c !== 'object' || Array.isArray(c)) continue;
        for (var k = 0; k < keys.length; k++) {
          var v = c[keys[k]];
          if (v === undefined || v === null || v === '') continue;
          var n = Number(v);
          if (isFinite(n) && n >= 0 && n <= 1000) return { value: n, path: paths[i].concat(keys[k]).join('.') };
        }
      }
      return null;
    }
    // (helper-v69) Exact আবেদন আইডি source. Checked cause of
    // the mismatch: normalizeRow picked preview_id first into
    // row.id and the row/popup labelled any 10-digit row.id as
    // আবেদন আইডি, so an internal preview/record ID was shown
    // and copied instead of the real family/application ID
    // (the website list's ফ্যামিলি কার্ড আইডি). Only exact
    // family_id / application_id fields (10-digit, never the
    // preview/record/draft ID) may stand as আবেদন আইডি;
    // খসড়া আইডি only from exact draft_id (8-digit).
    function exactId498(value, len, exclude) {
      var d = digits(value == null ? '' : value);
      if (d.length !== len) return '';
      if (exclude && exclude.indexOf(d) >= 0) return '';
      return d;
    }
    function exactIds498(sources, exclude) {
      sources = (sources || []).filter(function (c) {
        return c && typeof c === 'object';
      });
      var familyKeys = ['family_id', 'familyId', 'family_card_id',
        'familyCardId'];
      var appKeys = ['application_id', 'applicationId'];
      var draftKeys = ['draft_id', 'draftId'];
      function scan(keys, len) {
        for (var i = 0; i < sources.length; i++) {
          for (var j = 0; j < keys.length; j++) {
            var hit = exactId498(sources[i][keys[j]], len, exclude);
            if (hit) return hit;
          }
        }
        return '';
      }
      var familyId = scan(familyKeys, 10);
      var applicationId = familyId || scan(appKeys, 10);
      return {
        familyId: familyId,
        applicationId: applicationId,
        draftId: scan(draftKeys, 8)
      };
    }
    function normalizeRow(r, kind) {
      r = r || {};
      var id = pick(r, ['preview_id', 'application_id', 'draft_id', 'id']);
      var name = pick(r, ['applicant_name_bn', 'applicant_name', 'name_bn', 'name_en', 'name', 'head_name_bn', 'head_name']);
      var containers = [r, r.application, r.data && r.data.application,
        r.data, r.summary, r.beneficiary, r.head, r.applicant]
        .filter(function (c) { return c && typeof c === 'object'; });
      var verified = '';
      var status = '';
      containers.forEach(function (c) {
        if (verified === '') verified = pick(c, ['verified', 'is_verified', 'is_approved', 'approved']);
        if (!status) {
          status = statusText(pick(c, ['status', 'status_name', 'application_status', 'application_status_name',
            'verification_status', 'approval_status', 'review_status', 'state', 'state_name']));
        }
      });
      var verifiedText = statusText(verified).toLowerCase();
      var rejectCount = Number(pick(r, ['reject_count']) || 0);
      if (kind === 'applied' || kind === 'migrated') {
        // Site bundle evidence: verified 1 = verified, 0 = rejected,
        // null/other = not verified yet; pending + reject_count>=1
        // is shown as edited. Recent rows therefore are pending,
        // not unknown.
        if (verified === 1 || verified === '1' || verified === true) status = 'verified';
        else if (verified === 0 || verified === '0' || verified === false) status = 'rejected';
        else if (!status) status = rejectCount >= 1 ? 'edited' : 'pending';
      } else if ((kind === 'drafts' || kind === 'migration-drafts') && !status) status = 'draft';
      else if (verified === 1 || verified === '1' || verified === true
        || verifiedText === 'yes' || verifiedText === 'verified' || verifiedText === 'approved') status = status || 'verified';
      else if (verified === 0 || verified === '0' || verified === false
        || verifiedText === 'no' || verifiedText === 'unverified' || verifiedText === 'pending') status = status || 'unverified';
      var recordId = String(pick(r, ['id']) || '');
      var previewId498 = String(pick(r, ['preview_id']) || '');
      var exact498 = exactIds498(containers,
        [digits(previewId498), digits(recordId)].filter(Boolean));
      var serverScore = serverScoreFrom(r);
      return {
        raw: r, kind: kind, id: String(id || ''),
        key: kind + ':' + String(((kind === 'drafts' || kind === 'migration-drafts') && recordId) ? recordId : (id || '')),
        name: String(name || ''), mobile: String(pick(r, ['mobile', 'mobile_number', 'phone', 'contact_number']) || ''),
        nid: String(pick(r, ['nid_or_brn', 'nid', 'brn', 'verification_number', 'national_id']) || ''),
        dob: auditDobInfo(r).iso || auditDobInfo(r).display || '',
        status: String(status || ''), verified: verified, rejectCount: rejectCount,
        recordId: recordId, previewId: previewId498,
        serverScore: serverScore ? serverScore.value : null,
        serverScorePath: serverScore ? serverScore.path : '',
        familyId: exact498.familyId,
        applicationId: exact498.applicationId,
        draftId: exact498.draftId,
        migrateSource: String(pick(r, ['migrate_source']) || ''),
        date: String(pick(r, ['created_at', 'submitted_at', 'updated_at', 'application_date', 'date']) || ''),
        updated: String(pick(r, ['updated_at', 'modified_at']) || ''),
        village: rowVillage(r, containers),
        ward: rowWard(r, containers),
        members: pick(r, ['family_member_count', 'member_count', 'members_count', 'household_size']),
        progress: pick(r, ['progress', 'completion_percentage', 'completed_percentage', 'draft_progress'])
      };
    }

    function openDb() {
      if (dbPromise) return dbPromise;
      dbPromise = new Promise(function (resolve) {
        try {
          if (!window.indexedDB) return resolve(null);
          var req = indexedDB.open('fc_pro_helper', 1);
          req.onupgradeneeded = function () {
            var db = req.result;
            ['auditIndex', 'notes', 'marks', 'tags', 'settings'].forEach(function (name) {
              if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: 'key' });
            });
          };
          req.onsuccess = function () { resolve(req.result); };
          req.onerror = function () { resolve(null); };
        } catch (e) { resolve(null); }
      });
      return dbPromise;
    }
    async function storagePut(store, value) {
      if (!value || !value.key) return false;
      memoryStore[store][value.key] = value;
      var db = await openDb(); if (!db) return true;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(store, 'readwrite');
          tx.objectStore(store).put(value);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (e) { resolve(false); }
      });
    }
    async function storageGet(store, key) {
      var db = await openDb();
      if (!db) return memoryStore[store][key] || null;
      return new Promise(function (resolve) {
        try {
          var req = db.transaction(store, 'readonly').objectStore(store).get(key);
          req.onsuccess = function () { resolve(req.result || memoryStore[store][key] || null); };
          req.onerror = function () { resolve(memoryStore[store][key] || null); };
        } catch (e) { resolve(memoryStore[store][key] || null); }
      });
    }
    async function storageAll(store) {
      var db = await openDb();
      if (!db) return Object.keys(memoryStore[store]).map(function (k) { return memoryStore[store][k]; });
      return new Promise(function (resolve) {
        try {
          var req = db.transaction(store, 'readonly').objectStore(store).getAll();
          req.onsuccess = function () { resolve(req.result || []); };
          req.onerror = function () { resolve([]); };
        } catch (e) { resolve([]); }
      });
    }
    async function clearHelperData() {
      Object.keys(memoryStore).forEach(function (k) { memoryStore[k] = {}; });
      helperState.audits = {}; helperState.notes = {}; helperState.selected = {}; helperState.jsonAudits=[]; helperState.jsonPayloads=[]; helperState.jsonErrors=[]; helperState.jsonDuplicates=[]; helperState.pdfAudits=[]; helperState.pdfErrors=[]; helperState.pdfPayloads=[]; helperState.referencePayload=null; helperState.referenceKind=null; helperState.currentPayload=null; helperState.currentAudit=null; helperState.lastAudit=null; helperState.lastPayload=null; helperState.auditFindingFilter='all'; helperState.nirikkha491={}; helperState.problemType='all'; helperState.problemSeverity='all'; helperState.problemScore='all'; helperState.popupKey=''; try { detailCache = {}; detailInflight = {}; } catch (e) {}
      try { localStorage.removeItem('fc_pro_helper_settings_v2'); localStorage.removeItem('fc_pro_helper_hash_salt'); } catch (e) {}
      try {
        // Keep a neutralized legacy helper inline-off; otherwise
        // clearing settings would reactivate its interval/augment.
        if (window.__FC_HELPER_LEGACY_NEUTRALIZED__) {
          localStorage.setItem('fc_pro_helper_settings', JSON.stringify({ inlineRows: false }));
        } else localStorage.removeItem('fc_pro_helper_settings');
      } catch (e) {}
      var db = await openDb();
      if (db) await Promise.all(['auditIndex', 'notes', 'marks', 'tags', 'settings'].map(function (store) {
        return new Promise(function (resolve) {
          try { var tx = db.transaction(store, 'readwrite'); tx.objectStore(store).clear(); tx.oncomplete = resolve; tx.onerror = resolve; }
          catch (e) { resolve(); }
        });
      }));
      renderHelper();
      augmentSiteTable();
      return true;
    }
    function settings() {
      try {
        var raw = localStorage.getItem('fc_pro_helper_settings_v2');
        if (raw === null) raw = localStorage.getItem('fc_pro_helper_settings');
        return JSON.parse(raw || '{}');
      } catch (e) { return {}; }
    }
    function saveSettings(patch) {
      var next = Object.assign({}, settings(), patch || {});
      try { localStorage.setItem('fc_pro_helper_settings_v2', JSON.stringify(next)); } catch (e) {}
      storagePut('settings', Object.assign({ key: 'main' }, next));
      return next;
    }
    function rowsPerPage() {
      var n = Number(settings().rowsPerPage || 20);
      return [10, 20, 50, 100].indexOf(n) >= 0 ? n : 20;
    }

    var cachedAxiosVm = null, axiosMissAt = 0;
    function findAxiosVm(force) {
      // Cached: the uncached scan walks every DOM node, and it ran
      // once per application detail fetch during bulk check.
      if (cachedAxiosVm && cachedAxiosVm.$axios && typeof cachedAxiosVm.$axios.get === 'function'
        && (!cachedAxiosVm.$el || cachedAxiosVm.$el.isConnected !== false)) return cachedAxiosVm;
      cachedAxiosVm = null;
      if (!force && axiosMissAt && Date.now() - axiosMissAt < 1000) return null;
      var form = findFormVm(force); if (form) { cachedAxiosVm = form; return form; }
      var seen = [];
      function check(vm, depth) {
        if (!vm || depth > 4 || seen.indexOf(vm) >= 0) return null;
        seen.push(vm);
        if (vm.$axios && typeof vm.$axios.get === 'function') return vm;
        var rel = [vm.$parent, vm.$root].concat(vm.$children || []);
        for (var i = 0; i < rel.length; i++) { var f = check(rel[i], depth + 1); if (f) return f; }
        return null;
      }
      try {
        var nodes = document.querySelectorAll('*');
        for (var i = 0; i < nodes.length; i++) {
          if (nodes[i].closest && nodes[i].closest('#fc-floating-root,#fc-helper-root')) continue;
          var found = check(nodes[i].__vue__, 0);
          if (found) { cachedAxiosVm = found; axiosMissAt = 0; return found; }
        }
      } catch (e) {}
      axiosMissAt = Date.now();
      return null;
    }
    function currentListParams(vm) {
      var params = {};
      try {
        if (vm) {
          if (vm.search) params.search = vm.search;
          if (vm.verifiedFilter !== undefined && vm.verifiedFilter !== null && vm.verifiedFilter !== '') params.verified = vm.verifiedFilter;
          if (vm.enumeratorId) params.enumerator_id = vm.enumeratorId;
          if (vm.$route && vm.$route.query) {
            ['search', 'verified', 'enumerator_id', 'migrate_source'].forEach(function (k) {
              if (vm.$route.query[k]) params[k] = vm.$route.query[k];
            });
          }
        }
      } catch (e) {}
      return params;
    }
    async function fetchListPage(kind, page, perPage, extra) {
      var vm = findAxiosVm(true);
      if (!vm) throw new Error('Site login/session not found on this page.');
      var pageNow = currentPage();
      var inherited = (pageNow.kind === 'list' && pageNow.listKind === kind) ? currentListParams(vm) : {};
      var params = Object.assign({}, inherited, extra || {}, { page: page || 1, per_page: perPage || rowsPerPage() });
      var endpoint = listEndpoint(kind);
      if (!endpoint) throw new Error('Unknown list type: ' + kind);
      var res;
      try { res = await vm.$axios.get(apiUrl(vm, endpoint), { params: params, timeout: 60000 }); }
      catch (e) {
        if (e && e.response && e.response.status === 429) {
          var wait = Math.min(10000, Math.max(1000, Number(e.response.headers && e.response.headers['retry-after'] || 2) * 1000));
          await new Promise(function(r){ setTimeout(r, wait); });
          res = await vm.$axios.get(apiUrl(vm, endpoint), { params: params, timeout: 60000 });
        } else throw e;
      }
      return normalizeListResponse(res && res.data, kind);
    }
    async function fetchWholeList(kind, maxPages) {
      var cap = Math.min(Number(maxPages || 100), 100);
      var first = await fetchListPage(kind, 1, 50);
      var pages = Math.min(cap, Math.ceil((first.total || first.rows.length) / 50) || 1);
      var byPage = [first.rows], nextPage = 2, loadedPages = 1, failure = null;
      async function pageWorker() {
        while (!failure && !helperState.stop && nextPage <= pages) {
          var page = nextPage++;
          try {
            var next = await fetchListPage(kind, page, 50);
            byPage[page - 1] = next.rows;
          } catch (e) { failure = e; return; }
          loadedPages++;
          helperState.progress = 'Loading list page ' + loadedPages + '/' + pages;
          updateProgressText();
        }
      }
      await Promise.all([pageWorker(), pageWorker(), pageWorker(), pageWorker()]);
      if (failure) throw failure;
      var rows = [], seenRow = {};
      byPage.forEach(function (r) { (r || []).forEach(function(row){ if (!seenRow[row.key]) { seenRow[row.key]=1; rows.push(row); } }); });
      return { rows: rows, total: first.total, capped: pages >= cap && first.total > rows.length };
    }

    function fieldMap(app) {
      var map = {};
      var sources = [app, app && app.head, app && app.application, app && app.full_form_dump && app.full_form_dump.head_data];
      function fieldId(f) {
        if (!f || typeof f !== 'object') return undefined;
        var nested = f.variable || f.allow_addi_field || f.additional_field || f.field || f.question;
        return f.field_id || f.question_id || f.variable_id || f.additional_field_id
          || f.allowance_program_additional_field_id || f.allow_addi_field_id
          || (nested && nested.id) || f.id || f.name || f.key;
      }
      function fieldValue(f) {
        if (!f || typeof f !== 'object') return f;
        if (f.sub_variables !== undefined) return f.sub_variables;
        if (f.sub_variable_ids !== undefined) return f.sub_variable_ids;
        if (f.sub_variable_id !== undefined) return f.sub_variable_id;
        if (f.selected_option_ids !== undefined) return f.selected_option_ids;
        if (f.selected_option_id !== undefined) return f.selected_option_id;
        if (f.allowance_program_additional_field_values_id !== undefined) return f.allowance_program_additional_field_values_id;
        if (f.additional_field_values_id !== undefined) return f.additional_field_values_id;
        if (f.allow_addi_field_value_id !== undefined) return f.allow_addi_field_value_id;
        if (f.pivot && f.pivot.value !== undefined) return f.pivot.value;
        if (f.value !== undefined) return f.value;
        if (f.value_bn !== undefined || f.value_en !== undefined) return f.value_bn || f.value_en;
        return f;
      }
      sources.forEach(function (src) {
        if (!src || typeof src !== 'object') return;
        ['form_fields', 'fields', 'allowance_values', 'pmt_values', 'program_fields', 'pmt_answers',
         'eligibility_info', 'subvariable', 'subvariables', 'allow_addi_field_value',
         'allow_addi_fields', 'unique_additional_fields'].forEach(function (name) {
        var arr = src[name];
        if (Array.isArray(arr)) arr.forEach(function (f) {
          if (!f || typeof f !== 'object') return;
          // EligibilityInfoList shape: selected sub-variable rows
          // grouped by parent question, or header + values rows.
          var parentObj = f.parent && typeof f.parent === 'object' ? f.parent : null;
          var headerObj = f.header && typeof f.header === 'object' ? f.header : null;
          var groupId = parentObj ? (parentObj.id != null ? parentObj.id : parentObj.variable_id)
            : (headerObj ? headerObj.id : null);
          if (groupId != null && groupId !== '') {
            var groupKey = String(groupId);
            var groupVals = Array.isArray(f.values) ? f.values.map(function (v) {
              return v && typeof v === 'object' ? (v.id != null ? v.id : (v.value != null ? v.value : v)) : v;
            }) : [f.id != null ? f.id : fieldValue(f)];
            if (!Array.isArray(map[groupKey])) map[groupKey] = map[groupKey] == null ? [] : [map[groupKey]];
            groupVals.forEach(function (v) { if (map[groupKey].indexOf(v) < 0) map[groupKey].push(v); });
            return;
          }
          var id = fieldId(f);
          if (id !== undefined && id !== null && id !== '') map[String(id)] = fieldValue(f);
          if (f.name) map[String(f.name)] = fieldValue(f);
        });
        else if (arr && typeof arr === 'object') Object.keys(arr).forEach(function (k) { map[k] = arr[k]; });
        });
        if (src.form_defaults && src.form_defaults.pmt && typeof src.form_defaults.pmt === 'object') {
          Object.keys(src.form_defaults.pmt).forEach(function (k) { map[k] = src.form_defaults.pmt[k]; });
        }
        if (src.form_defaults && src.form_defaults.program_fields && typeof src.form_defaults.program_fields === 'object') {
          Object.keys(src.form_defaults.program_fields).forEach(function (k) { map[k] = src.form_defaults.program_fields[k]; });
        }
      });
      if (app && app.form_defaults && app.form_defaults.pmt && typeof app.form_defaults.pmt === 'object') {
        Object.keys(app.form_defaults.pmt).forEach(function (k) { map[k] = app.form_defaults.pmt[k]; });
      }
      if (app && app.form_defaults && app.form_defaults.program_fields && typeof app.form_defaults.program_fields === 'object') {
        Object.keys(app.form_defaults.program_fields).forEach(function (k) { map[k] = app.form_defaults.program_fields[k]; });
      }
      // Visible Household PMT picks on the head record are the
      // editable source of truth (v4.9.203) — they win over a stale
      // form_defaults.pmt copy in current-family/JSON audits.
      var headPicks = (app && app.head && typeof app.head === 'object') ? app.head : null;
      if (headPicks) {
        [['pmt_water', '40'], ['pmt_latrine', '41'], ['pmt_electricity', '567'], ['pmt_fuel', '548'],
         ['pmt_ownership', '571'], ['pmt_assets', '47'], ['pmt_occupation', '22'],
         ['pmt_kitchen', '36'], ['pmt_dining', '33'], ['pmt_land', '25'], ['pmt_roof', '393'],
         ['pmt_floor', '536'], ['pmt_wall', '30'], ['pmt_lpg', '579'], ['pmt_diesel', '595'],
         ['pmt_remittance', '29'], ['no_of_room', '500']].forEach(function (pair) {
          var v = headPicks[pair[0]];
          if (v !== undefined && v !== null && String(v).trim() !== '') map[pair[1]] = v;
        });
        // Q22 has no default: an explicitly blank head pick means
        // unanswered, so a stale form_defaults.pmt 22 (e.g. a derived
        // 402 left after agriculture was removed) must not mask it.
        if (Object.prototype.hasOwnProperty.call(headPicks, 'pmt_occupation')
          && (headPicks.pmt_occupation === undefined || headPicks.pmt_occupation === null
            || String(headPicks.pmt_occupation).trim() === '')) {
          map['22'] = '';
        }
      }
      return map;
    }
    // PMT answers store the selected child option id, not the
    // printed value: Q1 household size 3 is option 444, Q500 rooms
    // 1 is option 501 (PMT_AND_PROGRAM_FIELDS.md ground truth).
    // Reading the raw id as a count made every applied family
    // "mismatch" (444 !== 3) and every score 91.
    var PMT_COUNT_OPTIONS = {
      '1': { 442: 1, 443: 2, 444: 3, 445: 4, 446: 5, 521: 6, 522: 7, 523: 8, 524: 9, 525: 10 },
      '7': { 329: 0, 330: 1, 331: 2, 332: 3, 333: 4, 526: 5, 527: 6, 528: 7 },
      '500': { 501: 1, 502: 2, 503: 3, 504: 4, 505: 5, 506: 6, 507: 7, 508: 8, 509: 9, 510: 10,
        511: 11, 512: 12, 513: 13, 514: 14, 515: 15, 516: 16, 517: 17, 518: 18, 519: 19, 520: 20 }
    };
    function fieldIdList(v) {
      if (v === undefined || v === null || v === '') return [];
      if (Array.isArray(v)) return v.reduce(function (acc, x) { return acc.concat(fieldIdList(x)); }, []);
      if (typeof v === 'object') {
        return fieldIdList(v.id !== undefined ? v.id
          : (v.value !== undefined ? v.value
            : (v.selected_option_id !== undefined ? v.selected_option_id
              : (v.name_bn !== undefined ? v.name_bn : v.name_en))));
      }
      var n = Number(String(v).replace(/[\u09E6-\u09EF]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }).trim());
      return Number.isFinite(n) ? [n] : [];
    }
    function pmtCountValue(qid, v, maxRaw) {
      var ids = fieldIdList(v);
      if (!ids.length) return 0;
      var map = PMT_COUNT_OPTIONS[qid] || {};
      if (map[ids[0]] !== undefined) return map[ids[0]];
      // Some JSON exports store the plain count instead of the
      // option id; accept only a plausible small count.
      return ids[0] >= 1 && ids[0] <= (maxRaw || 30) ? ids[0] : 0;
    }
    function declaredMemberCount(head, app, fields) {
      var keys = ['household_size', 'family_member_count', 'member_count', 'members_count'];
      var raw = pick(head, keys) || pick(app, keys)
        || pick(app && app.application, keys) || pick(app && app.applicant, keys);
      var explicit = pmtCountValue('1', raw, 50);
      if (explicit) return explicit;
      return pmtCountValue('1', fields['1'], 30);
    }

    /* PMT Score (calculated) (helper-v47): exact formula proven
     * 267/267: round(871 + selected PMT option scores
     * - 7*(household_size/rooms)). Shown in Helper rows/detail
     * beside the official Server Score. The former PMT Formula
     * Test section/summary/copy/export and old candidate
     * comparison were removed in v4.9.306. */
    var PMT_OPTION_SCORES = {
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
    var PMT_SCORED_QIDS = ['530', '1', '7', '12', '14', '18', '36', '33', '393', '41', '25', '29', '22', '47'];
    function pmtRound3(n) { return Number(Number(n).toFixed(3)); }
    function pmtCalculatedFromPayload(payload) {
      var unavailable = function (reason, extra) {
        return Object.assign({ available: false, reason: reason, score: null,
          serverScore: null, difference: null, match: null }, extra || {});
      };
      if (!payload || typeof payload !== 'object') return unavailable('PMT স্কোর (হিসাব করা) পাওয়া যায়নি: আবেদনের তথ্য নেই।');
      var app = (payload.application && typeof payload.application === 'object') ? payload.application
        : ((payload.data && payload.data.application) || payload);
      var server = serverScoreFrom(payload);
      var serverScore = server ? server.value : null;
      // (helper-v68) Current-panel check: the panel sends its
      // own PMT calculation (same as the PMT pill, derived
      // Q1/Q7/Q12/Q14 from current members/head included).
      // That is the source here — saved subvariables alone
      // falsely reported PMT — / missing Q1,7,12,14 while the
      // pill showed a score. Exact missing = truly unanswered
      // manual picks from the panel calculation only.
      var panelCalc497 = payload.panel_pmt_calculated;
      if (panelCalc497 && typeof panelCalc497 === 'object') {
        var panelScore497 = Number(panelCalc497.score);
        if (panelCalc497.complete && isFinite(panelScore497)) {
          return {
            available: true, reason: '',
            raw: panelCalc497.raw == null ? null : Number(panelCalc497.raw),
            houseSize: Number(panelCalc497.householdSize) || null,
            rooms: Number(panelCalc497.rooms) || null,
            score: panelScore497,
            exact: panelCalc497.exact == null
              ? panelScore497 : Number(panelCalc497.exact),
            serverScore: serverScore,
            difference: serverScore == null
              ? null : serverScore - panelScore497,
            match: serverScore == null
              ? null : panelScore497 === serverScore,
            selectedCount: panelCalc497.selected
              ? Object.keys(panelCalc497.selected).length : 0,
            source: 'panel'
          };
        }
        var panelMissing497 = Array.isArray(panelCalc497.missing)
          && panelCalc497.missing.length
          ? panelCalc497.missing
          : (panelCalc497.missingIds || []).map(function (q) {
              return 'Q' + q;
            });
        return unavailable(
          'PMT স্কোর (হিসাব করা) পাওয়া যায়নি: বর্তমান প্যানেলে উত্তর নেই'
          + (panelMissing497.length
            ? ' — ' + panelMissing497.join(', ') : '') + '.',
          { serverScore: serverScore,
            missing: panelCalc497.missingIds || [] });
      }
      // Selected option scores: exact saved subvariable objects win
      // (each carries its own score); ID-only shapes fall back to
      // the known non-zero score table (unlisted option = 0).
      var byQid = {}; // qid -> [{id, score|null}]
      var addSel = function (qid, id, score) {
        qid = String(qid); id = Number(id);
        if (!qid || !isFinite(id)) return;
        if (!byQid[qid]) byQid[qid] = [];
        if (byQid[qid].some(function (x) { return x.id === id; })) return;
        // Single-select questions keep one exact option; duplicate
        // conflicting IDs from slim/rich shapes must not both score.
        if (qid !== '47' && byQid[qid].length) return;
        byQid[qid].push({ id: id, score: (score === undefined || score === null || score === '' || !isFinite(Number(score))) ? null : Number(score) });
      };
      var containers = [app, payload, payload.data, app && app.head, payload.head].filter(function (c) { return c && typeof c === 'object'; });
      containers.forEach(function (c) {
        ['subvariable', 'subvariables', 'selected_subvariables'].forEach(function (name) {
          if (!Array.isArray(c[name])) return;
          c[name].forEach(function (o) {
            if (!o || typeof o !== 'object') return;
            var qid = o.variable_id != null ? o.variable_id
              : (o.parent && o.parent.id != null ? o.parent.id : o.question_id);
            if (qid != null) addSel(qid, o.id, o.score);
          });
        });
        ['pmt_values', 'eligibility_info', 'application_pmt', 'pmt_answers'].forEach(function (name) {
          if (!Array.isArray(c[name])) return;
          c[name].forEach(function (o) {
            if (!o || typeof o !== 'object') return;
            var qid = o.variable_id != null ? o.variable_id : o.question_id;
            if (qid == null) return;
            var ids = o.sub_variable_ids != null ? o.sub_variable_ids
              : (o.sub_variables != null ? o.sub_variables
              : (o.answers != null ? o.answers : o.selected_option_ids));
            fieldIdList(ids).forEach(function (id) {
              var score = null;
              if (Array.isArray(o.answers)) {
                var hit = o.answers.find(function (a) { return a && Number(a.id) === id; });
                if (hit && hit.score !== undefined) score = hit.score;
              }
              addSel(qid, id, score);
            });
          });
        });
      });
      var fields = {};
      try { fields = fieldMap(payload) || {}; } catch (e) { fields = {}; }
      PMT_SCORED_QIDS.concat(['500']).forEach(function (qid) {
        if (byQid[qid] && byQid[qid].length) return;
        fieldIdList(fields[qid]).forEach(function (id) { addSel(qid, id, null); });
      });
      // Head PMT picks (panel/current-family shape).
      var head = (payload.head && typeof payload.head === 'object') ? payload.head : {};
      [['pmt_kitchen', '36'], ['pmt_dining', '33'], ['pmt_land', '25'], ['pmt_roof', '393'],
       ['pmt_latrine', '41'], ['pmt_remittance', '29'], ['pmt_occupation', '22'], ['no_of_room', '500']]
        .forEach(function (pair) {
          if (byQid[pair[1]] && byQid[pair[1]].length) return;
          fieldIdList(head[pair[0]]).forEach(function (id) { addSel(pair[1], id, null); });
        });
      if ((!byQid['47'] || !byQid['47'].length) && Array.isArray(head.pmt_assets)) {
        head.pmt_assets.forEach(function (id) { addSel('47', id, null); });
        if (!head.pmt_assets.length && head.pmt_assets_explicit === true) byQid['47'] = [];
      }
      var selectedQids = Object.keys(byQid).filter(function (q) { return byQid[q].length; });
      if (!selectedQids.length) {
        return unavailable('PMT স্কোর (হিসাব করা) পাওয়া যায়নি: এই রেকর্ডে সংরক্ষিত PMT উত্তর নেই।', { serverScore: serverScore });
      }
      // Location Q530 may only exist as location_type_id (1 rural
      // scores 0; 2/3 town scores 12).
      if (!byQid['530'] || !byQid['530'].length) {
        var locType = Number(pick(app, ['location_type_id']) || pick(head, ['location_type_id'])
          || (payload.form_defaults && payload.form_defaults.area_type_id) || 0);
        if (locType === 1) byQid['530'] = [{ id: 534, score: 0 }];
        else if (locType === 2 || locType === 3) byQid['530'] = [{ id: 531, score: 12 }];
      }
      // Q18 spouse education and Q47 assets may legitimately be
      // absent (no spouse / owns nothing) and then score 0; every
      // other scored question must be present or the raw sum would
      // silently under-count.
      var missing = PMT_SCORED_QIDS.filter(function (qid) {
        return qid !== '18' && qid !== '47' && !(byQid[qid] && byQid[qid].length);
      });
      if (missing.length) {
        return unavailable('PMT স্কোর (হিসাব করা) পাওয়া যায়নি: সংরক্ষিত PMT উত্তর নেই, প্রশ্ন '
          + missing.join(', ') + '.', { serverScore: serverScore, missing: missing });
      }
      var raw = 0, selectedCount = 0;
      PMT_SCORED_QIDS.forEach(function (qid) {
        (byQid[qid] || []).forEach(function (sel) {
          selectedCount++;
          // Exact option ID table wins over any saved score field.
          raw += (PMT_OPTION_SCORES[qid] && PMT_OPTION_SCORES[qid][sel.id]) || 0;
        });
      });
      var houseSize = Number(pick(app, ['house_size']) || pick(head, ['house_size']) || 0)
        || pmtCountValue('1', byQid['1'] && byQid['1'][0] && byQid['1'][0].id, 30)
        || declaredMemberCount(head, app, fields);
      var rooms = pmtCountValue('500', byQid['500'] && byQid['500'][0] && byQid['500'][0].id, 20)
        || pmtCountValue('500', pick(app, ['no_of_room']) || pick(head, ['no_of_room', 'rooms']), 20);
      if (!houseSize) {
        return unavailable('PMT স্কোর (হিসাব করা) পাওয়া যায়নি: খানার সদস্য সংখ্যা নেই।', { serverScore: serverScore, raw: raw });
      }
      if (!rooms) {
        return unavailable('PMT স্কোর (হিসাব করা) পাওয়া যায়নি: ঘরের সংখ্যা (Q500) নেই।', { serverScore: serverScore, raw: raw, houseSize: houseSize });
      }
      var exact = pmtRound3(871 + raw - 7 * houseSize / rooms);
      var score = Math.round(exact);
      return {
        available: true, reason: '', raw: raw, houseSize: houseSize,
        rooms: rooms, score: score, exact: exact,
        serverScore: serverScore,
        difference: serverScore == null ? null : serverScore - score,
        match: serverScore == null ? null : score === serverScore,
        selectedCount: selectedCount
      };
    }
    function pmtCalculatedText(calc) {
      if (!calc) return 'PMT স্কোর (হিসাব করা) পাওয়া যায়নি: এখনো যাচাই হয়নি।';
      if (!calc.available) return calc.reason;
      var text = 'PMT স্কোর (হিসাব করা): ' + calc.score;
      if (calc.serverScore == null) return text;
      return text + ' · সার্ভার স্কোর: ' + calc.serverScore + ' · '
        + (calc.match ? 'মিলেছে ✓'
          : 'পার্থক্য ' + (calc.difference > 0 ? '+' : '')
            + calc.difference + ' (সার্ভার − হিসাব করা)');
    }

    var AUDIT_DOB_KEYS = ['date_of_birth', 'dob', 'birth_date', 'dateOfBirth',
      'birthDate', 'birthdate', 'date_birth', 'born_at', 'member_dob',
      'applicant_dob', 'head_dob', 'dob_date', 'birth_day'];
    var AUDIT_PERSON_NEST_KEYS = ['member', 'person', 'family_member',
      'beneficiary', 'applicant', 'head', 'details', 'identity',
      'verification', 'nid_info', 'brn_info', 'source_member',
      'self_member_source', 'member_data', 'person_data'];
    function auditDobDisplay(value) {
      if (value == null) return '';
      if (typeof value === 'object') {
        try { return JSON.stringify(value); } catch (e) { return ''; }
      }
      return String(value).trim();
    }
    function parseDobValue(value) {
      if (Array.isArray(value)) {
        if (value.length !== 3) return '';
        var nums = value.map(function (v) {
          return Number(String(v == null ? '' : v)
            .replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); })
            .replace(/\D/g, ''));
        });
        if (nums.some(function (n) { return !isFinite(n) || !n; })) return '';
        if (String(nums[0]).length === 4) return parseDobValue(nums[0] + '-' + nums[1] + '-' + nums[2]);
        return parseDobValue(nums[2] + '-' + nums[1] + '-' + nums[0]);
      }
      if (value && typeof value === 'object') {
        var nested = pick(value, AUDIT_DOB_KEYS.concat(['date', 'value', 'iso', 'text']));
        if (nested !== '') return parseDobValue(nested);
        var oy = pick(value, ['year', 'birth_year', 'yyyy']);
        var om = pick(value, ['month', 'birth_month', 'mm']);
        var od = pick(value, ['day', 'birth_day_of_month', 'dd', 'date_day']);
        if (oy !== '' && om !== '' && od !== '') {
          return parseDobValue(String(oy) + '-' + String(om) + '-' + String(od));
        }
        return '';
      }
      if (typeof value === 'number' && isFinite(value) && value > 100000000) {
        var stamp = new Date(value < 10000000000 ? value * 1000 : value);
        if (!isNaN(stamp.getTime())) {
          return stamp.getUTCFullYear() + '-'
            + String(stamp.getUTCMonth() + 1).padStart(2, '0') + '-'
            + String(stamp.getUTCDate()).padStart(2, '0');
        }
        return '';
      }
      var raw = String(value == null ? '' : value).replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }).trim();
      if (!raw) return '';
      var monthNames = { jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3,
        apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
        aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10,
        nov: 11, november: 11, dec: 12, december: 12,
        'জানুয়ারি': 1, 'জানুয়ারি': 1, 'ফেব্রুয়ারি': 2, 'ফেব্রুয়ারি': 2,
        'মার্চ': 3, 'এপ্রিল': 4, 'মে': 5, 'জুন': 6, 'জুলাই': 7,
        'আগস্ট': 8, 'সেপ্টেম্বর': 9, 'অক্টোবর': 10, 'নভেম্বর': 11, 'ডিসেম্বর': 12 };
      var named = raw.replace(/,/g, ' ').replace(/\s+/g, ' ')
        .replace(/(\d{1,2})(st|nd|rd|th)\b/gi, '$1');
      var namedParts = named.split(/[\s\-\/.]+/).filter(Boolean);
      if (namedParts.length === 3) {
        var monthAt = namedParts.findIndex(function (part) {
          return monthNames[part.toLowerCase()] || monthNames[part];
        });
        if (monthAt >= 0) {
          var monthNo = monthNames[namedParts[monthAt].toLowerCase()] || monthNames[namedParts[monthAt]];
          var rest = namedParts.filter(function (_, i) { return i !== monthAt; });
          var yearPart = rest.find(function (part) { return /^\d{4}$/.test(part); });
          var dayPart = rest.find(function (part) { return part !== yearPart && /^\d{1,2}$/.test(part); });
          if (yearPart && dayPart) raw = yearPart + '-' + monthNo + '-' + dayPart;
        }
      }
      var m = raw.match(/^(\d{1,2})-(\d{1,2})\s*\[([A-Za-z]{3,9})\]\s*-\s*(\d{4})$/);
      var y, mo, d;
      if (m) {
        d = +m[1]; mo = +m[2]; y = +m[4];
        var bracketMonth = monthNames[m[3].slice(0, 3).toLowerCase()];
        if (bracketMonth !== mo) return '';
      }
      else if ((m = raw.match(/^(\d{4})[-\/.\s](\d{1,2})[-\/.\s](\d{1,2})(?:[T ].*)?$/))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
      else if ((m = raw.match(/^(\d{1,2})[-\/.\s](\d{1,2})[-\/.\s](\d{4})(?:[T ].*)?$/))) { d = +m[1]; mo = +m[2]; y = +m[3]; }
      else if ((m = raw.match(/^(\d{4})(\d{2})(\d{2})$/)) && +m[2] >= 1 && +m[2] <= 12) { y = +m[1]; mo = +m[2]; d = +m[3]; }
      else if ((m = raw.match(/^(\d{2})(\d{2})(\d{4})$/))) { d = +m[1]; mo = +m[2]; y = +m[3]; }
      else return '';
      var date = new Date(Date.UTC(y, mo - 1, d));
      if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return '';
      return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    }
    function flattenAuditPerson(person) {
      var out = {};
      if (!person || typeof person !== 'object' || Array.isArray(person)) return out;
      function merge(src) {
        if (!src || typeof src !== 'object' || Array.isArray(src)) return;
        Object.keys(src).forEach(function (k) {
          if (src[k] !== undefined && src[k] !== null && src[k] !== '') out[k] = src[k];
        });
      }
      function personIdentity(src) {
        return digits(pick(src, ['nid_or_brn', 'nid', 'brn', 'brn_id',
          'verification_number', 'identity_number']));
      }
      function personName(src) {
        return String(pick(src, ['name_en', 'name_bn', 'name']) || '')
          .normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
      }
      AUDIT_PERSON_NEST_KEYS.forEach(function (key) {
        var nested = person[key];
        if (!nested || typeof nested !== 'object' || Array.isArray(nested)) return;
        // (helper-v48) A nested head/applicant/source object is
        // only this person when identity/name do not contradict
        // the row itself; otherwise its profession (or any field)
        // belongs to somebody else and must not leak in.
        var topId = personIdentity(person), nestedId = personIdentity(nested);
        var topName = personName(person), nestedName = personName(nested);
        if (topId && nestedId && topId !== nestedId) return;
        if (!topId && topName && nestedName && topName !== nestedName) return;
        merge(nested);
      });
      merge(person);
      // A blank top-level DOB must not hide a nested DOB; merge()
      // already keeps non-empty nested values. If the top level
      // carries only an alias, expose every canonical key too.
      var dob = pick(out, AUDIT_DOB_KEYS);
      if (dob !== '') { out.date_of_birth = dob; out.dob = dob; }
      return out;
    }
    function auditDobRaw(person) {
      if (!person || typeof person !== 'object') return '';
      if (person._dobRaw !== undefined && person._dobRaw !== null && person._dobRaw !== '') {
        return person._dobRaw;
      }
      return pick(flattenAuditPerson(person), AUDIT_DOB_KEYS);
    }
    function auditDobInfo(personOrValue) {
      var raw = (personOrValue && typeof personOrValue === 'object'
        && !Array.isArray(personOrValue)
        && !(personOrValue instanceof Date))
        ? auditDobRaw(personOrValue) : personOrValue;
      var display = auditDobDisplay(raw);
      if (!display) return { status: 'missing', raw: '', display: '', iso: '', year: '' };
      var iso = parseDobValue(raw);
      var normalized = display.replace(/[০-৯]/g, function (d) {
        return '০১২৩৪৫৬৭৮৯'.indexOf(d);
      });
      var yearMatch = normalized.match(/(?:^|\D)((?:19|20)\d{2})(?:\D|$)/);
      var year = iso ? iso.slice(0, 4) : (yearMatch ? yearMatch[1] : '');
      if (!iso) {
        // A plausible year-only DOB proves the ID prefix year,
        // while the general DOB finding still reports it as
        // incomplete/invalid below.
        if (/^(?:19|20)\d{2}$/.test(normalized.trim())) {
          var onlyYear = Number(normalized.trim());
          if (onlyYear >= 1900 && onlyYear <= new Date().getFullYear()) {
            return { status: 'year', raw: raw, display: display, iso: '', year: String(onlyYear) };
          }
        }
        return { status: 'invalid', raw: raw, display: display, iso: '', year: year };
      }
      var parts = iso.split('-').map(Number);
      var now = new Date();
      var todayIso = now.getFullYear() + '-'
        + String(now.getMonth() + 1).padStart(2, '0') + '-'
        + String(now.getDate()).padStart(2, '0');
      if (parts[0] < 1900 || iso > todayIso || now.getFullYear() - parts[0] > 120) {
        return { status: 'invalid', raw: raw, display: display, iso: iso, year: year };
      }
      return { status: 'valid', raw: raw, display: display, iso: iso, year: year };
    }
    function ageFromDob(dob) {
      var iso = parseDobValue(dob);
      if (!iso) return null;
      var d = new Date(iso + 'T00:00:00Z');
      return (Date.now() - d.getTime()) / 31557600000;
    }
    function normalizeMobileValue(value) {
      var d = digits(value);
      if (/^8801\d{9}$/.test(d)) d = '0' + d.slice(3);
      return d;
    }
    function validId(v) {
      var d = digits(v);
      return (d.length === 10 && d[0] !== '0') || (d.length === 13 && d[0] !== '0') || (d.length === 17 && /^(19|20)/.test(d));
    }

    function severityLabel(sev) {
      return { high: 'High', medium: 'Medium', low: 'Low', advisory: 'Advisory' }[String(sev || '')] || String(sev || '');
    }
    // Previous JSON label-as-value validity (v4.9.201): old/short/full
    // labels audit to the same ids as numeric exports.
    var AUDIT_RELATION_IDS = { Father: 157, Mother: 158, Husband: 159, Son: 160, Daughter: 161,
      Grandfather: 173, Grandmother: 174, Brother: 175, Sister: 176, 'Father-in-law': 177,
      'Mother-in-law': 178, 'Brother-in-law': 179, 'Sister-in-law': 180, 'Son-in-law': 187,
      'Daughter-in-law': 182, Grandson: 183, Granddaughter: 184, Self: 260, 'Head/Self': 260,
      Wife: 186, 'Other Relative': 263, 'Paid Domestic Worker': 262, 'Non-Relative': 264,
      'Brother/Sister-in-law': 265 };
    var AUDIT_RELATION_BN = { 'পিতা': 'Father', 'মাতা': 'Mother', 'স্বামী': 'Husband', 'পুত্র': 'Son',
      'কন্যা': 'Daughter', 'দাদা': 'Grandfather', 'দাদী': 'Grandmother', 'ভাই': 'Brother', 'বোন': 'Sister',
      'শ্বশুর': 'Father-in-law', 'শাশুড়ি': 'Mother-in-law', 'শ্বাশুড়ি': 'Mother-in-law',
      'দেবর': 'Brother-in-law', 'ননদ': 'Sister-in-law', 'জামাতা': 'Son-in-law',
      'পুত্রবধূ': 'Daughter-in-law', 'পুত্রবধু': 'Daughter-in-law', 'ছেলের বউ': 'Daughter-in-law',
      'নাতি': 'Grandson', 'নাতনি': 'Granddaughter', 'নাতিন': 'Granddaughter', 'স্ত্রী': 'Wife',
      'অন্যান্য': 'Other Relative', 'অন্যান্য আত্মীয়': 'Other Relative',
      'বেতনভুক্ত গৃহকর্মী': 'Paid Domestic Worker', 'অনাত্মীয়': 'Non-Relative',
      'নিজ': 'Self', 'নজি': 'Self', 'শ্যালক': 'Brother/Sister-in-law', 'শ্যালিকা': 'Brother/Sister-in-law', 'শ্যালক/শ্যালিকা': 'Brother/Sister-in-law' };
    var AUDIT_OPTION_LABELS = {
      education: [[88,'নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি / Illiterate','নিরক্ষর',"Didn't study","নিরক্ষর / Didn't study"],[188,'প্লে / নার্সারি / কেজি / প্রাক-প্রাথমিক / Pre-Primary','প্রাক-প্রাথমিক'],[189,'১ম শ্রেণির শিক্ষার্থী / Class 1'],[190,'১ম–৪র্থ শ্রেণি পাশ / Class 1-4'],[191,'৫ম/পিইসি/ইবতেদায়ী / Class 5/PSC/Ebtedayi','৫ম'],[192,'৬ষ্ঠ–৭ম / Class 6-7'],[89,'অষ্টম শ্রেণি / জেএসসি / জেডিসি / JSC','অষ্টম'],[193,'৯ম / Class 9'],[90,'এসএসসি / দাখিল / ও-লেভেল / SSC','এসএসসি / SSC'],[91,'এইচএসসি / আলিম / এ-লেভেল / HSC','এইচএসসি / HSC'],[92,'স্নাতক (সম্মান) / Graduate','স্নাতক / Graduate'],[93,'স্নাতকোত্তর / কামিল / Post Graduate','স্নাতকোত্তর / Post Graduate']],
      livelihood: [[210,'কৃষিকাজ (শস্য/মৎস্য/প্রাণি/বন) / Agriculture','কৃষিকাজ'],[211,'ব্যবসা / Business'],[212,'বেসরকারি চাকরি / Private Job'],[213,'সরকারি চাকরি / Govt Job'],[214,'কৃষি/অকৃষি দিনমজুর / Agricultural/Non-Agricultural Day Laborer','দিনমজুর / Day Laborer'],[215,'গার্মেন্টস কর্মী / Garment Worker'],[216,'রিকশা/ভ্যানচালক / Rickshaw/Van Driver'],[217,'পরিবহন শ্রমিক / Transport Worker'],[218,'হোটেল/রেস্টুরেন্ট কর্মী / Hotel/Restaurant Worker'],[219,'গৃহকর্মী / Domestic Worker'],[220,'ছাত্র/ছাত্রী / Student'],[221,'শিক্ষানবিশ / Apprentice'],[222,'বেকার / Unemployed'],[223,'অবসরপ্রাপ্ত/পেনশনভোগী / Retired/Pensioner','অবসরপ্রাপ্ত / Retired'],[224,'বয়স্ক/অক্ষম/অসুস্থ / Elderly/Disabled/Sick'],[225,'গৃহিণী / Homemaker','গৃহীনি','গৃহিনী','Housewife','House Wife','house-wife'],[275,'প্রযোজ্য নয়(শিশুদের ক্ষেত্রে) / Not Applicable (child)','প্রযোজ্য নয় / Not Applicable','প্রযোজ্য নয় / Not Applicable'],[226,'অন্যান্য / Others']],
      profession: [[109,'শ্রমজীবী / Laborer'],[181,'গৃহীনি / House Wife','গৃহিণী / Housewife','গৃহিনী','Homemaker','house-wife'],[150,'দিনমজুর / Day Laborer'],[151,'কৃষিকাজ / Farmer'],[149,'ব্যবসা / Business'],[107,'চাকুরি / Service'],[106,'শিক্ষার্থী / Student'],[108,'কর্মহীন / Unemployed'],[110,'অন্যান্য / Others']],
      marital: [[101,'বিবাহিত / Married'],[102,'অবিবাহিত / Unmarried'],[103,'বিধবা / Widow'],[104,'স্বামী নিগৃহীতা / Separated'],[244,'তালাকপ্রাপ্ত / Divorced'],[245,'দাম্পত্য বিচ্ছিন্ন / Maritally Separated'],[276,'বিপত্নীক / Widower']],
      cards: [[162,'সমাজসেবা ভাতা কার্ড  (বয়স্ক, বিধবা, প্রতিবন্ধী, গর্ভবতী, ইত্যাদি যে কোন প্রকার) / Social Welfare Allowance Card','Social Welfare Allowance (সমাজকল্যাণ ভাতা)'],[163,'ভিজিএফ/ভিজিডি / VGF / VGD'],[164,'রেশন কার্ড (যে কোন প্রকার) / Ration Card'],[165,'সার প্রদান কার্ড / Fertilizer Card'],[166,'টিসিবি কার্ড / TCB Card'],[167,'মুক্তিযোদ্ধা কার্ড (ভাতা) / Muktijoddha Card'],[168,'উপবৃত্তি কার্ড (শিক্ষা) / Scholarship Card'],[169,'প্রবাসী কল্যান কার্ড / Migrant Workers Welfare Card'],[170,'পেনশন কার্ড / Pension Card'],[171,'কৃষি কার্ড / Agriculture Card'],[172,'মৎস্যজীবী কার্ড / Fishermen Card']],
      mfs: [[679,'বিকাশ (Bkash)'],[680,'নগদ (Nagad)'],[681,'রকেট (Rocket)'],[682,'উপায় (Upay)','উপায় (Upay)'],[683,'এমক্যাশ (MCash)'],[684,'কোন হিসাব খোলা নাই (No Account)','কোনো হিসাব নেই (No Account)']],
      health: [[203,'কর্মক্ষম (Able-bodied)'],[204,'সম্পূর্ণ অক্ষম (Completely Disabled)'],[205,'আংশিক কর্মক্ষম (Partially Able-bodied)'],[206,'প্রতিবন্ধী (Person with Disability)']],
      disability: [[247,'শারীরিক প্রতিবন্ধিতা (Physical)'],[248,'দৃষ্টি প্রতিবন্ধিতা (Visual)'],[249,'শ্রবণ প্রতিবন্ধিতা (Hearing)'],[250,'বাক প্রতিবন্ধিতা (Speech)'],[251,'বুদ্ধি প্রতিবন্ধিতা (Intellectual)'],[252,'মানসিক প্রতিবন্ধিতা (Mental)'],[253,'অটিজম (Autism)'],[254,'শ্রবণ-দৃষ্টিপ্রতিবন্ধিতা (Deaf-blind)'],[255,'মস্তিষ্কের ক্ষতিজনিত (Cerebral palsy)'],[256,'বহুমাত্রিক (Multiple)'],[257,'ডাউন সিনড্রোম (Down Syndrome)'],[258,'অন্যান্য (Others)']],
      literacy: [[241,'পড়তে ও লিখতে পারেন (Read & write)','পড়তে ও লিখতে পারে (Read & write)'],[242,'শুধু পড়তে পারেন (Read only)','শুধু পড়তে পারে (Read only)'],[243,'কোনোটিই পারেন না (Cannot read or write)','পড়তে/লিখতে পারে না (Cannot read or write)']],
      cash: [[266,'খাদ্য ও পরিবারের ভরণপোষণ (Food and family subsistence)'],[267,'চিকিৎসা (নিজের বা পরিবারের সদস্যদের) (Medical — self or family)','চিকিৎসা (Medical — self or family)'],[268,'সন্তানের শিক্ষা (Children education)'],[269,'বাসস্থান নির্মান/মেরামত (Housing construction/repair)'],[270,'পোশাক/বস্ত্র/কাপড় ক্রয় (Clothing purchase)'],[271,'আয়বর্ধক কর্মসূচি (ক্ষুদ্র ব্যবসা+ হাঁস-মুরগি/গবাদি পশু পালন + সবজি বাগান + কৃষি উপকরণ ক্রয় ইত্যাদি) (Income generating activities)','আয়বর্ধক কর্মসূচি (Income generating activities)'],[272,'সঞ্চয় (Savings)'],[273,'ঋণ পরিশোধ (Loan repayment)'],[274,'অন্যান্য (উল্লেখ করুন) (Other — please specify)','অন্যান্য (Other — please specify)']]
    };
    function auditLabelKey(v) { return String(v == null ? '' : v).normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' '); }
    function auditOptionId(value, kind) {
      if (value === undefined || value === null || String(value).trim() === '') return NaN;
      var raw = value && typeof value === 'object' ? (value.id != null ? value.id : (value.value != null ? value.value : (value.label || value.name || ''))) : value;
      if (/^\d+(\.\d+)?$/.test(String(raw).trim())) return Number(raw);
      var key = auditLabelKey(raw), rows = AUDIT_OPTION_LABELS[kind] || [];
      for (var i = 0; i < rows.length; i++) {
        for (var j = 1; j < rows[i].length; j++) {
          var label = String(rows[i][j]);
          var parts = [label].concat(label.split('/'), (label.match(/\(([^)]+)\)/g) || []).map(function (x) { return x.slice(1, -1); }), [label.replace(/\([^)]*\)/g, '').trim()]);
          if (parts.some(function (part) { return auditLabelKey(part) === key; })) return rows[i][0];
        }
      }
      return NaN;
    }

    // Teacher profession aliases (helper-v39): panel-only choices
    // audit as their valid website ids. Ambiguous Teacher/শিক্ষক
    // alone never guesses MPO/Government/Private.
    var AUDIT_PROFESSION_ALIASES = {
      mpo_teacher: { value: 'mpo_teacher', livelihood: 212, head: 107, gov: 0,
        labels: ['এমপিওভুক্ত শিক্ষক / MPO Teacher', 'এমপিওভুক্ত শিক্ষক', 'MPO Teacher'] },
      government_teacher: { value: 'government_teacher', livelihood: 213, head: 107, gov: 1,
        labels: ['সরকারি শিক্ষক / Government Teacher', 'সরকারি শিক্ষক', 'Government Teacher', 'Govt Teacher'] },
      private_non_mpo_teacher: { value: 'private_non_mpo_teacher', livelihood: 212, head: 107, gov: 0,
        labels: ['বেসরকারি (নন-এমপিও) শিক্ষক / Private (Non-MPO) Teacher',
          'বেসরকারি (নন-এমপিও) শিক্ষক', 'Private (Non-MPO) Teacher',
          'Private Teacher', 'Non-MPO Teacher'] }
    };
    function auditProfessionAlias(value) {
      var raw = value && typeof value === 'object'
        ? (value.value || value.id || value.label || value.name || '') : value;
      var text = String(raw == null ? '' : raw).normalize('NFC').trim();
      if (!text) return null;
      var key = text.toLowerCase().replace(/[\s-]+/g, '_');
      if (AUDIT_PROFESSION_ALIASES[key]) return AUDIT_PROFESSION_ALIASES[key];
      var keys = Object.keys(AUDIT_PROFESSION_ALIASES);
      for (var i = 0; i < keys.length; i++) {
        var def = AUDIT_PROFESSION_ALIASES[keys[i]];
        for (var j = 0; j < def.labels.length; j++) {
          if (auditLabelKey(def.labels[j]) === auditLabelKey(text)) return def;
        }
      }
      if (/non[-\s]?mpo|নন[-\s]?এমপিও|বেসরকারি.*শিক্ষক|private.*teacher|teacher.*private/i.test(text)) return AUDIT_PROFESSION_ALIASES.private_non_mpo_teacher;
      if (/এমপিওভুক্ত|এমপিও.*শিক্ষক|\bmpo\b.*teacher|teacher.*\bmpo\b/i.test(text)) return AUDIT_PROFESSION_ALIASES.mpo_teacher;
      if (/সরকারি.*শিক্ষক|government.*teacher|govt\.?.*teacher|teacher.*government/i.test(text)) return AUDIT_PROFESSION_ALIASES.government_teacher;
      return null;
    }

    function auditGenderName(value) {
      var raw = String(value && typeof value === 'object' ? (value.value || value.label || value.name || '') : (value == null ? '' : value)).normalize('NFC').trim();
      var key = raw.toLowerCase();
      if (key === 'female' || key === '2' || key === '24' || raw.indexOf('মহিলা') >= 0 || raw.indexOf('নারী') >= 0 || key.indexOf('female') >= 0) return 'Female';
      if (key === 'male' || key === '1' || key === '23' || raw.indexOf('পুরুষ') >= 0 || key.indexOf('male') >= 0) return 'Male';
      if (key === 'other' || key === '3' || key === '95' || raw.indexOf('হিজড়া') >= 0 || key.indexOf('other') >= 0 || key.indexOf('trans') >= 0) return 'Other';
      return '';
    }
    function siteGenderId(m) {
      var name = auditGenderName(pick(m, ['gender'])) || auditGenderName(pick(m, ['gender_id']));
      if (name === 'Male') return 23;
      if (name === 'Female') return 24;
      if (name === 'Other') return 95;
      return Number(pick(m, ['gender_id', 'gender'])) || 0;
    }
    function canonicalAuditRelation(value) {
      var rawValue = value && typeof value === 'object'
        ? (value.value || value.name || value.label || value.name_bn || value.name_en || value.relation || '')
        : value;
      var raw = String(rawValue == null ? '' : rawValue).normalize('NFC').trim();
      if (AUDIT_RELATION_IDS[raw]) return raw;
      if (AUDIT_RELATION_BN[raw]) return AUDIT_RELATION_BN[raw];
      var key = raw.toLowerCase().replace(/[_-]+/g, ' ').replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
      if (key.indexOf('পুত্রবধূ') >= 0 || key.indexOf('পুত্রবধু') >= 0 || key.indexOf('ছেলের বউ') >= 0
        || key.indexOf('putro bondhu') >= 0 || key.indexOf('putrobodhu') >= 0
        || key.indexOf('putro bodhu') >= 0 || key.indexOf('putra bodhu') >= 0
        || key === 'daughter in law') return 'Daughter-in-law';
      var names = Object.keys(AUDIT_RELATION_IDS).sort(function (a, b) { return b.length - a.length; });
      for (var i = 0; i < names.length; i++) {
        var vKey = names[i].toLowerCase().replace(/[_-]+/g, ' ');
        if (key === vKey || key.indexOf(vKey + ' ') === 0) return names[i];
      }
      var bns = Object.keys(AUDIT_RELATION_BN).sort(function (a, b) { return b.length - a.length; });
      for (var j = 0; j < bns.length; j++) if (key.indexOf(bns[j]) >= 0) return AUDIT_RELATION_BN[bns[j]];
      return raw;
    }
    function normalizeAuditMember(m, isHead) {
      var out = flattenAuditPerson(m || {});
      out.relation = canonicalAuditRelation(out.relation || out.relationship || out.relation_name || out.relation_bn || out.relation_en);
      var relId = AUDIT_RELATION_IDS[out.relation] || 0;
      out.relation_id = isHead ? 260 : (relId || Number(pick(out, ['relation_id', 'relationship_id']) || (out.relationship && out.relationship.id) || (out.relation && typeof out.relation === 'object' && out.relation.id) || 0));
      out.relationship_id = out.relation_id;
      var relGender = { Father: 23, Mother: 24, Husband: 23, Son: 23, Daughter: 24, Grandfather: 23,
        Grandmother: 24, Brother: 23, Sister: 24, 'Father-in-law': 23, 'Mother-in-law': 24,
        'Brother-in-law': 23, 'Sister-in-law': 24, 'Son-in-law': 23, 'Daughter-in-law': 24,
        Grandson: 23, Granddaughter: 24, Wife: 24 }[out.relation];
      // Keep the record's own gender: relation only fills a missing
      // gender, never overwrites it — otherwise a husband/wife
      // relation-vs-gender mismatch can never be detected.
      out.gender_id = siteGenderId(out) || (!isHead && relGender ? relGender : 0);
      var genderName = auditGenderName(out.gender) || auditGenderName(out.gender_id);
      if (genderName) out.gender = genderName;
      out.nid_or_brn = pick(out, ['nid_or_brn', 'nid', 'brn', 'brn_id', 'verification_number']);
      var rawDob = pick(out, AUDIT_DOB_KEYS);
      var dobInfo = auditDobInfo(rawDob);
      out._dobRaw = rawDob;
      out._dobYear = dobInfo.year || '';
      out.date_of_birth = dobInfo.iso || (typeof rawDob === 'string' || typeof rawDob === 'number' ? rawDob : '');
      out.dob = out.date_of_birth;
      out.education_id = auditOptionId(pick(out, ['education_id', 'education_status_id']), 'education');
      out.education_status_id = out.education_id;
      var aliasDef = auditProfessionAlias(out.profession_alias)
        || auditProfessionAlias(out.profession)
        || auditProfessionAlias(out.livelihood_profession_id);
      if (aliasDef) {
        out.profession_alias = aliasDef.value;
        out.livelihood_profession_id = aliasDef.livelihood;
        out.profession = isHead ? aliasDef.head : aliasDef.livelihood;
        out.is_gov_job_holder = aliasDef.gov;
        out.is_govt_job = aliasDef.gov;
      } else if (out.profession_alias !== undefined) {
        delete out.profession_alias;
      }
      // (helper-v48) Profession field mapping. Member livelihood
      // is type-44 (Homemaker 225); head profession is type-34
      // (গৃহিণী/Housewife 181). Generic profession/profession_id
      // may carry either list, or a label. Explicit housewife
      // (225/181/গৃহিণী/গৃহীনি/Homemaker/Housewife) is
      // non-earning and wins over a stale earning livelihood
      // left in another key (e.g. গৃহকর্মী 219 beside 181 from a
      // slim/rich merge) — that pair produced the false
      // "earning profession, income 0" finding for a housewife.
      // Student 106->220 and Unemployed 108->222 follow the
      // same explicit non-earning precedence. Domestic worker
      // stays earning: 219 alone, or the head pair 109 + 219.
      var AUDIT_HEAD_TO_LIV = { 151: 210, 149: 211, 107: 212, 150: 214,
        109: 214, 106: 220, 108: 222, 110: 226, 181: 225 };
      var AUDIT_LIV_IDS = [210,211,212,213,214,215,216,217,218,219,
        220,221,222,223,224,225,275,226];
      function auditProfessionValue(value) {
        var byLiv = auditOptionId(value, 'livelihood');
        if (!Number.isNaN(byLiv)) return byLiv;
        return auditOptionId(value, 'profession');
      }
      function auditHousewifeValue(value) {
        if (value === undefined || value === null || value === '') return false;
        var id = auditProfessionValue(value);
        if (id === 225 || id === 181) return true;
        var text = String(value && typeof value === 'object'
          ? (value.label || value.name || value.name_bn || value.name_en || '')
          : value).normalize('NFC');
        return /গৃহিণী|গৃহীনি|গৃহিনী|homemaker|house[\s-]?wife/i.test(text)
          && !/গৃহকর্মী|domestic/i.test(text);
      }
      var livRaw = pick(out, ['livelihood_profession_id', 'livelihood_id',
        'livelihood', 'livelihood_name', 'livelihood_profession']);
      var profRaw = pick(out, ['profession', 'profession_id',
        'profession_name', 'head_profession', 'head_profession_id']);
      var liv = auditProfessionValue(livRaw);
      var prof = auditProfessionValue(profRaw);
      var housewife = auditHousewifeValue(livRaw)
        || auditHousewifeValue(profRaw)
        || auditHousewifeValue(out.profession_alias);
      if (housewife) {
        liv = 225;
        prof = (isHead || out.relation_id === 260) ? 181 : 225;
      } else if ([106, 108].indexOf(prof) >= 0) {
        liv = AUDIT_HEAD_TO_LIV[prof];
      } else if (AUDIT_LIV_IDS.indexOf(liv) < 0) {
        // Cross-list rescue: type-34 id in the livelihood key, or
        // only a generic/head profession on the row.
        if (AUDIT_HEAD_TO_LIV[liv] !== undefined) liv = AUDIT_HEAD_TO_LIV[liv];
        else if (AUDIT_LIV_IDS.indexOf(prof) >= 0) liv = prof;
        else if (AUDIT_HEAD_TO_LIV[prof] !== undefined) {
          liv = (prof === 109 && liv === 219) ? 219 : AUDIT_HEAD_TO_LIV[prof];
        }
      }
      if (!Number.isNaN(liv) && liv !== undefined) out.livelihood_profession_id = liv;
      if (!Number.isNaN(prof) && prof !== undefined) out.profession = prof;
      var marital = auditOptionId(pick(out, ['maritial_status_id', 'marital_status_id', 'marital_status']), 'marital');
      if (!Number.isNaN(marital)) { out.maritial_status_id = marital; out.marital_status_id = marital; out.marital_status = marital; }
      var facilityRows = [];
      ['facilities_ids', 'facility_ids', 'govt_card_ids', 'card_ids', 'facilities'].forEach(function (key) {
        if (Array.isArray(out[key])) facilityRows = facilityRows.concat(out[key]);
        else if (out[key] !== undefined && out[key] !== null && out[key] !== '') facilityRows.push(out[key]);
      });
      if (facilityRows.length) {
        out.facilities_ids = facilityRows.map(function (v) {
          if (v && typeof v === 'object') {
            var byLabel = auditOptionId(v.value_bn || v.value_en || v.name_bn || v.name_en || v.label || v.name, 'cards');
            return Number.isNaN(byLabel) ? auditOptionId(v, 'cards') : byLabel;
          }
          return auditOptionId(v, 'cards');
        }).filter(function (v) { return !Number.isNaN(v); });
      }
      if (out.is_disabled === undefined && out.is_member_disabled !== undefined) out.is_disabled = out.is_member_disabled;
      var mfsId = auditOptionId(pick(out, ['mfs_provider_id', 'mfs_id']), 'mfs');
      if (!Number.isNaN(mfsId)) out.mfs_provider_id = mfsId;
      var lit = auditOptionId(out.literacy_id, 'literacy'); if (!Number.isNaN(lit)) out.literacy_id = lit;
      out.income = pick(out, ['income', 'yearly_income', 'estimate_annual_income']);
      if (out.is_gov_job_holder === undefined && out.is_govt_job !== undefined) {
        out.is_gov_job_holder = out.is_govt_job;
      }
      var health = auditOptionId(pick(out, ['health_status_id', 'health_condition_id']), 'health');
      out.health_status_id = Number.isNaN(health) ? pick(out, ['health_status_id', 'health_condition_id']) : health;
      out.health_condition_id = out.health_status_id;
      var disType = auditOptionId(out.disability_type_id, 'disability');
      if (!Number.isNaN(disType)) out.disability_type_id = disType;
      // (v4.9.445/helper-v60) Disabled Yes + disability type
      // (e.g. 256 Multiple) is Person with Disability (206):
      // a stale correction health 203 must not create a false
      // medium finding over panel health 206.
      if (Number(out.is_disabled) === 1 && out.disability_type_id
          && Number(out.health_condition_id) === 203) {
        out.health_condition_id = 206;
        out.health_status_id = 206;
      }
      return out;
    }
    function photoPresence(payload, meta) {
      meta = meta || {};
      var app = unwrap(payload);
      var images = app && app.images && typeof app.images === 'object' ? app.images : null;
      var pulled = images && Array.isArray(images.pulled) ? images.pulled : [];
      var slots = {};
      function entryHasData(im) {
        if (!im) return false;
        if (typeof im === 'string') return !!im.trim();
        return !!String(im.dataUrl || im.url || im.base64 || im.path || im.src || im.file || '').trim();
      }
      pulled.forEach(function (im) {
        if (!im || !entryHasData(im)) return;
        var slot = String(im.slot || im.field || im.name || '').toLowerCase();
        if (/signature|sign/.test(slot)) slots.signature = true;
        else if (/house/.test(slot)) slots.house = true;
        else if (/applicant|photo|image/.test(slot)) slots.applicant = true;
      });
      function directImage(keys) {
        if (!images) return false;
        return keys.some(function (k) {
          var v = images[k];
          return Array.isArray(v) ? v.some(entryHasData) : entryHasData(v);
        });
      }
      var head = app.application || app.head || app.applicant || app || {};
      var dumpHead = app.full_form_dump && app.full_form_dump.head_data || {};
      function hasPhoto(obj, keys) { return keys.some(function (k) { return !!(obj && obj[k]); }); }
      function missingFlag(obj, keys) {
        return keys.some(function (k) { return obj && (obj[k] === false || obj[k] === 0 || obj[k] === '0'); });
      }
      var applicantKeys = ['image', 'photo', 'applicant_photo', 'applicant_image', 'image_url', 'photo_url', 'applicant_photo_url', 'applicant_image_url'];
      var signatureKeys = ['signature', 'signature_image', 'signature_url', 'signature_image_url'];
      var houseKeys = ['house_image', 'house_photo', 'house_image_url', 'house_photo_url'];
      var applicantMissingKeys = ['image_missing', 'photo_missing', 'applicant_photo_missing', 'applicant_image_missing'];
      var signatureMissingKeys = ['signature_missing', 'signature_image_missing'];
      var houseMissingKeys = ['house_image_missing', 'house_photo_missing'];
      var explicitMissing = hasPhoto(head, applicantMissingKeys.concat(signatureMissingKeys, houseMissingKeys))
        || hasPhoto(dumpHead, applicantMissingKeys.concat(signatureMissingKeys, houseMissingKeys));
      var nidUploads = images
        ? (Array.isArray(images.head) ? images.head.filter(entryHasData).length : 0)
          + (Array.isArray(images.other) ? images.other.filter(entryHasData).length : 0)
        : 0;
      var out = {
        known: false,
        applicant: !!(slots.applicant || directImage(['applicant', 'photo', 'image', 'applicant_photo']) || hasPhoto(head, applicantKeys) || hasPhoto(app, applicantKeys) || hasPhoto(dumpHead, applicantKeys) || missingFlag(head, applicantMissingKeys) || missingFlag(dumpHead, applicantMissingKeys)),
        signature: !!(slots.signature || directImage(['signature']) || hasPhoto(head, signatureKeys) || hasPhoto(app, signatureKeys) || hasPhoto(dumpHead, signatureKeys) || missingFlag(head, signatureMissingKeys) || missingFlag(dumpHead, signatureMissingKeys)),
        house: !!(slots.house || directImage(['house', 'house_image', 'house_photo']) || hasPhoto(head, houseKeys) || hasPhoto(app, houseKeys) || hasPhoto(dumpHead, houseKeys) || missingFlag(head, houseMissingKeys) || missingFlag(dumpHead, houseMissingKeys)),
        nidUploads: nidUploads
      };
      var sourceTags = {};
      [app.head, app.applicant].concat(Array.isArray(app.family_members) ? app.family_members : [], Array.isArray(app.members) ? app.members : []).forEach(function (person) {
        if (person && Array.isArray(person.source_images)) person.source_images.forEach(function (tag) { if (tag) sourceTags[String(tag)] = true; });
      });
      out.sourceImages = Object.keys(sourceTags).length;
      // source_images are extraction tags, not form photos. An export
      // with no form-photo fields must not get false missing findings.
      out.known = !!(out.applicant || out.signature || out.house || explicitMissing || meta.photoPresence);
      if (meta.photoPresence && typeof meta.photoPresence === 'object') {
        out.known = true;
        out.applicant = !!meta.photoPresence.applicant;
        out.signature = !!meta.photoPresence.signature;
        out.house = !!meta.photoPresence.house;
        out.nidUploads = Number(meta.photoPresence.nidUploads || 0);
      }
      out.total = (out.applicant ? 1 : 0) + (out.signature ? 1 : 0) + (out.house ? 1 : 0) + out.nidUploads;
      return out;
    }
    function auditMemberLists(payload, app, dump, head) {
      var containers = [];
      function addContainer(c) {
        if (c && typeof c === 'object' && containers.indexOf(c) < 0) containers.push(c);
      }
      // Slim lists first, rich application lists later, explicit
      // corrections last. The exact applied JSON has slim
      // top-level family_members (DOB/profession may be absent)
      // plus rich application.family_members; taking only the
      // first list caused member 3 (ID starts 2008) to be
      // reported as having no valid DOB year.
      [payload, payload && payload.data, payload && payload.data && payload.data.data,
        app, app && app.data].forEach(addContainer);
      var lists = [];
      containers.forEach(function (c) {
        if (Array.isArray(c.family_members)) lists.push(c.family_members);
        if (Array.isArray(c.members)) lists.push(c.members);
      });
      containers.forEach(function (c) {
        [c.application, c.applicant, c.head].forEach(function (sub) {
          if (!sub || typeof sub !== 'object') return;
          if (Array.isArray(sub.family_members)) lists.push(sub.family_members);
          if (Array.isArray(sub.members)) lists.push(sub.members);
          [sub.applicant, sub.head].forEach(function (nested) {
            if (!nested || typeof nested !== 'object') return;
            if (Array.isArray(nested.family_members)) lists.push(nested.family_members);
            if (Array.isArray(nested.members)) lists.push(nested.members);
          });
        });
      });
      if (head && Array.isArray(head.family_members)) lists.push(head.family_members);
      if (head && Array.isArray(head.members)) lists.push(head.members);
      if (dump && Array.isArray(dump.family_members_raw)) lists.push(dump.family_members_raw);
      if (dump && Array.isArray(dump.family_members)) lists.push(dump.family_members);
      if (dump && Array.isArray(dump.members)) lists.push(dump.members);
      containers.forEach(function (c) {
        var corr = c.corrections;
        if (!corr || typeof corr !== 'object') return;
        if (Array.isArray(corr.members)) lists.push(corr.members);
        else if (corr.members && typeof corr.members === 'object') {
          lists.push(Object.keys(corr.members).map(function (k) {
            var v = corr.members[k];
            if (!v || typeof v !== 'object') return v;
            // (helper-v58) Panel correction keys are
            // "identity|dob", not row ids. Treating the whole
            // key as id made every partial correction row an
            // extra person in the count.
            var parts = String(k).split('|');
            if (parts.length === 2 && /^\d{10,17}$/.test(parts[0])) {
              return Object.assign({ nid_or_brn: parts[0],
                date_of_birth: parts[1] }, v);
            }
            return Object.assign({ id: k }, v);
          }));
        }
        if (Array.isArray(corr.family_members)) lists.push(corr.family_members);
      });
      return lists;
    }
    function mergeAuditMembers(lists, authorityList) {
      var merged = [];
      function rowId(m) {
        var v = pick(m, ['id', 'member_id', 'family_member_id',
          'application_family_member_id', 'familyMemberId']);
        return v === '' ? '' : String(v);
      }
      function identity(m) {
        return digits(pick(m, ['nid_or_brn', 'nid', 'brn', 'brn_id',
          'verification_number', 'identity_number']));
      }
      function nameKey(m) {
        return String(pick(m, ['name_en', 'name_bn', 'name']) || '')
          .normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
      }
      function relationKey(m) {
        var rel = m.relationship || m.relation;
        return String(pick(m, ['relation_id', 'relationship_id'])
          || (rel && typeof rel === 'object' ? (rel.id || rel.name_en || rel.name_bn) : rel) || '');
      }
      function isBlankRow(m) {
        // (helper-v58) No name, no identity, no relation: not a
        // person. Site-default-only excess rows must not count.
        return !nameKey(m) && !identity(m) && !relationKey(m);
      }
      // (helper-v58) Panel record: the panel's own member list
      // is the authority for WHO exists. Dump/corrections and
      // duplicate carrier lists below may only fill fields on
      // a matched member; an unmatched carrier row is partial
      // data for somebody already counted (or stale), never a
      // new person. Applied/draft shapes keep the old union
      // merge, where slim + rich lists describe the same rows.
      var authority = Array.isArray(authorityList) ? authorityList : null;
      if (authority) {
        authority.forEach(function (raw) {
          if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
          var row = flattenAuditPerson(raw);
          if (!isBlankRow(row)) merged.push(row);
        });
      }
      (lists || []).forEach(function (list) {
        if (!Array.isArray(list) || list === authority) return;
        list.forEach(function (raw, idx) {
          if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
          var incoming = flattenAuditPerson(raw);
          if (isBlankRow(incoming)) return;
          var at = -1;
          var inId = rowId(incoming), inIdentity = identity(incoming);
          if (inId) at = merged.findIndex(function (m) { return rowId(m) === inId; });
          if (at < 0 && inIdentity) {
            at = merged.findIndex(function (m) { return identity(m) === inIdentity; });
          }
          if (at < 0 && nameKey(incoming)) {
            at = merged.findIndex(function (m) {
              // (helper-v48) Same name alone never merges two
              // people: row id / identity / relation must not
              // contradict, or another member's (or the head's)
              // profession could land on this row.
              return nameKey(m) === nameKey(incoming)
                && (!rowId(m) || !inId || rowId(m) === inId)
                && (!identity(m) || !inIdentity || identity(m) === inIdentity)
                && (!relationKey(m) || !relationKey(incoming)
                  || relationKey(m) === relationKey(incoming));
            });
          }
          if (at < 0 && merged[idx]) {
            var existing = merged[idx];
            var namesCompatible = !nameKey(existing) || !nameKey(incoming)
              || nameKey(existing) === nameKey(incoming);
            var idsCompatible = (!rowId(existing) || !inId || rowId(existing) === inId)
              && (!identity(existing) || !inIdentity || identity(existing) === inIdentity);
            // Position is safe for parallel slim/rich lists, or
            // when one side has no identity to match on. A subset
            // list with a different named person never merges by
            // position into somebody else.
            if (namesCompatible && idsCompatible
              && (list.length === merged.length || !inId && !inIdentity
                || !rowId(existing) && !identity(existing))) at = idx;
          }
          if (at < 0) {
            if (!authority) merged.push(incoming);
            return;
          }
          var out = Object.assign({}, merged[at]);
          // (helper-v61) Panel authority explicit disabled No
          // (0) must not be overwritten by a stale carrier Yes:
          // that produced false Low disability-type-none for a
          // member who is not disabled. Carrier fills only when
          // authority has no disabled value at all.
          var authorityDisabled = authority && ['is_disabled',
            'is_member_disabled', 'disabled'].some(function (k) {
            return Object.prototype.hasOwnProperty.call(merged[at], k)
              && merged[at][k] !== undefined && merged[at][k] !== null
              && merged[at][k] !== '';
          });
          Object.keys(incoming).forEach(function (k) {
            if (authorityDisabled && (k === 'is_disabled'
              || k === 'is_member_disabled' || k === 'disabled')) return;
            if (incoming[k] !== undefined && incoming[k] !== null && incoming[k] !== '') {
              out[k] = incoming[k];
            }
          });
          var dob = pick(out, AUDIT_DOB_KEYS);
          if (dob !== '') { out.date_of_birth = dob; out.dob = dob; }
          merged[at] = out;
        });
      });
      return merged;
    }
    function normalizeAuditPayload(payload, meta) {
      meta = meta || {};
      var app = unwrap(payload);
      if (!app || typeof app !== 'object' || Array.isArray(app)) app = {};
      var dump = app.full_form_dump && typeof app.full_form_dump === 'object' ? app.full_form_dump : null;
      var panelRecord = !!(app.head && !app.application);
      // Applied/migrated detail is a slim preview shape, not the
      // full draft shape: member DOB/parents and several option
      // fields may be absent from the response altogether. Absent
      // there means unavailable, not blank on the application.
      var slimApplied = meta.listKind === 'applied' || meta.listKind === 'migrated'
        || meta.source === 'applied' || meta.source === 'migrated';
      var defaults = app.form_defaults && typeof app.form_defaults === 'object' ? app.form_defaults : {};
      var head = {};
      // Exported panel JSON keeps identity on head, while pulled site
      // fields (mobile/date_of_birth/photos) may only be in the dump;
      // corrections are the intended current values. Merge non-empty
      // fields in that order so blanks never erase a real value.
      [dump && dump.head_data, app, app.application,
        app.application && app.application.applicant,
        app.application && app.application.head,
        app.applicant, app.head,
        payload && payload.head,
        payload && payload.data && payload.data.head,
        app.corrections && app.corrections.head,
        payload && payload.corrections && payload.corrections.head].forEach(function (src) {
        if (!src || typeof src !== 'object') return;
        var flat = flattenAuditPerson(src);
        Object.keys(flat).forEach(function (k) {
          // Application containers carry programme/bank fields
          // the head audit also reads; family lists are merged
          // separately below and must not replace the head.
          if (k === 'family_members' || k === 'members') return;
          if (flat[k] !== undefined && flat[k] !== null && flat[k] !== '') head[k] = flat[k];
        });
      });
      if (!Object.keys(head).length) head = Object.assign({}, app);
      var authorityMembers = panelRecord
        ? (Array.isArray(app.family_members) ? app.family_members
          : (Array.isArray(app.members) ? app.members : null))
        : null;
      var rawMembers = mergeAuditMembers(
        auditMemberLists(payload, app, dump, head), authorityMembers);
      var selfRow = rawMembers.find(function (m) {
        if (!m) return false;
        var rel = m.relationship || m.relation;
        return Number(m.relation_id || m.relationship_id || (rel && typeof rel === 'object' && rel.id)) === 260
          || String((rel && typeof rel === 'object' ? (rel.name_en || rel.name_bn) : rel) || '') === 'Self';
      }) || null;
      head.mobile = normalizeMobileValue(pick(head, ['mobile_number', 'mobile', 'phone', 'phone_number', 'contact_number', 'mobile_no'])
        || pick(selfRow, ['mobile_number', 'mobile', 'phone', 'phone_number', 'contact_number'])
        || pick(defaults, ['mobile_number', 'mobile', 'phone']));
      head.mobile_number = head.mobile;
      var headDobRaw = pick(head, AUDIT_DOB_KEYS);
      if (headDobRaw === '' && selfRow) headDobRaw = auditDobRaw(selfRow);
      var headDobInfo = auditDobInfo(headDobRaw);
      head._dobRaw = headDobRaw;
      head._dobYear = headDobInfo.year || '';
      head.date_of_birth = headDobInfo.iso
        || (typeof headDobRaw === 'string' || typeof headDobRaw === 'number' ? headDobRaw : '');
      head.dob = head.date_of_birth;
      var currentLocation = head.current_location && typeof head.current_location === 'object' ? head.current_location : null;
      var permanentLocation = head.permanent_location && typeof head.permanent_location === 'object' ? head.permanent_location : null;
      head.village = pick(head, ['village', 'village_name']) || defaults.village || '';
      head.address_text = pick(head, ['address_text', 'address', 'current_address', 'permanent_address']) || head.village;
      if (!head.address) head.address = head.address_text;
      var wardObject = [head.ward_id, head.permanent_ward_id, currentLocation, permanentLocation].find(function (v) {
        return v && typeof v === 'object' && (v.name_bn || v.name_en || v.id);
      });
      head.ward_no = pick(head, ['ward_no', 'ward', 'address_ward_name'])
        || (wardObject && (wardObject.name_bn || wardObject.name_en || wardObject.id))
        || defaults.ward_no || '';
      head.post_code = pick(head, ['post_code', 'postcode', 'address_post_code', 'current_post_code', 'permanent_post_code']) || defaults.post_code || '';
      head.bank_account_number = pick(head, ['bank_account_number', 'account_number', 'bank_account_no']);
      var explicitMfsNumber = pick(head, ['mfs_number', 'mfs_account_number', 'mobile_banking_number']);
      var mfsObject = head.mfs && typeof head.mfs === 'object' ? head.mfs : null;
      var headMfsId = auditOptionId(pick(head, ['mfs_provider_id', 'mfs_id']), 'mfs');
      if (Number.isNaN(headMfsId) && mfsObject) {
        headMfsId = auditOptionId(mfsObject.name_en || mfsObject.name_bn || mfsObject.label || mfsObject.name, 'mfs');
      }
      if (Number.isNaN(headMfsId) && head.mfs_name) headMfsId = auditOptionId(head.mfs_name, 'mfs');
      if (!Number.isNaN(headMfsId)) head.mfs_provider_id = headMfsId;
      if (Number(head.account_type) === 2 && head.account_number && !explicitMfsNumber) {
        explicitMfsNumber = head.account_number;
      }
      var headMaritalId = auditOptionId(pick(head, ['maritial_status_id', 'marital_status_id', 'marital_status']), 'marital');
      if (!Number.isNaN(headMaritalId)) { head.maritial_status_id = headMaritalId; head.marital_status_id = headMaritalId; head.marital_status = headMaritalId; }
      var mfsProvider = pick(head, ['mfs_provider_id', 'mfs_id'])
        || pick(defaults.program_fields, ['138'])
        || pick(app.program_fields, ['138'])
        || fieldMap(app)['138'];
      head.mfs_number = normalizeMobileValue(explicitMfsNumber
        || (mfsProvider && Number(mfsProvider) !== 684 ? head.mobile_number : ''));
      function hasAnyKey(obj, keys) {
        return !!(obj && keys.some(function (k) { return Object.prototype.hasOwnProperty.call(obj, k); }));
      }
      var members = rawMembers.map(function (m) {
        var normalizedMember = normalizeAuditMember(m, false);
        if (slimApplied) {
          normalizedMember._auditUnavailable = {
            dob: auditDobRaw(m) === '',
            father: !hasAnyKey(m, ['father_name_bn', 'father_name', 'father_name_en']),
            mother: !hasAnyKey(m, ['mother_name_bn', 'mother_name', 'mother_name_en']),
            ssnp: !hasAnyKey(m, ['is_ssnp_covered']),
            dss: !hasAnyKey(m, ['is_dss_training_or_financial_benefit']),
            profession: !hasAnyKey(m, ['livelihood_profession_id', 'profession_id', 'profession']),
            education: !hasAnyKey(m, ['education_id', 'education_status_id']),
            literacy: !hasAnyKey(m, ['literacy_id']),
            health: !hasAnyKey(m, ['health_status_id', 'health_condition_id']),
            disabilityType: !hasAnyKey(m, ['disability_type_id']),
            marital: !hasAnyKey(m, ['maritial_status_id', 'marital_status_id', 'marital_status']),
            student: !hasAnyKey(m, ['is_currently_student']),
            name: !hasAnyKey(m, ['name_en', 'name_bn', 'name']),
            id: !pick(m, ['nid_or_brn', 'nid', 'brn', 'brn_id', 'verification_number', 'identity_number']),
            income: !hasAnyKey(m, ['income', 'yearly_income', 'estimate_annual_income']),
            disabled: !hasAnyKey(m, ['is_disabled', 'disabled', 'is_member_disabled'])
          };
        }
        return normalizedMember;
      });
      // The slim applied detail carries the head's DOB/parents on
      // application, while its self member row omits them.
      var headIdentity = digits(pick(head, ['nid', 'nid_or_brn', 'brn_id', 'verification_number']));
      members.forEach(function (m) {
        var isSelf = m.relation_id === 260 || (headIdentity && digits(m.nid_or_brn) === headIdentity);
        if (!isSelf) return;
        if (!auditDobRaw(m) && auditDobRaw(head)) {
          m._dobRaw = auditDobRaw(head); m._dobYear = head._dobYear || '';
          m.date_of_birth = head.date_of_birth; m.dob = head.date_of_birth;
        }
        ['father_name_bn', 'father_name_en', 'mother_name_bn', 'mother_name_en'].forEach(function (key) {
          if (!m[key] && head[key]) m[key] = head[key];
        });
        if (m._auditUnavailable) {
          if (m.date_of_birth) m._auditUnavailable.dob = false;
          if (m.father_name_bn || m.father_name_en) m._auditUnavailable.father = false;
          if (m.mother_name_bn || m.mother_name_en) m._auditUnavailable.mother = false;
        }
      });
      if (panelRecord) {
        var headId = digits(pick(head, ['nid', 'nid_or_brn', 'brn_id', 'verification_number']));
        var alreadyHead = members.some(function (m) {
          return m.relation_id === 260 || (headId && digits(m.nid_or_brn) === headId);
        });
        if (!alreadyHead) members = [normalizeAuditMember(head, true)].concat(members);
      } else if (!members.length && (head.name_en || head.name_bn)) {
        members = [normalizeAuditMember(head, true)];
      }
      var headRaw = app.application || app.applicant || app.head || {};
      function headUnavailable(keys) {
        return slimApplied && !hasAnyKey(headRaw, keys) && !hasAnyKey(app, keys);
      }
      var headUnavailableMap = {
        name: headUnavailable(['name_en', 'name_bn', 'name']),
        mobile: headUnavailable(['mobile_number', 'mobile', 'phone', 'phone_number', 'contact_number', 'mobile_no']),
        address: headUnavailable(['address_text', 'address', 'current_address', 'permanent_address', 'village', 'village_name', 'current_location', 'permanent_location']),
        ward: headUnavailable(['ward_no', 'ward', 'address_ward_name', 'ward_id', 'permanent_ward_id', 'current_location', 'permanent_location']),
        pmt: slimApplied && !hasAnyKey(app, ['eligibility_info', 'subvariable', 'subvariables', 'pmt_values', 'application_pmt', 'form_fields', 'pmt_answers'])
          && !hasAnyKey(headRaw, ['eligibility_info', 'subvariable', 'subvariables', 'pmt_values', 'application_pmt', 'form_fields', 'pmt_answers'])
      };
      return { app: app, head: head, members: members, photos: photoPresence(payload, meta), panelRecord: panelRecord, slimApplied: slimApplied, headUnavailable: headUnavailableMap };
    }
    // (helper-v51) Fuzzy parent-name consistency.
    function auditNameKey(v) {
      return String(v || '').normalize('NFC').toLowerCase()
        .replace(/মোঃ|মোছাঃ|মোছা|শ্রী|শ্রীমতী|md\.?|mst\.?|mr\.?|mrs\.?/g, '')
        .replace(/ী/g, 'ি').replace(/ূ/g, 'ু').replace(/ণ/g, 'ন')
        .replace(/[শষ]/g, 'স').replace(/য/g, 'জ')
        .replace(/ph/g, 'f').replace(/v/g, 'b').replace(/z/g, 'j')
        .replace(/([a-z])\1+/g, '$1')
        .replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
    }
    function auditNameNear(a, b) {
      var x = auditNameKey(a), y = auditNameKey(b);
      if (!x || !y) return false;
      if (x === y) return true;
      var dp = [], i, j;
      for (i = 0; i <= x.length; i++) { dp[i] = [i]; }
      for (j = 1; j <= y.length; j++) dp[0][j] = j;
      for (i = 1; i <= x.length; i++) for (j = 1; j <= y.length; j++) {
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
      }
      return 1 - dp[x.length][y.length] / Math.max(x.length, y.length) >= 0.80;
    }
    function auditNameMatchesAny(value, names) {
      return !!value && (names || []).some(function (n) {
        return auditNameNear(value, n);
      });
    }

    /* ===== Finding catalogue / metadata (helper-v55) =====
     * Every scored finding carries a stable code, category and fix
     * guidance. Process-pattern signals are advisories: displayed
     * separately and never included in the 0-100 data score. */
    var AUDIT_FINDING_CATALOG = {
      'FC-IDENTITY': { category: 'Identity', severity: 'high', fix: 'NID/BRN কার্ড বা সনদ দেখে নম্বর বা জন্ম তারিখ ঠিক করুন।' },
      'FC-NAME': { category: 'Name', severity: 'medium', fix: 'বাংলা ও ইংরেজি নামের বানান NID/BRN নথির সঙ্গে মেলান।' },
      'FC-DOB': { category: 'Date of birth', severity: 'high', fix: 'NID/BRN নথি থেকে জন্ম তারিখ ঠিক করুন।' },
      'FC-FAMILY': { category: 'Family', severity: 'medium', fix: 'খানার সদস্য, সম্পর্ক, বৈবাহিক অবস্থা ও সংখ্যা একসঙ্গে যাচাই করুন।' },
      'FC-EDUCATION': { category: 'Education', severity: 'medium', fix: 'শিক্ষা, সাক্ষরতা ও শিক্ষার্থী অবস্থা বয়সের সঙ্গে মেলান।' },
      'FC-WORK': { category: 'Profession and income', severity: 'medium', fix: 'এই সদস্যের পেশা ও বার্ষিক আয় যাচাই করুন।' },
      'FC-INCOME-TOTAL': { category: 'Profession and income', severity: 'medium', fix: 'প্রধান/সব সদস্যের বার্ষিক আয় যোগ করুন; মোট অন্তত ২০,০০০ টাকা কিনা নিশ্চিত করুন, প্রকৃত মোট কম হলে সতর্কতা থাকবে।' },
      'FC-BENEFIT': { category: 'Benefit', severity: 'medium', fix: 'SSNP, DSS, প্রতিবন্ধিতা ও সরকারি কার্ডের উত্তর মেলান।' },
      'FC-CASH': { category: 'Cash usage', severity: 'high', fix: '২,৫০০ টাকার নগদ অর্থ ব্যবহার এমনভাবে ভাগ করুন যাতে খাত ও মোট খানার সঙ্গে মেলে।' },
      'FC-CASH-EDU': { category: 'Cash usage', severity: 'low', fix: 'শিক্ষার্থী/স্কুলবয়সী সন্তান আছে কিনা নিশ্চিত করুন, না থাকলে শিক্ষার টাকা অন্য খাতে নিন।' },
      'FC-CASH-INCOME': { category: 'Cash usage', severity: 'medium', fix: 'ব্যবসা, কৃষি বা পশুপালনের কাজ আছে কিনা নিশ্চিত করুন, না থাকলে আয়বর্ধক খাতের টাকা সরান।' },
      'FC-CASH-OTHER': { category: 'Cash usage', severity: 'medium', fix: 'অন্যান্য খাতের বিবরণ লিখুন, অথবা টাকাটি নির্দিষ্ট খাতে নিন।' },
      'FC-PMT': { category: 'PMT', severity: 'medium', fix: 'ঘর, সম্পদ, জ্বালানি, জমি ও সদস্যদের সঙ্গে PMT উত্তর যাচাই করুন।' },
      'FC-BANK': { category: 'Mobile and bank', severity: 'medium', fix: 'মোবাইল, MFS ও ব্যাংক হিসাবের মালিকানা/বিবরণ যাচাই করুন।' },
      'FC-PHOTO': { category: 'Photo', severity: 'low', fix: 'আবেদনকারী, স্বাক্ষর ও বাড়ির ছবি আপলোড বা যাচাই করুন।' },
      'FC-ADDRESS': { category: 'Address', severity: 'medium', fix: 'খানার অবস্থান থেকে গ্রাম, ওয়ার্ড ও ঠিকানা যাচাই করুন।' },
      'FC-ENTRY': { category: 'Entry user', severity: 'medium', fix: 'কে আবেদনটি এন্ট্রি করেছেন এবং এন্ট্রি হিসাব এলাকার সঙ্গে মেলে কিনা নিশ্চিত করুন।' },
      'FC-PDF': { category: 'PDF', severity: 'medium', fix: 'ওয়েবসাইট থেকে সরকারি PDF আবার খুলে পুরো ফাইল যাচাই করুন।' },
      'FC-BATCH': { category: 'Batch pattern', severity: 'advisory', fix: 'খানাগুলোর ধরন পর্যালোচনা করুন; এটি সতর্কতা, স্কোর বদলায় না।' },
      'FC-GENERAL': { category: 'General', severity: 'medium', fix: 'আবেদনে এই তথ্যটি যাচাই করুন।' }
    };
    function inferAuditFindingCode(message) {
      var m = String(message || '');
      if (/নগদ|ক্যাশ|cash|2500/i.test(m)) return 'FC-CASH';
      if (/PMT|সম্পদ|বিদ্যুৎ|জ্বালানি|এলপিজি|ডিজেল|ঘরের|কক্ষ|রুম|ছাদ|দেয়াল|জমি|রেমিট্যান্স|প্রবাসী/.test(m)) return 'FC-PMT';
      if (/ছবি|স্বাক্ষর|photo|signature/i.test(m)) return 'FC-PHOTO';
      if (/ব্যাংক|MFS|মোবাইল|bank|mobile/i.test(m)) return 'FC-BANK';
      if (/NID|BRN|পরিচয়|ধর্মের ID/.test(m)) return 'FC-IDENTITY';
      if (/জন্ম তারিখ|DOB|বয়স/.test(m)) return 'FC-DOB';
      if (/নাম/.test(m)) return 'FC-NAME';
      if (/শিক্ষা|সাক্ষরতা|শিক্ষার্থী/.test(m)) return 'FC-EDUCATION';
      if (/পেশা|আয়|উপার্জন|অবসর/.test(m)) return 'FC-WORK';
      if (/SSNP|DSS|কার্ড|প্রতিবন্ধী|স্বাস্থ্য/.test(m)) return 'FC-BENEFIT';
      if (/ঠিকানা|গ্রাম|ওয়ার্ড/.test(m)) return 'FC-ADDRESS';
      if (/PDF|পিডিএফ/.test(m)) return 'FC-PDF';
      if (/সদস্য|সম্পর্ক|বৈবাহিক|স্বামী|স্ত্রী|পরিবার|প্রধান|বাবা|মা/.test(m)) return 'FC-FAMILY';
      return 'FC-GENERAL';
    }
    function makeAuditFinding(severity, message, code, advisory) {
      var c = code || inferAuditFindingCode(message);
      var meta = AUDIT_FINDING_CATALOG[c] || AUDIT_FINDING_CATALOG['FC-GENERAL'];
      return {
        code: c, category: meta.category,
        severity: advisory ? 'advisory' : (severity || meta.severity),
        message: String(message || ''), fix: meta.fix, advisory: !!advisory
      };
    }
    function normalizeAuditFinding(f) {
      if (!f) return makeAuditFinding('medium', '');
      if (f.code && f.category && f.fix) return f;
      var made = makeAuditFinding(f.severity, f.message, f.code, f.advisory || f.severity === 'advisory');
      return Object.assign({}, f, made);
    }
    /* ===== খানা নিরীক্ষা professional wrong-only report
     * (helper-v63, v4.9.491): plain table/list, restrained
     * slate/navy, no chips/badges/glass. Only wrong findings:
     * high = ত্রুটি, medium/low/advisory = সতর্কতা (advisory
     * stays out of the score, stated plainly). Filter by
     * type/severity/state, exclude with reason + restore,
     * select wrong problem(s) to copy with operator note
     * (NID/BRN/mobile masked), Application ID copy. View/
     * report only: rules, score and list actions unchanged;
     * exclude never raises score or unblocks anything.
     * State is session-only, keyed per audit. */
    var NIRIKKHA_CATEGORY_BN491 = {
      'PMT': 'PMT', 'Profession and income': 'আয়',
      'Cash usage': 'নগদ', 'Photo': 'ছবি', 'Address': 'ঠিকানা',
      'Mobile and bank': 'ব্যাংক', 'Benefit': 'কর্মসূচি',
      'Identity': 'সদস্য/পরিচয়', 'Name': 'সদস্য/পরিচয়',
      'Date of birth': 'সদস্য/পরিচয়', 'Family': 'সদস্য/পরিচয়',
      'Education': 'সদস্য/পরিচয়', 'Entry user': 'সাধারণ',
      'PDF': 'সাধারণ', 'Batch pattern': 'সাধারণ',
      'General': 'সাধারণ'
    };
    function nirikkhaCategoryBn491(f) {
      var cat = String((f && f.category) || '');
      if (NIRIKKHA_CATEGORY_BN491[cat]) return NIRIKKHA_CATEGORY_BN491[cat];
      var code = String((f && f.code) || '');
      if (code === 'FC-PMT') return 'PMT';
      if (code === 'FC-WORK' || code === 'FC-INCOME-TOTAL') return 'আয়';
      if (code.indexOf('FC-CASH') === 0) return 'নগদ';
      if (code === 'FC-PHOTO') return 'ছবি';
      if (code === 'FC-ADDRESS') return 'ঠিকানা';
      if (code === 'FC-BANK') return 'ব্যাংক';
      if (code === 'FC-BENEFIT') return 'কর্মসূচি';
      return 'সাধারণ';
    }
    function nirikkhaIsWrong491(f) {
      if (!f) return false;
      var sev = String(f.severity || '').toLowerCase();
      if (['high', 'medium', 'low', 'advisory'].indexOf(sev) < 0) return false;
      var msg = String(f.message || '').trim();
      if (!msg) return false;
      if (/ঠিক আছে[।.]?$/.test(msg) || /^(ok|pass|correct)\b/i.test(msg)) return false;
      return true;
    }
    var NIRIKKHA_NOTCHECKED_BN491 = {
      'Entry user: no entry-user name, username or mobile in this payload.': 'এন্ট্রি ইউজার: এই তথ্যে এন্ট্রি ইউজারের নাম, ইউজারনেম বা মোবাইল নেই।',
      'Bank account owner/name: not present in this payload.': 'ব্যাংক হিসাবের মালিক/নাম: এই তথ্যে নেই।',
      'Cash usage: slim applied/migrated payload carries no cash field.': 'নগদ অর্থ ব্যবহার: সংক্ষিপ্ত জমাকৃত/স্থানান্তরিত তথ্যে নগদের ক্ষেত্র নেই।',
      'PMT cross-field checks: no PMT/form fields in this payload.': 'PMT মিল যাচাই: এই তথ্যে PMT/ফর্মের ক্ষেত্র নেই।',
      'Slim applied/migrated payload: absent member/PMT/cash fields are unavailable, not treated as blank.': 'সংক্ষিপ্ত জমাকৃত/স্থানান্তরিত তথ্য: অনুপস্থিত সদস্য/PMT/নগদ ক্ষেত্র পাওয়া যায়নি, ফাঁকা ধরা হয়নি।',
      'Photos: photo presence is not known from this payload.': 'ছবি: এই তথ্য থেকে ছবি আছে কিনা জানা যায়নি।',
      'Structured PDF audit unavailable; only file/text/image checks ran.': 'কাঠামোবদ্ধ PDF নিরীক্ষা পাওয়া যায়নি; শুধু ফাইল/লেখা/ছবি যাচাই হয়েছে।'
    };
    function nirikkhaNotCheckedBn491(list) {
      return (Array.isArray(list) ? list : []).map(function (x) {
        return NIRIKKHA_NOTCHECKED_BN491[String(x)] || String(x);
      });
    }
    function nirikkhaWrongFindings491(audit) {
      var list = ((audit && audit.findings) || [])
        .concat((audit && audit.advisories) || [])
        .map(normalizeAuditFinding);
      return list.filter(nirikkhaIsWrong491).map(function (f) {
        var sev = String(f.severity || 'medium').toLowerCase();
        return {
          code: String(f.code || 'FC-GENERAL'),
          category: String(f.category || ''),
          categoryBn: nirikkhaCategoryBn491(f),
          severity: sev,
          severityBn: sev === 'high' ? 'ত্রুটি' : 'সতর্কতা',
          advisory: sev === 'advisory' || !!f.advisory,
          message: String(f.message || ''),
          fix: String(f.fix || '')
        };
      }).sort(function (a, b) {
        return (a.severity === 'high' ? 0 : 1)
          - (b.severity === 'high' ? 0 : 1);
      });
    }
    function nirikkhaFingerprint491(f) {
      return [f && f.code, f && f.severity, f && f.message,
        f && f.fix].join('|');
    }
    /* ===== Helper List problem filter (helper-v64) =====
     * ধরন/গুরুত্ব/স্কোর filter across ALL loaded applications.
     * Problem index is computed from the FULL wrong-findings
     * list at audit save (before topFindings 20-cap); old
     * stored audits derive it from stored findings. Wrong-only:
     * high = ত্রুটি, medium/low/advisory = সতর্কতা. Excluding a
     * problem in one popup never changes this index/score. */
    var PROBLEM_TYPES492 = ['PMT', 'আয়', 'নগদ', 'ছবি', 'ঠিকানা',
      'ব্যাংক', 'কর্মসূচি', 'সদস্য/পরিচয়', 'সাধারণ'];
    function problemIndex492(audit) {
      if (!audit) return null;
      if (audit.problemIndex && audit.problemIndex.types) {
        return audit.problemIndex;
      }
      var wrong = nirikkhaWrongFindings491({
        findings: audit.findings || audit.topFindings || [],
        advisories: audit.advisories || []
      });
      var types = {}, errors = 0;
      wrong.forEach(function (f) {
        types[f.categoryBn] = (types[f.categoryBn] || 0) + 1;
        if (f.severity === 'high') errors++;
      });
      return {
        types: types, errors: errors,
        warnings: wrong.length - errors, total: wrong.length,
        score: audit.score == null ? null : Number(audit.score)
      };
    }
    function rowProblem492(row) {
      var audit = row && helperState.audits[row.key];
      return audit ? problemIndex492(audit) : null;
    }
    function problemFilterActive492() {
      return helperState.problemType !== 'all'
        || helperState.problemSeverity !== 'all'
        || helperState.problemScore !== 'all';
    }
    function problemScoreBand492(score) {
      if (score == null || !isFinite(Number(score))) return 'unchecked';
      score = Number(score);
      if (score >= 100) return '100';
      if (score >= 90) return '90-99';
      if (score >= 80) return '80-89';
      return 'below-80';
    }
    function problemFilterLabel492() {
      var parts = [];
      if (helperState.problemType !== 'all') {
        parts.push(helperState.problemType);
      }
      if (helperState.problemSeverity === 'errors') parts.push('ত্রুটি আছে');
      if (helperState.problemSeverity === 'warnings-only') {
        parts.push('শুধু সতর্কতা');
      }
      if (helperState.problemSeverity === 'none') {
        parts.push('কোনো সমস্যা নেই');
      }
      var scoreLabels = {
        '100': 'স্কোর ১০০', '90-99': 'স্কোর ৯০–৯৯',
        '80-89': 'স্কোর ৮০–৮৯', 'below-80': 'স্কোর ৮০-এর নিচে',
        'unchecked': 'যাচাই হয়নি'
      };
      if (helperState.problemScore !== 'all') {
        parts.push(scoreLabels[helperState.problemScore]
          || helperState.problemScore);
      }
      return parts.join(' · ');
    }
    function problemRowMatches492(row) {
      if (!problemFilterActive492()) return true;
      var idx = rowProblem492(row);
      if (helperState.problemScore === 'unchecked') {
        if (idx) return false;
      } else {
        if (!idx) return false;
        if (helperState.problemScore !== 'all'
            && problemScoreBand492(idx.score)
              !== helperState.problemScore) return false;
      }
      if (helperState.problemType !== 'all') {
        if (!idx || !idx.types[helperState.problemType]) return false;
      }
      if (helperState.problemSeverity === 'errors'
          && (!idx || idx.errors < 1)) return false;
      if (helperState.problemSeverity === 'warnings-only'
          && (!idx || idx.errors > 0 || idx.warnings < 1)) return false;
      if (helperState.problemSeverity === 'none'
          && (!idx || idx.total > 0)) return false;
      return true;
    }
    function problemCounts492(rows) {
      var counts = {
        types: {}, errors: 0, warningsOnly: 0, none: 0,
        checked: 0, unchecked: 0,
        scores: { '100': 0, '90-99': 0, '80-89': 0,
          'below-80': 0, 'unchecked': 0 }
      };
      (rows || []).forEach(function (r) {
        var idx = rowProblem492(r);
        if (!idx) {
          counts.unchecked++; counts.scores.unchecked++; return;
        }
        counts.checked++;
        Object.keys(idx.types).forEach(function (t) {
          counts.types[t] = (counts.types[t] || 0) + 1;
        });
        if (idx.errors > 0) counts.errors++;
        else if (idx.warnings > 0) counts.warningsOnly++;
        else counts.none++;
        counts.scores[problemScoreBand492(idx.score)]++;
      });
      return counts;
    }
    function scopedRows492() {
      var selected = selectedRows();
      var visible = visibleRows();
      if (!problemFilterActive492()) {
        return {
          rows: selected.length ? selected : visible,
          selectedCount: selected.length,
          scopedCount: selected.length ? selected.length : visible.length,
          filtered: false
        };
      }
      if (!selected.length) {
        return { rows: visible, selectedCount: 0,
          scopedCount: visible.length, filtered: true };
      }
      var visKeys = {};
      visible.forEach(function (r) { visKeys[r.key] = true; });
      var rows = selected.filter(function (r) { return visKeys[r.key]; });
      return { rows: rows, selectedCount: selected.length,
        scopedCount: rows.length, filtered: true };
    }
    function scopedFeedback492(scope, what) {
      var label = problemFilterLabel492();
      if (scope.filtered && scope.selectedCount
          && scope.scopedCount !== scope.selectedCount) {
        return 'নির্বাচিত ' + scope.selectedCount
          + 'টির মধ্যে ফিল্টারে আছে ' + scope.scopedCount
          + 'টি — ' + scope.scopedCount + 'টির ' + what
          + ' (ফিল্টার: ' + label + ')';
      }
      return scope.scopedCount + 'টি আবেদনের ' + what
        + (scope.filtered ? ' (ফিল্টার: ' + label + ')' : '');
    }
    function nirikkhaMask491(text) {
      return String(text == null ? '' : text)
        .replace(/\b01[3-9]\d{8}\b/g, function (m) {
          return m.slice(0, 2) + '******' + m.slice(-3);
        })
        .replace(/\b\d{13,17}\b/g, function (m) {
          return '*******' + m.slice(-4);
        });
    }
    function nirikkhaDhakaDate491(date) {
      var d = date instanceof Date ? date : new Date(date || Date.now());
      try {
        var parts = {};
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Dhaka', day: '2-digit', month: '2-digit',
          year: 'numeric', hour: 'numeric', minute: '2-digit',
          hour12: true
        }).formatToParts(d).forEach(function (p) { parts[p.type] = p.value; });
        return parts.day + '/' + parts.month + '/' + parts.year
          + ' ' + parts.hour + ':' + parts.minute + ' '
          + String(parts.dayPeriod || '').toUpperCase();
      } catch (e) { return d.toLocaleString(); }
    }
    function nirikkhaCopyText491(o) {
      var opts = o || {};
      var findings = Array.isArray(opts.findings) ? opts.findings : [];
      var lines = [
        'খানা নিরীক্ষা — ' + (opts.headName || '—'),
        'আবেদন আইডি: ' + (opts.applicationId || '—')
          + '   খসড়া আইডি: ' + (opts.draftId || '—'),
        'স্কোর: ' + (opts.score == null ? '—' : opts.score) + '/100'
          + '   ত্রুটি ' + (Number(opts.errorCount) || 0)
          + ' · সতর্কতা ' + (Number(opts.warningCount) || 0),
        'তারিখ: ' + nirikkhaDhakaDate491(opts.date)
      ];
      if (opts.selectedCount != null) {
        lines.push('নির্বাচিত সমস্যা: ' + opts.selectedCount + 'টি');
      }
      if (opts.filterLabel) lines.push('ফিল্টার: ' + opts.filterLabel);
      lines.push('');
      if (!findings.length && !opts.selectedCount) {
        lines.push('কোনো সমস্যা পাওয়া যায়নি।');
      }
      findings.forEach(function (f) {
        lines.push('[' + f.severityBn + '] ' + f.categoryBn + ' — '
          + nirikkhaMask491(f.message)
          + (f.fix ? ' করণীয়: ' + nirikkhaMask491(f.fix) : '')
          + ' (' + f.code + ')');
      });
      var notChecked = Array.isArray(opts.notChecked) ? opts.notChecked : [];
      lines.push('যা যাচাই হয়নি: '
        + (notChecked.length
          ? nirikkhaMask491(notChecked.join('; ')) : '—'));
      if (Number(opts.excludedCount) > 0) {
        lines.push('বাদ দেওয়া সমস্যা: ' + opts.excludedCount
          + 'টি (রিপোর্টে দেখানো হয়নি)');
      }
      if (opts.note != null) {
        lines.push('');
        lines.push('নোট: ' + (String(opts.note || '').trim()
          ? nirikkhaMask491(String(opts.note).trim()) : '—'));
      }
      return lines.join('\n');
    }
    function nirikkhaAuditKey491(audit, ctx) {
      if (ctx && ctx.key) return String(ctx.key);
      return String((audit && (audit.key || audit.id || audit.label)) || 'audit');
    }
    function nirikkhaState491(key) {
      if (!helperState.nirikkha491) helperState.nirikkha491 = {};
      if (!helperState.nirikkha491[key]) {
        helperState.nirikkha491[key] = {
          excluded: {}, selected: {}, note: '',
          excludeOpen: '', copyFailed: '', noteDraft: null, noteInclude: false, noteFeedback: ''
        };
      }
      return helperState.nirikkha491[key];
    }
    function nirikkhaIds491(audit) {
      // (helper-v69) Exact fields only: audit.id / audit.key
      // carry the preview/record ID and must never be shown
      // or copied as আবেদন আইডি.
      if (!audit || typeof audit !== 'object') {
        return { applicationId: '', draftId: '' };
      }
      var exclude = [digits(audit.previewId || ''),
        digits(audit.recordId || '')].filter(Boolean);
      var exact = exactIds498([audit], exclude);
      return { applicationId: exact.applicationId,
        draftId: exact.draftId };
    }
    function auditFindingsHtml(audit, ctx) {
      ctx = ctx || {};
      var key = nirikkhaAuditKey491(audit, ctx);
      var st = nirikkhaState491(key);
      var wrong = nirikkhaWrongFindings491(audit);
      var live = {};
      wrong.forEach(function (f) { live[nirikkhaFingerprint491(f)] = true; });
      Object.keys(st.excluded).forEach(function (fp) {
        if (!live[fp]) delete st.excluded[fp];
      });
      Object.keys(st.selected).forEach(function (fp) {
        if (!live[fp] || st.excluded[fp]) delete st.selected[fp];
      });
      var active = wrong.filter(function (f) {
        return !st.excluded[nirikkhaFingerprint491(f)];
      });
      var excluded = wrong.filter(function (f) {
        return !!st.excluded[nirikkhaFingerprint491(f)];
      });
      // Saved audit counts exact (topFindings is capped, so
      // recounting shown findings can differ from main Helper).
      var savedIdx498 = audit && audit.problemIndex;
      var errorCount = savedIdx498 && savedIdx498.errors != null
        ? Number(savedIdx498.errors)
        : wrong.filter(function (f) {
          return f.severity === 'high';
        }).length;
      var warningCount = savedIdx498 && savedIdx498.warnings != null
        ? Number(savedIdx498.warnings)
        : wrong.length - errorCount;
      var ids = nirikkhaIds491(audit);
      var headName = ctx.headName
        || (audit && audit.summary && audit.summary.headName) || '';
      var shown = active.slice();
      var selectedActive = active.filter(function (f) {
        return !!st.selected[nirikkhaFingerprint491(f)];
      });
      var shownSelected = shown.filter(function (f) {
        return !!st.selected[nirikkhaFingerprint491(f)];
      }).length;
      function rowHtml(f, isExcluded) {
        var fp = nirikkhaFingerprint491(f);
        var sevCls = f.severity === 'high' ? 'sev-error' : 'sev-warning';
        var html = '<tr class="fch-nir-row ' + sevCls
          + (!isExcluded && st.selected[fp] ? ' is-selected' : '') + '">'
          + '<td class="fch-nir-check">'
          + (isExcluded ? '' : '<input type="checkbox" data-nir-select="'
            + esc(fp) + '" data-nir-key="' + esc(key) + '"'
            + (st.selected[fp] ? ' checked' : '')
            + ' aria-label="কপির জন্য নির্বাচন করুন">')
          + '</td><td class="fch-nir-main">'
          + '<span class="fch-nir-sev ' + sevCls + '">'
          + esc(f.severityBn) + '</span> '
          + '<span class="fch-nir-field">' + esc(f.categoryBn)
          + ' — </span>' + esc(f.message)
          + (f.advisory ? ' <span class="fch-nir-note-inline">'
            + '(স্কোরে ধরা হয়নি)</span>' : '')
          + (f.fix ? '<div class="fch-nir-fix">করণীয়: '
            + esc(f.fix) + '</div>' : '')
          + '<span class="fch-nir-code">' + esc(f.code) + '</span>';
        if (isExcluded) {
          html += '<div class="fch-nir-fix">কারণ: '
            + esc((st.excluded[fp] && st.excluded[fp].reason) || '—')
            + '</div>';
        } else if (st.excludeOpen === fp) {
          html += '<div class="fch-nir-exclude-box">'
            + '<input type="text" data-nir-exclude-reason="1" '
            + 'placeholder="বাদ দেওয়ার কারণ (ঐচ্ছিক)" '
            + 'aria-label="বাদ দেওয়ার কারণ">'
            + '<button type="button" class="fch-nir-action" '
            + 'data-nir-exclude-confirm="' + esc(fp)
            + '" data-nir-key="' + esc(key) + '">নিশ্চিত করুন</button>'
            + '<button type="button" class="fch-nir-action" '
            + 'data-nir-exclude-cancel="1" data-nir-key="'
            + esc(key) + '">বাতিল</button></div>';
        }
        html += '</td><td class="fch-nir-actions">'
          + (isExcluded
            ? '<button type="button" class="fch-nir-action" '
              + 'data-nir-restore="' + esc(fp) + '" data-nir-key="'
              + esc(key) + '">ফিরিয়ে আনুন</button>'
            : '<button type="button" class="fch-nir-action" '
              + 'data-nir-exclude="' + esc(fp) + '" data-nir-key="'
              + esc(key) + '">বাদ দিন</button>')
          + '</td></tr>';
        return html;
      }
      function groupHtml(sevKey, label) {
        var group = shown.filter(function (f) {
          return sevKey === 'high'
            ? f.severity === 'high' : f.severity !== 'high';
        });
        if (!group.length) return '';
        return '<div class="fch-nir-group-title">' + esc(label)
          + ' (' + group.length + ')</div>'
          + '<table class="fch-nir-table"><tbody>'
          + group.map(function (f) { return rowHtml(f, false); }).join('')
          + '</tbody></table>';
      }
      var idHtml = '';
      if (ids.applicationId) {
        idHtml = ' <button type="button" class="fch-nir-id" '
          + 'data-nir-copy-id="' + esc(ids.applicationId) + '" '
          + 'title="আবেদন আইডি কপি করুন" aria-label="আবেদন আইডি কপি করুন"><span>আবেদন আইডি: '
          + esc(ids.applicationId) + '</span>' + fchIcon('copy') + '</button>';
      } else if (ids.draftId) {
        idHtml = ' <button type="button" class="fch-nir-id is-draft" '
          + 'data-nir-copy-id="' + esc(ids.draftId) + '" '
          + 'title="খসড়া আইডি কপি করুন" aria-label="খসড়া আইডি কপি করুন"><span>খসড়া আইডি: '
          + esc(ids.draftId) + '</span>' + fchIcon('copy') + '</button>';
      }
      var notChecked = nirikkhaNotCheckedBn491(audit && audit.notChecked);
      // (helper-v67) Clear three-score header on every one-check
      // audit: PMT calculated, Server Score when present, audit
      // score. No ধরন/গুরুত্ব/অবস্থা filter here — that filter is
      // only on the All Helper List.
      var calc496 = audit && audit.pmtCalculated;
      var server496 = audit && audit.serverScore != null
        ? audit.serverScore
        : (calc496 && calc496.serverScore != null
          ? calc496.serverScore : null);
      var pmtHtml496 = '';
      if (!ctx.batch) {
        pmtHtml496 = '<span class="fch-nir-score">PMT স্কোর (হিসাব করা): '
          + (calc496 && calc496.available
            ? '<b>' + esc(calc496.score) + '</b>'
              + (calc496.match ? ' ✓' : '')
            : '<b>—</b>')
          + '</span>'
          + (server496 == null ? ''
            : '<span class="fch-nir-score">সার্ভার স্কোর: <b>'
              + esc(server496) + '</b>'
              + (calc496 && calc496.available
                ? (calc496.match ? ' · মিলেছে ✓'
                  : ' · মিলেনি (পার্থক্য '
                    + (calc496.difference > 0 ? '+' : '')
                    + esc(calc496.difference) + ')')
                : '')
              + '</span>')
          + (calc496 && !calc496.available && calc496.reason
            ? '<span class="fch-nir-score-reason">'
              + esc(calc496.reason) + '</span>' : '');
      }
      var html = '<div class="fch-nir" data-nir-report="' + esc(key) + '">'
        + '<div class="fch-nir-scores">'
        + pmtHtml496
        + '<span class="fch-nir-score">'
        + (ctx.batch ? '' : 'নিরীক্ষা স্কোর: <b>'
          + (audit && audit.score != null ? audit.score : '—')
          + '/100</b> · ')
        + 'ত্রুটি ' + errorCount + ' · সতর্কতা ' + warningCount
        + (excluded.length ? ' · বাদ দেওয়া ' + excluded.length : '')
        + idHtml + '</span></div>';
      {
        html += '<div class="fch-nir-select-bar">'
          + '<input type="checkbox" data-nir-select-all="1" '
          + 'data-nir-key="' + esc(key) + '"'
          + (shown.length && shownSelected === shown.length
            ? ' checked' : '')
          + ' aria-label="সব নির্বাচন করুন"> সব নির্বাচন করুন'
          + ' · নির্বাচিত: ' + selectedActive.length + 'টি'
          + '</div>';
        if (!wrong.length) {
          html += '<div class="fch-nir-empty">'
            + 'কোনো সমস্যা পাওয়া যায়নি।</div>';
        }
        html += groupHtml('high', 'ত্রুটি')
          + groupHtml('warning', 'সতর্কতা');
      }
      if (excluded.length) {
        html += '<div class="fch-nir-excluded">'
          + '<div class="fch-nir-group-title">বাদ দেওয়া সমস্যা ('
          + excluded.length + ')</div>'
          + '<table class="fch-nir-table"><tbody>'
          + excluded.map(function (f) { return rowHtml(f, true); }).join('')
          + '</tbody></table></div>';
      }
      if (notChecked.length) {
        html += '<div class="fch-nir-notchecked">'
          + '<div>যা যাচাই হয়নি</div><ul>'
          + notChecked.map(function (x) {
            return '<li>' + esc(x) + '</li>';
          }).join('') + '</ul></div>';
      }
      if (ctx.rowKey) {
        var savedNote492 = (helperState.notes[ctx.rowKey] || {}).note || '';
        var draftNote492 = st.noteDraft != null ? st.noteDraft : savedNote492;
        html += '<div class="fch-nir-note-panel">'
          + '<label class="fch-nir-note-label">নোট'
          + '<textarea class="fch-nir-note" rows="2" data-nir-note="1" '
          + 'data-nir-key="' + esc(key) + '">'
          + esc(draftNote492) + '</textarea></label>'
          + '<div class="fch-nir-note-actions">'
          + '<button type="button" class="fch-nir-copy-btn" '
          + 'data-nir-add-note="' + esc(ctx.rowKey) + '" '
          + 'data-nir-key="' + esc(key)
          + '">নোট হিসেবে যোগ করুন</button>'
          + (savedNote492
            ? '<button type="button" class="fch-nir-action" '
              + 'data-nir-delete-note="' + esc(ctx.rowKey) + '" '
              + 'data-nir-key="' + esc(key) + '">নোট মুছুন</button>'
            : '')
          + '<label class="fch-nir-note-include">'
          + '<input type="checkbox" data-nir-note-include="1" '
          + 'data-nir-key="' + esc(key) + '"'
          + (st.noteInclude ? ' checked' : '')
          + '> কপিতে নোট যোগ করুন</label>'
          + (st.noteFeedback
            ? '<span class="fch-nir-note-feedback" role="status">'
              + esc(st.noteFeedback) + '</span>' : '')
          + '</div></div>';
      } else {
        html += '<label class="fch-nir-note-label">নোট (ঐচ্ছিক)'
          + '<textarea class="fch-nir-note" rows="2" data-nir-note="1" '
          + 'data-nir-key="' + esc(key) + '">'
          + esc(st.note) + '</textarea></label>';
      }
      html += '<div class="fch-nir-copy-row">'
        + '<button type="button" class="fch-nir-copy-btn" '
        + 'data-nir-copy="selected" data-nir-key="' + esc(key) + '"'
        + (selectedActive.length ? '' : ' disabled')
        + '>নির্বাচিত ' + selectedActive.length + 'টি কপি করুন</button>'
        + '<button type="button" class="fch-nir-copy-btn" '
        + 'data-nir-copy="all" data-nir-key="' + esc(key)
        + '">সব সমস্যা কপি</button>'
        + (selectedActive.length === 0 && active.length
          ? '<span class="fch-nir-copy-hint">'
            + 'কপি করতে সমস্যা নির্বাচন করুন</span>' : '')
        + '<span class="fch-nir-copy-status" role="status"></span></div>'
        + (st.copyFailed
          ? '<div class="fch-nir-copy-status">কপি হয়নি — '
            + 'রিপোর্টের লেখা নিজে নির্বাচন করুন</div>'
            + '<textarea class="fch-nir-copy-fallback" rows="8" '
            + 'readonly>' + esc(st.copyFailed) + '</textarea>'
          : '')
        + '</div>';
      // Stash render context for copy binding (session only).
      st._ctx = {
        headName: headName, score: audit && audit.score,
        errorCount: errorCount, warningCount: warningCount,
        applicationId: ids.applicationId, draftId: ids.draftId,
        excludedCount: excluded.length, filterLabel: '',
        notChecked: notChecked, rowKey: ctx.rowKey || '',
        shownFps: shown.map(nirikkhaFingerprint491),
        selectedFps: selectedActive.map(nirikkhaFingerprint491),
        wrongByFp: {}
      };
      wrong.forEach(function (f) {
        st._ctx.wrongByFp[nirikkhaFingerprint491(f)] = f;
      });
      return html;
    }
    function nirikkhaCopyTextFor491(key, mode) {
      var st = nirikkhaState491(key);
      var c = st._ctx || {};
      var fps = mode === 'selected'
        ? (c.selectedFps || []) : (c.shownFps || []);
      var findings = fps.map(function (fp) {
        return (c.wrongByFp || {})[fp];
      }).filter(Boolean);
      return nirikkhaCopyText491({
        headName: c.headName, score: c.score,
        errorCount: c.errorCount, warningCount: c.warningCount,
        applicationId: c.applicationId, draftId: c.draftId,
        findings: findings, excludedCount: c.excludedCount,
        filterLabel: mode === 'selected' ? '' : c.filterLabel,
        selectedCount: mode === 'selected' ? findings.length : null,
        note: c.rowKey
          ? (st.noteInclude
            ? ((helperState.notes[c.rowKey] || {}).note || '') : null)
          : st.note,
        notChecked: c.notChecked, date: new Date()
      });
    }
    function nirikkhaCopy491(text) {
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.focus(); ta.select();
          var ok = document.execCommand('copy');
          ta.remove();
          return !!ok;
        } catch (e) { return false; }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text)
          .then(function () { return true; })
          .catch(function () { return fallback(); });
      }
      return Promise.resolve(fallback());
    }
    function auditFindingsPrintHtml(audit) {
      var wrong = nirikkhaWrongFindings491(audit);
      var errors = wrong.filter(function (f) {
        return f.severity === 'high';
      }).length;
      var ids = nirikkhaIds491(audit);
      var html = '<p>স্কোর: '
        + (audit && audit.score != null ? audit.score : '—')
        + '/100 · ত্রুটি ' + errors + ' · সতর্কতা '
        + (wrong.length - errors)
        + (ids.applicationId
          ? ' · আবেদন আইডি: ' + esc(ids.applicationId) : '')
        + (ids.draftId
          ? ' · খসড়া আইডি: ' + esc(ids.draftId) : '')
        + '</p>';
      if (!wrong.length) {
        html += '<p>কোনো সমস্যা পাওয়া যায়নি।</p>';
      } else {
        html += '<table><thead><tr><th>গুরুত্ব</th><th>ধরন</th>'
          + '<th>সমস্যা</th><th>করণীয়</th><th>কোড</th></tr></thead>'
          + '<tbody>' + wrong.map(function (f) {
            return '<tr><td>' + esc(f.severityBn) + '</td><td>'
              + esc(f.categoryBn) + '</td><td>' + esc(f.message)
              + '</td><td>' + esc(f.fix) + '</td><td>'
              + esc(f.code) + '</td></tr>';
          }).join('') + '</tbody></table>';
      }
      if (((audit && audit.notChecked) || []).length) {
        html += '<h3>যা যাচাই হয়নি</h3><ul>'
          + nirikkhaNotCheckedBn491(audit.notChecked).map(function (x) {
            return '<li>' + esc(x) + '</li>';
          }).join('') + '</ul>';
      }
      return html;
    }

    // (helper-v62) Household annual-income total. Saved 0 is a
    // real value and counts; blank/null/non-numeric is missing.
    // Slim applied rows mark absent income unavailable — that is
    // not blank, so it neither names a missing field nor lets a
    // partial total false-alert. Head income may live on the head
    // object while the Self row is blank (and vice versa).
    function auditHouseholdIncome485(members, head) {
      var keys = ['income', 'yearly_income', 'estimate_annual_income'];
      function parseIncome(raw) {
        if (raw === undefined || raw === null) return null;
        if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
        var text = String(raw).trim()
          .replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); })
          .replace(/[,_\s]/g, '');
        if (!text) return null;
        var n = Number(text);
        return Number.isFinite(n) ? n : null;
      }
      var total = 0, missing = [], unavailable = false;
      (members || []).forEach(function (m, idx) {
        var relation = Number(pick(m, ['relation_id', 'relationship_id']) || 0);
        var isHead = relation === 260 || m.relation === 'Self'
          || m.relation === 'Head/Self';
        var name = pick(m, ['name_en', 'name_bn', 'name'])
          || (isHead ? pick(head, ['name_en', 'name_bn', 'name']) : '');
        var label = (isHead ? 'প্রধান' : 'সদস্য ' + (idx + 1))
          + (name ? ' (' + name + ')' : '');
        if (m._auditUnavailable && m._auditUnavailable.income) {
          unavailable = true;
          return;
        }
        var value = parseIncome(pick(m, keys));
        if (value === null && isHead) value = parseIncome(pick(head, keys));
        if (value === null) missing.push(label);
        else total += value;
      });
      return {
        total: total,
        missing: missing,
        unavailable: unavailable,
        alert: !unavailable && (missing.length > 0 || total < 20000)
      };
    }
    function auditApplication(payload, meta) {
      meta = meta || {};
      var normalized = normalizeAuditPayload(payload, meta);
      var app = normalized.app;
      var head = normalized.head;
      var members = normalized.members;
      var fields = fieldMap(app);
      var findings = [], advisories = [], notChecked = [];
      function add(sev, msg) { findings.push(makeAuditFinding(sev, msg)); }
      function addRule(code, sev, msg) { findings.push(makeAuditFinding(sev, msg, code)); }
      function addAdvisory(code, msg) { advisories.push(makeAuditFinding('advisory', msg, code, true)); }
      function val(obj, keys, fieldIds) {
        var v = pick(obj, keys);
        if (v !== '') return v;
        if (fieldIds) for (var i = 0; i < fieldIds.length; i++) if (fields[fieldIds[i]] !== undefined && fields[fieldIds[i]] !== '') return fields[fieldIds[i]];
        return '';
      }
      if (!normalized.headUnavailable.name && !pick(head, ['name_en', 'name']) && !pick(head, ['name_bn'])) add('high', 'প্রধানের নাম নেই');
      if (!normalized.headUnavailable.mobile && !pick(head, ['mobile', 'mobile_number', 'phone', 'phone_number', 'contact_number'])) add('high', 'প্রধানের মোবাইল নম্বর নেই');
      else if (!normalized.headUnavailable.mobile && pick(head, ['mobile', 'mobile_number', 'phone', 'phone_number', 'contact_number'])
        && !/^01[3-9]\d{8}$/.test(normalizeMobileValue(pick(head, ['mobile', 'mobile_number', 'phone', 'phone_number', 'contact_number'])))) add('medium', 'প্রধানের মোবাইল নম্বরের ধরন ঠিক মনে হচ্ছে না');
      if (!normalized.headUnavailable.address && !pick(head, ['address_text', 'village', 'village_name', 'address'])) add('medium', 'ঠিকানা/গ্রাম নেই');
      if (!normalized.headUnavailable.ward && !pick(head, ['ward_no', 'ward', 'address_ward_name'])) add('low', 'ওয়ার্ড নেই');
      // Postcode is intentionally ignored: official-site postcode errors are not an audit issue.
      var mfs = fieldIdList(val(head, ['mfs_provider_id', 'mfs_id'], ['138']))[0] || '';
      var mfsNumber = normalizeMobileValue(pick(head, ['mfs_number', 'mfs_account_number', 'mobile_banking_number'])
        || (mfs && Number(mfs) !== 684 ? pick(head, ['mobile_number', 'mobile', 'phone', 'phone_number', 'contact_number']) : ''));
      if (mfs && Number(mfs) !== 684 && !mfsNumber) add('medium', 'MFS বেছে নেওয়া হয়েছে, কিন্তু MFS নম্বর নেই');
      if (mfsNumber && !/^01[3-9]\d{8}$/.test(digits(mfsNumber))) add('medium', 'MFS নম্বরের ধরন ঠিক মনে হচ্ছে না');
      var seenIds = {}, hashes = { nid: [], mobile: [], bank: [], dob: [] };
      var headMobile = normalizeMobileValue(pick(head, ['mobile', 'mobile_number', 'phone', 'phone_number', 'contact_number']));
      if (headMobile) hashes.mobile.push(hashValue(headMobile));
      var bank = digits(pick(head, ['bank_account_number', 'account_number']));
      if (bank) hashes.bank.push(hashValue(bank));
      var hasSpouse = false, hasHusband = false, hasWife = false;
      members.forEach(function (m, idx) {
        var label = 'সদস্য ' + (idx + 1) + (pick(m, ['name_en', 'name_bn', 'name']) ? ' (' + pick(m, ['name_en', 'name_bn', 'name']) + ')' : '');
        var id = pick(m, ['nid_or_brn', 'nid', 'brn', 'brn_id', 'verification_number']);
        var dobInfo = auditDobInfo(m);
        var dob = dobInfo.raw; var dobIso = dobInfo.iso;
        if (dobIso) hashes.dob.push(hashValue(dobIso));
        var age = dobInfo.status === 'valid' ? ageFromDob(dobIso) : null;
        var relation = Number(pick(m, ['relation_id', 'relationship_id']) || 0);
        var gender = Number(pick(m, ['gender_id', 'gender']) || 0);
        var marital = Number(pick(m, ['maritial_status_id', 'marital_status_id']) || 0);
        var profession = Number(pick(m, ['livelihood_profession_id', 'profession_id']) || 0);
        if (relation === 159 || m.relation === 'Husband') { hasSpouse = true; hasHusband = true; }
        if (relation === 186 || m.relation === 'Wife') { hasSpouse = true; hasWife = true; }
        var unavailable = m._auditUnavailable || {};
        if (!unavailable.name && !pick(m, ['name_en', 'name']) && !pick(m, ['name_bn'])) add('high', label + ': নাম নেই');
        if (dobInfo.status === 'missing' && !unavailable.dob) add('high', label + ': জন্ম তারিখ নেই (DOB missing)');
        else if (dobInfo.status === 'invalid') add('high', label + ': জন্ম তারিখ ঠিক নয় (DOB invalid: ' + dobInfo.display + ')');
        else if (dobInfo.status === 'year') add('high', label + ': জন্ম তারিখ অসম্পূর্ণ (DOB year only: ' + dobInfo.year + ')');
        if (!id && !unavailable.id) add('medium', label + ': NID/BRN নেই');
        else if (id && !validId(id)) add('high', label + ': NID/BRN-এর ধরন ঠিক মনে হচ্ছে না');
        else {
          var h = hashValue(id); hashes.nid.push(h);
          if (seenIds[h]) add('high', label + ': একই পরিবারে একই NID/BRN একাধিকবার আছে');
          seenIds[h] = true;
        }
        if (idx > 0 || relation !== 260) {
          if (!unavailable.father && !pick(m, ['father_name_bn', 'father_name', 'father_name_en'])) add('medium', label + ': বাবার নাম নেই');
          if (!unavailable.mother && !pick(m, ['mother_name_bn', 'mother_name', 'mother_name_en'])) add('medium', label + ': মায়ের নাম নেই');
        }
        var religionRaw = pick(m, ['religion_id', 'religion']);
        var religionId = Number(religionRaw && typeof religionRaw === 'object'
          ? (religionRaw.id ?? religionRaw.value) : religionRaw);
        if (religionId && [96,97,98,99,100].indexOf(religionId) < 0) {
          add('high', label + ': ধর্মের ID ঠিক নয় (' + religionId + '), ওয়েবসাইটের ধর্ম ID 96–100 হবে');
        }
        var relationGender = { 157: 23, 158: 24, 159: 23, 160: 23, 161: 24,
          173: 23, 174: 24, 175: 23, 176: 24, 177: 23, 178: 24,
          179: 23, 180: 24, 187: 23, 182: 24, 183: 23, 184: 24,
          186: 24 }[relation];
        if (relationGender && gender && gender !== 95 && gender !== relationGender) {
          add('high', label + ': সম্পর্ক ও লিঙ্গ মিলছে না');
        }
        if (relation === 260 && gender === 23) add('high', label + ': ফ্যামিলি কার্ডের প্রধান পুরুষ');
        if (!unavailable.marital && marital
            && [159, 186, 182, 187].indexOf(relation) >= 0 && marital !== 101) {
          add('high', label + ': সম্পর্ক বিবাহিতের, কিন্তু বৈবাহিক অবস্থা বিবাহিত নয়');
        }
        if (!unavailable.marital && gender === 23 && marital === 103) {
          add('high', label + ': পুরুষের বৈবাহিক অবস্থা বিধবা (103) নয়, বিপত্নীক (276) হবে');
        }
        if (!unavailable.marital && gender === 24 && marital === 276) {
          add('high', label + ': মহিলার বৈবাহিক অবস্থা বিপত্নীক (276) নয়, বিধবা (103) হবে');
        }
        if (!unavailable.marital && age !== null && age < 18 && [103, 104, 244, 245, 276].indexOf(marital) >= 0) add('high', label + ': বয়স ১৮ বছরের কম, কিন্তু বৈবাহিক অবস্থা অবিবাহিত নয়');
        if (!unavailable.profession && !unavailable.student && age !== null && age >= 6 && age <= 24 && profession === 220 && Number(pick(m, ['is_currently_student']) || 0) !== 1) add('medium', label + ': পেশা শিক্ষার্থী, কিন্তু শিক্ষার্থী কিনা ‘না’ দেওয়া আছে');
        if (!unavailable.profession && age !== null && age < 4 && profession === 220) add('medium', label + ': বয়স ৪ বছরের কম, কিন্তু পেশা শিক্ষার্থী');
        var edu = Number(pick(m, ['education_id', 'education_status_id']) || 0), lit = Number(pick(m, ['literacy_id']) || 0);
        // Literacy ids: 241 read+write, 242 read only, 243 neither.
        // Education 88 (নিরক্ষর) pairs with 243; any real education
        // pairs with 241/242. The reverse pairings are the mismatch.
        if (!unavailable.education && !unavailable.literacy && edu === 88 && (lit === 241 || lit === 242)) add('medium', label + ': শিক্ষা নিরক্ষর, কিন্তু সাক্ষরতার তথ্যে পড়তে/লিখতে পারেন বলা আছে');
        if (!unavailable.education && !unavailable.literacy && edu > 88 && lit === 243) add('low', label + ': শিক্ষা আছে, কিন্তু সাক্ষরতার তথ্যে কোনোটিই পারেন না বলা আছে');
        var income = Number(pick(m, ['income', 'yearly_income', 'estimate_annual_income']) || 0);
        if (!unavailable.profession && !unavailable.income && [210,211,212,213,214,215,216,217,218,219,221].indexOf(profession) >= 0 && age !== null && age >= 18 && income === 0) add('medium', label + ': উপার্জনের পেশা, কিন্তু আয় ০');
        if (income < 0 || income > 10000000) add('medium', label + ': আয় অস্বাভাবিক মনে হচ্ছে');
        var ssnp = Number(pick(m, ['is_ssnp_covered']) || 0), dss = Number(pick(m, ['is_dss_training_or_financial_benefit']) || 0);
        var cards = pick(m, ['facilities_ids', 'govt_card_ids', 'card_ids']);
        var cardList = Array.isArray(cards) ? cards.map(Number) : (cards ? [Number(cards)] : []);
        if (!unavailable.ssnp && cardList.length && cardList.indexOf(185) < 0 && !ssnp) add('medium', label + ': সরকারি কার্ড বেছে নেওয়া হয়েছে, কিন্তু SSNP ‘না’ দেওয়া আছে');
        if (!unavailable.dss && ssnp && cardList.indexOf(162) >= 0 && !dss) add('medium', label + ': SSNP ও সমাজসেবা ভাতা আছে, কিন্তু DSS ‘না’ দেওয়া আছে');
        if (!unavailable.ssnp && dss && !ssnp) add('medium', label + ': DSS ‘হ্যাঁ’, কিন্তু SSNP ‘না’');
        // (helper-v61) Disabled Yes is exactly 1/true/yes;
        // 0, 2, No, false are not disabled. Type-none Low
        // fires only for disabled Yes missing type.
        var disabledRaw = pick(m, ['is_disabled', 'is_member_disabled', 'disabled']);
        var disabled = (disabledRaw === 1 || disabledRaw === '1'
          || disabledRaw === true
          || /^(yes|হ্যাঁ|হাঁ)$/i.test(String(disabledRaw || '').trim())) ? 1 : 0;
        var health = Number(pick(m, ['health_status_id', 'health_condition_id']) || 0);
        if (!unavailable.health && disabled && health && [204, 205, 206].indexOf(health) < 0) add('medium', label + ': প্রতিবন্ধী ‘হ্যাঁ’, কিন্তু স্বাস্থ্যের অবস্থা প্রতিবন্ধী নয়');
        if (!unavailable.health && !unavailable.disabled && health === 206 && !disabled) add('medium', label + ': স্বাস্থ্যের অবস্থা প্রতিবন্ধী, কিন্তু প্রতিবন্ধী কিনা ‘না’ দেওয়া আছে');
        if (!unavailable.disabilityType && disabled && !pick(m, ['disability_type_id'])) add('low', label + ': প্রতিবন্ধিতার ধরন নেই');
        // Broader conservative checks (helper-v25). Each fires only
        // when the underlying values are actually present, so slim
        // applied detail does not gain false findings.
        var nameEn = String(pick(m, ['name_en']) || ''), nameBn = String(pick(m, ['name_bn']) || '');
        if (/\d/.test(nameEn + nameBn)) add('medium', label + ': নামে সংখ্যা আছে');
        if (nameEn && /[\u0980-\u09FF]/.test(nameEn)) add('low', label + ': ইংরেজি নামে বাংলা অক্ষর আছে');
        if (nameBn && /[A-Za-z]/.test(nameBn)) add('low', label + ': বাংলা নামে ইংরেজি অক্ষর আছে');
        var fatherBn = String(pick(m, ['father_name_bn', 'father_name']) || '').trim();
        var motherBn = String(pick(m, ['mother_name_bn', 'mother_name']) || '').trim();
        if (fatherBn && motherBn && fatherBn === motherBn) add('low', label + ': বাবা ও মায়ের নাম একই দেওয়া আছে');
        if (!unavailable.education && age !== null && edu) {
          if ((edu === 92 || edu === 93) && age < 18) add('medium', label + ': বয়সের তুলনায় শিক্ষাগত যোগ্যতা বেশি মনে হচ্ছে');
          else if (edu === 91 && age < 15) add('medium', label + ': বয়সের তুলনায় শিক্ষাগত যোগ্যতা বেশি মনে হচ্ছে');
          else if (edu === 90 && age < 13) add('low', label + ': বয়সের তুলনায় শিক্ষাগত যোগ্যতা বেশি মনে হচ্ছে');
        }
        if (!unavailable.profession && age !== null) {
          if ([212, 213, 215].indexOf(profession) >= 0 && age < 18) add('medium', label + ': বয়স ১৮ বছরের কম, কিন্তু প্রাপ্তবয়স্কদের পেশা দেওয়া আছে');
          if (profession === 223 && age < 40) add('low', label + ': বয়সের তুলনায় অবসরপ্রাপ্ত পেশা অস্বাভাবিক মনে হচ্ছে');
          if (profession === 220 && age > 35) add('low', label + ': বয়সের তুলনায় শিক্ষার্থী পেশা যাচাই করা দরকার');
        }
        if (!unavailable.income && income > 0) {
          if ([220, 222, 225, 275].indexOf(profession) >= 0 && income > 300000) add('low', label + ': পেশার তুলনায় আয় বেশি মনে হচ্ছে');
          if ([214, 216, 218, 219].indexOf(profession) >= 0 && income > 600000) add('low', label + ': পেশার তুলনায় আয় বেশি মনে হচ্ছে');
        }
        var idDigits = digits(id);
        if (idDigits && /^(\d)\1+$/.test(idDigits)) add('medium', label + ': NID/BRN নম্বরটি সাজানো মনে হচ্ছে');
        if (idDigits.length === 17 && dobInfo.status === 'missing') {
          add('high', label + ': ১৭ অঙ্কের NID/BRN গ্রহণযোগ্য নয়: জন্ম তারিখ নেই, তাই জন্ম সাল যাচাই করা যায়নি (নম্বর শুরু ' + idDigits.slice(0, 4) + ')');
        } else if (idDigits.length === 17 && dobInfo.status === 'invalid') {
          add('high', label + ': ১৭ অঙ্কের NID/BRN গ্রহণযোগ্য নয়: জন্ম তারিখ ঠিক নয় (' + dobInfo.display + ')'
            + (dobInfo.year ? ', DOB year ' + dobInfo.year : '')
            + ', so birth year cannot be verified (ID starts ' + idDigits.slice(0, 4) + ')');
        } else if (idDigits.length === 17 && idDigits.slice(0, 4) !== dobInfo.year) {
          add('high', label + ': ১৭ অঙ্কের NID/BRN গ্রহণযোগ্য নয়: জন্ম সাল ' + dobInfo.year + ' দিয়ে শুরু হতে হবে, কিন্তু শুরু ' + idDigits.slice(0, 4));
        }
        if (age !== null && age < 18 && idDigits.length === 10) add('medium', label + ': বয়স ১৮ বছরের কম, কিন্তু ১০ অঙ্কের NID দেওয়া আছে');
        // Selected identity/name/DOB heuristics (helper-v55).
        // Advisory only where a real household can explain it.
        var idDigits2 = digits(id);
        if (idDigits2 && (/^(\d)\1+$/.test(idDigits2)
          || '0123456789'.indexOf(idDigits2.slice(0, 6)) >= 0
          || '9876543210'.indexOf(idDigits2.slice(0, 6)) >= 0)) {
          addAdvisory('FC-IDENTITY', label + ': NID/BRN নম্বরের ধরন সাজানো মনে হচ্ছে (শেষাংশ •••' + idDigits2.slice(-3) + ')');
        }
        if (age !== null && age < 16 && (idDigits2.length === 10 || idDigits2.length === 13)) {
          addRule('FC-IDENTITY', 'high', label + ': বয়স ১৬ বছরের কম, কিন্তু NID ধরনের নম্বর দেওয়া আছে');
        }
        if (dobIso && /-01-01$/.test(dobIso)) {
          addAdvisory('FC-DOB', label + ': জন্ম তারিখ ১ জানুয়ারি — অনুমানে বসানো হতে পারে');
        }
        if (age !== null && age > 100) addAdvisory('FC-DOB', label + ': বয়স ১০০ বছরের বেশি — জন্ম তারিখ যাচাই করুন');
        [nameEn, nameBn].forEach(function (nm) {
          var clean = String(nm || '').trim();
          if (/^(test|abc|xxx|asdf|aaa|na|n\/a|none|null)$/i.test(clean) || /^([A-Za-z])\1{2,}$/.test(clean)) {
            addRule('FC-NAME', 'medium', label + ': নামের ঘরে অর্থহীন/পরীক্ষামূলক লেখা আছে');
          }
          // (helper-v57) Extra spaces in a name are harmless
          // formatting (often copied from the document); name
          // matching already ignores spacing. Never flagged.
        });
        var memberMobile = normalizeMobileValue(pick(m, ['mobile_number', 'mobile', 'phone', 'phone_number']));
        if (memberMobile && !/^01[3-9]\d{8}$/.test(memberMobile)) {
          addRule('FC-BANK', 'medium', label + ': মোবাইল নম্বরের ধরন ঠিক মনে হচ্ছে না (•••' + memberMobile.slice(-3) + ')');
        }
      });
      // (helper-v62) Annual income not added / total below
      // Tk20,000: Helper warning only — never a consent or
      // Auto-Fill gate. Exact missing head/member fields + total.
      (function auditHouseholdIncomeTotal() {
        if (!members.length) return;
        var income485 = auditHouseholdIncome485(members, head);
        if (!income485.alert) return;
        var totalText = income485.total.toLocaleString('en-US');
        var missingText = income485.missing.length
          ? '; বার্ষিক আয় যোগ হয়নি: ' + income485.missing.join(', ')
          : '; প্রধান/সব সদস্যের বার্ষিক আয় যোগ হয়েছে';
        addRule('FC-INCOME-TOTAL', 'medium',
          'পরিবারের মোট বার্ষিক আয় ' + totalText + ' টাকা'
          + (income485.total < 20000 ? ' — ২০,০০০ টাকার কম' : '')
          + missingText);
      })();
      (function auditHeadReligion() {
        var represented = members.some(function (m) {
          return Number(pick(m, ['relation_id', 'relationship_id']) || 0) === 260;
        });
        if (represented) return;
        var raw = pick(head, ['religion_id', 'religion']);
        var id = Number(raw && typeof raw === 'object' ? (raw.id ?? raw.value) : raw);
        if (id && [96,97,98,99,100].indexOf(id) < 0) {
          add('high', 'প্রধানের ধর্মের ID ঠিক নয় (' + id + '), ওয়েবসাইটের ধর্ম ID 96–100 হবে');
        }
      })();
      (function auditHeadIdYear() {
        var headId = pick(head, ['nid_or_brn', 'nid', 'brn', 'brn_id',
          'verification_number', 'identity_number']);
        var headIdDigits = digits(headId);
        if (headIdDigits.length !== 17) return;
        var represented = members.some(function (m) {
          return Number(pick(m, ['relation_id', 'relationship_id']) || 0) === 260
            || digits(pick(m, ['nid_or_brn', 'nid', 'brn', 'brn_id',
              'verification_number', 'identity_number'])) === headIdDigits;
        });
        if (represented) return;
        var label = 'প্রধান' + (pick(head, ['name_en', 'name_bn', 'name'])
          ? ' (' + pick(head, ['name_en', 'name_bn', 'name']) + ')' : '');
        var info = auditDobInfo(head);
        if (info.status === 'missing') {
          add('high', label + ': ১৭ অঙ্কের NID/BRN গ্রহণযোগ্য নয়: জন্ম তারিখ নেই, তাই জন্ম সাল যাচাই করা যায়নি (নম্বর শুরু ' + headIdDigits.slice(0, 4) + ')');
        } else if (info.status === 'invalid') {
          add('high', label + ': ১৭ অঙ্কের NID/BRN গ্রহণযোগ্য নয়: জন্ম তারিখ ঠিক নয় (' + info.display + ')'
            + (info.year ? ', DOB year ' + info.year : '')
            + ', so birth year cannot be verified (ID starts ' + headIdDigits.slice(0, 4) + ')');
        } else if (headIdDigits.slice(0, 4) !== info.year) {
          add('high', label + ': ১৭ অঙ্কের NID/BRN গ্রহণযোগ্য নয়: জন্ম সাল ' + info.year + ' দিয়ে শুরু হতে হবে, কিন্তু শুরু ' + headIdDigits.slice(0, 4));
        }
      })();
      var headMarital = Number(pick(head, ['maritial_status_id', 'marital_status_id']) || (members[0] && pick(members[0], ['maritial_status_id', 'marital_status_id'])) || 0);
      if (headMarital === 101 && members.length > 1 && !hasSpouse) add('low', 'প্রধান বিবাহিত, কিন্তু সদস্যদের মধ্যে স্বামী/স্ত্রী পাওয়া যায়নি');
      if ((hasHusband || hasWife) && headMarital && headMarital !== 101) add('medium', 'স্বামী/স্ত্রী সদস্য আছে, কিন্তু প্রধানের বৈবাহিক অবস্থা বিবাহিত নয়');
      // (helper-v51) Parent-name graph: Son/Daughter father =
      // husband, mother = head. (helper-v57) No husband does
      // NOT mean father blank: a dead/absent father's real
      // name on the child's record is legitimate and kept.
      // Daughter-in-law/Son-in-law parents are their own, not
      // head/husband in-laws.
      (function () {
        var husband = members.find(function (m) {
          return Number(pick(m, ['relation_id', 'relationship_id'])) === 159
            || m.relation === 'Husband';
        });
        var wife = members.find(function (m) {
          return Number(pick(m, ['relation_id', 'relationship_id'])) === 186
            || m.relation === 'Wife';
        });
        var headRow = members.find(function (m) {
          return Number(pick(m, ['relation_id', 'relationship_id'])) === 260
            || m.relation === 'Self' || m.relation === 'Head/Self';
        }) || members[0] || head;
        var headGender = Number(pick(head, ['gender_id', 'gender'])
          || pick(headRow, ['gender_id', 'gender']) || 0);
        var fatherPerson = headGender === 23 ? headRow : husband;
        var motherPerson = headGender === 24 ? headRow : wife;
        var fatherNames = fatherPerson
          ? [pick(fatherPerson, ['name_bn']), pick(fatherPerson, ['name_en', 'name'])] : [];
        var motherNames = motherPerson
          ? [pick(motherPerson, ['name_bn']), pick(motherPerson, ['name_en', 'name'])] : [];
        var inLawNames = [pick(head, ['name_bn']), pick(head, ['name_en', 'name']),
            pick(headRow, ['name_bn']), pick(headRow, ['name_en', 'name'])]
          .concat(husband ? [pick(husband, ['name_bn']), pick(husband, ['name_en', 'name'])] : [])
          .concat(wife ? [pick(wife, ['name_bn']), pick(wife, ['name_en', 'name'])] : []);
        members.forEach(function (m, idx) {
          var rel = Number(pick(m, ['relation_id', 'relationship_id']) || 0);
          var label = 'সদস্য ' + (idx + 1)
            + (pick(m, ['name_en', 'name_bn', 'name'])
              ? ' (' + pick(m, ['name_en', 'name_bn', 'name']) + ')' : '');
          var father = pick(m, ['father_name_bn', 'father_name', 'father_name_en']);
          var mother = pick(m, ['mother_name_bn', 'mother_name', 'mother_name_en']);
          if (rel === 160 || rel === 161 || m.relation === 'Son' || m.relation === 'Daughter') {
            if (fatherPerson && father && !auditNameMatchesAny(father, fatherNames)) {
              add('medium', label + ': বাবার নাম স্বামীর নামের সঙ্গে মিলছে না');
            }
            if (motherPerson && mother && !auditNameMatchesAny(mother, motherNames)) {
              add('medium', label + ': মায়ের নাম প্রধানের নামের সঙ্গে মিলছে না');
            }
          }
          if (rel === 182 || rel === 187
              || m.relation === 'Daughter-in-law' || m.relation === 'Son-in-law') {
            if ((father && auditNameMatchesAny(father, inLawNames))
                || (mother && auditNameMatchesAny(mother, inLawNames))) {
              add('medium', label + ': বাবা/মায়ের নামে শ্বশুরবাড়ির নাম দেওয়া আছে; নিজের বাবা-মায়ের নাম হবে');
            }
          }
        });
      })();
      // (helper-v52) Relation age consistency: spouse band
      // both directions (husband older 0-15 / wife older
      // 0-5 normal; 16-20 / 6-10 uncertain; beyond out),
      // parent-child min 15 (strong 18), siblings within
      // 25, grandparents/grandchildren two generations,
      // in-law spouse band vs son/daughter. Known relation
      // with wrong age is flagged, never silently changed.
      (function auditRelationAges() {
        function relIdOf(m) {
          var id = Number(pick(m, ['relation_id', 'relationship_id']) || 0);
          return id || AUDIT_RELATION_IDS[m.relation] || 0;
        }
        function ageOf(m) {
          var info = auditDobInfo(m);
          return info.status === 'valid' ? ageFromDob(info.iso) : null;
        }
        function spouseBand(headFemale, diff) {
          if (diff === null || diff === undefined) return null;
          if (headFemale) {
            if (diff >= -5 && diff <= 15) return 'normal';
            if ((diff > 15 && diff <= 20) || (diff < -5 && diff >= -10)) return 'uncertain';
            return 'out';
          }
          if (diff >= -15 && diff <= 5) return 'normal';
          if ((diff < -15 && diff >= -20) || (diff > 5 && diff <= 10)) return 'uncertain';
          return 'out';
        }
        var headRow = members.find(function (m) { return relIdOf(m) === 260; });
        var headAge = ageOf(headRow || head);
        if (headAge === null) return;
        var headGender = Number(pick(head, ['gender_id', 'gender'])
          || (headRow && pick(headRow, ['gender_id', 'gender'])) || 24);
        var spouse = members.find(function (m) {
          return relIdOf(m) === 159 || relIdOf(m) === 186;
        });
        var spouseAge = spouse ? ageOf(spouse) : null;
        var sons = members.filter(function (m) { return relIdOf(m) === 160; });
        var daughters = members.filter(function (m) { return relIdOf(m) === 161; });
        function r1(n) { return Math.round(n * 10) / 10; }
        members.forEach(function (m, idx) {
          var rel = relIdOf(m);
          if (!rel || rel === 260) return;
          var age = ageOf(m);
          if (age === null) return;
          var label = 'সদস্য ' + (idx + 1)
            + (pick(m, ['name_en', 'name_bn', 'name'])
              ? ' (' + pick(m, ['name_en', 'name_bn', 'name']) + ')' : '');
          var diff = age - headAge;
          function parentGap(gap, who) {
            if (gap < 15) add('medium', label + ': সম্পর্কের তুলনায় বয়সের পার্থক্য '
              + r1(gap) + ' বছর (' + who + '), কমপক্ষে ১৫ হওয়ার কথা');
            else if (gap < 18) add('low', label + ': সম্পর্কের তুলনায় বয়সের পার্থক্য '
              + r1(gap) + ' বছর (' + who + '), ১৮+ হলে শক্ত প্রমাণ');
          }
          if (rel === 159 || rel === 186) {
            var band = spouseBand(headGender !== 23, diff);
            if (band === 'out') add('medium', label
              + ': স্বামী/স্ত্রীর বয়সের পার্থক্য ' + r1(diff)
              + ' বছর স্বাভাবিক সীমার বাইরে');
            else if (band === 'uncertain') add('low', label
              + ': স্বামী/স্ত্রীর বয়সের পার্থক্য ' + r1(diff)
              + ' বছর অস্বাভাবিক, প্রমাণ যাচাই দরকার');
          } else if ([157, 158, 177, 178].indexOf(rel) >= 0) {
            parentGap(diff, 'প্রধানের তুলনায়');
            if ((rel === 177 || rel === 178) && spouseAge !== null) {
              parentGap(age - spouseAge, 'স্বামী/স্ত্রীর তুলনায়');
            }
          } else if (rel === 160 || rel === 161) {
            parentGap(-diff, 'প্রধানের তুলনায়');
            // (helper-v57) No spouse-comparison parent gap for
            // Son/Daughter: the current husband/wife may be a
            // step-parent, so a <15 gap to the child is valid.
          } else if ([175, 176, 179, 180].indexOf(rel) >= 0) {
            if (Math.abs(diff) > 25) add('low', label
              + ': ভাইবোনের বয়সের পার্থক্য ' + r1(Math.abs(diff)) + ' বছর বেশি');
          } else if (rel === 173 || rel === 174) {
            if (diff < 30) add('medium', label
              + ': দাদা/দাদীর বয়সের পার্থক্য ' + r1(diff) + ' বছর, দুই প্রজন্মের জন্য কম');
            else if (diff < 35) add('low', label
              + ': দাদা/দাদীর বয়সের পার্থক্য ' + r1(diff) + ' বছর যাচাই দরকার');
          } else if (rel === 183 || rel === 184) {
            if (-diff < 30) add('medium', label
              + ': নাতি/নাতনির বয়সের পার্থক্য ' + r1(-diff) + ' বছর, দুই প্রজন্মের জন্য কম');
            else if (-diff < 35) add('low', label
              + ': নাতি/নাতনির বয়সের পার্থক্য ' + r1(-diff) + ' বছর যাচাই দরকার');
          } else if (rel === 182 || rel === 187) {
            if (-diff < 10) add('low', label
              + ': প্রধানের তুলনায় মাত্র ' + r1(-diff) + ' বছর ছোট');
            var anchor = rel === 182
              ? (sons.length === 1 ? sons[0] : null)
              : (daughters.length === 1 ? daughters[0] : null);
            if (anchor) {
              var anchorAge = ageOf(anchor);
              if (anchorAge !== null) {
                var band2 = spouseBand(rel === 187, age - anchorAge);
                if (band2 === 'out') add('medium', label
                  + ': ছেলে/মেয়ের সঙ্গে বয়সের পার্থক্য স্বামী/স্ত্রীর সীমার বাইরে');
                else if (band2 === 'uncertain') add('low', label
                  + ': ছেলে/মেয়ের সঙ্গে বয়সের পার্থক্য অস্বাভাবিক');
              }
            }
          }
        });
      })();
      var declaredCount = (fields['1'] !== undefined && fields['1'] !== null && String(fields['1']).trim() !== '') ? 0 : declaredMemberCount(head, app, fields);
      if (declaredCount > 0 && members.length) {
        // Member lists include the head (relation 260 / same NID).
        // When no self row is identifiable the head may be listed
        // separately, so only flag a count matching neither basis.
        // Q1 tops out at 10, so 10 also covers larger households.
        var headIdDigits = digits(pick(head, ['nid', 'nid_or_brn', 'brn_id', 'verification_number']));
        var hasSelf = members.some(function (m) {
          return Number(pick(m, ['relation_id', 'relationship_id']) || 0) === 260
            || (headIdDigits && digits(pick(m, ['nid_or_brn', 'nid', 'brn', 'brn_id', 'verification_number'])) === headIdDigits);
        });
        var listedCounts = hasSelf ? [members.length] : [members.length, members.length + 1];
        var countMatches = listedCounts.indexOf(declaredCount) >= 0
          || (declaredCount === 10 && members.length >= 10);
        if (!countMatches) {
          add('medium', 'ঘোষিত পরিবারের সদস্য সংখ্যা (' + declaredCount + ') ও তালিকার সদস্য সংখ্যা (' + members.length + ') মিলছে না');
        }
      }
      /* Exact programme/PMT count audit (helper-v40): a stale
       * female count 10 in a 2-member family previously scored
       * 100 because programme fields 75/77/142/139/140/141 and
       * PMT Q7 were never compared with the member list. Saved
       * option IDs decode to counts; plain printed/summary counts
       * (JSON/PDF) decode too. Head counts once. Unknown
       * gender/DOB/abroad values use a possible range instead of
       * a false exact finding (slim applied detail). */
      (function auditCounts() {
        var headIdDigits2 = digits(pick(head, ['nid', 'nid_or_brn', 'brn_id', 'verification_number']));
        var hasSelf2 = members.some(function (m) {
          return Number(pick(m, ['relation_id', 'relationship_id']) || 0) === 260
            || (headIdDigits2 && digits(pick(m, ['nid_or_brn', 'nid', 'brn', 'brn_id', 'verification_number'])) === headIdDigits2);
        });
        var people = members.slice();
        if (!hasSelf2 && (head.name_en || head.name_bn || headIdDigits2)) {
          var headPerson = normalizeAuditMember(head, true);
          headPerson.relation_id = 260; headPerson.relationship_id = 260;
          people = [headPerson].concat(people);
        }
        if (!people.length) return;
        function genderOf(m) {
          var id = Number(pick(m, ['gender_id']) || 0);
          if (id === 23 || id === 24 || id === 95) return id;
          var name = auditGenderName(pick(m, ['gender']));
          return name === 'Male' ? 23 : (name === 'Female' ? 24 : (name === 'Other' ? 95 : 0));
        }
        function abroadState(m) {
          var raw = pick(m, ['is_abroad', 'abroad', 'is_probashi', 'probashi']);
          if (raw !== '' && raw !== undefined && raw !== null) {
            return (raw === true || Number(raw) === 1 || /^(yes|true|হ্যা|হ্যাঁ)$/i.test(String(raw).trim())) ? 1 : 0;
          }
          var country = String(pick(m, ['abroad_country', 'probashi_country']) || '').trim();
          return country ? 1 : -1;
        }
        function exactAge(m) {
          var dobInfo2 = auditDobInfo(m); var iso = dobInfo2.status === 'valid' ? dobInfo2.iso : '';
          if (!iso) return null;
          var parts = iso.split('-').map(Number), now = new Date();
          var age = now.getFullYear() - parts[0];
          var month = now.getMonth() + 1, day = now.getDate();
          if (month < parts[1] || (month === parts[1] && day < parts[2])) age--;
          return age;
        }
        function rangeOf(list, predicate) {
          var known = 0, unknown = 0;
          list.forEach(function (m) {
            var r = predicate(m);
            if (r === null || r === undefined || r < 0) unknown++;
            else if (r) known++;
          });
          return { known: known, unknown: unknown, min: known, max: known + unknown };
        }
        function decodeSaved(v, optionBase, minCount, maxCount) {
          if (v === undefined || v === null || (typeof v === 'string' && v.trim() === '')) return null;
          var ids = fieldIdList(v);
          if (!ids.length) {
            var textDigits = digits(v);
            if (textDigits === '') return null;
            ids = [Number(textDigits)];
          }
          var id = ids[0];
          if (optionBase && id >= optionBase + minCount && id <= optionBase + maxCount) return id - optionBase;
          if (id >= 0 && id <= maxCount) return id;
          return NaN;
        }
        function summaryValue(keys) {
          var sources = [app.form_defaults, app, head, app.application, app.applicant];
          for (var i = 0; i < sources.length; i++) {
            var v = pick(sources[i], keys);
            if (v !== '' && v !== undefined && v !== null) return v;
          }
          return undefined;
        }
        function checkSaved(label, savedEntries, actual, cap) {
          var seen = {};
          savedEntries.forEach(function (entry) {
            if (entry.value === null || entry.value === undefined) return;
            var key = String(entry.value);
            if (seen[key]) return;
            seen[key] = true;
            var entryCap = entry.cap || cap;
            var expectedMin = Math.min(actual.min, entryCap);
            var expectedMax = Math.min(actual.max, entryCap);
            var actualText = actual.unknown
              ? (expectedMin === expectedMax ? String(expectedMax) : expectedMin + '-' + expectedMax)
              : String(expectedMax);
            if (Number.isNaN(entry.value)) {
              add('high', label + ' সংরক্ষিত অপশন/মান ঠিক নয়, প্রকৃত ' + actualText);
            } else if (entry.value < expectedMin || entry.value > expectedMax) {
              add('high', label + ' সংরক্ষিত ' + entry.value + ', প্রকৃত ' + actualText);
            }
          });
        }
        var genderRanges = {
          23: rangeOf(people, function (m) { var g = genderOf(m); return g ? g === 23 : null; }),
          24: rangeOf(people, function (m) { var g = genderOf(m); return g ? g === 24 : null; }),
          95: rangeOf(people, function (m) { var g = genderOf(m); return g ? g === 95 : null; })
        };
        checkSaved('কার্যক্রমের পুরুষ সদস্য সংখ্যা (programme male count, field 75)',
          [{ value: decodeSaved(fields['75'], 716, 0, 10) },
           { value: decodeSaved(summaryValue(['male_count', 'program_male', 'programme_male_count']), null, 0, 10) }],
          genderRanges[23], 10);
        checkSaved('কার্যক্রমের নারী সদস্য সংখ্যা (programme female count, field 77)',
          [{ value: decodeSaved(fields['77'], 726, 1, 10) },
           { value: decodeSaved(summaryValue(['female_count', 'program_female', 'programme_female_count']), null, 0, 10) }],
          genderRanges[24], 10);
        checkSaved('কার্যক্রমের হিজড়া সদস্য সংখ্যা (programme hijra count, field 142)',
          [{ value: decodeSaved(fields['142'], 709, 0, 6) },
           { value: decodeSaved(summaryValue(['other_gender_count', 'hijra_count', 'program_hijra']), null, 0, 6) }],
          genderRanges[95], 6);
        [[139, 23, 688, 'প্রবাসী পুরুষ সদস্য সংখ্যা (abroad male count, field 139)', ['abroad_male_count', 'program_abroad_male']],
         [140, 24, 695, 'প্রবাসী মহিলা সদস্য সংখ্যা (abroad female count, field 140)', ['abroad_female_count', 'program_abroad_female']],
         [141, 95, 702, 'প্রবাসী হিজড়া সদস্য সংখ্যা (abroad hijra count, field 141)', ['abroad_hijra_count', 'program_abroad_hijra']]
        ].forEach(function (def) {
          var actual = rangeOf(people, function (m) {
            var abroad = abroadState(m), gender = genderOf(m);
            if (abroad === 0) return false;
            if (abroad < 0 || !gender) return null;
            return gender === def[1];
          });
          checkSaved(def[3],
            [{ value: decodeSaved(fields[String(def[0])], def[2], 0, 6) },
             { value: decodeSaved(summaryValue(def[4]), null, 0, 6) }],
            actual, 6);
        });
        var abroadTotal = rangeOf(people, function (m) {
          var abroad = abroadState(m);
          return abroad < 0 ? null : abroad === 1;
        });
        checkSaved('প্রবাসী সদস্য সংখ্যা (abroad member count)',
          [{ value: decodeSaved(summaryValue(['bidesh_count', 'abroad_count', 'total_abroad']), null, 0, 50) }],
          abroadTotal, 50);
        var householdActual = { known: people.length, unknown: 0, min: people.length, max: people.length };
        var q1Saved = decodeSaved(fields['1'], 441, 1, 10);
        // Q1 option IDs are 442..525 (not a simple base); decode via map.
        if (fields['1'] !== undefined && fields['1'] !== null && String(fields['1']).trim() !== '') {
          var q1Ids = fieldIdList(fields['1']);
          q1Saved = q1Ids.length && PMT_COUNT_OPTIONS['1'][q1Ids[0]] !== undefined
            ? PMT_COUNT_OPTIONS['1'][q1Ids[0]]
            : decodeSaved(fields['1'], null, 1, 10);
        }
        checkSaved('ঘোষিত পরিবারের সদস্য সংখ্যা (PMT Q1 household size)',
          [{ value: q1Saved },
           { value: decodeSaved(summaryValue(['total_members']), null, 1, 50), cap: 50 }],
          householdActual, 10);
        // (helper-v49) Atik rule: a married under-18 is sometimes
        // not added as শিশু/child. Such a person may be counted
        // either as a child or as an adult/non-child, so both
        // ranges include that choice and neither saved count is a
        // high finding. Household consistency uses the same adult
        // range (saved children + adults can still total Q1).
        function marriedMinor(m) {
          var age = exactAge(m);
          if (age === null || age >= 18) return false;
          var marital = Number(pick(m, ['maritial_status_id', 'marital_status_id', 'marital_status']) || 0);
          var relation = Number(pick(m, ['relation_id', 'relationship_id']) || 0);
          return marital === 101 || relation === 159 || relation === 186
            || m.relation === 'Husband' || m.relation === 'Wife'
            || m.relation === 'Daughter-in-law' || m.relation === 'Son-in-law';
        }
        var childrenActual = rangeOf(people, function (m) {
          var age = exactAge(m);
          if (age === null || marriedMinor(m)) return null;
          return age < 18;
        });
        var adultsActual = rangeOf(people, function (m) {
          var age = exactAge(m);
          if (age === null || marriedMinor(m)) return null;
          return age >= 18;
        });
        var q7Ids = fieldIdList(fields['7']);
        var q7Saved = fields['7'] === undefined || fields['7'] === null || String(fields['7']).trim() === ''
          ? null
          : (q7Ids.length && PMT_COUNT_OPTIONS['7'][q7Ids[0]] !== undefined
            ? PMT_COUNT_OPTIONS['7'][q7Ids[0]]
            : decodeSaved(fields['7'], null, 0, 7));
        checkSaved('খানার শিশু সংখ্যা (PMT Q7 children under 18)',
          [{ value: q7Saved },
           { value: decodeSaved(summaryValue(['children_under_18', 'children_count']), null, 0, 50), cap: 50 }],
          childrenActual, 7);
        if (q1Saved !== null && q7Saved !== null && !Number.isNaN(q1Saved) && !Number.isNaN(q7Saved)
          && childrenActual.max <= 7) {
          var expectedHouseholdMin = Math.min(q7Saved + adultsActual.min, 10);
          var expectedHouseholdMax = Math.min(q7Saved + adultsActual.max, 10);
          if (q1Saved < expectedHouseholdMin || q1Saved > expectedHouseholdMax) {
            add('high', 'PMT খানা/শিশু/প্রাপ্তবয়স্ক সংখ্যা মিলছে না: খানা সংরক্ষিত ' + q1Saved
              + ', শিশু সংরক্ষিত ' + q7Saved + ' + প্রাপ্তবয়স্ক প্রকৃত '
              + (adultsActual.unknown ? adultsActual.min + '-' + adultsActual.max : adultsActual.known)
              + ' = ' + (expectedHouseholdMin === expectedHouseholdMax
                ? expectedHouseholdMax : expectedHouseholdMin + '-' + expectedHouseholdMax));
          }
        }
      })();
      var abroadMembers = members.filter(function (m) {
        return Number(pick(m, ['is_abroad', 'abroad', 'is_probashi', 'probashi']) || 0) === 1
          || String(pick(m, ['abroad_country', 'probashi_country']) || '').trim() !== '';
      });
      var abroadKnown = members.some(function (m) {
        return ['is_abroad', 'abroad', 'is_probashi', 'probashi', 'abroad_country', 'probashi_country']
          .some(function (k) { return Object.prototype.hasOwnProperty.call(m, k); });
      });
      var remittanceIds = fieldIdList(fields['29']);
      if (abroadMembers.length && remittanceIds.indexOf(276) >= 0) add('medium', 'প্রবাসী সদস্য আছে, কিন্তু রেমিট্যান্স ‘না’ দেওয়া আছে');
      if (abroadKnown && !abroadMembers.length && remittanceIds.indexOf(275) >= 0) add('low', 'রেমিট্যান্স ‘হ্যাঁ’, কিন্তু প্রবাসী সদস্য পাওয়া যায়নি');
      if (bank && (bank.length < 6 || bank.length > 20)) add('medium', 'ব্যাংক হিসাব নম্বরের দৈর্ঘ্য ঠিক মনে হচ্ছে না');
      var bankName = pick(head, ['bank_name', 'bank_branch_name', 'branch_name']);
      var bankKnown = ['bank_name', 'bank_branch_name', 'branch_name', 'bank_id', 'branch_id']
        .some(function (k) { return Object.prototype.hasOwnProperty.call(head, k); });
      if (bank && bankKnown && !bankName && !pick(head, ['bank_id', 'branch_id'])) add('low', 'ব্যাংক হিসাব আছে, কিন্তু ব্যাংক/শাখার তথ্য নেই');
      var cashRaw = app.cash_usages || head.cash_usages
        || (app.full_form_dump && app.full_form_dump.cash_usages) || null;
      var cash = (Array.isArray(cashRaw) ? cashRaw : []).map(function (c) { var o = Object.assign({}, c || {}); var cid = auditOptionId(o.lookup_id != null ? o.lookup_id : o.id, 'cash'); if (!Number.isNaN(cid)) o.lookup_id = cid; return o; });
      // Cash usage must total exactly 2500 taka; alert even when it
      // was forgotten entirely (missing/empty), not only on a wrong
      // total. Slim applied detail that carries no cash field at
      // all means unavailable, not forgotten, so it stays silent.
      if (!(normalized.slimApplied && !cashRaw)) {
        var cashTotal = cash.reduce(function (sum, c) { return sum + Number(digits(c.amount != null ? c.amount : c.value) || 0); }, 0);
        if (cashTotal !== 2500) add('high', '⚠ নগদ অর্থ ব্যবহারের মোট ' + cashTotal + ' টাকা — ঠিক 2500 টাকা হতে হবে');
      }
      // Q22 (কৃষি/অকৃষি শ্রম) is a required PMT answer with no
      // default derivation except agriculture -> 402, which the
      // panel/injector already write as pmt_occupation/form_defaults
      // 22. Flag it blank when the record actually carries PMT/head
      // occupation context: current-family (panel) and exported JSON
      // always carry that context, so a blank there is a real gap
      // (it previously scored 100). Slim applied/migrated detail is
      // a partial preview shape — Q22 absent there is unavailable,
      // not blank, so it stays silent; only an explicitly blank Q22
      // value flags in any shape.
      var q22Value = fields['22'];
      var q22Answered = !(q22Value === undefined || q22Value === null
        || (typeof q22Value === 'string' && q22Value.trim() === '')
        || (Array.isArray(q22Value) && !q22Value.some(function (v) {
          return v !== undefined && v !== null && String(v).trim() !== '';
        })));
      if (!q22Answered) {
        var q22ExplicitBlank = Object.prototype.hasOwnProperty.call(fields, '22');
        var pmtQids = ['1', '22', '25', '29', '30', '33', '36', '40', '41', '47',
          '393', '500', '536', '548', '567', '571', '579', '595'];
        var pmtContext = pmtQids.some(function (qid) {
          return Object.prototype.hasOwnProperty.call(fields, qid);
        }) || Object.keys(head).some(function (k) { return k.indexOf('pmt_') === 0; })
          || !!(app.form_defaults && typeof app.form_defaults === 'object'
            && app.form_defaults.pmt && typeof app.form_defaults.pmt === 'object');
        var panelOrJson = normalized.panelRecord || meta.source === 'panel' || meta.source === 'json';
        if (q22ExplicitBlank || (panelOrJson && pmtContext)) {
          add('medium', 'PMT Q22 (খানার কোন সদস্য কি কৃষি অথবা অকৃষি শ্রমিক হিসেবে নিয়োজিত আছেন?) ফাঁকা আছে');
        }
      }
      if (!Object.keys(fields).length && !normalized.headUnavailable.pmt) add('low', 'আবেদনের JSON-এ PMT/ফর্মের তথ্য পাওয়া যায়নি');
      else {
        // Panel/current-family and exported JSON omit PMT 567: the
        // injector derives the user default 567=568 (জাতীয় গ্রিড)
        // at Auto-Fill time. Recognize that default here so the
        // default electric fan (559) is not a false mismatch. An
        // explicit non-grid pick, and site/PDF records with 567
        // missing, still flag.
        var pmtIdList = function (v) {
          if (v === undefined || v === null || v === '') return [];
          if (Array.isArray(v)) return v.reduce(function (acc, x) { return acc.concat(pmtIdList(x)); }, []);
          if (typeof v === 'object') return pmtIdList(v.value !== undefined ? v.value : (v.id !== undefined ? v.id : v.selected_option_id));
          var n = Number(v);
          return Number.isFinite(n) ? [n] : [];
        };
        var electricityIds = pmtIdList(fields['567']);
        if (!electricityIds.length && (normalized.panelRecord || meta.source === 'panel' || meta.source === 'json')) {
          fields['567'] = 568;
          electricityIds = [568];
        }
        if (pmtIdList(fields['47']).indexOf(559) >= 0 && electricityIds.indexOf(568) < 0
          && !(normalized.slimApplied && fields['567'] === undefined)) {
          add('low', 'PMT-তে সম্পদ ও বিদ্যুতের তথ্যের মিল যাচাই করা দরকার');
        }
        var assetIds = pmtIdList(fields['47']);
        var totalIncome = members.reduce(function (sum, m) {
          return sum + Number(pick(m, ['income', 'yearly_income', 'estimate_annual_income']) || 0);
        }, 0);
        var incomeKnown = members.some(function (m) {
          return ['income', 'yearly_income', 'estimate_annual_income']
            .some(function (k) { return Object.prototype.hasOwnProperty.call(m, k); });
        });
        if (assetIds.length >= 8 && incomeKnown && totalIncome === 0) add('low', 'অনেক সম্পদ বেছে নেওয়া হয়েছে, কিন্তু পরিবারের মোট আয় ০');
        if (assetIds.indexOf(435) >= 0 && !headMobile && !normalized.headUnavailable.mobile) add('low', 'সম্পদে মোবাইল ফোন আছে, কিন্তু মোবাইল নম্বর নেই');
        var roomCount = pmtCountValue('500', fields['500'], 20) || Number(pick(head, ['no_of_room', 'rooms']) || 0);
        if (roomCount === 1 && members.length >= 8) add('low', 'সদস্য সংখ্যার তুলনায় ঘরের সংখ্যা যাচাই করা দরকার');
        if (['40', '41', '548', '571'].some(function (qid) {
          return Object.prototype.hasOwnProperty.call(fields, qid)
            && (fields[qid] === '' || fields[qid] === null
              || (Array.isArray(fields[qid]) && !fields[qid].length));
        })) add('low', 'PMT-এর একটি প্রয়োজনীয় উত্তরে ফাঁকা মান আছে');
      }
      if (normalized.photos.known) {
        if (!normalized.photos.applicant) add('low', 'আবেদনকারীর ছবি নেই');
        if (!normalized.photos.signature) add('low', 'স্বাক্ষরের ছবি নেই');
        if (!normalized.photos.house) add('low', 'বাড়ির ছবি নেই');
      }

      (function duplicateNameDobAndHeadAge() {
        var seenPerson = {};
        members.forEach(function (m, idx) {
          var info = auditDobInfo(m);
          var key = auditNameKey(pick(m, ['name_bn', 'name_en', 'name'])) + '|' + (info.iso || '');
          if (info.iso && key !== '|' + info.iso && seenPerson[key]) {
            addRule('FC-FAMILY', 'high', 'সদস্য ' + (idx + 1) + ': একই নাম ও জন্ম তারিখের সদস্য আগেও আছে');
          }
          seenPerson[key] = true;
        });
        var headInfo = auditDobInfo(head);
        if (headInfo.status === 'valid' && ageFromDob(headInfo.iso) < 18) {
          addRule('FC-FAMILY', 'high', 'প্রধানের বয়স ১৮ বছরের কম');
        }
      })();
      // Entry-user checks, only where the payload actually carries
      // entry data. No locality defaults are assumed.
      var entryRaw = app.entry_user || app.created_by || app.enumerator || app.collector || app.user
        || head.entry_user || head.created_by || head.enumerator || head.collector || {};
      if (!entryRaw || typeof entryRaw !== 'object') entryRaw = {};
      var entryName = String(pick(entryRaw, ['name_en', 'name', 'full_name', 'username'])
        || pick(app, ['entry_user_name', 'created_by_name', 'enumerator_name', 'collector_name'])
        || pick(head, ['entry_user_name', 'created_by_name', 'enumerator_name', 'collector_name']) || '').trim();
      var entryUsername = String(pick(entryRaw, ['username', 'user_name', 'login', 'user_id'])
        || pick(app, ['entry_username', 'created_by_username', 'enumerator_username'])
        || pick(head, ['entry_username', 'created_by_username', 'enumerator_username']) || '').trim();
      var entryMobile = normalizeMobileValue(pick(entryRaw, ['mobile_number', 'mobile', 'phone'])
        || pick(app, ['entry_user_mobile', 'created_by_mobile', 'enumerator_mobile', 'collector_mobile'])
        || pick(head, ['entry_user_mobile', 'created_by_mobile', 'enumerator_mobile', 'collector_mobile']));
      var entryKnown = !!(entryName || entryUsername || entryMobile);
      if (!entryKnown) notChecked.push('এন্ট্রি ইউজার: এই তথ্যে এন্ট্রি ইউজারের নাম, ইউজারনেম বা মোবাইল নেই।');
      if (entryMobile && !/^01[3-9]\d{8}$/.test(entryMobile)) {
        addRule('FC-ENTRY', 'medium', 'এন্ট্রি ব্যবহারকারীর মোবাইল নম্বরের ধরন ঠিক মনে হচ্ছে না (•••' + entryMobile.slice(-3) + ')');
      }
      var householdMobiles = [headMobile].concat(members.map(function (m) {
        return normalizeMobileValue(pick(m, ['mobile_number', 'mobile', 'phone', 'phone_number']));
      })).filter(Boolean);
      if (entryMobile && householdMobiles.indexOf(entryMobile) >= 0) {
        addRule('FC-ENTRY', 'high', 'এন্ট্রি ব্যবহারকারীর মোবাইল আবেদনকারী/সদস্যের মোবাইলের সঙ্গে এক');
      }
      if (entryName && members.some(function (m) {
        return auditNameNear(entryName, pick(m, ['name_en', 'name_bn', 'name']));
      })) addRule('FC-ENTRY', 'medium', 'এন্ট্রি ব্যবহারকারীর নাম আবেদনকারী/সদস্যের নামের সঙ্গে মিলছে');
      var entryUserMatch = entryUsername.match(/^usso\.([a-z]+)\.([a-z]+)\.e\d+$/i);
      if (entryUsername && /^usso\./i.test(entryUsername) && !entryUserMatch) {
        addAdvisory('FC-ENTRY', 'এন্ট্রি ইউজার আইডির ধরন প্রচলিত usso.<upazila>.<district>.e<number> ধরনের নয়');
      }
      if (entryUserMatch) {
        var districtText = String(pick(head, ['district_name_en', 'district_en', 'district_name', 'district'])
          || pick(app, ['district_name_en', 'district_en', 'district_name', 'district']) || '');
        var upazilaText = String(pick(head, ['upazila_name_en', 'upazila_en', 'upazila_name', 'upazila', 'thana_name_en', 'thana'])
          || pick(app, ['upazila_name_en', 'upazila_en', 'upazila_name', 'upazila', 'thana_name_en', 'thana']) || '');
        // Compare only Latin-script address text with the Latin
        // username; Bangla district text cannot prove a mismatch.
        if (/[A-Za-z]/.test(upazilaText) && !auditNameNear(entryUserMatch[1], upazilaText)) {
          addRule('FC-ENTRY', 'medium', 'এন্ট্রি ইউজারের উপজেলা আবেদনের উপজেলার সঙ্গে মিলছে না');
        }
        if (/[A-Za-z]/.test(districtText) && !auditNameNear(entryUserMatch[2], districtText)) {
          addRule('FC-ENTRY', 'medium', 'এন্ট্রি ইউজারের জেলা আবেদনের জেলার সঙ্গে মিলছে না');
        }
      }
      // Bank owner/account-name semantics. Account number itself is
      // never copied into a finding.
      var accountName = String(pick(head, ['bank_account_name', 'account_name', 'account_holder_name']) || '').trim();
      var accountOwner = String(pick(head, ['bank_account_owner', 'account_owner', 'owner_type', 'bank_owner']) || '').trim();
      var ownerSelf = accountOwner === '142' || /self|নিজ/i.test(accountOwner);
      if (ownerSelf && accountName
        && !auditNameNear(accountName, pick(head, ['name_en', 'name']))
        && !auditNameNear(accountName, pick(head, ['name_bn']))) {
        addRule('FC-BANK', 'medium', 'ব্যাংক হিসাবের মালিক নিজ, কিন্তু হিসাবের নাম প্রধানের নামের সঙ্গে মিলছে না');
      }
      if (bank && (/^(\d)\1+$/.test(bank) || '0123456789'.indexOf(bank.slice(0, 6)) >= 0)) {
        addAdvisory('FC-BANK', 'ব্যাংক হিসাব নম্বরের ধরন সাজানো মনে হচ্ছে (শেষাংশ •••' + bank.slice(-3) + ')');
      }
      if (!accountName && !accountOwner) notChecked.push('ব্যাংক হিসাবের মালিক/নাম: এই তথ্যে নেই।');

      // Cash-category semantics (total rule above stays unchanged).
      if (cash.length) {
        var cashByCategory = {}, cashSeenCategory = {};
        cash.forEach(function (c) {
          var cid = Number(c.lookup_id || c.id || 0);
          var rawAmount = c.amount != null ? c.amount : c.value;
          var amount = Number(String(rawAmount == null ? '' : rawAmount).replace(/[^0-9.\-]/g, ''));
          if (!Number.isFinite(amount)) amount = 0;
          if (cid) {
            if (cashSeenCategory[cid]) addRule('FC-CASH', 'medium', 'নগদ অর্থ ব্যবহারে একই খাত একাধিকবার আছে');
            cashSeenCategory[cid] = true;
            cashByCategory[cid] = (cashByCategory[cid] || 0) + amount;
          }
          if (amount < 0 || amount > 2500 || /\.\d/.test(String(rawAmount || ''))) {
            addRule('FC-CASH', 'medium', 'নগদ অর্থ ব্যবহারের একটি খাতে অস্বাভাবিক পরিমাণ আছে');
          }
          if (cid && [266,267,268,269,270,271,272,273,274].indexOf(cid) < 0) {
            addRule('FC-CASH', 'medium', 'নগদ অর্থ ব্যবহারে অজানা খাত আছে');
          }
          if (cid === 274 && amount === 0 && String(c.other_detail || c.detail || c.description || '').trim()) {
            addRule('FC-CASH-OTHER', 'low', 'নগদ অর্থ ব্যবহারে অন্যান্য বিবরণ আছে, কিন্তু পরিমাণ ০');
          }
          if (cid === 274 && amount > 0 && !String(c.other_detail || c.detail || c.description || '').trim()) {
            addRule('FC-CASH-OTHER', 'medium', 'নগদ অর্থ ব্যবহারে অন্যান্য খাতে টাকা আছে, কিন্তু বিবরণ নেই');
          }
        });
        var statedCashTotal = Number(digits(pick(app, ['cash_total', 'cash_usage_total', 'total_cash'])
          || pick(head, ['cash_total', 'cash_usage_total', 'total_cash'])) || 0);
        if (statedCashTotal && statedCashTotal !== Object.keys(cashByCategory).reduce(function (sum, k) { return sum + cashByCategory[k]; }, 0)) {
          addRule('FC-CASH', 'high', 'নগদ অর্থ ব্যবহারের খাতের যোগফল ও লেখা মোট মিলছে না');
        }
        var hasStudentOrSchoolAge = members.some(function (m) {
          var info = auditDobInfo(m);
          var a = info.status === 'valid' ? ageFromDob(info.iso) : null;
          return Number(pick(m, ['is_currently_student']) || 0) === 1
            || Number(pick(m, ['livelihood_profession_id', 'profession_id']) || 0) === 220
            || (a !== null && a >= 4 && a < 18);
        });
        if ((cashByCategory[268] || 0) > 0 && !hasStudentOrSchoolAge) {
          addRule('FC-CASH-EDU', 'low', 'সন্তানের শিক্ষা খাতে টাকা আছে, কিন্তু শিক্ষার্থী/স্কুল-বয়সী সদস্য পাওয়া যায়নি');
        }
        var hasIncomeActivity = members.some(function (m) {
          return [210, 211].indexOf(Number(pick(m, ['livelihood_profession_id', 'profession_id']) || 0)) >= 0;
        }) || pmtIdList(fields['47']).some(function (id) { return [437, 561, 566, 592].indexOf(id) >= 0; })
          || [402].indexOf(pmtIdList(fields['22'])[0]) >= 0;
        if ((cashByCategory[271] || 0) > 0 && !hasIncomeActivity) {
          addRule('FC-CASH-INCOME', 'medium', 'আয়বর্ধক খাতে টাকা আছে, কিন্তু ব্যবসা/কৃষি/পশুপালনের লক্ষণ পাওয়া যায়নি');
        }
      } else if (normalized.slimApplied && !cashRaw) {
        notChecked.push('নগদ অর্থ ব্যবহার: সংক্ষিপ্ত জমাকৃত/স্থানান্তরিত তথ্যে নগদের ক্ষেত্র নেই।');
      }

      // Wider PMT cross-field checks. Each rule fires only when
      // both answers are actually present; slim/unavailable data
      // is listed as not checked instead of guessed.
      if (Object.keys(fields).length) {
        var pmtFirst = function (qid) { var ids = pmtIdList(fields[qid]); return ids.length ? ids[0] : null; };
        var electricity = pmtFirst('567'), fuel = pmtFirst('548'), lpg = pmtFirst('579');
        var diesel = pmtFirst('595'), land = pmtFirst('25'), occupation = pmtFirst('22');
        var wall = pmtFirst('30'), roof = pmtFirst('393'), latrine = pmtFirst('41');
        var ownership = pmtFirst('571');
        var electricAssets = assetIds.filter(function (id) { return [422, 430, 429, 559, 593, 594].indexOf(id) >= 0; });
        if (electricity === 570 && electricAssets.length) {
          addRule('FC-PMT', 'medium', 'PMT-তে বিদ্যুৎ সুবিধা নেই, কিন্তু বৈদ্যুতিক সম্পদ বেছে নেওয়া হয়েছে');
        }
        if (electricity === 569 && assetIds.some(function (id) { return [429, 593].indexOf(id) >= 0; })) {
          addRule('FC-PMT', 'low', 'PMT-তে সোলার বিদ্যুৎ, কিন্তু ফ্রিজ/হিটার জাতীয় সম্পদ আছে');
        }
        if (fuel === 554 && electricity === 570) {
          addRule('FC-PMT', 'medium', 'PMT-তে রান্নার জ্বালানি বিদ্যুৎ, কিন্তু বিদ্যুৎ সুবিধা নেই');
        }
        if (fuel === 556 && fields['579'] !== undefined && (lpg === null || lpg === 590)) {
          addRule('FC-PMT', 'medium', 'PMT-তে প্রধান জ্বালানি এলপিজি, কিন্তু মাসিক এলপিজি ০ কেজি');
        }
        var hasLabourProfession = members.some(function (m) {
          return [210, 214, 216, 217, 218, 219].indexOf(Number(pick(m, ['livelihood_profession_id', 'profession_id']) || 0)) >= 0;
        });
        var hasAgriProfession = members.some(function (m) {
          return Number(pick(m, ['livelihood_profession_id', 'profession_id']) || 0) === 210;
        });
        if (occupation === 404 && hasLabourProfession) {
          addRule('FC-PMT', 'low', 'PMT Q22-তে শ্রমিক নেই, কিন্তু সদস্যের পেশা শ্রম/কৃষি জাতীয়');
        }
        if ((occupation === 402 || occupation === 403) && !hasLabourProfession
          && members.some(function (m) { return pick(m, ['livelihood_profession_id', 'profession_id']) !== ''; })) {
          addRule('FC-PMT', 'low', 'PMT Q22-তে শ্রমিক আছে, কিন্তু সদস্যদের পেশায় শ্রম/কৃষি পাওয়া যায়নি');
        }
        if (diesel !== null && diesel !== 596 && !hasAgriProfession && occupation !== 402) {
          addRule('FC-PMT', 'medium', 'PMT-তে কৃষি ডিজেল আছে, কিন্তু কৃষিকাজের লক্ষণ পাওয়া যায়নি');
        }
        if (land === 408 && !hasAgriProfession
          && assetIds.some(function (id) { return [437, 561].indexOf(id) >= 0; })) {
          addRule('FC-PMT', 'medium', 'PMT-তে জমি ও কৃষিকাজ নেই, কিন্তু সেচ পাম্প/পাওয়ার টিলার আছে');
        }
        // (helper-v56) 1 room + পৃথক রান্নাঘর/খাবার ঘর Yes is
        // valid: পৃথক means separate/outside the main building,
        // not an extra room inside it. Never flag it.
        if (roof === 398 && (wall === 339 || wall === 340)) {
          addRule('FC-PMT', 'medium', 'PMT-তে ছাদ ইট/সিমেন্ট, কিন্তু দেয়াল খড়/বাঁশ/মাটির');
        }
        if (wall === 341 && roof === 398 && latrine === 388 && ownership !== 573 && ownership !== 574) {
          addRule('FC-PMT', 'low', 'PMT-তে পাকা ঘর, কিন্তু কাঁচা/ঝুলন্ত ল্যাট্রিন');
        }
        var expensiveAssets = assetIds.filter(function (id) { return [422, 424, 425, 429, 561].indexOf(id) >= 0; });
        if (expensiveAssets.length && incomeKnown && totalIncome === 0
          && pmtFirst('29') !== 275) {
          addRule('FC-PMT', 'medium', 'PMT-তে দামি সম্পদ আছে, কিন্তু পরিবারের আয় ০ এবং রেমিট্যান্স হ্যাঁ নয়');
        }
        if (members.length && roomCount > 0 && members.length / roomCount > 6) {
          addRule('FC-PMT', 'medium', 'PMT-তে প্রতি কক্ষে ৬ জনের বেশি সদস্য');
        }
      } else if (!normalized.headUnavailable.pmt) {
        notChecked.push('PMT মিল যাচাই: এই তথ্যে PMT/ফর্মের ক্ষেত্র নেই।');
      }
      if (normalized.slimApplied) {
        notChecked.push('সংক্ষিপ্ত জমাকৃত/স্থানান্তরিত তথ্য: অনুপস্থিত সদস্য/PMT/নগদ ক্ষেত্র পাওয়া যায়নি, ফাঁকা ধরা হয়নি।');
      }
      if (!normalized.photos.known) notChecked.push('ছবি: এই তথ্য থেকে ছবি আছে কিনা জানা যায়নি।');

      // Minimised batch signals: hashes/aggregates only. No raw
      // identity, mobile, bank account or full record is stored.
      var headIdForBatch = digits(pick(head, ['nid', 'nid_or_brn', 'brn_id', 'verification_number']));
      var fatherKey = auditNameKey(pick(head, ['father_name_bn', 'father_name_en', 'father_name'])
        || (members.find(function (m) { return Number(pick(m, ['relation_id', 'relationship_id']) || 0) === 260; }) || {}).father_name_bn || '');
      var motherKey = auditNameKey(pick(head, ['mother_name_bn', 'mother_name_en', 'mother_name'])
        || (members.find(function (m) { return Number(pick(m, ['relation_id', 'relationship_id']) || 0) === 260; }) || {}).mother_name_bn || '');
      var submittedRaw = pick(app, ['submitted_at', 'submission_time', 'created_at'])
        || pick(head, ['submitted_at', 'submission_time', 'created_at']) || meta.submittedAt || '';
      var submittedMs = submittedRaw ? Date.parse(String(submittedRaw).replace(' ', 'T')) : NaN;
      var dobAges = [], dobMonths = [], jan1Count = 0;
      members.forEach(function (m) {
        var info = auditDobInfo(m);
        if (info.status !== 'valid' || !info.iso) return;
        var parts = info.iso.split('-').map(Number);
        dobAges.push(Math.floor(ageFromDob(info.iso)));
        dobMonths.push(parts[1]);
        if (parts[1] === 1 && parts[2] === 1) jan1Count++;
      });
      var batchSignals = {
        householdKey: headIdForBatch ? hashValue('household:' + headIdForBatch)
          : (headMobile ? hashTextValue('household-mobile:' + headMobile + '|' + auditNameKey(pick(head, ['name_en', 'name_bn', 'name']))) : ''),
        parentHash: fatherKey && motherKey ? hashTextValue('parents:' + fatherKey + '|' + motherKey) : '',
        ward: String(pick(head, ['ward_no', 'ward']) || '').trim(),
        entryUserHash: entryUsername ? hashTextValue('entry-user:' + entryUsername.toLowerCase()) : '',
        entryNameHash: entryName ? hashTextValue('entry-name:' + auditNameKey(entryName)) : '',
        entryMobileHash: entryMobile ? hashValue('entry-mobile:' + entryMobile) : '',
        submittedAt: Number.isFinite(submittedMs) ? submittedMs : null,
        dobAges: dobAges, dobMonths: dobMonths, jan1Count: jan1Count, dobCount: dobAges.length
      };
      (function dedupeAuditFindings() {
        var seen = {};
        findings = findings.filter(function (f) {
          var k = f.code + '|' + f.severity + '|' + f.message;
          if (seen[k]) return false;
          seen[k] = true; return true;
        });
        seen = {};
        advisories = advisories.filter(function (f) {
          var k = f.code + '|' + f.message;
          if (seen[k]) return false;
          seen[k] = true; return true;
        });
      })();
      var weights = { high: 18, medium: 9, low: 4 };
      var penalty = findings.reduce(function (s, f) { return s + (weights[f.severity] || 5); }, 0);
      var score = Math.max(0, 100 - penalty);
      return {
        key: meta.key || ((meta.listKind || meta.source || 'applied') + ':' + (meta.id || meta.label || pick(head, ['id']) || '')),
        label: String(meta.label || meta.key || ''),
        source: String(meta.source || meta.listKind || ''),
        photos: normalized.photos,
        listKind: meta.listKind || '', id: String(meta.id || pick(head, ['id']) || ''),
        familyId: exactIds498([meta, app, payload,
          payload && payload.data,
          payload && payload.data && payload.data.application,
          head], [digits(meta.previewId || ''),
          digits(meta.recordId || '')].filter(Boolean)).familyId,
        applicationId: exactIds498([meta, app, payload,
          payload && payload.data,
          payload && payload.data && payload.data.application,
          head], [digits(meta.previewId || ''),
          digits(meta.recordId || '')].filter(Boolean)).applicationId,
        draftId: exactIds498([meta, app, payload,
          payload && payload.data,
          payload && payload.data && payload.data.application,
          head], []).draftId,
        auditVersion: AUDIT_SCHEMA_VERSION,
        score: score, findings: findings, advisories: advisories, notChecked: notChecked, batchSignals: batchSignals,
        counts: {
          high: findings.filter(function (f) { return f.severity === 'high'; }).length,
          medium: findings.filter(function (f) { return f.severity === 'medium'; }).length,
          low: findings.filter(function (f) { return f.severity === 'low'; }).length
        },
        summary: {
          headName: String(pick(head, ['name_bn', 'name_en', 'name']) || ''),
          memberCount: members.length,
          members: members.slice(0, 20).map(function (m) {
            return { name: String(pick(m, ['name_bn', 'name_en', 'name']) || ''), relation: pick(m, ['relation_id', 'relationship_id']) || '' };
          }),
          village: String(pick(head, ['village', 'village_name', 'address_text', 'address']) || ''),
          ward: String(pick(head, ['ward_no', 'ward']) || '')
        },
        pmtCalculated: pmtCalculatedFromPayload(payload),
        hashes: hashes, checkedAt: new Date().toISOString()
      };
    }
    function findCrossDuplicates(audits) {
      var out = [], seen = {}, reported = {};
      (audits || []).forEach(function (a) {
        if (!a || !a.hashes) return;
        ['nid', 'mobile', 'bank'].forEach(function (type) {
          (a.hashes[type] || []).forEach(function (h) {
            var k = type + ':' + h;
            if (seen[k] && seen[k].key !== a.key) {
              var pair = [seen[k].key, a.key].sort().join('|');
              var reportKey = k + '|' + pair;
              if (!reported[reportKey]) {
                reported[reportKey] = true;
                out.push(Object.assign(makeAuditFinding('advisory',
                  'একই ' + (type === 'nid' ? 'NID/BRN' : (type === 'mobile' ? 'মোবাইল নম্বর' : 'ব্যাংক হিসাব')) + ' একাধিক ফাইলে আছে: '
                    + (seen[k].label || seen[k].key) + ' ও ' + (a.label || a.key), 'FC-BATCH', true), {
                  type: type, hash: h, keys: [seen[k].key, a.key]
                }));
              }
            } else if (!seen[k]) seen[k] = a;
          });
        });
      });
      return out;
    }

    function batchAnalytics(audits) {
      var byHousehold = {}, households = [];
      (audits || []).filter(Boolean).slice(0, 2000).forEach(function (a) {
        var sig = a.batchSignals || {};
        var key = sig.householdKey || (a.id ? 'id:' + a.id : a.key);
        if (!key) return;
        var rank = (a.listKind === 'applied' || a.listKind === 'migrated' || a.source === 'applied' || a.source === 'migrated') ? 2 : 1;
        if (!byHousehold[key] || rank > byHousehold[key]._batchRank) {
          byHousehold[key] = Object.assign({}, a, { _batchRank: rank });
        }
      });
      households = Object.keys(byHousehold).map(function (k) { return byHousehold[k]; });
      var advisories = [];
      function groupBy(fn) {
        var groups = {};
        households.forEach(function (a) {
          var k = fn(a, a.batchSignals || {});
          if (!k) return;
          (groups[k] = groups[k] || []).push(a);
        });
        return groups;
      }
      function addBatch(message, rows) {
        advisories.push(Object.assign(makeAuditFinding('advisory', message, 'FC-BATCH', true), {
          keys: rows.map(function (a) { return a.key; }), count: rows.length
        }));
      }
      var parentGroups = groupBy(function (a, sig) {
        return sig.parentHash && sig.ward ? sig.parentHash + '|ward:' + sig.ward : '';
      });
      Object.keys(parentGroups).forEach(function (k) {
        var rows = parentGroups[k];
        if (rows.length >= 3) {
          addBatch('একই বাবা-মা ও একই ওয়ার্ডে ' + rows.length + 'টি আলাদা খানা — সম্পর্ক/ওয়ার্ড যাচাই করুন', rows);
        }
      });
      var entryGroups = groupBy(function (a, sig) { return sig.entryUserHash || ''; });
      Object.keys(entryGroups).forEach(function (k) {
        var rows = entryGroups[k];
        var names = {}, mobiles = {};
        rows.forEach(function (a) {
          var sig = a.batchSignals || {};
          if (sig.entryNameHash) names[sig.entryNameHash] = true;
          if (sig.entryMobileHash) mobiles[sig.entryMobileHash] = true;
        });
        if (Object.keys(names).length > 1 || Object.keys(mobiles).length > 1) {
          addBatch('একই এন্ট্রি ইউজারের নাম/মোবাইলে অসঙ্গতি আছে (' + rows.length + 'টি খানা)', rows);
        }
        var timed = rows.filter(function (a) { return a.batchSignals && a.batchSignals.submittedAt; })
          .sort(function (x, y) { return x.batchSignals.submittedAt - y.batchSignals.submittedAt; });
        for (var i = 0; i < timed.length; i++) {
          var inTen = timed.filter(function (a) {
            return a.batchSignals.submittedAt >= timed[i].batchSignals.submittedAt
              && a.batchSignals.submittedAt <= timed[i].batchSignals.submittedAt + 10 * 60 * 1000;
          });
          if (inTen.length >= 10) {
            addBatch('একই এন্ট্রি ইউজার ১০ মিনিটে ' + inTen.length + 'টি আবেদন জমা দিয়েছেন — জমার ধরন যাচাই করুন', inTen);
            break;
          }
        }
      });
      // (helper-v56) Identical Tk2500 cash split across a batch
      // is not a problem/finding/advisory and never affects the
      // score. No cash-split grouping is computed or reported.
      var ages = [], dobCount = 0, jan1 = 0;
      households.forEach(function (a) {
        var sig = a.batchSignals || {};
        ages = ages.concat(sig.dobAges || []);
        dobCount += Number(sig.dobCount || 0);
        jan1 += Number(sig.jan1Count || 0);
      });
      var whippleAges = ages.filter(function (age) { return age >= 23 && age <= 62; });
      if (whippleAges.length >= 30) {
        var roundAges = whippleAges.filter(function (age) { return age % 5 === 0; }).length;
        var whipple = Math.round((roundAges / whippleAges.length) * 500);
        if (whipple >= 175) {
          addBatch('বয়সের Whipple index ' + whipple + ' — গোল বয়স বেশি; জন্ম তারিখের ধরন যাচাই করুন', households);
        }
      }
      if (dobCount >= 30 && jan1 >= 5 && jan1 / dobCount >= 0.15) {
        addBatch(dobCount + 'টি জন্ম তারিখের মধ্যে ' + jan1 + 'টি ১ জানুয়ারি — অনুমানে বসানো তারিখ যাচাই করুন', households);
      }
      var wardCounts = {};
      households.forEach(function (a) {
        var ward = a.batchSignals && a.batchSignals.ward;
        if (ward) wardCounts[ward] = (wardCounts[ward] || 0) + 1;
      });
      return {
        households: households.length, advisories: advisories,
        wardCounts: Object.keys(wardCounts).map(function (ward) {
          return { ward: ward, households: wardCounts[ward] };
        }).sort(function (x, y) { return y.households - x.households; })
      };
    }
    function batchAnalyticsHtml(audits) {
      var result = batchAnalytics(audits);
      if (!result.advisories.length && !(result.wardCounts || []).length) return '';
      return '<section class="fch-card"><h2 class="fch-title">Batch / ward analytics</h2><p class="fch-plain-line">সতর্কতা (স্কোরে ধরা হয়নি): '
        + result.advisories.length + '</p><p class="fch-plain-line">'
        + result.households + ' টি আলাদা খানা (খসড়া/জমাকৃত/স্থানান্তরিত একই খানা একবার ধরা হয়েছে)।'
        + ((result.wardCounts || []).length ? ' ওয়ার্ড: ' + result.wardCounts.slice(0, 12).map(function (w) { return esc(w.ward) + '=' + w.households; }).join(', ') + '.' : '') + '</p>'
        + (result.advisories.length ? auditFindingsHtml({ findings: [], advisories: result.advisories, notChecked: [], score: null, summary: { headName: 'ব্যাচ / ওয়ার্ড বিশ্লেষণ' } }, { key: 'batch-analytics', batch: true, headName: 'ব্যাচ / ওয়ার্ড বিশ্লেষণ' }) : '') + '</section>';
    }
    function fieldVerificationHtml(payload, audit) {
      var normalized = normalizeAuditPayload(payload || {}, {
        listKind: audit && audit.listKind, source: audit && audit.source
      });
      var head = normalized.head, members = normalized.members;
      var relationLabels = {};
      Object.keys(AUDIT_RELATION_IDS).forEach(function (name) { relationLabels[AUDIT_RELATION_IDS[name]] = name; });
      var mobile = normalizeMobileValue(pick(head, ['mobile_number', 'mobile', 'phone']));
      var maskedMobile = mobile ? '•••••••' + mobile.slice(-3) : '';
      var memberRows = members.slice(0, 30).map(function (m, i) {
        var info = auditDobInfo(m);
        var age = info.status === 'valid' ? Math.floor(ageFromDob(info.iso)) : '';
        var relation = relationLabels[Number(pick(m, ['relation_id', 'relationship_id']) || 0)]
          || String(m.relation || '');
        return '<tr><td>' + (i + 1) + '</td><td>' + esc(pick(m, ['name_bn', 'name_en', 'name']) || '') + '</td><td>'
          + esc(relation) + '</td><td>' + esc(age) + '</td><td>☐ Present &nbsp; ☐ Absent</td>'
          + '<td>☐ ID seen &nbsp; ☐ Not seen</td><td style="min-width:150px"></td></tr>';
      }).join('');
      var findingRows = ((audit && audit.findings) || []).map(normalizeAuditFinding)
        .concat(((audit && audit.advisories) || []).map(normalizeAuditFinding))
        .map(function (f, i) {
          return '<tr><td>' + (i + 1) + '</td><td>' + esc(f.code) + '<br>' + esc(f.category) + '<br>'
            + esc(severityLabel(f.severity)) + '</td><td>' + esc(f.message) + '<div>Fix: ' + esc(f.fix) + '</div></td>'
            + '<td>☐ Correct<br>☐ Wrong<br>☐ Not verified</td><td style="min-width:170px"></td></tr>';
        }).join('');
      return '<div data-print-portrait="1" style="font-family:Arial,sans-serif;color:#111">'
        + '<h2 style="text-align:center;margin:0">Family Card Field Verification Form</h2>'
        + '<p style="text-align:center;margin:4px 0 12px">A4 field copy — sensitive identity/bank numbers are intentionally minimised.</p>'
        + '<table><tbody>'
        + '<tr><th>Head</th><td>' + esc(pick(head, ['name_bn', 'name_en', 'name']) || '') + '</td>'
        + '<th>Application ID</th><td>' + esc(nirikkhaIds491(audit || {}).applicationId || exactIds498([head, normalized && normalized.app], []).applicationId || '') + '</td></tr>'
        + '<tr><th>Village / address</th><td>' + esc(pick(head, ['village', 'village_name', 'address_text', 'address']) || '') + '</td>'
        + '<th>Ward</th><td>' + esc(pick(head, ['ward_no', 'ward']) || '') + '</td></tr>'
        + '<tr><th>Mobile (masked)</th><td>' + esc(maskedMobile) + '</td>'
        + '<th>Audit score</th><td>' + esc(audit && audit.score != null ? audit.score : '') + '</td></tr>'
        + '</tbody></table>'
        + '<h3>Members</h3><table><thead><tr><th>#</th><th>Name</th><th>Relation</th><th>Age</th><th>Present?</th><th>Identity</th><th>Comment</th></tr></thead><tbody>'
        + memberRows + '</tbody></table>'
        + '<h3>Findings and outcomes</h3>'
        + (findingRows ? '<table><thead><tr><th>#</th><th>Code</th><th>Finding</th><th>Outcome</th><th>Comment</th></tr></thead><tbody>' + findingRows + '</tbody></table>'
          : '<p>No findings. ☐ Verified correct &nbsp; ☐ Correction needed</p>')
        + (((audit && audit.notChecked) || []).length
          ? '<h3>Not checked</h3><ul>' + audit.notChecked.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '')
        + '<h3>Overall outcome</h3><p>☐ Correct &nbsp; ☐ Correction needed &nbsp; ☐ Not verified &nbsp; ☐ Household not found</p>'
        + '<p>Comments:</p><p style="border-bottom:1px solid #999;height:24px"></p><p style="border-bottom:1px solid #999;height:24px"></p>'
        + '<table style="margin-top:24px"><tbody><tr><td>Verifier name:<br><br>Signature:<br><br>Date:</td>'
        + '<td>Head signature / thumb impression:<br><br><br>Date:</td></tr></tbody></table></div>';
    }
    function auditPanelRecord(payload, meta) {
      meta = Object.assign({}, meta || {});
      if (!meta.source) meta.source = 'panel';
      if (!meta.label) meta.label = 'Current panel';
      meta.checkPhotos = true;
      return auditApplication(payload, meta);
    }
    function jsonShapeError(parsed) {
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return 'JSON is not an object.';
      function badKey(obj) {
        return !!(obj && typeof obj === 'object'
          && Object.keys(obj).some(function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; }));
      }
      if (badKey(parsed) || badKey(parsed.head) || badKey(parsed.application) || badKey(parsed.images)
        || (Array.isArray(parsed.family_members) && parsed.family_members.some(badKey))) return 'JSON has unsafe keys.';
      var recognized = !!(parsed.head || parsed.family_members || parsed.full_form_dump || parsed.application
        || parsed.verification_number || parsed.name_bn || parsed.name_en);
      if (!recognized) return 'Unrecognized JSON structure.';
      if (parsed.family_members !== undefined && !Array.isArray(parsed.family_members)) return 'family_members is not a list.';
      if (Array.isArray(parsed.family_members) && parsed.family_members.length > 50) return 'Too many family members.';
      if (parsed.head !== undefined && (!parsed.head || typeof parsed.head !== 'object' || Array.isArray(parsed.head))) return 'head is not an object.';
      return '';
    }
    function normalizePdfBytes(value) {
      if (!value) return new Uint8Array(0);
      // ArrayBuffer.isView is realm-agnostic: it also accepts views
      // (including DataView) created by another frame/window, where
      // `instanceof Uint8Array` fails and `new Uint8Array(view)`
      // would silently produce an empty array for a DataView.
      if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView(value)) {
        return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
      }
      if (typeof value === 'object' && typeof value.byteLength === 'number'
        && typeof value.slice === 'function') {
        return new Uint8Array(value); // ArrayBuffer, any realm
      }
      if (typeof value.length === 'number') return Uint8Array.from(value);
      return new Uint8Array(0);
    }
    function pdfHeaderOffset(bytes) {
      // The %PDF- header may sit after a short prefix (some download
      // tools prepend one); PDF readers scan the first 1024 bytes.
      var limit = Math.min(bytes.length - 5, 1024);
      for (var i = 0; i <= limit; i++) {
        if (bytes[i] === 37 && bytes[i + 1] === 80 && bytes[i + 2] === 68
          && bytes[i + 3] === 70 && bytes[i + 4] === 45) return i;
      }
      return -1;
    }
    function pdfBytesToLatin1(bytes) {
      var view = normalizePdfBytes(bytes);
      var out = '';
      for (var i = 0; i < view.length; i += 32768) {
        out += String.fromCharCode.apply(null, view.subarray(i, Math.min(view.length, i + 32768)));
      }
      return out;
    }
    function decodePdfBytes(bytes) {
      if (!bytes || !bytes.length) return '';
      var start = (bytes[0] === 0xfe && bytes[1] === 0xff) ? 2 : 0;
      var zeros = 0;
      for (var i = start + 1; i < bytes.length; i += 2) if (bytes[i] === 0) zeros++;
      if (start || (bytes.length > 3 && zeros > bytes.length / 5)) {
        var utf16 = '';
        for (var j = start; j + 1 < bytes.length; j += 2) utf16 += String.fromCharCode((bytes[j] << 8) | bytes[j + 1]);
        return utf16;
      }
      return pdfBytesToLatin1(bytes);
    }
    function parsePdfLiteral(text, start) {
      var bytes = [], depth = 1, i = start + 1;
      while (i < text.length && depth > 0) {
        var ch = text[i++];
        if (ch === '\\') {
          var next = text[i++];
          if (next === 'n') bytes.push(10);
          else if (next === 'r') bytes.push(13);
          else if (next === 't') bytes.push(9);
          else if (next === 'b') bytes.push(8);
          else if (next === 'f') bytes.push(12);
          else if (next === '(' || next === ')' || next === '\\') bytes.push(next.charCodeAt(0));
          else if (/[0-7]/.test(next || '')) {
            var oct = next;
            while (oct.length < 3 && /[0-7]/.test(text[i] || '')) oct += text[i++];
            bytes.push(parseInt(oct, 8) & 255);
          } else if (next !== '\n' && next !== '\r') bytes.push((next || '').charCodeAt(0) & 255);
        } else if (ch === '(') { depth++; bytes.push(40); }
        else if (ch === ')') { depth--; if (depth > 0) bytes.push(41); }
        else bytes.push(ch.charCodeAt(0) & 255);
      }
      return { text: decodePdfBytes(new Uint8Array(bytes)), next: i };
    }
    function parsePdfHex(hex, cmap) {
      var clean = String(hex || '').replace(/\s+/g, '');
      if (clean.length % 2) clean += '0';
      var bytes = [];
      for (var i = 0; i < clean.length; i += 2) bytes.push(parseInt(clean.slice(i, i + 2), 16));
      if (cmap && cmap.map && Object.keys(cmap.map).length) {
        var out = '', width = cmap.width || 2;
        for (var j = 0; j + width <= bytes.length; j += width) {
          var code = 0;
          for (var k = 0; k < width; k++) code = (code << 8) | bytes[j + k];
          out += cmap.map[code] || '';
        }
        if (out) return out;
      }
      return decodePdfBytes(new Uint8Array(bytes));
    }
    function parsePdfCmap(text) {
      var map = {}, width = 2, m;
      var bfchar = /beginbfchar([\s\S]*?)endbfchar/g;
      while ((m = bfchar.exec(text))) {
        var pair = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g, p;
        while ((p = pair.exec(m[1]))) {
          width = Math.max(1, p[1].length / 2);
          map[parseInt(p[1], 16)] = parsePdfHex(p[2], null);
        }
      }
      var bfrange = /beginbfrange([\s\S]*?)endbfrange/g;
      while ((m = bfrange.exec(text))) {
        var range = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g, r;
        while ((r = range.exec(m[1]))) {
          width = Math.max(1, r[1].length / 2);
          var from = parseInt(r[1], 16), to = parseInt(r[2], 16), dst = parseInt(r[3], 16);
          if (to - from >= 0 && to - from < 1000) {
            for (var code = from; code <= to; code++) map[code] = String.fromCharCode(dst + code - from);
          }
        }
      }
      return { map: map, width: width };
    }
    async function inflatePdfStream(bytes) {
      if (typeof DecompressionStream === 'undefined') return null;
      var formats = ['deflate', 'deflate-raw'];
      for (var i = 0; i < formats.length; i++) {
        try {
          var ds = new DecompressionStream(formats[i]);
          var writer = ds.writable.getWriter();
          var reader = ds.readable.getReader(), chunks = [], total = 0;
          // Read while writing: awaiting write/close before reading
          // deadlocks on large streams once the readable side fills.
          var writing = (async function () {
            await writer.write(normalizePdfBytes(bytes));
            await writer.close();
          })();
          while (true) {
            var part = await reader.read();
            if (part.done) break;
            chunks.push(part.value); total += part.value.length;
            if (total > 32 * 1024 * 1024) throw new Error('PDF stream too large.');
          }
          await writing;
          var out = new Uint8Array(total), at = 0;
          chunks.forEach(function (chunk) { out.set(chunk, at); at += chunk.length; });
          return out;
        } catch (e) {}
      }
      return null;
    }
    function extractPdfContentText(content, cmap) {
      var parts = [], i = 0;
      while (i < content.length) {
        if (content[i] === '(') {
          var lit = parsePdfLiteral(content, i);
          if (lit.text) parts.push(lit.text);
          i = Math.max(i + 1, lit.next);
        } else if (content[i] === '<' && content[i + 1] !== '<') {
          var end = content.indexOf('>', i + 1);
          if (end < 0) break;
          var hex = content.slice(i + 1, end);
          if (/^[0-9A-Fa-f\s]+$/.test(hex) && hex.replace(/\s/g, '').length >= 4) {
            var decoded = parsePdfHex(hex, cmap);
            if (decoded && /[\u0980-\u09FFA-Za-z0-9]/.test(decoded)) parts.push(decoded);
          }
          i = end + 1;
        } else i++;
      }
      return parts.join(' ');
    }
    function pdfMetadataValue(raw, key) {
      var re = new RegExp('/' + key + '\\s*(\\(|<)');
      var m = re.exec(raw);
      if (!m) return '';
      var at = m.index + m[0].length - 1;
      if (raw[at] === '(') return parsePdfLiteral(raw, at).text.trim();
      var end = raw.indexOf('>', at + 1);
      return end > at ? parsePdfHex(raw.slice(at + 1, end), null).trim() : '';
    }
    async function extractPdfInfo(bytes) {
      var raw = pdfBytesToLatin1(bytes);
      var version = (raw.slice(0, 16).match(/%PDF-([0-9.]+)/) || [])[1] || '';
      var tail = raw.slice(Math.max(0, raw.length - 4096));
      var pages = (raw.match(/\/Type\s*\/Page(?![A-Za-z])/g) || []).length;
      var countMatch = raw.match(/\/Type\s*\/Pages[\s\S]{0,300}?\/Count\s+(\d+)/);
      if (countMatch) pages = Math.max(pages, Number(countMatch[1]));
      var images = (raw.match(/\/Subtype\s*\/Image/g) || []).length;
      var streams = [], re = /(?:^|[\r\n])stream\r?\n/g, match;
      while ((match = re.exec(raw))) {
        var start = match.index + match[0].length;
        var end = raw.indexOf('endstream', start);
        if (end < 0) break;
        var dict = raw.slice(Math.max(0, match.index - 1200), match.index);
        var dataEnd = end;
        while (dataEnd > start && (raw[dataEnd - 1] === '\n' || raw[dataEnd - 1] === '\r')) dataEnd--;
        var data = bytes.subarray(start, dataEnd);
        if (/\/Subtype\s*\/Image/.test(dict)) data = new Uint8Array(0);
        else if (/\/FlateDecode/.test(dict)) {
          var inflated = await inflatePdfStream(data);
          if (inflated) data = inflated;
          else data = new Uint8Array(0);
        }
        streams.push({ dict: dict, text: pdfBytesToLatin1(data) });
        re.lastIndex = end + 9;
      }
      var cmap = { map: {}, width: 2 };
      streams.forEach(function (st) {
        if (/beginbf(?:char|range)/.test(st.text)) {
          var parsed = parsePdfCmap(st.text);
          Object.keys(parsed.map).forEach(function (k) { cmap.map[k] = parsed.map[k]; });
          cmap.width = parsed.width;
        }
      });
      var textParts = [];
      streams.forEach(function (st) {
        if (/\/Subtype\s*\/Image/.test(st.dict) || /beginbf(?:char|range)/.test(st.text)) return;
        if (/\b(?:Tj|TJ|BT|ET)\b/.test(st.text)) textParts.push(extractPdfContentText(st.text, cmap));
      });
      var text = textParts.join('\n')
        .replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); })
        .replace(/[ \t]+/g, ' ').trim();
      return {
        version: version, validHeader: raw.slice(0, 5) === '%PDF-', hasEof: tail.indexOf('%%EOF') >= 0,
        encrypted: /\/Encrypt\b/.test(raw), pages: pages, images: images,
        metadata: {
          title: pdfMetadataValue(raw, 'Title'), creator: pdfMetadataValue(raw, 'Creator'),
          producer: pdfMetadataValue(raw, 'Producer'), creationDate: pdfMetadataValue(raw, 'CreationDate'),
          modDate: pdfMetadataValue(raw, 'ModDate')
        },
        text: text, textAvailable: text.replace(/[^A-Za-z0-9\u0980-\u09FF]/g, '').length >= 20
      };
    }
    function pdfFieldPresence(text) {
      var compactDigits = repairPdfBangla(String(text || ''));
      for (var i = 0; i < 4; i++) compactDigits = compactDigits.replace(/(\d)\s+(?=\d)/g, '$1');
      var ids = [], mobiles = [], dobs = [], m;
      var idRe = /(?:^|\D)(\d{17}|\d{10})(?!\d)/g;
      while ((m = idRe.exec(compactDigits))) ids.push(m[1]);
      var mobileRe = /(?:^|\D)(8801\d{9}|01\d{9})(?!\d)/g;
      while ((m = mobileRe.exec(compactDigits))) mobiles.push(normalizeMobileValue(m[1]));
      var dateRe = /\b(\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.]\d{4})\b/g;
      while ((m = dateRe.exec(compactDigits))) {
        var iso = parseDobValue(m[1]);
        if (iso) dobs.push(iso);
      }
      var banglaDateRe = /(\d{1,2})\s+([^\d\s]{2,14})\s+(\d{4})/g;
      while ((m = banglaDateRe.exec(compactDigits))) {
        var banglaIso = pdfDobValue(m[0]);
        if (/^\d{4}-\d{2}-\d{2}$/.test(banglaIso)) dobs.push(banglaIso);
      }
      var memberMatch = compactDigits.match(/(?:family\s*)?members?\s*[:\-]?\s*(\d{1,2})\b/i)
        || compactDigits.match(/total\s*(?:family\s*)?members?\s*[:\-]?\s*(\d{1,2})\b/i)
        || compactDigits.match(/পরিবারের সদস্য সংখ্যা\s*(\d{1,2})\b/)
        || compactDigits.match(/খানার সদস্য সংখ্যা\s*(\d{1,2})\b/);
      return {
        ids: Array.from(new Set(ids)), mobiles: Array.from(new Set(mobiles)),
        dobs: Array.from(new Set(dobs)), memberCount: memberMatch ? Number(memberMatch[1]) : null,
        hasApplicationId: /application\s*(?:id|no|number)|tracking\s*(?:id|no|number)|আবেদন আইডি/i.test(compactDigits),
        hasEnglishName: /[A-Za-z][A-Za-z .'-]{4,}/.test(compactDigits)
      };
    }
    function pdfSections(text, metadata) {
      var hay = (String(text || '') + ' ' + String(metadata && metadata.title || '')).toLowerCase();
      var defs = [
        ['programme', /programme|program|family card|কার্যক্রম|কাযক্রম|পরিবার কার্ড|ফ্যামিলি কার্ড/],
        ['photos/signature', /photo|signature|applicant image|ছবি|স্বাক্ষর/],
        ['personal', /personal|applicant|father|mother|ব্যক্তিগত|ব্যিক্তগত|পিতার নাম|মাতার নাম/],
        ['permanent/collection address', /permanent|collection|address|village|ward|স্থায়ী ঠিকানা|ওয়ার্ড|ওয়াডর্/],
        ['bank/MFS', /bank|mfs|bkash|nagad|rocket|account|ব্যাংক|বিকাশ|হিসাব/],
        ['PMT', /\bpmt\b|electricity|latrine|cooking|drinking water|assets|পিএমটি|ল্যাট্রিন|বিদ্যুৎ/],
        ['members/cash', /member|cash|allowance|2500|পরিবারের সদস্য|সদস্য \d|অথর্ ব্যবহার|অর্থ ব্যবহার/]
      ];
      return defs.filter(function (d) { return d[1].test(hay); }).map(function (d) { return d[0]; });
    }
    async function readPdfFileBytes(file) {
      if (!file) return new Uint8Array(0);
      // Real File/Blob objects carry a bytes() *method* in modern
      // Chrome; only a non-function bytes property is pre-read data.
      if (file.bytes && typeof file.bytes !== 'function') return normalizePdfBytes(file.bytes);
      var expected = Number(file.size || 0);
      var attempts = [];
      if (typeof file.bytes === 'function') {
        attempts.push(async function () { return normalizePdfBytes(await file.bytes()); });
      }
      if (typeof file.arrayBuffer === 'function') {
        attempts.push(async function () { return normalizePdfBytes(await file.arrayBuffer()); });
      }
      if (typeof file.slice === 'function') {
        attempts.push(async function () {
          var part = file.slice(0, expected || undefined);
          if (part && typeof part.arrayBuffer === 'function') return normalizePdfBytes(await part.arrayBuffer());
          throw new Error('Could not read PDF.');
        });
      }
      attempts.push(function () {
        return new Promise(function (resolve, reject) {
          try {
            var reader = new FileReader();
            reader.onload = function () { resolve(normalizePdfBytes(reader.result)); };
            reader.onerror = function () { reject(new Error('Could not read PDF.')); };
            reader.readAsArrayBuffer(file);
          } catch (e) { reject(e); }
        });
      });
      var best = new Uint8Array(0), lastError = null;
      for (var i = 0; i < attempts.length; i++) {
        try {
          var bytes = await attempts[i]();
          if (bytes.length > best.length) best = bytes;
          // Accept a read only when it really looks like the file:
          // Android content-provider files can answer an empty or
          // truncated buffer once the picker input is cleared or
          // re-rendered, so fall through to the next read method.
          if (pdfHeaderOffset(bytes) >= 0 && (!expected || bytes.length >= expected)) return bytes;
        } catch (e) { lastError = e; }
      }
      if (best.length) return best;
      if (lastError) throw lastError;
      return best;
    }
    // Full official-PDF audit (v4.9.201): PDF.js (Apache-2.0,
    // PDFJS-LICENSE.txt) is loaded lazily as a separate fail-soft
    // file; if it is missing the legacy text check still runs.
    var pdfJsLoadPromise = null, pdfJsLoadFailedAt = 0;
    function pdfJsUrls() {
      var urls = window.__FC_PDFJS_URLS__ || {};
      return { lib: urls.lib || 'pdf.min.js', worker: urls.worker || 'pdf.worker.min.js' };
    }
    function loadPdfJs() {
      if (window.pdfjsLib && window.pdfjsLib.getDocument) return Promise.resolve(window.pdfjsLib);
      if (pdfJsLoadPromise && (!pdfJsLoadFailedAt || Date.now() - pdfJsLoadFailedAt < 30000)) return pdfJsLoadPromise;
      pdfJsLoadPromise = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        var timer = setTimeout(function () { reject(new Error('PDF.js load timed out.')); }, 6000);
        script.src = pdfJsUrls().lib;
        script.async = true;
        script.onload = function () {
          clearTimeout(timer);
          if (window.pdfjsLib && window.pdfjsLib.getDocument) resolve(window.pdfjsLib);
          else reject(new Error('PDF.js did not load.'));
        };
        script.onerror = function () { clearTimeout(timer); reject(new Error('PDF.js file missing.')); };
        (document.head || document.documentElement).appendChild(script);
      });
      pdfJsLoadPromise.catch(function () { pdfJsLoadFailedAt = Date.now(); });
      return pdfJsLoadPromise;
    }
    var PDF_PUA_MAP = {"e002":"্য","e003":"ক্ক","e004":"ক্ট","e005":"ক্ত","e006":"ক্ত্র","e007":"ক্ত্ব","e008":"ক্ন","e009":"ক্ম","e00a":"ক্র","e00b":"ক্ল","e00c":"ক্ব","e00d":"ক্ষ","e00e":"ক্ষ্ণ","e00f":"ক্ষ্ম","e010":"ক্ষ্র","e011":"ক্ষ্ব","e012":"ক্স","e013":"খ্র","e014":"খ্ব","e015":"গু","e016":"গ্গ","e017":"গ্দ","e018":"গ্ধ","e019":"গ্ধ্ব","e01a":"গ্ধ্র","e01b":"গ্ন","e01c":"গ্ম","e01d":"গ্র","e01e":"গ্রু","e01f":"গ্রূ","e020":"গ্ল","e021":"গ্ব","e022":"ঘ্ন","e023":"ঘ্র","e024":"ঘ্ব","e025":"ঙ্ক","e026":"ঙ্ক্র","e027":"ঙ্ক্ষ","e028":"ঙ্ক্ষ্র","e029":"ঙ্খ","e02a":"ঙ্গ","e02b":"ঙ্ঘ","e02c":"ঙ্ঘ্র","e02d":"ঙ্ম","e02e":"ঙ্র","e02f":"চ্চ","e030":"চ্ছ","e031":"চ্ছ্র","e032":"চ্ছ্ব","e033":"চ্ঞ","e034":"চ্ন","e035":"চ্র","e036":"চ্ব","e037":"ছ্র","e038":"ছ্ব","e039":"জ্জ","e03a":"জ্জ্ব","e03b":"জ্ঝ","e03c":"জ্ঞ","e03d":"জ্র","e03e":"জ্ব","e03f":"ঝ্র","e040":"ঞ্চ","e041":"ঞ্চ্ব","e042":"ঞ্ছ","e043":"ঞ্জ","e044":"ঞ্ঝ","e045":"ঞ্ধ","e046":"ট্ট","e047":"ট্ট্র","e048":"ট্ম","e049":"ট্র","e04a":"ট্ব","e04b":"ঠ্র","e04c":"ড্গ","e04d":"ড্ড","e04e":"ড্ম","e04f":"ড্র","e050":"ড্ব","e051":"ঢ্র","e052":"ণ্ট","e053":"ণ্ট্র","e054":"ণ্ঠ","e055":"ণ্ঠ্র","e056":"ণ্ড","e057":"ণ্ড্র","e058":"ণ্ঢ","e059":"ণ্ঢ্র","e05a":"ণ্ণ","e05b":"ণ্ম","e05c":"ণ্র","e05d":"ণ্ব","e05e":"ত্ত","e05f":"ত্ত্ব","e060":"ত্থ","e061":"ত্ন","e062":"ত্ম","e063":"ত্র","e064":"ত্রু","e065":"ত্রূ","e066":"ত্ল","e067":"ত্ব","e068":"থ্র","e069":"থ্রু","e06a":"থ্রূ","e06b":"থ্ব","e06c":"দ্গ","e06d":"দ্ঘ","e06e":"দ্দ","e06f":"দ্দ্র","e070":"দ্দ্ব","e071":"দ্ধ","e072":"দ্ধ্ব","e073":"দ্ন","e074":"দ্ভ","e075":"দ্ভ্র","e076":"দ্ম","e077":"দ্র","e078":"দ্রু","e079":"দ্রূ","e07a":"দ্ব","e07b":"ধ্ন","e07c":"ধ্ম","e07d":"ধ্র","e07e":"ধ্রু","e07f":"ধ্রূ","e080":"ধ্ব","e081":"ন্ট","e082":"ন্ট্র","e083":"ন্ঠ","e084":"ন্ড","e085":"ন্ড্র","e086":"ন্ড্রু","e087":"ন্ত","e088":"ন্তু","e089":"ন্ত্র","e08a":"ন্ত্ব","e08b":"ন্থ","e08c":"ন্থ্র","e08d":"ন্দ","e08e":"ন্দ্র","e08f":"ন্দ্ব","e090":"ন্ধ","e091":"ন্ধ্ব","e092":"ন্ধ্র","e093":"ন্ন","e094":"ন্ম","e095":"ন্র","e096":"ন্ব","e097":"ন্স","e098":"প্ট","e099":"প্ত","e09a":"প্তু","e09b":"প্ত্র","e09c":"প্ন","e09d":"প্প","e09e":"প্ম","e09f":"প্র","e0a0":"প্রু","e0a1":"প্রূ","e0a2":"প্ল","e0a3":"প্স","e0a4":"ফ্ট","e0a5":"ফ্র","e0a6":"ফ্ল","e0a7":"ব্জ","e0a8":"ব্ঝ","e0a9":"ব্ড","e0aa":"ব্ঢ","e0ab":"ব্দ","e0ac":"ব্দ্র","e0ad":"ব্ধ","e0ae":"ব্ব","e0af":"ব্ভ","e0b0":"ব্র","e0b1":"ব্রু","e0b2":"ব্রূ","e0b3":"ব্ল","e0b4":"ভ্র","e0b5":"ভ্রু","e0b6":"ভ্রূ","e0b7":"ভ্ল","e0b8":"ম্ত","e0b9":"ম্দ","e0ba":"ম্ন","e0bb":"ম্প","e0bc":"ম্প্র","e0bd":"ম্ফ","e0be":"ম্ফ্র","e0bf":"ম্ব","e0c0":"ম্ভ","e0c1":"ম্ভ্র","e0c2":"ম্ম","e0c3":"ম্র","e0c4":"ম্ল","e0c5":"য্র","e0c6":"রু","e0c7":"রূ","e0c8":"ল্ক","e0c9":"ল্গ","e0ca":"ল্গু","e0cb":"ল্ঘ","e0cc":"ল্ট","e0cd":"ল্ট্র","e0ce":"ল্ড","e0cf":"ল্ড্র","e0d0":"ল্ঢ","e0d1":"ল্দ","e0d2":"ল্প","e0d3":"ল্ফ","e0d4":"ল্ব","e0d5":"ল্ম","e0d6":"ল্র","e0d7":"ল্ল","e0d8":"শু","e0d9":"শ্চ","e0da":"শ্ছ","e0db":"শ্ত","e0dc":"শ্ন","e0dd":"শ্ম","e0de":"শ্ব","e0df":"শ্র","e0e0":"শ্রী","e0e1":"শ্রু","e0e2":"শ্রূ","e0e3":"শ্ল","e0e4":"ষ্ক","e0e5":"ষ্ক্র","e0e6":"ষ্ট","e0e7":"ষ্ট্র","e0e8":"ষ্ঠ","e0e9":"ষ্ণ","e0ea":"ষ্প","e0eb":"ষ্প্র","e0ec":"ষ্ফ","e0ed":"ষ্র","e0ee":"ষ্ব","e0ef":"ষ্ম","e0f0":"স্ক","e0f1":"স্ক্র","e0f2":"স্ক্রু","e0f3":"স্খ","e0f4":"স্ট","e0f5":"স্ট্র","e0f6":"স্ট্রু","e0f7":"স্ত","e0f8":"স্তু","e0f9":"স্ত্র","e0fa":"স্ত্ব","e0fb":"স্থ","e0fc":"স্ন","e0fd":"স্প","e0fe":"স্প্র","e0ff":"স্প্রু","e100":"স্প্ল","e101":"স্ফ","e102":"স্ব","e103":"স্ম","e104":"স্র","e105":"স্রু","e106":"স্রূ","e107":"স্ল","e108":"হু","e109":"হৃ","e10a":"হ্ণ","e10b":"হ্ন","e10c":"হ্ব","e10d":"হ্ম","e10e":"হ্র","e10f":"হ্ল","e110":"ড়্গ","e111":"ড়্র","e112":"ঢ়্র","e113":"য়্র","e114":"ৰু","e115":"ৰূ","e116":"ৱু","e117":"ৱূ","e118":"ৱ্র","e119":"িঁ","e11a":"ীঁ","e11b":"ৗঁ","e11c":"ে","e11d":"ৈ","e11e":"\u0001","e11f":"্র","e121":"ক্","e122":"খ্","e123":"গ্","e124":"ঘ্","e125":"ঙ্","e126":"চ্","e127":"ছ্","e128":"জ্","e129":"ঝ্","e12a":"ঞ্","e12b":"ট্","e12c":"ঠ্","e12d":"ড্","e12e":"ঢ্","e12f":"ণ্","e130":"ত্","e131":"থ্","e132":"দ্","e133":"ধ্","e134":"ন্","e135":"প্","e136":"ফ্","e137":"ব্","e138":"ভ্","e139":"ম্","e13a":"য্","e13b":"র্","e13c":"ল্","e13d":"ব্","e13e":"শ্","e13f":"ষ্","e140":"স্","e141":"হ্","e142":"ড়্","e143":"ঢ়্","e144":"য়্","e145":"ক্ষ্","e146":"ৱ্","e147":"ৰ্","e148":"ু","e149":"ূ","e14a":"ক্","e14b":"খ্","e14c":"গ্","e14d":"ঘ্","e14e":"ঙ্","e14f":"চ্","e150":"ছ্","e151":"জ্","e152":"ঝ্","e153":"ঞ্","e154":"ট্","e155":"ঠ্","e156":"ড্","e157":"ঢ্","e158":"ণ্","e159":"ত্","e15a":"থ্","e15b":"দ্","e15c":"ধ্","e15d":"ন্","e15e":"প্","e15f":"ফ্","e160":"ব্","e161":"ভ্","e162":"ম্","e163":"য্","e164":"র্","e165":"ল্","e166":"শ্","e167":"ষ্","e168":"স্","e169":"হ্","e16a":"ড়্","e16b":"ঢ়্","e16c":"য়্","e16d":"ৰ্","e16e":"ৱ্","e16f":"ক্ষ্","e171":"ক্ট্র","e175":"ম্ব্র","e176":"ণ্ন"};
    function repairPdfBangla(value) {
      var raw = String(value == null ? '' : value);
      var mapped = '';
      for (var ci = 0; ci < raw.length; ci++) {
        var ch = raw[ci], cp = raw.codePointAt(ci);
        if (cp > 0xffff) { mapped += ch + (raw[ci + 1] || ''); ci++; continue; }
        if (cp >= 0xe000 && cp <= 0xf8ff) mapped += PDF_PUA_MAP[cp.toString(16)] || '';
        else mapped += ch;
      }
      mapped = mapped.replace(/[\u200c\u200d\u25cc]/g, '');
      if (!/[\u0980-\u09ff\u0001]/.test(mapped)) {
        return mapped.replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); })
          .replace(/\s+/g, ' ').trim();
      }
      function isCons(c) {
        return !!c && ((c >= 'ক' && c <= 'হ') || (c >= 'ড়' && c <= 'য়') || c === 'ৎ');
      }
      function isSign(c) {
        return !!c && ((c >= 'া' && c <= 'ৌ') || c === 'ৗ' || c === 'ঁ' || c === 'ং' || c === 'ঃ');
      }
      function clusterEnd(text, i) {
        if (!isCons(text[i])) return i;
        var j = i + 1;
        if (text[j] === '়') j++;
        while (text[j] === '্' && isCons(text[j + 1])) {
          j += 2;
          if (text[j] === '়') j++;
        }
        return j;
      }
      var out = [], i = 0;
      while (i < mapped.length) {
        var c = mapped[i];
        if ((c === 'ি' || c === 'ে' || c === 'ৈ') && isCons(mapped[i + 1])) {
          var j = clusterEnd(mapped, i + 1), syl = mapped.slice(i + 1, j), k = j;
          if (mapped[k] === '\u0001') { syl = 'র্' + syl; k++; }
          if (c === 'ে' && mapped[k] === 'া') { syl += 'ো'; k++; }
          else if (c === 'ে' && mapped[k] === 'ৗ') { syl += 'ৌ'; k++; }
          else syl += c;
          while (k < mapped.length && isSign(mapped[k]) && 'িেৈ'.indexOf(mapped[k]) < 0) syl += mapped[k++];
          out.push(syl); i = k; continue;
        }
        if (isCons(c)) {
          var j2 = clusterEnd(mapped, i), syl2 = mapped.slice(i, j2), k2 = j2;
          while (k2 < mapped.length && isSign(mapped[k2]) && 'িেৈ'.indexOf(mapped[k2]) < 0) syl2 += mapped[k2++];
          out.push(syl2); i = k2; continue;
        }
        if (c === '\u0001') {
          if (out.length && isCons(out[out.length - 1][0])) out[out.length - 1] = 'র্' + out[out.length - 1];
          else out.push('র্');
          i++; continue;
        }
        out.push(c); i++;
      }
      return out.join('')
        .replace(/([ুূৃ])্য/g, '্য$1')
        .normalize('NFC')
        .replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); })
        .replace(/\s+/g, ' ').trim();
    }
    function pdfPhotoPresenceFromPages(pages) {
      var captions = [], images = [];
      (pages || []).slice(0, 20).forEach(function (page) {
        var pageNo = Number(page.page || 1);
        if (pageNo !== 1) return; // applicant/signature/house captions are on page 1
        (page.images || []).slice(0, 100).forEach(function (im, idx) {
          images.push({
            id: pageNo + ':' + idx, page: pageNo,
            x: Number(im.x || 0), y: Number(im.y || 0),
            width: Math.abs(Number(im.width || 0)), height: Math.abs(Number(im.height || 0))
          });
        });
        var cells = [];
        (page.rows || []).forEach(function (row) {
          (row.cells || []).forEach(function (cell) { cells.push(cell); });
          if (row.text) cells.push({ x: 0, y: row.y, width: page.width || 0, text: row.text });
        });
        if (!cells.length) {
          (page.items || []).forEach(function (it) {
            cells.push({ x: Number(it.x || 0), y: Number(it.y || 0), width: Number(it.width || 0), text: repairPdfBangla(it.str) });
          });
        }
        cells.forEach(function (cell) {
          var text = String(cell.text || ''); // row cells are already repaired; repairing again mangles logical Bangla
          var slot = '';
          if (/আবেদনকারীর\s*ছবি|applicant.*photo/i.test(text)) slot = 'applicant';
          else if (/বাড়ির\s*ছবি|বাসার\s*ছবি|house.*photo/i.test(text)) slot = 'house';
          else if (/স্বাক্ষর|signature/i.test(text)) slot = 'signature';
          if (slot) captions.push({
            slot: slot, page: pageNo, x: Number(cell.x || 0), y: Number(cell.y || 0),
            width: Number(cell.width || 0), text: text
          });
        });
      });
      if (!captions.length) return null;
      var pairs = [];
      captions.forEach(function (cap) {
        images.filter(function (im) { return im.page === cap.page && im.width >= 20 && im.height >= 15; })
          .forEach(function (im) {
            var capCx = cap.x + Math.max(cap.width, 40) / 2;
            var imCx = im.x + im.width / 2;
            var horizontal = Math.abs(capCx - imCx);
            var overlap = Math.max(0, Math.min(cap.x + Math.max(cap.width, 40), im.x + im.width)
              - Math.max(cap.x, im.x));
            // PDF y grows upward: a caption is normally just below
            // its image, occasionally just above it.
            var belowGap = im.y - cap.y;
            var aboveGap = cap.y - (im.y + im.height);
            var vertical = belowGap >= -12 && belowGap <= 90 ? Math.abs(belowGap)
              : (aboveGap >= -12 && aboveGap <= 90 ? Math.abs(aboveGap) + 25 : 9999);
            if (vertical < 9999 && (overlap > 0 || horizontal <= 130)) {
              pairs.push({ slot: cap.slot, imageId: im.id, score: vertical + horizontal * 0.7 - overlap * 0.2 });
            }
          });
      });
      pairs.sort(function (a, b) { return a.score - b.score; });
      var usedImages = {}, matched = {};
      pairs.forEach(function (pair) {
        if (matched[pair.slot] || usedImages[pair.imageId]) return;
        matched[pair.slot] = true;
        usedImages[pair.imageId] = true;
      });
      return {
        known: true, captionMatched: true,
        applicant: !!matched.applicant, signature: !!matched.signature, house: !!matched.house,
        nidUploads: 0, imageCount: images.length,
        captions: captions.map(function (c) { return c.slot; })
      };
    }
    function pdfRowsFromItems(items) {
      var rows = [];
      (items || []).forEach(function (it) {
        if (!it || !String(it.str || '').trim()) return;
        var y = Number(it.y || 0);
        var row = null;
        for (var i = 0; i < rows.length; i++) if (Math.abs(rows[i].y - y) <= 2.5) { row = rows[i]; break; }
        if (!row) { row = { y: y, cells: [] }; rows.push(row); }
        row.cells.push({ x: Number(it.x || 0), y: y, width: Number(it.width || 0), text: repairPdfBangla(it.str) });
      });
      rows.sort(function (a, b) { return b.y - a.y; });
      rows.forEach(function (r) {
        r.cells.sort(function (a, b) { return a.x - b.x; });
        r.text = r.cells.map(function (c) { return c.text; }).join(' ').replace(/\s+/g, ' ').trim();
      });
      return rows;
    }
    function pdfRowPairs(row) {
      var cells = (row && row.cells || []).filter(function (c) { return c.text; });
      function join(list) { return list.map(function (c) { return c.text; }).join(' ').replace(/\s+/g, ' ').trim(); }
      var leftLabel = cells.filter(function (c) { return c.x < 130; });
      var leftValue = cells.filter(function (c) { return c.x >= 130 && c.x < 300; });
      var rightLabel = cells.filter(function (c) { return c.x >= 300 && c.x < 390; });
      var rightValue = cells.filter(function (c) { return c.x >= 390; });
      if (leftLabel.length && rightLabel.length && (leftValue.length || rightValue.length)) {
        return [
          { label: join(leftLabel), value: join(leftValue), side: 'left' },
          { label: join(rightLabel), value: join(rightValue), side: 'right' }
        ];
      }
      var label = cells.filter(function (c) { return c.x < 215; });
      var value = cells.filter(function (c) { return c.x >= 215; });
      if (label.length && value.length) return [{ label: join(label), value: join(value), side: 'single' }];
      return [];
    }
    function pdfCleanValue(v) {
      var s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); // row text already repaired once
      if (/প্রযোজ্য\s*নয়|প্রযোজ্য\s*নয়/.test(s)) return '';
      return s;
    }
    function pdfYesNo(v) {
      var s = String(v == null ? '' : v).trim();
      if (/^হ্যাঁ/.test(s)) return 1;
      if (/^না/.test(s)) return 0;
      return '';
    }
    function pdfDobValue(v) {
      var s = String(v == null ? '' : v).replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); });
      // mPDF glyph order corrupts month names during repair (and a
      // second repair of an already-repaired cell corrupts them
      // further: ডিসেম্বর -> ডসিম্বের, raw িডেস -> ডিসে -> ডসিে;
      // মার্চ raw মাচ + reph glyph -> মাচর্). Match the valid name
      // and every repaired form, longest alias first.
      var monthAliases = [
        ['জানুয়ারি', 1], ['জানু', 1],
        ['ফেব্রুয়ারি', 2], ['ফেব্রু', 2], ['ফব্রেুয়ারি', 2], ['ফব্রে', 2], ['ফব্রু', 2],
        ['মার্চ', 3], ['মাচর্', 3], ['মাচ', 3],
        ['এপ্রিল', 4], ['এপ্রি', 4], ['এপ্রলি', 4], ['এপ্রল', 4],
        ['জুন', 6], ['জুলাই', 7], ['জুলা', 7], ['আগস্ট', 8], ['আগষ্ট', 8], ['আগ', 8],
        ['সেপ্টেম্বর', 9], ['সেপ্টে', 9], ['সপ্টেম্বের', 9], ['সপ্টম্বেরে', 9], ['সপ্টম্বে', 9], ['সপ্টে', 9],
        ['অক্টোবর', 10], ['অক্টো', 10], ['অক্ট', 10],
        ['নভেম্বর', 11], ['নভে', 11], ['নভম্বের', 11], ['নভম্বরে', 11], ['নভম্বর', 11], ['নভম্বে', 11],
        ['ডিসেম্বর', 12], ['ডিসে', 12], ['ডসিম্বের', 12], ['ডসম্বিরে', 12], ['ডসম্বি', 12], ['ডসিম্বে', 12], ['ডসি', 12]
      ];
      var m = s.match(/(\d{1,2})\s+([^\d\s]+)\s+(\d{4})/);
      if (m) {
        var token = m[2].replace(/[^\u0980-\u09FF]/g, '');
        var month = token === 'মে' ? 5 : 0;
        if (!month) {
          for (var i = 0; i < monthAliases.length; i++) {
            if (token.indexOf(monthAliases[i][0]) === 0) { month = monthAliases[i][1]; break; }
          }
        }
        if (month) return m[3] + '-' + String(month).padStart(2, '0') + '-' + String(+m[1]).padStart(2, '0');
      }
      return parseDobValue(s) || s;
    }
    function structuredApplicationFromPdfPages(pages) {
      var head = {}, members = [], cash = [], pmt = {}, program = {}, entry = {}, cashTotal = 0;
      var section = '', member = null, cashMode = false;
      var allText = [];
      function setMember(label, value) {
        if (!member) return;
        var v = pdfCleanValue(value);
        if (/পিতার নাম/.test(label)) member.father_name_bn = v;
        else if (/মাতার নাম/.test(label)) member.mother_name_bn = v;
        else if (/নাম \(বাংলা\)/.test(label)) member.name_bn = v;
        else if (/নাম \(ইংরেজি\)/.test(label)) member.name_en = v;
        else if (/যাচাইকরণের ধরন/.test(label)) member.verification_type_label = v;
        else if (/এনআইডি নম্বর|জন্ম নিবন্ধন নম্বর/.test(label)) member.nid_or_brn = digits(v);
        else if (/জন্ম তারিখ/.test(label)) member.dob = pdfDobValue(v);
        else if (/^সম্পর্ক|^সম্পকর্/.test(label)) member.relation = v === 'নজি' ? 'নিজ' : v;
        else if (/পিতার নাম/.test(label)) member.father_name_bn = v;
        else if (/মাতার নাম/.test(label)) member.mother_name_bn = v;
        else if (/^লিঙ্গ/.test(label)) member.gender = v;
        else if (/বৈবাহিক অবস্থা/.test(label)) member.marital_status = v;
        else if (/^ধর্ম|^ধমর্/.test(label)) member.religion = v;
        else if (/^মোবাইল/.test(label)) member.mobile_number = normalizeMobileValue(v);
        else if (/আনুমানিক বার্ষিক আয়/.test(label)) member.income = Number(digits(v) || 0);
        else if (/সরকারি চাকরিজীবী/.test(label)) member.is_govt_job = pdfYesNo(v);
        else if (/প্রতিবন্ধীর ধরন/.test(label)) member.disability_type_id = v;
        else if (/^প্রতিবন্ধী/.test(label)) member.is_disabled = pdfYesNo(v);
        else if (/সাক্ষরতা/.test(label)) member.literacy_id = v;
        else if (/বর্তমানে শিক্ষার্থী/.test(label)) member.is_currently_student = pdfYesNo(v);
        else if (/শিক্ষাগত যোগ্যতা/.test(label)) member.education_id = v;
        else if (/স্বাস্থ্য অবস্থা/.test(label)) member.health_condition_id = v;
        else if (/জীবিকার পেশা/.test(label)) member.livelihood_profession_id = v;
        else if (/^পেশা/.test(label)) member.profession = v;
        else if (/সামাজিক নিরাপত্তা/.test(label)) member.is_ssnp_covered = pdfYesNo(v);
        else if (/^ডিএসএস/.test(label)) member.is_dss_training_or_financial_benefit = pdfYesNo(v);
        else if (/সরকারি কার্ডের ধরন/.test(label)) member.facilities_ids = v ? [v] : [];
      }
      function setHead(label, value, side) {
        var v = pdfCleanValue(value);
        if (/আবেদন আইডি/.test(label)) head.application_id = digits(v);
        else if (/পরিবারের সদস্য সংখ্যা/.test(label)) head.household_size = Number(digits(v) || 0);
        else if (/পিতার নাম \(ইংরেজি\)/.test(label)) head.father_name_en = v;
        else if (/পিতার নাম \(বাংলা\)/.test(label)) head.father_name_bn = v;
        else if (/মাতার নাম \(ইংরেজি\)/.test(label)) head.mother_name_en = v;
        else if (/মাতার নাম \(বাংলা\)/.test(label)) head.mother_name_bn = v;
        else if (/স্বামী\/স্ত্রীর নাম \(ইংরেজি\)/.test(label)) head.spouse_name_en = v;
        else if (/স্বামী\/স্ত্রীর নাম \(বাংলা\)/.test(label)) head.spouse_name_bn = v;
        else if (/নাম \(ইংরেজি\)/.test(label)) head.name_en = v;
        else if (/নাম \(বাংলা\)/.test(label)) head.name_bn = v;
        else if (/^লিঙ্গ/.test(label)) head.gender = v;
        else if (/এনআইডি নম্বর/.test(label)) head.nid = digits(v);
        else if (/জাতীয়তা/.test(label)) head.nationality = v;
        else if (/বৈবাহিক অবস্থা/.test(label)) head.marital_status = v;
        else if (/স্বামী\/স্ত্রীর নাম \(ইংরেজি\)/.test(label)) head.spouse_name_en = v;
        else if (/স্বামী\/স্ত্রীর নাম \(বাংলা\)/.test(label)) head.spouse_name_bn = v;
        else if (/^মোবাইল/.test(label)) head.mobile_number = normalizeMobileValue(v);
        else if (/ইমেইল/.test(label)) head.email = v;
        else if (/জন্ম তারিখ/.test(label)) head.dob = pdfDobValue(v);
        else if (/^ধর্ম/.test(label)) head.religion = v;
        else if (section === 'address' && side !== 'right') {
          if (/বিভাগ/.test(label)) head.division = v;
          else if (/জেলা/.test(label)) head.district = v;
          else if (/উপজেলা/.test(label)) head.upazila = v;
          else if (/ইউনিয়ন/.test(label)) head.union = v;
          else if (/ওয়ার্ড|ওয়াডর্|ওয়ারড/.test(label)) head.ward_no = digits(v);
          else if (/^ঠিকানা/.test(label)) { head.village = v; head.address_text = v; }
          else if (/পোস্ট কোড/.test(label)) head.post_code = digits(v);
        } else if (section === 'bank') {
          if (/হিসাবের ধরন/.test(label)) head.account_type = v;
          else if (/^ব্যাংক/.test(label)) head.bank_name = v;
          else if (/শাখা/.test(label)) head.bank_branch = v;
          else if (/হিসাবের নাম/.test(label)) head.bank_account_name = v;
          else if (/হিসাব নম্বর/.test(label)) head.bank_account_number = digits(v) || v;
          else if (/হিসাবের মালিক/.test(label)) head.bank_account_owner = v;
        }
      }
      (pages || []).forEach(function (page) {
        (page.rows || []).forEach(function (row) {
          allText.push(row.text);
          var text = row.text;
          if (/কার্যক্রমের তথ্য/.test(text)) section = 'programme';
          else if (/ছবি ও স্বাক্ষর|ছবি ও নথিপত্র/.test(text)) section = 'photos';
          else if (/ব্যক্তিগত তথ্য/.test(text)) section = 'personal';
          else if (/স্থায়ী ঠিকানা/.test(text)) section = 'address';
          else if (/ব্যাংক \/ এমএফএস/.test(text)) section = 'bank';
          else if (/পিএমটি তথ্য/.test(text)) section = 'pmt';
          else if (/অতিরিক্ত ভাতার তথ্য/.test(text)) section = 'allowance';
          else if (/পরিবারের সদস্য/.test(text) && !/সদস্য\s*\d/.test(text)) section = 'members';
          else if (/অর্থ ব্যবহার|অথর্ ব্যবহার/.test(text)) { section = 'cash'; cashMode = true; }
          else if (/এন্ট্রি ব্যবহারকারীর তথ্য/.test(text)) section = 'entry';
          var memberHead = text.match(/সদস্য\s*(\d+)\s*[—-]\s*(.+?)\s*\/\s*([A-Za-z][A-Za-z .'-]*)$/);
          if (memberHead) {
            member = { name_bn: pdfCleanValue(memberHead[2]), name_en: pdfCleanValue(memberHead[3]) };
            if (members.length < 50) members.push(member);
            section = 'member'; cashMode = false; return;
          }
          var memberHeadBn = text.match(/^সদস্য\s*(\d+)\s*[—-]\s*(.+)$/);
          if (memberHeadBn && !/পরিবারের/.test(text)) {
            member = { name_bn: pdfCleanValue(memberHeadBn[2]), name_en: '' };
            if (members.length < 50) members.push(member);
            section = 'member'; cashMode = false; return;
          }
          if (cashMode) {
            var amountCell = row.cells.filter(function (c) { return c.x >= 380 && c.x < 445 && /^\d+$/.test(digits(c.text)) && digits(c.text); })[0];
            var labelCell = row.cells.filter(function (c) { return c.x < 380; }).map(function (c) { return c.text; }).join(' ');
            if (amountCell && labelCell && /মোট/.test(labelCell)) {
              cashTotal = Number(digits(amountCell.text) || 0);
              return;
            }
            if (amountCell && labelCell && !/ব্যবহারের খাত/.test(labelCell)) {
              var detailCell = row.cells.filter(function (c) { return c.x >= 445; })
                .map(function (c) { return c.text; }).join(' ').trim();
              cash.push({ lookup_id: labelCell, amount: Number(digits(amountCell.text) || 0),
                other_detail: detailCell });
              return;
            }
          }
          pdfRowPairs(row).forEach(function (pair) {
            if (section === 'entry') {
              var entryValue = pdfCleanValue(pair.value);
              if (/ইউজার আইডি|ব্যবহারকারী আইডি|username|user id/i.test(pair.label)) entry.username = entryValue;
              else if (/মোবাইল/.test(pair.label)) entry.mobile_number = normalizeMobileValue(entryValue);
              else if (/নাম/.test(pair.label)) entry.name_en = entryValue;
            }
            else if (section === 'member') setMember(pair.label, pair.value);
            else if (section === 'programme') {
              var programmeKey = pair.label.replace(/\s+/g, ' ').trim();
              var programmeValue = pdfCleanValue(pair.value);
              if (programmeKey) program[programmeKey] = programmeValue;
              if (/বিদেশে.*পুরুষ|প্রবাসী.*পুরুষ/.test(programmeKey)) program['139'] = digits(programmeValue);
              else if (/বিদেশে.*(মহিলা|নারী)|প্রবাসী.*(মহিলা|নারী)/.test(programmeKey)) program['140'] = digits(programmeValue);
              else if (/বিদেশে.*হিজ|প্রবাসী.*হিজ/.test(programmeKey)) program['141'] = digits(programmeValue);
              else if (/পুরুষ সদস্য সংখ্যা/.test(programmeKey)) program['75'] = digits(programmeValue);
              else if (/(নারী|মহিলা) সদস্য সংখ্যা/.test(programmeKey)) program['77'] = digits(programmeValue);
              else if (/হিজ.*সদস্য সংখ্যা/.test(programmeKey)) program['142'] = digits(programmeValue);
              setHead(pair.label, pair.value, pair.side);
            }
            else if (section === 'pmt' || section === 'allowance') {
              var key = pair.label.replace(/\s+/g, ' ').trim();
              if (key) { pmt[key] = pdfCleanValue(pair.value); program[key] = pdfCleanValue(pair.value); }
              if (/খানার শিশু সংখ্যা|শিশু সংখ্যা|number of children/i.test(key)) pmt['7'] = digits(pair.value);
              else if (/খানার সদস্য সংখ্যা|পরিবারের সদস্য সংখ্যা|household size/i.test(key)) pmt['1'] = digits(pair.value);
              if (/কৃষি অথবা অকৃষি শ্রমিক/.test(key)) {
                var q22Option = { 'কৃষি খাতে শ্রম': 402, 'অকৃষি খাতে শ্রম': 403,
                  'শ্রমিক/দিনমজুর নেই': 404 }[pdfCleanValue(pair.value)];
                pmt['22'] = q22Option !== undefined ? q22Option : pdfCleanValue(pair.value);
              }
              if (/মোবাইল ব্যাংকিং/.test(key)) head.mfs_provider_id = pdfCleanValue(pair.value);
              if (/ডিএসএস|প্রশিক্ষণ বা আর্থিক/.test(key)) program['96'] = pdfYesNo(pair.value) ? 650 : 651;
            } else setHead(pair.label, pair.value, pair.side);
          });
        });
      });
      if (!head.nid && members[0] && members[0].nid_or_brn) head.nid = members[0].nid_or_brn;
      if (!members.length && (head.name_en || head.name_bn)) {
        members = [{ name_en: head.name_en || '', name_bn: head.name_bn || '', nid_or_brn: head.nid || '',
          dob: head.dob || '', relation: 'Self', gender: head.gender || '', marital_status: head.marital_status || '',
          father_name_bn: head.father_name_bn || '', mother_name_bn: head.mother_name_bn || '',
          mobile_number: head.mobile_number || '' }];
      }
      return {
        head: head, family_members: members, cash_usages: cash, cash_total: cashTotal, entry_user: entry,
        form_defaults: { village: head.village || '', ward_no: head.ward_no || '', post_code: head.post_code || '', pmt: pmt, program_fields: program },
        program_fields: program, _pdfText: allText.join('\n')
      };
    }
    async function parseOfficialPdfWithPdfJs(bytes) {
      var pdfjs = await loadPdfJs();
      if (pdfjs.GlobalWorkerOptions) pdfjs.GlobalWorkerOptions.workerSrc = pdfJsUrls().worker;
      var task = pdfjs.getDocument({ data: new Uint8Array(bytes), disableFontFace: true,
        useSystemFonts: false, isEvalSupported: false, verbosity: 0 });
      var doc = await task.promise;
      var metadata = {};
      try {
        var meta = await doc.getMetadata();
        var info = meta && meta.info || {};
        metadata = { title: info.Title || '', creator: info.Creator || '', producer: info.Producer || '',
          creationDate: info.CreationDate || '', modDate: info.ModDate || '' };
      } catch (e) {}
      var pages = [], imageCount = 0, textItems = 0;
      var imageOps = {};
      if (pdfjs.OPS) [pdfjs.OPS.paintImageXObject, pdfjs.OPS.paintInlineImageXObject,
        pdfjs.OPS.paintImageMaskXObject, pdfjs.OPS.paintJpegXObject].forEach(function (op) { if (op != null) imageOps[op] = true; });
      for (var p = 1; p <= Math.min(doc.numPages || 0, 20); p++) {
        var page = await doc.getPage(p);
        var tc = await page.getTextContent();
        var items = (tc.items || []).filter(function (it) { return it && it.str; }).slice(0, 5000).map(function (it) {
          return { str: it.str, x: it.transform ? it.transform[4] : 0, y: it.transform ? it.transform[5] : 0,
            width: it.width || 0, height: it.height || 0, fontName: it.fontName || '' };
        }).filter(function (it) { return it.y >= 45; }); // footer excluded
        textItems += items.length;
        var images = [];
        try {
          var ops = await page.getOperatorList();
          var ctm = [1, 0, 0, 1, 0, 0], stack = [];
          function multiply(a, b) {
            return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
              a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
              a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
          }
          (ops.fnArray || []).slice(0, 20000).forEach(function (fn, idx) {
            var args = ops.argsArray[idx] || [];
            if (pdfjs.OPS && fn === pdfjs.OPS.save) stack.push(ctm.slice());
            else if (pdfjs.OPS && fn === pdfjs.OPS.restore) ctm = stack.pop() || ctm;
            else if (pdfjs.OPS && fn === pdfjs.OPS.transform) ctm = multiply(ctm, args);
            else if (imageOps[fn]) images.push({ page: p, x: Math.round(ctm[4]), y: Math.round(ctm[5]),
              width: Math.round(Math.abs(ctm[0])), height: Math.round(Math.abs(ctm[3])) });
          });
        } catch (e) {}
        imageCount += images.length;
        pages.push({ page: p, width: page.view ? page.view[2] : 0, height: page.view ? page.view[3] : 0,
          items: items, rows: pdfRowsFromItems(items), images: images });
        if (page.cleanup) page.cleanup();
      }
      var structured;
      try {
        structured = structuredApplicationFromPdfPages(pages);
      } finally {
        if (doc.destroy) { try { await doc.destroy(); } catch (e) {} }
      }
      return { pages: pages, pageCount: pages.length, images: imageCount, textItems: textItems, photoPresence: pdfPhotoPresenceFromPages(pages),
        metadata: metadata, structured: structured, text: structured._pdfText || '' };
    }

    function pdfIdentityFromPayload(payload) {
      var n = normalizeAuditPayload(payload || {}, {});
      var ids = [], mobiles = [], dobs = [], names = [];
      function add(list, value) { var v = String(value || '').trim(); if (v && list.indexOf(v) < 0) list.push(v); }
      add(ids, digits(n.head.nid || n.head.nid_or_brn || n.head.brn));
      add(mobiles, normalizeMobileValue(n.head.mobile_number || n.head.mobile));
      add(dobs, parseDobValue(n.head.dob || n.head.date_of_birth));
      add(names, String(n.head.name_en || '').toUpperCase().replace(/[^A-Z]/g, ''));
      (n.members || []).forEach(function (m) {
        add(ids, digits(m.nid_or_brn || m.nid || m.brn));
        add(mobiles, normalizeMobileValue(m.mobile_number || m.mobile));
        add(dobs, parseDobValue(m.dob || m.date_of_birth));
      });
      return { ids: ids.filter(Boolean), mobiles: mobiles.filter(Boolean), dobs: dobs.filter(Boolean), names: names.filter(Boolean) };
    }
    function pdfIdentityFromFields(fields, structured) {
      var base = structured ? pdfIdentityFromPayload(structured) : { ids: [], mobiles: [], dobs: [], names: [] };
      function merge(list, values, fn) { (values || []).forEach(function (v) { var x = fn ? fn(v) : String(v || ''); if (x && list.indexOf(x) < 0) list.push(x); }); }
      merge(base.ids, fields && fields.ids, digits);
      merge(base.mobiles, fields && fields.mobiles, normalizeMobileValue);
      merge(base.dobs, fields && fields.dobs, parseDobValue);
      return base;
    }
    function pdfIdentityMatches(a, b) {
      function overlap(x, y) { return (x || []).some(function (v) { return (y || []).indexOf(v) >= 0; }); }
      if (!a || !b) return false;
      if (overlap(a.ids, b.ids)) return true;
      var mobile = overlap(a.mobiles, b.mobiles), dob = overlap(a.dobs, b.dobs), name = overlap(a.names, b.names);
      return (mobile && dob) || (name && dob) || (name && mobile);
    }
    function choosePdfReference(pdfPayload, fields, candidatesOverride) {
      var candidates = candidatesOverride;
      if (!candidates) {
        candidates = [];
        (helperState.jsonPayloads || []).forEach(function (payload, i) {
          candidates.push({ payload: payload, audit: (helperState.jsonAudits || [])[i] || null, kind: 'json' });
        });
        if (helperState.currentPayload) candidates.push({ payload: helperState.currentPayload, audit: helperState.currentAudit || null, kind: 'panel' });
        // Backward-compatible single reference only when it is not the
        // unrelated current family: selected JSON is explicit, panel is not.
        if (!candidates.length && helperState.referencePayload && helperState.referenceKind === 'json') {
          candidates.push({ payload: helperState.referencePayload, audit: (helperState.jsonAudits || [])[0] || null, kind: 'json' });
        }
      }
      var pdfIdentity = pdfIdentityFromFields(fields, pdfPayload);
      var jsonCandidates = candidates.filter(function (c) { return c && c.payload && c.kind === 'json'; });
      for (var i = 0; i < candidates.length; i++) {
        var c = candidates[i];
        if (c && c.payload && pdfIdentityMatches(pdfIdentity, pdfIdentityFromPayload(c.payload))) {
          return { payload: c.payload, audit: c.audit || null, kind: c.kind, matched: true };
        }
      }
      // One explicitly selected JSON may be compared even when it differs;
      // its diffs are then counted consistently. An unrelated current
      // family (or one of several unrelated JSON files) never penalizes PDF.
      if (jsonCandidates.length === 1) return { payload: jsonCandidates[0].payload, audit: jsonCandidates[0].audit || null, kind: 'json', matched: false, explicit: true };
      return null;
    }
    function comparePdfToReference(pdfPayload, referencePayload) {
      if (!referencePayload) return [];
      var pdf = normalizeAuditPayload(pdfPayload, {}), ref = normalizeAuditPayload(referencePayload, {});
      var diffs = [];
      function norm(v) {
        if (v === undefined || v === null || v === '') return '';
        if (typeof v === 'number') return String(v);
        var text = String(v).toLowerCase();
        if (/[\u0980-\u09ff]/.test(text)) {
          return text.replace(/[^\u0995-\u09b9\u09ce\u09dc-\u09dfa-z0-9]/g, '');
        }
        return text.replace(/[^a-z0-9]/g, '');
      }
      function cmp(label, a, b, severity) {
        var av = norm(a), bv = norm(b);
        if (!av && !bv) return;
        if (!av || !bv || av !== bv) diffs.push({ severity: severity || 'medium', field: label,
          status: !av ? 'pdf-missing' : (!bv ? 'reference-missing' : 'mismatch'),
          message: 'PDF ও JSON/বর্তমান পরিবারের মধ্যে মিল নেই: ' + label });
      }
      cmp('প্রধানের ইংরেজি নাম', pdf.head.name_en, ref.head.name_en, 'medium');
      cmp('প্রধানের বাংলা নাম', pdf.head.name_bn, ref.head.name_bn, 'low');
      cmp('প্রধানের মোবাইল', digits(pdf.head.mobile_number), digits(ref.head.mobile_number), 'high');
      cmp('গ্রাম/ঠিকানা', pdf.head.village || pdf.head.address_text, ref.head.village || ref.head.address_text, 'low');
      cmp('ওয়ার্ড', digits(pdf.head.ward_no), digits(ref.head.ward_no), 'low');
      cmp('সদস্য সংখ্যা', pdf.members.length, ref.members.length, 'medium');
      var max = Math.max(pdf.members.length, ref.members.length);
      for (var i = 0; i < max; i++) {
        var a = pdf.members[i] || {}, b = ref.members[i] || {}, prefix = 'সদস্য ' + (i + 1) + ' ';
        cmp(prefix + 'ইংরেজি নাম', a.name_en, b.name_en, 'medium');
        cmp(prefix + 'বাংলা নাম', a.name_bn, b.name_bn, 'low');
        cmp(prefix + 'NID/BRN', digits(a.nid_or_brn), digits(b.nid_or_brn), 'high');
        cmp(prefix + 'জন্ম তারিখ', parseDobValue(a.dob), parseDobValue(b.dob), 'medium');
        cmp(prefix + 'সম্পর্ক', a.relation_id, b.relation_id, 'medium');
        cmp(prefix + 'লিঙ্গ', a.gender_id, b.gender_id, 'medium');
        cmp(prefix + 'বৈবাহিক অবস্থা', a.maritial_status_id, b.maritial_status_id, 'medium');
        cmp(prefix + 'বাবার নাম', a.father_name_bn, b.father_name_bn, 'low');
        cmp(prefix + 'মায়ের নাম', a.mother_name_bn, b.mother_name_bn, 'low');
        cmp(prefix + 'শিক্ষা', a.education_id, b.education_id, 'low');
        cmp(prefix + 'পেশা', a.livelihood_profession_id, b.livelihood_profession_id, 'low');
        cmp(prefix + 'আয়', Number(a.income || 0), Number(b.income || 0), 'low');
      }
      var pdfCash = (pdfPayload.cash_usages || []).reduce(function (s, c) { return s + Number(c.amount || 0); }, 0);
      var refCash = ((referencePayload.cash_usages || ref.app.cash_usages || [])).reduce(function (s, c) { return s + Number(c.amount || c.value || 0); }, 0);
      if (pdfCash || refCash) cmp('নগদ অর্থ ব্যবহারের মোট', pdfCash, refCash, 'medium');
      return diffs;
    }
    async function auditPdfFiles(files) {
      var list = Array.prototype.slice.call(files || []);
      var audits = [], errors = [], totalBytes = 0, pdfPayloads = [];
      if (list.length > 20) {
        errors.push({ name: 'Selection', message: 'Too many PDFs; first 20 checked.' });
        list = list.slice(0, 20);
      }
      for (var i = 0; i < list.length; i++) {
        var file = list[i] || {};
        var name = String(file.name || ('PDF ' + (i + 1)));
        try {
          var size = Number(file.size || (file.bytes ? file.bytes.length : 0));
          totalBytes += size;
          if (size > 25 * 1024 * 1024) throw new Error('PDF is too large (max 25 MB).');
          if (totalBytes > 64 * 1024 * 1024) throw new Error('Selection is too large (max 64 MB total).');
          var bytes = await readPdfFileBytes(file);
          var headerAt = pdfHeaderOffset(bytes);
          if (headerAt < 0) throw new Error('Not a valid PDF file.');
          if (headerAt > 0) bytes = bytes.subarray(headerAt);
          var info = await extractPdfInfo(bytes);
          var pdfJs = null, structuredAudit = null, comparison = [];
          try {
            pdfJs = await parseOfficialPdfWithPdfJs(bytes);
            if (pdfJs && pdfJs.structured && (pdfJs.structured.family_members.length || pdfJs.structured.head.name_en)) {
              info.pages = pdfJs.pageCount || info.pages;
              info.images = Math.max(info.images || 0, pdfJs.images || 0);
              info.text = pdfJs.text || info.text;
              info.textAvailable = pdfJs.textItems > 0;
              info.metadata = Object.assign({}, info.metadata, pdfJs.metadata);
              structuredAudit = auditApplication(pdfJs.structured, {
                key: 'pdf:' + i + ':' + name, label: name, source: 'pdf', checkPhotos: true,
                photoPresence: pdfJs.photoPresence || { known: true, captionMatched: false, applicant: pdfJs.images >= 1, signature: pdfJs.images >= 2, house: pdfJs.images >= 3, nidUploads: 0 }
              });
            }
          } catch (pdfJsError) { pdfJs = null; }
          var fields = pdfFieldPresence(info.text);
          var sections = pdfSections(info.text, info.metadata);
          if (structuredAudit && pdfJs && pdfJs.structured) {
            var sp = pdfJs.structured, sh = sp.head || {}, sm = sp.family_members || [];
            function unionField(list, value) {
              var v = String(value || '').trim();
              if (v && list.indexOf(v) < 0) list.push(v);
            }
            unionField(fields.ids, sh.nid);
            sm.forEach(function (m) {
              unionField(fields.ids, m.nid_or_brn);
              unionField(fields.mobiles, normalizeMobileValue(m.mobile_number));
              if (m.dob) unionField(fields.dobs, parseDobValue(m.dob) || m.dob);
              if (/[A-Za-z]{3,}/.test(m.name_en || '')) fields.hasEnglishName = true;
            });
            unionField(fields.mobiles, normalizeMobileValue(sh.mobile_number));
            if (sh.dob) unionField(fields.dobs, parseDobValue(sh.dob) || sh.dob);
            if (/[A-Za-z]{3,}/.test(sh.name_en || '')) fields.hasEnglishName = true;
            if (sh.application_id) fields.hasApplicationId = true;
            if (sm.length) fields.memberCount = sm.length;
            else if (sh.household_size) fields.memberCount = sh.household_size;
            function addSection(name, present) { if (present && sections.indexOf(name) < 0) sections.push(name); }
            addSection('programme', !!(sh.application_id || sh.household_size));
            addSection('photos/signature', info.images > 0);
            addSection('personal', !!(sh.name_en || sh.name_bn || sm.length));
            addSection('permanent/collection address', !!(sh.village || sh.address_text || sh.division || sh.district));
            addSection('bank/MFS', !!(sh.bank_name || sh.bank_account_number || sh.mfs_provider_id));
            addSection('PMT', !!(sp.form_defaults && sp.form_defaults.pmt && Object.keys(sp.form_defaults.pmt).length));
            addSection('members/cash', !!(sm.length || (sp.cash_usages || []).length));
            info.textAvailable = true;
          }
          var findings = [];
          function add(sev, msg) { findings.push(makeAuditFinding(sev, msg, 'FC-PDF')); }
          if (!info.hasEof) add('medium', 'PDF-এর শেষের চিহ্ন নেই; ফাইলটি অসম্পূর্ণ হতে পারে।');
          if (info.encrypted) add('medium', 'PDF-টি এনক্রিপ্ট করা; লেখা বের করা সীমিত হতে পারে।');
          if (!info.pages) add('medium', 'PDF-এর পৃষ্ঠা সংখ্যা পড়া যায়নি।');
          else if (info.pages !== 5) add('low', 'PDF-এ ' + info.pages + 'টি পৃষ্ঠা আছে; সরকারি ফ্যামিলি কার্ড PDF সাধারণত ৫ পৃষ্ঠার হয়।');
          if (!structuredAudit && !/family card|পরিবার কার্ড|ফ্যামিলি কার্ড/i.test(repairPdfBangla(info.metadata.title || ''))) add('low', 'PDF-এর শিরোনামে ফ্যামিলি কার্ড আবেদনের কথা নেই।');
          if (!info.textAvailable) {
            add('medium', 'PDF-এর লেখা পাওয়া যায়নি (স্ক্যান/ছবির PDF অথবা অক্ষর মিলছে না); শুধু ফাইল, তথ্য, পৃষ্ঠা ও ছবি যাচাই করা হয়েছে।');
          } else {
            if (!fields.ids.length) add('medium', 'PDF-এর লেখা থেকে NID/BRN বের করা যায়নি।');
            if (!fields.mobiles.length) add('medium', 'PDF-এর লেখা থেকে মোবাইল নম্বর বের করা যায়নি।');
            if (!fields.dobs.length && !(structuredAudit && pdfJs.structured.family_members.some(function (m) { return m.dob; }))) add('low', 'PDF-এর লেখা থেকে জন্ম তারিখ বের করা যায়নি।');
            if (!fields.hasEnglishName) add('low', 'PDF-এর লেখা থেকে ইংরেজি নাম বের করা যায়নি।');
            if (sections.length < 4) add('low', 'PDF-এর লেখা থেকে প্রত্যাশিত অংশের মধ্যে মাত্র ' + sections.length + 'টি চেনা গেছে।');
          }
          if (!info.images) add('low', 'PDF-এ ছবি/স্বাক্ষরের ছবি পাওয়া যায়নি।');
          var chosenReference = info.textAvailable ? choosePdfReference(pdfJs && pdfJs.structured, fields) : null;
          if (chosenReference && structuredAudit && pdfJs && pdfJs.structured) {
            comparison = comparePdfToReference(pdfJs.structured, chosenReference.payload);
          } else if (chosenReference && chosenReference.audit && info.textAvailable) {
            // Fallback parser: legacy hash checks ARE the comparison, so
            // JSON diff count, findings and score stay consistent.
            var reference = chosenReference.audit;
            var refHashes = reference.hashes || {};
            function intersects(values, hashes) {
              return values.some(function (v) { return (hashes || []).indexOf(hashValue(v)) >= 0; });
            }
            function legacyDiff(sev, field, msg) { comparison.push(Object.assign(makeAuditFinding(sev, msg), { field: field, status: 'mismatch' })); }
            if (fields.ids.length && refHashes.nid && refHashes.nid.length && !intersects(fields.ids, refHashes.nid)) legacyDiff('high', 'NID/BRN', 'PDF-এর NID/BRN যাচাই করা JSON/বর্তমান পরিবারের সঙ্গে মিলছে না।');
            if (fields.mobiles.length && refHashes.mobile && refHashes.mobile.length && !intersects(fields.mobiles, refHashes.mobile)) legacyDiff('high', 'মোবাইল', 'PDF-এর মোবাইল নম্বর যাচাই করা JSON/বর্তমান পরিবারের সঙ্গে মিলছে না।');
            if (fields.dobs.length && refHashes.dob && refHashes.dob.length && !intersects(fields.dobs, refHashes.dob)) legacyDiff('medium', 'জন্ম তারিখ', 'PDF-এর জন্ম তারিখ যাচাই করা JSON/বর্তমান পরিবারের সঙ্গে মিলছে না।');
            var refName = String(reference.summary && reference.summary.headName || '');
            if (/[A-Za-z]/.test(refName)) {
              var compactText = info.text.toUpperCase().replace(/[^A-Z]/g, '');
              var compactName = refName.toUpperCase().replace(/[^A-Z]/g, '');
              if (compactName && compactText.indexOf(compactName) < 0) legacyDiff('medium', 'প্রধানের ইংরেজি নাম', 'PDF-এ প্রধানের ইংরেজি নাম যাচাই করা JSON/বর্তমান পরিবারের সঙ্গে মিলছে না।');
            }
            if (fields.memberCount !== null && reference.summary && fields.memberCount !== reference.summary.memberCount) legacyDiff('medium', 'সদস্য সংখ্যা', 'PDF-এর সদস্য সংখ্যা যাচাই করা JSON/বর্তমান পরিবারের সঙ্গে মিলছে না।');
          }
          if (!structuredAudit && comparison.length) findings = findings.concat(comparison.map(normalizeAuditFinding));
          if (structuredAudit) {
            var seenFinding = {};
            findings = structuredAudit.findings.concat(findings, comparison.map(normalizeAuditFinding)).filter(function (f) {
              var k = f.severity + '|' + f.message;
              if (seenFinding[k]) return false;
              seenFinding[k] = true; return true;
            });
          }
          var weights = { high: 18, medium: 9, low: 4 };
          var score = Math.max(0, 100 - findings.reduce(function (s, f) { return s + (weights[f.severity] || 5); }, 0));
          audits.push({
            key: 'pdf:' + i + ':' + name, label: name, source: 'pdf', score: score, findings: findings,
            counts: {
              high: findings.filter(function (f) { return f.severity === 'high'; }).length,
              medium: findings.filter(function (f) { return f.severity === 'medium'; }).length,
              low: findings.filter(function (f) { return f.severity === 'low'; }).length
            },
            summary: structuredAudit ? structuredAudit.summary : { headName: 'Official PDF', memberCount: fields.memberCount || 0 }, advisories: structuredAudit ? structuredAudit.advisories : [], notChecked: structuredAudit ? structuredAudit.notChecked : ['কাঠামোবদ্ধ PDF নিরীক্ষা পাওয়া যায়নি; শুধু ফাইল/লেখা/ছবি যাচাই হয়েছে।'], batchSignals: structuredAudit ? structuredAudit.batchSignals : {},
            photos: structuredAudit ? structuredAudit.photos : undefined,
            hashes: structuredAudit ? structuredAudit.hashes : undefined,
            comparison: comparison.map(normalizeAuditFinding),
            pdf: {
              version: info.version, pages: info.pages, images: info.images,
              textAvailable: info.textAvailable, encrypted: info.encrypted,
              metadata: info.metadata, sections: sections,
              parser: pdfJs ? 'pdf.js' : 'fallback', textItems: pdfJs ? pdfJs.textItems : 0,
              structuredMembers: pdfJs && pdfJs.structured ? pdfJs.structured.family_members.length : 0,
              comparisonCount: comparison.length,
              fields: {
                ids: fields.ids.length, mobiles: fields.mobiles.length, dobs: fields.dobs.length,
                memberCount: fields.memberCount, applicationId: fields.hasApplicationId,
                englishName: fields.hasEnglishName
              }
            },
            checkedAt: new Date().toISOString()
          });
          pdfPayloads.push(pdfJs && pdfJs.structured ? pdfJs.structured : null);
        } catch (e) {
          errors.push({ name: name, message: errorMessage(e, 'Could not check PDF.') });
        }
      }
      helperState.pdfAudits = audits;
      helperState.pdfPayloads = pdfPayloads;
      helperState.pdfErrors = errors;
      helperState.pdfProgress = audits.length + ' PDF যাচাই হয়েছে' + (errors.length ? ', ' + errors.length + ' failed' : '');
      return { audits: audits, errors: errors };
    }
    async function readJsonFileText(file) {
      if (!file) return '';
      if (typeof file.text === 'string') return file.text;
      if (typeof file.text === 'function') return await file.text();
      return await new Promise(function (resolve, reject) {
        try {
          var reader = new FileReader();
          reader.onload = function () { resolve(String(reader.result || '')); };
          reader.onerror = function () { reject(new Error('Could not read file.')); };
          reader.readAsText(file);
        } catch (e) { reject(e); }
      });
    }
    async function auditJsonFiles(files) {
      var list = Array.prototype.slice.call(files || []);
      var audits = [], errors = [], totalBytes = 0, payloads = [];
      if (list.length > 50) {
        errors.push({ name: 'Selection', message: 'Too many files; first 50 checked.' });
        list = list.slice(0, 50);
      }
      for (var i = 0; i < list.length; i++) {
        var file = list[i] || {};
        var name = String(file.name || ('JSON ' + (i + 1)));
        try {
          var size = Number(file.size || (typeof file.text === 'string' ? file.text.length : 0));
          totalBytes += size;
          if (size > 16 * 1024 * 1024) throw new Error('File is too large (max 16 MB).');
          if (totalBytes > 64 * 1024 * 1024) throw new Error('Selection is too large (max 64 MB total).');
          var text = await readJsonFileText(file);
          var parsed = JSON.parse(text);
          var shapeError = jsonShapeError(parsed);
          if (shapeError) throw new Error(shapeError);
          var payload = parsed;
          if (!parsed.head && !parsed.family_members && !parsed.full_form_dump && !parsed.application) {
            payload = {
              head: {
                nid: parsed.verification_number || parsed.nid || '',
                dob: parsed.date_of_birth || parsed.dob || '',
                name_bn: parsed.name_bn || '', name_en: parsed.name_en || '',
                father_name_bn: parsed.father_name_bn || '', mother_name_bn: parsed.mother_name_bn || ''
              },
              family_members: []
            };
          }
          payloads.push(payload);
          var jsonAudit = auditApplication(payload, {
            key: 'json:' + i + ':' + name, label: name, source: 'json', checkPhotos: true
          });
          var jsonScore = serverScoreFrom(payload);
          jsonAudit.serverScore = jsonScore ? jsonScore.value : null;
          if (jsonAudit.pmtCalculated && jsonAudit.pmtCalculated.available
              && jsonAudit.serverScore != null && jsonAudit.pmtCalculated.serverScore == null) {
            jsonAudit.pmtCalculated.serverScore = jsonAudit.serverScore;
            jsonAudit.pmtCalculated.difference = jsonAudit.serverScore - jsonAudit.pmtCalculated.score;
            jsonAudit.pmtCalculated.match = jsonAudit.pmtCalculated.score === jsonAudit.serverScore;
          }
          jsonAudit.serverScorePath = jsonScore ? jsonScore.path : '';
          audits.push(jsonAudit);
        } catch (e) {
          errors.push({ name: name, message: errorMessage(e, 'Could not check JSON.') });
        }
      }
      var duplicates = findCrossDuplicates(audits);
      helperState.jsonAudits = audits;
      helperState.jsonPayloads = payloads;
      helperState.referencePayload = payloads[0] || null;
      helperState.referenceKind = payloads.length ? 'json' : null;
      helperState.jsonErrors = errors;
      helperState.jsonDuplicates = duplicates;
      helperState.jsonProgress = audits.length + ' JSON checked'
        + (errors.length ? ', ' + errors.length + ' failed' : '')
        + (duplicates.length ? ', ' + duplicates.length + ' cross-file duplicate(s)' : '');
      if (audits.length) { helperState.lastAudit = audits[0]; helperState.lastPayload = payloads[0] || null; }
      return { audits: audits, errors: errors, duplicates: duplicates };
    }
    onWindow('FC_HELPER2_CHECK_CURRENT_REQUEST', function (event) {
      try {
        var detail = event && event.detail || {};
        if (!detail.payload || typeof detail.payload !== 'object') throw new Error('Nothing to check in the AI panel yet.');
        var audit = auditPanelRecord(detail.payload, {
          key: 'panel:current', label: 'Current panel', source: 'panel', photoPresence: detail.photoPresence
        });
        helperState.currentPayload = detail.payload;
        helperState.lastPayload = detail.payload;
        helperState.currentAudit = audit;
        helperState.referencePayload = detail.payload;
        helperState.referenceKind = 'panel';
        if (!(helperState.jsonAudits || []).length) helperState.jsonAudits = [audit];
        helperState.jsonErrors = [];
        helperState.jsonDuplicates = [];
        helperState.jsonProgress = 'Current panel checked: score ' + audit.score;
        helperState.lastAudit = audit;
        if (helperIsOpen()) helperState.popupKey = audit.key;
        window.dispatchEvent(new CustomEvent('FC_HELPER2_CHECK_CURRENT_RESULT', {
          detail: { success: true, requestId: detail.requestId || '', audit: audit }
        }));
      } catch (e) {
        window.dispatchEvent(new CustomEvent('FC_HELPER2_CHECK_CURRENT_RESULT', {
          detail: { success: false, requestId: detail && detail.requestId || '', message: errorMessage(e, 'Current check failed.') }
        }));
      }
    });
    onWindow('FC_HELPER2_CLEAR_CURRENT_CHECK_REQUEST', function () {
      helperState.currentPayload = null;
      helperState.currentAudit = null;
      if (helperState.lastAudit && helperState.lastAudit.key === 'panel:current') helperState.lastPayload = null;
      if (helperState.referenceKind === 'panel') {
        helperState.referencePayload = (helperState.jsonPayloads || [])[0] || null;
        helperState.referenceKind = helperState.referencePayload ? 'json' : null;
      }
      helperState.jsonAudits = (helperState.jsonAudits || []).filter(function (a) { return a.key !== 'panel:current'; });
      if (/^Current panel checked/.test(helperState.jsonProgress || '')) helperState.jsonProgress = '';
      if (helperState.lastAudit && helperState.lastAudit.key === 'panel:current') helperState.lastAudit = null;
      renderHelper();
    });
    function updateProgressText() {
      try {
        var el = document.querySelector('#fc-helper2-panel .fch-status');
        if (el) el.textContent = helperState.progress;
        var site = document.querySelector('[data-site-progress]');
        if (site) site.textContent = helperState.running ? helperState.progress : '';
      } catch (e) {}
    }
    var detailCache = {}, detailInflight = {};
    async function fetchApplication(row) {
      var cacheKey = row.key;
      var cached = detailCache[cacheKey];
      if (cached && Date.now() - cached.at < 60000) return cached.payload;
      if (detailInflight[cacheKey]) return detailInflight[cacheKey];
      var promise = fetchApplicationFresh(row).then(function (payload) {
        detailCache[cacheKey] = { at: Date.now(), payload: payload };
        delete detailInflight[cacheKey];
        return payload;
      }, function (e) { delete detailInflight[cacheKey]; throw e; });
      detailInflight[cacheKey] = promise;
      return promise;
    }
    async function fetchApplicationFresh(row) {
      var vm = findAxiosVm(true);
      if (!vm) throw new Error('Site login/session not found.');
      var id = encodeURIComponent((row.kind === 'drafts' || row.kind === 'migration-drafts') ? (row.recordId || row.id) : row.id);
      var urls = [];
      if (row.kind === 'drafts' || row.kind === 'migration-drafts') urls.push('family-card/applications/draft/' + id);
      else if (row.kind === 'applied' || row.kind === 'migrated') urls.push('family-card/applications/applied/' + id);
      else return row.raw;
      var lastErr = null;
      for (var i = 0; i < urls.length; i++) {
        try { var res = await vm.$axios.get(apiUrl(vm, urls[i]), { params: { lang: 'bn' }, timeout: 60000 }); return res.data; }
        catch (e) { lastErr = e; }
      }
      // PDF fallback: validate it exists; audit result says JSON unavailable.
      var pdfUrl = (row.kind === 'drafts' || row.kind === 'migration-drafts')
        ? 'family-card/applications/draft/' + id + '/pdf'
        : 'family-card/applications/applied/' + id + '/pdf';
      var pdf = await vm.$axios.get(apiUrl(vm, pdfUrl), { params: { lang: 'bn' }, responseType: 'blob', timeout: 120000 });
      var blob = toPdfBlob(pdf && pdf.data);
      if (!(await validatePdfBlob(blob))) throw lastErr || new Error('Application JSON and PDF both unavailable.');
      return { application: row.raw, family_members: [], _pdfOnly: true };
    }
    async function checkRow(row) {
      var payload = await fetchApplication(row);
      var audit = auditApplication(payload, { key: row.key, listKind: row.kind, id: row.id, familyId: row.familyId || '', applicationId: row.applicationId || '', draftId: row.draftId || '', previewId: row.previewId || '', recordId: row.recordId || '' });
      var detailScore = serverScoreFrom(payload);
      if (detailScore) { row.serverScore = detailScore.value; row.serverScorePath = detailScore.path; }
      audit.serverScore = row.serverScore == null ? null : row.serverScore;
      audit.serverScorePath = row.serverScorePath || '';
      if (audit.pmtCalculated && audit.pmtCalculated.available && audit.serverScore != null
          && audit.pmtCalculated.serverScore == null) {
        audit.pmtCalculated.serverScore = audit.serverScore;
        audit.pmtCalculated.difference = audit.serverScore - audit.pmtCalculated.score;
        audit.pmtCalculated.match = audit.pmtCalculated.score === audit.serverScore;
      }
      if (audit.applicationId) row.applicationId = audit.applicationId;
      if (audit.familyId) row.familyId = audit.familyId;
      if (audit.draftId) row.draftId = audit.draftId;
      row.pmtCalculated = audit.pmtCalculated || null;
      if (payload && payload._pdfOnly) {
        audit.findings.unshift(makeAuditFinding('medium', 'JSON পাওয়া যায়নি; PDF আছে, কিন্তু বিস্তারিত যাচাই করা যায়নি', 'FC-PDF'));
        audit.counts = {
          high: audit.findings.filter(function (f) { return f.severity === 'high'; }).length,
          medium: audit.findings.filter(function (f) { return f.severity === 'medium'; }).length,
          low: audit.findings.filter(function (f) { return f.severity === 'low'; }).length
        };
        audit.score = Math.max(0, 100 - audit.findings.reduce(function (sum, f) {
          return sum + ({ high: 18, medium: 9, low: 4 }[f.severity] || 5);
        }, 0));
      }
      audit.problemIndex = problemIndex492(audit);
      var stored = {
        key: audit.key, listKind: audit.listKind, id: audit.id, recordId: row.recordId || '', familyId: audit.familyId || '', applicationId: audit.applicationId || '', draftId: audit.draftId || '', previewId: row.previewId || '', auditVersion: AUDIT_SCHEMA_VERSION, score: audit.score,
        problemIndex: audit.problemIndex,
        counts: audit.counts, topFindings: audit.findings.slice(0, 20), advisories: (audit.advisories || []).slice(0, 20), notChecked: (audit.notChecked || []).slice(0, 20), batchSignals: audit.batchSignals || {}, summary: audit.summary,
        serverScore: audit.serverScore, serverScorePath: audit.serverScorePath, pmtCalculated: audit.pmtCalculated || null,
        hashes: audit.hashes, checkedAt: audit.checkedAt
      };
      helperState.audits[row.key] = stored;
      pendingAuditWrites.push(storagePut('auditIndex', stored).catch(function () {}));
      helperState.lastAudit = audit;
      helperState.lastPayload = payload;
      return audit;
    }
    var pendingAuditWrites = [];
    async function batchCheck(rows, label) {
      if (helperState.running || helperState.zipRunning) return { done: 0, failed: 0, message: 'Helper operation already running' };
      rows = (rows || []).filter(function (r) { return r && r.id && !(helperState.notes[r.key] && helperState.notes[r.key].locked); }).slice(0, 500);
      helperState.running = true; helperState.stop = false;
      var done = 0, failed = 0, index = 0, lastRender = 0, lastError = '';
      async function worker() {
        while (!helperState.stop && index < rows.length) {
          var row = rows[index++];
          var progCounts = problemCounts492(rows);
          helperState.progress = 'যাচাই চলছে: ' + (done + failed + 1) + '/' + rows.length
            + ' · ত্রুটি আছে ' + progCounts.errors + 'টি'
            + ' · যাচাই হয়নি ' + progCounts.unchecked + 'টি';
          // Cheap status-line update per item; the full panel
          // (100-row table) re-renders at most twice a second.
          updateProgressText();
          if (Date.now() - lastRender > 500) { lastRender = Date.now(); renderHelper(); }
          try { await checkRow(row); done++; } catch (e) { failed++; lastError = errorMessage(e, 'unknown error'); }
        }
      }
      try {
        await Promise.all([worker(), worker(), worker(), worker(), worker()]);
        await Promise.all(pendingAuditWrites.splice(0));
      }
      finally {
        helperState.running = false;
        var finCounts = problemCounts492(rows);
        helperState.progress = 'যাচাই শেষ: ' + (done + failed) + 'টি'
          + ' · ত্রুটি আছে ' + finCounts.errors + 'টি'
          + ' · শুধু সতর্কতা ' + finCounts.warningsOnly + 'টি'
          + ' · কোনো সমস্যা নেই ' + finCounts.none + 'টি'
          + (failed ? ' · ব্যর্থ ' + failed + 'টি' : '')
          + (failed && lastError ? ' — ' + lastError : '')
          + (helperState.stop ? ' (বন্ধ করা হয়েছে)' : '');
        renderHelper();
        augmentSiteTable();
      }
      return { done: done, failed: failed };
    }
    function loadStored() {
      if (helperState.storedLoaded) return Promise.resolve();
      if (storedLoadPromise) return storedLoadPromise;
      storedLoadPromise = (async function () {
        var audits = await storageAll('auditIndex');
        for (var i = 0; i < audits.length; i++) {
          var a = audits[i];
          if (a) {
            var staleAppliedZero = a.auditVersion !== AUDIT_SCHEMA_VERSION
              && (a.listKind === 'applied' || a.listKind === 'migrated'
                || /^applied:/.test(a.key || '') || /^migrated:/.test(a.key || ''))
              && Number(a.score) === 0;
            var staleMemberCount = a.auditVersion !== AUDIT_SCHEMA_VERSION
              && (a.topFindings || []).some(function (f) {
                return /ঘোষিত পরিবারের সদস্য সংখ্যা/.test(String(f && f.message || ''));
              });
            if (a.auditVersion === AUDIT_SCHEMA_VERSION && !staleAppliedZero && !staleMemberCount) {
              helperState.audits[a.key] = a;
              if (a.recordId && (a.listKind === 'drafts' || a.listKind === 'migration-drafts')) {
                helperState.audits[a.listKind + ':' + a.recordId] = a;
              }
            }
            else delete helperState.audits[a.key];
          }
          if (i && i % 200 === 0) await yieldToBrowser();
        }
        var notes = await storageAll('notes');
        for (var j = 0; j < notes.length; j++) {
          if (notes[j]) helperState.notes[notes[j].key] = notes[j];
          if (j && j % 200 === 0) await yieldToBrowser();
        }
        helperState.storedLoaded = true;
      })().then(function () { storedLoadPromise = null; }, function () { storedLoadPromise = null; });
      return storedLoadPromise;
    }
    function reasonMatches(reason, text) {
      var t = String(text || '');
      if (reason === 'cash') return /নগদ|2500/.test(t);
      if (reason === 'id') return /NID|BRN/.test(t);
      if (reason === 'dob') return /জন্ম/.test(t);
      if (reason === 'name') return /নাম/.test(t);
      if (reason === 'mobile') return /মোবাইল|MFS/.test(t);
      if (reason === 'pmt') return /PMT|সম্পদ|বিদ্যুৎ/.test(t);
      if (reason === 'photo') return /ছবি|স্বাক্ষর/.test(t);
      if (reason === 'family') return /সদস্য|সম্পর্ক|বৈবাহিক|শিক্ষা|পেশা|আয়/.test(t);
      return true;
    }
    function rowMatches(row) {
      var q = String(helperState.query || helperState.siteQuery || '').trim().toLowerCase();
      var audit = helperState.audits[row.key];
      var note = helperState.notes[row.key] || {};
      if (q) {
        var memberNames = audit && audit.summary && audit.summary.members
          ? audit.summary.members.map(function (m) { return m.name; }).join(' ') : '';
        var hay = helperState.siteSearchMode === 'member'
          ? memberNames.toLowerCase()
          : [row.id, row.name, row.mobile, row.nid, row.village, row.ward,
            audit && audit.summary && audit.summary.headName, memberNames,
            note.note, (note.tags || []).join(' ')].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      var st = helperState.status;
      if (st === 'checked' && !audit) return false;
      if (st === 'unchecked' && audit) return false;
      if (st === 'permanent' && note.mark !== 'permanent') return false;
      if (st === 'unverified' && !/unverified|pending|edited|not verified/i.test(row.status)) return false;
      if (st === 'verified' && !(/verified|approved/i.test(row.status) && !/unverified|not verified/i.test(row.status))) return false;
      if (st === 'rejected' && !/reject/i.test(row.status)) return false;
      if (helperState.tag && (note.tags || []).join(',').toLowerCase().indexOf(helperState.tag.toLowerCase()) < 0) return false;
      if (helperState.siteCheck === 'checked' && !audit) return false;
      if (helperState.siteCheck === 'unchecked' && audit) return false;
      if (helperState.sitePermanent === 'only' && note.mark !== 'permanent') return false;
      if (helperState.sitePermanent === 'hide' && note.mark === 'permanent') return false;
      if (helperState.siteReason !== 'all') {
        var findingsText = audit && audit.topFindings
          ? audit.topFindings.map(function (f) { return f.message; }).join(' ') : '';
        if (!reasonMatches(helperState.siteReason, findingsText)) return false;
      }
      var date = String(row.date || '').slice(0, 10);
      if (helperState.siteDate !== 'all') {
        if (!date) return false;
        var ageDays = Math.floor((Date.now() - new Date(date + 'T00:00:00').getTime()) / 86400000);
        if (helperState.siteDate === 'today' && ageDays !== 0) return false;
        if (helperState.siteDate === 'yesterday' && ageDays !== 1) return false;
        if (helperState.siteDate === '7' && (ageDays < 0 || ageDays > 7)) return false;
        if (helperState.siteDate === '30' && (ageDays < 0 || ageDays > 30)) return false;
      }
      if (!problemRowMatches492(row)) return false;
      if (helperState.dateFrom && date && date < helperState.dateFrom) return false;
      if (helperState.dateTo && date && date > helperState.dateTo) return false;
      return true;
    }
    function pmtScoreCompare(a, b, descending) {
      var av = a && a.serverScore != null && isFinite(Number(a.serverScore)) ? Number(a.serverScore) : null;
      var bv = b && b.serverScore != null && isFinite(Number(b.serverScore)) ? Number(b.serverScore) : null;
      if (av == null && bv != null) return 1;
      if (av != null && bv == null) return -1;
      if (av != null && bv != null && av !== bv) return descending ? bv - av : av - bv;
      var byName = String((a && a.name) || '').localeCompare(String((b && b.name) || ''));
      if (byName) return byName;
      var aid = String((a && (a.recordId || a.applicationId || a.previewId || a.id || a.key)) || '');
      var bid = String((b && (b.recordId || b.applicationId || b.previewId || b.id || b.key)) || '');
      return aid.localeCompare(bid, undefined, { numeric: true });
    }
    function visibleRows() {
      var rows = helperState.rows.filter(rowMatches);
      if (helperState.sort === 'name') rows.sort(function (a, b) { return a.name.localeCompare(b.name); });
      if (helperState.sort === 'date') rows.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      if (helperState.sort === 'server-score') rows.sort(function (a, b) { return pmtScoreCompare(a, b, false); });
      if (helperState.sort === 'server-score-desc') rows.sort(function (a, b) { return pmtScoreCompare(a, b, true); });
      if (helperState.sort === 'score') rows.sort(function (a, b) {
        var aa = helperState.audits[a.key], bb = helperState.audits[b.key];
        return (aa ? aa.score : 999) - (bb ? bb.score : 999);
      });
      return rows;
    }
    async function wholeListSearch(kind) {
      kind = LIST_ENDPOINTS[kind] ? kind : effectiveListKind();
      helperState.listKind = kind; saveSettings({ listKind: kind });
      var gen = ++helperState.listGeneration;
      await loadStored();
      var whole = await fetchWholeList(kind, 100);
      if (gen !== helperState.listGeneration) return visibleRows();
      helperState.rows = whole.rows; helperState.total = whole.total;
      helperState.progress = 'Whole list loaded: ' + whole.rows.length + '/' + whole.total + (whole.capped ? ' (capped)' : '');
      renderHelper();
      return visibleRows();
    }
    function rowsToCsv(rows) {
      var cols = ['id', 'name', 'mobile', 'nid', 'dob', 'status', 'date', 'village', 'ward', 'members', 'serverScore', 'calculatedScore', 'scoreDifference', 'auditScore', 'auditFindingCodes', 'auditCategories', 'auditAdvisoryCodes', 'auditNotChecked'];
      function cell(v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
      var header = cols.map(function (c) { return c === 'serverScore' ? 'Server Score' : c === 'calculatedScore' ? 'PMT Score (calculated)' : c === 'scoreDifference' ? 'Difference (Server - calculated)' : c === 'auditScore' ? 'Audit Score' : c; }).join(',');
      return [header].concat((rows || []).map(function (r) {
        var a = helperState.audits[r.key];
        var est = a && a.pmtCalculated && a.pmtCalculated.available ? a.pmtCalculated : null;
        return cols.map(function (c) { var top = a && a.topFindings ? a.topFindings.map(normalizeAuditFinding) : []; return cell(c === 'auditScore' ? (a ? a.score : '') : c === 'calculatedScore' ? (est ? est.score : '') : c === 'scoreDifference' ? (est && est.difference != null ? est.difference : '') : c === 'auditFindingCodes' ? top.map(function (f) { return f.code; }).join(';') : c === 'auditCategories' ? top.map(function (f) { return f.category; }).join(';') : c === 'auditAdvisoryCodes' ? ((a && a.advisories) || []).map(function (f) { return normalizeAuditFinding(f).code; }).join(';') : c === 'auditNotChecked' ? ((a && a.notChecked) || []).join('; ') : r[c]); }).join(',');
      })).join('\n');
    }
    function downloadText(text, filename, type) {
      downloadBlob(new Blob(['\ufeff' + text], { type: type || 'text/plain;charset=utf-8' }), filename);
    }
    function printHtml(title, body) {
      var frame = document.createElement('iframe');
      frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
      document.body.appendChild(frame);
      var doc = frame.contentWindow.document;
      doc.open();
      var portrait = body.indexOf('data-print-portrait="1"') >= 0;
      doc.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>@page{size:A4 ' + (portrait ? 'portrait' : 'landscape') + ';margin:10mm}body{font-family:Arial,sans-serif;font-size:11px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:4px;text-align:left;vertical-align:top}</style></head><body>' + body + '</body></html>');
      doc.close();
      setTimeout(function () { try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (e) {} setTimeout(function () { frame.remove(); }, 1000); }, 250);
    }
    function fieldListHtml(rows) {
      return '<h2>Family Card field list</h2><table><thead><tr><th>#</th><th>Application</th><th>Status/date</th><th>Applicant</th><th>Mobile</th><th>ID/DOB</th><th>Village/ward</th><th>Members</th><th>Server Score</th><th>Calculated PMT</th><th>Audit Score</th><th>Note/tags</th><th>Top problems</th></tr></thead><tbody>' +
        rows.map(function (r, i) {
          var a = helperState.audits[r.key], n = helperState.notes[r.key] || {};
          return '<tr><td>' + (i + 1) + '</td><td>' + esc(r.id) + '</td><td>' + esc(r.status + ' ' + r.date) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.mobile) + '</td><td>' + esc(r.nid + ' ' + r.dob) + '</td><td>' + esc(r.village + ' ' + r.ward) + '</td><td>' + esc(r.members) + '</td><td>' + esc(r.serverScore == null ? '' : r.serverScore) + '</td><td>' + esc(a && a.pmtCalculated && a.pmtCalculated.available ? a.pmtCalculated.score : '') + '</td><td>' + esc(a ? a.score : '') + '</td><td>' + esc((n.note || '') + ' ' + (n.tags || []).join(',')) + '</td><td>' + esc(a ? a.topFindings.map(function (f) { var mf = normalizeAuditFinding(f); return '[' + mf.code + ' ' + mf.category + '] ' + mf.message + ' Fix: ' + mf.fix; }).join('; ') + (((a.advisories || []).length) ? ' Advisory: ' + a.advisories.map(function (f) { return normalizeAuditFinding(f).message; }).join('; ') : '') : '') + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    /* ===== Helper Save ZIP (helper-v40) =====
     * Official application PDFs only: selected rows when any are
     * selected, otherwise the currently visible (filtered) rows.
     * Reuses pdfEndpoint() + the site $axios session/auth exactly
     * like the per-row PDF button. No CSV/Excel/audit data and no
     * AI-panel export change; failures.txt is added only when a
     * row fails or its list type has no official PDF endpoint.
     * Stored (uncompressed) ZIP writer, dependency-free. */
    var zipCrcTable = null;
    function zipCrc32(bytes) {
      if (!zipCrcTable) {
        zipCrcTable = [];
        for (var n = 0; n < 256; n++) {
          var c = n;
          for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
          zipCrcTable[n] = c >>> 0;
        }
      }
      var crc = 0xFFFFFFFF;
      for (var i = 0; i < bytes.length; i++) {
        crc = zipCrcTable[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
      }
      return (crc ^ 0xFFFFFFFF) >>> 0;
    }
    function zipUtf8Bytes(text) {
      var str = String(text == null ? '' : text);
      if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
      var encoded = unescape(encodeURIComponent(str));
      var out = new Uint8Array(encoded.length);
      for (var i = 0; i < encoded.length; i++) out[i] = encoded.charCodeAt(i) & 0xFF;
      return out;
    }
    function zipDosDateTime(date) {
      var d = date instanceof Date && !isNaN(date) ? date : new Date();
      var year = Math.min(2107, Math.max(1980, d.getFullYear()));
      return {
        time: ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | ((Math.floor(d.getSeconds() / 2)) & 31),
        date: (((year - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31)
      };
    }
    function buildStoredZip(entries, date) {
      entries = entries || [];
      if (entries.length > 65535) throw new Error('Too many files for one ZIP.');
      var stamp = zipDosDateTime(date);
      var chunks = [], central = [], offset = 0;
      entries.forEach(function (entry) {
        var nameBytes = zipUtf8Bytes(entry.name);
        var data = typeof entry.data === 'string' ? zipUtf8Bytes(entry.data) : entry.data;
        if (!(data instanceof Uint8Array)) data = new Uint8Array(data || []);
        if (data.length > 0xFFFFFFFF || offset > 0xFFFFFFFF) throw new Error('ZIP is too large.');
        var crc = zipCrc32(data);
        var local = new DataView(new ArrayBuffer(30));
        local.setUint32(0, 0x04034b50, true);
        local.setUint16(4, 20, true);
        local.setUint16(6, 0x0800, true); // UTF-8 filenames
        local.setUint16(8, 0, true); // stored
        local.setUint16(10, stamp.time, true);
        local.setUint16(12, stamp.date, true);
        local.setUint32(14, crc, true);
        local.setUint32(18, data.length, true);
        local.setUint32(22, data.length, true);
        local.setUint16(26, nameBytes.length, true);
        local.setUint16(28, 0, true);
        chunks.push(new Uint8Array(local.buffer), nameBytes, data);

        var cen = new DataView(new ArrayBuffer(46));
        cen.setUint32(0, 0x02014b50, true);
        cen.setUint16(4, 20, true);
        cen.setUint16(6, 20, true);
        cen.setUint16(8, 0x0800, true);
        cen.setUint16(10, 0, true);
        cen.setUint16(12, stamp.time, true);
        cen.setUint16(14, stamp.date, true);
        cen.setUint32(16, crc, true);
        cen.setUint32(20, data.length, true);
        cen.setUint32(24, data.length, true);
        cen.setUint16(28, nameBytes.length, true);
        cen.setUint32(42, offset, true);
        central.push(new Uint8Array(cen.buffer), nameBytes);
        offset += 30 + nameBytes.length + data.length;
      });
      var centralSize = central.reduce(function (sum, part) { return sum + part.length; }, 0);
      var end = new DataView(new ArrayBuffer(22));
      end.setUint32(0, 0x06054b50, true);
      end.setUint16(8, entries.length, true);
      end.setUint16(10, entries.length, true);
      end.setUint32(12, centralSize, true);
      end.setUint32(16, offset, true);
      return new Blob(chunks.concat(central, [new Uint8Array(end.buffer)]),
        { type: 'application/zip' });
    }
    function zipDatePart(date) {
      var d = date instanceof Date && !isNaN(date) ? date : new Date();
      function pad(n) { return String(n).padStart(2, '0'); }
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }
    function pdfZipCleanPart(value, max) {
      var clean = String(value == null ? '' : value).normalize('NFC')
        .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_')
        .replace(/\s+/g, '_').replace(/_+/g, '_')
        .replace(/^[._-]+|[._-]+$/g, '');
      return clean.slice(0, max || 80).replace(/[._-]+$/g, '');
    }
    function pdfZipFilename(row, datePart, used) {
      var audit = row && helperState.audits[row.key];
      var headName = audit && audit.summary && audit.summary.headName;
      var name = pdfZipCleanPart((row && row.name) || headName || 'Family-Card', 80) || 'Family-Card';
      var id = pdfZipCleanPart(row && (row.id || row.recordId || row.previewId || row.applicationId) || '', 60);
      var base = name + (id ? '_' + id : '') + '_' + datePart;
      var filename = base + '.pdf';
      if (used) {
        var n = 2;
        while (used[filename.toLowerCase()]) filename = base + '-' + (n++) + '.pdf';
        used[filename.toLowerCase()] = true;
      }
      return filename;
    }
    async function blobToBytes(blob) {
      if (!blob) return new Uint8Array(0);
      if (blob instanceof Uint8Array) return blob;
      if (blob instanceof ArrayBuffer) return new Uint8Array(blob);
      if (typeof blob.arrayBuffer === 'function') return new Uint8Array(await blob.arrayBuffer());
      return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () { resolve(new Uint8Array(reader.result)); };
        reader.onerror = function () { reject(reader.error || new Error('Could not read PDF data.')); };
        reader.readAsArrayBuffer(blob);
      });
    }
    async function pdfFetchErrorMessage(err) {
      var status = err && err.response && err.response.status;
      var data = err && err.response && err.response.data;
      var message = '';
      try {
        if (data && typeof data === 'object' && !(typeof Blob !== 'undefined' && data instanceof Blob)
          && !(data instanceof ArrayBuffer) && data.message) message = String(data.message);
        else if (data) {
          var bytes = await blobToBytes(data);
          var text = '';
          if (typeof TextDecoder !== 'undefined') text = new TextDecoder().decode(bytes.slice(0, 4096));
          else text = String.fromCharCode.apply(null, Array.prototype.slice.call(bytes.slice(0, 4096)));
          text = text.trim();
          try { message = String(JSON.parse(text).message || ''); } catch (e) {}
          if (!message && text && text.indexOf('%PDF-') !== 0) message = text.slice(0, 300);
        }
      } catch (e) {}
      if (!message) message = errorMessage(err, 'PDF download failed.');
      return (status ? 'HTTP ' + status + ': ' : '') + message;
    }
    async function fetchOfficialPdfBytes(row, vm) {
      var endpoint = pdfEndpoint(row);
      if (!endpoint) {
        var unsupported = new Error('Official PDF not available for list type "' + String(row && row.kind || 'unknown') + '".');
        unsupported.unsupportedPdf = true;
        throw unsupported;
      }
      if (!vm || !vm.$axios) throw new Error('Site session not found.');
      var res;
      try {
        res = await vm.$axios.get(apiUrl(vm, endpoint.path), {
          params: endpoint.params, responseType: 'blob', timeout: 120000
        });
      } catch (e) {
        throw new Error(await pdfFetchErrorMessage(e));
      }
      var data = res && res.data;
      if (data && typeof data === 'object' && !(typeof Blob !== 'undefined' && data instanceof Blob)
        && !(data instanceof ArrayBuffer) && !(data instanceof Uint8Array)) {
        throw new Error(String(data.message || 'Server did not return a PDF.'));
      }
      var bytes = await blobToBytes(data);
      if (!bytes.length) throw new Error('Server returned an empty PDF.');
      var header = '%PDF-', found = false;
      for (var i = 0; i + header.length <= Math.min(bytes.length, 1024) && !found; i++) {
        found = true;
        for (var j = 0; j < header.length; j++) {
          if (bytes[i + j] !== header.charCodeAt(j)) { found = false; break; }
        }
      }
      if (!found) throw new Error('Server did not return a PDF.');
      return bytes;
    }
    async function savePdfZip(rowsOverride, opts) {
      opts = opts || {};
      if (helperState.zipRunning || helperState.running) {
        helperState.progress = 'Save ZIP already running — please wait.';
        updateProgressText();
        return { busy: true, successes: [], failures: [] };
      }
      var scope492 = scopedRows492();
      var rows = Array.isArray(rowsOverride) ? rowsOverride.slice()
        : scope492.rows;
      var scope = Array.isArray(rowsOverride) ? 'given rows'
        : (scope492.filtered
          ? 'filtered rows (' + problemFilterLabel492() + ')'
          : (scope492.selectedCount ? 'selected rows' : 'visible rows'));
      if (rows.length > 500) rows = rows.slice(0, 500);
      if (!rows.length) {
        helperState.progress = 'Save ZIP: no selected or visible rows.';
        renderHelper();
        return { successes: [], failures: [], scope: scope };
      }
      var now = opts.date instanceof Date ? opts.date : new Date();
      var datePart = typeof opts.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(opts.date)
        ? opts.date : zipDatePart(now);
      var stampDate = typeof opts.date === 'string'
        ? new Date(datePart + 'T12:00:00') : now;
      var vm = findAxiosVm(true);
      var results = new Array(rows.length), failuresByIndex = new Array(rows.length), done = 0, index = 0;
      var usedNames = {};
      var filenames = rows.map(function (row) { return pdfZipFilename(row, datePart, usedNames); });
      helperState.zipRunning = true;
      helperState.stop = false;
      helperState.progress = 'Save ZIP: downloading official PDFs 0/' + rows.length + ' (' + scope + ')…';
      updateProgressText();
      async function zipWorker() {
        while (index < rows.length) {
          var i = index++, row = rows[i];
          var label = String(row.name || row.id || row.key || ('row ' + (i + 1)));
          if (helperState.stop) {
            failuresByIndex[i] = { row: row, unsupported: false, message: 'Stopped before download.' };
          } else {
            try {
              var bytes = await fetchOfficialPdfBytes(row, vm);
              if (bytes.length > 10 * 1024 * 1024) throw new Error('PDF exceeds 10 MB cap.');
              var totalBytes = results.reduce(function(a,r){return a + (r ? r.data.length : 0);}, 0) + bytes.length;
              if (totalBytes > 100 * 1024 * 1024) throw new Error('ZIP exceeds 100 MB cap.');
              results[i] = { name: filenames[i], data: bytes, row: row };
            } catch (e) {
              failuresByIndex[i] = { row: row, unsupported: !!(e && e.unsupportedPdf),
                message: errorMessage(e, 'PDF download failed.') };
            }
          }
          done++;
          helperState.progress = 'Save ZIP: downloading official PDFs ' + done + '/' + rows.length
            + ' — ' + label;
          updateProgressText();
        }
      }
      try {
        await Promise.all([zipWorker(), zipWorker(), zipWorker()]);
        var failures = failuresByIndex.filter(Boolean);
        var entries = results.filter(Boolean).map(function (r) {
          return { name: r.name, data: r.data };
        });
        if (failures.length) {
          var manifest = 'Family Card Helper — PDF ZIP failures\n'
            + 'Generated: ' + datePart + '\nScope: ' + scope + '\n'
            + 'Downloaded: ' + entries.length + '/' + rows.length + ' PDF(s)\n'
            + 'Failed/skipped: ' + failures.length + '\n\n'
            + failures.map(function (f) {
              var r = f.row || {};
              return '- ' + String(r.name || 'Unknown applicant')
                + ' (ID ' + String(r.id || r.recordId || r.previewId || r.applicationId || 'unknown')
                + ', ' + String(r.kind || 'unknown') + '): ' + f.message;
            }).join('\n') + '\n';
          entries.push({ name: 'failures.txt', data: manifest });
        }
        var filename = 'family-card-helper-pdfs_' + datePart + '.zip';
        var blob = buildStoredZip(entries, stampDate);
        if (opts.download !== false) downloadBlob(blob, filename);
        helperState.progress = 'Save ZIP saved: ' + (entries.length - (failures.length ? 1 : 0))
          + '/' + rows.length + ' official PDF(s) in ' + filename
          + (failures.length ? '; ' + failures.length + ' failed/skipped — exact list in failures.txt inside the ZIP.' : '.');
        return {
          blob: blob, filename: filename, scope: scope,
          successes: results.filter(Boolean).map(function (r) {
            return { row: r.row, name: r.name, size: r.data.length };
          }),
          failures: failures
        };
      } finally {
        helperState.zipRunning = false;
        renderHelper();
      }
    }
    var originalViewport = null;
    function setDesktopLayout(on) {
      var meta = document.querySelector('meta[name="viewport"]');
      if (!meta) { meta = document.createElement('meta'); meta.name = 'viewport'; document.head.appendChild(meta); }
      if (originalViewport === null) originalViewport = meta.getAttribute('content') || '';
      if (on) meta.setAttribute('content', 'width=1280, initial-scale=' + Math.min(1, window.innerWidth / 1280) + ', user-scalable=yes');
      else meta.setAttribute('content', originalViewport || 'width=device-width, initial-scale=1');
      saveSettings({ desktopLayout: !!on });
      return !!on;
    }

    var helperTheme = '';
    var helperEnterPending = false;
    function currentHelperTheme() {
      if (helperTheme === 'dark' || helperTheme === 'light') return helperTheme;
      var root = document.getElementById('fc-helper-root');
      if (root && root.classList.contains('fch-dark')) return 'dark';
      try {
        var saved = localStorage.getItem('fc_pro_theme');
        if (saved === 'dark' || saved === 'light') return saved;
      } catch (e) {}
      return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    function syncHelperNavControls() {
      var theme = currentHelperTheme();
      document.querySelectorAll('[data-act="theme-toggle"]').forEach(function (btn) {
        btn.innerHTML = fchIcon(theme === 'dark' ? 'sun' : 'moon');
        btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
        btn.title = theme === 'dark' ? 'Light mode' : 'Dark mode';
        btn.setAttribute('aria-label', btn.title);
      });
      document.querySelectorAll('[data-act="helper-update"]').forEach(function (btn) {
        btn.disabled = !!helperUpdateState.busy;
        btn.classList.toggle('is-checking', !!helperUpdateState.busy);
      });
      document.querySelectorAll('.fch-update-status').forEach(function (el) {
        el.textContent = helperUpdateState.message || '';
        el.hidden = !helperUpdateState.message;
        el.setAttribute('data-kind', helperUpdateState.kind || '');
      });
    }
    function applyHelperTheme(theme) {
      helperTheme = theme === 'dark' ? 'dark' : theme === 'light' ? 'light' : helperTheme;
      var root = document.getElementById('fc-helper-root');
      if (root) root.classList.toggle('fch-dark', currentHelperTheme() === 'dark');
      syncHelperNavControls();
    }
    function toggleHelperTheme() {
      var next = currentHelperTheme() === 'dark' ? 'light' : 'dark';
      applyHelperTheme(next);
      // Same key the AI panel uses. Helper runs on the bhata origin
      // and the panel in a cross-origin iframe, so also relay the
      // change through the bookmarklet: the panel then writes its
      // own fc_pro_theme and both stay in sync.
      try { localStorage.setItem('fc_pro_theme', next); } catch (e) {}
      try { window.dispatchEvent(new CustomEvent('FC_HELPER_THEME_CHANGED', { detail: { theme: next } })); } catch (e) {}
      return next;
    }
    var helperUpdateState = { busy: false, message: '', kind: '' };
    try {
      var pendingUpdateMsg = sessionStorage.getItem('fc_helper_update_msg');
      if (pendingUpdateMsg) {
        helperUpdateState.message = pendingUpdateMsg;
        helperUpdateState.kind = 'ok';
        sessionStorage.removeItem('fc_helper_update_msg');
      }
    } catch (e) {}
    function setHelperUpdateStatus(message, kind, busy) {
      helperUpdateState.message = message || '';
      helperUpdateState.kind = kind || '';
      helperUpdateState.busy = !!busy;
      syncHelperNavControls();
    }
    function helperBaseUrl() {
      var tag = document.querySelector('script[data-fc-helper]');
      var src = tag && tag.src ? tag.src.split('?')[0] : '';
      if (src) return src.substring(0, src.lastIndexOf('/') + 1);
      return 'https://atikhasan169.github.io/family-card-bookmarklet/';
    }
    function parseUpdateVersions(bookmarkletText, sidepanelText) {
      var helper = String(bookmarkletText || '').match(/FC_HELPER_VERSION\s*=\s*['"]([^'"]+)['"]/);
      var panel = String(bookmarkletText || '').match(/FC_PANEL_VERSION\s*=\s*['"]([^'"]+)['"]/);
      var tag = String(sidepanelText || '').match(/CURRENT_VERSION_TAG\s*=\s*['"]([^'"]+)['"]/);
      return {
        helperVersion: helper ? helper[1] : '',
        panelVersion: panel ? panel[1] : '',
        panelTag: tag ? tag[1] : ''
      };
    }
    function fetchWithTimeout(url, ms) {
      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = setTimeout(function () { if (controller) controller.abort(); }, ms);
      var opts = { cache: 'reload' };
      if (controller) opts.signal = controller.signal;
      return fetch(url, opts).then(function (res) {
        clearTimeout(timer);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      }, function (err) {
        clearTimeout(timer);
        if (err && (err.name === 'AbortError' || /abort/i.test(String(err.message || err)))) {
          throw new Error('timed out after ' + Math.max(1, Math.round(ms / 1000)) + 's');
        }
        throw err;
      });
    }
    function loadHelperScript(url, ms) {
      return new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        var timer = setTimeout(function () { script.remove(); reject(new Error('timed out loading update')); }, ms);
        script.src = url;
        script.onload = function () { clearTimeout(timer); resolve(); };
        script.onerror = function () { clearTimeout(timer); script.remove(); reject(new Error('could not load updated helper')); };
        (document.head || document.documentElement).appendChild(script);
      });
    }
    async function checkForHelperUpdate() {
      if (helperUpdateState.busy) return helperUpdateState;
      var timeoutMs = Number(window.__FC_HELPER_UPDATE_TIMEOUT_MS__) || 10000;
      setHelperUpdateStatus('Checking for updates…', 'loading', true);
      try {
        var base = helperBaseUrl();
        var stamp = Date.now();
        var texts = await Promise.all([
          fetchWithTimeout(base + 'bookmarklet.js?u=' + stamp, timeoutMs),
          fetchWithTimeout(base + 'sidepanel.js?u=' + stamp, timeoutMs)
        ]);
        var remote = parseUpdateVersions(texts[0], texts[1]);
        if (!remote.helperVersion) throw new Error('version not found in bookmarklet.js');
        if (remote.helperVersion === HELPER_VERSION) {
          setHelperUpdateStatus('Up to date (' + HELPER_VERSION + ')', 'ok', false);
          return helperUpdateState;
        }
        setHelperUpdateStatus('Updating to ' + remote.helperVersion + '…', 'loading', true);
        try { sessionStorage.setItem('fc_helper_update_msg', 'Updated to ' + remote.helperVersion); } catch (e) {}
        await loadHelperScript(base + 'helper.js?v=' + encodeURIComponent(remote.helperVersion) + '&u=' + stamp, timeoutMs);
        // The new helper replaces this one in place (v26 behaviour);
        // reopen it so the user stays in Helper.
        setTimeout(function () {
          try {
            window.dispatchEvent(new CustomEvent('FC_HELPER2_OPEN_REQUEST', { detail: { theme: currentHelperTheme() } }));
          } catch (e) {}
        }, 60);
        setHelperUpdateStatus('Updated to ' + remote.helperVersion, 'ok', false);
        return helperUpdateState;
      } catch (err) {
        try { sessionStorage.removeItem('fc_helper_update_msg'); } catch (e) {}
        setHelperUpdateStatus('Update failed: ' + errorMessage(err, 'check connection'), 'err', false);
        return helperUpdateState;
      }
    }
    function setAiPanel(open) {
      try { window.dispatchEvent(new CustomEvent('FC_HELPER_AI_PANEL', { detail: { open: !!open } })); } catch (e) {}
    }
    async function openHelper(theme) {
      sendPageInfo(true); // one forced handshake send on open
      ensureHelperUi();
      applyHelperTheme(theme);
      var panel = document.getElementById('fc-helper2-panel');
      if (!panel) return;
      var wasOpen = helperIsOpen();
      panel.classList.add('open');
      helperOpenFlag = true;
      helperEnterPending = !wasOpen;
      setAiPanel(false);
      var kind = effectiveListKind();
      var needList = !helperState.rows.length || helperState.listKind !== kind
        || (helperState.rows[0] && helperState.rows[0].kind !== kind);
      if (needList) helperState.progress = 'Loading ' + (LIST_KIND_LABELS[kind] || kind) + ' list…';
      // Paint the shell first, then yield so touch/scroll stays live
      // while stored data and the first application page load.
      renderHelper();
      await yieldToBrowser();
      if (!helperIsOpen()) return;
      var storedDone = loadStored().then(function () { scheduleRenderHelper(); augmentSiteTable(); });
      if (needList) await refreshList({ fromOpen: true });
      else scheduleRenderHelper();
      // Do not block opening on a large audit/notes store.
      storedDone.catch(function () {});
    }
    function closeHelper(backToAi) {
      helperOpenFlag = false;
      var panel = document.getElementById('fc-helper2-panel');
      if (panel) panel.classList.remove('open');
      if (backToAi) setAiPanel(true);
      else {
        try { window.dispatchEvent(new CustomEvent('FC_HELPER_CLOSED', { detail: { mode: 'helper' } })); } catch (e) {}
      }
    }
    onWindow('FC_HELPER2_CLOSE_REQUEST', function () {
      helperOpenFlag = false;
      var panel = document.getElementById('fc-helper2-panel');
      if (panel) panel.classList.remove('open');
    });
    onWindow('FC_HELPER2_OPEN_REQUEST', function (event) {
      openHelper(event && event.detail && event.detail.theme);
    });


    var FCH_ICON_PATHS = {
      check: '<path d="M12 3l7 2.8V11c0 4.6-2.9 7.7-7 9.2C7.9 18.7 5 15.6 5 11V5.8z"/><path d="m9 11.8 2 2 4-4.3"/>',
      note: '<path d="M6 3h8.5L19 7.5V21H6z"/><path d="M14.5 3v4.5H19M9 12h6M9 16h6"/>',
      profile: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c1.4-3.8 4.1-5.7 7.5-5.7s6.1 1.9 7.5 5.7"/>',
      pdf: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M12 11v6M9.5 14.5 12 17l2.5-2.5"/>',
      tag: '<path d="M3.5 12.5v-8h8L20.5 13.5 13 21z"/><circle cx="8" cy="8.5" r="1.3"/>',
      pin: '<path d="M6.5 3.5h11V21L12 16.8 6.5 21z"/>',
      lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
      unlock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 7.8-1.2"/>',
      detail: '<path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="3"/>',
      score: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
      verified: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.3 2.3 2.3 4.7-5"/>',
      pending: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
      edited: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>',
      search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
      refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
      print: '<path d="M7 8V3.5h10V8M7 17H4.5V8.5h15V17H17"/><path d="M7 14h10v6.5H7z"/>',
      copy: '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
      desktop: '<rect x="3.5" y="4.5" width="17" height="12" rx="2"/><path d="M9 20.5h6M12 16.5v4"/>',
      trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>',
      list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
      file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5 5l1.6 1.6M17.4 17.4L19 19M19 5l-1.6 1.6M6.6 17.4L5 19"/>',
      moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
    };
    function fchIcon(name) {
      return '<svg class="fch-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
        + (FCH_ICON_PATHS[name] || FCH_ICON_PATHS.file) + '</svg>';
    }
    function fchLabel(name, label) {
      return fchIcon(name) + '<span class="fch-btn-label">' + label + '</span>';
    }

    function ensureHelperUi() {
      if (document.getElementById('fc-helper-root')) return;
      var root = document.createElement('div');
      root.id = 'fc-helper-root';
      // Same design tokens as the Family Card AI panel (sidepanel.html):
      // Inter/Hind Siliguri, slate/blue/emerald, 12px cards, navbar with
      // FC logo + conn pill, compact 13px type. One drawer, same geometry
      // as the AI panel (right drawer / mobile bottom sheet), just wider
      // on desktop for the list table — no separate floating button.
      root.innerHTML =
        '<style>' +
        '@import url("https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap");' +
        '#fc-helper-root{--fch-bg:#f8fafc;--fch-surface:#fff;--fch-muted-bg:#f1f5f9;--fch-border:#e2e8f0;--fch-border-hover:#cbd5e1;--fch-text:#09090b;--fch-sub:#52525b;--fch-muted:#71717a;--fch-primary:#18181b;--fch-accent:#2563eb;--fch-accent-soft:#eff6ff;--fch-emerald:#059669;--fch-emerald-soft:#ecfdf5;--fch-danger:#dc2626;--fch-danger-soft:#fef2f2;--fch-warn:#b45309;--fch-warn-soft:#fffbeb;--fch-ring:rgba(37,99,235,.18);--fch-shadow-xs:0 1px 2px rgba(0,0,0,.04);--fch-shadow-sm:0 1px 3px rgba(0,0,0,.07),0 1px 2px -1px rgba(0,0,0,.06);font-family:Inter,"Hind Siliguri",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}' +
        '#fc-helper-root.fch-dark{--fch-bg:#09090b;--fch-surface:#18181b;--fch-muted-bg:#27272a;--fch-border:#3f3f46;--fch-border-hover:#52525b;--fch-text:#fafafa;--fch-sub:#d4d4d8;--fch-muted:#a1a1aa;--fch-accent:#3b82f6;--fch-accent-soft:rgba(59,130,246,.16);--fch-emerald:#34d399;--fch-emerald-soft:rgba(52,211,153,.14);--fch-danger:#f87171;--fch-danger-soft:rgba(248,113,113,.14);--fch-warn:#fbbf24;--fch-warn-soft:rgba(251,191,36,.14);--fch-ring:rgba(59,130,246,.28)}' +
        '#fc-helper2-panel{position:fixed;top:0;bottom:0;right:0;left:auto;width:min(760px,94vw);height:100%;z-index:2147483001;background:radial-gradient(520px 260px at 8% -80px,rgba(59,130,246,.58),rgba(59,130,246,0) 70%),radial-gradient(460px 240px at 96% 8%,rgba(16,185,129,.48),rgba(16,185,129,0) 72%),radial-gradient(520px 320px at 50% 108%,rgba(99,102,241,.28),rgba(99,102,241,0) 74%),linear-gradient(180deg,#dbeafe 0%,#eef2ff 190px,#f8fafc 460px,#ecfdf5 100%);color:var(--fch-text);border-left:1px solid var(--fch-border);border-top-left-radius:16px;border-bottom-left-radius:16px;box-shadow:-16px 0 48px rgba(15,23,42,.22);display:flex;flex-direction:column;font-size:13px;line-height:1.5;overflow:hidden;transform:translateX(105%);visibility:hidden;transition:transform .3s cubic-bezier(.16,1,.3,1),visibility 0s linear .3s;pointer-events:none}' +
        '#fc-helper-root.fch-dark #fc-helper2-panel{background:radial-gradient(520px 260px at 8% -80px,rgba(59,130,246,.38),rgba(59,130,246,0) 70%),radial-gradient(460px 240px at 96% 8%,rgba(16,185,129,.3),rgba(16,185,129,0) 72%),linear-gradient(180deg,#172033 0%,#09090b 420px,#06251d 100%)}' +
        '#fc-helper2-panel.open{transform:translateX(0);visibility:visible;transition-delay:0s;pointer-events:auto}' +
        '#fc-helper2-panel:not(.open) *,#fc-helper2-panel:not(.open) *::before,#fc-helper2-panel:not(.open) *::after{animation-play-state:paused}' +
        '@media(max-width:768px){#fc-helper2-panel{top:auto;left:0;right:0;width:100%;height:90vh;max-height:850px;border-left:0;border-radius:20px 20px 0 0;box-shadow:0 -12px 40px rgba(15,23,42,.3);transform:translateY(105%)}#fc-helper2-panel.open{transform:translateY(0)}}' +
        '.fch-navbar{flex-shrink:0;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:12px 16px;background:linear-gradient(180deg,#fff 0%,#f7faff 100%) padding-box,linear-gradient(90deg,#3b82f6,#6366f1 50%,#10b981) border-box;border-bottom:2px solid transparent;box-shadow:0 8px 24px -16px rgba(37,99,235,.4)}' +
        '#fc-helper-root.fch-dark .fch-navbar{background:rgba(24,24,27,.98);border-bottom:1px solid var(--fch-border);box-shadow:none}' +
        '.fch-brand{display:flex;align-items:center;gap:10px}.fch-logo{width:28px;height:28px;border-radius:7px;background:linear-gradient(135deg,#27272a,#09090b);color:#fff;display:grid;place-items:center;font-weight:700;font-size:13px;letter-spacing:-.03em;box-shadow:var(--fch-shadow-sm)}' +
        '#fc-helper-root.fch-dark .fch-logo{background:linear-gradient(135deg,#fafafa,#d4d4d8);color:#09090b}' +
        '.fch-brand h1{margin:0;font-size:13.5px;font-weight:650;letter-spacing:-.02em}.fch-brand span{display:block;font-size:11px;color:var(--fch-muted)}' +
        '.fch-nav-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}' +
        '.fch-tabs{display:inline-flex;align-items:center;gap:2px;height:26px;background:#e8eef7;border:1px solid #dbe4f0;border-radius:999px;padding:2px;box-shadow:inset 0 1px 2px rgba(15,23,42,.06)}' +
        '.fch-tab{height:22px;border:0;background:transparent;color:#64748b;font:inherit;font-size:10.5px;font-weight:700;line-height:1;padding:0 9px;border-radius:999px;cursor:pointer;transition:background .16s,color .16s,box-shadow .16s}' +
        '.fch-tab:hover:not(.active){background:rgba(255,255,255,.55);color:var(--fch-sub)}' +
        '#fc-helper-root.fch-dark .fch-tab:hover:not(.active){background:rgba(255,255,255,.04)}' +
        '.fch-tab.active{background:linear-gradient(180deg,#3b82f6 0%,#2563eb 100%);color:#fff;box-shadow:0 4px 10px -4px rgba(37,99,235,.65)}' +
        '#fc-helper-root.fch-dark .fch-tabs{background:#27272a;border-color:#3f3f46}' +
        '#fc-helper-root.fch-dark .fch-tab{color:#a1a1aa}' +
        '#fc-helper-root.fch-dark .fch-tab.active{background:linear-gradient(180deg,#3b82f6 0%,#2563eb 100%);color:#fff}' +
        '.fch-navbar{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(220px 90px at 12% -35px,rgba(59,130,246,.28),rgba(59,130,246,0) 70%),radial-gradient(220px 90px at 92% -40px,rgba(16,185,129,.22),rgba(16,185,129,0) 70%),linear-gradient(180deg,rgba(255,255,255,.72),rgba(247,250,255,.58)) padding-box,linear-gradient(90deg,rgba(59,130,246,.75),rgba(99,102,241,.65) 50%,rgba(16,185,129,.75)) border-box;-webkit-backdrop-filter:blur(16px) saturate(165%);backdrop-filter:blur(16px) saturate(165%);box-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -1px 0 rgba(37,99,235,.14),0 10px 28px -18px rgba(37,99,235,.55)}' +
        '.fch-navbar::after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;opacity:.75;background:radial-gradient(150px 70px at var(--shine-x,18%) var(--shine-y,0%),rgba(255,255,255,.72),rgba(255,255,255,0) 68%)}' +
        '.fch-navbar>*{position:relative;z-index:1}' +
        '#fc-helper-root.fch-dark .fch-navbar{background:radial-gradient(220px 90px at 12% -35px,rgba(59,130,246,.3),rgba(59,130,246,0) 70%),radial-gradient(220px 90px at 92% -40px,rgba(16,185,129,.22),rgba(16,185,129,0) 70%),linear-gradient(180deg,rgba(39,39,42,.72),rgba(24,24,27,.62));border-bottom:1px solid rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}' +
        '.fch-tabs{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(70px 28px at 82% 0%,rgba(59,130,246,.34),rgba(59,130,246,0) 72%),linear-gradient(180deg,rgba(255,255,255,.68),rgba(226,232,240,.46));border-color:rgba(255,255,255,.78);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(100,116,139,.18),0 6px 16px -10px rgba(15,23,42,.45);transition:transform .3s cubic-bezier(.2,1.6,.3,1);--shine-x:50%;--shine-y:0%}' +
        '.fch-tabs::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(54px 24px at var(--shine-x) var(--shine-y),rgba(255,255,255,.78),rgba(255,255,255,0) 70%)}' +
        '.fch-tab-droplet{position:absolute;left:2px;top:2px;z-index:0;width:34px;height:22px;border-radius:999px;pointer-events:none;transform-origin:left center;transform:translate3d(var(--drop-x,0px),0,0) scaleX(var(--drop-scale,1));transition:transform .34s cubic-bezier(.2,1.6,.3,1),background .22s ease;background:radial-gradient(26px 10px at 35% 0%,rgba(255,255,255,.62),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(59,130,246,.94),rgba(37,99,235,.9));box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -1px 0 rgba(30,64,175,.35),0 6px 14px -6px rgba(37,99,235,.8)}' +
        '.fch-tab{position:relative;z-index:1;transition:color .18s ease,transform .28s cubic-bezier(.2,1.6,.3,1)}' +
        '.fch-tab.active{background:transparent;box-shadow:none;color:#fff}' +
        '.fch-tabs:active{transform:scale(.97,.93)}.fch-tab:active{transform:scale(.95)}' +
        '@keyframes fch-liquid-jelly{0%{transform:scale(.975,.94)}45%{transform:scale(1.025,1.045)}72%{transform:scale(.992,.982)}100%{transform:scale(1,1)}}' +
        '.fch-tabs.liquid-jelly{animation:fch-liquid-jelly .34s cubic-bezier(.2,1.6,.3,1)}' +
        '#fc-helper-root.fch-dark .fch-tabs{background:radial-gradient(70px 28px at 82% 0%,rgba(59,130,246,.36),rgba(59,130,246,0) 72%),linear-gradient(180deg,rgba(63,63,70,.66),rgba(39,39,42,.52));border-color:rgba(255,255,255,.2)}' +
        '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.fch-navbar{background-color:rgba(255,255,255,.96)}.fch-tabs{background-color:rgba(232,238,247,.97)}#fc-helper-root.fch-dark .fch-navbar{background-color:rgba(24,24,27,.97)}}' +
        '@media(prefers-reduced-motion:reduce){.fch-tabs,.fch-tab-droplet,.fch-tab{transition:none!important;animation:none!important}.fch-tabs:active,.fch-tab:active{transform:none}}' +
        '.fch-conn{display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;font-size:11px;font-weight:600;border:1px solid #a7f3d0;background:var(--fch-emerald-soft);color:var(--fch-emerald)}' +
        '.fch-dot{width:6px;height:6px;border-radius:999px;background:var(--fch-emerald);box-shadow:0 0 6px var(--fch-emerald)}' +
        '.fch-icon-btn{width:30px;height:30px;border-radius:6px;border:1px solid var(--fch-border);background:var(--fch-surface);color:var(--fch-danger);display:grid;place-items:center;cursor:pointer;font-size:15px;line-height:1}' +
        '.fch-icon-btn:hover{background:var(--fch-danger-soft)}' +
        '.fch-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px;display:flex;flex-direction:column;gap:12px;scrollbar-width:thin;scrollbar-color:var(--fch-border-hover) transparent}' +
        '.fch-card{background:radial-gradient(320px 130px at 4% -55px,rgba(59,130,246,.48),rgba(59,130,246,0) 72%),radial-gradient(300px 130px at 98% -60px,rgba(16,185,129,.4),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(255,255,255,.44),rgba(248,250,252,.36));border:1px solid rgba(255,255,255,.82);border-radius:12px;padding:14px;box-shadow:inset 0 1px 0 rgba(255,255,255,.98),inset 0 -1px 0 rgba(100,116,139,.14),0 16px 36px -22px rgba(37,99,235,.55)}' +
        '#fc-helper-root.fch-dark .fch-card{background:radial-gradient(320px 130px at 4% -55px,rgba(59,130,246,.26),rgba(59,130,246,0) 72%),radial-gradient(300px 130px at 98% -60px,rgba(16,185,129,.22),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(39,39,42,.72),rgba(24,24,27,.62));border-color:rgba(255,255,255,.18);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 18px 38px -22px rgba(0,0,0,.85)}' +
        '.fch-card-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:6px;flex-wrap:wrap}' +
        '.fch-title-group{display:flex;align-items:center;gap:8px}.fch-step{width:20px;height:20px;border-radius:5px;background:var(--fch-muted-bg);border:1px solid var(--fch-border);font-size:11px;font-weight:700;display:grid;place-items:center}' +
        '.fch-title{margin:0;font-size:13px;font-weight:650;letter-spacing:-.01em}' +
        '.fch-badge{font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--fch-muted-bg);color:var(--fch-sub);border:1px solid var(--fch-border);font-variant-numeric:tabular-nums;white-space:nowrap}' +
        '.fch-ok{background:var(--fch-emerald-soft);border-color:#a7f3d0;color:var(--fch-emerald)}.fch-bad{background:var(--fch-danger-soft);border-color:#fecaca;color:var(--fch-danger)}.fch-warn{background:var(--fch-warn-soft);border-color:#fde68a;color:var(--fch-warn)}' +
        '.fch-tools{display:flex;flex-wrap:wrap;gap:6px}.fch-tools input,.fch-tools select{padding:7px 10px;font:inherit;font-size:12.5px;color:var(--fch-text);background:var(--fch-surface);border:1px solid var(--fch-border);border-radius:6px;max-width:100%}' +
        '.fch-tools input:focus,.fch-tools select:focus{outline:none;border-color:var(--fch-accent);box-shadow:0 0 0 3px var(--fch-ring)}' +
        '.fch-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 12px;border-radius:6px;font:inherit;font-size:12.5px;font-weight:600;border:1px solid var(--fch-border);background:var(--fch-surface);color:var(--fch-text);cursor:pointer;box-shadow:var(--fch-shadow-xs);transition:all .16s cubic-bezier(.16,1,.3,1)}' +
        '.fch-btn:hover{background:var(--fch-muted-bg);border-color:var(--fch-border-hover);transform:translateY(-1px)}.fch-btn:active{transform:scale(.99)}' +
        '.fch-btn-xs{padding:4px 8px;font-size:11px}.fch-btn-dark{background:var(--fch-primary);color:#fff;border-color:var(--fch-primary)}' +
        '#fc-helper-root.fch-dark .fch-btn-dark{background:#fafafa;color:#09090b;border-color:#fafafa}' +
        '.fch-btn-accent{background:linear-gradient(180deg,#3b82f6,#2563eb);color:#fff;border-color:#2563eb;box-shadow:0 6px 16px -6px rgba(37,99,235,.55)}' +
        '.fch-btn-emerald{background:linear-gradient(180deg,#10b981,#059669);color:#fff;border-color:#059669;box-shadow:0 6px 16px -6px rgba(5,150,105,.55)}' +
        '.fch-btn-danger{background:var(--fch-danger);color:#fff;border-color:var(--fch-danger)}' +
        '.fch-status{display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:8px;font-size:12px;font-weight:500;background:var(--fch-surface);border:1px solid var(--fch-border);color:var(--fch-sub)}' +
        '.fch-table-wrap{overflow-x:auto}.fch-table{width:100%;border-collapse:collapse;font-size:12.5px}' +
        '.fch-table th{font-size:11px;font-weight:600;color:var(--fch-muted);text-align:left;padding:6px 8px;border-bottom:1px solid var(--fch-border);white-space:nowrap}' +
        '.fch-table td{border-bottom:1px solid var(--fch-muted-bg);padding:6px 8px;text-align:left;vertical-align:top}' +
        '.fch-table tr:hover td{background:var(--fch-accent-soft)}.fch-table small{color:var(--fch-muted)}' +
        '.fch-findings{margin:8px 0 0;padding-left:18px}.fch-findings li{margin:3px 0}' +
        '.fch-json-result{border:1px solid var(--fch-border);border-radius:10px;padding:10px;margin-top:8px;background:var(--fch-surface)}.fch-json-result summary{cursor:pointer;font-weight:650}.fch-json-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}.fch-json-meta .fch-badge{white-space:normal;overflow-wrap:anywhere;text-align:left}' +
        '.fch-btn,.fch-icon-btn,.fch-conn{border-color:rgba(255,255,255,.72);box-shadow:inset 0 1px 0 rgba(255,255,255,.72),inset 0 -1px 0 rgba(15,23,42,.16),0 8px 18px -12px rgba(15,23,42,.55)}.fch-btn:not(.fch-btn-dark):not(.fch-btn-accent):not(.fch-btn-emerald):not(.fch-btn-danger),.fch-icon-btn{background:radial-gradient(90px 34px at 50% 0%,rgba(255,255,255,.82),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.72),rgba(226,232,240,.56))}.fch-btn-accent{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(96,165,250,.95),rgba(37,99,235,.92))}.fch-btn-emerald{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(52,211,153,.95),rgba(5,150,105,.92))}.fch-status,.fch-json-result,.fch-badge{background:linear-gradient(180deg,rgba(255,255,255,.72),rgba(241,245,249,.58));border-color:rgba(255,255,255,.85);box-shadow:inset 0 1px 0 rgba(255,255,255,.95)}.fch-tools input,.fch-tools select{background:linear-gradient(180deg,rgba(255,255,255,.9),rgba(248,250,252,.82));box-shadow:inset 0 1px 0 rgba(255,255,255,.95)}#fc-helper-root.fch-dark .fch-btn:not(.fch-btn-dark):not(.fch-btn-accent):not(.fch-btn-emerald):not(.fch-btn-danger),#fc-helper-root.fch-dark .fch-icon-btn{background:radial-gradient(90px 34px at 50% 0%,rgba(255,255,255,.24),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(63,63,70,.7),rgba(39,39,42,.58));border-color:rgba(255,255,255,.2)}#fc-helper-root.fch-dark .fch-status,#fc-helper-root.fch-dark .fch-json-result,#fc-helper-root.fch-dark .fch-badge{background:linear-gradient(180deg,rgba(63,63,70,.62),rgba(39,39,42,.52));border-color:rgba(255,255,255,.18)}' +
        '.fch-filter-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.fch-field{display:flex;flex-direction:column;gap:4px;min-width:0;margin:0}.fch-field-wide{grid-column:1/-1}.fch-field>span{font-size:10px;line-height:1;font-weight:750;letter-spacing:.06em;text-transform:uppercase;color:var(--fch-sub);padding-left:2px}' +
        '.fch-tools select{-webkit-appearance:none;appearance:none;padding-right:32px;cursor:pointer;background-image:linear-gradient(45deg,transparent 50%,#64748b 50%),linear-gradient(135deg,#64748b 50%,transparent 50%),radial-gradient(120px 38px at 18% 0%,rgba(255,255,255,.92),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.8),rgba(239,246,255,.62));background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%,0 0,0 0;background-size:5px 5px,5px 5px,100% 100%,100% 100%;background-repeat:no-repeat;border:1px solid rgba(148,163,184,.42);border-radius:11px;box-shadow:inset 0 1px 0 rgba(255,255,255,.98),0 7px 16px -13px rgba(37,99,235,.65)}#fc-helper-root.fch-dark .fch-tools select{background-image:linear-gradient(45deg,transparent 50%,#cbd5e1 50%),linear-gradient(135deg,#cbd5e1 50%,transparent 50%),radial-gradient(120px 38px at 18% 0%,rgba(255,255,255,.22),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(63,63,70,.72),rgba(39,39,42,.6));background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%,0 0,0 0;background-size:5px 5px,5px 5px,100% 100%,100% 100%;background-repeat:no-repeat;border-color:rgba(255,255,255,.2)}' +
        '.fch-field input,.fch-field select{box-sizing:border-box;width:100%;min-width:0;height:36px;margin:0;padding:8px 11px;font:inherit;font-size:12.5px;font-weight:550;line-height:1.2;color:var(--fch-text);background:radial-gradient(120px 38px at 18% 0%,rgba(255,255,255,.9),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.78),rgba(239,246,255,.62));border:1px solid rgba(148,163,184,.42);border-radius:11px;box-shadow:inset 0 1px 0 rgba(255,255,255,.98),inset 0 -1px 0 rgba(100,116,139,.12),0 7px 16px -13px rgba(37,99,235,.65);outline:none;transition:border-color .16s ease,box-shadow .16s ease,background .16s ease}' +
        '.fch-field input:hover,.fch-field select:hover{border-color:rgba(59,130,246,.5)}.fch-field input:focus,.fch-field select:focus{border-color:var(--fch-accent);background:radial-gradient(120px 38px at 18% 0%,rgba(255,255,255,.96),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.92),rgba(239,246,255,.78));box-shadow:0 0 0 3px var(--fch-ring),inset 0 1px 0 rgba(255,255,255,1),0 9px 20px -14px rgba(37,99,235,.7)}.fch-field input::placeholder{color:#94a3b8;font-weight:500;opacity:1}' +
        '.fch-field select{-webkit-appearance:none;appearance:none;padding-right:32px;cursor:pointer;background-image:linear-gradient(45deg,transparent 50%,#64748b 50%),linear-gradient(135deg,#64748b 50%,transparent 50%),radial-gradient(120px 38px at 18% 0%,rgba(255,255,255,.9),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.78),rgba(239,246,255,.62));background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%,0 0,0 0;background-size:5px 5px,5px 5px,100% 100%,100% 100%;background-repeat:no-repeat}.fch-field select:focus{background-image:linear-gradient(45deg,transparent 50%,#2563eb 50%),linear-gradient(135deg,#2563eb 50%,transparent 50%),radial-gradient(120px 38px at 18% 0%,rgba(255,255,255,.96),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.92),rgba(239,246,255,.78));background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%,0 0,0 0;background-size:5px 5px,5px 5px,100% 100%,100% 100%;background-repeat:no-repeat}' +
        '.fch-field input[type="date"]{padding-right:8px}.fch-field input[type="date"]::-webkit-calendar-picker-indicator{opacity:.62;cursor:pointer;border-radius:6px;padding:2px}.fch-rows-field select{font-weight:700}.fch-action-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:7px;margin-top:9px}.fch-action-grid .fch-btn{width:100%;white-space:nowrap}' +
        '.fch-btn{min-height:34px;border-radius:11px}.fch-btn-xs{min-height:31px;padding:6px 10px;font-size:11.5px}.fch-btn:focus-visible,.fch-icon-btn:focus-visible,.fch-tab:focus-visible{outline:none;box-shadow:0 0 0 3px var(--fch-ring),inset 0 1px 0 rgba(255,255,255,.8)}.fch-btn:disabled{opacity:.55;cursor:not-allowed;transform:none}.fch-icon-btn{border-radius:10px}.fch-table input[type="checkbox"]{width:16px;height:16px;accent-color:var(--fch-accent);cursor:pointer;vertical-align:middle}' +
        '#fc-helper-root.fch-dark .fch-field input,#fc-helper-root.fch-dark .fch-field select{background:radial-gradient(120px 38px at 18% 0%,rgba(255,255,255,.22),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(63,63,70,.72),rgba(39,39,42,.6));border-color:rgba(255,255,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 8px 18px -14px rgba(0,0,0,.9)}#fc-helper-root.fch-dark .fch-field select{background-image:linear-gradient(45deg,transparent 50%,#cbd5e1 50%),linear-gradient(135deg,#cbd5e1 50%,transparent 50%),radial-gradient(120px 38px at 18% 0%,rgba(255,255,255,.22),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(63,63,70,.72),rgba(39,39,42,.6));background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%,0 0,0 0;background-size:5px 5px,5px 5px,100% 100%,100% 100%;background-repeat:no-repeat}#fc-helper-root.fch-dark .fch-field input::placeholder{color:#a1a1aa}#fc-helper-root.fch-dark .fch-field input[type="date"]::-webkit-calendar-picker-indicator{filter:invert(1);opacity:.72}' +
        '.fch-tools select,.fch-field select{color:#0f172a;background-color:#fff;background-image:linear-gradient(45deg,transparent 50%,#64748b 50%),linear-gradient(135deg,#64748b 50%,transparent 50%);background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%;background-size:5px 5px,5px 5px;background-repeat:no-repeat;border:1px solid #d7dee9;border-radius:9px;box-shadow:0 1px 2px rgba(15,23,42,.04)}.fch-tools select:hover,.fch-field select:hover{border-color:#b9c6d8}.fch-tools select:focus,.fch-field select:focus{border-color:#2563eb;background-color:#fff;background-image:linear-gradient(45deg,transparent 50%,#2563eb 50%),linear-gradient(135deg,#2563eb 50%,transparent 50%);background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%;background-size:5px 5px,5px 5px;background-repeat:no-repeat;box-shadow:0 0 0 3px rgba(37,99,235,.16)}.fch-tools select:disabled,.fch-field select:disabled{color:#94a3b8;background-color:#f8fafc;cursor:not-allowed}#fc-helper-root.fch-dark .fch-tools select,#fc-helper-root.fch-dark .fch-field select{color:#fafafa;background-color:#27272a;background-image:linear-gradient(45deg,transparent 50%,#d4d4d8 50%),linear-gradient(135deg,#d4d4d8 50%,transparent 50%);background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%;background-size:5px 5px,5px 5px;background-repeat:no-repeat;border-color:#3f3f46;box-shadow:none}#fc-helper-root.fch-dark .fch-tools select:hover,#fc-helper-root.fch-dark .fch-field select:hover{border-color:#52525b}#fc-helper-root.fch-dark .fch-tools select:focus,#fc-helper-root.fch-dark .fch-field select:focus{border-color:#3b82f6;background-color:#27272a;background-image:linear-gradient(45deg,transparent 50%,#93c5fd 50%),linear-gradient(135deg,#93c5fd 50%,transparent 50%);background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%;background-size:5px 5px,5px 5px;background-repeat:no-repeat;box-shadow:0 0 0 3px rgba(59,130,246,.24)}' +
        '.fch-footer{flex-shrink:0;position:sticky;bottom:0;z-index:3;padding:8px 14px calc(8px + env(safe-area-inset-bottom,0px));background:linear-gradient(180deg,rgba(255,255,255,.72),rgba(239,246,255,.88));border-top:1px solid var(--fch-border);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 -10px 28px -18px rgba(37,99,235,.5)}' +
        '#fc-helper-root.fch-dark .fch-footer{background:linear-gradient(180deg,rgba(39,39,42,.76),rgba(24,24,27,.9));box-shadow:inset 0 1px 0 rgba(255,255,255,.16)}' +
        '.fch-credit{text-align:center;font-size:11px;color:var(--fch-muted);padding-top:2px}.fch-credit a{color:var(--fch-accent);font-weight:650;text-decoration:none}.fch-credit a:hover{text-decoration:underline}.fch-credit .heart-beat{display:inline-block;transform-origin:center;animation:fch-heartbeat 1.5s ease-in-out infinite}@keyframes fch-heartbeat{0%{transform:scale(1)}14%{transform:scale(1.35)}28%{transform:scale(1)}42%{transform:scale(1.25)}70%,100%{transform:scale(1)}}@media(prefers-reduced-motion:reduce){.fch-credit .heart-beat{animation:none}}' +
        '@media(max-width:480px){.fch-navbar{padding:12px 14px}.fch-body{padding:12px}.fch-card{padding:12px}.fch-filter-grid{gap:7px}.fch-field input,.fch-field select{height:38px;font-size:13.5px}.fch-field select{padding-right:31px}.fch-action-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.fch-tools input,.fch-tools select{padding:9px 12px;font-size:14px}}' +
        '@media(prefers-reduced-motion:reduce){#fc-helper2-panel{transition:none}}' +
        '.fch-conn-pill,.fch-badge,.fch-step-badge,.fch-status,.fch-json-result,.fch-logo,.fch-icon-btn{background:radial-gradient(90px 30px at 50% 0%,rgba(255,255,255,.9),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.72),rgba(239,246,255,.54));border:1px solid rgba(255,255,255,.86);box-shadow:inset 0 1px 0 rgba(255,255,255,.98),0 10px 22px -16px rgba(37,99,235,.55);-webkit-backdrop-filter:blur(10px) saturate(160%);backdrop-filter:blur(10px) saturate(160%)}' +
        '.fch-badge.fch-ok{background:radial-gradient(90px 30px at 50% 0%,rgba(255,255,255,.85),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(209,250,229,.82),rgba(167,243,208,.58));border-color:rgba(110,231,183,.9)}.fch-badge.fch-warn{background:radial-gradient(90px 30px at 50% 0%,rgba(255,255,255,.85),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(254,243,199,.86),rgba(253,230,138,.6));border-color:rgba(252,211,77,.9)}.fch-badge.fch-bad{background:radial-gradient(90px 30px at 50% 0%,rgba(255,255,255,.85),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(254,226,226,.86),rgba(254,202,202,.6));border-color:rgba(252,165,165,.9)}' +
        '.fch-badge.fch-bad{color:#b91c1c}.fch-badge.fch-warn{color:#b45309}.fch-badge.fch-ok{color:#047857}#fc-helper-root.fch-dark .fch-badge.fch-bad{color:#fca5a5}#fc-helper-root.fch-dark .fch-badge.fch-warn{color:#fcd34d}#fc-helper-root.fch-dark .fch-badge.fch-ok{color:#6ee7b7}.fch-findings{list-style:none;padding-left:0;display:flex;flex-direction:column;gap:6px}.fch-findings li{margin:0;padding:7px 9px;border-radius:11px;border:1px solid rgba(255,255,255,.78);border-left-width:5px;box-shadow:inset 0 1px 0 rgba(255,255,255,.78),0 9px 20px -16px rgba(15,23,42,.72)}.fch-findings li.fch-finding-high{background:linear-gradient(135deg,rgba(255,228,230,.92),rgba(254,205,211,.72));border-left-color:#dc2626}.fch-findings li.fch-finding-medium{background:linear-gradient(135deg,rgba(254,243,199,.94),rgba(253,230,138,.72));border-left-color:#d97706}.fch-findings li.fch-finding-low{background:linear-gradient(135deg,rgba(209,250,229,.92),rgba(167,243,208,.72));border-left-color:#059669}#fc-helper-root.fch-dark .fch-findings li.fch-finding-high{background:linear-gradient(135deg,rgba(127,29,29,.72),rgba(69,10,10,.62))}#fc-helper-root.fch-dark .fch-findings li.fch-finding-medium{background:linear-gradient(135deg,rgba(120,53,15,.72),rgba(69,26,3,.62))}#fc-helper-root.fch-dark .fch-findings li.fch-finding-low{background:linear-gradient(135deg,rgba(6,78,59,.72),rgba(2,44,34,.62))}.fch-severity{display:inline-block;color:#fff;font-weight:850;padding:2px 8px;border-radius:999px;border:1px solid rgba(255,255,255,.84);text-shadow:0 1px 2px rgba(15,23,42,.5);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 8px 18px -12px rgba(15,23,42,.8)}.fch-severity-high{background:linear-gradient(135deg,rgba(251,113,133,.98),rgba(220,38,38,.96))}.fch-severity-medium{background:linear-gradient(135deg,rgba(251,191,36,.98),rgba(217,119,6,.96))}.fch-severity-low{background:linear-gradient(135deg,rgba(52,211,153,.97),rgba(5,150,105,.95))}.fch-severity-chip{color:#fff!important;font-weight:850;border:1px solid rgba(255,255,255,.84);text-shadow:0 1px 2px rgba(15,23,42,.5);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 9px 20px -13px rgba(15,23,42,.8)}.fch-severity-chip-high{background:linear-gradient(135deg,rgba(251,113,133,.98),rgba(220,38,38,.96))!important}.fch-severity-chip-medium{background:linear-gradient(135deg,rgba(251,191,36,.98),rgba(217,119,6,.96))!important}.fch-severity-chip-low{background:linear-gradient(135deg,rgba(52,211,153,.97),rgba(5,150,105,.95))!important}' +
        '.fch-table tbody tr:hover{background:linear-gradient(180deg,rgba(239,246,255,.72),rgba(219,234,254,.48))}.fch-tools input{background:radial-gradient(120px 38px at 18% 0%,rgba(255,255,255,.92),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.8),rgba(239,246,255,.64));border:1px solid rgba(148,163,184,.42);box-shadow:inset 0 1px 0 rgba(255,255,255,.98),0 7px 16px -13px rgba(37,99,235,.65)}' +
        '.fch-btn:hover:not(:disabled),.fch-icon-btn:hover{background:radial-gradient(90px 30px at 50% 0%,rgba(255,255,255,.94),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.86),rgba(226,232,240,.66))}.fch-btn-dark,.fch-logo{background:radial-gradient(90px 30px at 35% 0%,rgba(255,255,255,.42),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(63,63,70,.96),rgba(9,9,11,.94));color:#fff;border-color:rgba(255,255,255,.66)}.fch-btn-danger{background:radial-gradient(90px 30px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(248,113,113,.95),rgba(220,38,38,.92));color:#fff;border-color:rgba(254,202,202,.9)}' +
        '#fc-helper-root.fch-dark .fch-conn-pill,#fc-helper-root.fch-dark .fch-badge,#fc-helper-root.fch-dark .fch-step-badge,#fc-helper-root.fch-dark .fch-status,#fc-helper-root.fch-dark .fch-json-result,#fc-helper-root.fch-dark .fch-icon-btn{background:radial-gradient(90px 30px at 50% 0%,rgba(255,255,255,.22),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(63,63,70,.66),rgba(39,39,42,.54));border-color:rgba(255,255,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 10px 22px -16px rgba(0,0,0,.9)}#fc-helper-root.fch-dark .fch-table tbody tr:hover{background:linear-gradient(180deg,rgba(63,63,70,.58),rgba(39,39,42,.44))}#fc-helper-root.fch-dark .fch-tools input{background:linear-gradient(180deg,rgba(39,39,42,.92),rgba(24,24,27,.88));color:#fafafa;border-color:rgba(255,255,255,.18)}' +
        '/* Professional muted palette (v4.9.203): navy/slate, one blue accent; red/amber only for severity/warning. */.fch-json-result{background:linear-gradient(180deg,rgba(255,255,255,.95),rgba(241,245,249,.9))!important;border:1px solid #cbd5e1!important;box-shadow:inset 0 1px 0 #fff,0 14px 30px -24px rgba(15,23,42,.65)!important;backdrop-filter:blur(12px) saturate(115%);-webkit-backdrop-filter:blur(12px) saturate(115%)}#fc-helper-root.fch-dark .fch-json-result{background:linear-gradient(180deg,rgba(30,41,59,.95),rgba(15,23,42,.92))!important;border-color:rgba(148,163,184,.38)!important}.fch-badge.fch-ok{background:linear-gradient(180deg,#2563eb,#1d4ed8)!important;color:#fff!important;border-color:#1e40af!important}.fch-badge.fch-warn{background:linear-gradient(180deg,#b45309,#92400e)!important;color:#fff!important;border-color:#78350f!important}.fch-badge.fch-bad{background:linear-gradient(180deg,#b91c1c,#7f1d1d)!important;color:#fff!important;border-color:#450a0a!important}.fch-findings li{border:1px solid #cbd5e1!important;border-left-width:5px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.85)!important}.fch-findings li.fch-finding-high{background:#fef2f2!important;border-left-color:#b91c1c!important}.fch-findings li.fch-finding-medium{background:#fffbeb!important;border-left-color:#b45309!important}.fch-findings li.fch-finding-low{background:#eff6ff!important;border-left-color:#2563eb!important}.fch-findings li.fch-finding-advisory{background:#f8fafc!important;border-left-color:#64748b!important}.fch-severity-advisory{background:linear-gradient(180deg,#64748b,#475569)!important;border-color:#334155!important}#fc-helper-root.fch-dark .fch-findings li.fch-finding-high{background:rgba(69,10,10,.72)!important}#fc-helper-root.fch-dark .fch-findings li.fch-finding-medium{background:rgba(69,26,3,.72)!important}#fc-helper-root.fch-dark .fch-findings li.fch-finding-low{background:rgba(23,37,84,.72)!important}.fch-severity,.fch-severity-chip{color:#fff!important;text-shadow:none!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2)!important}.fch-severity-high,.fch-severity-chip-high{background:linear-gradient(180deg,#b91c1c,#7f1d1d)!important;border-color:#450a0a!important}.fch-severity-medium,.fch-severity-chip-medium{background:linear-gradient(180deg,#b45309,#92400e)!important;border-color:#78350f!important}.fch-severity-low,.fch-severity-chip-low{background:linear-gradient(180deg,#2563eb,#1d4ed8)!important;border-color:#1e40af!important}.fch-badge.fch-info{background:linear-gradient(180deg,#0284c7,#0369a1)!important;color:#fff!important;border-color:#075985!important}.fch-badge.fch-status-verified{background:linear-gradient(180deg,#16a34a,#15803d)!important;color:#fff!important;border-color:#14532d!important}#fc-helper-root.fch-dark .fch-badge.fch-status-verified{background:linear-gradient(180deg,#16a34a,#166534)!important;color:#fff!important;border-color:#14532d!important}button[data-act="check-json"],button[data-act="check-pdf"]{background:linear-gradient(180deg,#2563eb,#1d4ed8)!important;color:#fff!important;border-color:#1e40af!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 10px 22px -16px rgba(30,64,175,.8)!important}button[data-act="clear-json"]{background:linear-gradient(180deg,#f1f5f9,#dbe3ec)!important;color:#1e293b!important;border-color:#b6c2d2!important}#fc-helper-root .fch-copy-btn{background:radial-gradient(90px 30px at 35% 0%,rgba(255,255,255,.32),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(71,85,105,.96),rgba(30,41,59,.94))!important;color:#f8fafc!important;border:1px solid rgba(148,163,184,.55)!important;border-radius:999px!important;font-weight:800!important;text-shadow:0 1px 2px rgba(15,23,42,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.34),0 10px 20px -14px rgba(15,23,42,.8)!important}#fc-helper-root .fch-copy-btn.is-copied{background:radial-gradient(90px 30px at 35% 0%,rgba(255,255,255,.36),rgba(255,255,255,0) 72%),linear-gradient(180deg,#16a34a,#166534)!important;color:#fff!important;border-color:#14532d!important}' +
        '/* Smooth scroll + card entrance (v4.9.204): no backdrop blur inside the scrolling body; entrance is transform/opacity only and JS marks cards only on panel open. */.fch-body{overscroll-behavior:contain}.fch-body *,.fch-body *::before,.fch-body *::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}.fch-card{transition:border-color .18s ease}.fch-btn{transition:transform .14s ease,background-color .14s ease,border-color .14s ease,color .14s ease}@keyframes fch-card-enter{from{opacity:0;transform:translate3d(0,10px,0)}to{opacity:1;transform:translate3d(0,0,0)}}.fch-card-enter{animation:fch-card-enter .34s cubic-bezier(.16,1,.3,1) both}@media(prefers-reduced-motion:reduce){.fch-card-enter{animation:none!important}.fch-card,.fch-btn{transition:none!important}}' +
        '/* Dropdown + Copy final (v4.9.211): no blue select fill/highlight; Copy white/light, Copied green. */#fc-helper-root select,#fc-helper-root select:hover,#fc-helper-root select:focus,#fc-helper-root select:active,#fc-helper-root select:focus-visible{-webkit-appearance:none!important;appearance:none!important;color:#0f172a!important;background-color:#ffffff!important;background-image:linear-gradient(45deg,transparent 50%,#64748b 50%),linear-gradient(135deg,#64748b 50%,transparent 50%)!important;background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%!important;background-size:5px 5px,5px 5px!important;background-repeat:no-repeat!important;border:1px solid #d7dee9!important;outline:none!important;box-shadow:0 1px 2px rgba(15,23,42,.04)!important;-webkit-tap-highlight-color:transparent;color-scheme:light}#fc-helper-root select::selection{background:transparent!important;color:inherit!important}#fc-helper-root select option,#fc-helper-root select option:checked{background-color:#ffffff;color:#0f172a}#fc-helper-root.fch-dark select,#fc-helper-root.fch-dark select:hover,#fc-helper-root.fch-dark select:focus,#fc-helper-root.fch-dark select:active,#fc-helper-root.fch-dark select:focus-visible{color:#fafafa!important;background-color:#27272a!important;background-image:linear-gradient(45deg,transparent 50%,#d4d4d8 50%),linear-gradient(135deg,#d4d4d8 50%,transparent 50%)!important;border-color:#3f3f46!important;box-shadow:none!important;color-scheme:dark}#fc-helper-root.fch-dark select option,#fc-helper-root.fch-dark select option:checked{background-color:#27272a;color:#fafafa}#fc-helper-root .fch-copy-btn:not(.is-copied),#fc-helper-root.fch-dark .fch-copy-btn:not(.is-copied){background:linear-gradient(180deg,#ffffff,#f1f5f9)!important;color:#334155!important;border:1px solid #cbd5e1!important;text-shadow:none!important;box-shadow:inset 0 1px 0 #ffffff,0 1px 2px rgba(15,23,42,.06)!important}' +

        '/* Professional Helper density/icon system (helper-v27): compact navy/slate, no stacked plain row buttons, panel geometry unchanged. */' +
        '#fc-helper-root{font-family:Inter,"Hind Siliguri",-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}' +
        '#fc-helper2-panel{color:#172033}#fc-helper-root .fch-body{display:flex;flex-direction:column;gap:10px;padding:12px}' +
        '#fc-helper-root .fch-card{padding:12px;border-radius:14px;border:1px solid rgba(148,163,184,.34);background:linear-gradient(180deg,rgba(255,255,255,.96),rgba(248,250,252,.92));box-shadow:inset 0 1px 0 #fff,0 12px 28px -24px rgba(15,23,42,.55)}' +
        '#fc-helper-root.fch-dark .fch-card{background:linear-gradient(180deg,rgba(30,41,59,.96),rgba(15,23,42,.94));border-color:rgba(148,163,184,.3)}' +
        '#fc-helper-root .fch-card-head{margin:0 0 9px;gap:8px}#fc-helper-root .fch-title{font-size:14px;line-height:1.2;font-weight:750;letter-spacing:-.01em}' +
        '#fc-helper-root .fch-step{width:22px;height:22px;min-width:22px;border-radius:7px;font-size:11px}' +
        '#fc-helper-root .fch-icon{width:15px;height:15px;flex:0 0 15px;display:block}' +
        '#fc-helper-root .fch-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:32px;padding:6px 10px;border-radius:9px;font-size:12px;font-weight:680;line-height:1;letter-spacing:0;box-shadow:inset 0 1px 0 rgba(255,255,255,.75),0 1px 2px rgba(15,23,42,.06)}' +
        '#fc-helper-root .fch-btn-xs{min-height:30px;padding:5px 8px;font-size:11.5px}' +
        '#fc-helper-root .fch-btn:hover:not(:disabled){transform:none;border-color:#94a3b8}' +
        '#fc-helper-root .fch-btn:active:not(:disabled){transform:translateY(1px)}' +
        '#fc-helper-root .fch-btn-accent{background:linear-gradient(180deg,#2f6fed,#1d4ed8)!important;border-color:#1e40af!important;color:#fff!important}' +
        '#fc-helper-root .fch-btn-emerald{background:linear-gradient(180deg,#1e293b,#0f172a)!important;border-color:#020617!important;color:#fff!important}' +
        '#fc-helper-root .fch-badge{display:inline-flex;align-items:center;gap:4px;min-height:20px;padding:2px 7px;border-radius:999px;font-size:10.5px;line-height:1.15;font-weight:720;letter-spacing:.01em}' +
        '#fc-helper-root .fch-status{padding:7px 9px;border-radius:9px;font-size:11.5px;line-height:1.35}' +
        '#fc-helper-root .fch-filter-grid{gap:7px}#fc-helper-root .fch-field>span{font-size:9.5px;letter-spacing:.07em;color:#64748b}' +
        '#fc-helper-root .fch-field input,#fc-helper-root .fch-field select{height:34px;min-height:34px;border-radius:9px;font-size:12.5px}' +
        '#fc-helper-root .fch-action-grid{grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:6px;margin-top:8px}' +
        '#fc-helper-root .fch-action-grid .fch-btn{justify-content:flex-start;padding-inline:9px;white-space:nowrap;overflow:hidden}' +
        '#fc-helper-root .fch-tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center}' +
        '#fc-helper-root .fch-applications-card{padding:0;overflow:hidden}#fc-helper-root .fch-applications-card>summary{padding:11px 12px;margin:0;list-style:none}#fc-helper-root .fch-applications-card>summary::-webkit-details-marker{display:none}' +
        '#fc-helper-root .fch-table-wrap{overflow:auto;border-top:1px solid rgba(148,163,184,.28);scrollbar-width:thin}' +
        '#fc-helper-root .fch-table{width:100%;min-width:620px;border-collapse:separate;border-spacing:0;font-size:12px;line-height:1.3}' +
        '#fc-helper-root .fch-table th{position:sticky;top:0;z-index:1;padding:7px 8px;background:#eef2f7;color:#475569;font-size:10px;font-weight:780;letter-spacing:.06em;text-transform:uppercase;border-bottom:1px solid #d7dee9}' +
        '#fc-helper-root.fch-dark .fch-table th{background:#1e293b;color:#cbd5e1;border-bottom-color:rgba(148,163,184,.3)}' +
        '#fc-helper-root .fch-table td{padding:7px 8px;vertical-align:middle;border-bottom:1px solid rgba(148,163,184,.2)}' +
        '#fc-helper-root .fch-table tbody tr:nth-child(even) td{background:rgba(248,250,252,.72)}#fc-helper-root.fch-dark .fch-table tbody tr:nth-child(even) td{background:rgba(30,41,59,.42)}' +
        '#fc-helper-root .fch-table tbody tr:hover td{background:#eff6ff}#fc-helper-root.fch-dark .fch-table tbody tr:hover td{background:rgba(37,99,235,.16)}' +
        '#fc-helper-root .fch-col-select{width:30px;text-align:center!important}#fc-helper-root .fch-col-id{width:88px}#fc-helper-root .fch-col-applicant{min-width:128px}#fc-helper-root .fch-col-status{width:86px}#fc-helper-root .fch-col-date{width:68px}#fc-helper-root .fch-col-score{width:82px}#fc-helper-root .fch-col-actions{width:142px}' +
        '#fc-helper-root .fch-row-id{font-variant-numeric:tabular-nums;font-weight:680;color:#334155;white-space:nowrap}#fc-helper-root.fch-dark .fch-row-id{color:#e2e8f0}' +
        '#fc-helper-root .fch-applicant-name{display:block;font-weight:700;color:#172033;overflow-wrap:anywhere}#fc-helper-root.fch-dark .fch-applicant-name{color:#f8fafc}' +
        '#fc-helper-root .fch-applicant-meta{display:block;margin-top:2px;font-size:10.5px;line-height:1.35;color:#64748b;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}' +
        '#fc-helper-root .fch-status-stack{display:flex;flex-direction:column;align-items:flex-start;gap:3px}#fc-helper-root .fch-status-stack .fch-badge{text-transform:capitalize}' +
        '#fc-helper-root .fch-row-date{white-space:nowrap;color:#475569;font-variant-numeric:tabular-nums}#fc-helper-root.fch-dark .fch-row-date{color:#cbd5e1}' +
        '#fc-helper-root .fch-note-cell{max-width:130px;color:#475569;overflow-wrap:anywhere}' +
        '#fc-helper-root .fch-row-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;width:132px}' +
        '#fc-helper-root .fch-row-action{width:100%;min-width:0;min-height:30px;padding:5px 6px;gap:4px;border-radius:8px;font-size:11px;font-weight:700;white-space:nowrap}' +
        '#fc-helper-root .fch-row-action .fch-icon{width:14px;height:14px;flex-basis:14px}' +
        '#fc-helper-root .fch-row-action.is-primary{background:linear-gradient(180deg,#2f6fed,#1d4ed8)!important;border-color:#1e40af!important;color:#fff!important}' +
        '#fc-helper-root .fch-row-action:not(.is-primary){background:linear-gradient(180deg,#fff,#eef2f7)!important;border-color:#cbd5e1!important;color:#334155!important}' +
        '#fc-helper-root.fch-dark .fch-row-action:not(.is-primary){background:linear-gradient(180deg,#334155,#1e293b)!important;border-color:rgba(148,163,184,.42)!important;color:#e2e8f0!important}' +
        '#fc-helper-root .fch-row-action:disabled{opacity:.45;cursor:not-allowed}' +
        '@media(max-width:760px){#fc-helper-root .fch-table{min-width:560px}#fc-helper-root .fch-col-village,#fc-helper-root .fch-col-note{display:none}#fc-helper-root .fch-body{padding:10px;gap:8px}#fc-helper-root .fch-card{padding:10px}#fc-helper-root .fch-action-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
        '@media(max-width:480px){#fc-helper-root .fch-navbar{padding:10px 12px}#fc-helper-root .fch-body{padding:9px}#fc-helper-root .fch-card{padding:10px}#fc-helper-root .fch-field input,#fc-helper-root .fch-field select{height:34px;font-size:12.5px}}' +
        '/* Compact Applications rows (helper-v29): village/ward and notes merge into the applicant cell, date merges into status, actions are icon-only with real touch size — compactness comes from dropping empty columns, not crushing buttons. */' +
        '#fc-helper-root .fch-table{min-width:0;font-size:12px;line-height:1.25}' +
        '#fc-helper-root .fch-table th{padding:5px 6px}' +
        '#fc-helper-root .fch-table td{padding:5px 6px}' +
        '#fc-helper-root .fch-col-select{width:26px}#fc-helper-root .fch-col-applicant{min-width:118px}#fc-helper-root .fch-col-status{width:78px}#fc-helper-root .fch-col-score{width:74px}#fc-helper-root .fch-col-actions{width:186px}' +
        '#fc-helper-root .fch-applicant-name{font-size:12.5px;line-height:1.25}' +
        '#fc-helper-root .fch-applicant-meta{margin-top:1px;font-size:10.5px;line-height:1.3}' +
        '#fc-helper-root .fch-applicant-place{display:block;margin-top:1px;font-size:10.5px;line-height:1.3;color:#64748b;overflow-wrap:anywhere}' +
        '#fc-helper-root.fch-dark .fch-applicant-place{color:#94a3b8}' +
        '#fc-helper-root.fch-dark #fc-helper2-panel{color:var(--fch-text)}#fc-helper-root.fch-dark .fch-title,#fc-helper-root.fch-dark .fch-brand h1{color:var(--fch-text)}.fch-nav-icon{color:var(--fch-text);width:32px;height:32px;flex:none}.fch-nav-icon .fch-icon{width:16px;height:16px}.fch-nav-icon.is-checking .fch-icon{animation:fch-spin 1s linear infinite}@keyframes fch-spin{to{transform:rotate(360deg)}}.fch-update-status{flex-basis:100%;font-size:11.5px;font-weight:650;color:var(--fch-sub);text-align:right}.fch-update-status[data-kind="ok"]{color:var(--fch-emerald)}.fch-update-status[data-kind="err"]{color:var(--fch-danger)}@media(max-width:560px){.fch-conn{display:none}.fch-navbar{padding:10px 12px}.fch-nav-right{gap:6px}}' +
        '#fc-helper-root .fch-row-note{display:block;margin-top:1px;font-size:10.5px;line-height:1.3;color:#475569;overflow-wrap:anywhere}' +
        '#fc-helper-root .fch-status-stack{gap:2px}#fc-helper-root .fch-row-date{font-size:10.5px}' +
        '#fc-helper-root .fch-row-actions{display:flex;gap:6px;width:auto}' +
        '#fc-helper-root .fch-row-action{box-sizing:border-box;width:40px;height:40px;min-height:40px;padding:0;border-radius:10px;flex:0 0 40px}' +
        '#fc-helper-root .fch-row-action .fch-icon{width:19px;height:19px;flex-basis:19px}' +
        '@media(max-width:760px){#fc-helper-root .fch-table{min-width:0}#fc-helper-root .fch-col-actions{width:186px}}' +
        '#fc-helper-root .fch-score-inline{display:none}' +
        '/* Mobile loaded-rows visibility (helper-v29): at phone width the JSON card + List Helper controls pushed Applications ~1700px down, so loaded rows were never seen. Applications come first; controls follow. */' +
        '@media(max-width:760px){' +
        '#fc-helper-root .fch-body>*{flex:0 0 auto}' +
        '#fc-helper-root .fch-applications-card{order:1}#fc-helper-root .fch-list-status{order:2}' +
        '#fc-helper-root .fch-list-card{order:3}#fc-helper-root .fch-json-card{order:4}#fc-helper-root .fch-audit-card{order:5}' +
        '#fc-helper-root .fch-json-desc{display:none}' +
        '#fc-helper-root .fch-action-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}' +
        '#fc-helper-root .fch-action-grid .fch-btn{justify-content:center;padding-inline:4px;font-size:10.5px}' +
        '#fc-helper-root .fch-col-score{display:none}#fc-helper-root .fch-score-inline{display:inline-flex}' +
        '#fc-helper-root .fch-table td,#fc-helper-root .fch-table th{padding:5px 4px}' +
        '#fc-helper-root .fch-col-select{width:22px}#fc-helper-root .fch-col-applicant{min-width:104px}' +
        '#fc-helper-root .fch-col-status{width:60px}#fc-helper-root .fch-col-actions{width:146px}' +
        '#fc-helper-root .fch-age-chip{display:none}' +
        '#fc-helper-root .fch-row-actions{gap:3px}' +
        '#fc-helper-root .fch-row-action{width:32px;height:38px;min-height:38px;flex-basis:32px}' +
        '#fc-helper-root .fch-table{table-layout:fixed}' +
        '#fc-helper-root .fch-col-select{width:7%}#fc-helper-root .fch-col-applicant{width:34%}#fc-helper-root .fch-col-status{width:19%}#fc-helper-root .fch-col-actions{width:40%}' +
        '}' +
        '/* Mobile rows-first density (helper-v31): only ~2 rows showed first on phones — 90vh sheet, wrapping navbar + summary, table head, and 80px rows (status stack of badge/date/score, wrapped applicant meta) ate the viewport, and the 4th action icon was side-cut. Compact header/summary, no table head, two-line rows, score beside the name, fitted icon actions. */' +
        '@media(max-width:760px){' +
        '#fc-helper2-panel{height:96dvh;max-height:none}' +
        '#fc-helper-root .fch-navbar{flex-wrap:nowrap;padding:7px 10px;gap:6px}' +
        '#fc-helper-root .fch-brand{gap:7px;min-width:0;flex:1 1 auto}' +
        '#fc-helper-root .fch-logo{width:28px;height:28px;flex:none}' +
        '#fc-helper-root .fch-brand h1{font-size:12.5px;white-space:nowrap}' +
        '#fc-helper-root .fch-brand span{display:none}' +
        '#fc-helper-root .fch-nav-right{gap:5px;flex:none}' +
        '#fc-helper-root .fch-tab{padding:0 8px}' +
        '#fc-helper-root .fch-nav-icon,#fc-helper-root .fch-navbar .fch-icon-btn{width:30px;height:30px;flex:none}' +
        '#fc-helper-root .fch-body{padding:8px;gap:8px}' +
        '#fc-helper-root .fch-applications-card>summary{padding:8px 10px;flex-wrap:nowrap}' +
        '#fc-helper-root .fch-applications-card>summary .fch-title{font-size:13px;white-space:nowrap}' +
        '#fc-helper-root .fch-applications-card>summary .fch-badge{font-size:10.5px;padding:2px 7px;overflow:hidden;text-overflow:ellipsis}' +
        '#fc-helper-root .fch-table thead{display:none}' +
        '#fc-helper-root .fch-table-wrap{overflow-x:hidden}' +
        '#fc-helper-root .fch-table td{box-sizing:border-box;padding:5px 4px;vertical-align:middle}' +
        '#fc-helper-root .fch-col-select{width:7%}#fc-helper-root .fch-col-applicant{width:37%}#fc-helper-root .fch-col-status{width:19%}#fc-helper-root .fch-col-score{width:0}#fc-helper-root .fch-col-actions{width:37%}' +
        '#fc-helper-root .fch-col-applicant{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        '#fc-helper-root .fch-applicant-name{display:block;font-size:12.5px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        '#fc-helper-root .fch-score-inline{display:inline-flex}' +
        '#fc-helper-root .fch-score-inline .fch-badge{font-size:10px;padding:1px 6px}' +
        '#fc-helper-root .fch-applicant-meta{display:block;margin:0;font-size:10px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        '#fc-helper-root .fch-applicant-place{display:block;margin:0;font-size:10px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        '#fc-helper-root .fch-row-note{display:inline;margin:0;font-size:10px;line-height:1.3}' +
        '#fc-helper-root .fch-row-note:before{content:" · "}' +
        '#fc-helper-root .fch-status-stack{gap:2px;line-height:1.2}' +
        '#fc-helper-root .fch-status-stack .fch-badge{box-sizing:border-box;display:inline-flex;align-items:center;height:17px}' +
        '#fc-helper-root .fch-status-stack .fch-badge{font-size:9.5px;padding:0 5px;line-height:1.55}' +
        '#fc-helper-root .fch-row-date{font-size:9.5px;letter-spacing:-.2px}' +
        '#fc-helper-root .fch-row-actions{gap:2px;justify-content:flex-end}' +
        '#fc-helper-root .fch-row-action{width:29px;height:38px;min-height:38px;flex-basis:29px;border-radius:9px}' +
        '#fc-helper-root .fch-row-action .fch-icon{width:17px;height:17px;flex-basis:17px}' +
        '#fc-helper-root .fch-footer{padding:5px 10px calc(5px + env(safe-area-inset-bottom,0px))}' +
        '#fc-helper-root .fch-card{padding:10px}' +
        '#fc-helper-root .fch-card-head{margin-bottom:7px}' +
        '#fc-helper-root .fch-filter-grid{gap:7px}' +
        '#fc-helper-root .fch-field input,#fc-helper-root .fch-field select{height:33px;font-size:12.5px}' +
        '#fc-helper-root .fch-action-grid .fch-btn{min-height:33px}' +
        '#fc-helper-root .fch-audit-sub{font-size:11.5px;color:var(--fch-sub)}' +
        '}' +
        '#fc-helper2-panel{min-height:0;max-height:100dvh;touch-action:pan-y}' +
        '#fc-helper-root .fch-navbar{flex:0 0 auto}' +
        '#fc-helper-root .fch-body{flex:1 1 auto;min-height:0;height:auto;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain}' +
        '#fc-helper-root .fch-body>*{flex:0 0 auto}' +
        '#fc-helper-root .fch-footer{flex:0 0 auto;position:relative}' +
        '@media(max-width:768px){#fc-helper2-panel{height:90dvh;max-height:850px}}' +
        '@media(max-width:760px){#fc-helper2-panel{height:96dvh;max-height:none}}' +
        '#fc-helper2-panel.open,#fc-helper2-panel.open *{touch-action:pan-y}' +
        '#fc-helper2-panel.open .fch-table-wrap,#fc-helper2-panel.open .fch-table-wrap *{touch-action:pan-x pan-y}' +
        '#fc-helper2-panel.open .fch-body{overflow-y:scroll;scrollbar-gutter:stable}' +

        /* (helper-v63) Professional plain Helper page: restrained
           slate/navy, white surfaces, thin borders, aligned table
           rows, plain status/score/PMT text, quiet actions.
           No blue chips/badges, no AI glass/gradient/blur. */
        '#fc-helper-root{--fch-bg:#f1f5f9;--fch-surface:#fff;--fch-muted-bg:#f1f5f9;--fch-border:#cbd5e1;--fch-border-hover:#94a3b8;--fch-text:#1e293b;--fch-sub:#475569;--fch-muted:#64748b;--fch-primary:#1e3a5f;--fch-accent:#1e3a5f;--fch-accent-soft:#eef2f7;--fch-emerald:#166534;--fch-emerald-soft:#f0fdf4;--fch-danger:#b91c1c;--fch-danger-soft:#fef2f2;--fch-warn:#b45309;--fch-warn-soft:#fffbeb;--fch-ring:rgba(30,58,95,.22);--fch-shadow-xs:none;--fch-shadow-sm:none}' +
        '#fc-helper-root.fch-dark{--fch-bg:#0f172a;--fch-surface:#1e293b;--fch-muted-bg:#334155;--fch-border:#475569;--fch-border-hover:#64748b;--fch-text:#f1f5f9;--fch-sub:#cbd5e1;--fch-muted:#94a3b8;--fch-primary:#e2e8f0;--fch-accent:#93c5fd;--fch-accent-soft:#1e3a5f;--fch-emerald:#86efac;--fch-danger:#fca5a5;--fch-warn:#fcd34d}' +
        '#fc-helper2-panel{background:#f1f5f9!important;border-left:1px solid #cbd5e1;box-shadow:-8px 0 24px rgba(15,23,42,.18)}' +
        '#fc-helper-root.fch-dark #fc-helper2-panel{background:#0f172a!important}' +
        '#fc-helper-root .fch-navbar{background:#fff!important;border-bottom:1px solid #cbd5e1;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none}' +
        '#fc-helper-root .fch-navbar::after{display:none}' +
        '#fc-helper-root.fch-dark .fch-navbar{background:#1e293b!important;border-bottom-color:#475569}' +
        '#fc-helper-root .fch-logo{background:#1e3a5f;color:#fff;border-radius:6px;box-shadow:none}' +
        '#fc-helper-root.fch-dark .fch-logo{background:#e2e8f0;color:#0f172a}' +
        '#fc-helper-root .fch-tabs{background:#e2e8f0;border:1px solid #cbd5e1;border-radius:6px;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none}' +
        '#fc-helper-root .fch-tabs::after{display:none}' +
        '#fc-helper-root .fch-tab{border-radius:4px;color:#475569}' +
        '#fc-helper-root .fch-tab-droplet{background:#1e3a5f;border-radius:4px;box-shadow:none}' +
        '#fc-helper-root.fch-dark .fch-tabs{background:#334155;border-color:#475569}' +
        '#fc-helper-root .fch-conn{background:transparent;border:0;color:#475569;padding:2px 4px}' +
        '#fc-helper-root .fch-dot{box-shadow:none;background:#166534}' +
        '#fc-helper-root .fch-body{background:#f1f5f9;gap:10px}' +
        '#fc-helper-root.fch-dark .fch-body{background:#0f172a}' +
        '#fc-helper-root .fch-card,#fc-helper-root .fch-json-result{background:#fff!important;border:1px solid #cbd5e1!important;border-radius:8px;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' +
        '#fc-helper-root.fch-dark .fch-card,#fc-helper-root.fch-dark .fch-json-result{background:#1e293b!important;border-color:#475569!important}' +
        '#fc-helper-root .fch-card-enter{animation:none}' +
        '#fc-helper-root .fch-step{background:#eef2f7;border:1px solid #cbd5e1;color:#1e3a5f;border-radius:4px}' +
        '#fc-helper-root .fch-title{color:#1e3a5f;font-weight:700}' +
        '#fc-helper-root.fch-dark .fch-title{color:#e2e8f0}' +
        /* Remaining badges render as plain text, never chips. */
        '#fc-helper-root .fch-badge{background:transparent!important;border:0!important;border-radius:0;padding:0;color:#475569!important;font-weight:600;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;text-shadow:none!important}' +
        '#fc-helper-root .fch-badge.fch-ok{color:#166534!important}#fc-helper-root .fch-badge.fch-warn{color:#b45309!important}#fc-helper-root .fch-badge.fch-bad{color:#b91c1c!important}#fc-helper-root .fch-badge.fch-info{color:#1e3a5f!important}' +
        '#fc-helper-root .fch-severity,#fc-helper-root .fch-severity-chip{background:transparent!important;border:0!important;border-radius:0;padding:0;box-shadow:none!important;text-shadow:none!important}' +
        '#fc-helper-root .fch-severity-high,#fc-helper-root .fch-severity-chip-high{color:#b91c1c!important}#fc-helper-root .fch-severity-medium,#fc-helper-root .fch-severity-chip-medium{color:#b45309!important}#fc-helper-root .fch-severity-low,#fc-helper-root .fch-severity-chip-low{color:#475569!important}' +
        '#fc-helper-root .fch-btn,#fc-helper-root .fch-icon-btn{background:#fff!important;border:1px solid #cbd5e1!important;color:#334155!important;border-radius:6px;box-shadow:none!important;text-shadow:none!important}' +
        '#fc-helper-root .fch-btn:hover,#fc-helper-root .fch-icon-btn:hover{background:#f1f5f9!important;border-color:#94a3b8!important;transform:none}' +
        '#fc-helper-root .fch-btn-accent{background:#1e3a5f!important;border-color:#1e3a5f!important;color:#fff!important}' +
        '#fc-helper-root .fch-btn-accent:hover{background:#16294a!important}' +
        '#fc-helper-root .fch-btn-emerald{background:#fff!important;border-color:#94a3b8!important;color:#166534!important}' +
        '#fc-helper-root .fch-btn-danger{background:#fff!important;border-color:#cbd5e1!important;color:#b91c1c!important}' +
        '#fc-helper-root .fch-btn-dark{background:#1e293b!important;color:#fff!important}' +
        '#fc-helper-root .fch-copy-btn{background:#fff!important;border:1px solid #cbd5e1!important;color:#334155!important;border-radius:6px!important;box-shadow:none!important;text-shadow:none!important}' +
        '#fc-helper-root .fch-copy-btn.is-copied{background:#f0fdf4!important;border-color:#86efac!important;color:#166534!important}' +
        '#fc-helper-root.fch-dark .fch-btn,#fc-helper-root.fch-dark .fch-icon-btn{background:#1e293b!important;border-color:#475569!important;color:#e2e8f0!important}' +
        '#fc-helper-root.fch-dark .fch-btn-accent{background:#e2e8f0!important;color:#0f172a!important}' +
        '#fc-helper-root .fch-field input,#fc-helper-root .fch-field select,#fc-helper-root .fch-tools input,#fc-helper-root .fch-tools select{background:#fff!important;border:1px solid #cbd5e1;border-radius:6px;box-shadow:none!important}' +
        '#fc-helper-root.fch-dark .fch-field input,#fc-helper-root.fch-dark .fch-field select,#fc-helper-root.fch-dark .fch-tools input,#fc-helper-root.fch-dark .fch-tools select{background:#0f172a!important;border-color:#475569;color:#f1f5f9}' +
        '#fc-helper-root .fch-status{background:#fff!important;border:1px solid #cbd5e1;border-radius:6px;box-shadow:none!important;color:#475569}' +
        '#fc-helper-root.fch-dark .fch-status{background:#1e293b!important;border-color:#475569;color:#cbd5e1}' +
        /* Aligned plain list table. */
        '#fc-helper-root .fch-table{border-collapse:collapse}' +
        '#fc-helper-root .fch-table thead th{background:#eef2f7;color:#334155;font-weight:700;text-align:left;border-bottom:1px solid #cbd5e1;padding:7px 8px}' +
        '#fc-helper-root.fch-dark .fch-table thead th{background:#334155;color:#e2e8f0;border-bottom-color:#475569}' +
        '#fc-helper-root .fch-table tbody td{border-bottom:1px solid #e2e8f0;padding:7px 8px;vertical-align:top;background:transparent!important}' +
        '#fc-helper-root.fch-dark .fch-table tbody td{border-bottom-color:#334155}' +
        '#fc-helper-root .fch-table tbody tr:hover{background:#f8fafc!important}' +
        '#fc-helper-root.fch-dark .fch-table tbody tr:hover{background:#16213a!important}' +
        '#fc-helper-root .fch-applicant-name{font-weight:650;color:#1e293b}' +
        '#fc-helper-root.fch-dark .fch-applicant-name{color:#f1f5f9}' +
        '#fc-helper-root .fch-applicant-meta,#fc-helper-root .fch-applicant-place,#fc-helper-root .fch-row-date{color:#64748b;font-variant-numeric:tabular-nums}' +
        '#fc-helper-root .fch-plain-line{font-size:12px;color:#475569;margin:4px 0}' +
        '#fc-helper-root.fch-dark .fch-plain-line{color:#cbd5e1}' +
        '#fc-helper-root .fch-plain-score{display:block;font-size:11.5px;color:#334155;font-variant-numeric:tabular-nums;white-space:normal}' +
        '#fc-helper-root.fch-dark .fch-plain-score{color:#e2e8f0}' +
        '#fc-helper-root .fch-plain-status{font-size:11.5px;font-weight:650;color:#475569;text-transform:capitalize}' +
        '#fc-helper-root .fch-plain-status.fch-status-verified{color:#166534}#fc-helper-root .fch-plain-status.fch-bad{color:#b91c1c}#fc-helper-root .fch-plain-status.fch-warn{color:#b45309}' +
        '#fc-helper-root .fch-age-text{font-size:10.5px;color:#64748b}#fc-helper-root .fch-age-mid{color:#b45309}#fc-helper-root .fch-age-old{color:#b91c1c;font-weight:650}' +
        '#fc-helper-root .fch-row-action{background:transparent!important;border:1px solid transparent!important;color:#64748b!important;border-radius:6px;box-shadow:none!important}' +
        '#fc-helper-root .fch-row-action:hover{background:#f1f5f9!important;border-color:#cbd5e1!important;color:#1e3a5f!important}' +
        '#fc-helper-root .fch-row-action.is-primary{color:#1e3a5f!important;border-color:#cbd5e1!important;background:#fff!important}' +
        '#fc-helper-root.fch-dark .fch-row-action{color:#94a3b8!important}#fc-helper-root.fch-dark .fch-row-action:hover{background:#334155!important;color:#e2e8f0!important}' +
        '#fc-helper-root .fch-plain-list{margin:6px 0 0;padding-left:18px;color:#334155}' +
        /* খানা নিরীক্ষা report (helper-v63). */
        '#fc-helper-root .fch-nir{margin-top:8px;border-top:1px solid #cbd5e1;padding-top:8px}' +
        '#fc-helper-root .fch-nir-score-line{font-size:12.5px;font-weight:650;color:#1e293b}' +
        '#fc-helper-root.fch-dark .fch-nir-score-line{color:#f1f5f9}' +
        '#fc-helper-root .fch-nir-id{font:inherit;font-size:12px;font-weight:650;color:#1e3a5f;background:#fff;border:1px solid #cbd5e1;border-radius:6px;padding:2px 8px;cursor:pointer;font-variant-numeric:tabular-nums}' +
        '#fc-helper-root .fch-nir-id.is-draft{border-style:dashed;color:#475569}' +
        '#fc-helper-root .fch-nir-id.is-copied{color:#166534;border-color:#86efac;background:#f0fdf4}' +
        '#fc-helper-root .fch-nir-scores{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:13px;font-weight:650;color:#1e293b;font-variant-numeric:tabular-nums}' +
        '#fc-helper-root.fch-dark .fch-nir-scores{color:#f1f5f9}' +
        '#fc-helper-root .fch-nir-score b{font-size:15px;color:#1c3b68}' +
        '#fc-helper-root.fch-dark .fch-nir-score b{color:#bfdbfe}' +
        '#fc-helper-root .fch-nir-score-reason{flex:1 1 100%;font-size:11.5px;font-weight:400;color:#64748b}' +
        '#fc-helper-root .fch-nir-select-bar{font-size:12px;color:#475569;margin-top:7px}' +
        '#fc-helper-root .fch-nir-select-bar input{width:15px;height:15px;accent-color:#1e3a5f;vertical-align:-2px}' +
        '#fc-helper-root .fch-nir-group-title{font-size:12.5px;font-weight:700;color:#1e3a5f;margin-top:10px}' +
        '#fc-helper-root.fch-dark .fch-nir-group-title{color:#e2e8f0}' +
        '#fc-helper-root .fch-nir-table{width:100%;border-collapse:collapse;font-size:12.5px}' +
        '#fc-helper-root .fch-nir-row td{border-top:1px solid #e2e8f0;padding:7px 6px;vertical-align:top}' +
        '#fc-helper-root .fch-nir-row{border-left:3px solid transparent}' +
        '#fc-helper-root .fch-nir-row.sev-error{border-left-color:#b91c1c}' +
        '#fc-helper-root .fch-nir-row.sev-warning{border-left-color:#b45309}' +
        '#fc-helper-root .fch-nir-row.is-selected{background:#f1f5f9}' +
        '#fc-helper-root.fch-dark .fch-nir-row td{border-top-color:#334155}' +
        '#fc-helper-root.fch-dark .fch-nir-row.is-selected{background:#334155}' +
        '#fc-helper-root .fch-nir-check{width:24px}#fc-helper-root .fch-nir-check input{width:15px;height:15px;accent-color:#1e3a5f}' +
        '#fc-helper-root .fch-nir-main{overflow-wrap:anywhere;color:#1e293b}' +
        '#fc-helper-root.fch-dark .fch-nir-main{color:#f1f5f9}' +
        '#fc-helper-root .fch-nir-sev{font-weight:700}.fch-nir-sev.sev-error{color:#b91c1c}.fch-nir-sev.sev-warning{color:#b45309}' +
        '#fc-helper-root .fch-nir-field{color:#475569}' +
        '#fc-helper-root .fch-nir-note-inline{color:#64748b;font-size:11.5px}' +
        '#fc-helper-root .fch-nir-fix{color:#334155;margin-top:2px}' +
        '#fc-helper-root.fch-dark .fch-nir-fix{color:#cbd5e1}' +
        '#fc-helper-root .fch-nir-code{display:block;font-family:ui-monospace,monospace;font-size:10.5px;color:#94a3b8;margin-top:2px}' +
        '#fc-helper-root .fch-nir-actions{width:76px;text-align:right}' +
        '#fc-helper-root .fch-nir-action{font:inherit;font-size:11.5px;color:#475569;background:transparent;border:0;padding:2px 4px;cursor:pointer;text-decoration:underline;text-underline-offset:2px}' +
        '#fc-helper-root .fch-nir-action:hover{color:#1e3a5f}' +
        '#fc-helper-root .fch-nir-exclude-box{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}' +
        '#fc-helper-root .fch-nir-exclude-box input{flex:1 1 160px;font:inherit;font-size:12px;padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;color:#1e293b}' +
        '#fc-helper-root .fch-nir-excluded{opacity:.72;margin-top:6px}' +
        '#fc-helper-root .fch-nir-empty{font-size:12.5px;margin-top:8px;color:#334155}' +
        '#fc-helper-root .fch-nir-notchecked{font-size:12px;color:#64748b;margin-top:10px}' +
        '#fc-helper-root .fch-nir-notchecked ul{margin:4px 0 0;padding-left:18px}' +
        '#fc-helper-root .fch-nir-note-label{display:block;font-size:12px;color:#475569;margin-top:10px}' +
        '#fc-helper-root .fch-nir-note{display:block;width:100%;box-sizing:border-box;margin-top:3px;font:inherit;font-size:12.5px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;color:#1e293b}' +
        '#fc-helper-root.fch-dark .fch-nir-note{background:#0f172a;border-color:#475569;color:#f1f5f9}' +
        '#fc-helper-root .fch-nir-copy-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}' +
        '#fc-helper-root .fch-nir-copy-btn{font:inherit;font-size:12px;font-weight:650;padding:6px 12px;border-radius:6px;border:1px solid #1e3a5f;background:#1e3a5f;color:#fff;cursor:pointer}' +
        '#fc-helper-root .fch-nir-copy-btn:disabled{background:#e2e8f0;border-color:#cbd5e1;color:#94a3b8;cursor:not-allowed}' +
        '#fc-helper-root .fch-nir-copy-btn.is-copied{background:#166534;border-color:#166534}' +
        '#fc-helper-root .fch-nir-copy-hint,#fc-helper-root .fch-nir-copy-status{font-size:11.5px;color:#64748b}' +
        '#fc-helper-root .fch-nir-copy-fallback{display:block;width:100%;box-sizing:border-box;margin-top:6px;font:inherit;font-size:12px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px}' +
        /* (helper-v64) Polished professional box design:
           navy header band, white box, soft shadow/border,
           inset grouping panels. No glass/gradient/chips. */
        '#fc-helper2-panel{background:#eef2f7!important}' +
        '#fc-helper-root.fch-dark #fc-helper2-panel{background:#0b1220!important}' +
        '#fc-helper-root .fch-body{background:#eef2f7;gap:14px;padding:14px}' +
        '#fc-helper-root.fch-dark .fch-body{background:#0b1220}' +
        '#fc-helper-root .fch-card{background:#fff!important;border:1px solid #d7dfe9!important;border-radius:14px;box-shadow:0 1px 2px rgba(16,42,80,.06),0 8px 24px rgba(16,42,80,.08)!important;padding:0;overflow:hidden}' +
        '#fc-helper-root.fch-dark .fch-card{background:#16213a!important;border-color:#2c3d5c!important}' +
        '#fc-helper-root .fch-card-head,#fc-helper-root .fch-box-head{background:#1c3b68;color:#fff;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}' +
        '#fc-helper-root.fch-dark .fch-card-head,#fc-helper-root.fch-dark .fch-box-head{background:#122a4d}' +
        '#fc-helper-root .fch-card-head .fch-title,#fc-helper-root .fch-box-head .fch-title{color:#fff!important;font-size:18px;font-weight:750;margin:0}' +
        '#fc-helper-root .fch-box-subtitle{display:block;color:#b9cbe4;font-size:12.5px;margin-top:2px}' +
        '#fc-helper-root .fch-box-count{color:#dbe7f7;font-size:13px;font-weight:650;font-variant-numeric:tabular-nums}' +
        '#fc-helper-root .fch-card-head .fch-plain-line{color:#dbe7f7!important}' +
        '#fc-helper-root .fch-step{display:none}' +
        '#fc-helper-root .fch-box-body{padding:18px}' +
        '#fc-helper-root .fch-json-card,#fc-helper-root .fch-applications-card{padding-bottom:14px}' +
        '#fc-helper-root .fch-json-card>*:not(.fch-card-head),#fc-helper-root .fch-applications-card>*:not(summary){margin-left:18px;margin-right:18px}' +
        '#fc-helper-root .fch-filter-grid{gap:14px}' +
        '#fc-helper-root .fch-field span{font-size:12px;font-weight:650;color:#64748b;letter-spacing:.02em}' +
        '#fc-helper-root .fch-field input,#fc-helper-root .fch-field select{border:1px solid #d7dfe9;border-radius:9px;padding:10px;box-shadow:inset 0 1px 2px rgba(16,42,80,.05)}' +
        '#fc-helper-root .fch-problem-filter{background:#f6f8fb;border:1px solid #d7dfe9;border-left:4px solid #1c3b68;border-radius:10px;padding:14px;margin-top:16px}' +
        '#fc-helper-root.fch-dark .fch-problem-filter{background:#101c33;border-color:#2c3d5c;border-left-color:#7aa5dd}' +
        '#fc-helper-root .fch-problem-summary{font-size:13px;color:#334155;margin-top:12px;line-height:1.6}' +
        '#fc-helper-root.fch-dark .fch-problem-summary{color:#cbd5e1}' +
        '#fc-helper-root .fch-action-grid{margin-top:16px;padding-top:14px;border-top:1px solid #e2e8f0;gap:8px}' +
        '#fc-helper-root .fch-btn{border-radius:9px;padding:8px 12px;font-weight:650;box-shadow:0 1px 2px rgba(16,42,80,.08)!important}' +
        '#fc-helper-root .fch-btn-accent{background:#1c3b68!important;border-color:#1c3b68!important;color:#fff!important}' +
        '#fc-helper-root .fch-select-bar{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}' +
        '#fc-helper-root .fch-table{border-collapse:separate;border-spacing:0 12px}' +
        '#fc-helper-root .fch-table thead th{background:transparent;border:0;padding:0 12px}' +
        '#fc-helper-root .fch-row-box td{background:#fff!important;border-top:1px solid #d7dfe9;border-bottom:1px solid #d7dfe9;padding:14px 12px;box-shadow:0 1px 2px rgba(16,42,80,.05)}' +
        '#fc-helper-root .fch-row-box td:first-child{border-left:1px solid #d7dfe9;border-radius:12px 0 0 12px}' +
        '#fc-helper-root .fch-row-box td:last-child{border-right:1px solid #d7dfe9;border-radius:0 12px 12px 0}' +
        '#fc-helper-root .fch-row-box:hover td{border-color:#b6c6dc}' +
        '#fc-helper-root .fch-row-box.is-selected td{background:#eef4fc!important;border-color:#1c3b68}' +
        '#fc-helper-root.fch-dark .fch-row-box td{background:#16213a!important;border-color:#2c3d5c}' +
        '#fc-helper-root.fch-dark .fch-row-box.is-selected td{background:#1b2c4d!important;border-color:#7aa5dd}' +
        '#fc-helper-root .fch-row-id{display:block;margin-top:4px}' +
        '#fc-helper-root .fch-row-note{display:block;font-size:12.5px;color:#475569;margin-top:4px;overflow-wrap:anywhere}' +
        '#fc-helper-root.fch-dark .fch-row-note{color:#cbd5e1}' +
        '#fc-helper-root .fch-matched-problem{display:block;font-size:12.5px;font-weight:700;color:#b91c1c;margin-top:4px}' +
        '#fc-helper-root .fch-score-open{font:inherit;background:transparent;border:0;padding:0;cursor:pointer;text-align:left}' +
        '#fc-helper-root .fch-popup-backdrop{position:fixed;inset:0;background:rgba(15,35,65,.48);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:14px}' +
        '#fc-helper-root .fch-popup-box{background:#fff;border:1px solid #d7dfe9;border-radius:16px;box-shadow:0 18px 50px rgba(10,30,60,.32);width:100%;max-width:720px;max-height:92dvh;display:flex;flex-direction:column;overflow:hidden}' +
        '#fc-helper-root.fch-dark .fch-popup-box{background:#16213a;border-color:#2c3d5c}' +
        '#fc-helper-root .fch-popup-head{flex:0 0 auto}' +
        '#fc-helper-root .fch-popup-id{display:block;margin-top:6px}' +
        '#fc-helper-root .fch-popup-id .fch-nir-id{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.45);color:#fff}' +
        '#fc-helper-root .fch-popup-close{font:inherit;font-size:22px;line-height:1;background:transparent;border:0;color:#fff;cursor:pointer;padding:4px 8px}' +
        '#fc-helper-root .fch-popup-body{padding:18px;overflow-y:auto;min-height:0}' +
        '#fc-helper-root .fch-popup-score{display:flex;flex-wrap:wrap;gap:8px 18px;background:#f6f8fb;border:1px solid #d7dfe9;border-radius:10px;padding:12px 14px;font-size:13.5px;font-weight:650;color:#1e293b}' +
        '#fc-helper-root.fch-dark .fch-popup-score{background:#101c33;border-color:#2c3d5c;color:#e2e8f0}' +
        '#fc-helper-root .fch-popup-tools{margin-top:14px;display:flex;flex-wrap:wrap;gap:8px}' +
        '#fc-helper-root .fch-nir-note-panel{background:#f6f8fb;border:1px solid #d7dfe9;border-radius:10px;padding:12px 14px;margin-top:12px}' +
        '#fc-helper-root.fch-dark .fch-nir-note-panel{background:#101c33;border-color:#2c3d5c}' +
        '#fc-helper-root .fch-nir-note-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:8px}' +
        '#fc-helper-root .fch-nir-note-include{font-size:12.5px;color:#334155;display:inline-flex;gap:6px;align-items:center}' +
        '#fc-helper-root.fch-dark .fch-nir-note-include{color:#cbd5e1}' +
        '#fc-helper-root .fch-nir-note-include input{width:15px;height:15px;accent-color:#1c3b68}' +
        '#fc-helper-root .fch-nir-note-feedback{font-size:12.5px;font-weight:650;color:#166534}' +
        '@media(max-width:760px){#fc-helper-root .fch-popup-backdrop{padding:0;align-items:flex-end}#fc-helper-root .fch-popup-box{max-width:none;max-height:96dvh;border-radius:16px 16px 0 0}#fc-helper-root .fch-box-body{padding:14px}#fc-helper-root .fch-card-head,#fc-helper-root .fch-box-head{padding:12px 14px}}' +
        '#fc-helper-root .fch-footer{background:#fff;border-top:1px solid #cbd5e1;color:#64748b}' +
        '#fc-helper-root.fch-dark .fch-footer{background:#1e293b;border-top-color:#475569}' +
        /* (helper-v66) Helper glass = AI panel glass, exact
           tokens copied from sidepanel.html (v4.9.195 Liquid
           Glass): ambient blue/green/indigo panel background,
           translucent radial-tinted cards (white .44/.36),
           white .82 borders, specular insets, blur(16px)
           saturate(165%) navbar/dock, glass buttons/inputs.
           helper-v65 failed visually: near-white cards on a
           flat near-white panel with solid navy headers and
           solid-white buttons/selects read as plain white.
           Professional box structure (header/body/insets,
           wrong-only, filter, popup, note, ID copy) kept;
           only the material now matches the AI panel. AI
           panel itself unchanged. */
        '#fc-helper2-panel{background:radial-gradient(520px 260px at 8% -80px,rgba(59,130,246,.58),rgba(59,130,246,0) 70%),radial-gradient(460px 240px at 96% 8%,rgba(16,185,129,.48),rgba(16,185,129,0) 72%),radial-gradient(520px 320px at 50% 108%,rgba(99,102,241,.28),rgba(99,102,241,0) 74%),linear-gradient(180deg,#dbeafe 0%,#eef2ff 190px,#f8fafc 460px,#ecfdf5 100%)!important}' +
        '#fc-helper-root.fch-dark #fc-helper2-panel{background:radial-gradient(520px 260px at 8% -80px,rgba(59,130,246,.38),rgba(59,130,246,0) 70%),radial-gradient(460px 240px at 96% 8%,rgba(16,185,129,.3),rgba(16,185,129,0) 72%),radial-gradient(520px 320px at 50% 108%,rgba(99,102,241,.3),rgba(99,102,241,0) 74%),linear-gradient(180deg,#172033 0%,#09090b 420px,#06251d 100%)!important}' +
        '#fc-helper-root .fch-body{background:transparent}' +
        /* Navbar: AI .navbar glass exactly. */
        '#fc-helper-root .fch-navbar{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(300px 120px at 10% -55px,rgba(59,130,246,.66),rgba(59,130,246,0) 72%),radial-gradient(300px 120px at 94% -60px,rgba(16,185,129,.58),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(255,255,255,.34),rgba(239,246,255,.26)) padding-box,linear-gradient(90deg,rgba(59,130,246,.9),rgba(99,102,241,.8) 50%,rgba(16,185,129,.9)) border-box!important;border-bottom:2px solid transparent;-webkit-backdrop-filter:blur(16px) saturate(165%);backdrop-filter:blur(16px) saturate(165%);box-shadow:inset 0 1px 0 rgba(255,255,255,.98),inset 0 -1px 0 rgba(37,99,235,.18),0 14px 34px -20px rgba(37,99,235,.65)}' +
        '#fc-helper-root .fch-navbar::after{display:block}' +
        '#fc-helper-root.fch-dark .fch-navbar{background:radial-gradient(300px 120px at 10% -55px,rgba(59,130,246,.46),rgba(59,130,246,0) 72%),radial-gradient(300px 120px at 94% -60px,rgba(16,185,129,.38),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(39,39,42,.62),rgba(24,24,27,.54))!important;border-bottom:1px solid rgba(255,255,255,.18);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 10px 28px -18px rgba(0,0,0,.8)}' +
        '#fc-helper-root .fch-logo{background:radial-gradient(24px 12px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(145deg,rgba(63,63,70,.96),rgba(9,9,11,.94));border:1px solid rgba(255,255,255,.5);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -1px 0 rgba(0,0,0,.4),0 8px 18px -9px rgba(9,9,11,.8)}' +
        /* AI|Helper switch: AI .helper-switch glass. */
        '#fc-helper-root .fch-tabs{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(70px 28px at 82% 0%,rgba(59,130,246,.34),rgba(59,130,246,0) 72%),linear-gradient(180deg,rgba(255,255,255,.68),rgba(226,232,240,.46));border:1px solid rgba(255,255,255,.78);border-radius:999px;-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(100,116,139,.18),0 6px 16px -10px rgba(15,23,42,.45)}' +
        '#fc-helper-root .fch-tabs::after{display:block}' +
        '#fc-helper-root .fch-tab{border-radius:999px}' +
        '#fc-helper-root .fch-tab-droplet{background:radial-gradient(26px 10px at 35% 0%,rgba(255,255,255,.62),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(59,130,246,.94),rgba(37,99,235,.9));border-radius:999px;box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -1px 0 rgba(30,64,175,.35),0 6px 14px -6px rgba(37,99,235,.8)}' +
        '#fc-helper-root.fch-dark .fch-tabs{background:radial-gradient(70px 28px at 82% 0%,rgba(59,130,246,.36),rgba(59,130,246,0) 72%),linear-gradient(180deg,rgba(63,63,70,.66),rgba(39,39,42,.52));border-color:rgba(255,255,255,.2)}' +
        /* Cards/boxes: AI .card glass exactly. */
        '#fc-helper-root .fch-card{background:radial-gradient(320px 130px at 4% -55px,rgba(59,130,246,.48),rgba(59,130,246,0) 72%),radial-gradient(300px 130px at 98% -60px,rgba(16,185,129,.4),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(255,255,255,.44),rgba(248,250,252,.36))!important;border:1px solid rgba(255,255,255,.82)!important;border-radius:14px;box-shadow:inset 0 1px 0 rgba(255,255,255,.98),inset 0 -1px 0 rgba(100,116,139,.14),0 16px 36px -22px rgba(37,99,235,.55),0 2px 8px rgba(15,23,42,.05)!important;-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%)}' +
        '#fc-helper-root.fch-dark .fch-card{background:radial-gradient(320px 130px at 4% -55px,rgba(59,130,246,.26),rgba(59,130,246,0) 72%),radial-gradient(300px 130px at 98% -60px,rgba(16,185,129,.22),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(39,39,42,.72),rgba(24,24,27,.62))!important;border-color:rgba(255,255,255,.18)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2),inset 0 -1px 0 rgba(0,0,0,.35),0 18px 38px -22px rgba(0,0,0,.85)!important}' +
        /* Box header: AI navbar/card-head glass, navy text —
           no solid navy band. */
        '#fc-helper-root .fch-card-head,#fc-helper-root .fch-box-head{background:radial-gradient(300px 120px at 10% -55px,rgba(59,130,246,.5),rgba(59,130,246,0) 72%),radial-gradient(300px 120px at 94% -60px,rgba(16,185,129,.42),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(255,255,255,.5),rgba(239,246,255,.34));color:#1c3b68;border-bottom:1px solid rgba(255,255,255,.75);box-shadow:inset 0 1px 0 rgba(255,255,255,.98),inset 0 -1px 0 rgba(37,99,235,.14);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%)}' +
        '#fc-helper-root .fch-card-head .fch-title,#fc-helper-root .fch-box-head .fch-title{color:#1c3b68!important}' +
        '#fc-helper-root .fch-box-subtitle{color:#475569}' +
        '#fc-helper-root .fch-box-count{color:#1e40af}' +
        '#fc-helper-root .fch-card-head .fch-plain-line{color:#475569!important}' +
        '#fc-helper-root.fch-dark .fch-card-head,#fc-helper-root.fch-dark .fch-box-head{background:radial-gradient(300px 120px at 10% -55px,rgba(59,130,246,.4),rgba(59,130,246,0) 72%),radial-gradient(300px 120px at 94% -60px,rgba(16,185,129,.32),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(39,39,42,.62),rgba(24,24,27,.54));color:#f8fafc;border-bottom-color:rgba(255,255,255,.16)}' +
        '#fc-helper-root.fch-dark .fch-card-head .fch-title,#fc-helper-root.fch-dark .fch-box-head .fch-title{color:#f8fafc!important}' +
        '#fc-helper-root.fch-dark .fch-box-subtitle{color:#cbd5e1}#fc-helper-root.fch-dark .fch-box-count{color:#bfdbfe}' +
        /* Insets: AI .upload-Zone/.status-banner glass. */
        '#fc-helper-root .fch-problem-filter,#fc-helper-root .fch-popup-score,#fc-helper-root .fch-nir-note-panel,#fc-helper-root .fch-status,#fc-helper-root .fch-json-result{background:radial-gradient(260px 110px at 12% -45px,rgba(59,130,246,.22),rgba(59,130,246,0) 72%),radial-gradient(260px 110px at 90% -50px,rgba(16,185,129,.2),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(255,255,255,.62),rgba(239,246,255,.5))!important;border:1px solid rgba(147,197,253,.85)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(100,116,139,.12),0 8px 20px -16px rgba(15,23,42,.45)!important}' +
        '#fc-helper-root .fch-problem-filter{border-left:4px solid rgba(37,99,235,.75)!important}' +
        '#fc-helper-root.fch-dark .fch-problem-filter,#fc-helper-root.fch-dark .fch-popup-score,#fc-helper-root.fch-dark .fch-nir-note-panel,#fc-helper-root.fch-dark .fch-status,#fc-helper-root.fch-dark .fch-json-result{background:linear-gradient(180deg,rgba(63,63,70,.62),rgba(39,39,42,.52))!important;border-color:rgba(255,255,255,.18)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2),inset 0 -1px 0 rgba(0,0,0,.3)!important}' +
        /* Inputs/selects/textarea: AI input glass; select keeps
           chevron layers over the same glass (never solid #fff). */
        '#fc-helper-root .fch-field input,#fc-helper-root .fch-tools input,#fc-helper-root .fch-nir-note,#fc-helper-root .fch-nir-exclude-box input,#fc-helper-root .fch-nir-copy-fallback{background:radial-gradient(120px 38px at 18% 0%,rgba(255,255,255,.92),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.8),rgba(239,246,255,.64))!important;border:1px solid rgba(148,163,184,.42)!important;border-radius:10px;box-shadow:inset 0 1px 0 rgba(255,255,255,.98),inset 0 -1px 0 rgba(100,116,139,.12),0 7px 16px -13px rgba(37,99,235,.65)!important;color:#0f172a}' +
        '#fc-helper-root select,#fc-helper-root select:hover,#fc-helper-root select:focus,#fc-helper-root select:active,#fc-helper-root select:focus-visible{-webkit-appearance:none!important;appearance:none!important;color:#0f172a!important;background-color:transparent!important;background-image:linear-gradient(45deg,transparent 50%,#64748b 50%),linear-gradient(135deg,#64748b 50%,transparent 50%),radial-gradient(120px 38px at 18% 0%,rgba(255,255,255,.92),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.8),rgba(239,246,255,.64))!important;background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%,0 0,0 0!important;background-size:5px 5px,5px 5px,100% 100%,100% 100%!important;background-repeat:no-repeat!important;border:1px solid rgba(148,163,184,.42)!important;border-radius:10px;box-shadow:inset 0 1px 0 rgba(255,255,255,.98),0 7px 16px -13px rgba(37,99,235,.65)!important;outline:none!important;color-scheme:light}' +
        '#fc-helper-root select:focus{border-color:#2563eb!important;box-shadow:0 0 0 3px rgba(37,99,235,.18),inset 0 1px 0 #fff!important}' +
        '#fc-helper-root.fch-dark .fch-field input,#fc-helper-root.fch-dark .fch-tools input,#fc-helper-root.fch-dark .fch-nir-note{background:linear-gradient(180deg,rgba(39,39,42,.92),rgba(24,24,27,.88))!important;border-color:rgba(255,255,255,.18)!important;color:#fafafa;box-shadow:inset 0 1px 0 rgba(255,255,255,.16)!important}' +
        '#fc-helper-root.fch-dark select,#fc-helper-root.fch-dark select:hover,#fc-helper-root.fch-dark select:focus,#fc-helper-root.fch-dark select:active{background-color:transparent!important;background-image:linear-gradient(45deg,transparent 50%,#cbd5e1 50%),linear-gradient(135deg,#cbd5e1 50%,transparent 50%),radial-gradient(120px 38px at 18% 0%,rgba(255,255,255,.2),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(63,63,70,.72),rgba(39,39,42,.6))!important;border-color:rgba(255,255,255,.2)!important;color:#fafafa!important;color-scheme:dark}' +
        /* Buttons: AI .btn glass family. */
        '#fc-helper-root .fch-btn,#fc-helper-root .fch-icon-btn{border:1px solid rgba(255,255,255,.72)!important;border-radius:9px;box-shadow:inset 0 1px 0 rgba(255,255,255,.72),inset 0 -1px 0 rgba(15,23,42,.16),0 8px 18px -12px rgba(15,23,42,.55)!important;text-shadow:none!important}' +
        '#fc-helper-root .fch-btn:not(.fch-btn-dark):not(.fch-btn-accent):not(.fch-btn-emerald):not(.fch-btn-danger),#fc-helper-root .fch-icon-btn{background:radial-gradient(90px 34px at 50% 0%,rgba(255,255,255,.82),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.72),rgba(226,232,240,.56))!important;color:#1e293b!important}' +
        '#fc-helper-root .fch-btn:not(.fch-btn-dark):not(.fch-btn-accent):not(.fch-btn-emerald):not(.fch-btn-danger):hover,#fc-helper-root .fch-icon-btn:hover{filter:brightness(1.04);border-color:rgba(255,255,255,.95)!important}' +
        '#fc-helper-root .fch-btn-accent{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(96,165,250,.95),rgba(37,99,235,.92))!important;border-color:rgba(255,255,255,.58)!important;color:#fff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.58),inset 0 -1px 0 rgba(30,64,175,.32),0 8px 20px -9px rgba(37,99,235,.85)!important}' +
        '#fc-helper-root .fch-btn-emerald{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(52,211,153,.95),rgba(5,150,105,.92))!important;border-color:rgba(255,255,255,.58)!important;color:#fff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.58),inset 0 -1px 0 rgba(6,95,70,.32),0 8px 20px -9px rgba(5,150,105,.85)!important}' +
        '#fc-helper-root .fch-btn-danger{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(248,113,113,.95),rgba(220,38,38,.92))!important;border-color:rgba(255,255,255,.58)!important;color:#fff!important}' +
        '#fc-helper-root .fch-btn-dark{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.42),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(63,63,70,.96),rgba(9,9,11,.94))!important;color:#fff!important}' +
        '#fc-helper-root .fch-btn:active:not(:disabled),#fc-helper-root .fch-icon-btn:active{transform:scale(.97,.94)}' +
        '#fc-helper-root.fch-dark .fch-btn:not(.fch-btn-dark):not(.fch-btn-accent):not(.fch-btn-emerald):not(.fch-btn-danger),#fc-helper-root.fch-dark .fch-icon-btn{background:radial-gradient(90px 34px at 50% 0%,rgba(255,255,255,.24),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(63,63,70,.7),rgba(39,39,42,.58))!important;border-color:rgba(255,255,255,.2)!important;color:#fafafa!important}' +
        '#fc-helper-root.fch-dark .fch-btn-accent{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(96,165,250,.95),rgba(37,99,235,.92))!important;color:#fff!important}' +
        '#fc-helper-root.fch-dark .fch-btn-emerald{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(52,211,153,.95),rgba(5,150,105,.92))!important;color:#fff!important}' +
        '#fc-helper-root .fch-copy-btn,#fc-helper-root .fch-nir-copy-btn,#fc-helper-root .fch-nir-id{background:radial-gradient(90px 34px at 50% 0%,rgba(255,255,255,.82),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.72),rgba(226,232,240,.56))!important;border:1px solid rgba(255,255,255,.72)!important;color:#1e293b!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.72),0 8px 18px -12px rgba(15,23,42,.55)!important}' +
        '#fc-helper-root .fch-copy-btn.is-copied,#fc-helper-root .fch-nir-copy-btn.is-copied,#fc-helper-root .fch-nir-id.is-copied{background:radial-gradient(90px 34px at 50% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(52,211,153,.95),rgba(5,150,105,.92))!important;color:#fff!important;border-color:rgba(255,255,255,.58)!important}' +
        '#fc-helper-root .fch-popup-id .fch-nir-id{color:#1e40af!important}' +
        /* Row boxes: AI record-card material, no per-row blur. */
        '#fc-helper-root .fch-row-box td{background:linear-gradient(180deg,rgba(255,255,255,.52),rgba(248,250,252,.42))!important;border-top:1px solid rgba(255,255,255,.82);border-bottom:1px solid rgba(255,255,255,.82);box-shadow:inset 0 1px 0 rgba(255,255,255,.9)}' +
        '#fc-helper-root .fch-row-box td:first-child{border-left:1px solid rgba(255,255,255,.82)}' +
        '#fc-helper-root .fch-row-box td:last-child{border-right:1px solid rgba(255,255,255,.82)}' +
        '#fc-helper-root .fch-row-box:hover td{border-color:rgba(255,255,255,.95)}' +
        '#fc-helper-root .fch-row-box.is-selected td{background:linear-gradient(180deg,rgba(219,234,254,.78),rgba(191,219,254,.62))!important;border-color:rgba(59,130,246,.65)}' +
        '#fc-helper-root.fch-dark .fch-row-box td{background:linear-gradient(180deg,rgba(63,63,70,.55),rgba(39,39,42,.45))!important;border-color:rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.16)}' +
        '#fc-helper-root.fch-dark .fch-row-box.is-selected td{background:linear-gradient(180deg,rgba(37,99,235,.5),rgba(29,78,216,.42))!important;border-color:rgba(147,197,253,.6)}' +
        '#fc-helper-root .fch-table thead th{background:transparent;color:#475569}' +
        '#fc-helper-root .fch-row-action{background:transparent!important;border:1px solid transparent!important;box-shadow:none!important}' +
        '#fc-helper-root .fch-row-action:hover{background:linear-gradient(180deg,rgba(255,255,255,.72),rgba(226,232,240,.56))!important;border-color:rgba(255,255,255,.72)!important;color:#1e40af!important}' +
        /* Popup: AI helper-check-result glass + blur. */
        '#fc-helper-root .fch-popup-backdrop{background:rgba(15,23,42,.42);-webkit-backdrop-filter:blur(8px) saturate(150%);backdrop-filter:blur(8px) saturate(150%)}' +
        '#fc-helper-root .fch-popup-box{background:radial-gradient(320px 130px at 4% -55px,rgba(59,130,246,.48),rgba(59,130,246,0) 72%),radial-gradient(300px 130px at 98% -60px,rgba(16,185,129,.4),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(255,255,255,.78),rgba(239,246,255,.68));border:1px solid rgba(255,255,255,.85);border-radius:16px;box-shadow:inset 0 1px 0 rgba(255,255,255,.98),0 24px 60px -24px rgba(15,23,42,.55);-webkit-backdrop-filter:blur(16px) saturate(165%);backdrop-filter:blur(16px) saturate(165%)}' +
        '#fc-helper-root .fch-popup-close{color:#1c3b68}' +
        '#fc-helper-root.fch-dark .fch-popup-box{background:radial-gradient(320px 130px at 4% -55px,rgba(59,130,246,.3),rgba(59,130,246,0) 72%),radial-gradient(300px 130px at 98% -60px,rgba(16,185,129,.24),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(39,39,42,.85),rgba(24,24,27,.8));border-color:rgba(255,255,255,.2)}' +
        '#fc-helper-root.fch-dark .fch-popup-close{color:#f8fafc}' +
        /* Footer: AI bottom-dock glass. */
        '#fc-helper-root .fch-footer{background:radial-gradient(300px 120px at 10% 118%,rgba(59,130,246,.44),rgba(59,130,246,0) 72%),radial-gradient(300px 120px at 92% 118%,rgba(16,185,129,.4),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(255,255,255,.58),rgba(239,246,255,.5));border-top:1px solid rgba(255,255,255,.82);box-shadow:inset 0 1px 0 rgba(255,255,255,.98),0 -16px 38px -20px rgba(37,99,235,.65);-webkit-backdrop-filter:blur(16px) saturate(165%);backdrop-filter:blur(16px) saturate(165%)}' +
        '#fc-helper-root.fch-dark .fch-footer{background:radial-gradient(300px 120px at 10% 118%,rgba(59,130,246,.4),rgba(59,130,246,0) 72%),radial-gradient(300px 120px at 92% 118%,rgba(16,185,129,.36),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(39,39,42,.62),rgba(24,24,27,.54));border-top-color:rgba(255,255,255,.18)}' +
        '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){#fc-helper-root .fch-navbar,#fc-helper-root .fch-footer{background-color:rgba(239,246,255,.96)!important}#fc-helper-root .fch-card,#fc-helper-root .fch-popup-box{background:rgba(255,255,255,.94)!important}#fc-helper-root.fch-dark .fch-card,#fc-helper-root.fch-dark .fch-popup-box{background:rgba(24,24,27,.96)!important}}' +
        '@media (prefers-reduced-transparency:reduce){#fc-helper-root .fch-card,#fc-helper-root .fch-popup-box,#fc-helper-root .fch-footer,#fc-helper-root .fch-navbar,#fc-helper-root .fch-row-box td{background:#fff!important;backdrop-filter:none;-webkit-backdrop-filter:none}#fc-helper-root.fch-dark .fch-card,#fc-helper-root.fch-dark .fch-popup-box,#fc-helper-root.fch-dark .fch-row-box td{background:#18181b!important}}' +
        /* (helper-v68) Previous Helper glass restored (the
           look before the plain redesign): coloured badge /
           severity pills, tinted finding boxes, glass step,
           status pill, score inset — with improved letter
           typography/readability and the professional box
           layout (header/body/inset/row box/popup) kept.
           One-check result always in the popup; full check
           summary only. */
        '#fc-helper-root{font-family:"Hind Siliguri",Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}' +
        '#fc-helper2-panel{font-size:14px;line-height:1.6;color:#172033}' +
        '#fc-helper-root.fch-dark #fc-helper2-panel{color:#f8fafc}' +
        '#fc-helper-root .fch-brand h1{font-size:15.5px;font-weight:800;letter-spacing:-.01em;line-height:1.25}' +
        '#fc-helper-root .fch-brand span{font-size:12px;line-height:1.35}' +
        '#fc-helper-root .fch-card{border-radius:18px}' +
        '#fc-helper-root .fch-card-head,#fc-helper-root .fch-box-head{padding:15px 18px}' +
        '#fc-helper-root .fch-card-head .fch-title,#fc-helper-root .fch-box-head .fch-title{font-size:17.5px;font-weight:800;letter-spacing:-.01em;line-height:1.3}' +
        '#fc-helper-root .fch-box-subtitle{font-size:12.5px;line-height:1.45}' +
        '#fc-helper-root .fch-box-count{font-size:13.5px;font-weight:750}' +
        '#fc-helper-root .fch-box-body{padding:16px 18px 18px}' +
        '#fc-helper-root .fch-step{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;min-width:24px;border-radius:8px;font-size:12px;font-weight:800;color:#fff;background:radial-gradient(20px 10px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(96,165,250,.95),rgba(37,99,235,.92));border:1px solid rgba(255,255,255,.7);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 8px 16px -10px rgba(37,99,235,.8)}' +
        '#fc-helper-root .fch-json-desc{font-size:13px;line-height:1.6}' +
        '#fc-helper-root .fch-field>span,#fc-helper-root .fch-field span{font-size:12px;font-weight:700;letter-spacing:.02em;line-height:1.4}' +
        '#fc-helper-root .fch-field input,#fc-helper-root .fch-field select,#fc-helper-root .fch-tools input,#fc-helper-root .fch-tools select{height:40px;min-height:40px;font-size:14px;line-height:1.45;border-radius:11px}' +
        '#fc-helper-root .fch-btn{font-size:13px;font-weight:700;min-height:38px;padding:8px 13px;border-radius:11px;line-height:1.3}' +
        '#fc-helper-root .fch-btn-xs{font-size:12.5px;min-height:34px;padding:6px 10px}' +
        '#fc-helper-root .fch-problem-summary{font-size:13.5px;line-height:1.65}' +
        '#fc-helper-root .fch-status{font-size:13px;line-height:1.6;padding:10px 13px;border-radius:12px}' +
        '#fc-helper-root .fch-table{font-size:13.5px;line-height:1.5}' +
        '#fc-helper-root .fch-table thead th{font-size:11px;font-weight:800;letter-spacing:.06em}' +
        '#fc-helper-root .fch-applicant-name{font-size:14.5px;font-weight:750;line-height:1.4}' +
        '#fc-helper-root .fch-applicant-meta,#fc-helper-root .fch-applicant-place,#fc-helper-root .fch-row-date,#fc-helper-root .fch-row-note{font-size:12px;line-height:1.5}' +
        '#fc-helper-root .fch-row-box td{padding:14px 12px}' +
        '#fc-helper-root .fch-row-box td:first-child{border-radius:14px 0 0 14px}#fc-helper-root .fch-row-box td:last-child{border-radius:0 14px 14px 0}' +
        /* Previous glass pills, restored. */
        '#fc-helper-root .fch-badge{display:inline-flex;align-items:center;gap:4px;min-height:22px;padding:2px 9px;border-radius:999px;font-size:11.5px;line-height:1.35;font-weight:750;border:1px solid rgba(255,255,255,.72)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 8px 16px -11px rgba(15,23,42,.7)!important;background:radial-gradient(70px 24px at 50% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(100,116,139,.95),rgba(71,85,105,.94))!important;color:#fff!important}' +
        '#fc-helper-root .fch-badge.fch-ok{background:radial-gradient(70px 24px at 50% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%),linear-gradient(180deg,#2563eb,#1d4ed8)!important;color:#fff!important}' +
        '#fc-helper-root .fch-badge.fch-warn{background:radial-gradient(70px 24px at 50% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%),linear-gradient(180deg,#d97706,#b45309)!important;color:#fff!important}' +
        '#fc-helper-root .fch-badge.fch-bad{background:radial-gradient(70px 24px at 50% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%),linear-gradient(180deg,#dc2626,#b91c1c)!important;color:#fff!important}' +
        '#fc-helper-root .fch-badge.fch-info{background:radial-gradient(70px 24px at 50% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%),linear-gradient(180deg,#0284c7,#0369a1)!important;color:#fff!important}' +
        '#fc-helper-root .fch-badge.fch-status-verified{background:radial-gradient(70px 24px at 50% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%),linear-gradient(180deg,#16a34a,#15803d)!important;color:#fff!important}' +
        '#fc-helper-root .fch-plain-status{display:inline-flex;align-items:center;min-height:22px;padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:750;line-height:1.35;text-transform:capitalize;color:#fff;background:radial-gradient(70px 24px at 50% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(100,116,139,.95),rgba(71,85,105,.94));border:1px solid rgba(255,255,255,.72);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 8px 16px -11px rgba(15,23,42,.7)}' +
        '#fc-helper-root .fch-plain-status.fch-status-verified{color:#fff;background:radial-gradient(70px 24px at 50% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%),linear-gradient(180deg,#16a34a,#15803d)}' +
        '#fc-helper-root .fch-plain-status.fch-bad{color:#fff;background:radial-gradient(70px 24px at 50% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%),linear-gradient(180deg,#dc2626,#b91c1c)}' +
        '#fc-helper-root .fch-plain-status.fch-warn{color:#fff;background:radial-gradient(70px 24px at 50% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%),linear-gradient(180deg,#d97706,#b45309)}' +
        '#fc-helper-root .fch-plain-score{display:block;font-size:12.5px;line-height:1.55;font-weight:650;color:#1e3a5f;font-variant-numeric:tabular-nums}' +
        '#fc-helper-root.fch-dark .fch-plain-score{color:#bfdbfe}' +
        '#fc-helper-root .fch-plain-line{font-size:13px;line-height:1.6}' +
        '#fc-helper-root .fch-severity,#fc-helper-root .fch-severity-chip{display:inline-block;padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:800;line-height:1.4;color:#fff!important;border:1px solid rgba(255,255,255,.72)!important;text-shadow:0 1px 2px rgba(15,23,42,.4)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 8px 16px -11px rgba(15,23,42,.7)!important}' +
        '#fc-helper-root .fch-severity-high,#fc-helper-root .fch-severity-chip-high{background:linear-gradient(135deg,rgba(251,113,133,.98),rgba(220,38,38,.96))!important}' +
        '#fc-helper-root .fch-severity-medium,#fc-helper-root .fch-severity-chip-medium{background:linear-gradient(135deg,rgba(251,191,36,.98),rgba(217,119,6,.96))!important}' +
        '#fc-helper-root .fch-severity-low,#fc-helper-root .fch-severity-chip-low{background:linear-gradient(135deg,rgba(52,211,153,.97),rgba(5,150,105,.95))!important}' +
        '#fc-helper-root .fch-severity-advisory{background:linear-gradient(180deg,#64748b,#475569)!important}' +
        /* Result summary row (full/multi check): glass box,
           report itself only in the popup. */
        '#fc-helper-root .fch-result-summary{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:10px;padding:13px 15px;border-radius:14px}' +
        '#fc-helper-root .fch-result-main{display:flex;flex-direction:column;gap:2px;min-width:0}' +
        '#fc-helper-root .fch-result-main b{font-size:14.5px;line-height:1.45}' +
        /* Popup report: previous glass finding boxes + letters. */
        '#fc-helper-root .fch-popup-box{border-radius:20px}' +
        '#fc-helper-root .fch-popup-body{padding:16px 18px 18px}' +
        '#fc-helper-root .fch-popup-score{font-size:13.5px;line-height:1.6;border-radius:13px;padding:12px 15px}' +
        '#fc-helper-root .fch-nir-scores{font-size:14px;line-height:1.6;gap:6px 20px}' +
        '#fc-helper-root .fch-nir-score b{font-size:17px}' +
        '#fc-helper-root .fch-nir-group-title{font-size:14px;font-weight:800;margin-top:14px}' +
        '#fc-helper-root .fch-nir-table{border-collapse:separate;border-spacing:0 8px;font-size:13.5px;line-height:1.6}' +
        '#fc-helper-root .fch-nir-row td{border-top:1px solid rgba(255,255,255,.78);border-bottom:1px solid rgba(255,255,255,.78);padding:11px 10px;box-shadow:inset 0 1px 0 rgba(255,255,255,.75)}' +
        '#fc-helper-root .fch-nir-row td:first-child{border-left:5px solid transparent;border-radius:12px 0 0 12px}' +
        '#fc-helper-root .fch-nir-row td:last-child{border-right:1px solid rgba(255,255,255,.78);border-radius:0 12px 12px 0}' +
        '#fc-helper-root .fch-nir-row.sev-error td{background:linear-gradient(135deg,rgba(255,228,230,.92),rgba(254,205,211,.7))}' +
        '#fc-helper-root .fch-nir-row.sev-error td:first-child{border-left-color:#dc2626}' +
        '#fc-helper-root .fch-nir-row.sev-warning td{background:linear-gradient(135deg,rgba(254,243,199,.94),rgba(253,230,138,.7))}' +
        '#fc-helper-root .fch-nir-row.sev-warning td:first-child{border-left-color:#d97706}' +
        '#fc-helper-root .fch-nir-row.is-selected td{outline:2px solid rgba(37,99,235,.55);outline-offset:-2px}' +
        '#fc-helper-root.fch-dark .fch-nir-row.sev-error td{background:linear-gradient(135deg,rgba(127,29,29,.72),rgba(69,10,10,.62))}' +
        '#fc-helper-root.fch-dark .fch-nir-row.sev-warning td{background:linear-gradient(135deg,rgba(120,53,15,.72),rgba(69,26,3,.62))}' +
        '#fc-helper-root .fch-nir-sev{font-weight:800}' +
        '#fc-helper-root .fch-nir-fix{margin-top:3px;line-height:1.6}' +
        '#fc-helper-root .fch-nir-code{font-size:11px;margin-top:3px}' +
        '#fc-helper-root .fch-nir-empty{font-size:13.5px;line-height:1.6}' +
        '#fc-helper-root .fch-nir-notchecked{font-size:12.5px;line-height:1.6}' +
        '#fc-helper-root .fch-nir-note{font-size:13.5px;line-height:1.6;padding:9px 11px;border-radius:11px}' +
        '#fc-helper-root .fch-nir-copy-btn{font-size:13px;font-weight:750;padding:8px 14px;border-radius:11px}' +
        '#fc-helper-root .fch-nir-id{font-size:12.5px;font-weight:750;padding:4px 10px;border-radius:999px}' +
        '#fc-helper-root .fch-footer{font-size:12px;line-height:1.5}' +
        '@media(max-width:760px){#fc-helper2-panel{font-size:13.5px}#fc-helper-root .fch-applicant-name{font-size:13.5px}#fc-helper-root .fch-applicant-meta,#fc-helper-root .fch-applicant-place,#fc-helper-root .fch-row-date{font-size:11.5px}#fc-helper-root .fch-card-head .fch-title,#fc-helper-root .fch-box-head .fch-title{font-size:16px}#fc-helper-root .fch-box-body{padding:14px}#fc-helper-root .fch-popup-body{padding:14px}#fc-helper-root .fch-action-grid .fch-btn{font-size:12px}}' +
        /* (helper-v69) Vibe match: previous/AI glass exactly.
           Ambient, button colours, typography, spacing, boxes
           and popup use the AI panel tokens; button colours
           restored to previous (accent blue, emerald green,
           danger red, dark, copy dark-slate pill, Check
           JSON/PDF blue, row check blue). This layer is last
           so plain/subtle layers cannot wash it out. */
        '#fc-helper2-panel{background:radial-gradient(520px 260px at 8% -80px,rgba(59,130,246,.58),rgba(59,130,246,0) 70%),radial-gradient(460px 240px at 96% 8%,rgba(16,185,129,.48),rgba(16,185,129,0) 72%),radial-gradient(520px 320px at 50% 108%,rgba(99,102,241,.28),rgba(99,102,241,0) 74%),linear-gradient(180deg,#dbeafe 0%,#eef2ff 190px,#f8fafc 460px,#ecfdf5 100%)!important}' +
        '#fc-helper-root.fch-dark #fc-helper2-panel{background:radial-gradient(520px 260px at 8% -80px,rgba(59,130,246,.38),rgba(59,130,246,0) 70%),radial-gradient(460px 240px at 96% 8%,rgba(16,185,129,.3),rgba(16,185,129,0) 72%),linear-gradient(180deg,#172033 0%,#09090b 420px,#06251d 100%)!important}' +
        '#fc-helper-root .fch-body{background:transparent!important;padding:14px;gap:12px}' +
        '#fc-helper-root.fch-dark .fch-body{background:transparent!important}' +
        '#fc-helper-root .fch-btn:not(.fch-btn-dark):not(.fch-btn-accent):not(.fch-btn-emerald):not(.fch-btn-danger):not(.fch-copy-btn),#fc-helper-root .fch-icon-btn{background:radial-gradient(90px 34px at 50% 0%,rgba(255,255,255,.82),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.72),rgba(226,232,240,.56))!important;color:#1e293b!important;border:1px solid rgba(255,255,255,.72)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.72),inset 0 -1px 0 rgba(15,23,42,.16),0 8px 18px -12px rgba(15,23,42,.55)!important}' +
        '#fc-helper-root .fch-btn-accent{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(96,165,250,.95),rgba(37,99,235,.92))!important;color:#fff!important;border-color:rgba(255,255,255,.58)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.58),inset 0 -1px 0 rgba(30,64,175,.32),0 8px 20px -9px rgba(37,99,235,.85)!important}' +
        '#fc-helper-root .fch-btn-emerald{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(52,211,153,.95),rgba(5,150,105,.92))!important;color:#fff!important;border-color:rgba(255,255,255,.58)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.58),inset 0 -1px 0 rgba(6,95,70,.32),0 8px 20px -9px rgba(5,150,105,.85)!important}' +
        '#fc-helper-root .fch-btn-danger{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(248,113,113,.95),rgba(220,38,38,.92))!important;color:#fff!important;border-color:rgba(255,255,255,.58)!important}' +
        '#fc-helper-root .fch-btn-dark{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.42),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(63,63,70,.96),rgba(9,9,11,.94))!important;color:#fff!important}' +
        '#fc-helper-root button[data-act="check-json"],#fc-helper-root button[data-act="check-pdf"]{background:radial-gradient(120px 42px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(96,165,250,.95),rgba(37,99,235,.92))!important;color:#fff!important;border-color:rgba(255,255,255,.58)!important}' +
        '#fc-helper-root .fch-copy-btn{background:radial-gradient(90px 30px at 35% 0%,rgba(255,255,255,.32),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(71,85,105,.96),rgba(30,41,59,.94))!important;color:#f8fafc!important;border:1px solid rgba(148,163,184,.55)!important;border-radius:999px!important;font-weight:800!important;text-shadow:0 1px 2px rgba(15,23,42,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.34),0 10px 20px -14px rgba(15,23,42,.8)!important}' +
        '#fc-helper-root .fch-copy-btn.is-copied{background:radial-gradient(90px 30px at 35% 0%,rgba(255,255,255,.36),rgba(255,255,255,0) 72%),linear-gradient(180deg,#16a34a,#166534)!important;color:#fff!important;border-color:#14532d!important}' +
        '#fc-helper-root .fch-row-action.is-primary{background:radial-gradient(90px 34px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(96,165,250,.95),rgba(37,99,235,.92))!important;border:1px solid rgba(255,255,255,.58)!important;color:#fff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.58),0 8px 18px -10px rgba(37,99,235,.85)!important}' +
        '#fc-helper-root .fch-row-action:not(.is-primary){background:radial-gradient(90px 34px at 50% 0%,rgba(255,255,255,.82),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.72),rgba(226,232,240,.56))!important;border:1px solid rgba(255,255,255,.72)!important;color:#334155!important}' +
        '#fc-helper-root.fch-dark .fch-btn:not(.fch-btn-dark):not(.fch-btn-accent):not(.fch-btn-emerald):not(.fch-btn-danger):not(.fch-copy-btn),#fc-helper-root.fch-dark .fch-icon-btn,#fc-helper-root.fch-dark .fch-row-action:not(.is-primary){background:radial-gradient(90px 34px at 50% 0%,rgba(255,255,255,.24),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(63,63,70,.7),rgba(39,39,42,.58))!important;border-color:rgba(255,255,255,.2)!important;color:#fafafa!important}' +
        /* Popup readable frosted glass: opaque enough that
           background text never shows through; stronger dim
           + backdrop blur. Icons match AI Feather set: btn
           13px, xs 12px, row/nav 15px, stroke 2, currentColor,
           centred with 6px gap. ID copy button clear. */
        '#fc-helper-root .fch-popup-backdrop{background:rgba(15,23,42,.62)!important;-webkit-backdrop-filter:blur(14px) saturate(150%);backdrop-filter:blur(14px) saturate(150%)}' +
        '#fc-helper-root .fch-popup-box{background:radial-gradient(320px 130px at 4% -55px,rgba(59,130,246,.2),rgba(59,130,246,0) 72%),radial-gradient(300px 130px at 98% -60px,rgba(16,185,129,.18),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(255,255,255,.97),rgba(239,246,255,.95))!important;color:#172033;-webkit-backdrop-filter:blur(20px) saturate(165%);backdrop-filter:blur(20px) saturate(165%)}' +
        '#fc-helper-root.fch-dark .fch-popup-box{background:radial-gradient(320px 130px at 4% -55px,rgba(59,130,246,.22),rgba(59,130,246,0) 72%),radial-gradient(300px 130px at 98% -60px,rgba(16,185,129,.16),rgba(16,185,129,0) 72%),linear-gradient(180deg,rgba(39,39,42,.97),rgba(24,24,27,.96))!important;color:#f8fafc}' +
        '#fc-helper-root .fch-popup-score,#fc-helper-root .fch-nir-note-panel{background:linear-gradient(180deg,rgba(255,255,255,.94),rgba(239,246,255,.92))!important}' +
        '#fc-helper-root.fch-dark .fch-popup-score,#fc-helper-root.fch-dark .fch-nir-note-panel{background:linear-gradient(180deg,rgba(39,39,42,.94),rgba(24,24,27,.92))!important}' +
        '#fc-helper-root .fch-btn .fch-icon{width:13px;height:13px;flex:0 0 13px;display:block}' +
        '#fc-helper-root .fch-btn-xs .fch-icon{width:12px;height:12px;flex-basis:12px}' +
        '#fc-helper-root .fch-row-action .fch-icon,#fc-helper-root .fch-nav-icon .fch-icon{width:15px;height:15px;flex-basis:15px}' +
        '#fc-helper-root .fch-btn,#fc-helper-root .fch-row-action{align-items:center;justify-content:center;gap:6px}' +
        '#fc-helper-root .fch-btn-label{display:inline-flex;align-items:center;line-height:1.3}' +
        '#fc-helper-root .fch-nir-id{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:800;font-variant-numeric:tabular-nums;background:radial-gradient(90px 30px at 35% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(96,165,250,.97),rgba(37,99,235,.95))!important;color:#fff!important;border:1px solid rgba(255,255,255,.65)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 8px 18px -10px rgba(37,99,235,.85)!important;cursor:pointer}' +
        '#fc-helper-root .fch-nir-id .fch-icon{width:13px;height:13px;flex:0 0 13px}' +
        '#fc-helper-root .fch-nir-id.is-draft{background:radial-gradient(90px 30px at 35% 0%,rgba(255,255,255,.82),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.9),rgba(226,232,240,.85))!important;color:#1e293b!important}' +
        '#fc-helper-root .fch-nir-id.is-copied{background:linear-gradient(180deg,#16a34a,#166534)!important;color:#fff!important;border-color:#14532d!important}' +
        /* Compact list rows: scores two lines, no large gaps. */
        '#fc-helper-root .fch-body{padding:10px;gap:8px}' +
        '#fc-helper-root .fch-table{table-layout:fixed;width:100%;border-spacing:0 6px}' +
        '#fc-helper-root .fch-col-select{width:28px}' +
        '#fc-helper-root .fch-col-applicant{width:auto;min-width:0}' +
        '#fc-helper-root .fch-col-status{width:92px}' +
        '#fc-helper-root .fch-col-score{display:table-cell!important;width:188px}' +
        '#fc-helper-root .fch-col-actions{width:150px}' +
        '#fc-helper-root .fch-row-box td{padding:8px 8px;vertical-align:middle}' +
        '#fc-helper-root .fch-applicant-name,#fc-helper-root .fch-applicant-meta,#fc-helper-root .fch-applicant-place,#fc-helper-root .fch-row-note{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.35}' +
        '#fc-helper-root .fch-plain-score{white-space:nowrap;line-height:1.4;font-size:12.5px}' +
        '#fc-helper-root .fch-status-stack{display:flex;flex-direction:column;gap:2px;align-items:flex-start}' +
        '#fc-helper-root .fch-row-actions{display:flex;gap:4px;justify-content:flex-end}' +
        '#fc-helper-root .fch-row-action{width:27px;height:32px;min-height:32px;flex:0 0 27px;padding:0;border-radius:9px}' +
        '#fc-helper-root .fch-nir-id{min-height:28px;padding:4px 9px;font-size:12px}' +
        '@media(max-width:760px){#fc-helper-root .fch-col-status{width:78px}#fc-helper-root .fch-col-score{width:158px}#fc-helper-root .fch-col-actions{width:140px}#fc-helper-root .fch-plain-score{font-size:11.5px}}' +
        '</style>' +
        '<section id="fc-helper2-panel" aria-label="Family Card Helper"></section>';
      document.body.appendChild(root);
      try {
        var shineFrame = 0;
        var shine = function (e) {
          var el = e.target && e.target.closest ? e.target.closest('.fch-navbar,.fch-tabs') : null;
          if (!el || shineFrame) return;
          shineFrame = (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : function (cb) { cb(); return 0; })(function () {
            shineFrame = 0;
            var r = el.getBoundingClientRect();
            if (!r.width || !r.height) return;
            el.style.setProperty('--shine-x', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
            el.style.setProperty('--shine-y', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
          });
        };
        root.addEventListener('pointermove', shine, { passive: true });
        root.addEventListener('change', function (e) { var t = e && e.target; if (t && t.tagName === 'SELECT' && t.blur) t.blur(); });
        root.addEventListener('pointerdown', shine, { passive: true });
        root.addEventListener('pointerup', function (e) {
          shine(e);
          var tabs = e.target && e.target.closest ? e.target.closest('.fch-tabs') : null;
          if (!tabs) return;
          tabs.classList.remove('liquid-jelly');
          void tabs.offsetWidth;
          tabs.classList.add('liquid-jelly');
        }, { passive: true });
      } catch (e) {}
      applyHelperTheme('');
      if (settings().desktopLayout) setDesktopLayout(true);
    }
    function refreshList(opts) {
      opts = opts || {};
      // No application fetch while Helper is closed. Explicit panel
      // actions run while open; website toolbar passes explicit:true.
      if (!helperIsOpen() && !opts.explicit) return Promise.resolve(null);
      var kind = effectiveListKind();
      var key = kind + ':' + helperState.page + ':' + rowsPerPage();
      if (listLoadPromise && listLoadKey === key) return listLoadPromise;
      helperState.listKind = kind; saveSettings({ listKind: kind });
      listLoadKey = key;
      var gen = ++helperState.listGeneration;
      listLoadPromise = (async function () {
        try {
          helperState.progress = 'Loading ' + (LIST_KIND_LABELS[kind] || kind) + ' list…';
          updateProgressText();
          var result = await fetchListPage(kind, helperState.page, rowsPerPage());
          if (gen !== helperState.listGeneration) return helperState.rows;
          helperState.rows = result.rows; helperState.total = result.total;
          helperState.renderLimit = 25;
          helperState.progress = 'Loaded ' + result.rows.length + ' of ' + result.total;
        } catch (e) { helperState.progress = 'List load failed: ' + errorMessage(e, 'unknown error'); }
        // (v34) Opening coalesces shell/list/stored renders into
        // one frame; explicit refresh renders at once as before.
        if (helperIsOpen()) { if (opts.fromOpen) scheduleRenderHelper(); else renderHelper(); }
        // Inline paint only matters on the website list page; avoid a
        // full augment scan after every Helper-open list load.
        if (currentPage().kind === 'list') setTimeout(augmentSiteTable, 0);
        return helperState.rows;
      })().then(function (rows) {
        if (listLoadKey === key) { listLoadPromise = null; listLoadKey = ''; }
        return rows;
      }, function (e) {
        if (listLoadKey === key) { listLoadPromise = null; listLoadKey = ''; }
        throw e;
      });
      return listLoadPromise;
    }
    function selectedRows() {
      return helperState.rows.filter(function (r) { return helperState.selected[r.key]; });
    }
    function ageChip(row) {
      var d = new Date(row.updated || row.date);
      if (isNaN(d)) return '';
      var days = Math.floor((Date.now() - d.getTime()) / 86400000);
      var cls = days >= 7 ? 'fch-age-old' : days >= 3 ? 'fch-age-mid' : '';
      return '<span class="fch-age-text ' + cls + '">' + days
        + (days >= 3 ? 'd old' : 'd') + '</span>';
    }

    function photoBadges(audit) {
      var p = audit && audit.photos || {};
      function item(label, ok) {
        return label + ': ' + (ok ? 'আছে' : 'নেই');
      }
      if (!p.known) return 'ফর্মের ছবি রপ্তানিতে নেই · উৎস ছবি '
        + Number(p.sourceImages || 0) + ' · NID আপলোড '
        + Number(p.nidUploads || 0);
      return item('আবেদনকারীর ছবি', p.applicant) + ' · '
        + item('স্বাক্ষর', p.signature) + ' · '
        + item('বাড়ির ছবি', p.house) + ' · NID আপলোড '
        + Number(p.nidUploads || 0);
    }
    function auditTitle(a) {
      var name = a && a.summary && String(a.summary.headName || '').trim();
      if (name && name !== 'Official PDF') return name;
      return String((a && a.label) || 'Application');
    }
    function auditIdLabel(a) {
      var id = nirikkhaIds491(a || {}).applicationId;
      return id ? 'Application ID: ' + id : '';
    }
    function jsonCheckHtml() {
      var audits = helperState.jsonAudits || [], errors = helperState.jsonErrors || [], dups = helperState.jsonDuplicates || [];
      var pdfAudits = helperState.pdfAudits || [], pdfErrors = helperState.pdfErrors || [];
      return '<section class="fch-card fch-json-card"><div class="fch-card-head"><div class="fch-title-group">' +
         '<span class="fch-step">✓</span><h2 class="fch-title">Check JSON / PDF</h2></div>' +
         '<span class="fch-plain-line">' + audits.length + ' JSON · ' + pdfAudits.length + ' PDF checked</span></div>' +
        '<p class="fch-json-desc" style="margin:0 0 9px;color:var(--fch-sub)">Select exported Family Card JSON or official website PDF files. This only checks them — it never imports or overwrites the current panel family. PDF.js reads every page, text position and image, runs the full Bangla audit, and compares field-by-field with checked JSON/current family.</p>' +
         '<div class="fch-tools"><button class="fch-btn fch-btn-accent" data-act="check-json" title="Check JSON" aria-label="Check JSON">' + fchLabel('file', 'Check JSON') + '</button>' +
        '<button class="fch-btn fch-btn-emerald" data-act="check-pdf" title="Check PDF" aria-label="Check PDF">' + fchLabel('pdf', 'Check PDF') + '</button>' +
        '<input type="file" data-json-input accept=".json,application/json" multiple hidden>' +
        '<input type="file" data-pdf-input accept=".pdf,application/pdf" multiple hidden>' +
        (audits.length || errors.length || pdfAudits.length || pdfErrors.length ? '<button class="fch-btn fch-btn-xs" data-act="clear-json" title="Clear results" aria-label="Clear results">' + fchLabel('trash', 'Clear results') + '</button>' : '') +
        '</div>' +
        (helperState.jsonProgress ? '<div class="fch-status" role="status" style="margin-top:9px">' + esc(helperState.jsonProgress) + '</div>' : '') +
        (dups.length ? '<div class="fch-json-result"><div class="fch-nir-sev sev-error">একাধিক ফাইলে একই তথ্য: ' + dups.length + '</div><ul class="fch-plain-list">' +
          dups.map(function (d) { return '<li>' + esc(d.message) + '</li>'; }).join('') + '</ul></div>' : '') +
        batchAnalyticsHtml(audits.concat(pdfAudits)) +
        errors.map(function (e) {
          return '<div class="fch-json-result"><span class="fch-nir-sev sev-error">Could not check</span> <b>' + esc(e.name) + '</b><div>' + esc(e.message) + '</div></div>';
        }).join('') +
        audits.map(function (a, auditIndex) {
          return resultSummaryHtml497(a, 'json', auditIndex);
        }).join('') +
        (helperState.pdfProgress ? '<div class="fch-status" role="status" style="margin-top:9px">' + esc(helperState.pdfProgress) + '</div>' : '') +
        pdfErrors.map(function (e) {
          return '<div class="fch-json-result"><span class="fch-nir-sev sev-error">Could not check PDF</span> <b>' + esc(e.name) + '</b><div>' + esc(e.message) + '</div></div>';
        }).join('') +
        pdfAudits.map(function (a, auditIndex) {
          return resultSummaryHtml497(a, 'pdf', auditIndex);
        }).join('') +
        '</section>';
    }
    // (helper-v68) One-check result summary row: the full
    // report never renders inline; it opens in the popup.
    // Multi-file / full check = these summaries only.
    function resultSummaryHtml497(a, kind, auditIndex) {
      var wrong = nirikkhaWrongFindings491(a);
      var err = wrong.filter(function (f) {
        return f.severity === 'high';
      }).length;
      var calc = a && a.pmtCalculated;
      var server = a && a.serverScore != null ? a.serverScore
        : (calc && calc.serverScore != null ? calc.serverScore : null);
      return '<div class="fch-json-result fch-result-summary">'
        + '<div class="fch-result-main"><b>খানা নিরীক্ষা — '
        + esc(auditTitle(a)) + '</b>'
        + '<span class="fch-plain-line">সদস্য: '
        + esc(a.summary ? a.summary.memberCount : 0)
        + (a.label && a.label !== auditTitle(a)
          ? ' · ' + esc(a.label) : '')
        + ' · PMT স্কোর (হিসাব করা): '
        + (calc && calc.available ? esc(calc.score) : '—')
        + (server == null ? '' : ' · সার্ভার স্কোর: ' + esc(server))
        + ' · নিরীক্ষা স্কোর: ' + esc(a.score) + '/100'
        + ' · ত্রুটি ' + err + ' · সতর্কতা ' + (wrong.length - err)
        + '</span></div>'
        + '<button type="button" class="fch-btn fch-btn-accent" '
        + 'data-open-result="' + kind + ':' + auditIndex
        + '">রিপোর্ট দেখুন</button></div>';
    }
    function openResultPopup497(kind, auditIndex) {
      var audit = kind === 'pdf'
        ? (helperState.pdfAudits || [])[auditIndex]
        : (helperState.jsonAudits || [])[auditIndex];
      if (!audit) return;
      helperState.lastAudit = audit;
      helperState.lastPayload = kind === 'pdf'
        ? (helperState.pdfPayloads || [])[auditIndex] || null
        : (helperState.jsonPayloads || [])[auditIndex] || null;
      helperState.popupKey = audit.key;
      renderHelper();
    }
    function popupAuditHtml492() {
      var key = helperState.popupKey;
      var audit = helperState.lastAudit;
      if (!key || !audit || audit.key !== key) return '';
      var row = helperState.rows.find(function (r) { return r.key === key; });
      var ids = nirikkhaIds491(row ? Object.assign({}, audit, {
        familyId: audit.familyId || row.familyId || '',
        applicationId: audit.applicationId || row.applicationId || '',
        draftId: audit.draftId || row.draftId || '',
        previewId: audit.previewId || row.previewId || '',
        recordId: audit.recordId || row.recordId || ''
      }) : audit);
      var idHtml = ids.applicationId
        ? '<button type="button" class="fch-nir-id" data-nir-copy-id="'
          + esc(ids.applicationId) + '" title="আবেদন আইডি কপি করুন" aria-label="আবেদন আইডি কপি করুন"><span>আবেদন আইডি: '
          + esc(ids.applicationId) + '</span>' + fchIcon('copy') + '</button>'
        : (ids.draftId
          ? '<button type="button" class="fch-nir-id is-draft" data-nir-copy-id="'
            + esc(ids.draftId) + '" title="খসড়া আইডি কপি করুন" aria-label="খসড়া আইডি কপি করুন"><span>খসড়া আইডি: '
            + esc(ids.draftId) + '</span>' + fchIcon('copy') + '</button>' : '');
      return '<div class="fch-popup-backdrop" data-popup-backdrop="1">'
        + '<section class="fch-popup-box" role="dialog" aria-modal="true" '
        + 'aria-label="খানা নিরীক্ষা">'
        + '<div class="fch-box-head fch-popup-head"><div class="fch-title-group">'
        + '<h2 class="fch-title">খানা নিরীক্ষা — ' + esc(auditTitle(audit)) + '</h2>'
        + (idHtml ? '<span class="fch-popup-id">' + idHtml + '</span>' : '')
        + '</div><button type="button" class="fch-popup-close" '
        + 'data-act="close-popup" aria-label="বন্ধ করুন">×</button></div>'
        + '<div class="fch-popup-body">'
        + '<div class="fch-popup-score">'
        + '<span>সদস্য: ' + esc(audit.summary ? audit.summary.memberCount : 0) + '</span>'
        + (row && row.status ? '<span>' + esc(row.status) + '</span>' : '')
        + (!row && audit.label && audit.label !== auditTitle(audit)
          ? '<span>' + esc(audit.label) + '</span>' : '')
        + '</div>'
        + (!row && audit.source === 'pdf' && audit.pdf
          ? '<p class="fch-plain-line">Pages: '
            + Number(audit.pdf.pages || 0)
            + ' · লেখা: ' + (audit.pdf.textAvailable ? 'আছে' : 'নেই')
            + ' · ছবি: ' + Number(audit.pdf.images || 0)
            + ' · অংশ: '
            + esc((audit.pdf.sections || []).join(', ') || 'চেনা যায়নি')
            + ' · JSON পার্থক্য: '
            + Number(audit.pdf.comparisonCount || 0) + '</p>'
          : (!row ? '<p class="fch-plain-line">'
            + photoBadges(audit) + '</p>' : ''))
        + auditFindingsHtml(audit, row
          ? { key: 'list:' + key, popup: true, rowKey: key }
          : { key: 'popup:' + key, popup: true })
        + '<div class="fch-tools fch-popup-tools">'
        + (row
          ? '<button class="fch-btn fch-btn-xs" data-act="recheck-popup">আবার যাচাই</button>'
          : '')
        + '<button class="fch-btn fch-btn-xs" data-act="print-audit">'
        + fchLabel('print', 'নিরীক্ষা ছাপুন') + '</button>'
        + (helperState.lastPayload
          ? '<button class="fch-btn fch-btn-xs" data-act="print-field-form">'
            + fchLabel('print', 'মাঠ যাচাই ফর্ম') + '</button>' : '')
        + '<button class="fch-btn fch-btn-xs" data-act="close-popup">বন্ধ করুন</button>'
        + '</div></div></section></div>';
    }
    async function openOneCheck492(row, forceRecheck) {
      if (!row) return;
      var stored = helperState.audits[row.key];
      if (stored && !forceRecheck) {
        helperState.lastAudit = {
          key: stored.key, id: stored.id, familyId: stored.familyId || '', applicationId: stored.applicationId || '', draftId: stored.draftId || '', previewId: stored.previewId || '', recordId: stored.recordId || '', score: stored.score,
          serverScore: stored.serverScore == null ? null : stored.serverScore,
          serverScorePath: stored.serverScorePath || '',
          pmtCalculated: stored.pmtCalculated || null,
          counts: stored.counts || { high: 0, medium: 0, low: 0 },
          findings: stored.topFindings || [],
          advisories: stored.advisories || [],
          notChecked: stored.notChecked || [],
          batchSignals: stored.batchSignals || {},
          problemIndex: stored.problemIndex || null,
          summary: stored.summary || { headName: row.name, memberCount: 0 }
        };
        helperState.popupKey = row.key;
        renderHelper();
        return;
      }
      await batchCheck([row], 'Checking');
      // Any score opens the popup, including below 100.
      if (helperState.audits[row.key]) {
        helperState.popupKey = row.key;
        renderHelper();
      }
    }
    function renderHelper() {
      var panel = document.getElementById('fc-helper2-panel');
      if (!panel || !panel.classList.contains('open')) return;
      // Bulk/full check calls renderHelper() for every progress
      // update; rebuilding the navbar each time remounts the
      // AI|Helper switch and replays its droplet transition, which
      // reads as flicker. Keep the existing navbar node and only
      // refresh its page label below.
      var oldNavbar = panel.querySelector('.fch-navbar');
      // (v34) Preserve scroll + focus across the full rebuild:
      // replacing .fch-body reset scrollTop to 0 on every render,
      // which read as "cannot scroll" during load/bulk updates.
      var oldBody = panel.querySelector('.fch-body');
      var savedScrollTop = oldBody ? oldBody.scrollTop : 0;
      var activeEl = document.activeElement;
      var focusSelector = null, focusSelStart = null, focusSelEnd = null;
      if (activeEl && activeEl !== document.body && panel.contains(activeEl)) {
        var attrs = ['data-f', 'data-act', 'data-sel', 'data-check', 'data-note', 'data-profile', 'data-pdf', 'data-field-form-row', 'data-field-form-json', 'data-field-form-pdf', 'data-nir-note'];
        for (var ai = 0; ai < attrs.length; ai++) {
          var av = activeEl.getAttribute && activeEl.getAttribute(attrs[ai]);
          if (av) { focusSelector = '[' + attrs[ai] + '="' + String(av).replace(/"/g, '') + '"]'; break; }
        }
        try { focusSelStart = activeEl.selectionStart; focusSelEnd = activeEl.selectionEnd; } catch (e) {}
      }
      var page = currentPage();
      var rows = visibleRows();
      var probCounts492 = problemCounts492(helperState.rows);
      var probActive492 = problemFilterActive492();
      var probLabel492 = problemFilterLabel492();
      var displayRows = rows.slice(0, Math.max(10, Number(helperState.renderLimit) || 25));
      var dup = findCrossDuplicates(rows.map(function (r) { return helperState.audits[r.key]; }).filter(Boolean));
      var audit = helperState.lastAudit;
      var pageLabel = page.listKind || page.kind;
      panel.innerHTML =
        '<nav class="fch-navbar"><div class="fch-brand"><div class="fch-logo">FC</div>' +
        '<div><h1>Family Card Pro</h1><span>Helper · ' + esc(pageLabel) + '</span></div></div>' +
        '<div class="fch-nav-right"><div class="fch-tabs" data-mode="helper" role="tablist"><span class="fch-tab-droplet" aria-hidden="true"></span>' +
        '<button type="button" class="fch-tab" data-act="ai" role="tab" aria-selected="false">AI</button>' +
        '<button type="button" class="fch-tab active" role="tab" aria-selected="true">Helper</button></div>' +
        '<span class="fch-conn"><span class="fch-dot"></span>' + esc(pageLabel) + '</span>' +
        '<button type="button" class="fch-icon-btn fch-nav-icon" data-act="helper-update" title="Update" aria-label="Check for updates">' + fchIcon('refresh') + '</button>' +
        '<button type="button" class="fch-icon-btn fch-nav-icon" data-act="theme-toggle" title="Dark mode" aria-label="Dark mode" aria-pressed="false">' + fchIcon(currentHelperTheme() === 'dark' ? 'sun' : 'moon') + '</button>' +
        '<button type="button" class="fch-icon-btn" data-act="close" title="Close" aria-label="Close Helper">×</button></div>' +
        '<div class="fch-update-status" role="status" aria-live="polite" hidden></div></nav>' +
        '<div class="fch-body">' + jsonCheckHtml() +
        '<section class="fch-card fch-list-card fch-box"><div class="fch-card-head fch-box-head"><div class="fch-title-group">' +
        '<h2 class="fch-title">তালিকা সহায়ক</h2><span class="fch-box-subtitle">' + esc(LIST_KIND_LABELS[effectiveListKind()] || effectiveListKind()) + '</span></div>' +
        '<span class="fch-box-count">লোড ' + helperState.rows.length + '/' + helperState.total + '</span></div>' +
        '<div class="fch-box-body">' +
        '<div class="fch-filter-grid">' +
        '<label class="fch-field"><span>List</span><select data-f="listKind" aria-label="List type">' + Object.keys(LIST_KIND_LABELS).map(function (k) { return '<option value="' + k + '"' + (effectiveListKind() === k ? ' selected' : '') + '>' + LIST_KIND_LABELS[k] + '</option>'; }).join('') + '</select></label>' +
        '<label class="fch-field fch-field-wide"><span>Search</span><input data-f="query" type="search" autocomplete="off" placeholder="Name, member, ID or mobile" value="' + esc(helperState.query) + '"></label>' +
        '<label class="fch-field"><span>Status</span><select data-f="status" aria-label="Status">' + [['all','All statuses'],['unverified','Unverified'],['verified','Verified'],['rejected','Rejected'],['checked','Checked'],['unchecked','Unchecked'],['permanent','Permanent']].map(function (st) { return '<option ' + (helperState.status === st[0] ? 'selected' : '') + ' value="' + st[0] + '">' + st[1] + '</option>'; }).join('') + '</select></label>' +
        '<label class="fch-field"><span>Tag</span><input data-f="tag" autocomplete="off" placeholder="e.g. urgent" value="' + esc(helperState.tag) + '"></label>' +
        '<label class="fch-field"><span>From date</span><input data-f="dateFrom" type="date" aria-label="From date" value="' + esc(helperState.dateFrom) + '"></label>' +
        '<label class="fch-field"><span>To date</span><input data-f="dateTo" type="date" aria-label="To date" value="' + esc(helperState.dateTo) + '"></label>' +
        '<label class="fch-field"><span>Sort by</span><select data-f="sort" aria-label="Sort by"><option value="default">Default order</option><option value="name" ' + (helperState.sort === 'name' ? 'selected' : '') + '>Name A–Z</option><option value="date" ' + (helperState.sort === 'date' ? 'selected' : '') + '>Newest date</option><option value="score" ' + (helperState.sort === 'score' ? 'selected' : '') + '>Audit score</option><option value="server-score" ' + (helperState.sort === 'server-score' ? 'selected' : '') + '>PMT Score (Server Score) ↑ Lowest first</option><option value="server-score-desc" ' + (helperState.sort === 'server-score-desc' ? 'selected' : '') + '>PMT Score (Server Score) ↓ Highest first</option></select></label>' +
        '<label class="fch-field fch-rows-field"><span>Rows per page</span><select data-f="rowsPerPage" aria-label="Rows per page">' + [10,20,50,100].map(function (n) { return '<option value="' + n + '" ' + (rowsPerPage() === n ? 'selected' : '') + '>' + n + ' rows</option>'; }).join('') + '</select></label>' +
        '</div>' +
        '<div class="fch-problem-filter"><div class="fch-filter-grid">' +
        '<label class="fch-field"><span>সমস্যার ধরন</span><select data-f="problemType" aria-label="সমস্যার ধরন">' +
        '<option value="all"' + (helperState.problemType === 'all' ? ' selected' : '') + '>সব ধরন</option>' +
        PROBLEM_TYPES492.filter(function (t) { return probCounts492.types[t] || helperState.problemType === t; }).map(function (t) {
          return '<option value="' + esc(t) + '"' + (helperState.problemType === t ? ' selected' : '') + '>' + esc(t) + ' (' + (probCounts492.types[t] || 0) + ')</option>';
        }).join('') + '</select></label>' +
        '<label class="fch-field"><span>গুরুত্ব</span><select data-f="problemSeverity" aria-label="গুরুত্ব">' +
        [['all', 'সব'], ['errors', 'ত্রুটি আছে (' + probCounts492.errors + ')'], ['warnings-only', 'শুধু সতর্কতা (' + probCounts492.warningsOnly + ')'], ['none', 'কোনো সমস্যা নেই (' + probCounts492.none + ')']].map(function (o) {
          return '<option value="' + o[0] + '"' + (helperState.problemSeverity === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
        }).join('') + '</select></label>' +
        '<label class="fch-field"><span>স্কোর</span><select data-f="problemScore" aria-label="স্কোর">' +
        [['all', 'সব স্কোর'], ['100', '১০০ (' + probCounts492.scores['100'] + ')'], ['90-99', '৯০–৯৯ (' + probCounts492.scores['90-99'] + ')'], ['80-89', '৮০–৮৯ (' + probCounts492.scores['80-89'] + ')'], ['below-80', '৮০-এর নিচে (' + probCounts492.scores['below-80'] + ')'], ['unchecked', 'যাচাই হয়নি (' + probCounts492.scores.unchecked + ')']].map(function (o) {
          return '<option value="' + o[0] + '"' + (helperState.problemScore === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
        }).join('') + '</select></label></div>' +
        '<div class="fch-problem-summary">' +
        esc(LIST_KIND_LABELS[effectiveListKind()] || effectiveListKind()) +
        ' · লোড হয়েছে ' + helperState.rows.length + '/' + helperState.total +
        ' · যাচাই হয়েছে ' + probCounts492.checked +
        ' · যাচাই হয়নি ' + probCounts492.unchecked +
        (probActive492
          ? '<br>ফিল্টার: ' + esc(probLabel492) + ' — ' + rows.length
            + 'টি আবেদন · নির্বাচিত ' + selectedRows().length + 'টি '
            + '<button type="button" class="fch-btn fch-btn-xs" data-act="clear-problem-filter">ফিল্টার মুছুন</button>'
          : '') +
        '</div></div><div class="fch-action-grid">' +
        '<button class="fch-btn fch-btn-xs" data-act="refresh">' + fchLabel('refresh', 'Refresh list') + '</button><button class="fch-btn fch-btn-xs" data-act="whole">' + fchLabel('search', 'Whole-list search') + '</button>' +
        '<button class="fch-btn fch-btn-xs fch-btn-accent" data-act="check-selected">' + fchLabel('check', 'Check selected') + '</button><button class="fch-btn fch-btn-xs fch-btn-accent" data-act="check-page">' + fchLabel('check', 'Check this page') + '</button>' +
        '<button class="fch-btn fch-btn-xs fch-btn-emerald" data-act="unchecked-all">' + fchLabel('list', 'Unchecked all') + '</button><button class="fch-btn fch-btn-xs" data-act="recheck-all">' + fchLabel('refresh', 'Recheck all') + '</button>' +
        '<button class="fch-btn fch-btn-xs fch-btn-danger" data-act="stop">' + fchLabel('stop', 'Stop') + '</button><button class="fch-btn fch-btn-xs fch-copy-btn" data-act="copy-ids">' + fchLabel('copy', 'Copy IDs') + '</button><button class="fch-btn fch-btn-xs fch-copy-btn" data-act="copy-nid">' + fchLabel('copy', 'Copy NID/BRN') + '</button>' +
        '<button class="fch-btn fch-btn-xs" data-act="csv">' + fchLabel('download', 'CSV') + '</button><button class="fch-btn fch-btn-xs" data-act="excel">' + fchLabel('download', 'Excel') + '</button><button class="fch-btn fch-btn-xs" data-act="save-zip" title="Save official PDFs as ZIP" aria-label="Save official PDFs as ZIP">' + fchLabel('download', 'Save ZIP') + '</button><button class="fch-btn fch-btn-xs" data-act="print">' + fchLabel('print', 'Print field list') + '</button>' +
        '<button class="fch-btn fch-btn-xs" data-act="desktop">' + fchLabel('desktop', 'Desktop layout') + '</button><button class="fch-btn fch-btn-xs" data-act="inline-toggle" title="Toggle inline rows" aria-label="Toggle inline rows">' + fchLabel('list', 'Inline rows: ' + (inlineEnabled() ? 'On' : 'Off')) + '</button><button class="fch-btn fch-btn-xs" data-act="clear">' + fchLabel('trash', 'Clear Helper Data') + '</button>' +
        '</div></div></section>' +
        '<div class="fch-status fch-list-status" role="status">' + esc(helperState.progress || 'Ready') + ' · Showing ' + rows.length + '/' + helperState.rows.length + ' loaded, total ' + helperState.total + '. Selected ' + selectedRows().length + '.</div>' +
        (dup.length ? '<section class="fch-card"><div class="fch-nir-sev sev-error">একাধিক ফাইলে একই তথ্য: ' + dup.length + '</div><ul class="fch-plain-list">' + dup.slice(0, 20).map(function (d) { return '<li>' + esc(d.message) + '</li>'; }).join('') + '</ul></section>' : '') +
        batchAnalyticsHtml(Object.keys(helperState.audits || {}).map(function (k) { return helperState.audits[k]; })) +
        '<details class="fch-card fch-applications-card"' + ((page.kind === 'list' && document.querySelector('[data-fch2-toolbar]')) ? '' : ' open') + '><summary class="fch-card-head" style="cursor:pointer"><span class="fch-title-group">' +
        '<span class="fch-step">2</span><span class="fch-title">Applications</span></span>' +
        '<span class="fch-plain-line">' + rows.length + 'টি আবেদন · নির্বাচিত ' + selectedRows().length + 'টি · ' + esc(LIST_KIND_LABELS[effectiveListKind()] || effectiveListKind()) + '</span></summary>' +
        '<div class="fch-select-bar"><button type="button" class="fch-btn fch-btn-xs" data-act="select-filtered">সব নির্বাচন করুন (ফিল্টারের) · ' + rows.length + 'টি</button>' +
        '<button type="button" class="fch-btn fch-btn-xs" data-act="clear-selection">নির্বাচন মুছুন</button></div>' +
        (rows.length ? '' : '<div class="fch-nir-empty">এই ফিল্টারে কোনো আবেদন নেই। '
          + (probActive492 ? '<button type="button" class="fch-btn fch-btn-xs" data-act="clear-problem-filter">ফিল্টার মুছুন</button>' : '')
          + '</div>') +
        '<div class="fch-table-wrap"><table class="fch-table"><thead><tr><th class="fch-col-select" aria-label="Select"></th><th class="fch-col-applicant">Applicant</th><th class="fch-col-status">Status</th><th class="fch-col-score">Audit</th><th class="fch-col-actions">Actions</th></tr></thead><tbody>' +
        displayRows.map(function (r) {
          var a = helperState.audits[r.key], n = helperState.notes[r.key] || {};
          // Exact saved-audit values only: no row/recalculated
          // score may differ from main Helper saved audit.
          var idx498 = a ? problemIndex492(a) : null;
          var err491 = idx498 ? Number(idx498.errors) || 0 : 0;
          var warn491 = idx498 ? Number(idx498.warnings) || 0 : 0;
          var calc496 = a ? (a.pmtCalculated || null) : null;
          var server496 = a && a.serverScore != null ? a.serverScore
            : (calc496 && calc496.serverScore != null
              ? calc496.serverScore : null);
          var badge = a
            ? '<span class="fch-plain-score" title="'
              + esc(pmtCalculatedText(calc496)) + '">PMT: '
              + (calc496 && calc496.available
                ? esc(calc496.score) + (calc496.match ? ' ✓' : '')
                : '—')
              + (server496 == null ? ''
                : ' · সার্ভার: ' + esc(server496)) + '</span>'
              + '<span class="fch-plain-score">নিরীক্ষা: '
              + a.score + '/100 · ত্রুটি ' + err491
              + ' · সতর্কতা ' + warn491 + '</span>'
            : '<span class="fch-plain-score">যাচাই হয়নি</span>';
          var statusBadge = statusBadgeClass(r.status);
          var place = [r.village, r.ward].filter(Boolean).join(' · ');
          var noteText = [(n.mark || ''), (n.tags || []).join(',')].filter(Boolean).join(' ');
          var rowIds492 = nirikkhaIds491(r);
          var rowIdHtml492 = rowIds492.applicationId
            ? '<button type="button" class="fch-nir-id" data-row-copy-id="' + esc(rowIds492.applicationId) + '" title="আবেদন আইডি কপি করুন" aria-label="আবেদন আইডি কপি করুন"><span>আবেদন আইডি: ' + esc(rowIds492.applicationId) + '</span>' + fchIcon('copy') + '</button>'
            : (rowIds492.draftId
              ? '<button type="button" class="fch-nir-id is-draft" data-row-copy-id="' + esc(rowIds492.draftId) + '" title="খসড়া আইডি কপি করুন" aria-label="খসড়া আইডি কপি করুন"><span>খসড়া আইডি: ' + esc(rowIds492.draftId) + '</span>' + fchIcon('copy') + '</button>'
              : '');
          var probIdx492 = a ? problemIndex492(a) : null;
          var matchedLine492 = '';
          if (probActive492 && probIdx492) {
            if (helperState.problemType !== 'all' && probIdx492.types[helperState.problemType]) {
              matchedLine492 = helperState.problemType + ': ' + probIdx492.types[helperState.problemType] + 'টি সমস্যা';
            } else if (helperState.problemSeverity === 'errors' && probIdx492.errors) {
              matchedLine492 = 'ত্রুটি: ' + probIdx492.errors + 'টি';
            } else if (helperState.problemSeverity === 'warnings-only' && probIdx492.warnings) {
              matchedLine492 = 'সতর্কতা: ' + probIdx492.warnings + 'টি';
            }
          }
          return '<tr class="fch-row-box' + (helperState.selected[r.key] ? ' is-selected' : '') + '"><td class="fch-col-select"><input type="checkbox" aria-label="Select application" data-sel="' + esc(r.key) + '" ' + (helperState.selected[r.key] ? 'checked' : '') + '></td>' +
            '<td class="fch-col-applicant"><span class="fch-applicant-name">' + esc(r.name) + '</span><span class="fch-applicant-meta">' + esc(r.mobile + ' ' + r.nid) + '</span>' +
            ((place || r.members) ? '<span class="fch-applicant-place">' + esc([place, r.members ? 'সদস্য: ' + r.members : ''].filter(Boolean).join(' · ')) + '</span>' : '') +
            (rowIdHtml492 ? '<span class="fch-row-id">' + rowIdHtml492 + '</span>' : '') +
            (n.note ? '<span class="fch-row-note">নোট: ' + esc(n.note) + '</span>' : '') +
            (noteText ? '<span class="fch-row-note">' + esc(noteText) + '</span>' : '') +
            (matchedLine492 ? '<span class="fch-matched-problem">' + esc(matchedLine492) + '</span>' : '') + '</td>' +
            '<td class="fch-col-status"><span class="fch-status-stack"><span class="fch-plain-status ' + statusBadge + '">' + esc(r.status || 'unknown') + '</span>' +
            '<span class="fch-row-date">' + esc(String(r.date).slice(0, 10)) + '</span><span class="fch-age-chip">' + ageChip(r) + '</span>' +
            (r.progress !== '' && r.progress != null ? '<span class="fch-plain-score">' + esc(r.progress) + '%</span>' : '') +
            '</span></td>' +
            '<td class="fch-col-score"><button type="button" class="fch-score-open" data-open-audit="' + esc(r.key) + '" title="খানা নিরীক্ষা দেখুন" aria-label="খানা নিরীক্ষা দেখুন">' + badge + '</button></td>' +
            '<td class="fch-col-actions"><div class="fch-row-actions" role="group" aria-label="Application actions">' +
            '<button type="button" class="fch-btn fch-row-action is-primary" data-check="' + esc(r.key) + '" title="Check" aria-label="Check application">' + fchIcon('check') + '</button>' +
            '<button type="button" class="fch-btn fch-row-action" data-note="' + esc(r.key) + '" title="Note" aria-label="Edit note and tags">' + fchIcon('note') + '</button>' +
            '<button type="button" class="fch-btn fch-row-action" data-profile="' + esc(r.key) + '" aria-label="Open profile"' + ((profilePath(r) || r.kind === 'migration-drafts') ? ' title="Profile"' : ' disabled title="Profile not available for this list type"') + '>' + fchIcon('profile') + '</button>' +
            '<button type="button" class="fch-btn fch-row-action" data-field-form-row="' + esc(r.key) + '" title="Field verification form" aria-label="Print field verification form">' + fchIcon('print') + '</button>' +
            '<button type="button" class="fch-btn fch-row-action" data-pdf="' + esc(r.key) + '" aria-label="Open official PDF"' + (pdfEndpoint(r) ? ' title="PDF"' : ' disabled title="Official PDF not available for this list type"') + '>' + fchIcon('pdf') + '</button>' +
            '</div></td></tr>';
        }).join('') + '</tbody></table></div>' +
        (rows.length > displayRows.length ? '<div class="fch-tools" style="padding:8px 12px"><button type="button" class="fch-btn fch-btn-xs" data-act="show-more-rows">Show more applications (' + displayRows.length + '/' + rows.length + ')</button></div>' : '') +
        '</details>' +
        popupAuditHtml492() +
        '</div><footer class="fch-footer"><div class="fch-credit">Made with <span class="heart-beat">❤️</span> by <a href="https://www.facebook.com/ARAtik169" target="_blank" rel="noopener noreferrer">Atik Hasan</a></div></footer>';
      if (oldNavbar) {
        var newNavbar = panel.querySelector('.fch-navbar');
        if (newNavbar && newNavbar !== oldNavbar) newNavbar.replaceWith(oldNavbar);
        var brandLabel = oldNavbar.querySelector('.fch-brand span');
        if (brandLabel) brandLabel.textContent = 'Helper · ' + pageLabel;
        var conn = oldNavbar.querySelector('.fch-conn');
        if (conn && conn.lastChild && conn.lastChild.nodeType === 3) conn.lastChild.textContent = pageLabel;
      }
      syncHelperNavControls();
      var newBody = panel.querySelector('.fch-body');
      if (newBody && savedScrollTop) newBody.scrollTop = savedScrollTop;
      if (focusSelector) {
        var focusEl = panel.querySelector(focusSelector);
        if (focusEl && document.activeElement !== focusEl) {
          try { focusEl.focus({ preventScroll: true }); } catch (e) { try { focusEl.focus(); } catch (_) {} }
          if (focusSelStart !== null && focusEl.setSelectionRange) {
            try { focusEl.setSelectionRange(focusSelStart, focusSelEnd); } catch (e) {}
          }
          if (newBody && savedScrollTop) newBody.scrollTop = savedScrollTop;
        }
      }
      if (helperEnterPending) {
        helperEnterPending = false;
        panel.querySelectorAll('.fch-body > .fch-card').forEach(function (cardEl, idx) {
          cardEl.classList.add('fch-card-enter');
          cardEl.style.animationDelay = Math.min(idx * 45, 270) + 'ms';
        });
      }
      panel.querySelectorAll('[data-f]').forEach(function (el) {
        el.addEventListener('change', async function () {
          var f = el.getAttribute('data-f');
          if (f === 'rowsPerPage') { saveSettings({ rowsPerPage: Number(el.value) }); await refreshList(); return; }
          if (f === 'listKind') {
            helperState.listKind = el.value; helperState.page = 1; helperState.selected = {};
            saveSettings({ listKind: el.value }); await refreshList(); return;
          }
          helperState[f] = el.value;
          if (f === 'problemType' || f === 'problemSeverity'
              || f === 'problemScore') helperState.renderLimit = 25;
          renderHelper();
        });
        if (el.tagName === 'INPUT' && el.type !== 'date') el.addEventListener('input', function () { helperState[el.getAttribute('data-f')] = el.value; });
      });
      // (helper-v63) খানা নিরীক্ষা report controls: exclude /
      // restore / select-to-copy / note / ID copy. (helper-v67)
      // No one-check ধরন filter; list filter binds via [data-f].
      // View/report only; rerender keeps scroll (saved above).
      panel.querySelectorAll('[data-nir-select]').forEach(function (el) {
        el.addEventListener('change', function () {
          var st = nirikkhaState491(el.getAttribute('data-nir-key'));
          var fp = el.getAttribute('data-nir-select');
          if (el.checked) st.selected[fp] = true;
          else delete st.selected[fp];
          renderHelper();
        });
      });
      panel.querySelectorAll('[data-nir-select-all]').forEach(function (el) {
        el.addEventListener('change', function () {
          var st = nirikkhaState491(el.getAttribute('data-nir-key'));
          var fps = (st._ctx && st._ctx.shownFps) || [];
          fps.forEach(function (fp) {
            if (el.checked) st.selected[fp] = true;
            else delete st.selected[fp];
          });
          renderHelper();
        });
      });
      panel.querySelectorAll('[data-nir-exclude]').forEach(function (el) {
        el.addEventListener('click', function () {
          var st = nirikkhaState491(el.getAttribute('data-nir-key'));
          var fp = el.getAttribute('data-nir-exclude');
          st.excludeOpen = st.excludeOpen === fp ? '' : fp;
          renderHelper();
          var input = panel.querySelector('[data-nir-exclude-reason]');
          if (input) input.focus();
        });
      });
      panel.querySelectorAll('[data-nir-exclude-confirm]').forEach(function (el) {
        el.addEventListener('click', function () {
          var st = nirikkhaState491(el.getAttribute('data-nir-key'));
          var fp = el.getAttribute('data-nir-exclude-confirm');
          var box = el.closest('.fch-nir-exclude-box');
          var input = box ? box.querySelector('[data-nir-exclude-reason]') : null;
          st.excluded[fp] = {
            reason: (input && input.value.trim()) || '—'
          };
          delete st.selected[fp];
          st.excludeOpen = '';
          renderHelper();
        });
      });
      panel.querySelectorAll('[data-nir-exclude-cancel]').forEach(function (el) {
        el.addEventListener('click', function () {
          nirikkhaState491(el.getAttribute('data-nir-key')).excludeOpen = '';
          renderHelper();
        });
      });
      panel.querySelectorAll('[data-nir-restore]').forEach(function (el) {
        el.addEventListener('click', function () {
          var st = nirikkhaState491(el.getAttribute('data-nir-key'));
          delete st.excluded[el.getAttribute('data-nir-restore')];
          renderHelper();
        });
      });
      panel.querySelectorAll('[data-nir-note]').forEach(function (el) {
        el.addEventListener('input', function () {
          var st = nirikkhaState491(el.getAttribute('data-nir-key'));
          if (st._ctx && st._ctx.rowKey) st.noteDraft = el.value;
          else st.note = el.value;
          st.noteFeedback = '';
        });
      });
      panel.querySelectorAll('[data-nir-note-include]').forEach(function (el) {
        el.addEventListener('change', function () {
          nirikkhaState491(el.getAttribute('data-nir-key')).noteInclude
            = el.checked;
        });
      });
      panel.querySelectorAll('[data-nir-add-note],[data-nir-delete-note]')
        .forEach(function (el) {
          el.addEventListener('click', async function () {
            var rowKey = el.getAttribute('data-nir-add-note')
              || el.getAttribute('data-nir-delete-note');
            var st = nirikkhaState491(el.getAttribute('data-nir-key'));
            var deleting = el.hasAttribute('data-nir-delete-note');
            var old = helperState.notes[rowKey]
              || { key: rowKey, note: '', tags: [], mark: '' };
            var text = deleting ? ''
              : String(st.noteDraft != null ? st.noteDraft
                : (old.note || '')).trim();
            var value = {
              key: rowKey, note: text, tags: old.tags || [],
              mark: old.mark || '', locked: !!old.locked,
              updatedAt: new Date().toISOString()
            };
            helperState.notes[rowKey] = value;
            await storagePut('notes', value);
            st.noteDraft = text;
            st.noteFeedback = text ? '✓ নোট যোগ হয়েছে' : 'নোট মুছে গেছে';
            renderHelper();
            augmentSiteTable();
          });
        });
      panel.querySelectorAll('[data-row-copy-id]').forEach(function (el) {
        el.addEventListener('click', async function (e) {
          e.stopPropagation();
          var original = el.innerHTML;
          var ok = await nirikkhaCopy491(
            el.getAttribute('data-row-copy-id'));
          el.textContent = ok ? '✓ Copied' : 'কপি হয়নি';
          if (ok) el.classList.add('is-copied');
          setTimeout(function () {
            el.innerHTML = original;
            el.classList.remove('is-copied');
          }, 1500);
        });
      });
      panel.querySelectorAll('[data-open-audit]').forEach(function (el) {
        el.addEventListener('click', async function () {
          var row = helperState.rows.find(function (r) {
            return r.key === el.getAttribute('data-open-audit');
          });
          if (row) await openOneCheck492(row, false);
        });
      });
      if (!panel.dataset.fchPopupEsc) {
        panel.dataset.fchPopupEsc = '1';
        panel.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && helperState.popupKey) {
            helperState.popupKey = '';
            renderHelper();
          }
        });
      }
      var popupBackdrop = panel.querySelector('[data-popup-backdrop]');
      if (popupBackdrop) {
        popupBackdrop.addEventListener('click', function (e) {
          if (e.target === popupBackdrop) {
            helperState.popupKey = '';
            renderHelper();
          }
        });
      }
      panel.querySelectorAll('[data-nir-copy]').forEach(function (el) {
        el.addEventListener('click', async function () {
          var key = el.getAttribute('data-nir-key');
          var st = nirikkhaState491(key);
          var text = nirikkhaCopyTextFor491(
            key, el.getAttribute('data-nir-copy'));
          var original = el.textContent;
          var ok = await nirikkhaCopy491(text);
          if (ok) {
            st.copyFailed = '';
            el.textContent = '✓ কপি হয়েছে (Copied)';
            el.classList.add('is-copied');
            setTimeout(function () {
              el.textContent = original;
              el.classList.remove('is-copied');
            }, 1500);
          } else {
            st.copyFailed = text;
            renderHelper();
          }
        });
      });
      panel.querySelectorAll('[data-nir-copy-id]').forEach(function (el) {
        el.addEventListener('click', async function () {
          var original = el.innerHTML;
          var ok = await nirikkhaCopy491(
            el.getAttribute('data-nir-copy-id'));
          el.textContent = ok ? '✓ কপি হয়েছে' : 'কপি হয়নি';
          if (ok) el.classList.add('is-copied');
          setTimeout(function () {
            el.innerHTML = original;
            el.classList.remove('is-copied');
          }, 1500);
        });
      });
      var jsonInput = panel.querySelector('[data-json-input]');
      if (jsonInput) jsonInput.addEventListener('change', async function () {
        var files = Array.prototype.slice.call(jsonInput.files || []);
        jsonInput.value = '';
        if (!files.length) return;
        helperState.jsonProgress = 'Checking ' + files.length + ' JSON file(s)…';
        renderHelper();
        try {
          await auditJsonFiles(files);
          if ((helperState.jsonAudits || []).length === 1) {
            openResultPopup497('json', 0); return;
          }
        }
        catch (e) { helperState.jsonProgress = 'JSON check failed: ' + errorMessage(e, 'unknown error'); }
        renderHelper();
      });
      var pdfInput = panel.querySelector('[data-pdf-input]');
      if (pdfInput) pdfInput.addEventListener('change', async function () {
        var picked = Array.prototype.slice.call(pdfInput.files || []);
        if (!picked.length) return;
        // Read the bytes before clearing the input or re-rendering:
        // on Android, content-provider-backed picks can turn empty
        // once the input that owns them is cleared or destroyed.
        var files = [];
        var pickedTotal = 0;
        for (var i = 0; i < Math.min(picked.length, 50); i++) {
          if (picked[i].size > 10 * 1024 * 1024 || pickedTotal + picked[i].size > 50 * 1024 * 1024) continue;
          pickedTotal += picked[i].size || 0;
          try {
            files.push({ name: picked[i].name, size: picked[i].size, bytes: await readPdfFileBytes(picked[i]) });
          } catch (e) { files.push(picked[i]); }
        }
        pdfInput.value = '';
        helperState.pdfProgress = 'Checking ' + files.length + ' PDF file(s)…';
        renderHelper();
        try {
          await auditPdfFiles(files);
          if ((helperState.pdfAudits || []).length === 1) {
            openResultPopup497('pdf', 0); return;
          }
        }
        catch (e) { helperState.pdfProgress = 'PDF check failed: ' + errorMessage(e, 'unknown error'); }
        renderHelper();
      });
      panel.querySelectorAll('[data-sel]').forEach(function (el) {
        el.addEventListener('change', function () { helperState.selected[el.getAttribute('data-sel')] = el.checked; renderHelper(); });
      });
      panel.querySelectorAll('[data-check]').forEach(function (el) {
        el.addEventListener('click', async function () {
          var row = helperState.rows.find(function (r) { return r.key === el.getAttribute('data-check'); });
          if (row) { await openOneCheck492(row, false); }
        });
      });
      panel.querySelectorAll('[data-profile]').forEach(function (el) {
        el.addEventListener('click', function () {
          var row = helperState.rows.find(function (r) { return r.key === el.getAttribute('data-profile'); });
          if (row) openProfile(row).catch(function (err) {
            helperState.progress = 'Open profile failed: ' + errorMessage(err, 'unknown error');
            renderHelper();
          });
        });
      });
      panel.querySelectorAll('[data-pdf]').forEach(function (el) {
        el.addEventListener('click', function () {
          var row = helperState.rows.find(function (r) { return r.key === el.getAttribute('data-pdf'); });
          if (row) openOfficialPdf(row).catch(function (err) {
            helperState.progress = 'PDF failed: ' + errorMessage(err, 'unknown error');
            renderHelper();
          });
        });
      });
      panel.querySelectorAll('[data-note]').forEach(function (el) {
        el.addEventListener('click', function () { editNote(el.getAttribute('data-note')); });
      });
      panel.querySelectorAll('[data-open-result]').forEach(function (el) {
        el.addEventListener('click', function () {
          var parts = String(el.getAttribute('data-open-result') || '')
            .split(':');
          openResultPopup497(parts[0], Number(parts[1]));
        });
      });
      panel.querySelectorAll('[data-field-form-json]').forEach(function (el) {
        el.addEventListener('click', function () {
          var idx = Number(el.getAttribute('data-field-form-json'));
          var payload = (helperState.jsonPayloads || [])[idx];
          var audit = (helperState.jsonAudits || [])[idx];
          if (payload && audit) printHtml('Field verification form', fieldVerificationHtml(payload, audit));
        });
      });
      panel.querySelectorAll('[data-field-form-pdf]').forEach(function (el) {
        el.addEventListener('click', function () {
          var idx = Number(el.getAttribute('data-field-form-pdf'));
          var payload = (helperState.pdfPayloads || [])[idx];
          var audit = (helperState.pdfAudits || [])[idx];
          if (payload && audit) printHtml('Field verification form', fieldVerificationHtml(payload, audit));
          else { helperState.progress = 'Field form needs structured PDF data; this PDF could not be parsed.'; renderHelper(); }
        });
      });
      panel.querySelectorAll('[data-field-form-row]').forEach(function (el) {
        el.addEventListener('click', async function () {
          var row = helperState.rows.find(function (r) { return r.key === el.getAttribute('data-field-form-row'); });
          if (!row) return;
          try {
            var payload = await fetchApplication(row);
            var audit = auditApplication(payload, { key: row.key, listKind: row.kind, id: row.id, familyId: row.familyId || '', applicationId: row.applicationId || '', draftId: row.draftId || '', previewId: row.previewId || '', recordId: row.recordId || '' });
            helperState.lastAudit = audit;
            helperState.lastPayload = payload;
            printHtml('Field verification form', fieldVerificationHtml(payload, audit));
          } catch (e) {
            helperState.progress = 'Field form failed: ' + errorMessage(e, 'unknown error');
            renderHelper();
          }
        });
      });
      panel.querySelectorAll('[data-act]').forEach(function (el) {
        if (el.dataset.fchBound) return;
        el.dataset.fchBound = '1';
        el.addEventListener('click', async function () {
          var act = el.getAttribute('data-act'), kind = effectiveListKind();
          try {
            if (act === 'check-json') { var ji = panel.querySelector('[data-json-input]'); if (ji) ji.click(); }
            else if (act === 'check-pdf') { var pi = panel.querySelector('[data-pdf-input]'); if (pi) pi.click(); }
            else if (act === 'clear-json') { helperState.jsonAudits = []; helperState.jsonErrors = []; helperState.jsonDuplicates = []; helperState.jsonProgress = ''; helperState.pdfAudits = []; helperState.pdfErrors = []; helperState.pdfPayloads = []; helperState.pdfProgress = ''; helperState.referencePayload = null; helperState.referenceKind = null; helperState.jsonPayloads = []; helperState.currentPayload = null; helperState.currentAudit = null; helperState.lastPayload = null; helperState.popupKey = ''; renderHelper(); }
            else if (act === 'helper-update') await checkForHelperUpdate();
            else if (act === 'theme-toggle') toggleHelperTheme();
            else if (act === 'close') closeHelper(false);
            else if (act === 'ai') closeHelper(true);
            else if (act === 'show-more-rows') { helperState.renderLimit = (Number(helperState.renderLimit) || 25) + 25; renderHelper(); }
            else if (act === 'clear-problem-filter') {
              helperState.problemType = 'all';
              helperState.problemSeverity = 'all';
              helperState.problemScore = 'all';
              helperState.renderLimit = 25;
              renderHelper();
            }
            else if (act === 'select-filtered') {
              visibleRows().forEach(function (r) {
                helperState.selected[r.key] = true;
              });
              renderHelper();
            }
            else if (act === 'clear-selection') {
              helperState.selected = {};
              renderHelper();
            }
            else if (act === 'close-popup') {
              helperState.popupKey = '';
              renderHelper();
            }
            else if (act === 'recheck-popup') {
              var prow = helperState.rows.find(function (r) {
                return r.key === helperState.popupKey;
              });
              if (prow) await openOneCheck492(prow, true);
            }
            else if (act === 'refresh') await refreshList();
            else if (act === 'whole') await wholeListSearch(kind);
            else if (act === 'check-selected') await batchCheck(selectedRows(), 'Checking selected');
            else if (act === 'check-page') await batchCheck(visibleRows(), 'Check this page');
            else if (act === 'unchecked-all' || act === 'recheck-all') {
              await loadStored();
              var whole = await fetchWholeList(kind, 100);
              helperState.rows = whole.rows; helperState.total = whole.total; helperState.listKind = kind;
              var todo = whole.rows.filter(function (r) { return act === 'recheck-all' || !helperState.audits[r.key]; });
              if (confirm((act === 'recheck-all' ? 'Recheck all ' : 'Check unchecked ') + todo.length + ' applications?')) await batchCheck(todo, act);
            }
            else if (act === 'stop') helperState.stop = true;
            else if (act === 'copy-ids' || act === 'copy-nid') {
              var copyScope = scopedRows492();
              var copyValues = copyScope.rows.map(function (r) { return act === 'copy-ids' ? r.id : r.nid; }).filter(Boolean);
              await navigator.clipboard.writeText(copyValues.join('\n'));
              helperState.progress = scopedFeedback492(copyScope,
                act === 'copy-ids' ? 'আইডি কপি হয়েছে' : 'NID/BRN কপি হয়েছে');
              updateProgressText();
              var copyLabel = el.innerHTML;
              el.innerHTML = fchLabel('verified', 'Copied');
              el.classList.add('is-copied');
              setTimeout(function () { el.innerHTML = copyLabel; el.classList.remove('is-copied'); }, 900);
            }
            else if (act === 'csv') {
              var csvScope = scopedRows492();
              downloadText(rowsToCsv(csvScope.rows), 'family-card-helper.csv', 'text/csv;charset=utf-8');
              helperState.progress = scopedFeedback492(csvScope, 'CSV হয়েছে');
              updateProgressText();
            }
            else if (act === 'excel') {
              var xlScope = scopedRows492();
              downloadText(fieldListHtml(xlScope.rows), 'family-card-helper.xls', 'application/vnd.ms-excel;charset=utf-8');
              helperState.progress = scopedFeedback492(xlScope, 'Excel হয়েছে');
              updateProgressText();
            }
            else if (act === 'save-zip') await savePdfZip();
            else if (act === 'print') {
              var printScope = scopedRows492();
              printHtml('Field list', fieldListHtml(printScope.rows));
              helperState.progress = scopedFeedback492(printScope, 'ছাপা হয়েছে');
              updateProgressText();
            }
            else if (act === 'print-audit' && helperState.lastAudit) printHtml('Audit', '<h2>Audit — ' + esc(auditTitle(helperState.lastAudit)) + '</h2>' + (auditIdLabel(helperState.lastAudit) ? '<p>' + esc(auditIdLabel(helperState.lastAudit)) + '</p>' : '') + '<p>Score ' + helperState.lastAudit.score + '</p>' + auditFindingsPrintHtml(helperState.lastAudit));
            else if (act === 'print-field-form' && helperState.lastAudit && helperState.lastPayload) printHtml('Field verification form', fieldVerificationHtml(helperState.lastPayload, helperState.lastAudit));
            else if (act === 'desktop') setDesktopLayout(!settings().desktopLayout);
            else if (act === 'inline-toggle') { saveSettings({ inlineRows: !inlineEnabled() }); augmentSiteTable(); renderHelper(); }
            else if (act === 'clear' && confirm('Clear all Helper notes, marks, tags and audit index on this browser?')) await clearHelperData();
          } catch (e) {
            helperState.progress = 'Helper error: ' + errorMessage(e, 'unknown error');
            renderHelper();
          }
        });
      });
      positionHelperDroplet();
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(positionHelperDroplet);
    }
    /* ===== Hybrid inline rows (helper-v23) =====
     * Compact score/Check/Note/tag inside the website list itself;
     * bulk work and full audit detail stay in the Helper panel.
     * Both surfaces read/write the same stored audit/note data.
     * Independent implementation. Fail-soft: a row we cannot match
     * confidently is left untouched, and nothing here changes the
     * site's own data or API payloads. */
    function inlineEnabled() { return settings().inlineRows !== false; }
    function inlineIsMobile() {
      try { return window.innerWidth <= 820; } catch (e) { return false; }
    }
    function ensureInlineStyle() {
      if (document.getElementById('fc-helper2-inline-style')) return;
      var style = document.createElement('style');
      style.id = 'fc-helper2-inline-style';
      style.textContent =
        '.fch-inline{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:4px;font-family:Inter,"Hind Siliguri",-apple-system,"Segoe UI",Roboto,sans-serif}' +
        'td.fch-inline-cell{vertical-align:top;white-space:normal;min-width:150px}' +
        'td.fch-inline-cell .fch-inline{margin-top:0}' +
        '.fch-inline button{font:inherit;font-size:11px;font-weight:650;line-height:1;min-height:26px;padding:5px 9px;border-radius:999px;border:1px solid #cbd5e1;background:linear-gradient(180deg,#ffffff,#f1f5f9);color:#334155;cursor:pointer;white-space:nowrap}' +
        '.fch-inline button:hover{border-color:#94a3b8}' +
        '.fch-inline button:disabled{opacity:.55;cursor:wait}' +
        '.fch-inline .fch-inline-score.is-ok{background:linear-gradient(180deg,#2563eb,#1d4ed8);border-color:#1e40af;color:#fff}' +
        '.fch-inline .fch-inline-score.is-warn{background:linear-gradient(180deg,#b45309,#92400e);border-color:#78350f;color:#fff}' +
        '.fch-inline .fch-inline-score.is-bad{background:linear-gradient(180deg,#b91c1c,#7f1d1d);border-color:#450a0a;color:#fff}' +
        '.fch-inline .fch-inline-check{color:#1d4ed8;border-color:#bfdbfe;background:linear-gradient(180deg,#eff6ff,#dbeafe)}' +
        '.fch-inline-meta{font-size:11px;color:#475569;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
        '.fch-inline-meta .fch-inline-tag{font-weight:700;color:#92400e}' +
        '.fch-inline .fch-inline-verified{background:linear-gradient(180deg,#16a34a,#15803d);border-color:#14532d;color:#fff}' +
        '.fch-inline .fch-inline-unverified{background:linear-gradient(180deg,#d97706,#b45309);border-color:#78350f;color:#fff}' +
        '.fch-inline .fch-inline-edited{background:linear-gradient(180deg,#0284c7,#0369a1);border-color:#075985;color:#fff}' +
        '.fch-inline .fch-inline-permanent.is-on{background:linear-gradient(180deg,#334155,#1e293b);border-color:#0f172a;color:#fff}' +
        '.fch-inline .fch-inline-lock.is-on{background:linear-gradient(180deg,#334155,#0f172a);border-color:#020617;color:#fff}' +
        'tr.fch2-row-ok>td:first-child{box-shadow:inset 4px 0 0 #16a34a}tr.fch2-row-warn>td:first-child{box-shadow:inset 4px 0 0 #d97706}' +
        'tr.fch2-row-bad>td:first-child{box-shadow:inset 4px 0 0 #dc2626}tr.fch2-row-unchecked>td:first-child{box-shadow:inset 4px 0 0 #94a3b8}' +
        'tr.fch2-row-permanent>td{background:rgba(241,245,249,.72)}' +
        '.fch-site-toolbar{box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0;padding:8px;border:1px solid #dbe4f0;border-radius:12px;background:linear-gradient(180deg,#ffffff,#f8fafc);font-family:Inter,"Hind Siliguri",-apple-system,"Segoe UI",Roboto,sans-serif;font-size:12px;color:#334155;position:sticky;left:0;z-index:2}' +
        '.fch-site-toolbar button,.fch-site-toolbar select,.fch-site-toolbar input{font:inherit;font-size:12px;min-height:30px;border:1px solid #cbd5e1;border-radius:999px;background:#fff;color:#334155;padding:5px 10px}' +
        '.fch-site-toolbar button{font-weight:650;cursor:pointer}.fch-site-toolbar button.is-on{background:#2563eb;border-color:#1d4ed8;color:#fff}' +
        '.fch-site-toolbar button:disabled{opacity:.55;cursor:wait}.fch-site-toolbar input{border-radius:9px;min-width:150px}' +
        '.fch-site-toolbar .fch-site-search{display:inline-flex;gap:4px;align-items:center}.fch-site-toolbar .fch-site-count{font-weight:700;color:#1e293b}' +

        '.fch-inline{gap:5px;max-width:340px}.fch-inline button{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:28px;padding:5px 8px;border-radius:8px;font-size:11px;font-weight:700;box-shadow:inset 0 1px 0 #fff,0 1px 2px rgba(15,23,42,.06)}' +
        '.fch-inline .fch-icon{width:14px;height:14px;flex:0 0 14px;display:block}.fch-inline button:focus-visible,.fch-site-toolbar button:focus-visible,.fch-site-toolbar input:focus-visible,.fch-site-toolbar select:focus-visible{outline:none;box-shadow:0 0 0 3px rgba(37,99,235,.22)}' +
        '.fch-inline .fch-inline-check{background:linear-gradient(180deg,#2f6fed,#1d4ed8);border-color:#1e40af;color:#fff}.fch-inline .fch-inline-check:disabled{cursor:not-allowed}' +
        '.fch-inline .fch-inline-icon-only{width:30px;padding-inline:0}.fch-inline .fch-inline-permanent.is-on{background:linear-gradient(180deg,#334155,#0f172a);border-color:#020617;color:#fff}' +
        '.fch-site-toolbar{gap:5px;padding:7px;border-color:#d7dee9;border-radius:11px;background:linear-gradient(180deg,#fff,#f8fafc);box-shadow:0 8px 22px -18px rgba(15,23,42,.55);font-size:11.5px}' +
        '.fch-site-toolbar button,.fch-site-toolbar select,.fch-site-toolbar input{min-height:29px;padding:5px 8px;border-radius:8px;border-color:#cbd5e1;background:#fff;color:#334155}' +
        '.fch-site-toolbar button{display:inline-flex;align-items:center;gap:4px;font-weight:700}.fch-site-toolbar .fch-icon{width:14px;height:14px;flex:0 0 14px}' +
        '.fch-site-toolbar button.is-on{background:#1d4ed8;border-color:#1e40af;color:#fff}.fch-site-toolbar .fch-site-count{margin-left:2px;color:#0f172a}' +
        '@media(max-width:820px){.fch-site-toolbar{gap:5px;padding:7px}.fch-site-toolbar input{min-width:118px;flex:1}.fch-site-toolbar button,.fch-site-toolbar select{padding:5px 8px}.fch-inline{max-width:100%}}';
      (document.head || document.documentElement).appendChild(style);
    }
    // (v34) Inline matching index: the old inlineRowFor linearly
    // scanned every loaded row (new RegExp per candidate) for every
    // DOM row, and unmatched rows scanned all audit/note keys —
    // quadratic on a 375-row list, repeated every 1.5s. Build Maps
    // once per augment and look up the numeric tokens in the row.
    function buildInlineIndex() {
      var byId = new Map(), byKey = new Map(), stored = new Map(), nonNumeric = [];
      helperState.rows.forEach(function (r) {
        if (!r) return;
        byKey.set(r.key, r);
        [r.id, r.recordId, r.previewId, r.applicationId].forEach(function (candidate) {
          if (candidate && /^\d+$/.test(String(candidate))) byId.set(r.kind + ':' + candidate, r);
        });
        if (r.id && !/^\d+$/.test(String(r.id))) nonNumeric.push(r);
      });
      Object.keys(helperState.audits).concat(Object.keys(helperState.notes))
        .forEach(function (key) { stored.set(key, true); });
      return { byId: byId, byKey: byKey, stored: stored, nonNumeric: nonNumeric };
    }
    function inlineRowFor(tr, kind, index) {
      try {
        var cells = Array.prototype.slice.call(tr.querySelectorAll(':scope > td'));
        if (!cells.length) return null;
        var texts = cells.map(function (td) {
          var cloneText = '';
          Array.prototype.forEach.call(td.childNodes, function (node) {
            if (node.nodeType === 1 && node.hasAttribute && node.hasAttribute('data-fch2-inline')) return;
            cloneText += node.textContent || '';
          });
          return cloneText.trim();
        });
        var idx = index || buildInlineIndex();
        var tokens = texts.slice(0, 3).filter(function(t){ return /^\d+$/.test(t); });
        for (var i = 0; i < tokens.length; i++) {
          var known = idx.byId.get(kind + ':' + tokens[i]);
          if (known) return known;
        }
        if (idx.nonNumeric.length) {
          var joined = texts.join(' ');
          for (var n = 0; n < idx.nonNumeric.length; n++) {
            var r = idx.nonNumeric[n];
            if (r.kind === kind && joined.indexOf(String(r.id)) >= 0) return r;
          }
        }
        // Panel never opened yet: only trust a bare numeric ID in one
        // of the first cells, or an ID we already hold audit/note
        // data for. Anything else is malformed for us — skip it.
        for (var j = 0; j < tokens.length; j++) {
          if (idx.stored.has(kind + ':' + tokens[j])) {
            return normalizeRow({ id: tokens[j] }, kind);
          }
        }
        for (var c = 0; c < Math.min(3, texts.length); c++) {
          if (/^\d{6,}$/.test(texts[c])) return normalizeRow({ id: texts[c] }, kind);
        }
        return null;
      } catch (e) { return null; }
    }

    function profilePath(row) {
      if (!row) return '';
      var recordId = row.recordId || row.id;
      if (row.kind === 'drafts' && recordId) {
        return '/online-application-family-card/preview/' + encodeURIComponent(recordId) + '?from=drafts';
      }
      if (row.kind === 'applied' && recordId) {
        return '/online-application-family-card/preview/' + encodeURIComponent(recordId);
      }
      if (row.kind === 'migrated' && row.previewId) {
        var q = '?from=migrated';
        if (row.migrateSource) q += '&migrate_source=' + encodeURIComponent(row.migrateSource);
        return '/online-application-family-card/preview/' + encodeURIComponent(row.previewId) + q;
      }
      return '';
    }
    function pdfEndpoint(row) {
      if (!row) return null;
      if (row.kind === 'drafts' && (row.recordId || row.id)) {
        return { path: 'family-card/applications/draft/' + encodeURIComponent(row.recordId || row.id) + '/pdf', params: { lang: 'bn' } };
      }
      if (row.kind === 'applied' && (row.applicationId || row.recordId || row.id)) {
        return { path: 'family-card/applications/applied/' + encodeURIComponent(row.applicationId || row.recordId || row.id) + '/pdf', params: { lang: 'bn' } };
      }
      if (row.kind === 'migrated' && row.previewId) {
        return {
          path: 'family-card/applications/applied/' + encodeURIComponent(row.previewId) + '/pdf',
          params: { lang: 'bn', migrate_source: row.migrateSource || 'application' }
        };
      }
      return null;
    }
    function rememberHelperMode() {
      try { sessionStorage.setItem('fc_pro_last_panel_mode', 'helper'); } catch (e) {}
    }
    function navigateSite(path) {
      var vm = findAxiosVm(true);
      var router = vm && (vm.$router || (vm.$root && vm.$root.$router));
      if (router && router.push) {
        var result = router.push(path);
        if (result && result.catch) result.catch(function () {});
        return;
      }
      window.location.assign(path);
    }
    async function openProfile(row) {
      rememberHelperMode();
      var path = profilePath(row);
      if (path) {
        closeHelper(false);
        navigateSite(path);
        return true;
      }
      if (row && row.kind === 'migration-drafts' && (row.recordId || row.id)) {
        var vm = findAxiosVm(true);
        if (!vm || !vm.$axios) throw new Error('Site session not found');
        var res = await vm.$axios.post(apiUrl(vm, 'family-card/halnagad/drafts/'
          + encodeURIComponent(row.recordId || row.id) + '/resume'));
        var token = res && res.data && res.data.data && res.data.data.access_token;
        if (!token) throw new Error('Preview token missing');
        closeHelper(false);
        navigateSite('/online-application-family-card/update?token=' + encodeURIComponent(token) + '&view=1');
        return true;
      }
      helperState.progress = 'Open profile is not available for this list type.';
      renderHelper();
      return false;
    }
    async function openOfficialPdf(row) {
      var endpoint = pdfEndpoint(row);
      if (!endpoint) {
        helperState.progress = 'Official PDF is not available for this list type.';
        renderHelper();
        return false;
      }
      var vm = findAxiosVm(true);
      if (!vm || !vm.$axios) throw new Error('Site session not found');
      // Open the tab inside the click, before the blob download:
      // waiting for the whole PDF first felt slow and could lose
      // the user gesture (popup blocked / nothing happens).
      var tab = null;
      try { tab = window.open('', '_blank'); } catch (e) {}
      if (tab) {
        try { tab.document.write('<title>PDF</title><p style="font-family:sans-serif">PDF loading…</p>'); } catch (e) {}
      }
      helperState.progress = 'PDF loading…'; updateProgressText();
      try {
        var res = await vm.$axios.get(apiUrl(vm, endpoint.path), {
          params: endpoint.params, responseType: 'blob', timeout: 120000
        });
        var blob = res && res.data instanceof Blob ? res.data : new Blob([res && res.data], { type: 'application/pdf' });
        var url = URL.createObjectURL(blob);
        if (tab && !tab.closed) tab.location.href = url;
        else window.open(url, '_blank');
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 60000);
        helperState.progress = 'PDF opened.'; updateProgressText();
        return true;
      } catch (e) {
        if (tab && !tab.closed) { try { tab.close(); } catch (err) {} }
        throw e;
      }
    }
    async function editNote(key) {
      var old = helperState.notes[key] || { key: key, note: '', tags: [], mark: '' };
      var note = prompt('Note', old.note || ''); if (note === null) return false;
      var tags = prompt('Tags comma separated', (old.tags || []).join(','));
      var mark = prompt('Mark: permanent or blank', old.mark || '');
      var value = { key: key, note: note, tags: String(tags || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean), mark: mark === 'permanent' ? 'permanent' : '', locked: !!old.locked, updatedAt: new Date().toISOString() };
      helperState.notes[key] = value;
      await storagePut('notes', value);
      await storagePut('marks', { key: key, mark: value.mark });
      await storagePut('tags', { key: key, tags: value.tags });
      renderHelper();
      augmentSiteTable();
      return true;
    }
    async function openAuditDetail(key) {
      var stored = helperState.audits[key];
      await openHelper(helperTheme);
      if (stored && !(helperState.lastAudit && helperState.lastAudit.key === key)) {
        helperState.lastAudit = {
          key: stored.key, score: stored.score, serverScore: stored.serverScore == null ? null : stored.serverScore,
          serverScorePath: stored.serverScorePath || '', pmtCalculated: stored.pmtCalculated || null, counts: stored.counts || { high: 0, medium: 0, low: 0 },
          findings: stored.topFindings || [], advisories: stored.advisories || [], notChecked: stored.notChecked || [], batchSignals: stored.batchSignals || {}, problemIndex: stored.problemIndex || null, summary: stored.summary || { headName: '', memberCount: 0 }
        };
      }
      if (stored) helperState.popupKey = key;
      renderHelper();
    }
    function buildInlineContent(box, row) {
      var audit = helperState.audits[row.key];
      var note = helperState.notes[row.key] || {};
      var checking = box.getAttribute('data-checking') === '1';
      var sig = [audit ? audit.score : 'x', row.serverScore == null ? '' : row.serverScore, audit && audit.pmtCalculated && audit.pmtCalculated.available ? audit.pmtCalculated.score : '', audit && audit.checkedAt || '', checking ? 'c' : '',
        helperState.running ? 'r' : '', note.note || '', (note.tags || []).join(','),
        note.mark || '', note.locked ? 'locked' : '', row.status || ''].join('|');
      if (box.getAttribute('data-sig') === sig && box.childNodes.length) return;
      box.setAttribute('data-sig', sig);
      box.innerHTML = '';
      var scoreBtn = document.createElement('button');
      scoreBtn.type = 'button';
      scoreBtn.className = 'fch-inline-score' + (audit
        ? (audit.score >= 85 ? ' is-ok' : audit.score >= 60 ? ' is-warn' : ' is-bad') : '');
      scoreBtn.innerHTML = fchLabel('score', audit ? 'Audit Score ' + audit.score : 'Unchecked');
      scoreBtn.title = audit ? 'Open audit detail' : 'Open Helper';
      scoreBtn.setAttribute('aria-label', scoreBtn.title);
      scoreBtn.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        openAuditDetail(row.key);
      });
      var checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'fch-inline-check';
      checkBtn.innerHTML = fchLabel(note.locked ? 'lock' : 'check', checking ? 'Checking…' : (note.locked ? 'Locked' : 'Check'));
      checkBtn.title = note.locked ? 'Locked from checking' : 'Check application';
      checkBtn.setAttribute('aria-label', checkBtn.title);
      checkBtn.disabled = checking || helperState.running || !!note.locked;
      checkBtn.addEventListener('click', async function (e) {
        e.preventDefault(); e.stopPropagation();
        if (helperState.running) return;
        box.setAttribute('data-checking', '1');
        box.removeAttribute('data-sig');
        buildInlineContent(box, row);
        try { await batchCheck([row], 'Checking'); }
        catch (err) { /* batchCheck reports through progress */ }
        box.removeAttribute('data-checking');
        box.removeAttribute('data-sig');
        augmentSiteTable();
        renderHelper();
      });
      var noteBtn = document.createElement('button');
      noteBtn.type = 'button';
      noteBtn.className = 'fch-inline-note';
      noteBtn.innerHTML = fchLabel('note', 'Note');
      noteBtn.title = 'Edit note and tags';
      noteBtn.setAttribute('aria-label', noteBtn.title);
      noteBtn.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        editNote(row.key);
      });
      box.appendChild(scoreBtn);
      if (audit && audit.pmtCalculated && audit.pmtCalculated.available) {
        var calcBtn = document.createElement('span');
        calcBtn.className = 'fch-badge ' + (audit.pmtCalculated.match ? 'fch-ok' : 'fch-warn');
        calcBtn.textContent = 'PMT Score (calculated) ' + audit.pmtCalculated.score;
        calcBtn.title = pmtCalculatedText(audit.pmtCalculated);
        box.appendChild(calcBtn);
      }
      if (row.serverScore != null) {
        var serverBtn = document.createElement('span');
        serverBtn.className = 'fch-badge fch-info';
        serverBtn.textContent = 'Server Score ' + row.serverScore;
        serverBtn.title = row.serverScorePath || 'application.score';
        box.appendChild(serverBtn);
      }
      var statusTextRow = String(row.status || '').toLowerCase();
      if (/verified|approved/.test(statusTextRow) && !/unverified/.test(statusTextRow)) {
        var verifiedBtn = document.createElement('button');
        verifiedBtn.type = 'button';
        verifiedBtn.className = 'fch-inline-verified';
        verifiedBtn.innerHTML = fchLabel('verified', 'Verified');
        verifiedBtn.title = 'Verified status';
        box.appendChild(verifiedBtn);
      } else if (/edited/.test(statusTextRow)) {
        var editedBtn = document.createElement('button');
        editedBtn.type = 'button';
        editedBtn.className = 'fch-inline-edited';
        editedBtn.innerHTML = fchLabel('edited', 'Edited');
        box.appendChild(editedBtn);
      } else if (/unverified|pending|not verified/.test(statusTextRow)) {
        var unverifiedBtn = document.createElement('button');
        unverifiedBtn.type = 'button';
        unverifiedBtn.className = 'fch-inline-unverified';
        unverifiedBtn.innerHTML = fchLabel('pending', /pending/.test(statusTextRow) ? 'Pending' : 'Unverified');
        box.appendChild(unverifiedBtn);
      }
      box.appendChild(checkBtn);
      box.appendChild(noteBtn);
      var tagBtn = document.createElement('button');
      tagBtn.type = 'button';
      tagBtn.className = 'fch-inline-tag-btn';
      tagBtn.innerHTML = fchLabel('tag', 'Tag');
      tagBtn.setAttribute('aria-label', 'Edit tags');
      tagBtn.title = 'Edit tags';
      tagBtn.addEventListener('click', async function (e) {
        e.preventDefault(); e.stopPropagation();
        var old = helperState.notes[row.key] || { key: row.key, note: '', tags: [], mark: '' };
        var tags = prompt('Tags comma separated', (old.tags || []).join(','));
        if (tags === null) return;
        var value = Object.assign({}, old, {
          tags: String(tags || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean),
          updatedAt: new Date().toISOString()
        });
        helperState.notes[row.key] = value;
        await storagePut('notes', value);
        await storagePut('tags', { key: row.key, tags: value.tags });
        renderHelper(); augmentSiteTable();
      });
      box.appendChild(tagBtn);
      var permanentBtn = document.createElement('button');
      permanentBtn.type = 'button';
      permanentBtn.className = 'fch-inline-permanent' + (note.mark === 'permanent' ? ' is-on' : '');
      permanentBtn.innerHTML = fchLabel('pin', note.mark === 'permanent' ? 'স্থায়ী ✓' : 'স্থায়ী');
      permanentBtn.title = 'Toggle permanent mark';
      permanentBtn.setAttribute('aria-label', permanentBtn.title);
      permanentBtn.setAttribute('aria-pressed', note.mark === 'permanent' ? 'true' : 'false');
      permanentBtn.addEventListener('click', async function (e) {
        e.preventDefault(); e.stopPropagation();
        var old = helperState.notes[row.key] || { key: row.key, note: '', tags: [], mark: '' };
        var value = Object.assign({}, old, {
          mark: old.mark === 'permanent' ? '' : 'permanent',
          updatedAt: new Date().toISOString()
        });
        helperState.notes[row.key] = value;
        await storagePut('notes', value);
        await storagePut('marks', { key: row.key, mark: value.mark });
        renderHelper(); augmentSiteTable();
      });
      box.appendChild(permanentBtn);
      var lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.className = 'fch-inline-lock fch-inline-icon-only' + (note.locked ? ' is-on' : '');
      lockBtn.innerHTML = fchIcon(note.locked ? 'lock' : 'unlock');
      lockBtn.title = note.locked ? 'Unlock from bulk check' : 'Lock from bulk check';
      lockBtn.setAttribute('aria-label', lockBtn.title);
      lockBtn.addEventListener('click', async function (e) {
        e.preventDefault(); e.stopPropagation();
        var old = helperState.notes[row.key] || { key: row.key, note: '', tags: [], mark: '' };
        var value = Object.assign({}, old, { locked: !old.locked, updatedAt: new Date().toISOString() });
        helperState.notes[row.key] = value;
        await storagePut('notes', value);
        renderHelper(); augmentSiteTable();
      });
      box.appendChild(lockBtn);
      var openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'fch-inline-open fch-inline-icon-only';
      openBtn.innerHTML = fchIcon('detail');
      openBtn.title = 'Open audit detail';
      openBtn.setAttribute('aria-label', 'Open audit detail');
      openBtn.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        openAuditDetail(row.key);
      });
      box.appendChild(openBtn);
      var profileBtn = document.createElement('button');
      profileBtn.type = 'button';
      profileBtn.className = 'fch-inline-profile';
      profileBtn.innerHTML = fchLabel('profile', 'Profile');
      profileBtn.setAttribute('aria-label', 'Open profile');
      profileBtn.title = profilePath(row) || row.kind === 'migration-drafts'
        ? 'Open profile on website' : 'Profile not available for this list type';
      profileBtn.disabled = !(profilePath(row) || row.kind === 'migration-drafts');
      profileBtn.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        openProfile(row).catch(function (err) {
          helperState.progress = 'Open profile failed: ' + errorMessage(err, 'unknown error');
          renderHelper();
        });
      });
      box.appendChild(profileBtn);
      var pdfBtn = document.createElement('button');
      pdfBtn.type = 'button';
      pdfBtn.className = 'fch-inline-pdf';
      pdfBtn.innerHTML = fchLabel('pdf', 'PDF');
      pdfBtn.setAttribute('aria-label', 'Open official PDF');
      pdfBtn.title = pdfEndpoint(row) ? 'Open official PDF' : 'Official PDF not available for this list type';
      pdfBtn.disabled = !pdfEndpoint(row);
      pdfBtn.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        pdfBtn.disabled = true;
        openOfficialPdf(row).catch(function (err) {
          helperState.progress = 'PDF failed: ' + errorMessage(err, 'unknown error');
          renderHelper();
        }).finally(function () { pdfBtn.disabled = !pdfEndpoint(row); });
      });
      box.appendChild(pdfBtn);
      var metaBits = [];
      if (note.mark) metaBits.push(note.mark);
      if (note.tags && note.tags.length) metaBits.push(note.tags.join(', '));
      if (note.note) metaBits.push(note.note);
      if (metaBits.length) {
        var meta = document.createElement('span');
        meta.className = 'fch-inline-meta';
        meta.title = metaBits.join(' · ');
        if (note.tags && note.tags.length) {
          var tag = document.createElement('span');
          tag.className = 'fch-inline-tag';
          tag.textContent = note.tags.join(', ');
          meta.appendChild(tag);
          var rest = [note.mark, note.note].filter(Boolean).join(' · ');
          if (rest) meta.appendChild(document.createTextNode(' · ' + rest));
        } else {
          meta.textContent = metaBits.join(' · ');
        }
        box.appendChild(meta);
      }
    }
    function siteRowsFromDom(table, kind) {
      var out = [];
      var index = buildInlineIndex();
      Array.prototype.forEach.call(table.querySelectorAll('tbody tr'), function (tr) {
        var row = inlineRowFor(tr, kind, index);
        if (row) out.push(row);
      });
      return out;
    }
    async function ensureSiteMetadata(kind, explicit) {
      if (!explicit && !helperIsOpen()) return;
      if (helperState.siteRowsLoading) return;
      if (helperState.rows.length && helperState.rows[0].kind === kind) return;
      helperState.siteRowsLoading = true;
      var gen = ++helperState.listGeneration;
      try {
        await loadStored();
        var whole = await fetchWholeList(kind, 100);
        if (gen !== helperState.listGeneration) return;
        helperState.rows = whole.rows;
        helperState.total = whole.total;
      } catch (e) {
        helperState.progress = 'List load failed: ' + errorMessage(e, 'unknown error');
      } finally {
        helperState.siteRowsLoading = false;
        augmentSiteTable();
        renderHelper();
      }
    }
    async function siteBulk(kind, mode, table) {
      if (helperState.running) return;
      try {
        if (mode === 'page') {
          await batchCheck(siteRowsFromDom(table, kind), 'Check this page');
          return;
        }
        await loadStored();
        var whole = await fetchWholeList(kind, 100);
        helperState.rows = whole.rows;
        helperState.total = whole.total;
        var todo = whole.rows.filter(function (r) {
          var note = helperState.notes[r.key] || {};
          if (note.locked) return false;
          return mode === 'recheck' || !helperState.audits[r.key];
        });
        if (confirm((mode === 'recheck' ? 'Recheck all ' : 'Check unchecked ') + todo.length + ' applications?')) {
          await batchCheck(todo, mode === 'recheck' ? 'Recheck all' : 'Unchecked all');
        }
      } catch (e) {
        helperState.progress = 'Helper error: ' + errorMessage(e, 'unknown error');
        renderHelper();
      }
      augmentSiteTable();
    }
    function siteRangeText(table) {
      var scope = table.parentElement && table.parentElement.parentElement
        ? table.parentElement.parentElement : document.body;
      var text = String(scope && scope.textContent || '');
      var match = text.match(/(\d+)\s*[-–]\s*(\d+)\s+of\s+(\d+)/i);
      if (match) return match[1] + '-' + match[2] + ' of ' + match[3];
      var visible = Array.prototype.filter.call(table.querySelectorAll('tbody tr'), function (tr) {
        return tr.style.display !== 'none';
      }).length;
      return visible + ' shown' + (helperState.total ? ' · total ' + helperState.total : '');
    }
    function ensureSiteToolbar(table, kind, placed) {
      if (!placed || !table.parentNode) return;
      var toolbar = document.querySelector('[data-fch2-toolbar]');
      if (!toolbar) {
        toolbar = document.createElement('div');
        toolbar.className = 'fch-site-toolbar';
        toolbar.setAttribute('data-fch2-toolbar', kind);
        toolbar.innerHTML =
          '<span class="fch-site-search"><input data-site-query type="search" autocomplete="off">' +
          '<button type="button" data-site-mode="applicant">আবেদনকারী</button>' +
          '<button type="button" data-site-mode="member">সদস্য</button></span>' +
          '<button type="button" data-site-bulk="unchecked" title="Check unchecked" aria-label="Check unchecked">' + fchLabel('list', 'অচেকড সব চেক') + '</button>' +
          '<button type="button" data-site-bulk="recheck" title="Recheck all" aria-label="Recheck all">' + fchLabel('refresh', 'সব আবার চেক') + '</button>' +
          '<button type="button" data-site-bulk="page" title="Check this page" aria-label="Check this page">' + fchLabel('check', 'এই পাতার সব চেক') + '</button>' +
          '<button type="button" data-site-print title="Print" aria-label="Print">' + fchLabel('print', 'প্রিন্ট') + '</button>' +
          '<button type="button" data-site-check="all">চেক: সব</button>' +
          '<button type="button" data-site-check="checked">' + fchLabel('verified', 'চেক হয়েছে') + '</button>' +
          '<button type="button" data-site-check="unchecked">' + fchLabel('pending', 'চেক হয়নি') + '</button>' +
          '<button type="button" data-site-permanent="hide">স্থায়ী লুকান</button>' +
          '<button type="button" data-site-permanent="only">' + fchLabel('pin', 'স্থায়ী') + '</button>' +
          '<select data-site-reason aria-label="Reason"><option value="all">কারণ: সব</option>' +
          '<option value="cash">নগদ 2500</option><option value="id">NID/BRN</option>' +
          '<option value="dob">জন্ম তারিখ</option><option value="name">নাম</option>' +
          '<option value="mobile">মোবাইল/MFS</option><option value="pmt">PMT</option>' +
          '<option value="photo">ছবি</option><option value="family">পরিবার/শিক্ষা/পেশা</option></select>' +
          '<button type="button" data-site-date="all">সব</button>' +
          '<button type="button" data-site-date="today">আজ</button>' +
          '<button type="button" data-site-date="yesterday">গতকাল</button>' +
          '<button type="button" data-site-date="7">৭ দিন</button>' +
          '<button type="button" data-site-date="30">৩০ দিন</button>' +
          '<label>Rows <select data-site-rows aria-label="Rows per page">' +
          [10, 20, 50, 100].map(function (n) { return '<option value="' + n + '">' + n + '</option>'; }).join('') +
          '</select></label><span class="fch-site-count" data-site-count></span>' +
          '<span data-site-progress></span>';
        toolbar.addEventListener('click', function (e) {
          var btn = e.target && e.target.closest ? e.target.closest('button') : null;
          if (!btn || !toolbar.contains(btn)) return;
          if (btn.hasAttribute('data-site-mode')) {
            helperState.siteSearchMode = btn.getAttribute('data-site-mode');
            if (helperState.siteSearchMode === 'member') ensureSiteMetadata(kind, true);
          } else if (btn.hasAttribute('data-site-bulk')) {
            siteBulk(kind, btn.getAttribute('data-site-bulk'), table);
            return;
          } else if (btn.hasAttribute('data-site-print')) {
            var rows = siteRowsFromDom(table, kind).filter(function (r) { return rowMatches(r); });
            printHtml('Field list', fieldListHtml(rows.length ? rows : siteRowsFromDom(table, kind)));
            return;
          } else if (btn.hasAttribute('data-site-check')) {
            helperState.siteCheck = btn.getAttribute('data-site-check');
          } else if (btn.hasAttribute('data-site-permanent')) {
            var value = btn.getAttribute('data-site-permanent');
            helperState.sitePermanent = helperState.sitePermanent === value ? 'all' : value;
          } else if (btn.hasAttribute('data-site-date')) {
            helperState.siteDate = btn.getAttribute('data-site-date');
            if (helperState.siteDate !== 'all') ensureSiteMetadata(kind, true);
          } else return;
          augmentSiteTable();
          renderHelper();
        });
        var siteSearchTimer = 0;
        toolbar.addEventListener('input', function (e) {
          if (e.target && e.target.hasAttribute('data-site-query')) {
            helperState.siteQuery = e.target.value;
            // (v34) Debounce: a full augment per keystroke froze
            // typing on large lists.
            if (siteSearchTimer) clearTimeout(siteSearchTimer);
            siteSearchTimer = setTimeout(function () {
              siteSearchTimer = 0;
              if (helperState.siteSearchMode === 'member') ensureSiteMetadata(kind, true);
              augmentSiteTable();
            }, 180);
          }
        });
        toolbar.addEventListener('change', function (e) {
          if (!e.target) return;
          if (e.target.hasAttribute('data-site-reason')) {
            helperState.siteReason = e.target.value;
            augmentSiteTable(); renderHelper();
          }
          if (e.target.hasAttribute('data-site-rows')) {
            var wanted = e.target.value;
            saveSettings({ rowsPerPage: Number(wanted) });
            var siteSelect = Array.prototype.find.call(document.querySelectorAll('select'), function (sel) {
              return !toolbar.contains(sel) && Array.prototype.some.call(sel.options, function (o) { return o.value === wanted; })
                && /rows|per page/i.test(String(sel.closest('label,div') && sel.closest('label,div').textContent || ''));
            });
            if (siteSelect) {
              siteSelect.value = wanted;
              siteSelect.dispatchEvent(new Event('change', { bubbles: true }));
              siteSelect.dispatchEvent(new Event('input', { bubbles: true }));
            } else {
              refreshList({ explicit: true });
            }
          }
        });
      }
      if (toolbar.getAttribute('data-fch2-toolbar') !== kind) {
        toolbar.setAttribute('data-fch2-toolbar', kind);
      }
      if (toolbar.nextSibling !== table) table.parentNode.insertBefore(toolbar, table);
      var query = toolbar.querySelector('[data-site-query]');
      if (query) {
        query.placeholder = helperState.siteSearchMode === 'member'
          ? 'সদস্যের নাম খুঁজুন' : 'নাম, NID/BRN বা মোবাইল খুঁজুন';
        if (document.activeElement !== query && query.value !== helperState.siteQuery) query.value = helperState.siteQuery;
      }
      toolbar.querySelectorAll('[data-site-mode]').forEach(function (b) {
        b.classList.toggle('is-on', b.getAttribute('data-site-mode') === helperState.siteSearchMode);
      });
      toolbar.querySelectorAll('[data-site-check]').forEach(function (b) {
        b.classList.toggle('is-on', b.getAttribute('data-site-check') === helperState.siteCheck);
      });
      toolbar.querySelectorAll('[data-site-permanent]').forEach(function (b) {
        b.classList.toggle('is-on', b.getAttribute('data-site-permanent') === helperState.sitePermanent);
      });
      toolbar.querySelectorAll('[data-site-date]').forEach(function (b) {
        b.classList.toggle('is-on', b.getAttribute('data-site-date') === helperState.siteDate);
      });
      var reason = toolbar.querySelector('[data-site-reason]');
      if (reason && reason.value !== helperState.siteReason) reason.value = helperState.siteReason;
      var rowsSelect = toolbar.querySelector('[data-site-rows]');
      if (rowsSelect) rowsSelect.value = String(rowsPerPage());
      var count = toolbar.querySelector('[data-site-count]');
      if (count) count.textContent = siteRangeText(table);
      var progress = toolbar.querySelector('[data-site-progress]');
      if (progress) progress.textContent = helperState.running ? helperState.progress : '';
      toolbar.querySelectorAll('[data-site-bulk]').forEach(function (b) { b.disabled = helperState.running; });
    }
    // Set only when augment actually paints inline artifacts, so
    // form/other pages can skip every inline scan while none exist
    // (the old code ran three document-wide querySelectorAll scans
    // on every augment/interval tick, including on form pages).
    var inlineArtifactsPresent = false;
    // (v34) Augment dirty flag: interval ticks skip the whole scan
    // when nothing mutated since the last paint; the observer and
    // explicit actions mark dirty / force.
    var inlineAugmentDirty = true, lastAugmentPageKey = '';
    var INLINE_ARTIFACT_SELECTOR = '[data-fch2-inline],[data-fch2-cell],[data-fch2-head],'
      + '[data-fch2-badge],[data-fch2-toolbar],tr.fch2-row-ok,tr.fch2-row-warn,'
      + 'tr.fch2-row-bad,tr.fch2-row-unchecked,tr.fch2-row-permanent';
    function removeInline() {
      // One existence check first: no inline nodes, no further scans.
      if (!document.querySelector(INLINE_ARTIFACT_SELECTOR)) {
        inlineArtifactsPresent = false;
        return;
      }
      document.querySelectorAll('[data-fch2-inline],[data-fch2-cell],[data-fch2-head],[data-fch2-badge],[data-fch2-toolbar]')
        .forEach(function (el) { try { el.remove(); } catch (e) {} });
      document.querySelectorAll('tr.fch2-row-ok,tr.fch2-row-warn,tr.fch2-row-bad,tr.fch2-row-unchecked,tr.fch2-row-permanent')
        .forEach(function (tr) { tr.classList.remove('fch2-row-ok','fch2-row-warn','fch2-row-bad','fch2-row-unchecked','fch2-row-permanent'); if (tr.hasAttribute('data-fch2-hidden')) { tr.style.display=''; tr.removeAttribute('data-fch2-hidden'); } });
      inlineArtifactsPresent = false;
      inlineAugmentDirty = true;
      lastAugmentPageKey = '';
    }
    function augmentSiteTable(force) {
      try {
        var page = currentPage();
        var pageKey = page.kind + ':' + (page.listKind || '');
        if (force === false && !inlineAugmentDirty && pageKey === lastAugmentPageKey
          && inlineArtifactsPresent) return;
        // Inline rows belong to list pages only. On form/other pages
        // do not scan at all unless a previous list paint left
        // artifacts behind (SPA navigation), which are removed once.
        if (page.kind !== 'list') {
          if (inlineArtifactsPresent) removeInline();
          return;
        }
        if (!inlineEnabled()) { removeInline(); return; }
        if (!helperState.storedLoaded) {
          loadStored().then(function () { augmentSiteTable(); });
        }
        ensureInlineStyle();
        var mobile = inlineIsMobile();
        var inlineIndex = buildInlineIndex();
        var toolbarPlaced = false;
        var artifactsPainted = 0;
        document.querySelectorAll('table').forEach(function (table) {
          try {
            if (table.closest && table.closest('#fc-helper-root,#fc-floating-root')) return;
            var bodyRows = Array.prototype.slice.call(table.querySelectorAll(':scope > tbody > tr'));
            if (!bodyRows.length) bodyRows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
            var placed = 0;
            bodyRows.forEach(function (tr) {
              try {
                if (tr.closest && tr.closest('#fc-helper-root')) return;
                tr.querySelectorAll('[data-fch2-badge]').forEach(function (el) { el.remove(); });
                var row = inlineRowFor(tr, page.listKind, inlineIndex);
                var boxes = Array.prototype.slice.call(tr.querySelectorAll('[data-fch2-inline]'));
                if (!row) {
                  boxes.forEach(function (b) { b.remove(); });
                  tr.querySelectorAll('[data-fch2-cell]').forEach(function (el) { el.remove(); });
                  return;
                }
                if (!row.status) {
                  var rowText = String(tr.textContent || '').toLowerCase();
                  if (/সংশোধিত|edited/.test(rowText)) row.status = 'edited';
                  else if (/unverified|pending|not verified|এনভেরিফাইড|যাচাই হয়নি/.test(rowText)) row.status = 'pending';
                  else if (/rejected|প্রত্যাখ্যাত/.test(rowText)) row.status = 'rejected';
                  else if (/verified|approved|যাচাইকৃত|ভেরিফাইড|যাচাই হয়েছে/.test(rowText)) row.status = 'verified';
                }
                var auditForRow = helperState.audits[row.key];
                var noteForRow = helperState.notes[row.key] || {};
                tr.classList.remove('fch2-row-ok', 'fch2-row-warn', 'fch2-row-bad', 'fch2-row-unchecked', 'fch2-row-permanent');
                tr.classList.add(!auditForRow ? 'fch2-row-unchecked'
                  : auditForRow.score >= 85 ? 'fch2-row-ok'
                  : auditForRow.score >= 60 ? 'fch2-row-warn' : 'fch2-row-bad');
                artifactsPainted++;
                if (noteForRow.mark === 'permanent') tr.classList.add('fch2-row-permanent');
                var fullRow = inlineIndex.byKey.get(row.key) || null;
                var filterRow = fullRow || row;
                var filtersActive = helperState.siteCheck !== 'all' || helperState.sitePermanent !== 'all'
                  || helperState.siteReason !== 'all' || helperState.siteDate !== 'all' || !!helperState.siteQuery;
                var showRow = !filtersActive || rowMatches(filterRow);
                if (!showRow && helperState.siteQuery && helperState.siteSearchMode === 'applicant' && !fullRow) {
                  var otherFiltersPass = rowMatches(Object.assign({}, filterRow, {
                    name: String(tr.textContent || '')
                  }));
                  showRow = otherFiltersPass;
                }
                if (!showRow) {
                  tr.style.display = 'none';
                  tr.setAttribute('data-fch2-hidden', '1');
                } else if (tr.hasAttribute('data-fch2-hidden')) {
                  tr.style.display = '';
                  tr.removeAttribute('data-fch2-hidden');
                }
                var box = boxes.find(function (b) { return b.getAttribute('data-fch2-inline') === row.key; }) || null;
                boxes.forEach(function (b) { if (b !== box) b.remove(); });
                if (!box) {
                  box = document.createElement('div');
                  box.className = 'fch-inline';
                  box.setAttribute('data-fch2-inline', row.key);
                }
                var cells = Array.prototype.slice.call(tr.querySelectorAll(':scope > td'))
                  .filter(function (td) { return !td.hasAttribute('data-fch2-cell'); });
                if (!cells.length) { box.remove(); return; }
                if (mobile) {
                  tr.querySelectorAll('[data-fch2-cell]').forEach(function (el) { el.remove(); });
                  var host = cells[1] || cells[0];
                  if (box.parentNode !== host) host.appendChild(box);
                } else {
                  var cell = tr.querySelector(':scope > td[data-fch2-cell]');
                  if (!cell) {
                    cell = document.createElement('td');
                    cell.className = 'fch-inline-cell';
                    cell.setAttribute('data-fch2-cell', 'true');
                    tr.appendChild(cell);
                  }
                  if (box.parentNode !== cell) cell.appendChild(box);
                }
                var boxSig = [row.key, row.status || '',
                  auditForRow ? auditForRow.score : '',
                  noteForRow.mark || '', (noteForRow.tags || []).join(','),
                  noteForRow.note || '', noteForRow.locked ? '1' : '',
                  helperState.running ? '1' : '', mobile ? 'm' : 'd'].join('|');
                if (box.getAttribute('data-fch2-sig') !== boxSig) {
                  buildInlineContent(box, row);
                  box.setAttribute('data-fch2-sig', boxSig);
                }
                placed++;
              } catch (e) { /* one malformed row never breaks the list */ }
            });
            var headRow = table.querySelector(':scope > thead > tr') || table.querySelector('thead tr');
            if (headRow) {
              var head = headRow.querySelector('[data-fch2-head]');
              if (!mobile && placed) {
                if (!head) {
                  head = document.createElement('th');
                  head.setAttribute('data-fch2-head', 'true');
                  head.textContent = 'Helper';
                  headRow.appendChild(head);
                }
              } else if (head) head.remove();
            }
            if (!toolbarPlaced && placed) {
              ensureSiteToolbar(table, page.listKind, placed);
              toolbarPlaced = true;
            }
          } catch (e) {}
        });
        if (artifactsPainted || toolbarPlaced) inlineArtifactsPresent = true;
        inlineAugmentDirty = false;
        lastAugmentPageKey = pageKey;
      } catch (e) {}
    }
    var inlineObserver = null, inlineDebounce = 0;
    function isListPage() {
      var page = detectPage(location.pathname + location.hash);
      // currentPage consults the Vue router only for unusual URLs;
      // a known form/halnagad/preview path never becomes a list.
      return page.kind === 'list' || (page.kind === 'other' && currentPage().kind === 'list');
    }
    function scheduleAugment() {
      if (!isListPage()) return;
      inlineAugmentDirty = true;
      if (inlineDebounce) clearTimeout(inlineDebounce);
      inlineDebounce = setTimeout(function () { inlineDebounce = 0; augmentSiteTable(); }, 250);
    }
    // Website popups (Vue-Toastification) mutate the DOM on every
    // save/alert; those mutations must never trigger a list scan,
    // least of all on form pages where touch appeared to freeze.
    var TOAST_SELECTOR = '.Vue-Toastification__container,.Vue-Toastification__toast,'
      + '[class*="Vue-Toastification"]';
    function isToastNode(node) {
      return !!(node && node.nodeType === 1
        && ((node.matches && node.matches(TOAST_SELECTOR))
          || (node.closest && node.closest(TOAST_SELECTOR))));
    }
    function mutationIsIgnorable(m) {
      var t = m.target;
      if (t && t.nodeType === 1 && t.closest
        && t.closest('[data-fch2-inline],[data-fch2-cell],[data-fch2-head],[data-fch2-badge],[data-fch2-toolbar],#fc-helper-root,#fc-floating-root')) return true;
      if (isToastNode(t)) return true;
      // Toast container/toast itself appended to or removed from
      // body/#app: target is outside the toast, changed nodes are in.
      var changed = Array.prototype.slice.call(m.addedNodes || [])
        .concat(Array.prototype.slice.call(m.removedNodes || []));
      return changed.length > 0 && changed.every(function (node) {
        return node.nodeType !== 1 || isToastNode(node)
          || (node.closest && node.closest('[data-fch2-inline],[data-fch2-cell],[data-fch2-head],[data-fch2-badge],[data-fch2-toolbar],#fc-helper-root,#fc-floating-root'));
      });
    }
    function ensureInlineObserver() {
      try {
        if (inlineObserver || typeof MutationObserver === 'undefined' || !document.body) return;
        inlineObserver = new MutationObserver(function (mutations) {
          if (!isListPage()) return;
          var relevant = mutations.some(function (m) { return !mutationIsIgnorable(m); });
          if (relevant) scheduleAugment();
        });
        inlineObserver.observe(document.body, { childList: true, subtree: true });
        onWindow('resize', scheduleAugment);
      } catch (e) {}
    }

    function destroyHelper() {
      try { helperState.stop = true; } catch (e) {}
      windowListeners.forEach(function (pair) {
        try { window.removeEventListener(pair[0], pair[1]); } catch (e) {}
      });
      windowListeners = [];
      if (pageInfoInterval) { clearInterval(pageInfoInterval); pageInfoInterval = 0; }
      pageInfoTimeouts.forEach(function (t) { clearTimeout(t); });
      pageInfoTimeouts = [];
      if (inlineDebounce) { clearTimeout(inlineDebounce); inlineDebounce = 0; }
      if (inlineObserver) { try { inlineObserver.disconnect(); } catch (e) {} inlineObserver = null; }
      try { removeInline(); } catch (e) {}
      try {
        document.querySelectorAll('#fc-helper-root,#fc-helper2-inline-style,'
          + '[data-fc-helper-inline],[data-fc-helper-cell],[data-fc-helper-head],'
          + '[data-fc-helper-badge],[data-fc-helper-toolbar]')
          .forEach(function (el) { try { el.remove(); } catch (e) {} });
        document.querySelectorAll('tr.fch-row-ok,tr.fch-row-warn,tr.fch-row-bad,'
          + 'tr.fch-row-unchecked,tr.fch-row-permanent')
          .forEach(function (tr) {
            tr.classList.remove('fch-row-ok', 'fch-row-warn', 'fch-row-bad',
              'fch-row-unchecked', 'fch-row-permanent');
            if (tr.hasAttribute('data-fc-helper-hidden')) {
              tr.style.display = ''; tr.removeAttribute('data-fc-helper-hidden');
            }
          });
      } catch (e) {}
      if (window.__FC_HELPER__ && window.__FC_HELPER__.version === HELPER_VERSION) {
        try { delete window.__FC_HELPER__; } catch (e) { window.__FC_HELPER__ = null; }
      }
      try { window.__FC_HELPER_LOADED__ = false; } catch (e) {}
      try { window.__FC_HELPER_VERSION__ = null; } catch (e) {}
    }
    window.__FC_HELPER__ = {
      version: HELPER_VERSION,
      destroy: destroyHelper,
      detectPage: detectPage,
      currentPage: currentPage,
      findFormVm: findFormVm,
      validatePdfBlob: validatePdfBlob,
      listEndpoint: listEndpoint,
      normalizeListResponse: normalizeListResponse,
      normalizeRow: normalizeRow,
      statusBadgeClass: statusBadgeClass,
      auditApplication: auditApplication,
      auditPanelRecord: auditPanelRecord,
      auditJsonFiles: auditJsonFiles,
      auditPdfFiles: auditPdfFiles,
      extractPdfInfo: extractPdfInfo,
      parseOfficialPdfWithPdfJs: parseOfficialPdfWithPdfJs,
      structuredApplicationFromPdfPages: structuredApplicationFromPdfPages,
      comparePdfToReference: comparePdfToReference,
      choosePdfReference: choosePdfReference,
      repairPdfBangla: repairPdfBangla,
      pdfDobValue: pdfDobValue,
      photoPresence: photoPresence,
      batchCheck: batchCheck,
      wholeListSearch: wholeListSearch,
      fetchListPage: fetchListPage,
      fetchWholeList: fetchWholeList,
      findCrossDuplicates: findCrossDuplicates, batchAnalytics: batchAnalytics, fieldVerificationHtml: fieldVerificationHtml, auditFindingsHtml: auditFindingsHtml, makeAuditFinding: makeAuditFinding, pdfPhotoPresenceFromPages: pdfPhotoPresenceFromPages, AUDIT_FINDING_CATALOG: AUDIT_FINDING_CATALOG,
      rowsToCsv: rowsToCsv, serverScoreFrom: serverScoreFrom, pmtScoreCompare: pmtScoreCompare, visibleRows: visibleRows,
      pmtCalculatedFromPayload: pmtCalculatedFromPayload, pmtCalculatedText: pmtCalculatedText,
      hashValue: hashValue,
      storagePut: storagePut,
      storageGet: storageGet,
      storageAll: storageAll,
      clearHelperData: clearHelperData,
      setDesktopLayout: setDesktopLayout,
      renderHelper: renderHelper,
      augmentSiteTable: augmentSiteTable,
      ensureSiteToolbar: ensureSiteToolbar,
      reasonMatches: reasonMatches,
      profilePath: profilePath,
      pdfEndpoint: pdfEndpoint,
      openProfile: openProfile,
      openOfficialPdf: openOfficialPdf,
      savePdfZip: savePdfZip,
      buildStoredZip: buildStoredZip,
      zipCrc32: zipCrc32,
      pdfZipFilename: pdfZipFilename,
      rowMatches: rowMatches,
      problemIndex492: problemIndex492,
      problemCounts492: problemCounts492,
      problemRowMatches492: problemRowMatches492,
      problemFilterLabel492: problemFilterLabel492,
      scopedRows492: scopedRows492,
      openOneCheck492: openOneCheck492,
      inlineEnabled: inlineEnabled,
      editNote: editNote,
      openAuditDetail: openAuditDetail,
      openHelper: openHelper,
      toggleHelperTheme: toggleHelperTheme,
      currentHelperTheme: currentHelperTheme,
      checkForHelperUpdate: checkForHelperUpdate,
      parseUpdateVersions: parseUpdateVersions,
      updateState: helperUpdateState,
      closeHelper: closeHelper,
      apiUrl: apiUrl,
      refreshList: refreshList,
      effectiveListKind: effectiveListKind,
      state: helperState
    };

    ensureHelperUi();
    ensureInlineObserver();
    // No stored/application load at init: Helper opens or an actual
    // website list/inline use loads lazily. AI panel alone loads none.
    if (isListPage()) augmentSiteTable();
    // (helper-v35) Page info is deduped: forced once at init
    // (panel-ready handshake), then sent only on change. The old
    // forced 1.5s tick postMessaged ~40/min for an unchanged page.
    sendPageInfo(true);
    [100, 300, 700, 1500].forEach(function (ms) {
      pageInfoTimeouts.push(setTimeout(function () { sendPageInfo(true); }, ms));
    });
    pageInfoInterval = setInterval(function () {
      var page = sendPageInfo(false); ensureHelperUi();
      // Augment only on list pages; on form/other pages the tick
      // must not scan the form DOM. A leftover inline paint from a
      // list page is cleaned up once, then ticks stay scan-free.
      // (v34) No augment on the tick: the observer, resize, route
      // change and explicit actions repaint; a clean tick is free.
      if (page && page.kind === 'list') augmentSiteTable(false);
      else if (inlineArtifactsPresent) removeInline();
    }, 1500);
    onWindow('popstate', function () { cachedPageKey = ''; sendPageInfo(false); scheduleAugment(); });
    onWindow('hashchange', function () { cachedPageKey = ''; sendPageInfo(false); scheduleAugment(); });
  } catch (e) {
    // Fail soft: helper must never break the main bookmarklet.
    try {
      if (window.__FC_HELPER_VERSION__ === HELPER_VERSION) {
        window.__FC_HELPER_LOADED__ = false;
        window.__FC_HELPER_VERSION__ = null;
      }
    } catch (_) {}
  }
})();
