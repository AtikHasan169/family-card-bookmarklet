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
  const FC_PANEL_VERSION = '4.9.210';
  const panelUrl = new URL('sidepanel.html?v=' + FC_PANEL_VERSION
    + '&parent=' + encodeURIComponent(location.origin), baseUrl).href;
  const panelOrigin = new URL(panelUrl).origin;
  const injectUrl = new URL('inject.js?v=' + FC_PANEL_VERSION, baseUrl).href;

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
    if (!window.__FC_HELPER_LOADED__ && !document.querySelector('script[data-fc-helper]')) {
      const helperScript = document.createElement('script');
      helperScript.src = new URL('helper.js?v=' + FC_PANEL_VERSION, baseUrl).href;
      helperScript.setAttribute('data-fc-helper', 'true');
      try { helperScript.fetchPriority = 'high'; } catch (e) {}
      helperScript.onerror = () => helperScript.remove();
      (document.head || document.documentElement).appendChild(helperScript);
    }
  } catch (e) {}

  // Load inject.js once
  if (!window.__FC_INJECTOR_LOADED__) {
    const injectScript = document.createElement('script');
    injectScript.src = injectUrl;
    injectScript.setAttribute('data-fc-inject', 'true');
    (document.head || document.documentElement).appendChild(injectScript);
  }

  const isMobileDevice = window.screen.width <= 768;
  const viewClass = isMobileDevice ? 'fc-mobile-view' : 'fc-desktop-view';

  const style = document.createElement('style');
  style.setAttribute('data-fc', 'true');
  style.textContent = `
    #fc-floating-root {
      position: fixed; inset: 0; z-index: 2147483000; pointer-events: none; font-family: Inter, system-ui, sans-serif;
    }
    /* Floating trigger (v4.9.207): professional rich navy/black
       glass, one blue accent, no rainbow. Position, compact size
       and function preserved; panel theme syncs via FC_PANEL_THEME,
       OS colour scheme is the pre-panel fallback. */
    @keyframes fc-rise-in {
      from { opacity: 0; transform: translate3d(0, calc(16px * var(--fc-comp, 1)), 0) scale(calc(0.96 * var(--fc-comp, 1))); }
      to { opacity: 1; transform: translate3d(0, 0, 0) scale(var(--fc-comp, 1)); }
    }
    @keyframes fc-ping {
      0% { opacity: 0.55; transform: scale(1); }
      80%, 100% { opacity: 0; transform: scale(1.28); }
    }
    @keyframes fc-trigger-jelly {
      0% { transform: scale(calc(0.96 * var(--fc-comp, 1)), calc(0.94 * var(--fc-comp, 1))); }
      45% { transform: scale(calc(1.02 * var(--fc-comp, 1)), calc(1.025 * var(--fc-comp, 1))); }
      72% { transform: scale(calc(0.995 * var(--fc-comp, 1)), calc(0.99 * var(--fc-comp, 1))); }
      100% { transform: scale(var(--fc-comp, 1), var(--fc-comp, 1)); }
    }
    #fc-trigger-btn {
      position: fixed; bottom: 20px; right: 20px;
      bottom: calc((20px + env(safe-area-inset-bottom, 0px)) * var(--fc-comp, 1));
      right: calc((20px + env(safe-area-inset-right, 0px)) * var(--fc-comp, 1));
      transform: scale(var(--fc-comp, 1)); transform-origin: bottom right;
      pointer-events: auto; isolation: isolate;
      display: flex; align-items: center; gap: 8px; padding: 10px 16px;
      background:
        radial-gradient(90px 38px at 16% 0%, rgba(147,197,253,0.34), rgba(147,197,253,0) 72%),
        linear-gradient(145deg, rgba(30,41,59,0.92), rgba(15,23,42,0.90) 55%, rgba(2,6,23,0.92));
      -webkit-backdrop-filter: blur(16px) saturate(150%);
      backdrop-filter: blur(16px) saturate(150%);
      color: #f8fafc; text-shadow: 0 1px 6px rgba(2,6,23,0.55);
      border: 1px solid rgba(255,255,255,0.34);
      border-radius: 999px; font-family: inherit; font-size: 13px; font-weight: 650; letter-spacing: 0.01em; line-height: 1; cursor: pointer;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.42), inset 0 -1px 0 rgba(2,6,23,0.55), inset 1px 0 0 rgba(255,255,255,0.14), 0 16px 34px -10px rgba(2,6,23,0.72), 0 5px 14px rgba(15,23,42,0.30);
      transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.18s ease, filter 0.18s ease, border-color 0.18s ease, opacity 0.18s ease, visibility 0.18s ease;
      animation: fc-rise-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.08s backwards;
      touch-action: manipulation; user-select: none; -webkit-user-select: none;
      -webkit-tap-highlight-color: transparent; will-change: transform;
      --shine-x: 28%; --shine-y: 0%; --fc-comp: 1;
    }
    #fc-trigger-btn.fc-theme-dark {
      background:
        radial-gradient(90px 38px at 16% 0%, rgba(96,165,250,0.30), rgba(96,165,250,0) 72%),
        linear-gradient(145deg, rgba(39,39,42,0.94), rgba(24,24,27,0.93) 55%, rgba(9,9,11,0.95));
      border-color: rgba(255,255,255,0.24);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.30), inset 0 -1px 0 rgba(0,0,0,0.65), inset 1px 0 0 rgba(255,255,255,0.10), 0 16px 34px -10px rgba(0,0,0,0.82), 0 5px 14px rgba(0,0,0,0.42);
    }
    @media (prefers-color-scheme: dark) {
      #fc-trigger-btn:not(.fc-theme-light) {
        background:
          radial-gradient(90px 38px at 16% 0%, rgba(96,165,250,0.30), rgba(96,165,250,0) 72%),
          linear-gradient(145deg, rgba(39,39,42,0.94), rgba(24,24,27,0.93) 55%, rgba(9,9,11,0.95));
        border-color: rgba(255,255,255,0.24);
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.30), inset 0 -1px 0 rgba(0,0,0,0.65), inset 1px 0 0 rgba(255,255,255,0.10), 0 16px 34px -10px rgba(0,0,0,0.82), 0 5px 14px rgba(0,0,0,0.42);
      }
    }
    #fc-trigger-btn::before {
      content: ""; position: absolute; inset: 0; z-index: 0; border-radius: inherit; pointer-events: none;
      background: radial-gradient(72px 34px at var(--shine-x) var(--shine-y), rgba(255,255,255,0.30), rgba(255,255,255,0) 70%);
      opacity: 0.65;
    }
    #fc-trigger-btn::after {
      content: ""; position: absolute; inset: -3px; border-radius: 999px; opacity: 0;
      border: 1.5px solid rgba(96,165,250,0.48); pointer-events: none;
      animation: fc-ping 1.4s ease-out 0.65s 1;
    }
    @media (hover: hover) {
      #fc-trigger-btn:hover { transform: translateY(calc(-1.5px * var(--fc-comp, 1))) scale(calc(1.02 * var(--fc-comp, 1))); border-color: rgba(147,197,253,0.55); filter: brightness(1.07); }
    }
    #fc-trigger-btn:active { transform: scale(calc(0.96 * var(--fc-comp, 1)), calc(0.94 * var(--fc-comp, 1))); transition-duration: 0.1s; }
    #fc-trigger-btn.fc-jelly { animation: fc-trigger-jelly 0.34s cubic-bezier(0.16, 1, 0.3, 1); }
    #fc-trigger-btn.active {
      border-color: rgba(96,165,250,0.62); filter: brightness(1.08);
      opacity: 0; visibility: hidden; pointer-events: none;
    }
    #fc-trigger-btn:focus-visible { outline: 2px solid #93c5fd; outline-offset: 3px; box-shadow: 0 0 0 4px rgba(59,130,246,0.30), inset 0 1px 0 rgba(255,255,255,0.42), 0 16px 34px -10px rgba(2,6,23,0.72); }
    #fc-trigger-btn svg, #fc-trigger-btn > span:not(.fc-dot) { position: relative; z-index: 1; pointer-events: none; }
    #fc-trigger-btn svg { flex: none; color: #bfdbfe; filter: drop-shadow(0 1px 4px rgba(59,130,246,0.45)); }
    #fc-trigger-btn .fc-label { white-space: nowrap; }
    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      #fc-trigger-btn { background: linear-gradient(145deg, #1e293b, #0f172a 55%, #020617); }
      #fc-trigger-btn.fc-theme-dark { background: linear-gradient(145deg, #27272a, #18181b 55%, #09090b); }
    }
    #fc-trigger-btn .fc-dot {
      position: absolute; top: -1px; right: -1px; z-index: 1; width: 10px; height: 10px;
      border-radius: 50%; background: #22c55e; border: 2px solid #0f172a;
      box-shadow: 0 0 0 2px rgba(34,197,94,0.22), 0 1px 4px rgba(2,6,23,0.45);
      pointer-events: none;
    }
    #fc-trigger-btn.fc-theme-dark .fc-dot { border-color: #18181b; }
    @media (max-width: 768px) {
      #fc-trigger-btn { padding: 12px 18px; font-size: 14px; }
    }
    @media (prefers-reduced-motion: reduce) {
      #fc-trigger-btn, #fc-trigger-btn::after, #fc-trigger-btn.fc-jelly { animation: none; transition: none; }
      #fc-trigger-btn:hover, #fc-trigger-btn:active, #fc-trigger-btn.active { transform: scale(var(--fc-comp, 1)); }
      #fc-drawer-iframe { transition: none; }
    }

    /* Drawer (v4.9.210): previous long-used size restored —
       mobile bottom sheet 100% x 90vh (max 850px), desktop 420px
       right drawer full height. syncPanelViewport() applies that
       size from the visual viewport and sets --fc-comp =
       1/visualViewport.scale, so a desktop-scaled host page
       (layout viewport wider than the phone) cannot shrink, zoom
       or cut the panel: the iframe's own viewport stays
       device-sized and the transform scale cancels the host page
       scale. CSS below is the no-JS-size fallback. */
    #fc-drawer-iframe {
      position: fixed; top: 0; left: 0; background: #ffffff; border: none;
      pointer-events: auto; will-change: transform;
      transform-origin: top left; --fc-comp: 1;
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .fc-mobile-view #fc-drawer-iframe {
      width: 100%; height: 90vh; height: 90dvh; max-height: 850px;
      border-top-left-radius: 20px; border-top-right-radius: 20px;
      box-shadow: 0 -12px 40px rgba(15,23,42,0.3);
      transform: translateY(calc(105% * var(--fc-comp, 1))) scale(var(--fc-comp, 1));
    }
    .fc-mobile-view #fc-drawer-iframe.open { transform: translateY(0) scale(var(--fc-comp, 1)); }

    .fc-desktop-view #fc-drawer-iframe {
      width: 420px; height: 100vh; height: 100dvh; max-height: none;
      border-top-left-radius: 16px; border-bottom-left-radius: 16px; border-left: 1px solid #e2e8f0;
      box-shadow: -16px 0 48px rgba(15,23,42,0.22);
      transform: translateX(calc(105% * var(--fc-comp, 1))) scale(var(--fc-comp, 1));
    }
    .fc-desktop-view #fc-drawer-iframe.open { transform: translateX(0) scale(var(--fc-comp, 1)); }

    /* Wide panel while the in-panel camera is open (tablet/desktop only):
       syncPanelViewport() applies the wide width; this is fallback. */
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
  //
  // (v4.9.210) Previous size, from the VISUAL viewport with scale
  // compensation. On a desktop-scaled host page the layout viewport
  // is ~980px wide on a ~412px phone (visualViewport.scale ~0.42):
  // a plain fixed 100%/90vh iframe renders at desktop layout size,
  // shrunk to the top of the screen with the trigger showing below.
  // Here the iframe gets device-sized CSS pixels
  // (visualViewport size x scale) and transform scale(1/scale)
  // cancels the host zoom, so the previous sheet/drawer size
  // renders at true device size, its own layout stays
  // phone-sized, and nothing is cut on the right or at the
  // footer. Pinch-zoom and the on-screen
  // keyboard fire visualViewport resize/scroll, so the panel stays
  // glued to what the user actually sees.
  function syncPanelViewport() {
    const mobile = window.screen.width <= 768;
    root.classList.toggle('fc-mobile-view', mobile);
    root.classList.toggle('fc-desktop-view', !mobile);
    const vv = window.visualViewport;
    const scale = (vv && vv.scale) || 1;
    const comp = 1 / scale;
    const vvWidth = vv ? vv.width : window.innerWidth;
    const vvHeight = vv ? vv.height : window.innerHeight;
    const offsetLeft = vv ? (vv.offsetLeft || 0) : 0;
    const offsetTop = vv ? (vv.offsetTop || 0) : 0;
    const visualWidth = vvWidth * scale;
    const visualHeight = vvHeight * scale;
    const wide = iframe.classList.contains('fc-wide');
    const panelWidth = mobile ? visualWidth
      : Math.min(wide ? 900 : 420, visualWidth * (wide ? 0.94 : 1));
    // Previous long-used size: mobile sheet 90% height (max
    // 850px) anchored to the visual-viewport bottom; desktop
    // drawer full height. Not device full-screen on mobile.
    const panelHeight = mobile ? Math.min(visualHeight * 0.9, 850)
      : visualHeight;
    iframe.style.width = panelWidth + 'px';
    iframe.style.height = panelHeight + 'px';
    iframe.style.left = (mobile ? offsetLeft
      : offsetLeft + vvWidth - panelWidth * comp) + 'px';
    iframe.style.top = (mobile
      ? offsetTop + vvHeight - panelHeight * comp
      : offsetTop) + 'px';
    iframe.style.right = 'auto';
    iframe.style.bottom = 'auto';
    iframe.style.setProperty('--fc-comp', String(comp));
    trigger.style.setProperty('--fc-comp', String(comp));
  }
  window.addEventListener('orientationchange', syncPanelViewport);
  window.addEventListener('resize', syncPanelViewport);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncPanelViewport);
    window.visualViewport.addEventListener('scroll', syncPanelViewport);
  }

  const trigger = document.createElement('button');
  trigger.id = 'fc-trigger-btn';
  trigger.type = 'button';
  trigger.setAttribute('aria-label', 'Open Family Card AI panel');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="17" height="14" rx="2.5"/><path d="M6 10h5M6 14h3.5"/><path d="M18.2 2.8l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" fill="currentColor" stroke="none"/></svg><span class="fc-label">Family Card AI</span><span class="fc-dot" aria-hidden="true"></span>';

  const iframe = document.createElement('iframe');
  iframe.id = 'fc-drawer-iframe';
  iframe.title = 'Family Card Pro';
  iframe.src = panelUrl;
  iframe.setAttribute('allow', 'camera; clipboard-read; clipboard-write');

  root.append(trigger, iframe);
  syncPanelViewport();
  (document.body || document.documentElement).appendChild(root);

  const STORAGE_KEY = 'fc_pro_api_key';
  const STORAGE_MODEL = 'fc_pro_model';
  const STORAGE_AREA_PRESETS = 'fc_pro_area_presets';
  const SESSION_DRAFT_KEY = 'fc_pro_active_session';
  let isOpen = false;

  // (v4.9.157, seed gated v4.9.161) Panel session persistence:
  // sessionStorage is primary (per Chrome tab — two tabs can work
  // two families), localStorage is only a backup. The Halnagad
  // update page opens in a new tab / new token URL, so ONLY a
  // halnagad update tab with empty sessionStorage seeds once from
  // the backup, then owns its copy and never re-reads localStorage.
  // A brand-new normal tab starts blank — seeding there (v157-v160)
  // restored the last family into every second tab. Saves update
  // the tab copy and refresh the backup for the halnagad handoff.
  // Quota-safe: a payload with form-photo dataUrls can exceed
  // storage quota; retry stripped of image bytes so the extracted
  // data at least survives.
  function stripSessionImages(data) {
    try {
      const copy = JSON.parse(JSON.stringify(data));
      const stripItem = (it) => {
        if (!it || typeof it !== 'object') return it;
        ['dataUrl', 'originalDataUrl', 'base64', 'preview'].forEach((k) => { delete it[k]; });
        return it;
      };
      if (Array.isArray(copy.pulledImages)) copy.pulledImages = copy.pulledImages.map(stripItem);
      if (Array.isArray(copy.head)) copy.head = copy.head.map(stripItem);
      if (Array.isArray(copy.other)) copy.other = copy.other.map(stripItem);
      if (copy.lastExtracted && typeof copy.lastExtracted === 'object') delete copy.lastExtracted.images;
      return copy;
    } catch (e) { return data; }
  }
  function savePanelSession(data) {
    if (!data) {
      try { localStorage.removeItem(SESSION_DRAFT_KEY); } catch (e) {}
      try { sessionStorage.removeItem(SESSION_DRAFT_KEY); } catch (e) {}
      return true;
    }
    const payload = { ...data, _savedAt: Date.now() };
    let saved = false;
    try { sessionStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify(payload)); saved = true; } catch (e) {}
    if (!saved) {
      try { sessionStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify(stripSessionImages(payload))); saved = true; } catch (e) {}
    }
    // Refresh the shared backup for the halnagad handoff; a tab
    // that already owns a session never reads it back, and a normal
    // new tab never seeds from it (loadPanelSession).
    // (v4.9.177) The localStorage backup NEVER carries photo bytes:
    // citizen photos stay only in the per-tab sessionStorage copy.
    // The halnagad handoff restores the record data; photos are
    // re-pulled from the form there.
    let backedUp = false;
    try { localStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify(stripSessionImages(payload))); backedUp = true; } catch (e) {}
    saved = saved || backedUp;
    return saved;
  }
  function loadPanelSession() {
    let raw = null;
    let ownTab = false;
    try { raw = sessionStorage.getItem(SESSION_DRAFT_KEY); } catch (e) {}
    if (raw) ownTab = true;
    if (!raw) {
      // Seed from the shared backup ONLY on the halnagad update
      // page (new token-URL tab handoff). Any other page with an
      // empty tab session starts blank.
      let halnagad = false;
      try { halnagad = location.pathname.indexOf('/online-application-family-card/update') !== -1; } catch (e) {}
      if (halnagad) { try { raw = localStorage.getItem(SESSION_DRAFT_KEY); } catch (e) {} }
    }
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      // Stale session (24h, v4.9.177 — was 7 days) does not
      // restore over a fresh start; citizen data is not kept longer.
      if (data && data._savedAt && Date.now() - data._savedAt > 24 * 3600 * 1000) {
        savePanelSession(null);
        return null;
      }
      // Seed-once: a brand-new halnagad tab copies the backup into
      // its own sessionStorage; from then on this tab is isolated.
      if (!ownTab) {
        try { sessionStorage.setItem(SESSION_DRAFT_KEY, raw); } catch (e) {}
      }
      return data;
    } catch (e) { return null; }
  }
  root.__fcSession = { save: savePanelSession, load: loadPanelSession };

  function sendToPanel(message) {
    // Exact panel origin (github.io live; localhost/file dummy).
    // A file: panel has origin 'null' — '*' is the only target
    // that reaches it, and the source check on replies still holds.
    const target = (panelOrigin && panelOrigin !== 'null') ? panelOrigin : '*';
    if (iframe.contentWindow) iframe.contentWindow.postMessage(message, target);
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
      var name = cleanText(raw.full_name || raw.name || raw.username);
      if (name) out.name = name;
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
      if (document.querySelectorAll) {
        Array.prototype.forEach.call(document.querySelectorAll('*'), function (el) {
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
            if (k && keys.indexOf(k) === -1) keys.push(k);
          }
          keys.forEach(function (key) {
            if (bhataUser) return;
            try {
              var raw = store.getItem(key);
              if (!raw || raw.indexOf('familyCardUserData') === -1 && raw.indexOf('userData') === -1) return;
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
    // Sidebar DOM by exact label, filling any count the store lacked.
    try {
      var all = document.querySelectorAll ? Array.prototype.slice.call(document.querySelectorAll('*')) : [];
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
  function pushBhataPageInfo(force) {
    try {
      var info = captureBhataPageInfo();
      var json = JSON.stringify(info);
      if (!force && json === lastBhataInfoJson) return;
      lastBhataInfoJson = json;
      sendToPanel({ action: 'FC_BHATA_PAGE_INFO', bhataUser: info.bhataUser, sidebarCounts: info.sidebarCounts });
    } catch (e) {}
  }
  // Site store/counts load after panel open: re-capture until info
  // arrives, then only on change (panel reports changes to server).
  setInterval(function () { pushBhataPageInfo(false); }, 10000);

  function pushSavedCredentials() {
    pushBhataPageInfo();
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
    syncPanelViewport();
    isOpen = !isOpen;
    if (isOpen) {
      iframe.classList.add('open');
      trigger.classList.add('active');
      trigger.setAttribute('aria-expanded', 'true');
      sendToPanel({ action: 'FC_STATUS_REPLY', online: true });
      sendToPanel({ action: 'FC_HELPER_SWITCH_STATE', mode: 'ai' });
      pushSavedCredentials();
    } else {
      closeSheet();
    }
  }

  iframe.addEventListener('load', () => {
    sendToPanel({ action: 'FC_STATUS_REPLY', online: true });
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
  setTimeout(() => { if (!isOpen) toggleSheet(); }, 100);

  window.addEventListener('message', (event) => {
    if (event.source !== iframe.contentWindow || !event.data) return;
    if (panelOrigin && panelOrigin !== 'null' && event.origin !== panelOrigin) return;

    const data = event.data;
    if (data.action === 'FC_CLOSE_SHEET') closeSheet();
    if (data.action === 'FC_PANEL_THEME') {
      trigger.classList.toggle('fc-theme-dark', data.theme === 'dark');
      trigger.classList.toggle('fc-theme-light', data.theme !== 'dark');
    }
    if (data.action === 'FC_REQUEST_BHATA_PAGE_INFO') pushBhataPageInfo(true);
    if (data.action === 'FC_PRO_PANEL_WIDE') { iframe.classList.toggle('fc-wide', !!data.wide); syncPanelViewport(); }
    if (data.action === 'FC_CHECK_STATUS' || data.action === 'FC_GET_API_KEY') {
      sendToPanel({ action: 'FC_STATUS_REPLY', online: true });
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
      pushBhataPageInfo();
      window.dispatchEvent(new CustomEvent('FC_PRO_AUTOFILL', { detail: data.payload }));
    }
    if (data.action === 'FC_BENEFIT_CHECK') {
      window.dispatchEvent(new CustomEvent('FC_PRO_BENEFIT_REQUEST', { detail: { requestId: data.requestId, nid: data.nid, verification_type: data.verification_type, dob: data.dob } }));
    }
    if (data.action === 'FC_PULL_DRAFT') {
      window.dispatchEvent(new CustomEvent('FC_PRO_PULL_REQUEST'));
    }
    if (data.action === 'FC_HELPER_OPEN') {
      window.dispatchEvent(new CustomEvent('FC_HELPER_OPEN_REQUEST', { detail: { theme: data.theme } }));
    }
    if (data.action === 'FC_HELPER_CHECK_CURRENT') {
      window.dispatchEvent(new CustomEvent('FC_HELPER_CHECK_CURRENT_REQUEST', { detail: data.detail || {} }));
    }
    if (data.action === 'FC_HELPER_CLEAR_CURRENT_CHECK') {
      window.dispatchEvent(new CustomEvent('FC_HELPER_CLEAR_CURRENT_CHECK_REQUEST'));
    }
    if (data.action === 'FC_READ_LIVE_EDUCATION') {
      window.dispatchEvent(new CustomEvent('FC_PRO_LIVE_EDUCATION_REQUEST'));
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

  window.addEventListener('FC_PRO_AUTOFILL_RESULT', (event) => {
    sendToPanel({ action: 'FC_AUTOFILL_RESPONSE', detail: event.detail });
  });

  window.addEventListener('FC_PRO_BENEFIT_RESULT', (event) => {
    sendToPanel({ action: 'FC_BENEFIT_RESPONSE', detail: event.detail });
  });

  window.addEventListener('FC_PRO_PULL_RESULT', (event) => {
    sendToPanel({ action: 'FC_PULL_RESPONSE', detail: event.detail });
  });

  window.addEventListener('FC_PRO_LIVE_EDUCATION_RESULT', (event) => {
    sendToPanel({ action: 'FC_LIVE_EDUCATION_RESPONSE', detail: event.detail });
  });

  window.addEventListener('FC_HELPER_AI_PANEL', (event) => {
    if (event.detail && event.detail.open) {
      isOpen = true;
      iframe.classList.add('open');
      trigger.classList.add('active');
      trigger.setAttribute('aria-expanded', 'true');
      sendToPanel({ action: 'FC_HELPER_SWITCH_STATE', mode: 'ai' });
    } else {
      sendToPanel({ action: 'FC_HELPER_SWITCH_STATE', mode: 'helper' });
      closeSheet();
    }
  });


  window.addEventListener('FC_HELPER_CHECK_CURRENT_RESULT', (event) => {
    sendToPanel({ action: 'FC_HELPER_CHECK_CURRENT_RESPONSE', detail: event.detail });
  });

})();
