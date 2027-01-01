/* Family Card Pro — bookmarklet edition */
(function () {
  'use strict';

  if (!/(^|\.)bhata\.gov\.bd$/i.test(location.hostname)) {
    alert('Family Card Pro works on bhata.gov.bd pages.');
    return;
  }

  const fallbackUrl = 'https://atikhasan169.github.io/family-card-bookmarklet/bookmarklet.js';
  const currentScript = document.currentScript;
  const scriptSrc = (currentScript && currentScript.src) ? currentScript.src : fallbackUrl;

  const cleanScriptSrc = scriptSrc.split('?')[0];
  const baseUrl = new URL('.', cleanScriptSrc).href;

  // (v4.9.177) Cacheable version URLs: bump FC_PANEL_VERSION with
  // every panel/inject release instead of Date.now() on every open,
  // so the browser cache can serve the panel. The panel's Update
  // button fetches fresh and reloads to the new ?v= URL.
  const FC_PANEL_VERSION = '4.9.534';
  const FC_HELPER_VERSION = 'helper-v78';
  const panelUrl = new URL('sidepanel.html?v=' + FC_PANEL_VERSION
    + '&parent=' + encodeURIComponent(location.origin), baseUrl).href;
  const panelOrigin = new URL(panelUrl).origin;
  const injectUrl = new URL('inject.js?v=' + FC_PANEL_VERSION, baseUrl).href;
  const FC_CORE_VERSION = 'core-v12';
  const coreUrl = new URL('fc-core.js?v=' + FC_CORE_VERSION, baseUrl).href;

  // (v4.9.222) Singleton/teardown: rerunning the bookmarklet used
  // to stack another page-info interval + window listeners each
  // time (multiplying the 10s DOM scans). Tear the previous
  // instance down first; this instance registers everything it
  // adds so the next rerun can do the same.
  let fcPrevBookmarklet = null;
  try {
    const prev = window.__FC_BOOKMARKLET_STATE__;
    fcPrevBookmarklet = prev || null;
    if (prev) {
      if (prev.pageInfoInterval) clearInterval(prev.pageInfoInterval);
      if (prev.claimInterval) clearInterval(prev.claimInterval);
      if (prev.heartbeatInterval) clearInterval(prev.heartbeatInterval);
      try { if (prev.claimChannel) prev.claimChannel.close(); } catch (e) {}
      try { if (prev.heartbeatChannel) prev.heartbeatChannel.close(); } catch (e) {}
      (prev.timeouts || []).forEach((t) => clearTimeout(t));
      (prev.listeners || []).forEach(([type, fn]) => {
        try { window.removeEventListener(type, fn); } catch (e) {}
      });
    }
  } catch (e) {}
  const fcState = { pageInfoInterval: 0, claimInterval: 0,
    heartbeatInterval: 0, claimChannel: null, heartbeatChannel: null,
    panelTabId: '', claimInstance: '',
    timeouts: [], listeners: [] };
  window.__FC_BOOKMARKLET_STATE__ = fcState;
  function fcOnWindow(type, fn) {
    fcState.listeners.push([type, fn]);
    window.addEventListener(type, fn);
  }
  function fcTimeout(fn, ms) {
    const t = setTimeout(fn, ms);
    fcState.timeouts.push(t);
    return t;
  }

  const existingRoot = document.getElementById('fc-floating-root');
  if (existingRoot) existingRoot.remove();
  document.querySelectorAll('script[src*="sidepanel"], script[data-fc-inject], style[data-fc]').forEach(el => el.remove());

  // Optional helper (Phase 1): isolated in helper.js. Tiny
  // fail-soft hook only — missing/failing helper never affects
  // the main bookmarklet; delete helper.js + this hook to remove.
  window.__FC_PDFJS_URLS__ = {
    lib: new URL('pdf.min.js?v=' + FC_PANEL_VERSION, baseUrl).href,
    worker: new URL('pdf.worker.min.js?v=' + FC_PANEL_VERSION, baseUrl).href
  };
  try {
    // Version-aware helper loading (v4.9.215): rerunning an updated
    // bookmarklet in a page that already has an older helper must
    // upgrade it in place, not keep the old panel/toolbar/status.
    // Same version (loaded or still loading) is a no-op. A newer
    // helper with destroy() is torn down cleanly; a legacy helper
    // (anonymous listeners/interval, no teardown) is neutralized:
    // settings migrated, legacy inline forced off so its interval
    // only removes its own artifacts, legacy DOM removed. The new
    // helper uses protocol-2 names the old closure never touches,
    // and its own top guard repeats this if it loads directly.
    const existingHelper = window.__FC_HELPER__;
    const loadingTag = document.querySelector('script[data-fc-helper="' + FC_HELPER_VERSION + '"]');
    if (!(existingHelper && existingHelper.version === FC_HELPER_VERSION) && !loadingTag) {
      if (existingHelper && typeof existingHelper.destroy === 'function') {
        try { existingHelper.destroy(); } catch (e) {}
      } else if (existingHelper || window.__FC_HELPER_LOADED__) {
        try {
          let legacySettings = {};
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
            .forEach(el => { try { el.remove(); } catch (e) {} });
          document.querySelectorAll('tr.fch-row-ok,tr.fch-row-warn,tr.fch-row-bad,'
            + 'tr.fch-row-unchecked,tr.fch-row-permanent')
            .forEach(tr => {
              tr.classList.remove('fch-row-ok', 'fch-row-warn', 'fch-row-bad',
                'fch-row-unchecked', 'fch-row-permanent');
              if (tr.hasAttribute('data-fc-helper-hidden')) {
                tr.style.display = ''; tr.removeAttribute('data-fc-helper-hidden');
              }
            });
        } catch (e) {}
      }
      document.querySelectorAll('script[data-fc-helper]').forEach(el => el.remove());
      const helperScript = document.createElement('script');
      helperScript.src = new URL('helper.js?v=' + FC_HELPER_VERSION, baseUrl).href;
      helperScript.setAttribute('data-fc-helper', FC_HELPER_VERSION);
      try { helperScript.fetchPriority = 'high'; } catch (e) {}
      helperScript.onerror = () => helperScript.remove();
      (document.head || document.documentElement).appendChild(helperScript);
    }
  } catch (e) {}

  // (v4.9.248) Replace the injector in place — no page reload.
  // A bfcache/SPA restore can resurrect an old injector (v121)
  // whose anonymous listeners cannot be removed. So every
  // bookmarklet run mints a unique protocol namespace, loads a
  // fresh inject.js bound to it, and only ever dispatches/listens
  // on that namespace: legacy listeners never hear the new
  // protocol, and a v123+ injector additionally destroys its
  // predecessor (listeners/watchers/observers) on load.
  const FC_EXPECTED_INJECTOR_VERSION = 'v388';
  // (v4.9.249) Same-version injector already loaded: reuse it and
  // its protocol. Minting a fresh protocol + reloading on every
  // rerun destroyed the armed halnagad/normal watchers, so the
  // watcher silently died whenever the bookmarklet was tapped
  // again. Replacement still happens on a version mismatch.
  // (v4.9.255) Version gates are numeric >=, never exact equality.
  // Exact equality treated a NEWER injector as "still updating":
  // cache skew (cached bookmarklet/panel pair vs the always-fresh
  // cache-busted inject.js) then blocked Auto-Fill/Pull forever,
  // and tapping the bookmarklet again re-ran the same skewed pair
  // so the banner could never clear. A newer injector speaks the
  // same protocol events, so reuse/accept it; only an OLDER one
  // is replaced. actualVersion wins over the reported version
  // (a shimmed injector loaded by a cached older bookmarklet
  // reports that loader's expected version but is really newer).
  const fcInjectorNum = (v) => {
    const m = /^v(\d+)$/.exec(String(v || ''));
    return m ? Number(m[1]) : -1;
  };
  const fcInjectorActualVersion = () => {
    const st = window.__FC_INJECTOR_STATE__;
    return (st && (st.actualVersion || st.version)) || window.FC_INJECT_VERSION || '';
  };
  const existingInjector = window.__FC_INJECTOR_STATE__;
  const reuseInjector = !!(existingInjector
    && fcInjectorNum(existingInjector.actualVersion || existingInjector.version)
      >= fcInjectorNum(FC_EXPECTED_INJECTOR_VERSION)
    && typeof existingInjector.protocol === 'string'
    && /^[A-Za-z0-9_]+$/.test(existingInjector.protocol));
  const FC_PROTOCOL = reuseInjector ? existingInjector.protocol
    : 'FC_PRO_' + FC_PANEL_VERSION.replace(/[^A-Za-z0-9]/g, '_')
      + '_' + Date.now().toString(36)
      + Math.random().toString(36).slice(2, 8);
  window.__FC_INJECTOR_PROTOCOL__ = FC_PROTOCOL;
  const fcEvent = (name) => FC_PROTOCOL + '_' + name;
  let injectorReady = reuseInjector;
  let injectorLoadFailed = false;
  // (v4.9.456) Benefit check used to block instantly when the
  // injector load had failed ("couldn't verify — Injector
  // update failed to load — tap the bookmarklet again"): the
  // benefit path never waited/retried like Auto-Fill/Request,
  // and a failed load was never re-attempted. Now a blocked
  // benefit press queues here, the injector load retries
  // automatically (bounded attempts, same protocol), and the
  // queued check dispatches on the same press once ready.
  // Only after the bound does it fail, exact, with attempts.
  const FC_INJECTOR_MAX_ATTEMPTS456 = 3;
  let injectorLoadAttempt456 = 0;
  let injectorLoading456 = false;
  let fcBenefitQueue456 = [];
  let fcBenefitQueueTimer456 = 0;
  function fcInjectorIsReady456() {
    return fcInjectorNum(fcInjectorActualVersion())
        >= fcInjectorNum(FC_EXPECTED_INJECTOR_VERSION)
      && !!window.__FC_INJECTOR_STATE__
      && window.__FC_INJECTOR_STATE__.protocol === FC_PROTOCOL;
  }
  function fcFlushBenefitQueue456() {
    if (!injectorReady || !fcBenefitQueue456.length) return;
    if (fcBenefitQueueTimer456) {
      clearTimeout(fcBenefitQueueTimer456);
      fcBenefitQueueTimer456 = 0;
    }
    const queued = fcBenefitQueue456;
    fcBenefitQueue456 = [];
    queued.forEach((data) => {
      window.dispatchEvent(new CustomEvent(fcEvent('BENEFIT_REQUEST'),
        { detail: { requestId: data.requestId, nid: data.nid,
          verification_type: data.verification_type, dob: data.dob } }));
    });
  }
  function fcFailBenefitQueue456() {
    if (fcBenefitQueueTimer456) {
      clearTimeout(fcBenefitQueueTimer456);
      fcBenefitQueueTimer456 = 0;
    }
    const queued = fcBenefitQueue456;
    fcBenefitQueue456 = [];
    const msg = 'Injector update failed to load after '
      + injectorLoadAttempt456 + ' attempts — Benefit check '
      + 'blocked. Tap the bookmarklet again.';
    queued.forEach((data) => {
      sendToPanel({ action: 'FC_BENEFIT_RESPONSE', detail: {
        requestId: data.requestId, version: fcInjectorActualVersion(),
        success: false, status: 0, payload: null, errorKind: 'bridge',
        error: msg, message: msg,
      } });
    });
  }
  function fcRetryInjectorOrFail456() {
    if (!fcBenefitQueue456.length || injectorReady) return;
    if (injectorLoadAttempt456 < FC_INJECTOR_MAX_ATTEMPTS456) {
      fcTimeout(() => { fcLoadInjector456(); },
        800 * injectorLoadAttempt456);
    } else {
      fcFailBenefitQueue456();
    }
  }
  // Predecessor is destroyed by the new injector itself on
  // execution — never before load, so a failed load cannot
  // leave the page with no injector at all.
  function fcLoadInjector456() {
    if (injectorReady || injectorLoading456
        || injectorLoadAttempt456 >= FC_INJECTOR_MAX_ATTEMPTS456) return;
    injectorLoadAttempt456++;
    const attempt456 = injectorLoadAttempt456;
    injectorLoading456 = true;
    injectorLoadFailed = false;
    const injectScript = document.createElement('script');
    // Core-load failure uses the same bounded retry path; the
    // injector handler below replaces this once inject.js loads.
    injectScript.onerror = () => {
      if (attempt456 !== injectorLoadAttempt456 || injectorReady) return;
      injectorLoading456 = false;
      injectorLoadFailed = true;
      try { sendStatusReply(); } catch (e) {}
      fcRetryInjectorOrFail456();
    };
    // (v4.9.462) Shared cached fc-core.js loads first (versioned
    // URL, browser cache, no repeat download); inject.js then
    // uses its global functions/tables/constants.
    const loadInject461 = () => {
    // Cache-bust per attempt so a stale cached inject.js can
    // never be the copy that executes after an update.
    injectScript.src = injectUrl + '&cb='
      + encodeURIComponent(FC_PROTOCOL + '-' + attempt456
        + '-' + Date.now().toString(36));
    injectScript.setAttribute('data-fc-inject', FC_EXPECTED_INJECTOR_VERSION);
    // Load watchdog: a CSP/network hang must surface as a failed
    // load (honest message + status), not an eternal "updating".
    const injectLoadTimer = fcTimeout(() => {
      if (attempt456 !== injectorLoadAttempt456 || injectorReady) return;
      injectorLoading456 = false;
      injectorLoadFailed = true;
      try { sendStatusReply(); } catch (e) {}
      fcRetryInjectorOrFail456();
    }, 8000);
    injectScript.onload = () => {
      clearTimeout(injectLoadTimer);
      if (fcInjectorIsReady456()) {
        injectorReady = true;
        injectorLoading456 = false;
        injectorLoadFailed = false;
        try { sendStatusReply(); } catch (e) {}
        fcFlushBenefitQueue456();
        return;
      }
      if (attempt456 !== injectorLoadAttempt456) return;
      injectorLoading456 = false;
      injectorLoadFailed = true;
      try { sendStatusReply(); } catch (e) {}
      fcRetryInjectorOrFail456();
    };
    injectScript.onerror = () => {
      clearTimeout(injectLoadTimer);
      if (attempt456 !== injectorLoadAttempt456 || injectorReady) return;
      injectorLoading456 = false;
      injectorLoadFailed = true;
      try { sendStatusReply(); } catch (e) {}
      fcRetryInjectorOrFail456();
    };
    (document.head || document.documentElement).appendChild(injectScript);
    };
    if (window.FC_CORE_VERSION === FC_CORE_VERSION
        && typeof fcLoadOffline459 === 'function') {
      loadInject461();
    } else {
      const coreScript = document.createElement('script');
      coreScript.src = coreUrl;
      coreScript.setAttribute('data-fc-core', FC_CORE_VERSION);
      const coreLoadTimer = fcTimeout(() => {
        if (attempt456 === injectorLoadAttempt456 && !injectorReady
            && window.FC_CORE_VERSION !== FC_CORE_VERSION) {
          injectScript.onerror();
        }
      }, 8000);
      coreScript.onload = () => {
        clearTimeout(coreLoadTimer);
        if (attempt456 !== injectorLoadAttempt456) return;
        if (window.FC_CORE_VERSION === FC_CORE_VERSION) loadInject461();
        else injectScript.onerror();
      };
      coreScript.onerror = () => {
        clearTimeout(coreLoadTimer);
        injectScript.onerror();
      };
      (document.head || document.documentElement).appendChild(coreScript);
    }
  }
  function fcQueueBenefit456(data) {
    fcBenefitQueue456.push(data);
    try { sendStatusReply(); } catch (e) {}
    if (!fcBenefitQueueTimer456) {
      // Bounded same-press wait; exact failure after the bound.
      fcBenefitQueueTimer456 = fcTimeout(() => {
        fcBenefitQueueTimer456 = 0;
        if (!injectorReady) fcFailBenefitQueue456();
      }, 25000);
    }
    if (!injectorLoading456 && !injectorReady) {
      if (injectorLoadAttempt456 >= FC_INJECTOR_MAX_ATTEMPTS456) {
        fcFailBenefitQueue456();
      } else {
        fcLoadInjector456();
      }
    }
  }
  if (!reuseInjector) fcLoadInjector456();
  function injectorVersionBlocked() {
    return !injectorReady;
  }
  function injectorBlockedMessage(what) {
    return injectorLoadFailed
      ? 'Injector update failed to load — ' + what + ' blocked. Tap the bookmarklet again.'
      : 'Injector is updating — ' + what + ' blocked for a moment. Try again in a second.';
  }

  const isMobileDevice = window.screen.width <= 768;
  const viewClass = isMobileDevice ? 'fc-mobile-view' : 'fc-desktop-view';

  const style = document.createElement('style');
  style.setAttribute('data-fc', 'true');
  style.textContent = `
    #fc-floating-root {
      position: fixed; inset: 0; z-index: 2147483000; pointer-events: none; font-family: Inter, system-ui, sans-serif;
    }
    @keyframes fc-rise-in {
      from { opacity: 0; transform: translateY(14px) scale(0.94); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes fc-ping {
      0% { opacity: 0.7; transform: scale(1); }
      80%, 100% { opacity: 0; transform: scale(1.35); }
    }
    @keyframes fc-trigger-jelly {
      0% { transform: scale(0.94, 0.9); }
      45% { transform: scale(1.035, 1.055); }
      72% { transform: scale(0.99, 0.98); }
      100% { transform: scale(1, 1); }
    }
    #fc-trigger-btn {
      position: fixed; bottom: 20px; right: 20px;
      bottom: calc(20px + env(safe-area-inset-bottom, 0px));
      right: calc(20px + env(safe-area-inset-right, 0px));
      pointer-events: auto; isolation: isolate;
      display: flex; align-items: center; gap: 8px; padding: 10px 16px;
      background:
        radial-gradient(90px 38px at 18% 0%, rgba(255,255,255,0.62), rgba(255,255,255,0) 72%),
        radial-gradient(110px 52px at 92% 110%, rgba(16,185,129,0.58), rgba(16,185,129,0) 72%),
        linear-gradient(135deg, rgba(59,130,246,0.78), rgba(79,70,229,0.72));
      -webkit-backdrop-filter: blur(16px) saturate(175%);
      backdrop-filter: blur(16px) saturate(175%);
      color: #ffffff; text-shadow: 0 1px 8px rgba(30,64,175,0.35);
      border: 1px solid rgba(255,255,255,0.72);
      border-radius: 999px; font-family: inherit; font-size: 13px; font-weight: 650; letter-spacing: 0.01em; cursor: pointer;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.78), inset 0 -1px 0 rgba(30,64,175,0.38), inset 1px 0 0 rgba(255,255,255,0.28), 0 14px 32px -8px rgba(37,99,235,0.62), 0 5px 14px rgba(15,23,42,0.26);
      transition: transform 0.3s cubic-bezier(0.2, 1.6, 0.3, 1), box-shadow 0.18s ease, filter 0.18s ease;
      animation: fc-rise-in 0.45s cubic-bezier(0.16, 1, 0.3, 1) 0.1s backwards;
      --shine-x: 28%; --shine-y: 0%;
    }
    #fc-trigger-btn::before {
      content: ""; position: absolute; inset: 0; z-index: 0; border-radius: inherit; pointer-events: none;
      background: radial-gradient(72px 34px at var(--shine-x) var(--shine-y), rgba(255,255,255,0.72), rgba(255,255,255,0) 70%);
      opacity: 0.82;
    }
    #fc-trigger-btn::after {
      content: ""; position: absolute; inset: -3px; border-radius: 999px; opacity: 0;
      border: 2px solid rgba(99,102,241,0.55); pointer-events: none;
      animation: fc-ping 1.5s ease-out 0.7s 2;
    }
    #fc-trigger-btn:hover { transform: translateY(-2px) scale(1.035); box-shadow: inset 0 1px 0 rgba(255,255,255,0.88), inset 0 -1px 0 rgba(30,64,175,0.4), 0 18px 36px -8px rgba(37,99,235,0.68), 0 7px 16px rgba(15,23,42,0.28); filter: brightness(1.06) saturate(1.08); }
    #fc-trigger-btn:active { transform: scale(0.94, 0.9); }
    #fc-trigger-btn.fc-jelly { animation: fc-trigger-jelly 0.38s cubic-bezier(0.2, 1.6, 0.3, 1); }
    #fc-trigger-btn.active { transform: scale(0.96); box-shadow: inset 0 1px 0 rgba(255,255,255,0.72), inset 0 -1px 0 rgba(6,95,70,0.38), 0 10px 24px -8px rgba(5,150,105,0.55); }
    #fc-trigger-btn:focus-visible { outline: 2px solid #93c5fd; outline-offset: 3px; box-shadow: 0 0 0 4px rgba(59,130,246,0.28), inset 0 1px 0 rgba(255,255,255,0.82), 0 14px 32px -8px rgba(37,99,235,0.62); }
    #fc-trigger-btn svg, #fc-trigger-btn > span:not(.fc-dot) { position: relative; z-index: 1; }
    #fc-trigger-btn svg { flex: none; filter: drop-shadow(0 1px 5px rgba(255,255,255,0.45)); }
    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      #fc-trigger-btn { background: linear-gradient(135deg, rgba(37,99,235,0.96), rgba(79,70,229,0.94)); }
    }
    #fc-trigger-btn .fc-dot {
      position: absolute; top: -1px; right: -1px; z-index: 1; width: 11px; height: 11px;
      border-radius: 50%; background: #22c55e; border: 2px solid #ffffff;
      box-shadow: 0 0 0 2px rgba(34,197,94,0.25);
    }
    @media (max-width: 768px) {
      #fc-trigger-btn { padding: 12px 18px; font-size: 14px; }
    }
    @media (prefers-reduced-motion: reduce) {
      #fc-trigger-btn, #fc-trigger-btn::after, #fc-trigger-btn.fc-jelly { animation: none; transition: none; }
      #fc-trigger-btn:hover, #fc-trigger-btn:active, #fc-trigger-btn.active { transform: none; }
      #fc-drawer-iframe { transition: none; }
    }

    #fc-drawer-iframe {
      position: fixed; background: #ffffff; border: none;
      /* Closed drawer must never intercept touch on the site form
         underneath (it is only translated off-screen); open restores. */
      pointer-events: none;
      /* (v4.9.224) Closed drawer leaves paint/compositing after
         slide-out (delayed visibility), no permanent will-change
         layer. Opening cancels the delay so slide-in is visible. */
      visibility: hidden;
      /* (v4.9.236) Camera widening is instant: animating iframe width
         reflowed the whole panel for ~300ms while the camera started. */
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), visibility 0s linear 0.3s;
    }

    .fc-mobile-view #fc-drawer-iframe {
      bottom: 0; bottom: env(safe-area-inset-bottom, 0px); left: 0; right: 0; width: 100%; height: 90vh; max-height: 850px;
      border-top-left-radius: 20px; border-top-right-radius: 20px;
      box-shadow: 0 -12px 40px rgba(15,23,42,0.3);
      transform: translateY(105%);
    }
    .fc-mobile-view #fc-drawer-iframe.open { transform: translateY(0); }
    #fc-drawer-iframe.open { pointer-events: auto; visibility: visible; transition-delay: 0s; }

    .fc-desktop-view #fc-drawer-iframe {
      top: 0; bottom: 0; right: 0; left: auto;
      width: 420px; height: 100%; max-height: none;
      border-top-left-radius: 16px; border-bottom-left-radius: 16px; border-left: 1px solid #e2e8f0;
      box-shadow: -16px 0 48px rgba(15,23,42,0.22);
      transform: translateX(105%);
    }
    .fc-desktop-view #fc-drawer-iframe.open { transform: translateX(0); }

    /* Wide panel while the in-panel camera is open (tablet/desktop only):
       the phone sheet is already full-width, so this changes nothing there. */
    .fc-desktop-view #fc-drawer-iframe.fc-wide {
      width: min(900px, 94vw);
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'fc-floating-root';
  root.className = viewClass;

  // Device rotation: the sheet/drawer layout is picked from the screen
  // width at load; re-pick it when the orientation changes so the panel
  // keeps the right shape (a 768px-wide tablet is a sheet in portrait, a
  // drawer in landscape).
  function syncPanelViewClass() {
    const mobile = window.screen.width <= 768;
    root.classList.toggle('fc-mobile-view', mobile);
    root.classList.toggle('fc-desktop-view', !mobile);
  }
  fcOnWindow('orientationchange', syncPanelViewClass);
  fcOnWindow('resize', syncPanelViewClass);

  const trigger = document.createElement('button');
  trigger.id = 'fc-trigger-btn';
  trigger.type = 'button';
  trigger.setAttribute('aria-label', 'Open Family Card AI panel');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2 5.8 5.8 2-5.8 2-2 5.8-2-5.8-5.8-2 5.8-2z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" opacity="0.65"/></svg><span>Family Card AI</span><span class="fc-dot" aria-hidden="true"></span>';

  const iframe = document.createElement('iframe');
  iframe.id = 'fc-drawer-iframe';
  iframe.title = 'Family Card Pro';
  iframe.src = panelUrl;
  // Delegate camera/microphone/geolocation to the panel origin
  // explicitly: without this the cross-origin panel iframe can
  // be denied the microphone with no prompt at all.
  iframe.setAttribute('allow', 'camera ' + panelOrigin
    + '; microphone ' + panelOrigin
    + '; autoplay; clipboard-read; clipboard-write'
    + '; geolocation ' + panelOrigin);

  root.append(trigger, iframe);
  (document.body || document.documentElement).appendChild(root);
  // (v4.9.255) A panel restored from bfcache/cache can carry a
  // stale "updating" banner without re-running its init status
  // check. Push status on iframe load and on pageshow restore so
  // the banner clears itself; sendStatusReply is hoisted.
  iframe.addEventListener('load', () => { try { sendStatusReply(); } catch (e) {} });
  fcOnWindow('pageshow', () => { try { sendStatusReply(); } catch (e) {} });

  const STORAGE_KEY = 'fc_pro_api_key';
  const STORAGE_MODEL = 'fc_pro_model';
  const STORAGE_AREA_PRESETS = 'fc_pro_area_presets';
  const SESSION_DRAFT_KEY = 'fc_pro_active_session';
  let isOpen = false;
  const LAST_MODE_KEY = 'fc_pro_last_panel_mode';
  function getLastMode() {
    try { return sessionStorage.getItem(LAST_MODE_KEY) === 'helper' ? 'helper' : 'ai'; } catch (e) { return 'ai'; }
  }
  function setLastMode(mode) {
    try { sessionStorage.setItem(LAST_MODE_KEY, mode === 'helper' ? 'helper' : 'ai'); } catch (e) {}
  }
  let helperOpenRetry = 0;
  function openHelperWhenReady(attempt) {
    window.dispatchEvent(new CustomEvent('FC_HELPER2_OPEN_REQUEST', { detail: {} }));
    sendToPanel({ action: 'FC_HELPER_SWITCH_STATE', mode: 'helper' });
    if (attempt >= 20) return;
    clearTimeout(helperOpenRetry);
    helperOpenRetry = setTimeout(() => {
      if (isOpen && getLastMode() === 'helper'
        && !document.querySelector('#fc-helper2-panel.open')) {
        openHelperWhenReady(attempt + 1);
      }
    }, 300);
  }

  // (v4.9.243) Cross-Chrome-tab panel data: sessionStorage is each
  // tab's working copy (two active tabs keep separate families and
  // never read each other's copy); localStorage holds the LATEST
  // published snapshot, which a brand-new tab (normal or halnagad)
  // seeds once, then owns its copy. Publishing is guarded so an
  // idle/stale tab, a blank New Form, or Clear in one tab cannot
  // silently erase another active tab's latest snapshot: only a
  // changed save publishes over another tab's snapshot, and clear
  // removes the shared snapshot only when this tab owns/claimed it.
  const TAB_ID_KEY = 'fc_pro_tab_id';
  let panelTabId = '';
  try { panelTabId = sessionStorage.getItem(TAB_ID_KEY) || ''; } catch (e) {}
  const claimInstance = Math.random().toString(36).slice(2);
  let tabClaimResolved = false;
  let queuedSessionSave;
  const sameTabRerun = !!(panelTabId && fcPrevBookmarklet
    && fcPrevBookmarklet.panelTabId === panelTabId);
  const mintTabId = () => 'tab-' + Date.now().toString(36)
    + '-' + Math.random().toString(36).slice(2, 10);
  function startTabClaim() {
    fcState.panelTabId = panelTabId;
    fcState.claimInstance = claimInstance;
    const claim = () => {
      try {
        localStorage.setItem('fc_pro_tab_claim_' + panelTabId,
          JSON.stringify({ instance: claimInstance, at: Date.now() }));
      } catch (e) {}
    };
    claim();
    fcState.claimInterval = setInterval(claim, 5000);
    try {
      fcState.claimChannel = new BroadcastChannel('fc_pro_tab_claim');
      fcState.claimChannel.onmessage = (e) => {
        const m = (e && e.data) || {};
        if (m.type === 'probe' && m.tabId === panelTabId
            && m.from !== claimInstance) {
          try {
            fcState.claimChannel.postMessage({ type: 'ack',
              tabId: panelTabId, nonce: m.nonce, from: claimInstance });
          } catch (err) {}
        }
      };
    } catch (e) { fcState.claimChannel = null; }
  }
  function finishTabClaim(duplicate, repush) {
    if (tabClaimResolved) return;
    tabClaimResolved = true;
    if (duplicate) {
      panelTabId = mintTabId();
      try { sessionStorage.setItem(TAB_ID_KEY, panelTabId); } catch (e) {}
      // A duplicated tab copied the previous family's session
      // too; it must start isolated.
      try { sessionStorage.removeItem(SESSION_DRAFT_KEY); } catch (e) {}
    } else if (!panelTabId) {
      panelTabId = mintTabId();
      try { sessionStorage.setItem(TAB_ID_KEY, panelTabId); } catch (e) {}
    }
    startTabClaim();
    if (queuedSessionSave !== undefined) {
      const q = queuedSessionSave;
      queuedSessionSave = undefined;
      savePanelSession(q);
    }
    if (repush) {
      fcTimeout(() => {
        try { pushSavedCredentials(); } catch (e) {}
      }, 0);
    }
  }
  if (!panelTabId || sameTabRerun) {
    finishTabClaim(false, false);
  } else {
    let priorFresh = false;
    try {
      const prior = JSON.parse(
        localStorage.getItem('fc_pro_tab_claim_' + panelTabId) || 'null');
      priorFresh = !!(prior && prior.instance
        && Date.now() - Number(prior.at || 0) < 15000);
    } catch (e) {}
    let probe = null;
    if (priorFresh && typeof BroadcastChannel !== 'undefined') {
      try { probe = new BroadcastChannel('fc_pro_tab_claim'); } catch (e) {}
    }
    if (!probe) {
      // Stale claim (reload) or no BroadcastChannel: preserve
      // this tab's own session; deleting it is the worse failure.
      finishTabClaim(false, false);
    } else {
      const nonce = Math.random().toString(36).slice(2);
      probe.onmessage = (e) => {
        const m = (e && e.data) || {};
        if (m.type === 'ack' && m.tabId === panelTabId
            && m.nonce === nonce && m.from !== claimInstance) {
          try { probe.close(); } catch (err) {}
          finishTabClaim(true, true);
        }
      };
      probe.postMessage({ type: 'probe', tabId: panelTabId,
        nonce, from: claimInstance });
      fcTimeout(() => {
        try { probe.close(); } catch (e) {}
        finishTabClaim(false, true);
      }, 350);
    }
  }
  let lastOwnFingerprint = null;
  let claimedSharedKey = null;
  function sessionKeyOf(data) {
    if (!data || typeof data !== 'object') return null;
    return [data._savedAt || '', data._ownerTabId || '', data._rev || ''].join('|');
  }
  function fingerprintOf(data) {
    try {
      const copy = { ...(data || {}) };
      delete copy._savedAt; delete copy._ownerTabId; delete copy._rev; delete copy._photosStripped; delete copy._sessionCompact484; delete copy._strippedNidCount484; delete copy._strippedFormCount484; delete copy._keptNidCount484;
      const json = JSON.stringify(copy);
      let h = 5381;
      for (let i = 0; i < json.length; i++) h = ((h << 5) + h + json.charCodeAt(i)) | 0;
      return json.length + ':' + (h >>> 0).toString(36);
    } catch (e) { return null; }
  }
  function sessionMeaningful(data) {
    if (!data || typeof data !== 'object') return false;
    if ((data.head || []).length || (data.other || []).length || (data.pulledImages || []).length) return true;
    for (const k of ['nidVerdicts', 'mobileVerdicts', 'benefitVerdicts', 'brnVerdicts']) {
      if (Array.isArray(data[k]) && data[k].length) return true;
    }
    const le = data.lastExtracted;
    if (!le || typeof le !== 'object') return false;
    if (Array.isArray(le.family_members) && le.family_members.length) return true;
    const head = le.head || {};
    return !!(head.name_en || head.name_bn || head.nid_or_brn || head.nid || head.brn_id || head.mobile_number);
  }
  function stripNestedImages(value, seen) {
    if (!value || typeof value !== 'object') return value;
    seen = seen || new WeakSet();
    if (seen.has(value)) return undefined;
    seen.add(value);
    if (Array.isArray(value)) return value.map((v) => stripNestedImages(v, seen));
    const copy = {};
    for (const [k, v] of Object.entries(value)) {
      if (['dataUrl', 'originalDataUrl', 'base64', 'originalBase64', 'preview', 'url'].includes(k)) continue;
      if (k === 'page_url' && typeof v === 'string') { copy[k] = v.split('?')[0]; continue; }
      copy[k] = stripNestedImages(v, seen);
    }
    return copy;
  }
  // (v4.9.484) Tab-session quota tiers. Fault: one full payload
  // (NID uploads + form photos + pre-crop originals) exceeded
  // session/local storage, and the only fallback stripped EVERY
  // photo silently — a new tab then restored the family with no
  // NID photo and no reason. Tiers keep the most bytes storage
  // permits: compact drops duplicate originals only; nid keeps
  // NID/BRN uploads and strips form-photo bytes; stripped is the
  // last resort and records exact counts for the panel status.
  function sessionPhotoCounts484(data) {
    const n = (list) => (Array.isArray(list) ? list : [])
      .filter((it) => it && (it.base64 || it.dataUrl || it.url)).length;
    return { nid: n(data && data.head) + n(data && data.other),
      form: n(data && data.pulledImages) };
  }
  function compactSessionImages484(data, mode) {
    try {
      if (!data || typeof data !== 'object') return data;
      const counts = sessionPhotoCounts484(data);
      const compactItem = (it, keepBytes) => {
        if (!it || typeof it !== 'object') return it;
        const copy = { ...it };
        ['originalDataUrl', 'originalBase64', 'preview'].forEach((k) => { delete copy[k]; });
        if (!keepBytes) ['dataUrl', 'base64', 'url'].forEach((k) => { delete copy[k]; });
        return copy;
      };
      const copy = { ...data };
      if (mode === 'compact') {
        copy._sessionCompact484 = true;
        delete copy._photosStripped;
      } else {
        copy._photosStripped = mode; // 'form' | 'all'
        copy._strippedNidCount484 = mode === 'all' ? counts.nid : 0;
        copy._strippedFormCount484 = counts.form;
        copy._keptNidCount484 = mode === 'all' ? 0 : counts.nid;
      }
      if (Array.isArray(copy.head)) {
        copy.head = mode === 'all' ? []
          : copy.head.map((it) => compactItem(it, true));
      }
      if (Array.isArray(copy.other)) {
        copy.other = mode === 'all' ? []
          : copy.other.map((it) => compactItem(it, true));
      }
      if (Array.isArray(copy.pulledImages)) {
        copy.pulledImages = copy.pulledImages
          .map((it) => compactItem(it, mode === 'compact'));
      }
      if (copy.lastExtracted && typeof copy.lastExtracted === 'object') {
        copy.lastExtracted = stripNestedImages(copy.lastExtracted);
        delete copy.lastExtracted.images;
      }
      return copy;
    } catch (e) { return data; }
  }
  function stripSessionImages(data) {
    return compactSessionImages484(data, 'all');
  }
  function readSharedSession() {
    try {
      const raw = localStorage.getItem(SESSION_DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function savePanelSession(data) {
    if (!tabClaimResolved) {
      queuedSessionSave = data || null;
      return true;
    }
    if (!data) {
      try { sessionStorage.removeItem(SESSION_DRAFT_KEY); } catch (e) {}
      const shared = readSharedSession();
      if (!shared || shared._ownerTabId === panelTabId || claimedSharedKey === sessionKeyOf(shared)) {
        try { localStorage.removeItem(SESSION_DRAFT_KEY); } catch (e) {}
      }
      claimedSharedKey = null;
      lastOwnFingerprint = null;
      return true;
    }
    const sharedBefore = readSharedSession();
    const payload = {
      ...data,
      _savedAt: Date.now(),
      _ownerTabId: panelTabId,
      _rev: ((sharedBefore && sharedBefore._rev) || 0) + 1,
    };
    const variantCache484 = {};
    const getVariantJson484 = (mode) => {
      if (!(mode in variantCache484)) {
        variantCache484[mode] = JSON.stringify(mode === 'full'
          ? payload : compactSessionImages484(payload, mode));
      }
      return variantCache484[mode];
    };
    const saveTiered484 = (storage) => {
      for (const mode of ['full', 'compact', 'form', 'all']) {
        try {
          storage.setItem(SESSION_DRAFT_KEY, getVariantJson484(mode));
          return mode;
        } catch (e) {}
      }
      return '';
    };
    const saved = !!saveTiered484(sessionStorage);
    // Publish latest for another Chrome tab, photos included where
    // storage permits (stripped fallback on quota). Guards: a blank
    // form or an unchanged idle flush must not erase another tab's
    // newer snapshot; a genuinely changed save becomes the latest.
    const fingerprint = fingerprintOf(data);
    const changed = fingerprint !== lastOwnFingerprint;
    const sharedKey = sessionKeyOf(sharedBefore);
    const sharedIsOthers = !!sharedBefore && sharedBefore._ownerTabId !== panelTabId
      && claimedSharedKey !== sharedKey;
    let publish = true;
    if (sharedIsOthers && sessionMeaningful(sharedBefore) && !sessionMeaningful(data)) publish = false;
    if (sharedIsOthers && !changed) publish = false;
    let backedUp = false;
    if (publish) {
      backedUp = !!saveTiered484(localStorage);
      if (backedUp) claimedSharedKey = sessionKeyOf(payload);
    }
    lastOwnFingerprint = fingerprint;
    return saved || backedUp;
  }
  function loadPanelSession() {
    if (!tabClaimResolved) return null;
    const fresh = (data) => { const t = Number(data && data._savedAt); return !!data && Number.isFinite(t) && t > 0 && t <= Date.now() + 60000 && Date.now() - t <= 24 * 3600 * 1000; };
    let own = null; let ownRaw = null; let ownCorrupt = false;
    try {
      ownRaw = sessionStorage.getItem(SESSION_DRAFT_KEY);
      if (ownRaw) own = JSON.parse(ownRaw);
    } catch (e) { ownCorrupt = !!ownRaw; }
    if (ownCorrupt) {
      try { sessionStorage.removeItem(SESSION_DRAFT_KEY); } catch (e) {}
      return null;
    }
    if (own && fresh(own)) {
      claimedSharedKey = sessionKeyOf(own);
      lastOwnFingerprint = fingerprintOf(own);
      return own;
    }
    if (own) { try { sessionStorage.removeItem(SESSION_DRAFT_KEY); } catch (e) {} }
    // Brand-new tab: seed the latest published snapshot once (any
    // page — normal or halnagad), then this tab owns its copy and
    // never re-reads the shared snapshot.
    const shared = readSharedSession();
    if (!shared) return null;
    if (!fresh(shared)) {
      try { localStorage.removeItem(SESSION_DRAFT_KEY); } catch (e) {}
      return null;
    }
    try { sessionStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify(shared)); } catch (e) {}
    claimedSharedKey = sessionKeyOf(shared);
    lastOwnFingerprint = fingerprintOf(shared);
    return shared;
  }
  root.__fcSession = { save: savePanelSession, load: loadPanelSession };

  function sendToPanel(message) {
    // Exact panel origin (github.io live; localhost/file dummy).
    // A file: panel has origin 'null' — '*' is the only target
    // that reaches it, and the source check on replies still holds.
    const target = (panelOrigin && panelOrigin !== 'null') ? panelOrigin : '*';
    if (iframe.contentWindow) iframe.contentWindow.postMessage(message, target);
  }

  // (v4.9.239) Status always carries the loaded injector version.
  function sendStatusReply() {
    sendToPanel({
      action: 'FC_STATUS_REPLY', online: true,
      injectorVersion: fcInjectorActualVersion(),
      injectorReady,
      injectorLoadFailed,
    });
  }

  // --- bhata page info capture ---
  // (v4.9.136) Logged-in bhata user + sidebar list counts for the
  // panel's device activation/status/events. Read from the site's
  // Vue store (familyCardUserData / familyCardCounts, verified in
  // the site bundle) or the persisted Vuex user object, and from
  // the sidebar DOM by exact label (Bangla or English, supervisor
  // prefix included; collapsed/hidden sidebar still reads if the
  // nodes are in the DOM). Passwords, cookies and Bearer tokens
  // are never read or sent — only the picked fields below. A
  // missing count stays missing (never a fake 0: the migration-
  // draft chip is hidden at 0 in the site's own sidebar).
  function captureBhataPageInfo() {
    var LABELS = {
      draftNew: ['খসড়া নতুন এন্ট্রি তালিকা', 'Draft New Entry List'],
      draftTransferred: ['খসড়া স্থানান্তরিত তালিকা', 'Draft Migration List'],
      submittedNew: ['জমাকৃত নতুন এন্ট্রি তালিকা', 'Submitted New Entry List'],
      submittedTransferred: ['জমাকৃত স্থানান্তরিত তালিকা', 'Submitted Migration List'],
      unlisted: ['তালিকাভুক্ত নয় তালিকা (বাদ পড়া)', 'তালিকাভুক্ত নয় তালিকা (বাদ পড়া)',
        'তালিকাভুক্ত নয় তালিকা', 'তালিকাভুক্ত নয় তালিকা', 'Not Listed List (Left Out)']
    };
    function cleanText(v, max) {
      var t = String(v === undefined || v === null ? '' : v).replace(/\s+/g, ' ').trim();
      return t ? t.slice(0, max || 120) : '';
    }
    function pickUser(raw) {
      if (!raw || typeof raw !== 'object') return null;
      var out = {};
      if (raw.id !== undefined && raw.id !== null && String(raw.id).trim() !== '') {
        out.id = (typeof raw.id === 'number' && isFinite(raw.id)) ? raw.id : cleanText(raw.id, 40);
      }
      // (v4.9.466) Keep server full name separate from username:
      // Admin shows both assigned device name and server name.
      var name = cleanText(raw.full_name || raw.fullName || raw.name);
      if (name) { out.name = name; out.fullName = name; }
      var username = cleanText(raw.username, 80);
      if (username) out.username = username;
      var role = cleanText(raw.role, 60);
      if (!role && Array.isArray(raw.roleNames) && raw.roleNames.length) role = cleanText(raw.roleNames[0], 60);
      if (role) out.role = role;
      var mobile = cleanText(raw.mobile || raw.mobile_number || raw.phone, 24);
      if (mobile) out.mobile = mobile;
      var email = cleanText(raw.email, 120);
      if (email) out.email = email;
      function nameOf(v) {
        return cleanText((v && typeof v === 'object') ? (v.name_bn || v.name_en || v.name) : v);
      }
      var office = nameOf(raw.office);
      if (office) out.office = office;
      var assignedLocation = nameOf(raw.location);
      if (assignedLocation) out.assignedLocation = assignedLocation;
      var hierarchy = (raw.location_hierarchy && typeof raw.location_hierarchy === 'object')
        ? raw.location_hierarchy : {};
      var chain = Array.isArray(hierarchy.chain) ? hierarchy.chain : [];
      function chainName(types) {
        for (var i = 0; i < chain.length; i++) {
          var c = chain[i];
          if (c && types.indexOf(String(c.type || '').toLowerCase()) !== -1) {
            return cleanText(c.name_bn || c.name_en || c.name);
          }
        }
        return '';
      }
      var areaFields = [
        ['division', ['division'], hierarchy.division_id],
        ['district', ['district'], hierarchy.district_id],
        ['upazila', ['upazila', 'thana'], hierarchy.upazila_id],
        ['union', ['union'], hierarchy.union_id],
        ['ward', ['ward'], hierarchy.ward_id]
      ];
      areaFields.forEach(function (field) {
        var value = chainName(field[1]);
        if (value) out[field[0]] = value;
        if (field[2] !== undefined && field[2] !== null && String(field[2]).trim() !== '') {
          var n = Number(field[2]);
          out[field[0] + 'Id'] = isFinite(n) ? n : cleanText(field[2], 40);
        }
      });
      var area = assignedLocation || out.union || out.upazila || office;
      if (area) out.area = area;
      return Object.keys(out).length ? out : null;
    }
    function normCount(v) {
      if (v === undefined || v === null || v === '') return null;
      var digits = String(v).replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }).replace(/[^0-9]/g, '');
      if (!digits) return null;
      var n = Number(digits);
      return isFinite(n) && n >= 0 ? Math.floor(n) : null;
    }
    var bhataUser = null;
    var counts = {};
    var allNodesCache = null;
    // Vue store first (authoritative counts, incl. real zeros).
    // Live mount replaces #app with .v-application (no id), so scan
    // every element's __vue__ like inject.js does, not just #app.
    try {
      var storeState = null;
      var candidates = [];
      if (document.getElementById) {
        candidates.push(document.getElementById('app'));
        candidates.push(document.getElementById('application'));
      }
      if (document.querySelector) {
        candidates.push(document.querySelector('.v-application'));
        candidates.push(document.querySelector('.family-card-shell'));
      }
      // (v4.9.222) One shared full scan, only if the cheap
      // candidates did not already carry the store; the same node
      // list is reused by the label fallback below instead of a
      // second querySelectorAll('*') + textContent walk.
      var storeFromCheap = candidates.some(function (el) {
        var vm = el && el.__vue__;
        return vm && vm.$store && vm.$store.state
          && (vm.$store.state.familyCardUserData || vm.$store.state.userData
            || vm.$store.state.familyCardCounts);
      });
      if (!storeFromCheap && document.querySelectorAll) {
        allNodesCache = Array.prototype.slice.call(document.querySelectorAll('*'));
        allNodesCache.forEach(function (el) {
          if (el && el.__vue__) candidates.push(el);
        });
      }
      for (var ci = 0; ci < candidates.length && !storeState; ci++) {
        var vm = candidates[ci] && candidates[ci].__vue__;
        var hops = 0;
        while (vm && hops++ < 12) {
          if (vm.$store && vm.$store.state
            && (vm.$store.state.familyCardUserData || vm.$store.state.userData
              || vm.$store.state.familyCardCounts)) { storeState = vm.$store.state; break; }
          var next = vm.$parent || vm.$root;
          if (!next || next === vm) break;
          vm = next;
        }
      }
      if (storeState) {
        bhataUser = pickUser(storeState.familyCardUserData || storeState.userData);
        var fc = storeState.familyCardCounts || {};
        var map = { draftNew: fc.draft_count, draftTransferred: fc.migration_draft_count,
          submittedNew: fc.applied_count, submittedTransferred: fc.migrated_count, unlisted: fc.not_listed_count };
        Object.keys(map).forEach(function (k) {
          var n = normCount(map[k]);
          if (n !== null) counts[k] = n;
        });
      }
    } catch (e) {}
    // Persisted Vuex user object fallback (user fields only).
    if (!bhataUser) {
      // Persisted Vuex (default key 'vuex', paths include the user);
      // scan other storage keys too, reading only the user object.
      [typeof localStorage !== 'undefined' ? localStorage : null,
       typeof sessionStorage !== 'undefined' ? sessionStorage : null].forEach(function (store) {
        if (!store || bhataUser) return;
        try {
          var keys = ['vuex'];
          for (var ki = 0; ki < (store.length || 0); ki++) {
            var k = store.key && store.key(ki);
            if (k && k !== SESSION_DRAFT_KEY && keys.indexOf(k) === -1) keys.push(k);
          }
          keys.forEach(function (key) {
            if (bhataUser) return;
            try {
              var raw = store.getItem(key);
              if (!raw || raw.length > 262144 || raw.indexOf('familyCardUserData') === -1 && raw.indexOf('userData') === -1) return;
              var parsed = JSON.parse(raw);
              if (parsed && typeof parsed === 'object') {
                bhataUser = pickUser(parsed.familyCardUserData || parsed.userData
                  || (parsed.state && (parsed.state.familyCardUserData || parsed.state.userData)));
              }
            } catch (e) {}
          });
        } catch (e) {}
      });
    }
    // Sidebar DOM by route href (bundle nav targets), then label.
    try {
      var ROUTES = { draftNew: '/drafts', draftTransferred: '/migration-drafts',
        submittedNew: '/applied', submittedTransferred: '/migrated', unlisted: '/not-listed' };
      if (document.querySelectorAll) {
        Array.prototype.forEach.call(
          document.querySelectorAll('a[href*="online-application-family-card"]'), function (a) {
            var href = String(a.getAttribute ? (a.getAttribute('href') || '') : (a.href || ''));
            Object.keys(ROUTES).forEach(function (key) {
              if (counts[key] !== undefined) return;
              if (href.indexOf(ROUTES[key]) === -1) return;
              var m = String(a.textContent || '').match(/[0-9\u09E6-\u09EF][0-9\u09E6-\u09EF,]*/g);
              if (m && m.length) {
                var n = normCount(m[m.length - 1]);
                if (n !== null) counts[key] = n;
              }
            });
          });
      }
    } catch (e) {}
    // Sidebar DOM by exact label, only when NO count was found at
    // all (v4.9.222): a partial result no longer pays the full
    // label textContent scan every capture.
    try {
      if (Object.keys(counts).length) throw 'partial-counts-skip-label-scan';
      var all = allNodesCache
        || (document.querySelectorAll ? Array.prototype.slice.call(document.querySelectorAll('*')) : []);
      var allLabels = [];
      Object.keys(LABELS).forEach(function (k) { LABELS[k].forEach(function (l) { allLabels.push({ key: k, label: l }); }); });
      Object.keys(LABELS).forEach(function (key) {
        if (counts[key] !== undefined) return;
        for (var li = 0; li < LABELS[key].length; li++) {
          var label = LABELS[key][li];
          var best = null;
          for (var i = 0; i < all.length; i++) {
            var text = all[i] && all[i].textContent ? String(all[i].textContent) : '';
            if (text.indexOf(label) !== -1 && (!best || text.length < best.text.length)) best = { el: all[i], text: text };
          }
          if (!best) continue;
          var node = best.el;
          for (var depth = 0; depth < 6 && node; depth++) {
            var nodeText = node.textContent ? String(node.textContent) : '';
            var hasOtherLabel = allLabels.some(function (entry) {
              return entry.key !== key && nodeText.indexOf(entry.label) !== -1;
            });
            if (hasOtherLabel) break;
            var rest = nodeText.split(label).join(' ');
            var m = rest.match(/[0-9০-৯][0-9০-৯,]*/);
            if (m) {
              var n = normCount(m[0]);
              if (n !== null) { counts[key] = n; break; }
            }
            node = node.parentNode;
          }
          if (counts[key] !== undefined) break;
        }
      });
    } catch (e) {}
    return {
      bhataUser: bhataUser,
      sidebarCounts: Object.keys(counts).length ? counts : null
    };
  }
  // --- end bhata page info capture ---

  var lastBhataInfoJson = '';
  var lastBhataInfo = null;
  var bhataInfoComplete = false;
  var bhataCaptureAttempts = 0;
  var lastBhataCaptureAt = 0;
  function pushBhataPageInfo(force) {
    try {
      // (v4.9.222) Capture only when needed: panel open, a forced
      // request, or info still incomplete (bounded attempts with
      // backoff). A closed panel with complete info pays no scan.
      var nowMs = Date.now();
      // (v4.9.226) Forced requests inside 5s resend the cached
      // capture instead of rescanning the whole page each time.
      if (force && lastBhataInfo && (nowMs - lastBhataCaptureAt < 5000 || (bhataInfoComplete && nowMs - lastBhataCaptureAt < 30000))) {
        sendToPanel({ action: 'FC_BHATA_PAGE_INFO', bhataUser: lastBhataInfo.bhataUser, sidebarCounts: lastBhataInfo.sidebarCounts });
        return;
      }
      if (!force && !isOpen && bhataInfoComplete) return;
      if (!force && bhataInfoComplete && nowMs - lastBhataCaptureAt < 30000) return;
      if (!force && !bhataInfoComplete && bhataCaptureAttempts >= 12
          && nowMs - lastBhataCaptureAt < 60000) return;
      lastBhataCaptureAt = nowMs;
      bhataCaptureAttempts++;
      var info = captureBhataPageInfo();
      lastBhataInfo = info;
      bhataInfoComplete = !!(info.bhataUser && info.sidebarCounts
        && Object.keys(info.sidebarCounts).length >= 3);
      if (bhataInfoComplete) bhataCaptureAttempts = 0;
      var json = JSON.stringify(info);
      if (!force && json === lastBhataInfoJson) return;
      lastBhataInfoJson = json;
      sendToPanel({ action: 'FC_BHATA_PAGE_INFO', bhataUser: info.bhataUser, sidebarCounts: info.sidebarCounts });
    } catch (e) {}
  }
  // Site store/counts load after panel open: re-capture until info
  // arrives, then only on change (panel reports changes to server).
  // Singleton interval: torn down on bookmarklet rerun (above).
  fcState.pageInfoInterval = setInterval(function () { pushBhataPageInfo(false); }, 10000);

  function pushSavedCredentials() {
    // Panel-ready / panel-open handshake: one forced capture+send.
    pushBhataPageInfo(true);
    try {
      let savedPresets = null;
      const rawPresets = localStorage.getItem(STORAGE_AREA_PRESETS);
      if (rawPresets) {
        try { savedPresets = JSON.parse(rawPresets); } catch (_) {}
      }
      sendToPanel({
        action: 'FC_API_KEY_DATA',
        apiKey: localStorage.getItem(STORAGE_KEY) || '',
        model: localStorage.getItem(STORAGE_MODEL) || 'gemini-2.5-flash',
        areaPresets: savedPresets
      });
      const savedSession = loadPanelSession();
      if (savedSession) {
        sendToPanel({
          action: 'FC_RESTORE_SESSION',
          sessionData: savedSession
        });
      }
    } catch (e) {}
  }

  function closeSheet() {
    isOpen = false;
    iframe.classList.remove('open');
    trigger.classList.remove('active');
    trigger.setAttribute('aria-expanded', 'false');
  }

  function toggleSheet() {
    isOpen = !isOpen;
    if (isOpen) {
      iframe.classList.add('open');
      trigger.classList.add('active');
      trigger.setAttribute('aria-expanded', 'true');
      sendStatusReply();
      pushSavedCredentials();
      if (getLastMode() === 'helper') openHelperWhenReady(0);
      else sendToPanel({ action: 'FC_HELPER_SWITCH_STATE', mode: 'ai' });
    } else {
      clearTimeout(helperOpenRetry);
      window.dispatchEvent(new CustomEvent('FC_HELPER2_CLOSE_REQUEST'));
      closeSheet();
    }
  }

  iframe.addEventListener('load', () => {
    sendStatusReply();
    pushSavedCredentials();
  });

  root.__fcToggle = toggleSheet;
  trigger.addEventListener('pointermove', (event) => {
    const rect = trigger.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    trigger.style.setProperty('--shine-x', Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)) + '%');
    trigger.style.setProperty('--shine-y', Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)) + '%');
  }, { passive: true });
  trigger.addEventListener('click', () => {
    trigger.classList.remove('fc-jelly');
    void trigger.offsetWidth;
    trigger.classList.add('fc-jelly');
    setTimeout(() => trigger.classList.remove('fc-jelly'), 400);
  });
  trigger.addEventListener('click', toggleSheet);
  fcTimeout(() => { if (!isOpen) toggleSheet(); }, 100);

  // (v4.9.333) Host-page message popup: the panel toast lives
  // inside the drawer iframe, invisible while the drawer is
  // closed (visibility:hidden + translated off-screen) — the
  // live popup "not showing" while filling the form. The panel
  // mirrors every popup here; show it on the bhata page only
  // while the drawer is closed (open drawer already shows the
  // in-panel toast). Summary + latest stack, neither replaces
  // the other. Tap opens the drawer at that conversation.
  function showHostMessagePopup(data) {
    if (isOpen) return;
    const slot = data.slot === 'summary' ? 'summary'
      : (data.slot === 'latest' ? 'latest' : 'live');
    const id = slot === 'summary'
      ? 'fc-host-toast-summary' : 'fc-host-toast';
    let toast = document.getElementById(id);
    if (!toast) {
      toast = document.createElement('div');
      toast.id = id;
      toast.setAttribute('role', 'status');
      root.appendChild(toast);
    }
    toast.dataset.contextKind = String(
      (data.context && data.context.kind) || '');
    toast.style.cssText = 'position:fixed;left:10px;right:10px;'
      + 'top:' + (slot === 'latest' ? '76px' : '10px') + ';'
      + 'z-index:2147483000;pointer-events:auto;display:flex;'
      + 'align-items:center;gap:10px;color:#fff;border-radius:14px;'
      + 'background:linear-gradient(145deg,rgba(30,41,59,.94),'
      + 'rgba(15,23,42,.96));border:1px solid rgba(148,163,184,.45);'
      + 'backdrop-filter:blur(16px) saturate(1.4);'
      + '-webkit-backdrop-filter:blur(16px) saturate(1.4);'
      + 'padding:10px 12px;box-shadow:0 14px 36px rgba(15,23,42,.4);'
      + 'font-size:13px;cursor:pointer;visibility:visible;opacity:1;';
    toast.textContent = '';
    const text = document.createElement('div');
    text.style.cssText = 'flex:1;min-width:0;line-height:1.4;';
    const title = document.createElement('div');
    title.style.cssText = 'font-weight:800;white-space:nowrap;'
      + 'overflow:hidden;text-overflow:ellipsis;';
    title.textContent = String(data.title || 'Messages');
    const body = document.createElement('div');
    body.style.cssText = 'opacity:.85;white-space:nowrap;'
      + 'overflow:hidden;text-overflow:ellipsis;';
    body.textContent = String(data.body || '');
    text.append(title, body);
    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.setAttribute('aria-label', 'Dismiss notification');
    dismiss.textContent = '×';
    dismiss.style.cssText = 'border:1px solid rgba(255,255,255,.35);'
      + 'background:rgba(255,255,255,.08);color:#fff;'
      + 'border-radius:10px;padding:7px 9px;cursor:pointer;'
      + 'min-height:36px;min-width:36px;font-size:15px;';
    const hide = () => { toast.style.display = 'none'; };
    dismiss.addEventListener('click', (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
      hide();
    });
    toast.append(text, dismiss);
    toast.onclick = () => {
      hide();
      if (!isOpen) toggleSheet();
      sendToPanel({ action: 'FC_OPEN_MESSAGE',
        context: data.context || null });
    };
    if (toast._fcHideTimer) clearTimeout(toast._fcHideTimer);
    toast._fcHideTimer = fcTimeout(hide, 8000);
  }
  function hideHostMessagePopups(contextKind) {
    for (const id of ['fc-host-toast', 'fc-host-toast-summary']) {
      const toast = document.getElementById(id);
      if (toast && (!contextKind
        || toast.dataset.contextKind === contextKind)) {
        toast.style.display = 'none';
        if (toast._fcHideTimer) clearTimeout(toast._fcHideTimer);
      }
    }
  }

  fcOnWindow('message', (event) => {
    if (event.source !== iframe.contentWindow || !event.data) return;
    if (panelOrigin && panelOrigin !== 'null' && event.origin !== panelOrigin) return;

    const data = event.data;
    if (data.action === 'FC_MESSAGE_POPUP') showHostMessagePopup(data);
    if (data.action === 'FC_MESSAGE_POPUP_HIDE') {
      hideHostMessagePopups(String(data.contextKind || ''));
    }
    if (data.action === 'FC_CLOSE_SHEET') { setLastMode('ai'); closeSheet(); }
    if (data.action === 'FC_PANEL_MODE') setLastMode(data.mode);
    if (data.action === 'FC_REQUEST_BHATA_PAGE_INFO') pushBhataPageInfo(true);
    if (data.action === 'FC_PRO_PANEL_WIDE') iframe.classList.toggle('fc-wide', !!data.wide);
    if (data.action === 'FC_CHECK_STATUS' || data.action === 'FC_GET_API_KEY') {
      sendStatusReply();
      pushSavedCredentials();
    }
    if (data.action === 'FC_SAVE_API_KEY') {
      try {
        if (data.apiKey !== undefined) localStorage.setItem(STORAGE_KEY, data.apiKey);
        if (data.model !== undefined) localStorage.setItem(STORAGE_MODEL, data.model);
        if (data.areaPresets !== undefined) localStorage.setItem(STORAGE_AREA_PRESETS, JSON.stringify(data.areaPresets));
      } catch (e) {}
    }
    if (data.action === 'FC_SAVE_SESSION') {
      savePanelSession(data.sessionData || null);
    }
    if (data.action === 'FILL_VUE_FORM') {
      if (injectorVersionBlocked()) {
        sendStatusReply();
        if (data.payload && data.payload._fcAutoStartAck) {
          sendToPanel({ action: 'FC_AUTOFILL_DISPATCH_FAILED',
            detail: { ...data.payload._fcAutoStartAck,
              reason: injectorBlockedMessage('Auto-Fill') } });
        }
        sendToPanel({ action: 'FC_AUTOFILL_RESPONSE', detail: {
          version: fcInjectorActualVersion(), success: false,
          message: injectorBlockedMessage('Auto-Fill'),
        } });
      } else {
        pushBhataPageInfo();
        window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL'), { detail: data.payload }));
      }
    }
    if (data.action === 'FC_HAL_ACTION_BIND') {
      window.dispatchEvent(new CustomEvent(fcEvent('HAL_ACTION_BIND'), {
        detail: { id: data.id, headDob: data.headDob || '',
          actionAt: Number(data.actionAt) || 0,
          mode: data.mode || 'full' } }));
    }
    if (data.action === 'FC_HALNAGAD_GATE') {
      window.dispatchEvent(new CustomEvent(fcEvent('HALNAGAD_GATE'), {
        detail: { id: data.id, verdict: data.verdict, program: data.program, verdictAt: data.verdictAt,
          actionAt: Number(data.actionAt) || 0, headDob: data.headDob || '',
          clear: !!(data.clear || (data.detail && data.detail.clear)),
          armOnly: !!data.armOnly,
          verification: data.verification || null, requestMode: !!data.requestMode,
          requestTest: !!data.requestTest, tabVisual: !!data.tabVisual,
          _progressRun: Number(data._progressRun || data.requestRun || 0),
          requestRun: Number(data.requestRun || data._progressRun || 0),
          payload: data.payload || null,
          autoStart: data.autoStart || null,
          _fcGate513: data._fcGate513 || null,
          _fcBinding: data._fcBinding || null,
          autofillMode428: data.autofillMode428 || '' } }));
    }
    if (data.action === 'FC_GATE513_RELEASE') {
      window.dispatchEvent(new CustomEvent(
        fcEvent('GATE513_RELEASE'),
        { detail: data.detail || {} }));
    }
    if (data.action === 'FC_CAPTCHA_ANSWER') {
      window.dispatchEvent(new CustomEvent(fcEvent('CAPTCHA_ANSWER'), { detail: data.detail || {} }));
    }
    if (data.action === 'FC_CAPTCHA_REFRESH') {
      window.dispatchEvent(new CustomEvent(fcEvent('CAPTCHA_REFRESH'), { detail: data.detail || {} }));
    }
    if (data.action === 'FC_REQUEST_STOP') {
      window.dispatchEvent(new CustomEvent(fcEvent('REQUEST_STOP'), { detail: data.detail || {} }));
    }
    if (data.action === 'FC_AUTOFILL_STOP') {
      window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_STOP'), { detail: data.detail || {} }));
    }
    if (data.action === 'FC_OPEN_REQUEST_RESULT') {
      window.dispatchEvent(new CustomEvent(fcEvent('OPEN_REQUEST_RESULT'), { detail: data.detail || {} }));
    }
    if (data.action === 'FC_BENEFIT_CHECK') {
      if (injectorVersionBlocked()) {
        // (v4.9.456) Same press queues + injector load retries
        // bounded; exact failure only after the bound.
        fcQueueBenefit456(data);
      } else {
        window.dispatchEvent(new CustomEvent(fcEvent('BENEFIT_REQUEST'), { detail: { requestId: data.requestId, nid: data.nid, verification_type: data.verification_type, dob: data.dob } }));
      }
    }
    if (data.action === 'FC_DUPLICATE_CHECK') {
      if (injectorVersionBlocked()) {
        sendStatusReply();
        sendToPanel({ action: 'FC_DUPLICATE_RESPONSE',
          detail: { requestId: data.requestId,
            version: fcInjectorActualVersion(),
            success: false, status: 0, payload: null,
            errorKind: 'bridge',
            error: injectorBlockedMessage('Duplicate check'),
            message: injectorBlockedMessage('Duplicate check') } });
      } else {
        window.dispatchEvent(new CustomEvent(
          fcEvent('DUPLICATE_REQUEST'),
          { detail: { requestId: data.requestId,
              verification_number: data.verification_number,
              verification_type: data.verification_type,
              member_only: data.member_only,
              ignore_application_id: data.ignore_application_id } }));
      }
    }
    if (data.action === 'FC_SUBMITTED_READBACK') {
      // (v4.9.470) Submitted MongoDB source: panel asks injector
      // to read back the exact website submitted record/photos
      // (head NID+DOB proof in injector) before the MongoDB save.
      if (injectorVersionBlocked()) {
        sendStatusReply();
        sendToPanel({ action: 'FC_SUBMITTED_READBACK_RESPONSE',
          detail: { requestId: data.requestId, ok: false,
            mismatch: false,
            warning: injectorBlockedMessage('Submitted read-back'),
            source: '', images: [], missingPhotos: [] } });
      } else {
        window.dispatchEvent(new CustomEvent(
          fcEvent('SUBMITTED_READBACK_REQUEST'),
          { detail: { requestId: data.requestId,
              ...(data.detail || {}) } }));
      }
    }
    if (data.action === 'FC_AUTOFILL_WEBSITE_SUBMIT') {
      // (v4.9.482) Auto-Fill website submit: injector clicks
      // the bhata Submit button + confirm dialog itself.
      if (injectorVersionBlocked()) {
        sendStatusReply();
        sendToPanel({ action: 'FC_WEBSITE_TOAST',
          detail: { kind: 'error',
            text: injectorBlockedMessage('Auto-Fill website submit') } });
      } else {
        window.dispatchEvent(new CustomEvent(
          fcEvent('AUTOFILL_WEBSITE_SUBMIT'),
          { detail: data.detail || {} }));
      }
    }
    if (data.action === 'FC_PULL_DRAFT') {
      if (injectorVersionBlocked()) {
        sendStatusReply();
        sendToPanel({ action: 'FC_PULL_RESPONSE', detail: {
          version: fcInjectorActualVersion(), success: false,
          message: injectorBlockedMessage('Pull'), pullGen: data.pullGen,
        } });
      } else {
        window.dispatchEvent(new CustomEvent(fcEvent('PULL_REQUEST'), { detail: { pullGen: data.pullGen } }));
      }
    }
    if (data.action === 'FC_HELPER_OPEN') {
      setLastMode('helper');
      window.dispatchEvent(new CustomEvent('FC_HELPER2_OPEN_REQUEST', { detail: { theme: data.theme } }));
    }
    if (data.action === 'FC_HELPER_CHECK_CURRENT') {
      window.dispatchEvent(new CustomEvent('FC_HELPER2_CHECK_CURRENT_REQUEST', { detail: data.detail || {} }));
    }
    if (data.action === 'FC_HELPER_CLEAR_CURRENT_CHECK') {
      window.dispatchEvent(new CustomEvent('FC_HELPER2_CLEAR_CURRENT_CHECK_REQUEST'));
    }
    if (data.action === 'FC_READ_LIVE_EDUCATION') {
      if (injectorVersionBlocked()) {
        sendToPanel({ action: 'FC_LIVE_EDUCATION_RESPONSE', detail: { version: fcInjectorActualVersion(), success: false, head: null, spouse: null, members: [] } });
      } else {
        window.dispatchEvent(new CustomEvent(fcEvent('LIVE_EDUCATION_REQUEST')));
      }
    }
    if (data.action === 'FC_HALNAGAD_AUTO_START_REFRESH') {
      try { window.dispatchEvent(new CustomEvent(fcEvent('HALNAGAD_AUTO_START_REFRESH'), { detail: data.detail })); } catch (e) {}
    }
    if (data.action === 'FC_HALNAGAD_AUTO_START_ACK') {
      try { window.dispatchEvent(new CustomEvent(fcEvent('HALNAGAD_AUTO_START_ACK'), { detail: data.detail })); } catch (e) {}
    }
    if (data.action === 'FC_DOWNLOAD_JSON') {
      try {
        const blob = new Blob([data.jsonString], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = data.filename || 'family-card-backup.json';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
      } catch (e) {}
    }
    if (data.action === 'FC_COPY_TEXT') {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(data.text);
        } else throw new Error('fallback');
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = data.text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
    }
  });

  fcOnWindow(fcEvent('AUTOFILL_RESULT'), (event) => {
    sendToPanel({ action: 'FC_AUTOFILL_RESPONSE', detail: event.detail });
  });

  fcOnWindow(fcEvent('PHOTO_STOPPED'), (event) => {
    sendToPanel({ action: 'FC_PHOTO_STOPPED', detail: event.detail });
  });

  fcOnWindow(fcEvent('HALNAGAD_AUTO_START'), (event) => {
    sendToPanel({ action: 'FC_HALNAGAD_AUTO_START', detail: event.detail });
  });

  fcOnWindow(fcEvent('HALNAGAD_AUTO_START_ACCEPTED'), (event) => {
    sendToPanel({ action: 'FC_HALNAGAD_AUTO_START_ACCEPTED', detail: event.detail });
  });

  fcOnWindow(fcEvent('HALNAGAD_ARM_ONLY_FALLBACK'), (event) => {
    sendToPanel({ action: 'FC_HALNAGAD_ARM_ONLY_FALLBACK', detail: event.detail });
  });

  fcOnWindow(fcEvent('WEBSITE_TOAST'), (event) => {
    sendToPanel({ action: 'FC_WEBSITE_TOAST', detail: event.detail });
  });

  fcOnWindow(fcEvent('BENEFIT_RESULT'), (event) => {
    sendToPanel({ action: 'FC_BENEFIT_RESPONSE', detail: event.detail });
  });

  fcOnWindow(fcEvent('DUPLICATE_RESULT'), (event) => {
    sendToPanel({ action: 'FC_DUPLICATE_RESPONSE', detail: event.detail });
  });

  fcOnWindow(fcEvent('SUBMITTED_READBACK_RESULT'), (event) => {
    sendToPanel({ action: 'FC_SUBMITTED_READBACK_RESPONSE',
      detail: event.detail });
  });

  fcOnWindow(fcEvent('PULL_PROGRESS'), (event) => {
    sendToPanel({ action: 'FC_PULL_PROGRESS', detail: event.detail });
  });
  fcOnWindow(fcEvent('CROSS_TAB_LOGOUT_RISK519'), (event) => {
    sendToPanel({ action: 'FC_CROSS_TAB_LOGOUT_RISK519', detail: event.detail });
  });
  fcOnWindow(fcEvent('HALNAGAD_AUTO_START_NO'), (event) => {
    sendToPanel({ action: 'FC_HALNAGAD_AUTO_START_NO', detail: event.detail });
  });
  // (v519) Cross-tab heartbeat: own BroadcastChannel + own
  // localStorage heartbeat key only. Never reads/writes bhata
  // auth/session/token storage. Detects another Family Card Pro
  // tab; a bhata tab without panel/injector cannot be detected.
  try {
    const fcTabId519 = 'tab-' + Date.now().toString(36) + '-'
      + Math.random().toString(36).slice(2, 8);
    const fcBeat519 = () => {
      try {
        localStorage.setItem('fc_pro_tab_heartbeat519',
          JSON.stringify({ id: fcTabId519, at: Date.now() }));
      } catch (e) {}
    };
    fcBeat519();
    fcState.heartbeatInterval = setInterval(fcBeat519, 3000);
    if (typeof BroadcastChannel !== 'undefined') {
      const fcBc519 = new BroadcastChannel('fc-pro-tab-519');
      fcState.heartbeatChannel = fcBc519;
      fcBc519.onmessage = (ev) => {
        const d = ev && ev.data;
        if (!d || d.id === fcTabId519) return;
        if (d.type === 'ping') {
          fcBc519.postMessage({ type: 'pong', id: fcTabId519 });
          sendToPanel({ action: 'FC_OTHER_TAB519',
            detail: { other: true } });
        } else if (d.type === 'pong') {
          sendToPanel({ action: 'FC_OTHER_TAB519',
            detail: { other: true } });
        }
      };
      fcBc519.postMessage({ type: 'ping', id: fcTabId519 });
    }
    fcOnWindow('storage', (ev) => {
      if (!ev || ev.key !== 'fc_pro_tab_heartbeat519') return;
      try {
        const v = JSON.parse(ev.newValue || '{}');
        if (v.id && v.id !== fcTabId519
            && Date.now() - Number(v.at || 0) < 10000) {
          sendToPanel({ action: 'FC_OTHER_TAB519',
            detail: { other: true } });
        }
      } catch (e) {}
    });
  } catch (e) {}
  fcOnWindow(fcEvent('PULL_RESULT'), (event) => {
    sendToPanel({ action: 'FC_PULL_RESPONSE', detail: event.detail });
  });

  fcOnWindow(fcEvent('LIVE_EDUCATION_RESULT'), (event) => {
    sendToPanel({ action: 'FC_LIVE_EDUCATION_RESPONSE', detail: event.detail });
  });

  fcOnWindow('FC_HELPER_AI_PANEL', (event) => {
    if (event.detail && event.detail.open) {
      setLastMode('ai');
      isOpen = true;
      iframe.classList.add('open');
      trigger.classList.add('active');
      trigger.setAttribute('aria-expanded', 'true');
      sendToPanel({ action: 'FC_HELPER_SWITCH_STATE', mode: 'ai' });
    } else {
      setLastMode('helper');
      sendToPanel({ action: 'FC_HELPER_SWITCH_STATE', mode: 'helper' });
      closeSheet();
    }
  });
  fcOnWindow('FC_HELPER_CLOSED', () => {
    setLastMode('helper');
    sendToPanel({ action: 'FC_HELPER_SWITCH_STATE', mode: 'helper' });
    closeSheet();
  });


  fcOnWindow('FC_HELPER_THEME_CHANGED', (event) => {
    const theme = event.detail && event.detail.theme === 'dark' ? 'dark' : 'light';
    sendToPanel({ action: 'FC_THEME_SET', theme });
  });

  fcOnWindow('FC_HELPER2_CHECK_CURRENT_RESULT', (event) => {
    sendToPanel({ action: 'FC_HELPER_CHECK_CURRENT_RESPONSE', detail: event.detail });
  });

})();
