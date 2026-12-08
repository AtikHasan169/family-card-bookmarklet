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

    var HELPER_VERSION = 'helper-v7';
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
      running: false, stop: false, lastAudit: null, query: '', status: 'all',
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
      ['form_fields', 'fields', 'allowance_values', 'pmt_values'].forEach(function (name) {
        var arr = app && app[name];
        if (Array.isArray(arr)) arr.forEach(function (f) {
          if (!f || typeof f !== 'object') return;
          var id = f.field_id || f.question_id || f.id || f.name || f.key;
          if (id !== undefined) map[String(id)] = f.value !== undefined ? f.value : (f.selected_option_id !== undefined ? f.selected_option_id : f);
          if (f.name) map[String(f.name)] = f.value;
        });
        else if (arr && typeof arr === 'object') Object.keys(arr).forEach(function (k) { map[k] = arr[k]; });
      });
      return map;
    }
    function ageFromDob(dob) {
      var d = new Date(String(dob || '').slice(0, 10));
      if (isNaN(d)) return null;
      return (Date.now() - d.getTime()) / 31557600000;
    }
    function validId(v) {
      var d = digits(v);
      return (d.length === 10 && d[0] !== '0') || (d.length === 17 && /^(19|20)/.test(d));
    }
    function auditApplication(payload, meta) {
      meta = meta || {};
      var app = unwrap(payload);
      var head = app.application || app.head || app.applicant || app;
      var members = app.family_members || app.members || head.family_members || [];
      if (!Array.isArray(members)) members = [];
      if (!members.length && head && (head.name_en || head.name_bn)) members = [head];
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
      if (!pick(head, ['mobile', 'mobile_number', 'phone'])) add('high', 'Head mobile missing');
      else if (!/^01\d{9}$/.test(digits(pick(head, ['mobile', 'mobile_number', 'phone'])))) add('medium', 'Head mobile format looks wrong');
      if (!pick(head, ['address_text', 'village', 'village_name', 'address'])) add('medium', 'Address/village missing');
      if (!pick(head, ['ward_no', 'ward'])) add('low', 'Ward missing');
      if (!pick(head, ['post_code', 'postcode'])) add('low', 'Post code missing');
      var mfs = val(head, ['mfs_provider_id', 'mfs_id'], ['138']);
      var mfsNumber = pick(head, ['mfs_number', 'mfs_account_number']);
      if (mfs && Number(mfs) !== 684 && !mfsNumber) add('medium', 'MFS selected but MFS number missing');
      if (mfsNumber && !/^01\d{9}$/.test(digits(mfsNumber))) add('medium', 'MFS number format looks wrong');
      var seenIds = {}, hashes = { nid: [], mobile: [], bank: [] };
      var headMobile = digits(pick(head, ['mobile', 'mobile_number', 'phone']));
      if (headMobile) hashes.mobile.push(hashValue(headMobile));
      var bank = digits(pick(head, ['bank_account_number', 'account_number']));
      if (bank) hashes.bank.push(hashValue(bank));
      var hasSpouse = false, hasHusband = false, hasWife = false;
      members.forEach(function (m, idx) {
        var label = 'Member ' + (idx + 1) + (pick(m, ['name_en', 'name_bn', 'name']) ? ' (' + pick(m, ['name_en', 'name_bn', 'name']) + ')' : '');
        var id = pick(m, ['nid_or_brn', 'nid', 'brn', 'verification_number']);
        var dob = pick(m, ['date_of_birth', 'dob']);
        var age = ageFromDob(dob);
        var relation = Number(pick(m, ['relation_id', 'relationship_id']) || 0);
        var gender = Number(pick(m, ['gender_id', 'gender']) || 0);
        var marital = Number(pick(m, ['maritial_status_id', 'marital_status_id']) || 0);
        var profession = Number(pick(m, ['livelihood_profession_id', 'profession_id']) || 0);
        if (relation === 159) { hasSpouse = true; hasHusband = true; }
        if (relation === 186) { hasSpouse = true; hasWife = true; }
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
        var edu = Number(pick(m, ['education_id']) || 0), lit = Number(pick(m, ['literacy_id']) || 0);
        if (edu === 88 && lit === 243) add('medium', label + ': illiterate education but literacy says literate');
        if (edu > 88 && lit === 241) add('low', label + ': education present but literacy says illiterate');
        var income = Number(pick(m, ['income', 'yearly_income']) || 0);
        if ([210,211,212,213,214,215,216,217,218,219,221].indexOf(profession) >= 0 && age !== null && age >= 18 && income === 0) add('medium', label + ': earning profession but income 0');
        if (income < 0 || income > 10000000) add('medium', label + ': income looks unusual');
        var ssnp = Number(pick(m, ['is_ssnp_covered']) || 0), dss = Number(pick(m, ['is_dss_training_or_financial_benefit']) || 0);
        var cards = pick(m, ['facilities_ids', 'govt_card_ids', 'card_ids']);
        var cardList = Array.isArray(cards) ? cards.map(Number) : (cards ? [Number(cards)] : []);
        if (cardList.length && cardList.indexOf(185) < 0 && !ssnp) add('medium', label + ': Govt card selected but SSNP is No');
        if (ssnp && cardList.indexOf(162) >= 0 && !dss) add('medium', label + ': SSNP + Social Welfare Allowance but DSS is No');
        if (dss && !ssnp) add('medium', label + ': DSS Yes but SSNP No');
        var disabled = Number(pick(m, ['is_disabled', 'disabled']) || 0), health = Number(pick(m, ['health_status_id']) || 0);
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
      var weights = { high: 18, medium: 9, low: 4 };
      var penalty = findings.reduce(function (s, f) { return s + (weights[f.severity] || 5); }, 0);
      var score = Math.max(0, 100 - penalty);
      return {
        key: meta.key || ((meta.listKind || 'applied') + ':' + (meta.id || pick(head, ['id']) || '')),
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
      var out = [], seen = {};
      (audits || []).forEach(function (a) {
        if (!a || !a.hashes) return;
        ['nid', 'mobile', 'bank'].forEach(function (type) {
          (a.hashes[type] || []).forEach(function (h) {
            var k = type + ':' + h;
            if (seen[k] && seen[k] !== a.key) out.push({ type: type, hash: h, keys: [seen[k], a.key], message: 'Duplicate ' + type + ' across ' + seen[k] + ' and ' + a.key });
            else seen[k] = a.key;
          });
        });
      });
      return out;
    }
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
        '#fc-helper-panel{position:fixed;top:0;bottom:0;right:0;left:auto;width:min(760px,94vw);height:100%;z-index:2147483001;background:linear-gradient(180deg,#fff 0%,var(--fch-bg) 180px);color:var(--fch-text);border-left:1px solid var(--fch-border);border-top-left-radius:16px;border-bottom-left-radius:16px;box-shadow:-16px 0 48px rgba(15,23,42,.22);display:flex;flex-direction:column;font-size:13px;line-height:1.5;overflow:hidden;transform:translateX(105%);transition:transform .3s cubic-bezier(.16,1,.3,1);pointer-events:none}' +
        '#fc-helper-root.fch-dark #fc-helper-panel{background:linear-gradient(180deg,#18181b 0%,var(--fch-bg) 180px)}' +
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
        '.fch-card{background:linear-gradient(180deg,#fff,#fbfdff);border:1px solid #dbe4f0;border-radius:12px;padding:14px;box-shadow:0 1px 2px rgba(15,23,42,.05),0 10px 28px -14px rgba(37,99,235,.28)}' +
        '#fc-helper-root.fch-dark .fch-card{background:var(--fch-surface);border-color:var(--fch-border);box-shadow:var(--fch-shadow-xs)}' +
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
        '.fch-credit{text-align:center;font-size:11px;color:var(--fch-muted);padding:2px 0 4px}.fch-credit a{color:var(--fch-accent);font-weight:650;text-decoration:none}' +
        '@media(max-width:480px){.fch-navbar{padding:12px 14px}.fch-body{padding:12px}.fch-tools input,.fch-tools select{padding:9px 12px;font-size:14px}}' +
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
        '<div class="fch-body">' +
        '<section class="fch-card"><div class="fch-card-head"><div class="fch-title-group">' +
        '<span class="fch-step">1</span><h2 class="fch-title">List Helper</h2></div>' +
        '<span class="fch-badge">' + rows.length + '/' + helperState.rows.length + ' loaded · total ' + helperState.total + '</span></div>' +
        '<div class="fch-tools">' +
        '<input data-f="query" placeholder="Search name/member/ID/mobile" value="' + esc(helperState.query) + '">' +
        '<select data-f="status">' + ['all','unverified','verified','rejected','checked','unchecked','permanent'].map(function (st) { return '<option ' + (helperState.status === st ? 'selected' : '') + ' value="' + st + '">' + st + '</option>'; }).join('') + '</select>' +
        '<input data-f="tag" placeholder="Tag" value="' + esc(helperState.tag) + '">' +
        '<input data-f="dateFrom" type="date" value="' + esc(helperState.dateFrom) + '"><input data-f="dateTo" type="date" value="' + esc(helperState.dateTo) + '">' +
        '<select data-f="sort"><option value="default">Sort</option><option value="name" ' + (helperState.sort === 'name' ? 'selected' : '') + '>Name</option><option value="date" ' + (helperState.sort === 'date' ? 'selected' : '') + '>Date</option><option value="score" ' + (helperState.sort === 'score' ? 'selected' : '') + '>Score</option></select>' +
        '<label class="fch-badge">Rows <select data-f="rowsPerPage">' + [10,20,50,100].map(function (n) { return '<option ' + (rowsPerPage() === n ? 'selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
        '</div><div class="fch-tools" style="margin-top:8px">' +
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
        '<div class="fch-credit">Made with ❤️ by <a href="https://facebook.com/ARAtik169" target="_blank" rel="noopener">Atik Hasan</a></div>' +
        '</div>';
      panel.querySelectorAll('[data-f]').forEach(function (el) {
        el.addEventListener('change', async function () {
          var f = el.getAttribute('data-f');
          if (f === 'rowsPerPage') { saveSettings({ rowsPerPage: Number(el.value) }); await refreshList(); return; }
          helperState[f] = el.value; renderHelper();
        });
        if (el.tagName === 'INPUT' && el.type !== 'date') el.addEventListener('input', function () { helperState[el.getAttribute('data-f')] = el.value; });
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
            if (act === 'close') closeHelper(false);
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
