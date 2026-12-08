/* Family Card Pro — Helper (all phases), isolated optional file.
 * List helper, audit, bulk/search, print/export, desktop layout, and current-draft Test PDF. Loaded by a tiny
 * fail-soft hook in bookmarklet.js: if this file is missing or
 * fails, the main bookmarklet/panel work normally and the Test
 * PDF button simply never appears. Delete this file (and the
 * loader hook) to remove the helper completely.
 * Independent implementation; no third-party helper code copied. */
(function () {
  'use strict';
  try {
    if (window.__FC_HELPER_LOADED__) return;
    window.__FC_HELPER_LOADED__ = true;

    var HELPER_VERSION = 'helper-v12';
    var busy = false;
    var lastPageJson = '';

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
    function currentPage() {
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
      return page;
    }

    function sendPageInfo(force) {
      try {
        var page = currentPage();
        var json = JSON.stringify(page);
        if (!force && json === lastPageJson) return;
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
    }

    function positionHelperDroplet() {
      try {
        var tabs = document.querySelector('#fc-helper-panel .fch-tabs');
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
    function findFormVm() {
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
          if (found) return found;
        }
      } catch (e) {}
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

    async function testCurrentDraftPdf() {
      if (busy) return { success: false, message: 'Test PDF is already running — please wait.' };
      busy = true;
      try {
        var vm = findFormVm();
        if (!vm) return { success: false, message: 'Current draft form not found on this page.' };
        if (vm.pdfLoading) return { success: false, message: 'PDF is already loading — please wait.' };
        // Mirror the site's View PDF: save the whole current draft
        // first, so the PDF tests on-screen data, never a stale copy.
        var saved = await vm.saveDraftModule('all', { silent: true, showSuccessToast: false });
        if (!saved || !saved.success) {
          var saveMsg = (saved && saved.data && saved.data.message)
            || (saved && saved.error && errorMessage(saved.error, ''))
            || 'Could not save draft before generating PDF.';
          return { success: false, message: 'Save failed: ' + saveMsg };
        }
        var draftId = '';
        try { draftId = vm.getActiveDraftId ? vm.getActiveDraftId() : ''; } catch (e) {}
        if (!draftId) draftId = vm.editingDraftId || currentPage().draftId || '';
        draftId = String(draftId || '').trim();
        if (!/^[A-Za-z0-9_-]+$/.test(draftId)) {
          return { success: false, message: 'Draft application not found after save.' };
        }
        var res = await vm.$axios.get(
          apiUrl(vm, 'family-card/applications/draft/' + encodeURIComponent(draftId) + '/pdf'),
          { params: { lang: 'bn' }, responseType: 'blob', timeout: 120000 }
        );
        var blob = toPdfBlob(res && res.data);
        if (!(await validatePdfBlob(blob))) {
          return { success: false, draftId: draftId, message: 'PDF check failed: server did not return a PDF.' };
        }
        downloadBlob(blob, 'family-card-draft-' + draftId + '.pdf');
        return { success: true, draftId: draftId, message: 'PDF OK — draft ' + draftId + ' saved and PDF downloaded.' };
      } catch (err) {
        return { success: false, message: 'Test PDF failed: ' + errorMessage(err, 'unknown error') };
      } finally {
        busy = false;
      }
    }

    window.addEventListener('FC_HELPER_TEST_PDF_REQUEST', function () {
      testCurrentDraftPdf().then(function (result) {
        window.dispatchEvent(new CustomEvent('FC_HELPER_TEST_PDF_RESULT', { detail: result }));
      }).catch(function (err) {
        window.dispatchEvent(new CustomEvent('FC_HELPER_TEST_PDF_RESULT', {
          detail: { success: false, message: 'Test PDF failed: ' + errorMessage(err, 'unknown error') }
        }));
      });
    });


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
      running: false, stop: false, lastAudit: null, jsonAudits: [], jsonErrors: [], jsonDuplicates: [], jsonProgress: '', pdfAudits: [], pdfErrors: [], pdfProgress: '', query: '', status: 'all',
      tag: '', dateFrom: '', dateTo: '', sort: 'default', progress: ''
    };
    var memoryStore = { auditIndex: {}, notes: {}, marks: {}, tags: {}, settings: {} };
    var dbPromise = null;

    function listEndpoint(kind) { return LIST_ENDPOINTS[kind] || ''; }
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
      var s = digits(v) || String(v || '').trim().toLowerCase();
      var h1 = 0x811c9dc5, h2 = 0x01000193;
      for (var i = 0; i < s.length; i++) {
        h1 ^= s.charCodeAt(i); h1 = Math.imul(h1, 0x01000193) >>> 0;
        h2 = (Math.imul(h2 ^ s.charCodeAt(i), 0x85ebca6b) >>> 0);
      }
      return 'h' + h1.toString(16) + h2.toString(16);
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
      if (Array.isArray(root)) { rows = root; total = Number(payload && payload.meta && payload.meta.total || root.length); }
      else if (root && Array.isArray(root.data)) { rows = root.data; total = Number(root.total || root.meta && root.meta.total || rows.length); }
      else if (payload && Array.isArray(payload.data)) { rows = payload.data; total = Number(payload.meta && payload.meta.total || rows.length); }
      return { rows: rows.map(function (r) { return normalizeRow(r, kind); }), total: total || rows.length };
    }
    function normalizeRow(r, kind) {
      r = r || {};
      var id = pick(r, ['preview_id', 'application_id', 'draft_id', 'id']);
      var name = pick(r, ['applicant_name_bn', 'applicant_name', 'name_bn', 'name_en', 'name', 'head_name_bn', 'head_name']);
      var verified = pick(r, ['verified', 'is_verified', 'verification_status']);
      var status = pick(r, ['status', 'status_name', 'application_status']);
      if (verified === 1 || verified === '1' || verified === true) status = status || 'verified';
      else if (verified === 0 || verified === '0' || verified === false) status = status || 'unverified';
      return {
        raw: r, kind: kind, id: String(id || ''), key: kind + ':' + String(id || ''),
        name: String(name || ''), mobile: String(pick(r, ['mobile', 'mobile_number', 'phone', 'contact_number']) || ''),
        nid: String(pick(r, ['nid_or_brn', 'nid', 'brn', 'verification_number', 'national_id']) || ''),
        dob: String(pick(r, ['date_of_birth', 'dob', 'birth_date']) || ''),
        status: String(status || ''), verified: verified,
        date: String(pick(r, ['created_at', 'submitted_at', 'updated_at', 'application_date', 'date']) || ''),
        updated: String(pick(r, ['updated_at', 'modified_at']) || ''),
        village: String(pick(r, ['village', 'village_name', 'address_text', 'address']) || ''),
        ward: String(pick(r, ['ward_no', 'ward', 'ward_name']) || ''),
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
      helperState.audits = {}; helperState.notes = {}; helperState.selected = {};
      try { localStorage.removeItem('fc_pro_helper_settings'); } catch (e) {}
      var db = await openDb();
      if (db) await Promise.all(['auditIndex', 'notes', 'marks', 'tags', 'settings'].map(function (store) {
        return new Promise(function (resolve) {
          try { var tx = db.transaction(store, 'readwrite'); tx.objectStore(store).clear(); tx.oncomplete = resolve; tx.onerror = resolve; }
          catch (e) { resolve(); }
        });
      }));
      renderHelper();
      return true;
    }
    function settings() {
      try { return JSON.parse(localStorage.getItem('fc_pro_helper_settings') || '{}'); } catch (e) { return {}; }
    }
    function saveSettings(patch) {
      var next = Object.assign({}, settings(), patch || {});
      try { localStorage.setItem('fc_pro_helper_settings', JSON.stringify(next)); } catch (e) {}
      storagePut('settings', Object.assign({ key: 'main' }, next));
      return next;
    }
    function rowsPerPage() {
      var n = Number(settings().rowsPerPage || 20);
      return [10, 20, 50, 100].indexOf(n) >= 0 ? n : 20;
    }

    function findAxiosVm() {
      var form = findFormVm(); if (form) return form;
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
          if (found) return found;
        }
      } catch (e) {}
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
      var vm = findAxiosVm();
      if (!vm) throw new Error('Site login/session not found on this page.');
      var params = Object.assign({}, currentListParams(vm), extra || {}, { page: page || 1, per_page: perPage || rowsPerPage() });
      var endpoint = listEndpoint(kind);
      if (!endpoint) throw new Error('Open a Family Card list page first (drafts, applied, migrated, migration drafts or not-listed).');
      var res = await vm.$axios.get(apiUrl(vm, endpoint), { params: params, timeout: 60000 });
      return normalizeListResponse(res && res.data, kind);
    }
    async function fetchWholeList(kind, maxPages) {
      var cap = Math.min(Number(maxPages || 100), 100);
      var first = await fetchListPage(kind, 1, 50);
      var rows = first.rows.slice();
      var pages = Math.min(cap, Math.ceil((first.total || rows.length) / 50) || 1);
      for (var page = 2; page <= pages; page++) {
        if (helperState.stop) break;
        helperState.progress = 'Loading list page ' + page + '/' + pages;
        renderHelper();
        var next = await fetchListPage(kind, page, 50);
        rows = rows.concat(next.rows);
        if (!next.rows.length) break;
      }
      return { rows: rows, total: first.total, capped: pages >= cap && first.total > rows.length };
    }

    function fieldMap(app) {
      var map = {};
      var sources = [app, app && app.head, app && app.application, app && app.full_form_dump && app.full_form_dump.head_data];
      sources.forEach(function (src) {
        if (!src || typeof src !== 'object') return;
        ['form_fields', 'fields', 'allowance_values', 'pmt_values', 'program_fields', 'pmt_answers'].forEach(function (name) {
        var arr = src[name];
        if (Array.isArray(arr)) arr.forEach(function (f) {
          if (!f || typeof f !== 'object') return;
          var id = f.field_id || f.question_id || f.id || f.name || f.key;
          if (id !== undefined) map[String(id)] = f.value !== undefined ? f.value : (f.selected_option_id !== undefined ? f.selected_option_id : f);
          if (f.name) map[String(f.name)] = f.value;
        });
        else if (arr && typeof arr === 'object') Object.keys(arr).forEach(function (k) { map[k] = arr[k]; });
        });
        if (src.form_defaults && src.form_defaults.pmt && typeof src.form_defaults.pmt === 'object') {
          Object.keys(src.form_defaults.pmt).forEach(function (k) { map[k] = src.form_defaults.pmt[k]; });
        }
      });
      if (app && app.form_defaults && app.form_defaults.pmt && typeof app.form_defaults.pmt === 'object') {
        Object.keys(app.form_defaults.pmt).forEach(function (k) { map[k] = app.form_defaults.pmt[k]; });
      }
      return map;
    }
    function parseDobValue(value) {
      var raw = String(value == null ? '' : value).replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }).trim();
      if (!raw) return '';
      var m = raw.match(/^(\d{1,2})-(\d{1,2})\s*\[([A-Za-z]{3,9})\]\s*-\s*(\d{4})$/);
      var y, mo, d;
      if (m) {
        d = +m[1]; mo = +m[2]; y = +m[4];
        var bracketMonth = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 }[m[3].slice(0, 3).toLowerCase()];
        if (bracketMonth !== mo) return '';
      }
      else if ((m = raw.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[T ].*)?$/))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
      else if ((m = raw.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/))) { d = +m[1]; mo = +m[2]; y = +m[3]; }
      else if ((m = raw.match(/^(\d{4})(\d{2})(\d{2})$/)) && +m[2] >= 1 && +m[2] <= 12) { y = +m[1]; mo = +m[2]; d = +m[3]; }
      else if ((m = raw.match(/^(\d{2})(\d{2})(\d{4})$/))) { d = +m[1]; mo = +m[2]; y = +m[3]; }
      else return '';
      var date = new Date(Date.UTC(y, mo - 1, d));
      if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return '';
      return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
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
      return (d.length === 10 && d[0] !== '0') || (d.length === 17 && /^(19|20)/.test(d));
    }

    function siteGenderId(m) {
      var g = pick(m, ['gender_id', 'gender']);
      if (g === 1 || g === '1' || /^male$/i.test(String(g))) return 23;
      if (g === 2 || g === '2' || /^female$/i.test(String(g))) return 24;
      if (g === 3 || g === '3' || /other|trans/i.test(String(g))) return 95;
      return Number(g) || 0;
    }
    function normalizeAuditMember(m, isHead) {
      var out = Object.assign({}, m || {});
      out.relation_id = isHead ? 260 : Number(pick(out, ['relation_id', 'relationship_id']) || ({ Self: 260, Husband: 159, Wife: 186, Son: 160, Daughter: 161 }[String(out.relation || '')] || 0));
      out.gender_id = siteGenderId(out);
      out.nid_or_brn = pick(out, ['nid_or_brn', 'nid', 'brn', 'brn_id', 'verification_number']);
      var rawDob = pick(out, ['date_of_birth', 'dob', 'birth_date', 'dateOfBirth']); out.date_of_birth = parseDobValue(rawDob) || rawDob; out.dob = out.date_of_birth;
      out.education_id = pick(out, ['education_id', 'education_status_id']);
      out.income = pick(out, ['income', 'yearly_income', 'estimate_annual_income']);
      out.health_status_id = pick(out, ['health_status_id', 'health_condition_id']);
      if (isHead && !out.livelihood_profession_id && out.profession && Number(out.profession) >= 210) {
        out.livelihood_profession_id = out.profession;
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
        applicant: !!(slots.applicant || directImage(['applicant', 'photo', 'image', 'applicant_photo']) || hasPhoto(head, applicantKeys) || hasPhoto(dumpHead, applicantKeys) || missingFlag(head, applicantMissingKeys) || missingFlag(dumpHead, applicantMissingKeys)),
        signature: !!(slots.signature || directImage(['signature']) || hasPhoto(head, signatureKeys) || hasPhoto(dumpHead, signatureKeys) || missingFlag(head, signatureMissingKeys) || missingFlag(dumpHead, signatureMissingKeys)),
        house: !!(slots.house || directImage(['house', 'house_image', 'house_photo']) || hasPhoto(head, houseKeys) || hasPhoto(dumpHead, houseKeys) || missingFlag(head, houseMissingKeys) || missingFlag(dumpHead, houseMissingKeys)),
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
    function normalizeAuditPayload(payload, meta) {
      var app = unwrap(payload);
      if (!app || typeof app !== 'object' || Array.isArray(app)) app = {};
      var dump = app.full_form_dump && typeof app.full_form_dump === 'object' ? app.full_form_dump : null;
      var panelRecord = !!(app.head && !app.application);
      var defaults = app.form_defaults && typeof app.form_defaults === 'object' ? app.form_defaults : {};
      var head = {};
      // Exported panel JSON keeps identity on head, while pulled site
      // fields (mobile/date_of_birth/photos) may only be in the dump;
      // corrections are the intended current values. Merge non-empty
      // fields in that order so blanks never erase a real value.
      [dump && dump.head_data, app.application, app.applicant, app.head,
        app.corrections && app.corrections.head].forEach(function (src) {
        if (!src || typeof src !== 'object') return;
        Object.keys(src).forEach(function (k) {
          if (src[k] !== undefined && src[k] !== null && src[k] !== '') head[k] = src[k];
        });
      });
      if (!Object.keys(head).length) head = Object.assign({}, app);
      var rawMembersForMobile = app.family_members || app.members || (dump && dump.family_members_raw) || [];
      var selfRow = Array.isArray(rawMembersForMobile) ? rawMembersForMobile.find(function (m) {
        return m && (Number(m.relation_id || m.relationship_id) === 260 || String(m.relation || '') === 'Self');
      }) : null;
      head.mobile = normalizeMobileValue(pick(head, ['mobile_number', 'mobile', 'phone', 'phone_number', 'contact_number', 'mobile_no'])
        || pick(selfRow, ['mobile_number', 'mobile', 'phone', 'phone_number', 'contact_number'])
        || pick(defaults, ['mobile_number', 'mobile', 'phone']));
      head.mobile_number = head.mobile;
      head.date_of_birth = parseDobValue(pick(head, ['dob', 'date_of_birth', 'birth_date'])) || pick(head, ['dob', 'date_of_birth', 'birth_date']);
      head.dob = head.date_of_birth;
      head.village = pick(head, ['village', 'village_name']) || defaults.village || '';
      head.address_text = pick(head, ['address_text', 'address']) || head.village;
      head.ward_no = pick(head, ['ward_no', 'ward', 'address_ward_name']) || defaults.ward_no || '';
      head.post_code = pick(head, ['post_code', 'postcode', 'address_post_code']) || defaults.post_code || '';
      head.bank_account_number = pick(head, ['bank_account_number', 'account_number', 'bank_account_no']);
      var explicitMfsNumber = pick(head, ['mfs_number', 'mfs_account_number', 'mobile_banking_number']);
      var mfsProvider = pick(head, ['mfs_provider_id', 'mfs_id'])
        || pick(defaults.program_fields, ['138'])
        || pick(app.program_fields, ['138']);
      head.mfs_number = normalizeMobileValue(explicitMfsNumber
        || (mfsProvider && Number(mfsProvider) !== 684 ? head.mobile_number : ''));
      var rawMembers = app.family_members || app.members || head.family_members
        || (dump && dump.family_members_raw) || [];
      if (!Array.isArray(rawMembers)) rawMembers = [];
      var members = rawMembers.map(function (m) { return normalizeAuditMember(m, false); });
      if (panelRecord) {
        var headId = digits(pick(head, ['nid', 'nid_or_brn', 'brn_id', 'verification_number']));
        var alreadyHead = members.some(function (m) {
          return m.relation_id === 260 || (headId && digits(m.nid_or_brn) === headId);
        });
        if (!alreadyHead) members = [normalizeAuditMember(head, true)].concat(members);
      } else if (!members.length && (head.name_en || head.name_bn)) {
        members = [normalizeAuditMember(head, true)];
      }
      return { app: app, head: head, members: members, photos: photoPresence(payload, meta), panelRecord: panelRecord };
    }
    function auditApplication(payload, meta) {
      meta = meta || {};
      var normalized = normalizeAuditPayload(payload, meta);
      var app = normalized.app;
      var head = normalized.head;
      var members = normalized.members;
      var fields = fieldMap(app);
      var findings = [];
      function add(sev, msg) { findings.push({ severity: sev, message: msg }); }
      function val(obj, keys, fieldIds) {
        var v = pick(obj, keys);
        if (v !== '') return v;
        if (fieldIds) for (var i = 0; i < fieldIds.length; i++) if (fields[fieldIds[i]] !== undefined && fields[fieldIds[i]] !== '') return fields[fieldIds[i]];
        return '';
      }
      if (!pick(head, ['name_en', 'name']) && !pick(head, ['name_bn'])) add('high', 'Head name missing');
      if (!pick(head, ['mobile', 'mobile_number', 'phone', 'phone_number', 'contact_number'])) add('high', 'Head mobile missing');
      else if (!/^01\d{9}$/.test(normalizeMobileValue(pick(head, ['mobile', 'mobile_number', 'phone', 'phone_number', 'contact_number'])))) add('medium', 'Head mobile format looks wrong');
      if (!pick(head, ['address_text', 'village', 'village_name', 'address'])) add('medium', 'Address/village missing');
      if (!pick(head, ['ward_no', 'ward', 'address_ward_name'])) add('low', 'Ward missing');
      // Postcode is intentionally ignored: official-site postcode errors are not an audit issue.
      var mfs = val(head, ['mfs_provider_id', 'mfs_id'], ['138']);
      var mfsNumber = normalizeMobileValue(pick(head, ['mfs_number', 'mfs_account_number', 'mobile_banking_number'])
        || (mfs && Number(mfs) !== 684 ? pick(head, ['mobile_number', 'mobile', 'phone', 'phone_number', 'contact_number']) : ''));
      if (mfs && Number(mfs) !== 684 && !mfsNumber) add('medium', 'MFS selected but MFS number missing');
      if (mfsNumber && !/^01\d{9}$/.test(digits(mfsNumber))) add('medium', 'MFS number format looks wrong');
      var seenIds = {}, hashes = { nid: [], mobile: [], bank: [], dob: [] };
      var headMobile = normalizeMobileValue(pick(head, ['mobile', 'mobile_number', 'phone', 'phone_number', 'contact_number']));
      if (headMobile) hashes.mobile.push(hashValue(headMobile));
      var bank = digits(pick(head, ['bank_account_number', 'account_number']));
      if (bank) hashes.bank.push(hashValue(bank));
      var hasSpouse = false, hasHusband = false, hasWife = false;
      members.forEach(function (m, idx) {
        var label = 'Member ' + (idx + 1) + (pick(m, ['name_en', 'name_bn', 'name']) ? ' (' + pick(m, ['name_en', 'name_bn', 'name']) + ')' : '');
        var id = pick(m, ['nid_or_brn', 'nid', 'brn', 'brn_id', 'verification_number']);
        var dob = pick(m, ['date_of_birth', 'dob']); var dobIso = parseDobValue(dob); if (dobIso) hashes.dob.push(hashValue(dobIso));
        var age = ageFromDob(dob);
        var relation = Number(pick(m, ['relation_id', 'relationship_id']) || 0);
        var gender = Number(pick(m, ['gender_id', 'gender']) || 0);
        var marital = Number(pick(m, ['maritial_status_id', 'marital_status_id']) || 0);
        var profession = Number(pick(m, ['livelihood_profession_id', 'profession_id']) || 0);
        if (relation === 159 || m.relation === 'Husband') { hasSpouse = true; hasHusband = true; }
        if (relation === 186 || m.relation === 'Wife') { hasSpouse = true; hasWife = true; }
        if (!pick(m, ['name_en', 'name']) && !pick(m, ['name_bn'])) add('high', label + ': name missing');
        if (!dob) add('high', label + ': date of birth missing');
        else if (age === null || age < 0 || age > 120) add('high', label + ': date of birth looks wrong');
        if (!id) add('medium', label + ': NID/BRN missing');
        else if (!validId(id)) add('high', label + ': NID/BRN format looks wrong');
        else {
          var h = hashValue(id); hashes.nid.push(h);
          if (seenIds[h]) add('high', label + ': duplicate NID/BRN inside household');
          seenIds[h] = true;
        }
        if (idx > 0 || relation !== 260) {
          if (!pick(m, ['father_name_bn', 'father_name'])) add('medium', label + ': father name missing');
          if (!pick(m, ['mother_name_bn', 'mother_name'])) add('medium', label + ': mother name missing');
        }
        if ((relation === 159 && gender === 24) || (relation === 186 && gender === 23)) add('high', label + ': relation/gender mismatch');
        if (relation === 260 && gender === 23) add('high', label + ': Family Card head is male');
        if (age !== null && age < 18 && [101, 103, 104, 244, 245, 276].indexOf(marital) >= 0) add('high', label + ': under 18 but marital status is not unmarried');
        if (age !== null && age >= 6 && age <= 24 && profession === 220 && Number(pick(m, ['is_currently_student']) || 0) !== 1) add('medium', label + ': Student profession but student flag is No');
        if (age !== null && age < 6 && profession === 220) add('medium', label + ': under 6 but profession is Student');
        var edu = Number(pick(m, ['education_id', 'education_status_id']) || 0), lit = Number(pick(m, ['literacy_id']) || 0);
        if (edu === 88 && lit === 243) add('medium', label + ': illiterate education but literacy says literate');
        if (edu > 88 && lit === 241) add('low', label + ': education present but literacy says illiterate');
        var income = Number(pick(m, ['income', 'yearly_income', 'estimate_annual_income']) || 0);
        if ([210,211,212,213,214,215,216,217,218,219,221].indexOf(profession) >= 0 && age !== null && age >= 18 && income === 0) add('medium', label + ': earning profession but income 0');
        if (income < 0 || income > 10000000) add('medium', label + ': income looks unusual');
        var ssnp = Number(pick(m, ['is_ssnp_covered']) || 0), dss = Number(pick(m, ['is_dss_training_or_financial_benefit']) || 0);
        var cards = pick(m, ['facilities_ids', 'govt_card_ids', 'card_ids']);
        var cardList = Array.isArray(cards) ? cards.map(Number) : (cards ? [Number(cards)] : []);
        if (cardList.length && cardList.indexOf(185) < 0 && !ssnp) add('medium', label + ': Govt card selected but SSNP is No');
        if (ssnp && cardList.indexOf(162) >= 0 && !dss) add('medium', label + ': SSNP + Social Welfare Allowance but DSS is No');
        if (dss && !ssnp) add('medium', label + ': DSS Yes but SSNP No');
        var disabled = Number(pick(m, ['is_disabled', 'disabled']) || 0), health = Number(pick(m, ['health_status_id', 'health_condition_id']) || 0);
        if (disabled && health && health !== 206) add('medium', label + ': disabled Yes but health is not disability');
        if (health === 206 && !disabled) add('medium', label + ': health disability but disabled flag No');
        if (disabled && !pick(m, ['disability_type_id'])) add('low', label + ': disability type missing');
      });
      var headMarital = Number(pick(head, ['maritial_status_id', 'marital_status_id']) || (members[0] && pick(members[0], ['maritial_status_id', 'marital_status_id'])) || 0);
      if (headMarital === 101 && members.length > 1 && !hasSpouse) add('low', 'Head married but no spouse member found');
      if ((hasHusband || hasWife) && headMarital && headMarital !== 101) add('medium', 'Spouse member present but head marital status is not married');
      var cash = app.cash_usages || head.cash_usages || [];
      if (Array.isArray(cash) && cash.length) {
        var total = cash.reduce(function (sum, c) { return sum + Number(c.amount || c.value || 0); }, 0);
        if (total !== 2500) add('high', 'Cash usage total is ' + total + ', expected 2500');
      }
      var pmtText = JSON.stringify(fields);
      if (!Object.keys(fields).length) add('low', 'PMT/form field data not found in application JSON');
      else {
        if (/559/.test(pmtText) && /568/.test(pmtText) === false) add('low', 'PMT asset/electricity combination should be checked');
      }
      if (normalized.photos.known) {
        if (!normalized.photos.applicant) add('low', 'Applicant photo missing');
        if (!normalized.photos.signature) add('low', 'Signature photo missing');
        if (!normalized.photos.house) add('low', 'House photo missing');
      }
      var weights = { high: 18, medium: 9, low: 4 };
      var penalty = findings.reduce(function (s, f) { return s + (weights[f.severity] || 5); }, 0);
      var score = Math.max(0, 100 - penalty);
      return {
        key: meta.key || ((meta.listKind || meta.source || 'applied') + ':' + (meta.id || meta.label || pick(head, ['id']) || '')),
        label: String(meta.label || meta.key || ''),
        source: String(meta.source || meta.listKind || ''),
        photos: normalized.photos,
        listKind: meta.listKind || '', id: String(meta.id || pick(head, ['id']) || ''),
        score: score, findings: findings,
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
                out.push({
                  type: type, hash: h, keys: [seen[k].key, a.key],
                  message: 'Duplicate ' + (type === 'nid' ? 'NID/BRN' : type) + ' across '
                    + (seen[k].label || seen[k].key) + ' and ' + (a.label || a.key)
                });
              }
            } else if (!seen[k]) seen[k] = a;
          });
        });
      });
      return out;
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
      var compactDigits = String(text || '');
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
      var memberMatch = String(text || '').match(/(?:family\s*)?members?\s*[:\-]?\s*(\d{1,2})\b/i)
        || String(text || '').match(/total\s*(?:family\s*)?members?\s*[:\-]?\s*(\d{1,2})\b/i);
      return {
        ids: Array.from(new Set(ids)), mobiles: Array.from(new Set(mobiles)),
        dobs: Array.from(new Set(dobs)), memberCount: memberMatch ? Number(memberMatch[1]) : null,
        hasApplicationId: /application\s*(?:id|no|number)|tracking\s*(?:id|no|number)/i.test(text),
        hasEnglishName: /[A-Z][A-Z .'-]{4,}/.test(text)
      };
    }
    function pdfSections(text, metadata) {
      var hay = (String(text || '') + ' ' + String(metadata && metadata.title || '')).toLowerCase();
      var defs = [
        ['programme', /programme|program|family card/],
        ['photos/signature', /photo|signature|applicant image/],
        ['personal', /personal|applicant|father|mother/],
        ['permanent/collection address', /permanent|collection|address|village|ward/],
        ['bank/MFS', /bank|mfs|bkash|nagad|rocket|account/],
        ['PMT', /\bpmt\b|electricity|latrine|cooking|drinking water|assets/],
        ['members/cash', /member|cash|allowance|2500/]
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
    async function auditPdfFiles(files) {
      var list = Array.prototype.slice.call(files || []);
      var audits = [], errors = [], totalBytes = 0;
      if (list.length > 20) {
        errors.push({ name: 'Selection', message: 'Too many PDFs; first 20 checked.' });
        list = list.slice(0, 20);
      }
      var reference = (helperState.jsonAudits && helperState.jsonAudits[0]) || helperState.lastAudit || null;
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
          var fields = pdfFieldPresence(info.text);
          var sections = pdfSections(info.text, info.metadata);
          var findings = [];
          function add(sev, msg) { findings.push({ severity: sev, message: msg }); }
          if (!info.hasEof) add('medium', 'PDF EOF marker missing; file may be incomplete.');
          if (info.encrypted) add('medium', 'PDF is encrypted; text extraction may be limited.');
          if (!info.pages) add('medium', 'PDF page count could not be read.');
          else if (info.pages !== 5) add('low', 'PDF has ' + info.pages + ' page(s); official Family Card PDF is usually 5 pages.');
          if (!/family card/i.test(info.metadata.title || '')) add('low', 'PDF title does not say Family Card application.');
          if (!info.textAvailable) {
            add('medium', 'PDF text unavailable (scanned/image PDF or broken glyph mapping); only file, metadata, page and image checks were done.');
          } else {
            if (!fields.ids.length) add('medium', 'No extractable NID/BRN found in PDF text.');
            if (!fields.mobiles.length) add('medium', 'No extractable mobile number found in PDF text.');
            if (!fields.dobs.length) add('low', 'No extractable date of birth found in PDF text.');
            if (!fields.hasEnglishName) add('low', 'No extractable English name found in PDF text.');
            if (sections.length < 4) add('low', 'Only ' + sections.length + ' expected PDF section(s) recognized from extractable text.');
          }
          if (!info.images) add('low', 'No embedded photo/signature image found in PDF.');
          if (reference && info.textAvailable) {
            var refHashes = reference.hashes || {};
            function intersects(values, hashes) {
              return values.some(function (v) { return (hashes || []).indexOf(hashValue(v)) >= 0; });
            }
            if (fields.ids.length && refHashes.nid && refHashes.nid.length && !intersects(fields.ids, refHashes.nid)) add('high', 'PDF NID/BRN does not match the checked JSON/current family.');
            if (fields.mobiles.length && refHashes.mobile && refHashes.mobile.length && !intersects(fields.mobiles, refHashes.mobile)) add('high', 'PDF mobile does not match the checked JSON/current family.');
            if (fields.dobs.length && refHashes.dob && refHashes.dob.length && !intersects(fields.dobs, refHashes.dob)) add('medium', 'PDF date of birth does not match the checked JSON/current family.');
            var refName = String(reference.summary && reference.summary.headName || '');
            if (/[A-Za-z]/.test(refName)) {
              var compactText = info.text.toUpperCase().replace(/[^A-Z]/g, '');
              var compactName = refName.toUpperCase().replace(/[^A-Z]/g, '');
              if (compactName && compactText.indexOf(compactName) < 0) add('medium', 'PDF English head name does not match the checked JSON/current family.');
            }
            if (fields.memberCount !== null && reference.summary && fields.memberCount !== reference.summary.memberCount) add('medium', 'PDF member count does not match the checked JSON/current family.');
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
            summary: { headName: 'Official PDF', memberCount: fields.memberCount || 0 },
            pdf: {
              version: info.version, pages: info.pages, images: info.images,
              textAvailable: info.textAvailable, encrypted: info.encrypted,
              metadata: info.metadata, sections: sections,
              fields: {
                ids: fields.ids.length, mobiles: fields.mobiles.length, dobs: fields.dobs.length,
                memberCount: fields.memberCount, applicationId: fields.hasApplicationId,
                englishName: fields.hasEnglishName
              }
            },
            checkedAt: new Date().toISOString()
          });
        } catch (e) {
          errors.push({ name: name, message: errorMessage(e, 'Could not check PDF.') });
        }
      }
      helperState.pdfAudits = audits;
      helperState.pdfErrors = errors;
      helperState.pdfProgress = audits.length + ' PDF checked' + (errors.length ? ', ' + errors.length + ' failed' : '');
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
      var audits = [], errors = [], totalBytes = 0;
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
          audits.push(auditApplication(payload, {
            key: 'json:' + i + ':' + name, label: name, source: 'json', checkPhotos: true
          }));
        } catch (e) {
          errors.push({ name: name, message: errorMessage(e, 'Could not check JSON.') });
        }
      }
      var duplicates = findCrossDuplicates(audits);
      helperState.jsonAudits = audits;
      helperState.jsonErrors = errors;
      helperState.jsonDuplicates = duplicates;
      helperState.jsonProgress = audits.length + ' JSON checked'
        + (errors.length ? ', ' + errors.length + ' failed' : '')
        + (duplicates.length ? ', ' + duplicates.length + ' cross-file duplicate(s)' : '');
      if (audits.length) helperState.lastAudit = audits[0];
      return { audits: audits, errors: errors, duplicates: duplicates };
    }
    window.addEventListener('FC_HELPER_CHECK_CURRENT_REQUEST', function (event) {
      try {
        var detail = event && event.detail || {};
        if (!detail.payload || typeof detail.payload !== 'object') throw new Error('Nothing to check in the AI panel yet.');
        var audit = auditPanelRecord(detail.payload, {
          key: 'panel:current', label: 'Current panel', source: 'panel', photoPresence: detail.photoPresence
        });
        helperState.jsonAudits = [audit];
        helperState.jsonErrors = [];
        helperState.jsonDuplicates = [];
        helperState.jsonProgress = 'Current panel checked: score ' + audit.score;
        helperState.lastAudit = audit;
        window.dispatchEvent(new CustomEvent('FC_HELPER_CHECK_CURRENT_RESULT', {
          detail: { success: true, requestId: detail.requestId || '', audit: audit }
        }));
      } catch (e) {
        window.dispatchEvent(new CustomEvent('FC_HELPER_CHECK_CURRENT_RESULT', {
          detail: { success: false, requestId: detail && detail.requestId || '', message: errorMessage(e, 'Current check failed.') }
        }));
      }
    });
    async function fetchApplication(row) {
      var vm = findAxiosVm();
      if (!vm) throw new Error('Site login/session not found.');
      var id = encodeURIComponent(row.id);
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
      var audit = auditApplication(payload, { key: row.key, listKind: row.kind, id: row.id });
      if (payload && payload._pdfOnly) audit.findings.unshift({ severity: 'medium', message: 'JSON unavailable; PDF exists but detailed audit could not run' });
      var stored = {
        key: audit.key, listKind: audit.listKind, id: audit.id, score: audit.score,
        counts: audit.counts, topFindings: audit.findings.slice(0, 8), summary: audit.summary,
        hashes: audit.hashes, checkedAt: audit.checkedAt
      };
      await storagePut('auditIndex', stored);
      helperState.audits[row.key] = stored;
      helperState.lastAudit = audit;
      return audit;
    }
    async function batchCheck(rows, label) {
      if (helperState.running) return { done: 0, failed: 0, message: 'Check already running' };
      rows = (rows || []).filter(function (r) { return r && r.id; }).slice(0, 500);
      helperState.running = true; helperState.stop = false;
      var done = 0, failed = 0, index = 0;
      async function worker() {
        while (!helperState.stop && index < rows.length) {
          var row = rows[index++];
          helperState.progress = (label || 'Checking') + ' ' + (done + failed + 1) + '/' + rows.length + ' — ' + row.key;
          renderHelper();
          try { await checkRow(row); done++; } catch (e) { failed++; }
        }
      }
      try { await Promise.all([worker(), worker(), worker()]); }
      finally {
        helperState.running = false;
        helperState.progress = 'Check finished: ' + done + ' done, ' + failed + ' failed' + (helperState.stop ? ' (stopped)' : '');
        renderHelper();
      }
      return { done: done, failed: failed };
    }
    async function loadStored() {
      var audits = await storageAll('auditIndex');
      audits.forEach(function (a) { helperState.audits[a.key] = a; });
      var notes = await storageAll('notes');
      notes.forEach(function (n) { helperState.notes[n.key] = n; });
    }
    function rowMatches(row) {
      var q = helperState.query.trim().toLowerCase();
      var audit = helperState.audits[row.key];
      var note = helperState.notes[row.key] || {};
      if (q) {
        var hay = [row.id, row.name, row.mobile, row.nid, row.village, row.ward,
          audit && audit.summary && audit.summary.headName,
          audit && audit.summary && audit.summary.members.map(function (m) { return m.name; }).join(' '),
          note.note, (note.tags || []).join(' ')].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      var st = helperState.status;
      if (st === 'checked' && !audit) return false;
      if (st === 'unchecked' && audit) return false;
      if (st === 'permanent' && note.mark !== 'permanent') return false;
      if (st === 'unverified' && !/unverified|pending|0/i.test(row.status + ' ' + row.verified)) return false;
      if (st === 'verified' && !/verified|approved|1/i.test(row.status + ' ' + row.verified)) return false;
      if (st === 'rejected' && !/reject/i.test(row.status)) return false;
      if (helperState.tag && (note.tags || []).join(',').toLowerCase().indexOf(helperState.tag.toLowerCase()) < 0) return false;
      var date = String(row.date || '').slice(0, 10);
      if (helperState.dateFrom && date && date < helperState.dateFrom) return false;
      if (helperState.dateTo && date && date > helperState.dateTo) return false;
      return true;
    }
    function visibleRows() {
      var rows = helperState.rows.filter(rowMatches);
      if (helperState.sort === 'name') rows.sort(function (a, b) { return a.name.localeCompare(b.name); });
      if (helperState.sort === 'date') rows.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      if (helperState.sort === 'score') rows.sort(function (a, b) {
        var aa = helperState.audits[a.key], bb = helperState.audits[b.key];
        return (aa ? aa.score : 999) - (bb ? bb.score : 999);
      });
      return rows;
    }
    async function wholeListSearch(kind) {
      await loadStored();
      var whole = await fetchWholeList(kind, 100);
      helperState.rows = whole.rows; helperState.total = whole.total;
      helperState.progress = 'Whole list loaded: ' + whole.rows.length + '/' + whole.total + (whole.capped ? ' (capped)' : '');
      renderHelper();
      return visibleRows();
    }
    function rowsToCsv(rows) {
      var cols = ['id', 'name', 'mobile', 'nid', 'dob', 'status', 'date', 'village', 'ward', 'members'];
      function cell(v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
      return [cols.join(',')].concat((rows || []).map(function (r) {
        return cols.map(function (c) { return cell(r[c]); }).join(',');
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
      doc.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>@page{size:A4 landscape;margin:10mm}body{font-family:Arial,sans-serif;font-size:11px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:4px;text-align:left;vertical-align:top}</style></head><body>' + body + '</body></html>');
      doc.close();
      setTimeout(function () { try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (e) {} setTimeout(function () { frame.remove(); }, 1000); }, 250);
    }
    function fieldListHtml(rows) {
      return '<h2>Family Card field list</h2><table><thead><tr><th>#</th><th>Application</th><th>Status/date</th><th>Applicant</th><th>Mobile</th><th>ID/DOB</th><th>Village/ward</th><th>Members</th><th>Note/tags</th><th>Top problems</th></tr></thead><tbody>' +
        rows.map(function (r, i) {
          var a = helperState.audits[r.key], n = helperState.notes[r.key] || {};
          return '<tr><td>' + (i + 1) + '</td><td>' + esc(r.id) + '</td><td>' + esc(r.status + ' ' + r.date) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.mobile) + '</td><td>' + esc(r.nid + ' ' + r.dob) + '</td><td>' + esc(r.village + ' ' + r.ward) + '</td><td>' + esc(r.members) + '</td><td>' + esc((n.note || '') + ' ' + (n.tags || []).join(',')) + '</td><td>' + esc(a ? a.topFindings.map(function (f) { return f.message; }).join('; ') : '') + '</td></tr>';
        }).join('') + '</tbody></table>';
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
    function applyHelperTheme(theme) {
      helperTheme = theme === 'dark' ? 'dark' : theme === 'light' ? 'light' : helperTheme;
      var root = document.getElementById('fc-helper-root');
      if (root) root.classList.toggle('fch-dark', helperTheme === 'dark'
        || (!helperTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches));
    }
    function setAiPanel(open) {
      try { window.dispatchEvent(new CustomEvent('FC_HELPER_AI_PANEL', { detail: { open: !!open } })); } catch (e) {}
    }
    async function openHelper(theme) {
      ensureHelperUi();
      applyHelperTheme(theme);
      var panel = document.getElementById('fc-helper-panel');
      if (!panel) return;
      panel.classList.add('open');
      setAiPanel(false);
      await loadStored();
      if (currentPage().kind === 'list' && !helperState.rows.length) await refreshList();
      renderHelper();
    }
    function closeHelper(backToAi) {
      var panel = document.getElementById('fc-helper-panel');
      if (panel) panel.classList.remove('open');
      if (backToAi) setAiPanel(true);
    }
    window.addEventListener('FC_HELPER_OPEN_REQUEST', function (event) {
      openHelper(event && event.detail && event.detail.theme);
    });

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
        '#fc-helper-panel{position:fixed;top:0;bottom:0;right:0;left:auto;width:min(760px,94vw);height:100%;z-index:2147483001;background:radial-gradient(520px 260px at 8% -80px,rgba(59,130,246,.58),rgba(59,130,246,0) 70%),radial-gradient(460px 240px at 96% 8%,rgba(16,185,129,.48),rgba(16,185,129,0) 72%),radial-gradient(520px 320px at 50% 108%,rgba(99,102,241,.28),rgba(99,102,241,0) 74%),linear-gradient(180deg,#dbeafe 0%,#eef2ff 190px,#f8fafc 460px,#ecfdf5 100%);color:var(--fch-text);border-left:1px solid var(--fch-border);border-top-left-radius:16px;border-bottom-left-radius:16px;box-shadow:-16px 0 48px rgba(15,23,42,.22);display:flex;flex-direction:column;font-size:13px;line-height:1.5;overflow:hidden;transform:translateX(105%);transition:transform .3s cubic-bezier(.16,1,.3,1);pointer-events:none}' +
        '#fc-helper-root.fch-dark #fc-helper-panel{background:radial-gradient(520px 260px at 8% -80px,rgba(59,130,246,.38),rgba(59,130,246,0) 70%),radial-gradient(460px 240px at 96% 8%,rgba(16,185,129,.3),rgba(16,185,129,0) 72%),linear-gradient(180deg,#172033 0%,#09090b 420px,#06251d 100%)}' +
        '#fc-helper-panel.open{transform:translateX(0);pointer-events:auto}' +
        '@media(max-width:768px){#fc-helper-panel{top:auto;left:0;right:0;width:100%;height:90vh;max-height:850px;border-left:0;border-radius:20px 20px 0 0;box-shadow:0 -12px 40px rgba(15,23,42,.3);transform:translateY(105%)}#fc-helper-panel.open{transform:translateY(0)}}' +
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
        '@media(prefers-reduced-motion:reduce){#fc-helper-panel{transition:none}}' +
        '</style>' +
        '<section id="fc-helper-panel" aria-label="Family Card Helper"></section>';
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
    async function refreshList() {
      var page = currentPage();
      if (page.kind !== 'list') { helperState.progress = 'Open a list page for list helper.'; renderHelper(); return; }
      try {
        helperState.progress = 'Loading list…'; renderHelper();
        var result = await fetchListPage(page.listKind, helperState.page, rowsPerPage());
        helperState.rows = result.rows; helperState.total = result.total;
        helperState.progress = 'Loaded ' + result.rows.length + ' of ' + result.total;
      } catch (e) { helperState.progress = 'List load failed: ' + errorMessage(e, 'unknown error'); }
      renderHelper();
      augmentSiteTable();
    }
    function selectedRows() {
      return helperState.rows.filter(function (r) { return helperState.selected[r.key]; });
    }
    function ageChip(row) {
      var d = new Date(row.updated || row.date);
      if (isNaN(d)) return '';
      var days = Math.floor((Date.now() - d.getTime()) / 86400000);
      if (days >= 7) return '<span class="fch-badge fch-bad">' + days + 'd old</span>';
      if (days >= 3) return '<span class="fch-badge fch-warn">' + days + 'd old</span>';
      return '<span class="fch-badge">' + days + 'd</span>';
    }

    function photoBadges(audit) {
      var p = audit && audit.photos || {};
      function badge(label, ok) {
        return '<span class="fch-badge ' + (ok ? 'fch-ok' : 'fch-warn') + '">' + label + ' ' + (ok ? '✓' : 'missing') + '</span>';
      }
      if (!p.known) return '<span class="fch-badge">Form photos not in export</span>'
        + '<span class="fch-badge">Source images ' + Number(p.sourceImages || 0) + '</span>'
        + '<span class="fch-badge">NID uploads ' + Number(p.nidUploads || 0) + '</span>';
      return badge('Applicant photo', p.applicant) + badge('Signature', p.signature) + badge('House photo', p.house)
        + '<span class="fch-badge">NID uploads ' + Number(p.nidUploads || 0) + '</span>';
    }
    function jsonCheckHtml() {
      var audits = helperState.jsonAudits || [], errors = helperState.jsonErrors || [], dups = helperState.jsonDuplicates || [];
      var pdfAudits = helperState.pdfAudits || [], pdfErrors = helperState.pdfErrors || [];
      return '<section class="fch-card"><div class="fch-card-head"><div class="fch-title-group">' +
         '<span class="fch-step">✓</span><h2 class="fch-title">Check JSON / PDF</h2></div>' +
         '<span class="fch-badge">' + audits.length + ' JSON · ' + pdfAudits.length + ' PDF checked</span></div>' +
        '<p style="margin:0 0 9px;color:var(--fch-sub)">Select exported Family Card JSON or official website PDF files. This only checks them — it never imports or overwrites the current panel family. PDF check uses extractable English names/IDs/dates/numbers and section presence; broken Bangla glyphs are tolerated.</p>' +
         '<div class="fch-tools"><button class="fch-btn fch-btn-accent" data-act="check-json">Check JSON</button>' +
        '<button class="fch-btn fch-btn-emerald" data-act="check-pdf">Check PDF</button>' +
        '<input type="file" data-json-input accept=".json,application/json" multiple hidden>' +
        '<input type="file" data-pdf-input accept=".pdf,application/pdf" multiple hidden>' +
        (audits.length || errors.length || pdfAudits.length || pdfErrors.length ? '<button class="fch-btn fch-btn-xs" data-act="clear-json">Clear results</button>' : '') +
        '</div>' +
        (helperState.jsonProgress ? '<div class="fch-status" role="status" style="margin-top:9px">' + esc(helperState.jsonProgress) + '</div>' : '') +
        (dups.length ? '<div class="fch-json-result"><span class="fch-badge fch-bad">Cross-file duplicates: ' + dups.length + '</span><ul class="fch-findings">' +
          dups.map(function (d) { return '<li>' + esc(d.message) + '</li>'; }).join('') + '</ul></div>' : '') +
        errors.map(function (e) {
          return '<div class="fch-json-result"><span class="fch-badge fch-bad">Could not check</span> <b>' + esc(e.name) + '</b><div>' + esc(e.message) + '</div></div>';
        }).join('') +
        audits.map(function (a) {
          var badge = a.score >= 85 ? 'fch-ok' : a.score >= 60 ? 'fch-warn' : 'fch-bad';
          return '<details class="fch-json-result" open><summary>' + esc(a.label || a.key) +
            ' <span class="fch-badge ' + badge + '">Score ' + a.score + '</span></summary>' +
            '<div class="fch-json-meta"><span class="fch-badge">' + esc(a.summary.headName || 'Head name missing') + '</span>' +
            '<span class="fch-badge">Members ' + a.summary.memberCount + '</span>' +
            '<span class="fch-badge fch-bad">High ' + a.counts.high + '</span>' +
            '<span class="fch-badge fch-warn">Medium ' + a.counts.medium + '</span>' +
            '<span class="fch-badge">Low ' + a.counts.low + '</span>' + photoBadges(a) + '</div>' +
            (a.findings.length
              ? '<ul class="fch-findings">' + a.findings.map(function (f) { return '<li><b>' + esc(f.severity) + '</b> ' + esc(f.message) + '</li>'; }).join('') + '</ul>'
              : '<p style="margin:8px 0 0">No findings.</p>') +
            '</details>';
        }).join('') +
        (helperState.pdfProgress ? '<div class="fch-status" role="status" style="margin-top:9px">' + esc(helperState.pdfProgress) + '</div>' : '') +
        pdfErrors.map(function (e) {
          return '<div class="fch-json-result"><span class="fch-badge fch-bad">Could not check PDF</span> <b>' + esc(e.name) + '</b><div>' + esc(e.message) + '</div></div>';
        }).join('') +
        pdfAudits.map(function (a) {
          var badge = a.score >= 85 ? 'fch-ok' : a.score >= 60 ? 'fch-warn' : 'fch-bad';
          var pdf = a.pdf || {}, fields = pdf.fields || {};
          return '<details class="fch-json-result" open><summary>' + esc(a.label || a.key) +
            ' <span class="fch-badge ' + badge + '">PDF Score ' + a.score + '</span></summary>' +
            '<div class="fch-json-meta"><span class="fch-badge">Pages ' + Number(pdf.pages || 0) + '</span>' +
            '<span class="fch-badge ' + (pdf.textAvailable ? 'fch-ok' : 'fch-warn') + '">Text ' + (pdf.textAvailable ? 'available' : 'unavailable') + '</span>' +
            '<span class="fch-badge">Images ' + Number(pdf.images || 0) + '</span>' +
            '<span class="fch-badge">IDs ' + Number(fields.ids || 0) + '</span>' +
            '<span class="fch-badge">Mobiles ' + Number(fields.mobiles || 0) + '</span>' +
            '<span class="fch-badge">Dates ' + Number(fields.dobs || 0) + '</span>' +
            '<span class="fch-badge">Sections ' + esc((pdf.sections || []).join(', ') || 'none recognized') + '</span></div>' +
            (a.findings.length ? '<ul class="fch-findings">' + a.findings.map(function (f) { return '<li><b>' + esc(f.severity) + '</b> ' + esc(f.message) + '</li>'; }).join('') + '</ul>' : '<p style="margin:8px 0 0">No findings.</p>') +
            '</details>';
        }).join('') +
        '</section>';
    }
    function renderHelper() {
      var panel = document.getElementById('fc-helper-panel');
      if (!panel || !panel.classList.contains('open')) return;
      var page = currentPage();
      var rows = visibleRows();
      var dup = findCrossDuplicates(Object.keys(helperState.audits).map(function (k) { return helperState.audits[k]; }));
      var audit = helperState.lastAudit;
      var pageLabel = page.listKind || page.kind;
      panel.innerHTML =
        '<nav class="fch-navbar"><div class="fch-brand"><div class="fch-logo">FC</div>' +
        '<div><h1>Family Card Pro</h1><span>Helper · ' + esc(pageLabel) + '</span></div></div>' +
        '<div class="fch-nav-right"><div class="fch-tabs" data-mode="helper" role="tablist"><span class="fch-tab-droplet" aria-hidden="true"></span>' +
        '<button type="button" class="fch-tab" data-act="ai" role="tab" aria-selected="false">AI</button>' +
        '<button type="button" class="fch-tab active" role="tab" aria-selected="true">Helper</button></div>' +
        '<span class="fch-conn"><span class="fch-dot"></span>' + esc(pageLabel) + '</span>' +
        '<button type="button" class="fch-icon-btn" data-act="close" title="Close" aria-label="Close Helper">×</button></div></nav>' +
        '<div class="fch-body">' + jsonCheckHtml() +
        '<section class="fch-card"><div class="fch-card-head"><div class="fch-title-group">' +
        '<span class="fch-step">1</span><h2 class="fch-title">List Helper</h2></div>' +
        '<span class="fch-badge">' + rows.length + '/' + helperState.rows.length + ' loaded · total ' + helperState.total + '</span></div>' +
        '<div class="fch-filter-grid">' +
        '<label class="fch-field fch-field-wide"><span>Search</span><input data-f="query" type="search" autocomplete="off" placeholder="Name, member, ID or mobile" value="' + esc(helperState.query) + '"></label>' +
        '<label class="fch-field"><span>Status</span><select data-f="status" aria-label="Status">' + [['all','All statuses'],['unverified','Unverified'],['verified','Verified'],['rejected','Rejected'],['checked','Checked'],['unchecked','Unchecked'],['permanent','Permanent']].map(function (st) { return '<option ' + (helperState.status === st[0] ? 'selected' : '') + ' value="' + st[0] + '">' + st[1] + '</option>'; }).join('') + '</select></label>' +
        '<label class="fch-field"><span>Tag</span><input data-f="tag" autocomplete="off" placeholder="e.g. urgent" value="' + esc(helperState.tag) + '"></label>' +
        '<label class="fch-field"><span>From date</span><input data-f="dateFrom" type="date" aria-label="From date" value="' + esc(helperState.dateFrom) + '"></label>' +
        '<label class="fch-field"><span>To date</span><input data-f="dateTo" type="date" aria-label="To date" value="' + esc(helperState.dateTo) + '"></label>' +
        '<label class="fch-field"><span>Sort by</span><select data-f="sort" aria-label="Sort by"><option value="default">Default order</option><option value="name" ' + (helperState.sort === 'name' ? 'selected' : '') + '>Name A–Z</option><option value="date" ' + (helperState.sort === 'date' ? 'selected' : '') + '>Newest date</option><option value="score" ' + (helperState.sort === 'score' ? 'selected' : '') + '>Audit score</option></select></label>' +
        '<label class="fch-field fch-rows-field"><span>Rows per page</span><select data-f="rowsPerPage" aria-label="Rows per page">' + [10,20,50,100].map(function (n) { return '<option value="' + n + '" ' + (rowsPerPage() === n ? 'selected' : '') + '>' + n + ' rows</option>'; }).join('') + '</select></label>' +
        '</div><div class="fch-action-grid">' +
        '<button class="fch-btn fch-btn-xs" data-act="refresh">Refresh list</button><button class="fch-btn fch-btn-xs" data-act="whole">Whole-list search</button>' +
        '<button class="fch-btn fch-btn-xs fch-btn-accent" data-act="check-selected">Check selected</button><button class="fch-btn fch-btn-xs fch-btn-accent" data-act="check-page">Check this page</button>' +
        '<button class="fch-btn fch-btn-xs fch-btn-emerald" data-act="unchecked-all">Unchecked all</button><button class="fch-btn fch-btn-xs" data-act="recheck-all">Recheck all</button>' +
        '<button class="fch-btn fch-btn-xs fch-btn-danger" data-act="stop">Stop</button><button class="fch-btn fch-btn-xs" data-act="copy-ids">Copy IDs</button><button class="fch-btn fch-btn-xs" data-act="copy-nid">Copy NID/BRN</button>' +
        '<button class="fch-btn fch-btn-xs" data-act="csv">CSV</button><button class="fch-btn fch-btn-xs" data-act="excel">Excel</button><button class="fch-btn fch-btn-xs" data-act="print">Print field list</button>' +
        '<button class="fch-btn fch-btn-xs" data-act="desktop">Desktop layout</button><button class="fch-btn fch-btn-xs" data-act="clear">Clear Helper Data</button>' +
        '</div></section>' +
        '<div class="fch-status" role="status">' + esc(helperState.progress || 'Ready') + ' · Showing ' + rows.length + '/' + helperState.rows.length + ' loaded, total ' + helperState.total + '. Selected ' + selectedRows().length + '.</div>' +
        (dup.length ? '<section class="fch-card"><span class="fch-badge fch-bad">Cross duplicates: ' + dup.length + '</span><ul class="fch-findings">' + dup.slice(0, 20).map(function (d) { return '<li>' + esc(d.message) + '</li>'; }).join('') + '</ul></section>' : '') +
        '<section class="fch-card"><div class="fch-card-head"><div class="fch-title-group">' +
        '<span class="fch-step">2</span><h2 class="fch-title">Applications</h2></div>' +
        '<span class="fch-badge">' + selectedRows().length + ' selected</span></div>' +
        '<div class="fch-table-wrap"><table class="fch-table"><thead><tr><th></th><th>ID</th><th>Applicant</th><th>Status</th><th>Date</th><th>Village/ward</th><th>Check</th><th>Note/tags</th><th></th></tr></thead><tbody>' +
        rows.map(function (r) {
          var a = helperState.audits[r.key], n = helperState.notes[r.key] || {};
          var badge = a ? '<span class="fch-badge ' + (a.score >= 85 ? 'fch-ok' : a.score >= 60 ? 'fch-warn' : 'fch-bad') + '">Score ' + a.score + '</span>' : '<span class="fch-badge">Unchecked</span>';
          var statusBadge = /reject/i.test(r.status) ? 'fch-bad' : /verified|approved/i.test(r.status) ? 'fch-ok' : 'fch-warn';
          return '<tr><td><input type="checkbox" data-sel="' + esc(r.key) + '" ' + (helperState.selected[r.key] ? 'checked' : '') + '></td>' +
            '<td>' + esc(r.id) + '</td><td>' + esc(r.name) + '<br><small>' + esc(r.mobile + ' ' + r.nid) + '</small></td>' +
            '<td><span class="fch-badge ' + statusBadge + '">' + esc(r.status || 'unknown') + '</span> ' + ageChip(r) + (r.progress !== '' ? ' <span class="fch-badge">' + esc(r.progress) + '%</span>' : '') + '</td>' +
            '<td>' + esc(String(r.date).slice(0, 10)) + '</td><td>' + esc(r.village + ' ' + r.ward) + '</td><td>' + badge + '</td>' +
            '<td>' + esc((n.mark || '') + ' ' + (n.tags || []).join(',') + ' ' + (n.note || '')) + '</td>' +
            '<td><button class="fch-btn fch-btn-xs fch-btn-accent" data-check="' + esc(r.key) + '">Check</button> <button class="fch-btn fch-btn-xs" data-note="' + esc(r.key) + '">Note</button></td></tr>';
        }).join('') + '</tbody></table></div></section>' +
        (audit ? '<section class="fch-card"><div class="fch-card-head"><div class="fch-title-group">' +
          '<span class="fch-step">3</span><h2 class="fch-title">Audit ' + esc(audit.key) + '</h2></div>' +
          '<span class="fch-badge ' + (audit.score >= 85 ? 'fch-ok' : audit.score >= 60 ? 'fch-warn' : 'fch-bad') + '">Score ' + audit.score + '</span></div>' +
          '<p style="margin:0">' + esc(audit.summary.headName) + ', members ' + audit.summary.memberCount + '</p><ul class="fch-findings">' +
          audit.findings.map(function (f) { return '<li><b>' + esc(f.severity) + '</b> ' + esc(f.message) + '</li>'; }).join('') +
          '</ul><div class="fch-tools" style="margin-top:8px"><button class="fch-btn fch-btn-xs" data-act="print-audit">Print audit</button></div></section>' : '') +
        '</div><footer class="fch-footer"><div class="fch-credit">Made with <span class="heart-beat">❤️</span> by <a href="https://www.facebook.com/ARAtik169" target="_blank" rel="noopener noreferrer">Atik Hasan</a></div></footer>';
      panel.querySelectorAll('[data-f]').forEach(function (el) {
        el.addEventListener('change', async function () {
          var f = el.getAttribute('data-f');
          if (f === 'rowsPerPage') { saveSettings({ rowsPerPage: Number(el.value) }); await refreshList(); return; }
          helperState[f] = el.value; renderHelper();
        });
        if (el.tagName === 'INPUT' && el.type !== 'date') el.addEventListener('input', function () { helperState[el.getAttribute('data-f')] = el.value; });
      });
      var jsonInput = panel.querySelector('[data-json-input]');
      if (jsonInput) jsonInput.addEventListener('change', async function () {
        var files = Array.prototype.slice.call(jsonInput.files || []);
        jsonInput.value = '';
        if (!files.length) return;
        helperState.jsonProgress = 'Checking ' + files.length + ' JSON file(s)…';
        renderHelper();
        try { await auditJsonFiles(files); }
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
        for (var i = 0; i < picked.length; i++) {
          try {
            files.push({ name: picked[i].name, size: picked[i].size, bytes: await readPdfFileBytes(picked[i]) });
          } catch (e) { files.push(picked[i]); }
        }
        pdfInput.value = '';
        helperState.pdfProgress = 'Checking ' + files.length + ' PDF file(s)…';
        renderHelper();
        try { await auditPdfFiles(files); }
        catch (e) { helperState.pdfProgress = 'PDF check failed: ' + errorMessage(e, 'unknown error'); }
        renderHelper();
      });
      panel.querySelectorAll('[data-sel]').forEach(function (el) {
        el.addEventListener('change', function () { helperState.selected[el.getAttribute('data-sel')] = el.checked; renderHelper(); });
      });
      panel.querySelectorAll('[data-check]').forEach(function (el) {
        el.addEventListener('click', async function () {
          var row = helperState.rows.find(function (r) { return r.key === el.getAttribute('data-check'); });
          if (row) { await batchCheck([row], 'Checking'); }
        });
      });
      panel.querySelectorAll('[data-note]').forEach(function (el) {
        el.addEventListener('click', async function () {
          var key = el.getAttribute('data-note');
          var old = helperState.notes[key] || { key: key, note: '', tags: [], mark: '' };
          var note = prompt('Note', old.note || ''); if (note === null) return;
          var tags = prompt('Tags comma separated', (old.tags || []).join(','));
          var mark = prompt('Mark: permanent or blank', old.mark || '');
          var value = { key: key, note: note, tags: String(tags || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean), mark: mark === 'permanent' ? 'permanent' : '', updatedAt: new Date().toISOString() };
          helperState.notes[key] = value;
          await storagePut('notes', value);
          await storagePut('marks', { key: key, mark: value.mark });
          await storagePut('tags', { key: key, tags: value.tags });
          renderHelper();
        });
      });
      panel.querySelectorAll('[data-act]').forEach(function (el) {
        el.addEventListener('click', async function () {
          var act = el.getAttribute('data-act'), kind = currentPage().listKind;
          try {
            if (act === 'check-json') { var ji = panel.querySelector('[data-json-input]'); if (ji) ji.click(); }
            else if (act === 'check-pdf') { var pi = panel.querySelector('[data-pdf-input]'); if (pi) pi.click(); }
            else if (act === 'clear-json') { helperState.jsonAudits = []; helperState.jsonErrors = []; helperState.jsonDuplicates = []; helperState.jsonProgress = ''; helperState.pdfAudits = []; helperState.pdfErrors = []; helperState.pdfProgress = ''; renderHelper(); }
            else if (act === 'close') closeHelper(false);
            else if (act === 'ai') closeHelper(true);
            else if (act === 'refresh') await refreshList();
            else if (act === 'whole') await wholeListSearch(kind);
            else if (act === 'check-selected') await batchCheck(selectedRows(), 'Checking selected');
            else if (act === 'check-page') await batchCheck(visibleRows(), 'Check this page');
            else if (act === 'unchecked-all' || act === 'recheck-all') {
              await loadStored();
              var whole = await fetchWholeList(kind, 100);
              helperState.rows = whole.rows; helperState.total = whole.total;
              var todo = whole.rows.filter(function (r) { return act === 'recheck-all' || !helperState.audits[r.key]; });
              if (confirm((act === 'recheck-all' ? 'Recheck all ' : 'Check unchecked ') + todo.length + ' applications?')) await batchCheck(todo, act);
            }
            else if (act === 'stop') helperState.stop = true;
            else if (act === 'copy-ids') await navigator.clipboard.writeText((selectedRows().length ? selectedRows() : visibleRows()).map(function (r) { return r.id; }).join('\n'));
            else if (act === 'copy-nid') await navigator.clipboard.writeText((selectedRows().length ? selectedRows() : visibleRows()).map(function (r) { return r.nid; }).filter(Boolean).join('\n'));
            else if (act === 'csv') downloadText(rowsToCsv(selectedRows().length ? selectedRows() : visibleRows()), 'family-card-helper.csv', 'text/csv;charset=utf-8');
            else if (act === 'excel') downloadText(fieldListHtml(selectedRows().length ? selectedRows() : visibleRows()), 'family-card-helper.xls', 'application/vnd.ms-excel;charset=utf-8');
            else if (act === 'print') printHtml('Field list', fieldListHtml(selectedRows().length ? selectedRows() : visibleRows()));
            else if (act === 'print-audit' && helperState.lastAudit) printHtml('Audit', '<h2>Audit ' + esc(helperState.lastAudit.key) + '</h2><p>Score ' + helperState.lastAudit.score + '</p><ul>' + helperState.lastAudit.findings.map(function (f) { return '<li>' + esc(f.severity + ': ' + f.message) + '</li>'; }).join('') + '</ul>');
            else if (act === 'desktop') setDesktopLayout(!settings().desktopLayout);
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
    function augmentSiteTable() {
      try {
        if (currentPage().kind !== 'list') return;
        document.querySelectorAll('tbody tr').forEach(function (tr) {
          if (tr.querySelector('[data-fc-helper-badge]')) return;
          var text = tr.textContent || '';
          var row = helperState.rows.find(function (r) { return r.id && text.indexOf(r.id) >= 0; });
          if (!row) return;
          var td = document.createElement('td');
          td.setAttribute('data-fc-helper-badge', 'true');
          var a = helperState.audits[row.key];
          td.innerHTML = '<span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:#eff6ff;color:#2563eb;border:1px solid #bfdbfe;white-space:nowrap">' + (a ? 'Helper score ' + a.score : 'Helper unchecked') + '</span>';
          tr.appendChild(td);
        });
      } catch (e) {}
    }

    window.__FC_HELPER__ = {
      version: HELPER_VERSION,
      detectPage: detectPage,
      currentPage: currentPage,
      findFormVm: findFormVm,
      testCurrentDraftPdf: testCurrentDraftPdf,
      validatePdfBlob: validatePdfBlob,
      listEndpoint: listEndpoint,
      normalizeListResponse: normalizeListResponse,
      normalizeRow: normalizeRow,
      auditApplication: auditApplication,
      auditPanelRecord: auditPanelRecord,
      auditJsonFiles: auditJsonFiles,
      auditPdfFiles: auditPdfFiles,
      extractPdfInfo: extractPdfInfo,
      photoPresence: photoPresence,
      batchCheck: batchCheck,
      wholeListSearch: wholeListSearch,
      fetchListPage: fetchListPage,
      fetchWholeList: fetchWholeList,
      findCrossDuplicates: findCrossDuplicates,
      rowsToCsv: rowsToCsv,
      hashValue: hashValue,
      storagePut: storagePut,
      storageGet: storageGet,
      storageAll: storageAll,
      clearHelperData: clearHelperData,
      setDesktopLayout: setDesktopLayout,
      renderHelper: renderHelper,
      openHelper: openHelper,
      closeHelper: closeHelper,
      apiUrl: apiUrl,
      refreshList: refreshList,
      state: helperState
    };

    ensureHelperUi();
    loadStored().then(function () { augmentSiteTable(); });
    sendPageInfo(true);
    [100, 300, 700, 1500].forEach(function (ms) { setTimeout(function () { sendPageInfo(true); }, ms); });
    setInterval(function () { sendPageInfo(true); ensureHelperUi(); augmentSiteTable(); }, 1500);
    window.addEventListener('popstate', function () { sendPageInfo(true); });
    window.addEventListener('hashchange', function () { sendPageInfo(true); });
  } catch (e) {
    // Fail soft: helper must never break the main bookmarklet.
    try { window.__FC_HELPER_LOADED__ = false; } catch (_) {}
  }
})();
