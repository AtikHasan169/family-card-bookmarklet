/* Family Card Pro — Helper (Phase 1), isolated optional file.
 * Page detection + current-draft Test PDF only. Loaded by a tiny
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

    var HELPER_VERSION = 'helper-v1';
    var busy = false;
    var lastPageJson = '';

    function detectPage(pathname) {
      var path = String(pathname || '');
      try { path = decodeURIComponent(path); } catch (e) {}
      path = path.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
      var base = '/online-application-family-card';
      if (path === base) return { kind: 'form', path: path };
      if (path === base + '/update') return { kind: 'halnagad', path: path };
      var lists = ['drafts', 'migration-drafts', 'applied', 'migrated', 'not-listed'];
      for (var i = 0; i < lists.length; i++) {
        if (path === base + '/' + lists[i]) return { kind: 'list', listKind: lists[i], path: path };
      }
      var preview = path.match(new RegExp('^' + base + '/preview/([^/]+)$'));
      if (preview) return { kind: 'preview', previewId: preview[1], path: path };
      return { kind: 'other', path: path };
    }

    function currentPage() {
      var page = detectPage(location.pathname);
      try {
        var q = new URLSearchParams(location.search);
        if (q.get('draft_id')) page.draftId = q.get('draft_id');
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
          'family-card/applications/draft/' + encodeURIComponent(draftId) + '/pdf',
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

    window.__FC_HELPER__ = {
      version: HELPER_VERSION,
      detectPage: detectPage,
      currentPage: currentPage,
      findFormVm: findFormVm,
      testCurrentDraftPdf: testCurrentDraftPdf,
      validatePdfBlob: validatePdfBlob
    };

    sendPageInfo(true);
    setInterval(function () { sendPageInfo(false); }, 1000);
    window.addEventListener('popstate', function () { sendPageInfo(true); });
    window.addEventListener('hashchange', function () { sendPageInfo(true); });
  } catch (e) {
    // Fail soft: helper must never break the main bookmarklet.
    try { window.__FC_HELPER_LOADED__ = false; } catch (_) {}
  }
})();
