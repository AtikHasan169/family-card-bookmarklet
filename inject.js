/* Family Card Pro — Vue + Vuetify Form Injector (inject.js) */
(function () {
  'use strict';

  // (v123) In-place replacement: a rerun bookmarklet loads a
  // fresh injector bound to a unique protocol namespace instead
  // of demanding a page reload (bfcache/SPA restores resurrect
  // the old closure). A v123+ predecessor is destroyed first
  // (listeners/watchers/observers); a legacy predecessor (<=v122,
  // anonymous listeners, no registry) is isolated by protocol —
  // it never hears the new event names. Direct loads (dummy/
  // tests) keep the legacy FC_PRO namespace.
  try {
    const prevInjector = window.__FC_INJECTOR_STATE__;
    if (prevInjector && typeof prevInjector.destroy === 'function') {
      try { prevInjector.destroy(); } catch (_) {}
    }
  } catch (_) {}
  window.__FC_INJECTOR_LOADED__ = true;
  const FC_PROTOCOL = /^[A-Za-z0-9_]+$/.test(String(window.__FC_INJECTOR_PROTOCOL__ || ''))
    ? String(window.__FC_INJECTOR_PROTOCOL__) : 'FC_PRO';
  const fcEvent = (name) => FC_PROTOCOL + '_' + name;
  const fcInjectorListeners = [];
  function fcOnWindow(type, fn, options) {
    fcInjectorListeners.push([type, fn, options]);
    window.addEventListener(type, fn, options);
  }
  let fcInjectorDestroyed = false;
  function fcInjectorAlive() { return !fcInjectorDestroyed; }

  // Version shown in the sidepanel so the user can tell whether the
  // newly uploaded inject.js actually loaded. Bump on every release.
  // v50 was built (address cascade by name) and set aside by the user
  // without ever deploying — the next live version is v51.
  // v70: v68/v69 draft-bound watchers removed at user's word —
  // watchers re-apply exactly as v67, no draft/person/token check.
  // v71: rooms Q500 is a scalar (data.no_of_room / vm.no_of_room),
  // not an applicationPmt entry — panel pick writes the scalar;
  // member doc type (BRN) wins over the empty-row NID default.
  // v77: Household Size scalar (vm.house_size halnagad / data.house_size
  // main) + PMT Q1 always follow the real member-row count; 0/blank/
  // stale never wins. Head mobile checked against member NIDs is panel.
  // v82: bank branch stays selected. v81: profession income.
  // v78: photo one-click — background watcher re-uploads if a late
  // draft load reverts the photo after the 1.5s recheck, concurrent
  // main/watcher uploads cannot race, halnagad old-preview return over
  // a replace capture re-applies, late-mounted media VM is re-scanned.
  // v87: exact names — payload name cleaning never collapses or
  // removes internal name spaces ("MD.APTAB" stays as printed).
  // v97: one singleton photo watcher (per slot/record), identical
  // queued photo runs coalesce, landed identical photos are not
  // re-uploaded, non-data photo-byte fetches time out/abort; Q22
  // agriculture 402, no-labour default 404, labour-like ambiguous
  // professions preserve hand/pulled or stay blank for manual pick.
  // v98: freeze loop-breakers — halnagad photo re-apply attempt
  // budget/backoff, capped member-row creation, upload timeout,
  // reduced watcher DOM scans.
  // v99: watcher backoff for any uncleared re-apply signal.
  // v100: halnagad automatic Next clicking removed entirely;
  // Auto-Fill leaves tab movement to the user.
  // v104: bounded toast queue, no per-save budget reset,
  // photo-restore stopped reason surfaced to the panel.
  // v105: settle-based watcher pause (saving false + frames +
  // mutation quiet, then immediate wake), complete eligibility
  // PMT/program signal coverage, one-time photo upload registry
  // adopting the website HTTPS preview instead of re-uploading.
  // v101: safer watchers — cached VM owners + cheap model ticks,
  // per-signal attempt budgets with sustained-clear reset,
  // cross-watcher heavy-work mutex/yields, emit-skip when a
  // select/radio already shows the wanted value, and halnagad
  // needs/apply alignment (account/MFS/bank written empty-only;
  // unfixable signals dropped). Watchers are kept, not removed.
  // v110: based on v106/v4.9.228 (v107-v109 not carried). Normal-form
  // branch/dynamic/option/photo watchers restored to v96/v4.9.217
  // aggressive recovery; halnagad keeps the safer v101-v106 watcher.
  // v111: panel income re-derivation fix (stale guess recognition);
  // injector behaviour unchanged from v110.
  // v112: applicant placeholder over a stale stored path / draft-
  // missing flag no longer skips one-click upload or watcher heal.
  // v113: halnagad auto card is a single slot merged with proven
  // hand/pulled panel cards only (unknown/stale panel extras and a
  // hand-deselected auto card never resurrect); a panel-owned empty
  // card list clears stale row cards.
  // v115: benefit-card invariant in every branch (halnagad,
  // non-halnagad, member_options): one auto card + strong-proof
  // (hand-v239/pulled-v239) cards only, exact-set row correction
  // including empty, dump never seeds benefit/panel-owned fields.
  // v116: photo media-VM discrimination (draft vs online token/
  // draft_id, stored-path precedence, draft-missing exact, landing
  // verification) + programme-only SSNP 162 absolute exact-set.
  // v117: NO background watcher in the normal form (branch/dynamic/
  // option/photo all removed); one-click Auto-Fill completes within
  // the click + photo recheck. Halnagad watcher remains, blank-only:
  // a non-blank manual website edit stands until explicit Auto-Fill.
  // v118: one-click completion inside the click (still NO normal
  // watcher): programme tab snake+camel arrays filled/verified with
  // definition-free fallback ids + entry creation (v108 fix restored
  // after the v110 base dropped it), bounded in-click retry loop
  // until programme/PMT/options verify; photo upload retries failed
  // slots in-click with fresh VM/token/draft-id rescan + landing
  // poll, both-marker media VM no longer misread as draft.
  // v123: in-place injector replacement (protocol isolation +
  // destroy registry); no page reload after an update.
  // v122: fix row-is-not-defined in benefitDiffers DSS-details check (r, not row).
  // v121: user asked to keep watchers for photo, bank and Programme
  // info in the normal form. Bounded scoped watchers ONLY those
  // three (photo guard re-armed with saving/heavy gates; one
  // bank+programme model watcher, 1s cheap ticks, 10min expiry,
  // per-signal budgets/backoff, heavy mutex). Blank/reverted photo,
  // blank/stale branch and blank/shifted Programme heal; manual
  // non-blank different values stand. No other normal watcher
  // (no PMT/option/member/cash/consent background sync).
  // v144: normal photo ONE network upload: no pre-upload File
  // assignment to form/data/mediaUploadState (v251 set data+state
  // only; v138+ also form[field]=File, which the website change/
  // ensure paths can pick up as a first upload, then the explicit
  // uploadMediaField(field,file) uploaded again: first label
  // (0 B), then image.jpg). Explicit call only, plus an
  // uploadMediaField gate joining any website-initiated call for
  // the same slot and returning the landed result afterwards.
  // Label name+size patched at first landing (immediate +
  // rerender reapply), size metadata never downgraded to name-only.
  // v143: normal photo exactly-once (v251 single-owner claim/
  // coalesce principle inside partial flow): identity+slot+hash
  // ledger across continuation/pending/watcher/recheck/Next/
  // second Auto-Fill; landed slots repair/relabel, never
  // re-upload; form/data/state File cleared after landing so
  // website ensureMediaUploadsBeforeNext cannot upload twice;
  // existing 0 B slots relabel from panel bytes/HEAD/name-only.
  // v142: uploaded-photo label shows actual normalized file
  // name+size (not 0 B) while data[field] stays the stored path;
  // label metadata persists and the photo watcher reapplies it
  // after reload/remount. No File left in data[field].
  // v141: fixing v264 (NOT v251 flow): normal partial
  // Verification only pre-Verify kept; photo bytes manual
  // dataURL decode (no fetch(data:)), panel blob conversion,
  // gateway/relative resolve, stripped detection, pre-Verify
  // photos pending only/no failed/no consent, one pending
  // consent message, pending retry after Verify continuation.
  // v139: normal photo JS-audit corrections — explicit
  // uploadMediaField(field,file), Family Card classification,
  // any successful draft path lands, JPEG<=200KB, route draft
  // confirm, continuation readiness/retry, queue requeue.
  // v138: saving-only settle grace generalized to every
  // halnagad destination tab (bank screenshot: branch filled,
  // busy:saving, identity/keys/signature ok, yet hung because
  // v137 grace was family_card_info-only). Tab-specific
  // hydration proof + stable core/identity/keys, only
  // saving/isSaving busy; proof-absent long-stable fallback
  // fills current tab only. Image/address stricter proof;
  // location/photo-processing flags never bypassed.
  // v137: family_card_info reload settle — cached VM/300ms poll,
  // diagnostic busy/identity/keys/signature status, conditional
  // tab changes, bounded signature churn, saving-only grace only
  // where tab-specific safe; persistent identity+draft/token
  // resume + server draftTabs/hydrated completed-tab derivation.
  // v136: tab-scoped halnagad inner fill — image tab stages
  // identity+photos only (no member/PMT/Programme/bank-branch/
  // address passes first), empty images stop immediately, photo
  // staging phases + Stop/hard cap, bounded photo byte/decode/
  // canvas/FileReader operations, photo-queue watchdog/priority/
  // stale-owner abandonment, and raced bank-branch website loads.
  // v135: halnagad save/settle race — never bare-await website
  // goNextTab/saveCurrentTab (postTabSave can advance, then
  // load()/show + address cascades hang forever, making settle
  // and Stop unreachable). Poll tab/identity/busy flags instead.
  // v134: teacher profession aliases (MPO/Government/Private
  // Non-MPO) — valid site ids, equal head/member income, gov flag.
  // v133: audit blockers — sequential resume/Stop/settle/validate,
  // route-fill abort, ACK nonce/claim, fingerprint photos, token
  // expiry, watcher/photo identity, address both-fill/tick heal.
  // Halnagad consent is manual only: never auto-tick/untick/evaluate.
  // Normal consent remains, incl. pending-photo boolean blocking.
  // v132: route/form-kind watcher gate — normal-form watchers,
  // pending photos and consent context self-disarm on SPA
  // navigation to halnagad; halnagad watcher arms only after an
  // explicit halnagad Auto-Fill/sequence (or manual halnagad save
  // adopting a handed record). DSS details: pass-through only.
  // v130: version-skew deadlock fix — report the loader's
  // expected version to a cached older bookmarklet/panel (exact-
  // equality gates there blocked a newer injector forever);
  // actualVersion carries the real version for new loaders.
  // v129: checker-off halnagad auto-Yes — live dialog itself
  // (server can_offer_migrate + programme/source + identity)
  // arms Yes once when no panel verdict; stale none/
  // unverifiable overridden with announcement; ID mismatch blocks.
  // v128: halnagad popup Yes auto-click (guarded, once) +
  // sequential halnagad tab machine fill->Next/save->wait
  // save+show->verify->next; consent manual only on halnagad;
  // never auto-submit. Normal form unchanged otherwise.
  // v125: benefit status differentiation — only Active beneficiary
  // counts; Inactive/Waiting/Deleted/application clear auto SSNP/DSS.
  // v124: halnagad watcher actually heals live — arm data handed
  // over across injector replacement/rerun, stale cached VM
  // rescan, fresh budget per Auto-Fill, saving-gate cap, broader
  // halnagad detection/signals, 30-minute watcher window.
  const FC_INJECT_ACTUAL_VERSION = 'v146';
  // (v130) Transition shim: this file is always fetched fresh
  // (cache-busted), while bookmarklet.js/sidepanel.js can be a
  // cached older pair whose exact-equality gate expects its own
  // injector version (panel 4.9.N expects v(N-125) in this era).
  // Reporting v131 to that pair deadlocked it ("Injector (v130)
  // is updating" forever, re-tap included). So when the loader
  // script URL carries an older panel ?v=, report that loader's
  // expected version; the real version rides in actualVersion,
  // which new bookmarklet/panel gates prefer. No ?v= (dummy/
  // direct/test loads) reports the actual version.
  const FC_INJECT_VERSION = (() => {
    try {
      const src = (typeof document !== 'undefined' && document.currentScript
        && document.currentScript.src) || '';
      const m = /[?&]v=4\.9\.(\d+)/.exec(src);
      if (m) {
        const panelN = Number(m[1]);
        const expected = panelN - 125;
        if (panelN >= 240 && panelN < 269 && expected >= 115 && expected < 144) {
          return 'v' + expected;
        }
      }
    } catch (_) {}
    return FC_INJECT_ACTUAL_VERSION;
  })();
  window.FC_INJECT_VERSION = FC_INJECT_VERSION;
  window.__FC_INJECT_ACTUAL_VERSION__ = FC_INJECT_ACTUAL_VERSION;

  // (v136) Bounded promise race with Stop polling. A website or
  // browser promise that never settles must not make Stop, a tab
  // sequence, or the photo queue unreachable. Test seams can only
  // lower a cap (window.__FC_*_TIMEOUT_MS__), never raise it.
  function fcTimeoutMs(windowKey, defaultMs, minMs) {
    try {
      const v = Number(window[windowKey]);
      if (Number.isFinite(v) && v >= (minMs || 100) && v < defaultMs) return v;
    } catch (_) {}
    return defaultMs;
  }
  function fcBoundedPromise(factory, timeoutMs, label, opts) {
    const o = opts || {};
    const ms = Math.max(1, Number(timeoutMs) || 0);
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timer = null, poll = null, done = false;
    const cleanup = () => {
      if (timer) clearTimeout(timer);
      if (poll) clearInterval(poll);
      timer = null; poll = null;
    };
    return new Promise((resolve, reject) => {
      const finish = (fn, value) => {
        if (done) return;
        done = true; cleanup(); fn(value);
      };
      let result;
      try {
        result = typeof factory === 'function'
          ? factory(controller ? controller.signal : undefined) : factory;
      } catch (e) { finish(reject, e); return; }
      Promise.resolve(result).then(
        (v) => finish(resolve, v),
        (e) => finish(reject, e));
      if (ms > 0) {
        timer = setTimeout(() => {
          try { if (controller) controller.abort(); } catch (_) {}
          const e = new Error((label || 'Operation') + ' timed out after '
            + Math.round(ms / 100) / 10 + 's');
          e.code = 'FC_BOUNDED_TIMEOUT'; e.timedOut = true;
          finish(reject, e);
        }, ms);
        try { if (timer && typeof timer.unref === 'function') timer.unref(); } catch (_) {}
      }
      if (typeof o.stopCheck === 'function') {
        const checkStop = () => {
          let stopped = false;
          try { stopped = !!o.stopCheck(); } catch (_) {}
          if (!stopped) return;
          try { if (controller) controller.abort(); } catch (_) {}
          const e = new Error((label || 'Operation') + ' stopped by user');
          e.code = 'FC_STOPPED'; e.stopped = true;
          finish(reject, e);
        };
        poll = setInterval(checkStop, 50);
        try { if (poll && typeof poll.unref === 'function') poll.unref(); } catch (_) {}
        checkStop();
      }
    });
  }
  function fcSeqStopped(seqOpts) {
    try {
      return !!(seqOpts && ((seqOpts.stopToken && seqOpts.stopToken.stopped)
        || (typeof seqOpts.stopCheck === 'function' && seqOpts.stopCheck())));
    } catch (_) { return false; }
  }

  // --- Profession income table (v52) ---
  // Typical annual income (Tk) guessed from a member's livelihood
  // (type-44 ids). User-confirmed 2026-11-22, re-checked against
  // real wages the same day (BBS ag wage ~620/day, garment minimum
  // 12,500/month, BILS domestic ~5,300/month, rural pedal rickshaw
  // net ~300–500/day): Private Job 96000 -> 120000, Garment 120000
  // -> 150000, Domestic 48000 -> 60000, Rickshaw/Van 96000 -> 72000
  // (not every day); Govt Job stays 180000 at the user's call. A
  // real income always wins over this guess; the head and students
  // get 0. Income is never summed or scored — this only fills the
  // required box so the form submits. The panel carries the same
  // table; keep the two in step (tests/profession_income_test.js
  // checks they match).
  // (v52) A guess is no longer one fixed number: each table value
  // is the middle of a +/-7% range (INCOME_RANGE_PCT), rolled once
  // when the income is first guessed and then kept — so families stop
  // looking identical, but the same family always shows the same
  // number. 0-value professions stay exactly 0.
  // (v58) Roll step is 5000 now (was 1000), so guesses read 55000/60000/65000.
  const INCOME_RANGE_PCT = 0.07;
  const INCOME_ROLL_STEP = 5000;

  // Teacher profession aliases (v134): panel-only choices; website
  // receives only mapped valid ids. Income midpoints equal head/member.
  const PROFESSION_ALIASES = {
    mpo_teacher: { value: 'mpo_teacher', label: 'এমপিওভুক্ত শিক্ষক / MPO Teacher', memberProfessionId: 212, headProfessionId: 107, govJobHolder: 0, income: 260000 },
    government_teacher: { value: 'government_teacher', label: 'সরকারি শিক্ষক / Government Teacher', memberProfessionId: 213, headProfessionId: 107, govJobHolder: 1, income: 320000 },
    private_non_mpo_teacher: { value: 'private_non_mpo_teacher', label: 'বেসরকারি (নন-এমপিও) শিক্ষক / Private (Non-MPO) Teacher', memberProfessionId: 212, headProfessionId: 107, govJobHolder: 0, income: 180000 }
  };
  function normalizeProfessionAlias(value) {
    const raw = value && typeof value === 'object' ? (value.value ?? value.id ?? value.label ?? value.name ?? '') : value;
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
  function incomeRollStepFor(mid) {
    // Country midpoints >=360000 use bigger step; Government
    // Teacher 320000 keeps approved nearest-5000 roll.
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
  function rollIncome(mid) {
    const r = incomeRangeFor(mid);
    if (r.low === r.high) return r.low;
    const step = incomeRollStepFor(mid);
    const steps = Math.round((r.high - r.low) / step);
    return r.low + Math.floor(Math.random() * (steps + 1)) * step;
  }
  function incomeGuessForProfession(professionId) {
    return rollIncome(incomeForProfession(professionId));
  }
  function isGuessedIncome(value, mid) {
    const r = incomeRangeFor(mid);
    if (!(Number(value) >= r.low && Number(value) <= r.high)) return false;
    // Country guess values land on the tiered step (v4.9.173) — a
    // hand income inside the range but off-step is not a guess.
    if (Number(mid) >= 340000) return Number(value) % incomeRollStepFor(mid) === 0;
    return true;
  }
  // Head profession income (type-34 ids, v52): the head card never
  // had an income row, so the head always got 0 on Auto-Fill.
  // User-confirmed 2026-11-22, lowered from the member values:
  // Farmer 36000, Business 60000, Service 72000, Day Laborer 48000,
  // Laborer 48000; Housewife/Student/Unemployed/Others 0. Same
  // +/-7% roll as members; the head uses her profession table
  // directly, with no student-age override (Student is 0 here).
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
  // The income guess for an earning adult member: the profession
  // table when the panel resolved a livelihood, else the old rule
  // (Husband 60000, everyone else 0) — both rolled since v52. A
  // known profession whose table value is 0 (Unemployed, Homemaker,
  // Others) stays 0 — only "no profession on file" falls back to
  // the husband default.
  // প্রবাসী country income (v86, panel v4.9.173): a member abroad
  // earns by country (panel-only abroad_country, default Other) —
  // Others 226 table 0 must never force a প্রবাসী income to 0. The
  // panel normally sends the rolled country income; this is the
  // fallback for a payload carrying 0/blank.
  function abroadCountryIncomeMid(member) {
    const ABROAD_COUNTRY_INCOME = {
      saudi: 420000, uae: 420000, qatar: 360000, kuwait: 480000,
      oman: 360000, malaysia: 480000, singapore: 600000,
      south_korea: 2160000, japan: 1800000, italy_europe: 1440000,
      china: 600000, other: 360000
    };
    if (!member || Number(member.is_abroad) !== 1) return 0;
    let ageYears = member.age;
    if (ageYears === null || ageYears === undefined) {
      const y = String(member.dob || '').match(/(\d{4})/);
      ageYears = y ? new Date().getFullYear() - Number(y[1]) : null;
    }
    if (ageYears !== null && ageYears !== undefined && ageYears < 18) return 0;
    const mid = ABROAD_COUNTRY_INCOME[member.abroad_country];
    return mid === undefined ? ABROAD_COUNTRY_INCOME.other : mid;
  }
  function incomeGuessForMember(member, relName) {
    const countryMid = abroadCountryIncomeMid(member);
    if (countryMid) return rollIncome(countryMid);
    const aliasMid = professionAliasIncomeMid(member);
    if (aliasMid) return rollIncome(aliasMid);
    const raw = member && member.livelihood_profession_id;
    const profId = (raw !== undefined && raw !== null && String(raw).trim() !== '') ? Number(raw) : undefined;
    if (profId !== undefined) return incomeGuessForProfession(profId);
    return relName === 'Husband' ? rollIncome(60000) : 0;
  }
  // --- end profession income table ---

  // Lookup ids below are the REAL ids from the site's own API
  // (GET getApplicationPageData, captured 2026-11-12) and confirmed by a
  // saved draft. Relations = lookup type 41, genders = type 2,
  // religions = type 9. Do NOT renumber these from guesses: the old
  // 1/2/3 gender ids and 1..5 religion ids were wrong (the site stores
  // 23/24/95 and 96..100), and several relation ids (Brother, Sister,
  // in-laws, Head/Self) pointed at other lookup types entirely.
  const RELATION_ID_MAP = {
    'Father': 157, 'Mother': 158, 'Husband': 159, 'Son': 160, 'Daughter': 161,
    'Grandfather': 173, 'Grandmother': 174, 'Brother': 175, 'Sister': 176,
    'Father-in-law': 177, 'Mother-in-law': 178, 'Brother-in-law': 179, 'Sister-in-law': 180,
    'Son-in-law': 187, 'Daughter-in-law': 182, 'Grandson': 183, 'Granddaughter': 184,
    'Head/Self': 260, 'Wife': 186, 'Other Relative': 263,
    'Paid Domestic Worker': 262, 'Non-Relative': 264, 'Brother/Sister-in-law': 265
  };

  const ID_TO_RELATION_MAP = {
    157: 'Father', 158: 'Mother', 159: 'Husband', 160: 'Son', 161: 'Daughter',
    173: 'Grandfather', 174: 'Grandmother', 175: 'Brother', 176: 'Sister',
    177: 'Father-in-law', 178: 'Mother-in-law', 179: 'Brother-in-law', 180: 'Sister-in-law',
    187: 'Son-in-law', 182: 'Daughter-in-law', 183: 'Grandson', 184: 'Granddaughter',
    260: 'Head/Self', 186: 'Wife', 263: 'Other Relative',
    262: 'Paid Domestic Worker', 264: 'Non-Relative', 265: 'Brother/Sister-in-law'
  };

  // Gender ids are the site's lookup type 2: 23 Male, 24 Female, 95 Transgender.
  const GENDER_MALE = 23, GENDER_FEMALE = 24, GENDER_OTHER = 95;
  const RELATION_GENDER_MAP = {
    'Father': 23, 'Mother': 24, 'Husband': 23, 'Son': 23, 'Daughter': 24,
    'Grandfather': 23, 'Grandmother': 24, 'Brother': 23, 'Sister': 24,
    'Father-in-law': 23, 'Mother-in-law': 24, 'Brother-in-law': 23, 'Sister-in-law': 24,
    'Son-in-law': 23, 'Daughter-in-law': 24, 'Grandson': 23, 'Granddaughter': 24,
    'Head/Self': 24, 'Wife': 24
  };

  // Previous JSON used পুত্রবধূ / Putro Bondhu for the current
  // Daughter-in-law (ছেলের বউ, id 182). Canonicalise that legacy
  // alias before gender/relation writes so old exports stay valid
  // and a stale relationship_id cannot revive the wrong relation.
  const canonicalRelationName = (value) => {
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
    const bnRel = { 'পিতা': 'Father', 'মাতা': 'Mother', 'স্বামী': 'Husband', 'পুত্র': 'Son', 'কন্যা': 'Daughter',
      'দাদা': 'Grandfather', 'দাদী': 'Grandmother', 'ভাই': 'Brother', 'বোন': 'Sister', 'শ্বশুর': 'Father-in-law',
      'শাশুড়ি': 'Mother-in-law', 'শ্বাশুড়ি': 'Mother-in-law', 'দেবর': 'Brother-in-law', 'ননদ': 'Sister-in-law',
      'জামাতা': 'Son-in-law', 'নাতি': 'Grandson', 'নাতনি': 'Granddaughter', 'নাতিন': 'Granddaughter',
      'স্ত্রী': 'Wife', 'অন্যান্য': 'Other Relative', 'অন্যান্য আত্মীয়': 'Other Relative',
      'বেতনভুক্ত গৃহকর্মী': 'Paid Domestic Worker', 'অনাত্মীয়': 'Non-Relative',
      'শ্যালক': 'Brother/Sister-in-law', 'শ্যালিকা': 'Brother/Sister-in-law', 'শ্যালক/শ্যালিকা': 'Brother/Sister-in-law' };
    if (bnRel[raw]) return bnRel[raw];
    for (const name of Object.keys(RELATION_ID_MAP).sort((a, b) => b.length - a.length)) {
      const vKey = name.toLowerCase().replace(/[_-]+/g, ' ');
      if (key === vKey || key.startsWith(vKey + ' ')) return name;
    }
    for (const bn of Object.keys(bnRel).sort((a, b) => b.length - a.length)) if (key.includes(bn)) return bnRel[bn];
    return raw;
  };
  const relationIdForMember = (m) => {
    const relName = canonicalRelationName(m && (m.relation || m.relationship || m.relation_name || m.relation_bn || m.relation_en));
    if (RELATION_ID_MAP[relName]) return RELATION_ID_MAP[relName];
    return Number((m && (m.relationship_id || m.relation_id)) || 0);
  };

  // Previous JSON label-as-value validity (v95): old/short/full
  // option labels Auto-Fill-map to the same ids as numeric exports.
  const LEGACY_OPTION_LABELS = {
    education: [[88,'নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি / Illiterate','নিরক্ষর',"Didn't study","নিরক্ষর / Didn't study"],[188,'প্লে / নার্সারি / কেজি / প্রাক-প্রাথমিক / Pre-Primary','প্রাক-প্রাথমিক'],[189,'১ম শ্রেণির শিক্ষার্থী / Class 1'],[190,'১ম–৪র্থ শ্রেণি পাশ / Class 1-4'],[191,'৫ম/পিইসি/ইবতেদায়ী / Class 5/PSC/Ebtedayi','৫ম'],[192,'৬ষ্ঠ–৭ম / Class 6-7'],[89,'অষ্টম শ্রেণি / জেএসসি / জেডিসি / JSC','অষ্টম'],[193,'৯ম / Class 9'],[90,'এসএসসি / দাখিল / ও-লেভেল / SSC','এসএসসি / SSC'],[91,'এইচএসসি / আলিম / এ-লেভেল / HSC','এইচএসসি / HSC'],[92,'স্নাতক (সম্মান) / Graduate','স্নাতক / Graduate'],[93,'স্নাতকোত্তর / কামিল / Post Graduate','স্নাতকোত্তর / Post Graduate']],
    livelihood: [[210,'কৃষিকাজ (শস্য/মৎস্য/প্রাণি/বন) / Agriculture','কৃষিকাজ'],[211,'ব্যবসা / Business'],[212,'বেসরকারি চাকরি / Private Job'],[213,'সরকারি চাকরি / Govt Job'],[214,'কৃষি/অকৃষি দিনমজুর / Agricultural/Non-Agricultural Day Laborer','দিনমজুর / Day Laborer'],[215,'গার্মেন্টস কর্মী / Garment Worker'],[216,'রিকশা/ভ্যানচালক / Rickshaw/Van Driver'],[217,'পরিবহন শ্রমিক / Transport Worker'],[218,'হোটেল/রেস্টুরেন্ট কর্মী / Hotel/Restaurant Worker'],[219,'গৃহকর্মী / Domestic Worker'],[220,'ছাত্র/ছাত্রী / Student'],[221,'শিক্ষানবিশ / Apprentice'],[222,'বেকার / Unemployed'],[223,'অবসরপ্রাপ্ত/পেনশনভোগী / Retired/Pensioner','অবসরপ্রাপ্ত / Retired'],[224,'বয়স্ক/অক্ষম/অসুস্থ / Elderly/Disabled/Sick'],[225,'গৃহিণী / Homemaker'],[275,'প্রযোজ্য নয়(শিশুদের ক্ষেত্রে) / Not Applicable (child)','প্রযোজ্য নয় / Not Applicable','প্রযোজ্য নয় / Not Applicable'],[226,'অন্যান্য / Others']],
    profession: [[109,'শ্রমজীবী / Laborer'],[181,'গৃহীনি / House Wife','গৃহিণী / Housewife'],[150,'দিনমজুর / Day Laborer'],[151,'কৃষিকাজ / Farmer'],[149,'ব্যবসা / Business'],[107,'চাকুরি / Service'],[106,'শিক্ষার্থী / Student'],[108,'কর্মহীন / Unemployed'],[110,'অন্যান্য / Others']],
    marital: [[101,'বিবাহিত / Married'],[102,'অবিবাহিত / Unmarried'],[103,'বিধবা / Widow'],[104,'স্বামী নিগৃহীতা / Separated'],[244,'তালাকপ্রাপ্ত / Divorced'],[245,'দাম্পত্য বিচ্ছিন্ন / Maritally Separated'],[276,'বিপত্নীক / Widower']],
    cards: [[162,'সমাজসেবা ভাতা কার্ড  (বয়স্ক, বিধবা, প্রতিবন্ধী, গর্ভবতী, ইত্যাদি যে কোন প্রকার) / Social Welfare Allowance Card','Social Welfare Allowance (সমাজকল্যাণ ভাতা)'],[163,'ভিজিএফ/ভিজিডি / VGF / VGD'],[164,'রেশন কার্ড (যে কোন প্রকার) / Ration Card'],[165,'সার প্রদান কার্ড / Fertilizer Card'],[166,'টিসিবি কার্ড / TCB Card'],[167,'মুক্তিযোদ্ধা কার্ড (ভাতা) / Muktijoddha Card'],[168,'উপবৃত্তি কার্ড (শিক্ষা) / Scholarship Card'],[169,'প্রবাসী কল্যান কার্ড / Migrant Workers Welfare Card'],[170,'পেনশন কার্ড / Pension Card'],[171,'কৃষি কার্ড / Agriculture Card'],[172,'মৎস্যজীবী কার্ড / Fishermen Card']],
    mfs: [[679,'বিকাশ (Bkash)'],[680,'নগদ (Nagad)'],[681,'রকেট (Rocket)'],[682,'উপায় (Upay)','উপায় (Upay)'],[683,'এমক্যাশ (MCash)'],[684,'কোন হিসাব খোলা নাই (No Account)','কোনো হিসাব নেই (No Account)']],
    health: [[203,'কর্মক্ষম (Able-bodied)'],[204,'সম্পূর্ণ অক্ষম (Completely Disabled)'],[205,'আংশিক কর্মক্ষম (Partially Able-bodied)'],[206,'প্রতিবন্ধী (Person with Disability)']],
    disability: [[247,'শারীরিক প্রতিবন্ধিতা (Physical)'],[248,'দৃষ্টি প্রতিবন্ধিতা (Visual)'],[249,'শ্রবণ প্রতিবন্ধিতা (Hearing)'],[250,'বাক প্রতিবন্ধিতা (Speech)'],[251,'বুদ্ধি প্রতিবন্ধিতা (Intellectual)'],[252,'মানসিক প্রতিবন্ধিতা (Mental)'],[253,'অটিজম (Autism)'],[254,'শ্রবণ-দৃষ্টিপ্রতিবন্ধিতা (Deaf-blind)'],[255,'মস্তিষ্কের ক্ষতিজনিত (Cerebral palsy)'],[256,'বহুমাত্রিক (Multiple)'],[257,'ডাউন সিনড্রোম (Down Syndrome)'],[258,'অন্যান্য (Others)']],
    literacy: [[241,'পড়তে ও লিখতে পারেন (Read & write)','পড়তে ও লিখতে পারে (Read & write)'],[242,'শুধু পড়তে পারেন (Read only)','শুধু পড়তে পারে (Read only)'],[243,'কোনোটিই পারেন না (Cannot read or write)','পড়তে/লিখতে পারে না (Cannot read or write)']],
    cash: [[266,'খাদ্য ও পরিবারের ভরণপোষণ (Food and family subsistence)'],[267,'চিকিৎসা (নিজের বা পরিবারের সদস্যদের) (Medical — self or family)','চিকিৎসা (Medical — self or family)'],[268,'সন্তানের শিক্ষা (Children education)'],[269,'বাসস্থান নির্মান/মেরামত (Housing construction/repair)'],[270,'পোশাক/বস্ত্র/কাপড় ক্রয় (Clothing purchase)'],[271,'আয়বর্ধক কর্মসূচি (ক্ষুদ্র ব্যবসা+ হাঁস-মুরগি/গবাদি পশু পালন + সবজি বাগান + কৃষি উপকরণ ক্রয় ইত্যাদি) (Income generating activities)','আয়বর্ধক কর্মসূচি (Income generating activities)'],[272,'সঞ্চয় (Savings)'],[273,'ঋণ পরিশোধ (Loan repayment)'],[274,'অন্যান্য (উল্লেখ করুন) (Other — please specify)','অন্যান্য (Other — please specify)']]
  };
  const legacyLabelKey = (v) => String(v ?? '').normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
  const legacyOptionId = (value, kind) => {
    if (value === undefined || value === null || String(value).trim() === '') return NaN;
    const raw = value && typeof value === 'object' ? (value.id ?? value.value ?? value.label ?? value.name ?? '') : value;
    if (/^\d+(\.\d+)?$/.test(String(raw).trim())) return Number(raw);
    const key = legacyLabelKey(raw);
    for (const row of (LEGACY_OPTION_LABELS[kind] || [])) {
      for (const label of row.slice(1)) {
        const parts = [label, ...String(label).split('/'),
          ...(String(label).match(/\(([^)]+)\)/g) || []).map((x) => x.slice(1, -1)),
          String(label).replace(/\([^)]*\)/g, '').trim()];
        if (parts.some((part) => legacyLabelKey(part) === key)) return row[0];
      }
    }
    return NaN;
  };
  const canonicalGenderName = (value) => {
    const raw = String(value && typeof value === 'object' ? (value.value || value.label || value.name || '') : (value ?? '')).normalize('NFC').trim();
    const key = raw.toLowerCase();
    if (key === 'female' || key === '2' || key === '24' || raw.includes('মহিলা') || raw.includes('নারী') || key.includes('female')) return 'Female';
    if (key === 'male' || key === '1' || key === '23' || raw.includes('পুরুষ') || key.includes('male')) return 'Male';
    if (key === 'other' || key === '3' || key === '95' || raw.includes('হিজড়া') || key.includes('other') || key.includes('trans')) return 'Other';
    return '';
  };
  const convertLegacyPersonFields = (p) => {
    if (!p || typeof p !== 'object') return;
    const setId = (key, kind, fallbackKind) => {
      if (p[key] === undefined || p[key] === null || String(p[key]).trim() === '') return;
      let id = legacyOptionId(p[key], kind);
      if (Number.isNaN(id) && fallbackKind) id = legacyOptionId(p[key], fallbackKind);
      if (!Number.isNaN(id)) p[key] = id;
    };
    setId('education_status_id', 'education'); setId('education_id', 'education');
    setId('livelihood_profession_id', 'livelihood', 'profession');
    setId('profession', 'profession', 'livelihood'); setId('profession_id', 'profession', 'livelihood');
    setId('marital_status', 'marital'); setId('maritial_status_id', 'marital'); setId('marital_status_id', 'marital');
    setId('mfs_provider_id', 'mfs'); setId('health_condition_id', 'health'); setId('health_status_id', 'health');
    setId('disability_type_id', 'disability'); setId('literacy_id', 'literacy');
    if (Array.isArray(p.facilities_ids)) p.facilities_ids = p.facilities_ids.map((v) => legacyOptionId(v, 'cards')).filter((v) => !Number.isNaN(v));
    const relText = String(p.religion || '');
    if (/ইসলাম|islam|muslim/i.test(relText)) { p.religion = 'Islam'; p.religion_id = 96; }
    else if (/হিন্দু|hindu|সনাতন/i.test(relText)) { p.religion = 'Hinduism'; p.religion_id = 97; }
    else if (/বৌদ্ধ|buddh/i.test(relText)) { p.religion = 'Buddhism'; p.religion_id = 98; }
    else if (/খ্রিস্টান|christ/i.test(relText)) { p.religion = 'Christianity'; p.religion_id = 99; }
    else if (/অন্যান্য|other/i.test(relText)) { p.religion = 'Other'; p.religion_id = 100; }
  };

  // Religion ids are the site's lookup type 9.
  const RELIGION_ID_MAP = { Islam: 96, Hinduism: 97, Buddhism: 98, Christianity: 99, Other: 100 };

  // The sidepanel's area-type numbering is its own convention
  // (1 = পল্লী/ইউনিয়ন, 2 = পৌরসভা, 3 = সিটি কর্পোরেশন) while the site's
  // lookup type 1 is 1 = District Pouroshava, 2 = Upazila, 3 = City Corp.
  const AREA_TYPE_TO_SITE_ID = { 1: 2, 2: 1, 3: 3 };
  const siteLocationTypeId = (areaTypeId) => AREA_TYPE_TO_SITE_ID[Number(areaTypeId)] ?? Number(areaTypeId);

  // Accept legacy 1/2/3 gender and 1..5 religion ids (old drafts / payloads)
  // and normalise them to the real lookup ids.
  function normalizeGenderId(v) {
    const n = Number(v);
    if (n === 1 || n === 23) return GENDER_MALE;
    if (n === 2 || n === 24) return GENDER_FEMALE;
    if (n === 3 || n === 95) return GENDER_OTHER;
    return n || GENDER_MALE;
  }
  function normalizeReligionId(v) {
    const n = Number(v);
    if (n >= 1 && n <= 5) return 95 + n; // 1..5 -> 96..100
    return n || 96;
  }
  const isFemaleGenderId = (gid) => Number(gid) === GENDER_FEMALE || Number(gid) === 2;
  // (v64) Marital widow/widower is gendered in Bangla: female বিধবা
  // (103), male বিপত্নীক (276) — the site EN label says Widower for
  // both, so a wrong-gender id shows the wrong Bangla word / blank.
  function maritalIdForGender(id, genderId) {
    const n = Number(id);
    if (n === 103 && !isFemaleGenderId(genderId)) return 276;
    if (n === 276 && isFemaleGenderId(genderId)) return 103;
    return id;
  }

  const toBnDigits = (str) => String(str ?? '').replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const toEnDigits = (str) => String(str ?? '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
  // Digits-only "name" (v84): halnagad's self_member_source merge can
  // reassert someone's NID digits in father_name_bn on 2nd fill/load,
  // locked. Never a real name: panel real name may replace it even
  // locked, and Pull must not store it as a name.
  function isDigitsOnlyName(v) {
    const t = toEnDigits(String(v ?? '')).trim();
    return t !== '' && /^[+\d][\d\s-]*$/.test(t) && t.replace(/\D/g, '').length >= 4;
  }
  function cleanPulledName(v) { return isDigitsOnlyName(v) ? '' : (v || ''); }

  // The site's name rules (app.js: bangla_character / english): a Bangla
  // name holds only Bangla letters, spaces and . : ( ) - , — no English
  // letters; an English name holds only English letters, dots, spaces,
  // commas, hyphens, parentheses. Strip anything else.
  // Exact names (v87): strip wrong-script characters and trim the
  // ends only — internal spaces are never collapsed or removed
  // ("MD.APTAB" stays as printed); only the gap a removed
  // wrong-script run leaves behind is closed to one space.
  const stripWrongScript = (str, wrongRun) => String(str ?? '')
    .replace(wrongRun, '\u0001')
    .replace(/[ \t]*\u0001[ \t]*/g, (m, offset, whole) =>
      (offset === 0 || offset + m.length === whole.length) ? '' : ' ')
    .trim();
  const stripLatinLetters = (str) => stripWrongScript(str, /[A-Za-z]+/g);
  const stripNonEnglishName = (str) => stripWrongScript(str, /[^a-zA-Z. ,()\-]+/g);

  // v32: normalize script-sensitive fields once, up front, so every
  // downstream use (row matching, refill check, writing) sees the same
  // clean values. The site only accepts English digits in NID/BRN
  // (checkNumber tests the raw value against ^[1-9][0-9]{9}$ /
  // ^(19|20)[0-9]{15}$) and only its allowed characters in names, so a
  // Bangla-digit NID and wrong-script letters in a name are stripped
  // here instead of failing validation on the form. Mutates the
  // handler's copy of the payload only (postMessage structured-clones
  // it, so the panel's record is untouched).
  function normalizePayloadScripts(payload) {
    if (!payload) return payload;
    const cleanPerson = (p) => {
      if (!p) return;
      ['nid', 'nid_or_brn', 'brn_id', 'verification_number'].forEach((k) => {
        if (p[k] !== undefined && p[k] !== null) p[k] = toEnDigits(String(p[k])).replace(/\s+/g, '');
      });
      // 13-digit old NID -> 17 digits with the birth year (v4.9.47):
      // the site only accepts 10 or 17 digits, so a 13-digit NID
      // would fail validation on the form. Without a DOB there is no
      // birth year to prepend, so it stays 13 digits (the panel
      // already warned about it on the card).
      ['nid', 'nid_or_brn', 'brn_id', 'verification_number'].forEach((k) => {
        const v = p[k];
        if (typeof v === 'string' && /^[0-9]{13}$/.test(v)) {
          const parts = parseDobParts(p.dob);
          const y = parts ? Number(parts.yyyy) : NaN;
          if (y >= 1900 && y <= 2099) p[k] = String(y) + v;
        }
      });
      ['name_bn', 'father_name_bn', 'mother_name_bn'].forEach((k) => {
        if (p[k] !== undefined && p[k] !== null) p[k] = isDigitsOnlyName(p[k]) ? '' : stripLatinLetters(p[k]);
      });
      ['name_en', 'father_name_en', 'mother_name_en'].forEach((k) => {
        if (p[k] !== undefined && p[k] !== null) p[k] = stripNonEnglishName(p[k]);
      });
      const canonicalRel = canonicalRelationName(p.relation || p.relationship || p.relation_name || p.relation_bn || p.relation_en);
      if (canonicalRel) p.relation = canonicalRel;
      if (RELATION_ID_MAP[canonicalRel]) { p.relationship_id = RELATION_ID_MAP[canonicalRel]; p.relation_id = RELATION_ID_MAP[canonicalRel]; }
      convertLegacyPersonFields(p);
      const aliasDef = professionAliasDef(p.profession_alias);
      if (aliasDef) {
        p.profession_alias = aliasDef.value;
        p.livelihood_profession_id = aliasDef.memberProfessionId;
        p.is_gov_job_holder = aliasDef.govJobHolder;
        if (canonicalRel === 'Head/Self' || canonicalRel === 'Self') {
          p.profession = aliasDef.headProfessionId;
        } else if (p.profession !== undefined) {
          p.profession = aliasDef.memberProfessionId;
        }
      } else if (p.profession_alias !== undefined) {
        delete p.profession_alias;
      }
      // (v65) Relation gender + adult NA profession fix.
      const gid = resolveGenderId(p);
      p.gender_id = gid;
      p.gender = gid === GENDER_FEMALE ? 'Female' : (gid === GENDER_OTHER ? 'Other' : 'Male');
      const ageYears = calculateAgeYears(p.dob);
      if (ageYears !== null && ageYears >= 6) {
        if (Number(p.livelihood_profession_id) === 275) {
          p.livelihood_profession_id = ageYears <= 24 ? 220 : (gid === GENDER_FEMALE ? 225 : 210);
        }
        if (Number(p.profession) === 275 || Number(p.profession_id) === 275) {
          const livMap = {210:151,211:149,212:107,213:107,214:150,215:109,216:109,217:109,218:109,219:109,220:106,221:109,222:108,223:110,224:110,225:181,226:110};
          const fixedProf = livMap[Number(p.livelihood_profession_id)] || (ageYears <= 24 ? 106 : (gid === GENDER_FEMALE ? 181 : 151));
          if (Number(p.profession) === 275) p.profession = fixedProf;
          if (Number(p.profession_id) === 275) p.profession_id = fixedProf;
        }
      }
      ['marital_status', 'maritial_status_id'].forEach((k) => {
        if (p[k] !== undefined && p[k] !== null && String(p[k]).trim() !== '') {
          const t = String(p[k]).trim();
          if (/^\d+$/.test(t)) p[k] = maritalIdForGender(Number(t), gid);
          else if (/বিধবা|বিপত্নীক|widow/i.test(t)) p[k] = isFemaleGenderId(gid) ? 103 : 276;
        }
      });
    };
    cleanPerson(payload.head);
    (Array.isArray(payload.family_members) ? payload.family_members : []).forEach(cleanPerson);
    if (Array.isArray(payload.cash_usages)) payload.cash_usages.forEach((u) => { if (u && typeof u === 'object') { const id = legacyOptionId(u.lookup_id ?? u.id, 'cash'); if (!Number.isNaN(id)) u.lookup_id = id; } });
    const dumpRows = payload.full_form_dump && payload.full_form_dump.family_members_raw;
    if (Array.isArray(dumpRows)) dumpRows.forEach((row) => {
      if (!row || typeof row !== 'object') return;
      const rel = canonicalRelationName(row.relation || row.relationship || row.relation_name || row.relation_bn || row.relation_en);
      if (rel) row.relation = rel;
      if (RELATION_ID_MAP[rel]) { row.relationship_id = RELATION_ID_MAP[rel]; row.relation_id = RELATION_ID_MAP[rel]; }
      convertLegacyPersonFields(row);
    });
    return payload;
  }

  function resolveGenderId(memberObj) {
    if (!memberObj) return GENDER_MALE;
    // (v65) Relation-implied gender wins over AI/name/explicit gender.
    const canonicalRel = canonicalRelationName(memberObj.relation || memberObj.relationship || memberObj.relation_name || memberObj.relation_bn || memberObj.relation_en);
    const relById = ID_TO_RELATION_MAP[Number(memberObj.relationship_id || memberObj.relation_id)];
    const relName = RELATION_GENDER_MAP[canonicalRel] ? canonicalRel : relById;
    if (relName && RELATION_GENDER_MAP[relName]) return RELATION_GENDER_MAP[relName];
    const explicitGender = canonicalGenderName(memberObj.gender || memberObj.gender_id);
    const explicitRaw = String(memberObj.gender || '').trim();
    if (explicitGender && (explicitGender === 'Other' || /[^\x00-\x7F()]/.test(explicitRaw) || explicitRaw.includes('('))) return explicitGender === 'Female' ? GENDER_FEMALE : (explicitGender === 'Other' ? GENDER_OTHER : GENDER_MALE);
    const combined = `${memberObj.name_en || ''} ${memberObj.name_bn || ''}`;
    if (/\b(?:mst|mosammat|mosa|mosha|begum|khatun|akter|akhter|bibi|parvin|pervin|sultana|rani|bala|devi|kumari)\b|মোছা|মোসা|বেগম|খাতুন|আক্তার|বিবি|পারভীন|সুলতানা|রানী|রাণী|বালা|দেবী|কুমারী/i.test(combined)) {
      return GENDER_FEMALE;
    }
    if (memberObj.gender_id) return normalizeGenderId(memberObj.gender_id);
    if (explicitGender) return explicitGender === 'Female' ? GENDER_FEMALE : (explicitGender === 'Other' ? GENDER_OTHER : GENDER_MALE);
    if (canonicalRel && RELATION_GENDER_MAP[canonicalRel]) {
      return RELATION_GENDER_MAP[canonicalRel];
    }
    return GENDER_MALE;
  }

  function resolveReligionId(memberObj, fallbackReligionId = 96) {
    if (!memberObj) return normalizeReligionId(fallbackReligionId);
    if (memberObj.religion_id) return normalizeReligionId(memberObj.religion_id);
    const r = String(memberObj.religion || '').trim();
    if (RELIGION_ID_MAP[r]) return RELIGION_ID_MAP[r];
    if (/ইসলাম|islam|muslim/i.test(r)) return 96;
    if (/হিন্দু|hindu|সনাতন/i.test(r)) return 97;
    if (/বৌদ্ধ|buddh/i.test(r)) return 98;
    if (/খ্রিস্টান|christ/i.test(r)) return 99;
    return normalizeReligionId(fallbackReligionId);
  }

  function detectFamilyReligionId(payload) {
    const people = [];
    if (payload?.head) people.push(payload.head);
    if (Array.isArray(payload?.family_members)) people.push(...payload.family_members);
    const allText = people.map(p => `${p?.name_bn || ''} ${p?.name_en || ''} ${p?.father_name_bn || ''} ${p?.mother_name_bn || ''}`).join(' ');
    if (/\b(?:chandra|kumar|rani|bala|devi|chakraborty|bhattacharya|chatterjee|mukherjee|banerjee|barman|ghosh|bose)\b|চন্দ্র|কুমার|রানী|রাণী|বালা|দেবী|চক্রবর্তী|ভট্টাচার্য|চ্যাটার্জী|মুখার্জী|ব্যানার্জী|বর্মন|ঘোষ|বসু/i.test(allText)) {
      return 97; // Hinduism
    }
    return 96; // Default Islam
  }

  function sameModelValue(a, b, seen) {
    if (Object.is(a, b)) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const protoA = Object.getPrototypeOf(a), protoB = Object.getPrototypeOf(b);
    const plain = (x) => x === Object.prototype || x === null;
    if (!Array.isArray(a) && (!plain(protoA) || !plain(protoB))) return false;
    seen = seen || new WeakMap();
    if (seen.get(a) === b) return true;
    seen.set(a, b);
    const keysA = Object.keys(a), keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) => Object.prototype.hasOwnProperty.call(b, k)
      && sameModelValue(a[k], b[k], seen));
  }
  function setReactive(vmTarget, targetObj, key, val) {
    if (!targetObj || val === undefined || val === null) return false;
    if (key in targetObj && sameModelValue(targetObj[key], val)) return false;
    if (vmTarget && typeof vmTarget.$set === 'function') {
      try { vmTarget.$set(targetObj, key, val); return true; } catch (_) {}
    }
    targetObj[key] = val;
    return true;
  }

  function getHeadTargetObj(vmHead) {
    if (!vmHead) return null;
    if (vmHead.data && typeof vmHead.data === 'object') return vmHead.data;
    if (vmHead.form && typeof vmHead.form === 'object') return vmHead.form;
    if (vmHead.$data && typeof vmHead.$data === 'object') return vmHead.$data;
    return null;
  }

  // (v97) Coalesced Vue scan: getVueNodes walks every DOM node.
  // Watchers ticking in the same second (branch/dynamic/option/
  // halnagad/photo) each paid that full scan — up to ~5/sec on a
  // slow tablet, saturating the main thread around popup/save/load.
  // Watcher callers pass maxAgeMs and share one scan; main passes
  // pass nothing and always scan fresh (and refresh the cache).
  let vueNodesCache = { at: 0, result: null };
  function getVueNodes(maxAgeMs) {
    if (maxAgeMs > 0 && vueNodesCache.result && Date.now() - vueNodesCache.at <= maxAgeMs) {
      return vueNodesCache.result;
    }
    let vmHead = null;
    let vmMembers = null;
    const allVms = [];

    const appEl = document.getElementById('application') || document.querySelector('.content');
    if (appEl && appEl.__vue__) {
      const rootV = appEl.__vue__;
      if (rootV.data || rootV.form) vmHead = rootV;
      if (Array.isArray(rootV.familyMembers)) vmMembers = rootV;
    }

    document.querySelectorAll('*').forEach(node => {
      if (node.closest('#fc-floating-root')) return;
      const v = node.__vue__;
      if (!v || allVms.includes(v)) return;
      allVms.push(v);

      if (!vmMembers && Array.isArray(v.familyMembers)) {
        vmMembers = v;
      }

      const d = v.data || v.form || v.$data;
      if (d && typeof d === 'object') {
        const hasMainKeys = 'name_bn' in d && ('father_name_bn' in d || 'mother_name_bn' in d || 'house_size' in d || 'location_type' in d);
        const hasVerifyKeys = 'verification_number' in d || 'verification_type' in d || ('nid' in d && ('dob' in d || 'date_of_birth' in d));
        if (hasMainKeys && (!vmHead || !(vmHead.data && 'house_size' in vmHead.data))) {
          vmHead = v;
        } else if (hasVerifyKeys && !vmHead) {
          vmHead = v;
        }
      }
    });

    if (!vmHead && vmMembers) vmHead = vmMembers;
    const result = { vmHead, vmMembers, allVms };
    vueNodesCache = { at: Date.now(), result };
    return result;
  }

  // (v101) Cached VM/model owners for watcher cheap ticks: a 1s
  // watcher must not pay querySelectorAll('*') to re-find the same
  // VMs. The cache is reused while its owners are still connected
  // (a load() rebuild mutates the same VM/models, so cheap model
  // checks still see a wipe); a disconnected owner, or no owner
  // yet (negative-cached 5s), triggers one fresh scan. Heavy
  // watcher attempts refresh owners with getVueNodes() once,
  // under the mutex below and their attempt budget.
  function vueOwnerLive(vm) {
    return !!vm && (!vm.$el || vm.$el.isConnected !== false);
  }
  function getCachedVueNodes() {
    const c = vueNodesCache.result;
    if (c && (vueOwnerLive(c.vmHead) || vueOwnerLive(c.vmMembers))) {
      // (v124) A load()/SPA remount can replace the halnagad
      // component while the root VM stays connected: the cached
      // allVms then holds a disconnected stale VM and watchers
      // healed that dead object forever, never the live form.
      // Any disconnected cached VM, or a cache older than 20s,
      // forces one fresh scan.
      const stale = (c.allVms || []).some((v) => v && v.$el && v.$el.isConnected === false);
      if (!stale && Date.now() - vueNodesCache.at < 20000) return c;
      return getVueNodes();
    }
    if (c && !c.vmHead && !c.vmMembers && Date.now() - vueNodesCache.at < 5000) return c;
    return getVueNodes();
  }
  // (v101) Per-signal attempt budget. The same unchanged signal
  // fingerprint gets a strict attempt cap with doubling backoff,
  // then stable-stops until the signal clears AND stays clear for
  // sustainedClearMs. An immediate clear-then-revert does not
  // reset anything: the revert is counted and backed off first.
  // A genuinely different fingerprint gets its own budget, but a
  // total cap bounds fingerprint churn. Pure/state-only so the
  // synthetic watcher tests can simulate 600s exactly.
  function createSignalBudget(maxAttempts, baseDelayMs, maxDelayMs, sustainedClearMs, totalCap, category) {
    return {
      maxAttempts: maxAttempts || 6,
      baseDelayMs: baseDelayMs || 2000,
      maxDelayMs: maxDelayMs || 60000,
      sustainedClearMs: sustainedClearMs || 30000,
      totalCap: totalCap || 24, category: category || '',
      attemptsByFp: {}, stoppedFps: {}, totalAttempts: 0,
      nextAt: 0, clearSince: 0, lastClearObservedAt: 0, reverts: 0,
      revertPenalizedFor: 0, streak: 0, lastAttemptAt: 0, epochGrants: []
    };
  }
  const watcherBudgetRegistry = {};
  function getWatcherBudget(category, maxAttempts, baseDelayMs, maxDelayMs, totalCap) {
    const now = Date.now();
    const registry = (typeof watcherBudgetRegistry !== 'undefined') ? watcherBudgetRegistry : null;
    const old = registry ? registry[category] : null;
    // (v124) Every watcher arm comes from an explicit Auto-Fill
    // click, so it gets a fresh budget: inheriting a stopped/
    // exhausted budget from the previous click made the new
    // watcher silently never heal. Loop protection inside one
    // arm (attempt cap/backoff/stable-stop) is unchanged.
    if (old && old.__fcArmAt && now - old.__fcArmAt < 1000) return old;
    const fresh = createSignalBudget(maxAttempts, baseDelayMs, maxDelayMs, 30000, totalCap, category);
    fresh.__fcArmAt = now;
    if (registry) registry[category] = fresh;
    return fresh;
  }
  function signalBudgetReset(st) {
    st.attemptsByFp = {}; st.stoppedFps = {}; st.totalAttempts = 0;
    st.nextAt = 0; st.clearSince = 0; st.lastClearObservedAt = 0;
    st.reverts = 0; st.revertPenalizedFor = 0; st.streak = 0;
  }
  // (v104) A saving/reload epoch or row-length change grants ONE
  // prompt recovery attempt (stopped fingerprints cleared, backoff
  // lifted) but never resets total/streak/attempt counts, and at
  // most 3 grants per minute — per-save heavy passes stay bounded
  // by the total cap while genuine load-wipe recovery still runs.
  function signalBudgetEpochAllowance(st, now) {
    st.epochGrants = (st.epochGrants || []).filter((t) => now - t < 60000);
    if (st.epochGrants.length >= 3) return false;
    st.epochGrants.push(now);
    st.stoppedFps = {};
    st.attemptsByFp = {};
    st.totalAttempts = Math.min(st.totalAttempts, Math.max(0, st.totalCap - 2));
    st.nextAt = Math.min(st.nextAt || 0, now);
    return true;
  }
  function signalBudgetNoteClear(st, now) {
    if (!st.totalAttempts && !Object.keys(st.stoppedFps).length) return;
    if (!st.clearSince) { st.clearSince = now; st.lastClearObservedAt = now; return; }
    st.lastClearObservedAt = now;
    if (now - st.clearSince >= st.sustainedClearMs) signalBudgetReset(st);
  }
  function signalBudgetCanRun(st, fp, now) {
    if (st.clearSince && st.lastClearObservedAt
        && st.lastClearObservedAt - st.clearSince >= st.sustainedClearMs) {
      signalBudgetReset(st);
    }
    if(st.lastFp&&st.lastFp!==fp&&!st.attemptsByFp[fp])st.nextAt=Math.min(st.nextAt||0,now); st.lastFp=fp; if (st.stoppedFps[fp]) return false;
    if (st.totalAttempts >= st.totalCap) return false;
    if (now < st.nextAt) return false;
    if (st.clearSince && st.totalAttempts > 0
        && now - st.clearSince < st.sustainedClearMs
        && st.revertPenalizedFor !== st.clearSince) {
      st.reverts++;
      st.revertPenalizedFor = st.clearSince;
      st.clearSince = 0; st.lastClearObservedAt = 0;
      if (st.reverts <= 1) return true;
      st.nextAt = Math.max(st.nextAt, now + Math.min(30000,
        st.baseDelayMs * Math.pow(2, Math.min(4, st.reverts - 2))));
      return false;
    }
    return true;
  }
  const watcherAttemptLedger = [];
  function signalBudgetAfter(st, fp, cleared, now) {
    // (v124) Only uncleared attempts count toward the total cap:
    // counting successful heals exhausted the watcher after ~12
    // good saves, exactly when later wipes still needed it.
    if (!cleared) st.totalAttempts++;
    st.lastAttemptAt = now;
    if (typeof watcherAttemptLedger !== 'undefined') watcherAttemptLedger.push(now);
    while (typeof watcherAttemptLedger !== 'undefined' && watcherAttemptLedger.length && now - watcherAttemptLedger[0] > 60000) watcherAttemptLedger.shift();
    if (cleared) {
      st.streak = 0;
      if (!st.clearSince) { st.clearSince = now; st.lastClearObservedAt = now; }
      return;
    }
    st.clearSince = 0; st.lastClearObservedAt = 0;
    st.streak = (st.streak || 0) + 1;
    st.attemptsByFp[fp] = (st.attemptsByFp[fp] || 0) + 1;
    if (st.attemptsByFp[fp] >= st.maxAttempts) st.stoppedFps[fp] = 1;
    const exponent = Math.max(st.attemptsByFp[fp], st.streak) - 1;
    st.nextAt = Math.max(st.nextAt, now + Math.min(st.maxDelayMs,
      st.baseDelayMs * Math.pow(2, exponent)));
  }
  // (v101) Cross-watcher heavy-work mutex: branch / dynamic /
  // option / halnagad / photo heavy passes never cluster in the
  // same tick. A watcher that cannot take the gate defers (its
  // budget is not charged) and retries on a later tick; stagger
  // offsets keep deferred watchers from re-colliding.
  const watcherHeavyGate = { owner: '', since: 0, lastReleasedAt: 0, waiters: {} };
  function tryWatcherHeavy(name) {
    const now = Date.now();
    const waiters = watcherHeavyGate.waiters || (watcherHeavyGate.waiters = {});
    for (const k of Object.keys(waiters)) if (now - waiters[k] > 3000) delete waiters[k];
    const deny = () => { if (!waiters[name]) waiters[name] = now; return false; };
    if (watcherHeavyGate.owner && now - (watcherHeavyGate.since || 0) > 20000) {
      // (v124) Hung heavy pass must not block every watcher forever.
      watcherHeavyGate.owner = ''; watcherHeavyGate.since = 0;
    }
    if (watcherHeavyGate.owner) return deny(); // (v106) same-category stale closures cannot run concurrently
    if (!watcherHeavyGate.owner && watcherHeavyGate.lastReleasedAt
        && now - watcherHeavyGate.lastReleasedAt < 350) return deny();
    while (typeof watcherAttemptLedger !== 'undefined' && watcherAttemptLedger.length && now - watcherAttemptLedger[0] > 60000) watcherAttemptLedger.shift();
    if (typeof watcherAttemptLedger !== 'undefined' && watcherAttemptLedger.length >= 24) return deny();
    if (!watcherHeavyGate.owner) {
      const oldest = Object.keys(waiters).sort((a, b) => waiters[a] - waiters[b])[0];
      if (oldest && oldest !== name) return deny();
    }
    delete waiters[name];
    watcherHeavyGate.owner = name;
    watcherHeavyGate.since = now;
    return true;
  }
  function releaseWatcherHeavy(name) {
    if (watcherHeavyGate.owner === name) {
      watcherHeavyGate.owner = '';
      watcherHeavyGate.lastReleasedAt = Date.now();
    }
  }
  function watcherYield() {
    return new Promise((r) => setTimeout(r, 0));
  }
  // (v102) Site saving/reload gate: Save/Next posts the tab, shows
  // the toast, then silently reloads/rebuilds the whole form while
  // vm.saving stays true. Watchers must not re-apply into that
  // rebuild (transient wiped signals, writes overwritten, main-
  // thread work in the fragile toast window). Gate halnagad +
  // dynamic watchers while any form VM is saving/loading, plus a
  // short grace after it clears so the rebuild can settle; the
  // first tick after grace recovers genuinely wiped values.
  // Budget is not charged while gated.
  const siteSavingGateState = {
    wasSaving: false, graceUntil: 0, validationUntil: 0,
    validationBurstStart: 0, lastSavingSeenAt: 0, epoch: 0, clickInstalled: false,
    // (v105) Settle shield: pause from the footer click / saving
    // start until saving is false AND two frames ran AND DOM
    // mutations went quiet (~250ms), hard-capped so recovery is
    // never held indefinitely. Completion wakes watchers at once
    // instead of waiting for their next 1s poll + fixed grace.
    settlePending: false, savingObserved: false, settleSince: 0,
    settleDeadline: 0, framesAfterSaving: 0, lastMutationAt: 0,
    mutationObserver: null, settleTimer: null, rafId: 0,
    wakeCallbacks: new Set()
  };
  function registerSettleWake(fn) {
    const st = siteSavingGateState;
    if (typeof fn !== 'function') return fn;
    st.wakeCallbacks.add(fn);
    while (st.wakeCallbacks.size > 40) {
      st.wakeCallbacks.delete(st.wakeCallbacks.values().next().value);
    }
    return fn;
  }
  function stopSettleWatch() {
    const st = siteSavingGateState;
    if (st.settleTimer) { clearInterval(st.settleTimer); st.settleTimer = null; }
    if (st.rafId && typeof cancelAnimationFrame === 'function') {
      try { cancelAnimationFrame(st.rafId); } catch (_) {}
      st.rafId = 0;
    }
    if (st.mutationObserver) {
      try { st.mutationObserver.disconnect(); } catch (_) {}
      st.mutationObserver = null;
    }
  }
  function trySettleComplete(nowArg) {
    const st = siteSavingGateState;
    if (!st.settlePending) return false;
    const now = nowArg || Date.now();
    const framesOk = typeof requestAnimationFrame !== 'function'
      || st.framesAfterSaving >= 2;
    const quietOk = now - (st.lastMutationAt || st.settleSince) >= 250;
    const settled = (st.savingObserved && !st.wasSaving && framesOk && quietOk)
      || now >= st.settleDeadline;
    if (!settled) return false;
    st.settlePending = false;
    st.savingObserved = false;
    st.wasSaving = false;
    st.graceUntil = 0;
    st.validationUntil = 0;
    st.epoch++;
    stopSettleWatch();
    const wakes = [...st.wakeCallbacks];
    // (v106) Stagger wakes one per macrotask: a Submit validation
    // error return must not fire every watcher tick in one task.
    wakes.forEach((fn, i) => {
      setTimeout(() => { try { fn(); } catch (_) {} }, i * 50);
    });
    return true;
  }
  function startSettleWatch() {
    const st = siteSavingGateState;
    try {
      if (typeof MutationObserver !== 'undefined'
          && typeof document !== 'undefined' && document.documentElement
          && !st.mutationObserver) {
        st.mutationObserver = new MutationObserver(() => {
          st.lastMutationAt = Date.now();
        });
        st.mutationObserver.observe(document.documentElement,
          { subtree: true, childList: true });
      }
    } catch (_) {}
    if (!st.rafId && typeof requestAnimationFrame === 'function') {
      const frame = () => {
        st.rafId = 0;
        if (!st.settlePending) return;
        if (!st.wasSaving) st.framesAfterSaving++;
        if (!trySettleComplete()
            && typeof requestAnimationFrame === 'function') {
          st.rafId = requestAnimationFrame(frame);
        }
      };
      st.rafId = requestAnimationFrame(frame);
    }
    if (!st.settleTimer) {
      st.settleTimer = setInterval(() => { trySettleComplete(); }, 50);
      try {
        if (st.settleTimer && typeof st.settleTimer.unref === 'function') {
          st.settleTimer.unref();
        }
      } catch (_) {}
    }
  }
  function armSettleShield(now, deadline) {
    const st = siteSavingGateState;
    if (!st.settlePending) {
      st.settlePending = true;
      st.savingObserved = false;
      st.settleSince = now;
      st.framesAfterSaving = 0;
      st.lastMutationAt = now;
    }
    st.settleDeadline = Math.max(st.settleDeadline || 0, deadline);
    startSettleWatch();
  }
  function siteSavingGate(vms, now) {
    const t = now || Date.now();
    const st = siteSavingGateState;
    const list = Array.isArray(vms) ? vms : [vms];
    const saving = list.some((v) => v && (v.saving === true || v.loading === true));
    if (saving && st.lastSavingSeenAt && st.settleSince
        && t - Math.min(st.settleSince, st.lastSavingSeenAt) > 20000
        && t - st.settleSince > 20000) {
      // (v124) A VM whose saving/loading flag never clears (stuck
      // flag or an unrelated component) gated the watcher
      // forever. After 20s continuous saving, stop gating and
      // let blank-only healing run; a genuine save settles far
      // sooner than this.
      st.wasSaving = false; st.settlePending = false;
      st.savingObserved = false; st.graceUntil = 0; st.validationUntil = 0;
      stopSettleWatch();
      return false;
    }
    if (saving) {
      if (typeof armSettleShield === 'function') armSettleShield(t, t + 15000);
      st.wasSaving = true;
      st.savingObserved = true;
      st.lastSavingSeenAt = t;
      st.graceUntil = 0;
      return true;
    }
    if (st.settlePending && typeof trySettleComplete === 'function') {
      if (st.wasSaving) {
        // Saving just cleared: settle window starts now. Recovery
        // follows frames + mutation quiet, capped at 4s so a
        // continuously mutating page cannot hold the watcher.
        st.wasSaving = false;
        st.settleSince = t;
        st.framesAfterSaving = 0;
        st.lastMutationAt = Math.max(st.lastMutationAt || 0, t);
        st.settleDeadline = Math.min(st.settleDeadline || (t + 4000), t + 4000);
        startSettleWatch();
      }
      if (trySettleComplete(t)) return false;
      return true;
    }
    if (st.wasSaving && !st.settlePending) {
      st.wasSaving = false;
      st.epoch = (st.epoch || 0) + 1;
      st.graceUntil = t + 1500;
    }
    if (t < st.validationUntil) return true;
    return t < st.graceUntil;
  }
  function installSiteValidationQuietGate() {
    const st = siteSavingGateState;
    if (st.clickInstalled || typeof document === 'undefined' || !document.addEventListener) return false;
    st.clickInstalled = true;
    st.clickHandler = (ev) => {
      try {
        const target = ev && ev.target;
        const btn = target && target.closest ? target.closest('button') : null;
        if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
        if (btn.closest && btn.closest('#fc-floating-root,#fc-helper-root')) return;
        const cls = String(btn.className || '');
        if (/disabled/.test(cls)) return;
        const label = String(btn.textContent || btn.getAttribute('aria-label') || '').trim();
        const footer = /family-card-form-footer__btn/.test(cls);
        const action = /পরবর্তী ধাপ|সংরক্ষণ|জমা|next|save|submit/i.test(label);
        if (!footer && !action) return;
        if (footer && !action && !/--next|--save|--submit/.test(cls)) return;
        const now = Date.now();
        if (!st.validationBurstStart || now - st.validationBurstStart > 10000) {
          st.validationBurstStart = now;
          st.validationUntil = now + 5000;
        } else {
          st.validationUntil = Math.min(now + 3000, st.validationBurstStart + 10000);
        }
        // (v105) Pause from the click itself; if saving follows,
        // the shield extends through hydration settle. If
        // validation stops the save, it releases at the deadline.
        if (typeof armSettleShield === 'function') armSettleShield(now, st.validationUntil);
      } catch (_) {}
    };
    document.addEventListener('click', st.clickHandler, true);
    return true;
  }
  try { installSiteValidationQuietGate(); } catch (_) {}

  // (v98) One placeholder test for every photo path. Empty counts
  // as placeholder; a data: URL is a real photo; a generic asset
  // name is not. (The halnagad signature placeholder is the site
  // template fallback for a null signUrl, so the model value is
  // empty — no unverified asset names are guessed here.)
  function isPlaceholderPhotoValue(v) {
    const str = String(v || '').trim();
    if (!str) return true;
    if (str.startsWith('data:')) return false;
    return /(placeholder|no[-_ ]?image|no[-_ ]?photo|default[-_ ]?(image|photo|avatar)|avatar[-_ ]?default|dummy[-_ ]?(image|photo)|blank[-_ ]?(image|photo)|image[-_ ]?not[-_ ]?found|assets\/images\/[^/?#]+\.png($|[?#])|(^|\/)(profile|sign|house_profile)\.png($|[?#]))/i.test(str);
  }
  // (v98) Photo fingerprint, memoized per payload image object:
  // watcher re-runs pass the same image objects, and
  // re-hashing every dataUrl on every tick was pure main-thread tax.
  const photoFingerprintCache = new WeakMap();
  function photoFingerprint(im) {
    const str = String((im && im.dataUrl) || '');
    if (im && (typeof im === 'object' || typeof im === 'function')) {
      const hit = photoFingerprintCache.get(im);
      if (hit && hit.dataUrl === str) return hit.fp;
    }
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    const fp = str.length + ':' + (h >>> 0).toString(36);
    if (im && (typeof im === 'object' || typeof im === 'function')) {
      photoFingerprintCache.set(im, { dataUrl: str, fp });
    }
    return fp;
  }

// (v116) Media VM discrimination. New bundle: online component
  // uploadMediaField(field,file,mediaToken) + stored*Path; draft
  // component uploadMediaField(field,file) with draft_id added
  // internally from draftApplicationId + draftStored*Path. The old
  // first-VM pick could upload through the wrong component, and a
  // stale online stored path masked a draft-missing applicant.
  function isStoredDraftMediaPath(v) {
    const str = String(v || '').trim().replace(/[?#].*$/, '');
    if (!str || str.startsWith('data:')) return false;
    const norm = str.replace(/\\/g, '/');
    return /(^|\/)(online-application|family-card)\/draft-media\//i.test(norm);
  }
  function mediaDraftIdValue(vm) {
    if (!vm) return '';
    // (v119) Family Card bundle: editingDraftId / getActiveDraftId()
    // (route draft_id fallback). There is no draftApplicationId.
    let v = '';
    try { if (typeof vm.getActiveDraftId === 'function') v = vm.getActiveDraftId(); } catch (_) {}
    if (v === null || v === undefined || String(v).trim() === '') {
      v = vm.editingDraftId ?? (vm.$route && vm.$route.query && vm.$route.query.draft_id) ?? '';
    }
    return (v === null || v === undefined) ? '' : String(v).trim();
  }
  function mediaConfirmedDraftId(vm) {
    if (!vm) return '';
    // Live getActiveDraftId sources: draftId || data.draft_id ||
    // application.draft_id || route (route handled separately).
    const v = vm.editingDraftId ?? vm.draftId ?? vm.draftApplicationId
      ?? vm.draftApplicationBusinessId
      ?? (vm.data && vm.data.draft_id)
      ?? (vm.application && vm.application.draft_id)
      ?? (vm.draftApplicant && vm.draftApplicant.draft_id) ?? '';
    return (v === null || v === undefined) ? '' : String(v).trim();
  }
  function mediaRouteDraftId(vm) {
    try {
      const q = vm && vm.$route && vm.$route.query;
      if (q && q.draft_id) return String(q.draft_id).trim();
    } catch (_) {}
    try {
      const params = new URLSearchParams(String(
        (typeof location !== 'undefined' && location.search) || ''));
      return String(params.get('draft_id') || '').trim();
    } catch (_) { return ''; }
  }
  function isFamilyCardMediaVm(vm) {
    return !!vm && (typeof vm.saveDraftModule === 'function'
      || typeof vm.getActiveDraftId === 'function');
  }
  function draftStrongProof(vm){
    return !!vm && (!!mediaDraftIdValue(vm)
      || (vm.draftApplicant && typeof vm.draftApplicant==='object' && Object.keys(vm.draftApplicant).length)
      || vm.draftStoredImagePath || vm.draftStoredSignaturePath || vm.draftStoredHouseImagePath
      || vm.draftApplicantImageMissing===true || vm.draftHouseImageMissing===true
      || typeof vm.applyDraftMediaFromStorage==='function');
  }
  function mediaVmMarkers(vm) {
    const m = { draft: false, draftStrong: false, online: false, halnagad: false };
    if (!vm || (typeof vm !== 'object' && typeof vm !== 'function')) return m;
    try {
      const draftKeys = ['draftStoredImagePath', 'draftStoredSignaturePath',
        'draftStoredHouseImagePath', 'draftStoredNomineeImagePath',
        'draftStoredNomineeSignaturePath', 'draftApplicantImageMissing',
        'draftHouseImageMissing', 'draftApplicant'];
      if (draftKeys.some((k) => k in vm)) m.draft = true;
      // (v118) An EMPTY draft-id key is not strong draft proof: a
      // fresh online component can carry draft keys plus a live
      // mediaToken, and reading it as draft hard-failed every photo
      // ("draft id missing") without one upload call. Strong =
      // non-empty id, a draftApplicant object, a stored draft path,
      // a true draft-missing flag, or the draft storage applier.
      if (draftStrongProof(vm)
          || mediaDraftIdValue(vm)
          || (vm.draftApplicant && typeof vm.draftApplicant === 'object')
          || vm.draftStoredImagePath || vm.draftStoredSignaturePath
          || vm.draftStoredHouseImagePath
          || vm.draftApplicantImageMissing === true
          || vm.draftHouseImageMissing === true
          || typeof vm.applyDraftMediaFromStorage === 'function') {
        m.draft = true; m.draftStrong = true;
      }
      if (typeof vm.getMediaStoredPathKey === 'function') {
        for (const f of ['image', 'signature', 'house_image']) {
          try {
            const k = vm.getMediaStoredPathKey(f);
            if (typeof k === 'string' && k.startsWith('draftStored')) { m.draft = true; m.draftStrong = true; }
            if (typeof k === 'string' && /^stored[A-Z]/.test(k)) m.online = true;
          } catch (_) {}
        }
      }
      const onlineKeys = ['storedImagePath', 'storedSignaturePath',
        'storedHouseImagePath', 'storedNomineeImagePath',
        'storedNomineeSignaturePath', 'mediaToken'];
      if (onlineKeys.some((k) => k in vm)
          || typeof vm.getStoredMediaPath === 'function'
          || typeof vm.setStoredMediaPath === 'function') m.online = true;
      m.halnagad = typeof vm.uploadMediaField !== 'function'
        && 'imageDataUrl' in vm && 'signatureDataUrl' in vm
        && 'houseDataUrl' in vm
        && ((typeof isHalnagadUpdatePath === 'function' && isHalnagadUpdatePath())
          || (vm.beneficiary && typeof vm.beneficiary === 'object')
          || (vm.form && Array.isArray(vm.familyMembers)
            && Array.isArray(vm.cashUsageRows) && 'activeTab' in vm)
          || Array.isArray(vm.visibleTabDefs)
          || typeof vm.goNextTab === 'function'
          || typeof vm.saveCurrentTab === 'function'
          || 'halnagadCurrentProgram' in vm
          || 'halnagadMigrateSource' in vm);
    } catch (_) {}
    return m;
  }
  function mediaVmKind(vm) {
    const m = mediaVmMarkers(vm);
    if (m.halnagad) return 'halnagad';
    // (v139) Family Card markers override mediaToken: the draft
    // component can carry a token, but its endpoint/draft_id
    // contract is authoritative. Token is internal to site JS.
    if (isFamilyCardMediaVm(vm) || m.draftStrong) return 'draft';
    if (m.online && vm && vm.mediaToken) return 'online';
    if (m.draft) return 'draft';
    if (m.online) return 'online';
    return 'unknown';
  }
  function mediaVmConnectedRank(vm) {
    try {
      if (vm && vm.$el && vm.$el.isConnected === true) return 0;
      if (vm && vm.$el && vm.$el.isConnected === false) return 2;
    } catch (_) {}
    return 1;
  }
  function hasMediaStateVm(v) {
    return !!v && (
      v.imageDataUrl !== undefined || v.signatureDataUrl !== undefined
      || v.houseDataUrl !== undefined || v.nomineeImageDataUrl !== undefined
      || v.nomineeSignatureDataUrl !== undefined
      || (typeof v.imageUrl === 'string' && !!v.imageUrl)
      || (typeof v.signUrl === 'string' && !!v.signUrl)
      || (typeof v.houseImageUrl === 'string' && !!v.houseImageUrl)
      || (typeof v.nomineeImageUrl === 'string' && !!v.nomineeImageUrl)
      || (typeof v.nomineeSignUrl === 'string' && !!v.nomineeSignUrl)
      || v.storedImagePath !== undefined || v.draftStoredImagePath !== undefined
      || v.storedSignaturePath !== undefined || v.draftStoredSignaturePath !== undefined
      || v.storedHouseImagePath !== undefined || v.draftStoredHouseImagePath !== undefined
      || typeof v.uploadMediaField === 'function'
    );
  }
  // Shared pull+upload selection: connected first; on a
  // draft-marked form (any strong draft candidate) the draft VM
  // wins over an online VM wherever it sits; otherwise head, then
  // draft-key VM, then online. Halnagad only with no upload VM.
  function selectMediaVm(vmHead, allVms, requireUpload) {
    try {
      const seen = new Set();
      const cands = [];
      for (const v of [vmHead, ...(allVms || [])]) {
        if (!v || seen.has(v)) continue;
        seen.add(v);
        if (requireUpload
            ? (typeof v.uploadMediaField === 'function' || mediaVmMarkers(v).halnagad)
            : hasMediaStateVm(v)) cands.push(v);
      }
      if (!cands.length) return null;
      const uploadCands = cands.filter((v) => typeof v.uploadMediaField === 'function');
      const pool = uploadCands.length ? uploadCands : cands;
      const draftMarkedForm = pool.some((v) => mediaVmMarkers(v).draftStrong);
      const rank = (v) => {
        const m = mediaVmMarkers(v);
        const kind = mediaVmKind(v);
        let kindRank;
        if (draftMarkedForm) kindRank = kind === 'draft' ? 0 : (kind === 'online' ? 2 : 1);
        else if (v === vmHead && (m.draft || m.online)) kindRank = 0;
        else kindRank = kind === 'draft' ? 1 : (kind === 'online' ? 2 : 3);
        return [mediaVmConnectedRank(v), kindRank, v === vmHead ? 0 : 1];
      };
      pool.sort((a, b) => {
        const ra = rank(a); const rb = rank(b);
        for (let i = 0; i < ra.length; i++) if (ra[i] !== rb[i]) return ra[i] - rb[i];
        return 0;
      });
      return pool[0];
    } catch (_) { return null; }
  }
  // Draft-missing exact (new bundle): only a qualifying
  // draft-media path counts; a real-looking non-draft preview or
  // stale online stored path does not clear it.
  function draftMediaMissing(vm, field) {
    try {
      if (!vm || mediaVmKind(vm) !== 'draft') return false;
      const d = (vm.data && typeof vm.data === 'object') ? vm.data : {};
      const da = (vm.draftApplicant && typeof vm.draftApplicant === 'object')
        ? vm.draftApplicant : {};
      if (field === 'image') {
        if (vm.draftStoredImagePath) return false;
        if (vm.draftApplicantImageMissing === true) return true;
        return !vm.draftStoredImagePath
          && !isStoredDraftMediaPath(da.image)
          && !isStoredDraftMediaPath(d.image);
      }
      if (field === 'house_image') {
        if (vm.draftStoredHouseImagePath) return false;
        if (vm.draftHouseImageMissing === true) return true;
        return !vm.draftStoredHouseImagePath
          && !isStoredDraftMediaPath(da.house_image || da.houseImage || da.house)
          && !isStoredDraftMediaPath(d.house_image);
      }
    } catch (_) {}
    return false;
  }

  function determineIsNID(docType, cleanId, dob) {
    const up = String(docType || '').toUpperCase().trim();
    if (up === 'BRN') return false;
    // Under-18 members are BRN on the site (NID radio disabled).
    if (dob && typeof calculateAgeYears === 'function') {
      const age = calculateAgeYears(dob);
      if (age !== null && age !== undefined && age < 18) return false;
    }
    if (up === 'NID') return true;
    if (cleanId.length === 10 || cleanId.length === 13) return true;
    if (cleanId.length === 17) return false;
    return true;
  }

  function parseDobParts(rawDob) {
    if (!rawDob) return null;
    const clean = toEnDigits(String(rawDob)).replace(/\[.*?\]/g, '').trim();
    let dd, mm, yyyy;
    const dmy = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (dmy) {
      dd = dmy[1].padStart(2, '0');
      mm = dmy[2].padStart(2, '0');
      yyyy = dmy[3];
    } else {
      const ymd = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
      if (ymd) {
        yyyy = ymd[1];
        mm = ymd[2].padStart(2, '0');
        dd = ymd[3].padStart(2, '0');
      } else {
        return null;
      }
    }
    return {
      dd, mm, yyyy,
      iso: `${yyyy}-${mm}-${dd}`,
      slash: `${dd}/${mm}/${yyyy}`,
      dash: `${dd}-${mm}-${yyyy}`
    };
  }

  function calculateAgeYears(rawDob) {
    const parts = parseDobParts(rawDob);
    if (!parts) return null;
    const yyyy = parseInt(parts.yyyy, 10);
    const mm = parseInt(parts.mm, 10);
    const dd = parseInt(parts.dd, 10);
    const today = new Date();
    let age = today.getFullYear() - yyyy;
    const mDiff = (today.getMonth() + 1) - mm;
    if (mDiff < 0 || (mDiff === 0 && today.getDate() < dd)) age--;
    return age;
  }

  // Exact (fractional) age in years — whole years plus the fraction of
  // the current year since the last birthday. Only the education
  // ladder uses it (HSC below 23.5, Graduate below 25.5, PG below
  // 27.5); everything else keeps whole years from calculateAgeYears.
  function calculateAgeFractional(rawDob) {
    const whole = calculateAgeYears(rawDob);
    if (whole === null || whole < 0) return null;
    const parts = parseDobParts(rawDob);
    if (!parts) return whole;
    const mm = parseInt(parts.mm, 10);
    const dd = parseInt(parts.dd, 10);
    const today = new Date();
    let lastBday = new Date(today.getFullYear(), mm - 1, dd);
    if (lastBday > today) lastBday = new Date(today.getFullYear() - 1, mm - 1, dd);
    const nextBday = new Date(lastBday.getFullYear() + 1, mm - 1, dd);
    const span = nextBday - lastBday;
    if (!span || span <= 0) return whole;
    const age = whole + (today - lastBday) / span;
    return age >= 0 && age < 130 ? age : null;
  }

  function findAllVueComponents(rootVm, filterFn, visited = new Set()) {
    const results = [];
    if (!rootVm || visited.has(rootVm)) return results;
    visited.add(rootVm);
    if (filterFn(rootVm)) results.push(rootVm);
    if (Array.isArray(rootVm.$children)) {
      rootVm.$children.forEach(child => {
        results.push(...findAllVueComponents(child, filterFn, visited));
      });
    }
    return results;
  }

  function isDatePickerVm(v) {
    if (!v || !v.$options) return false;
    const tag = String(v.$options._componentTag || v.$options.name || '').toLowerCase();
    return tag.includes('date-picker') || tag.includes('datepicker') || ('tableDate' in v && 'activePicker' in v);
  }

  function isMenuOrDialogVm(v) {
    if (!v || !v.$options) return false;
    const tag = String(v.$options._componentTag || v.$options.name || '').toLowerCase();
    return (tag.includes('v-menu') || tag.includes('v-dialog')) && 'isActive' in v;
  }

  function setNativeInputValue(inp, valStr, vInst = null, modelValue) {
    if (!inp || inp.disabled) return false;
    const strVal = String(valStr ?? '');
    const shownRaw = vInst ? (vInst.internalValue ?? vInst.lazyValue) : undefined;
    const modelCorrect = modelValue !== undefined && String(modelValue ?? '') === strVal;
    const shownCorrect = shownRaw !== undefined && shownRaw !== null && String(shownRaw) === strVal;
    if (modelCorrect || (modelValue === undefined && (String(inp.value ?? '') === strVal || shownCorrect))) {
      if (String(inp.value ?? '') !== strVal) {
        const setter0 = typeof window !== 'undefined' && window.HTMLInputElement
          ? Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set : null;
        if (setter0) setter0.call(inp, strVal); else inp.value = strVal;
      }
      if (vInst) {
        if ('lazyValue' in vInst && String(vInst.lazyValue ?? '') !== strVal) { try { vInst.lazyValue = strVal; } catch (_) {} }
        if ('internalValue' in vInst && String(vInst.internalValue ?? '') !== strVal) { try { vInst.internalValue = strVal; } catch (_) {} }
      }
      return false;
    }
    if (vInst) {
      if ('lazyValue' in vInst) { try { vInst.lazyValue = strVal; } catch (_) {} }
      if ('internalValue' in vInst) { try { vInst.internalValue = strVal; } catch (_) {} }
      vInst.$emit('input', strVal);
      vInst.$emit('change', strVal);
    }
    const nativeSetter = typeof window !== 'undefined' && window.HTMLInputElement
      ? Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set : null;
    if (nativeSetter) nativeSetter.call(inp, strVal);
    else inp.value = strVal;
    inp.dispatchEvent(new Event('focus', { bubbles: true }));
    inp.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: strVal }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    inp.dispatchEvent(new Event('blur', { bubbles: true }));
    if (vInst && typeof vInst.$forceUpdate === 'function') vInst.$forceUpdate();
    return true;
  }

  async function selectDateViaVuetifyCalendar(rawDob, targetIndex = 0) {
    const parts = parseDobParts(rawDob);
    if (!parts) return;

    const dobContainers = [];
    document.querySelectorAll('.v-input, .form-group').forEach(wrap => {
      if (wrap.closest('#fc-floating-root')) return;
      if (!wrap.classList.contains('v-input') && wrap.querySelector('.v-input')) return;
      const txt = (wrap.textContent || '').toLowerCase();
      const inp = wrap.querySelector('input');
      const meta = inp ? `${inp.name || ''} ${inp.id || ''} ${inp.placeholder || ''}`.toLowerCase() : '';
      if (txt.includes('জন্ম তারিখ') || txt.includes('date of birth') || /birth|dob/.test(meta)) {
        if (!dobContainers.some(c => c.contains(wrap) || wrap.contains(c))) {
          dobContainers.push(wrap);
        }
      }
    });

    const targetWrap = dobContainers[targetIndex];
    if (!targetWrap) return;
    if (targetWrap.classList.contains('bg-gray-cursor-not-allowed') || targetWrap.closest('.bg-gray-cursor-not-allowed')) return;
    const earlyInp = targetWrap.querySelector('input');
    const earlyParts = earlyInp ? parseDobParts(String(earlyInp.value || '').trim()) : null;
    if (earlyParts && earlyParts.iso === parts.iso) return false;

    let menuVm = null;
    let wrapperVm = null;
    let curr = targetWrap.__vue__;
    let depth = 0;

    while (curr && depth < 8) {
      if (!menuVm && isMenuOrDialogVm(curr)) menuVm = curr;
      if (!menuVm && Array.isArray(curr.$children)) {
        const foundMenu = findAllVueComponents(curr, isMenuOrDialogVm)[0];
        if (foundMenu) menuVm = foundMenu;
      }
      if (curr.$data && ('date' in curr.$data || 'dateFormatted' in curr.$data || 'dob' in curr.$data || 'date_of_birth' in curr.$data)) {
        wrapperVm = curr;
      }
      curr = curr.$parent;
      depth++;
    }

    if (wrapperVm && wrapperVm.$data) {
      const curIso = [wrapperVm.$data.date, wrapperVm.$data.dob, wrapperVm.$data.date_of_birth]
        .map((v) => { const pp = parseDobParts(v); return pp ? pp.iso : null; }).find(Boolean);
      if (curIso === parts.iso) {
        if ('date' in wrapperVm.$data) setReactive(wrapperVm, wrapperVm.$data, 'date', parts.iso);
        if ('dob' in wrapperVm.$data) setReactive(wrapperVm, wrapperVm.$data, 'dob', parts.iso);
        if ('date_of_birth' in wrapperVm.$data) setReactive(wrapperVm, wrapperVm.$data, 'date_of_birth', parts.iso);
        if ('dateFormatted' in wrapperVm.$data) setReactive(wrapperVm, wrapperVm.$data, 'dateFormatted', parts.slash);
        return false;
      }
    }
    let openedMenuTemporarily = false;
    if (menuVm && !menuVm.isActive) {
      menuVm.isActive = true;
      openedMenuTemporarily = true;
      await new Promise(r => setTimeout(r, 60));
    }

    const pickerCandidates = menuVm ? findAllVueComponents(menuVm, isDatePickerVm) : [];
    if (!pickerCandidates.length) {
      document.querySelectorAll('.v-picker, .v-date-picker-table').forEach(n => {
        if (n.__vue__ && isDatePickerVm(n.__vue__)) pickerCandidates.push(n.__vue__);
      });
    }

    const targetPicker = pickerCandidates[0] || pickerCandidates[pickerCandidates.length - 1];
    if (targetPicker) {
      if ('tableDate' in targetPicker) targetPicker.tableDate = `${parts.yyyy}-${parts.mm}`;
      if ('internalActivePicker' in targetPicker) targetPicker.internalActivePicker = 'DATE';
      targetPicker.$emit('input', parts.iso);
      targetPicker.$emit('change', parts.iso);
      targetPicker.$emit('click:date', parts.iso);
    }

    if (wrapperVm && wrapperVm.$data) {
      if ('date' in wrapperVm.$data) setReactive(wrapperVm, wrapperVm.$data, 'date', parts.iso);
      if ('dob' in wrapperVm.$data) setReactive(wrapperVm, wrapperVm.$data, 'dob', parts.iso);
      if ('date_of_birth' in wrapperVm.$data) setReactive(wrapperVm, wrapperVm.$data, 'date_of_birth', parts.iso);
      if ('dateFormatted' in wrapperVm.$data) setReactive(wrapperVm, wrapperVm.$data, 'dateFormatted', parts.slash);
      if (typeof wrapperVm.formatDate === 'function') {
        try { wrapperVm.formatDate(parts.iso); } catch (_) {}
      }
    }

    const inp = targetWrap.querySelector('input');
    if (inp && inp._flatpickr) {
      const fpParts = parseDobParts(String(inp.value || '').trim());
      if (!fpParts || fpParts.iso !== parts.iso) inp._flatpickr.setDate(parts.iso, true);
    } else if (inp && !inp.disabled) {
      setNativeInputValue(inp, parts.iso, targetWrap.__vue__, parts.iso);
    }

    if (openedMenuTemporarily && menuVm) {
      await new Promise(r => setTimeout(r, 40));
      menuVm.isActive = false;
    }
  }

  function getActiveVm(wrap) {
    const candidates = [];
    if (wrap.__vue__) candidates.push(wrap.__vue__);
    wrap.querySelectorAll('.v-select, .v-autocomplete, .v-radio-group, .v-input').forEach(el => {
      if (el.__vue__) candidates.push(el.__vue__);
    });

    for (const c of candidates) {
      const deepMatch = findAllVueComponents(c, v =>
        (Array.isArray(v.items) && v.items.length > 0) ||
        String(v.$options?._componentTag || v.$options?.name || '').toLowerCase().includes('radio-group')
      );
      if (deepMatch.length > 0) return deepMatch[0];
    }
    return candidates[0] || null;
  }

  function triggerVeeValidate(wrap) {
    let curr = wrap.__vue__;
    let d = 0;
    while (curr && d < 5) {
      if (typeof curr.validate === 'function') {
        try { curr.validate(); } catch (_) {}
      }
      curr = curr.$parent;
      d++;
    }
  }

  // NOTE (bug fix, 2026-11-17): the site's lookup lists (religion, gender,
  // livelihood, literacy, health, education, marital, disability, facilities,
  // profession, location type, ...) render their labels via getItemValue(),
  // which reads `value_bn` / `value_en` — NOT name_bn/name_en. The old
  // itemToStr() never read those keys, so every text-pattern match against
  // those dropdowns silently failed and the options were never auto-filled.
  // Geo lists (division/district/thana/union/ward) use name_bn/name_en.
  const itemToStr = (it) => (typeof it === 'object' && it !== null)
    ? `${it.text ?? ''} ${it.value_bn ?? ''} ${it.value_en ?? ''} ${it.name_bn ?? ''} ${it.name_en ?? ''} ${it.label ?? ''} ${it.label_bn ?? ''} ${it.label_en ?? ''} ${it.title_bn ?? ''} ${it.title_en ?? ''} ${it.title ?? ''} ${it.display_name ?? ''} ${it.display_name_bn ?? ''} ${it.display_name_en ?? ''} ${it.name ?? ''} ${it.value ?? ''} ${it.id ?? ''} ${it.code ?? ''}`
    : String(it ?? '');

  function selectVuetifyItem(vInst, matchFn, opts) {
    if (!vInst || !Array.isArray(vInst.items) || !vInst.items.length || vInst.disabled || vInst.readonly) return false;
    const targetItem = vInst.items.find(matchFn);
    if (targetItem === undefined) return false;
    let val = targetItem;
    if (typeof targetItem === 'object' && targetItem !== null && !vInst.returnObject) {
      const valKey = (typeof vInst.itemValue === 'string' && vInst.itemValue in targetItem) ? vInst.itemValue : null;
      val = valKey ? targetItem[valKey] : (targetItem.value ?? targetItem.id ?? targetItem.code ?? targetItem);
    }
    const norm = (v) => (v && typeof v === 'object') ? optionItemId(vInst, v) : v;
    const shownRaw = vInst.internalValue ?? vInst.lazyValue;
    const shownVal = norm(shownRaw);
    const hasModel = !!(opts && Object.prototype.hasOwnProperty.call(opts, 'modelValue'));
    const modelVal = hasModel ? norm(opts.modelValue) : undefined;
    const valCmp = norm(val);
    if ((hasModel && modelVal !== undefined && modelVal !== null && String(modelVal) === String(valCmp))
        || (!hasModel && shownVal !== undefined && shownVal !== null && String(shownVal) === String(valCmp))) {
      if ('internalValue' in vInst && String(norm(vInst.internalValue) ?? '') !== String(valCmp)) {
        try { vInst.internalValue = val; } catch (_) {}
      }
      if ('lazyValue' in vInst && String(norm(vInst.lazyValue) ?? '') !== String(valCmp)) {
        try { vInst.lazyValue = val; } catch (_) {}
      }
      return false;
    }
    if (typeof vInst.selectItem === 'function') {
      try { vInst.selectItem(targetItem); } catch (_) {}
    }
    if ('internalValue' in vInst) { try { vInst.internalValue = val; } catch (_) {} }
    if ('lazyValue' in vInst) { try { vInst.lazyValue = val; } catch (_) {} }
    vInst.$emit('input', val);
    vInst.$emit('change', val);
    if (typeof vInst.$forceUpdate === 'function') vInst.$forceUpdate();
    return true;
  }

  function getControlLabel(wrap) {
    const parts = [];
    wrap.querySelectorAll('label, .v-label, legend').forEach(el => {
      if (!el.classList.contains('v-radio') && !el.closest('.v-radio') && !el.closest('.v-select__selections')) {
        parts.push(el.textContent || '');
      }
    });
    let prev = wrap.previousElementSibling;
    while (prev && !prev.classList.contains('v-input') && !prev.querySelector('.v-input, input, select')) {
      parts.push(prev.textContent || '');
      prev = prev.previousElementSibling;
    }
    const col = wrap.closest('[class*="col-"], .form-group');
    if (col && col.querySelectorAll('.v-input, select, input:not([type="hidden"]):not([type="radio"])').length <= 1) {
      col.querySelectorAll('label, .v-label, legend, p, h5, h6, span').forEach(el => {
        if (!wrap.contains(el) && !el.closest('.v-radio') && !el.closest('.v-select__selections')) {
          parts.push(el.textContent || '');
        }
      });
    }
    const inp = wrap.querySelector('input, select, textarea');
    if (inp) {
      parts.push(inp.getAttribute('placeholder') || '');
      parts.push(inp.getAttribute('aria-label') || '');
      parts.push(inp.getAttribute('name') || '');
      parts.push(inp.getAttribute('id') || '');
    }
    return parts.join(' ').replace(/\*/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function applySmartFormDefaults(vmHead, vmMembers, counts, defs = {}, targetLength) {
    const {
      totalMembers,
      maleCount,
      femaleCount,
      otherGenderCount = 0,
      bideshCount = 0,
      childrenUnder18,
      religionId,
      isEthnic,
      areaTypeId
    } = counts;

    const d = getHeadTargetObj(vmHead);
    const fcHalPersonalMobileOnly = (typeof isHalnagadUpdatePath==='function'&&isHalnagadUpdatePath())
      || (typeof isHalnagadUpdateVm==='function'&&isHalnagadUpdateVm(vmHead));
    const rowsMatchHouse = Number(targetLength) > 0
      && !!(vmMembers && Array.isArray(vmMembers.familyMembers))
      && vmMembers.familyMembers.length === Number(targetLength);
    const villageVal = String(defs?.village || '').trim();
    const wardVal = toEnDigits(String(defs?.ward_no || '').trim());
    const postVal = toEnDigits(String(defs?.post_code || '').replace(/\D+/g, '').trim());

    const religionPattern = (() => {
      const rid = normalizeReligionId(religionId);
      if (rid === 97) return /হিন্দু|সনাতন|hindu/i;
      if (rid === 98) return /বৌদ্ধ|buddh/i;
      if (rid === 99) return /খ্রিস্টান|খ্রীষ্টান|christ/i;
      if (rid === 100) return /অন্যান্য|other/i;
      return /ইসলাম|islam|muslim/i;
    })();
    const siteAreaTypeId = siteLocationTypeId(areaTypeId);

    if (d) {
      const locationChanged = setReactive(vmHead, d, 'location_type', siteAreaTypeId);
      // Household Size: target rows are the truth; never write
      // scalar/aliases ahead of the actual member rows.
      if (rowsMatchHouse && householdSizeNumber(totalMembers)) {
        setReactive(vmHead, d, 'house_size', householdSizeNumber(totalMembers));
        applyHouseSizeScalar(vmHead, [vmHead, vmMembers], d, totalMembers);
      }
      setReactive(vmHead, d, 'children_count', Number(childrenUnder18));
      if(!fcHalPersonalMobileOnly){
        setReactive(vmHead, d, 'religion', normalizeReligionId(religionId));
        setReactive(vmHead, d, 'religion_id', normalizeReligionId(religionId));
      }
      setReactive(vmHead, d, 'other_gender_count', Number(otherGenderCount));
      setReactive(vmHead, d, 'bidesh_count', Number(bideshCount));

      if ('is_ethnic' in d) {
        setReactive(vmHead, d, 'is_ethnic', typeof d.is_ethnic === 'boolean' ? Boolean(isEthnic) : Number(isEthnic));
      }

      if (locationChanged) ['onChangeLocationType', 'locationTypeChange', 'handleLocationType', 'getUnions', 'getPourashavas'].forEach(fnName => {
        if (vmHead && typeof vmHead[fnName] === 'function') {
          try { vmHead[fnName](siteAreaTypeId); } catch (_) {}
        }
      });

      [
        'house_size', 'total_member', 'total_members', 'family_member_count',
        'total_family_member', 'member_count', 'household_size', 'khana_member'
      ].forEach(k => {
        if (rowsMatchHouse && k in d && householdSizeNumber(totalMembers)) setReactive(vmHead, d, k, householdSizeNumber(totalMembers));
      });

      [
        'male_count', 'male_member', 'male_members', 'total_male', 'no_of_male',
        'number_of_male', 'khana_male', 'male_member_count', 'purush_count', 'male'
      ].forEach(k => {
        if (k in d) setReactive(vmHead, d, k, Number(maleCount));
      });

      [
        'female_count', 'female_member', 'female_members', 'total_female', 'no_of_female',
        'number_of_female', 'khana_female', 'female_member_count', 'mohila_count', 'female'
      ].forEach(k => {
        if (k in d) setReactive(vmHead, d, k, Number(femaleCount));
      });

      [
        'other_gender_count', 'third_gender_count', 'hijra_count', 'other_member',
        'transgender_count', 'hijra_member', 'hijra', 'third_gender', 'khana_hijra'
      ].forEach(k => {
        if (k in d) setReactive(vmHead, d, k, Number(otherGenderCount));
      });

      [
        'bidesh_count', 'probashi_count', 'migrant_count', 'expatriate_count',
        'abroad_count', 'abroad_member', 'probashi_member', 'foreign_member',
        'overseas_member', 'probashi', 'bidesh', 'is_probashi', 'is_migrant', 'has_migrant'
      ].forEach(k => {
        if (k in d) {
          setReactive(vmHead, d, k, typeof d[k] === 'boolean' ? Boolean(bideshCount) : Number(bideshCount));
        }
      });

      [
        'children_count', 'child_count', 'no_of_children', 'number_of_children',
        'total_children', 'under_18_member', 'children_under_18', 'sishu_count', 'shishu_count'
      ].forEach(k => {
        if (k in d) setReactive(vmHead, d, k, Number(childrenUnder18));
      });

      if (postVal) {
        setReactive(vmHead, d, 'post_code', postVal);
        ['postal_code', 'postcode', 'zip_code', 'present_post_code', 'permanent_post_code', 'post_office'].forEach(k => {
          if (k in d && typeof d[k] !== 'object') setReactive(vmHead, d, k, postVal);
        });
      }
      if (villageVal) {
        setReactive(vmHead, d, 'village', villageVal);
        ['village_bn', 'village_name', 'road', 'village_or_road', 'present_village', 'address', 'present_address', 'permanent_village', 'permanent_address'].forEach(k => {
          if (k in d && typeof d[k] !== 'object') setReactive(vmHead, d, k, villageVal);
        });
      }
      // (v67) Address tab model too: village/post/ward live in
      // addressForm (address/post_code/ward_id_*), not the head
      // model — empty-only so a pulled address is never clobbered.
      try {
        // Both-fill even checkbox absent: fill both address
        // sides first in every path; syncSameAsPermanent clicks
        // the tick afterwards only when panel says same.
        halnagadApplyAddress(vmHead, getVueNodes().allVms, null,
          { village: villageVal, ward_no: wardVal, post_code: postVal }, false);
      } catch (_) {}
      if (wardVal) {
        setReactive(vmHead, d, 'ward_no', wardVal);
        ['ward',  'ward_number', 'present_ward', 'permanent_ward'].forEach(k => {
          if (k in d && typeof d[k] !== 'object') setReactive(vmHead, d, k, wardVal);
        });
      }
    }

    document.querySelectorAll('.v-input, .form-group, fieldset').forEach(wrap => {
      if (wrap.closest('#fc-floating-root')) return;
      if (wrap.classList.contains('bg-gray-cursor-not-allowed') || wrap.closest('.bg-gray-cursor-not-allowed')) return;
      if (!wrap.classList.contains('v-input') && wrap.querySelector('.v-input')) return;

      const labelTxt = getControlLabel(wrap);
      if (!labelTxt) return;
      const vInst = getActiveVm(wrap);

      // PMT + program-additional-field selects are owned by
      // syncDynamicSections (they need question/field-aware answers).
      // This loop's loose label/number matching picked WRONG options
      // there on the real page (e.g. PMT location got "পৌরসভা" because
      // "উপজেলার পৌরসভা" contains "উপজেলা"), so skip them entirely.
      if (vInst && Array.isArray(vInst.items) && vInst.items.length) {
        const firstItem = vInst.items[0];
        if (firstItem && typeof firstItem === 'object' &&
          ((firstItem.parent_id != null && 'score' in firstItem) || firstItem.additional_field_id != null)) {
          return;
        }
      }

      const fillNumericOrTextInput = (valToSet, modelValue) => {
        const enStr = toEnDigits(valToSet);

        if (vInst && Array.isArray(vInst.items) && vInst.items.length > 0) {
          const hasItem = vInst.items.some(it => {
            const s = toEnDigits(itemToStr(it)).trim();
            return s === enStr || new RegExp(`(^|\\D)0?${enStr}(\\D|$)`).test(s);
          });
          if (hasItem) {
            const changed = selectVuetifyItem(vInst, it => {
              const s = toEnDigits(itemToStr(it)).trim();
              return s === enStr || new RegExp(`(^|\\D)0?${enStr}(\\D|$)`).test(s);
            }, { modelValue });
            if (changed) triggerVeeValidate(wrap);
            return;
          }
        }

        let matchedNativeSelect = false;
        wrap.querySelectorAll('select:not(:disabled)').forEach(sel => {
          const opt = Array.from(sel.options).find(o => {
            const s = toEnDigits(`${o.value} ${o.textContent}`).trim();
            return s === enStr || new RegExp(`(^|\\D)0?${enStr}(\\D|$)`).test(s);
          });
          if (opt) {
            matchedNativeSelect = true;
            if (sel.value !== opt.value) {
              sel.value = opt.value;
              sel.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }
        });
        if (matchedNativeSelect) return;

        const inp = wrap.querySelector('input[type="text"], input[type="number"], input[type="tel"], input:not([type]), textarea');
        if (!inp || inp.readOnly || inp.disabled || inp.type === 'radio' || inp.type === 'checkbox') return;

        if (setNativeInputValue(inp, enStr, vInst, modelValue)) triggerVeeValidate(wrap);
      };

      // A. Religion (ধর্ম *)
      if (/ধর্ম|religion/i.test(labelTxt) && !fcHalPersonalMobileOnly) {
        const religionChanged = selectVuetifyItem(vInst, it => {
          if (typeof it === 'object' && it !== null) {
            return Number(it.id ?? it.value) === Number(religionId) || religionPattern.test(itemToStr(it));
          }
          return Number(it) === Number(religionId) || religionPattern.test(String(it));
        }, { modelValue: d ? (d.religion_id ?? d.religion) : undefined });
        wrap.querySelectorAll('select:not(:disabled)').forEach(sel => {
          const opt = Array.from(sel.options).find(o => Number(o.value) === Number(religionId) || religionPattern.test(o.textContent));
          if (opt && sel.value !== opt.value) {
            sel.value = opt.value;
            sel.dispatchEvent(new Event('change', { bubbles: true }));
          }
        });
        if (religionChanged) triggerVeeValidate(wrap);
      }

      // B. Khudro Nrigosthi
      if (/ক্ষুদ্র\s*নৃ\s*[-]?\s*গোষ্ঠী|নৃগোষ্ঠী|ethnic|tribal/.test(labelTxt)) {
        const wantYes = Number(isEthnic) === 1;
        const isMatchText = (t) => {
          const cleanT = String(t || '').replace(/\*/g, '').trim().toLowerCase();
          return wantYes ? (cleanT === 'হ্যাঁ' || cleanT === 'yes') : (cleanT === 'না' || cleanT === 'no');
        };
        let ethnicChanged = selectVuetifyItem(vInst, it => isMatchText(itemToStr(it)),
          { modelValue: d && 'is_ethnic' in d ? (Number(d.is_ethnic) === 1 ? 'হ্যাঁ' : 'না') : undefined });
        wrap.querySelectorAll('.v-radio').forEach(vRadEl => {
          const rLbl = (vRadEl.textContent || '').trim();
          const radVm = vRadEl.__vue__;
          const radVal = radVm ? radVm.value : vRadEl.querySelector('input')?.value;
          if (isMatchText(rLbl) || isMatchText(radVal)) {
            const inp = vRadEl.querySelector('input[type="radio"]');
            const modelEthnicCorrect = d && 'is_ethnic' in d && (Number(d.is_ethnic) === 1) === wantYes;
            if (inp && !inp.disabled && !inp.checked && !modelEthnicCorrect) { inp.click(); ethnicChanged = true; }
            const groupVm = (radVm && radVm.radioGroup) ? radVm.radioGroup : vInst;
            if (groupVm && radVal !== undefined && !modelEthnicCorrect
                && String(groupVm.internalValue ?? groupVm.lazyValue ?? '') !== String(radVal)) {
              if ('internalValue' in groupVm) groupVm.internalValue = radVal;
              groupVm.$emit('input', radVal);
              groupVm.$emit('change', radVal);
              ethnicChanged = true;
            }
          }
        });
        if (ethnicChanged) triggerVeeValidate(wrap);
      }

      // C. Location Type — match by the SITE's lookup id (sidepanel 1=rural
      // maps to site id 2=Upazila), with label text as fallback.
      if (/খানাটি\s*বা\s*বাসস্থানটি|বাসস্থানটি\s*কোথায়|বাসস্থানটি\s*কোথায়|খানাটি\s*কোথায়|খানাটি\s*কোথায়|কোথায়\s*অবস্থিত|কোথায়\s*অবস্থিত/.test(labelTxt) && !/এলাকার\s*ধরন/.test(labelTxt)) {
        const areaPattern = areaTypeId === 2 ? /পৌরসভা|pourashava|municipality/i : (areaTypeId === 3 ? /সিটি|city/i : /উপজেলা|upazila|পল্লী|ইউনিয়ন|ইউনিয়ন|rural|union/i);
        if (selectVuetifyItem(vInst, it => {
          if (typeof it === 'object' && it !== null) {
            return Number(it.id ?? it.value) === siteAreaTypeId || areaPattern.test(itemToStr(it));
          }
          return Number(it) === siteAreaTypeId || areaPattern.test(String(it));
        }, { modelValue: d ? d.location_type : undefined })) triggerVeeValidate(wrap);
      }

      // D. Village / Road
      if (villageVal && /গ্রাম|রাস্তা|পাড়া|মহল্লা|বাসা|হোল্ডিং|village|road|street|house no/.test(labelTxt) && !/সদস্য|member|size|কোথায়|কোথায়|অবস্থিত/.test(labelTxt)) {
        fillNumericOrTextInput(villageVal);
      }

      // E. Ward No
      if (wardVal && /ওয়ার্ড|ওয়ার্ড|ward/.test(labelTxt)) {
        const cleanEn = String(parseInt(wardVal, 10) || wardVal);
        const padEn = cleanEn.padStart(2, '0');
        const numRegex = new RegExp(`(^|\\D)(${cleanEn}|${padEn})(\\D|$)`);
        const hasWardItem = !!(vInst && Array.isArray(vInst.items) && vInst.items.some(it => {
          const normStr = toEnDigits(itemToStr(it));
          return normStr.trim() === cleanEn || normStr.trim() === padEn || numRegex.test(normStr);
        }));
        const wardChanged = hasWardItem ? selectVuetifyItem(vInst, it => {
          const normStr = toEnDigits(itemToStr(it));
          return normStr.trim() === cleanEn || normStr.trim() === padEn || numRegex.test(normStr);
        }) : false;
        if (!hasWardItem) fillNumericOrTextInput(cleanEn);
        else if (wardChanged) triggerVeeValidate(wrap);
      }

      // F. Post Code
      if (postVal && /পোস্ট\s*কোড|পোষ্ট\s*কোড|পোস্ট\s*অফিস|ডাকঘর|post\s*code|postal\s*code|postcode|post_code|zip/i.test(labelTxt)) {
        fillNumericOrTextInput(postVal);
      }

      // G. Male Count
      if (/পুরুষ\s*সদস্য|পুরুষের\s*সংখ্যা|পুরুষ\s*সংখ্যা|কতজন\s*পুরুষ|^পুরুষ(\s*\*)?$|male\s*member|male\s*count|number\s*of\s*male|total\s*male/i.test(labelTxt) && !/মহিলা|নারী|female|লিঙ্গ/i.test(labelTxt)) {
        fillNumericOrTextInput(maleCount);
      }

      // H. Female Count
      if (/মহিলা\s*sদস্য|নারী\s*সদস্য|মহিলার\s*সংখ্যা|মহিলা\s*সংখ্যা|নারীর\s*সংখ্যা|নারী\s*সংখ্যা|কতজন\s*মহিলা|^(মহিলা|নারী)(\s*\*)?$|female\s*member|female\s*count|number\s*of\s*female|total\s*female/i.test(labelTxt) && !/লিঙ্গ/i.test(labelTxt)) {
        fillNumericOrTextInput(femaleCount);
      }

      // H2. Hijra / Third Gender Count (Default 0)
      if (/হিজড়া|হিজড়া|তৃতীয়\s*লিঙ্গ|তৃতীয়\s*লিঙ্গ|অন্যান্য\s*লিঙ্গ|hijra|third\s*gender|transgender|other\s*gender/i.test(labelTxt)) {
        fillNumericOrTextInput(otherGenderCount);
      }

      // H3. Bidesh / Probashi Member Count (Default 0 or না)
      if (/প্রবাসী|বিদেশ|বিদেশে|অভিবাসী|রেমিট্যান্স|রেমিটেন্স|bidesh|probashi|abroad|migrant|expatriate|remittance|foreign|overseas/i.test(labelTxt)) {
        const bVal = Number(bideshCount);
        const hasNoOption = vInst && Array.isArray(vInst.items) && vInst.items.some(it => /^(না|no)$/i.test(itemToStr(it).trim()));
        if (bVal === 0 && (hasNoOption || wrap.querySelector('.v-radio, input[type="radio"]'))) {
          let bideshChanged = selectVuetifyItem(vInst, it => /\b(না|no)\b|^0$/i.test(itemToStr(it).trim()));
          wrap.querySelectorAll('.v-radio').forEach(vRadEl => {
            const rLbl = (vRadEl.textContent || '').trim().toLowerCase();
            const radVm = vRadEl.__vue__;
            const radVal = radVm ? radVm.value : vRadEl.querySelector('input')?.value;
            if (rLbl === 'না' || rLbl === 'no' || String(radVal) === '0' || radVal === false) {
              const inp = vRadEl.querySelector('input[type="radio"]');
              if (inp && !inp.disabled && !inp.checked) { inp.click(); bideshChanged = true; }
            }
          });
          if (bideshChanged) triggerVeeValidate(wrap);
        } else {
          fillNumericOrTextInput(bVal);
        }
      }

      // I. Children Under 18
      if (/খানার\s*শিশু\s*সংখ্যা|শিশু\s*সংখ্যা|শিশুর\s*সংখ্যা|১৮\s*বছরের\s*নিচে|কতজন\s*শিশু|number\s*of\s*children|children\s*count/i.test(labelTxt)) {
        fillNumericOrTextInput(childrenUnder18);
      }

      // J. Total Household Members
      if (/খানার\s*সদস্য\s*সংখ্যা|সদস্য\s*সংখ্যা|খানার\s*সদস্য|পরিবারের\s*সদস্য|total\s*member|family\s*size|house\s*size/i.test(labelTxt) && !/শিশু|child|পুরুষ|মহিলা|নারী|হিজড়া|প্রবাসী|male|female|hijra|migrant|abroad/i.test(labelTxt)) {
        if (rowsMatchHouse) fillNumericOrTextInput(totalMembers, d ? d.house_size : undefined);
      }

      // K. Account Ownership -> Self (নিজ)
      if (/অ্যাকাউন্টের\s*মালিকানা|হিসাবের\s*মালিকানা|একাউন্টের\s*মালিকানা|মালিকানা|account\s*ownership|ownership/i.test(labelTxt)) {
        const wantNij = /নিজ|স্বীয়|স্বীয়|নিজের|self|own/i;
        const accountChanged = selectVuetifyItem(vInst, it => {
          const matched = wantNij.test(itemToStr(it));
          if (matched && d && 'account_owner' in d) {
            const rawVal = (typeof it === 'object' && it !== null) ? (it.id ?? it.value ?? it) : it;
            setReactive(vmHead, d, 'account_owner', rawVal);
          }
          return matched;
        }, { modelValue: d ? d.account_owner : undefined });
        if (accountChanged) triggerVeeValidate(wrap);
      }

      // L. Bank Branch Name — single-option auto-pick. The site's
      // enumerator-bank logic (applyEnumeratorBankSelection) NULLS
      // data.branch_name whenever the payment-processors list reloads
      // without preserveBranch, which happens AFTER autofill when the
      // contact/district data settles — so the pick used to show and
      // then get rejected. Write the model directly as well as driving
      // the select, and see syncSingleBranch/watchSingleBranch below,
      // which re-apply the pick until it sticks.
      if (!defs.branch_name_id && !defs.branch_name && /ব্যাংক\s*শাখা|শাখার\s*নাম|branch\s*name/i.test(labelTxt)) {
        if (vInst && Array.isArray(vInst.items) && !vInst.disabled && !vInst.readonly) {
          const validItems = vInst.items.filter(it => {
            if (typeof it === 'object' && it !== null) {
              const v = it.value ?? it.id ?? it.code;
              return v !== undefined && v !== null && String(v).trim() !== '';
            }
            return String(it ?? '').trim() !== '';
          });
          if (validItems.length === 1) {
            const branchId = optionItemId(vInst, validItems[0]);
            if (d && branchId !== undefined && branchId !== null && String(branchId).trim() !== '') {
              setReactive(vmHead, d, 'branch_name', branchId);
            }
            if (selectVuetifyItem(vInst, it => it === validItems[0],
              { modelValue: d ? d.branch_name : undefined })) triggerVeeValidate(wrap);
          }
        }
      }
    });
  }

  // Find the bank-branch select fresh from the DOM (label + model
  // expression), excluding the bank-district select ("জেলা শাখা").
  function findBranchControl() {
    let found = null;
    document.querySelectorAll('.v-input, .form-group, fieldset').forEach(wrap => {
      if (found || wrap.closest('#fc-floating-root')) return;
      if (!wrap.classList.contains('v-input') && wrap.querySelector('.v-input')) return;
      const vInst = getActiveVm(wrap);
      if (!vInst || !Array.isArray(vInst.items)) return;
      const expr = getModelExpression(vInst);
      if (/district/i.test(expr)) return;
      const labelTxt = getControlLabel(wrap);
      if (/application_pmt|allowance_program/.test(expr)) return;
      if (!/branch_name/.test(expr) && !/ব্যাংক\s*শাখা|শাখার\s*নাম|branch\s*name/i.test(labelTxt)) return;
      found = { wrap, vInst, labelTxt };
    });
    return found;
  }

  // Branch selection (v82): leave ব্যাংক শাখার নাম selected and
  // showing. The site's payment-processors reload /
  // applyEnumeratorBankSelection can null branch_name after fill,
  // replace the items so the select displays blank while the model
  // still holds the id, or load the branch list only after the
  // option passes ran. Rules: a current model value that is a valid
  // option is never overwritten (hand-picked branch wins) — only
  // its display is re-driven when blank/mismatched. An empty or
  // stale model gets the panel's branch id when it is in the list,
  // else the single option when the list holds exactly one; with
  // several options and no panel id nothing is guessed.
  function branchValidItems(vInst) {
    return (Array.isArray(vInst.items) ? vInst.items : []).filter(it => {
      if (typeof it === 'object' && it !== null) {
        const v = it.value ?? it.id ?? it.code;
        return v !== undefined && v !== null && String(v).trim() !== '';
      }
      return String(it ?? '').trim() !== '';
    });
  }
  function syncSingleBranch(vmHead, headTarget, desiredBranchId, cachedControl, syncOpts) {
    const c = (cachedControl && cachedControl.vInst
      && (!cachedControl.wrap || cachedControl.wrap.isConnected !== false))
      ? cachedControl : findBranchControl();
    if (!c || c.vInst.disabled || c.vInst.readonly) return false;
    const validItems = branchValidItems(c.vInst);
    if (!validItems.length) return false;
    const idOf = (it) => optionItemId(c.vInst, it);
    const current = headTarget ? headTarget.branch_name : undefined;
    const shownRaw = c.vInst.internalValue ?? c.vInst.lazyValue;
    const shown = (shownRaw && typeof shownRaw === 'object') ? idOf(shownRaw) : shownRaw;
    const currentItem = validItems.find(it => String(idOf(it)) === String(current ?? ''));
    // (v117) Background: any non-blank branch is a manual website
    // choice, even if the current list no longer contains it.
    if (syncOpts && syncOpts.background && !isEmptyModelVal(current)
        && String(current).trim() !== '0') {
      if (currentItem) selectVuetifyItem(c.vInst, it => it === currentItem, { modelValue: current });
      return false;
    }
    if (currentItem) {
      selectVuetifyItem(c.vInst, it => it === currentItem, { modelValue: current });
      return false;
    }
    const desired = (desiredBranchId && typeof desiredBranchId === 'object')
      ? desiredBranchId : { id: desiredBranchId, names: [] };
    let desiredItem = desired.id?validItems.find(it => String(idOf(it)) === String(desired.id ?? '')):null; const explicitBranch=!!(desired.id||desired.explicitName); if(desired.id&&!desiredItem)return false;
    if (!desiredItem && ((desired.explicitName?[desired.explicitName]:desired.fallbackNames)||[]).length) { desired.names=desired.explicitName?[desired.explicitName]:desired.fallbackNames;
      const norm = (v) => String(v || '').toLowerCase()
        .replace(/branch|শাখা|bank|ব্যাংক|[-–—_.,()]/g, ' ')
        .replace(/\s+/g, ' ').trim();
      const labelOf = (it) => norm(typeof it === 'object'
        ? (it.name_bn || it.name_en || it.name || it.text || it.label || it.title || '')
        : it);
      const labels = validItems.map(labelOf);
      for (const rawName of desired.names) {
        const want = norm(rawName);
        if (!want) continue;
        let hits = validItems.filter((it, i) => labels[i] === want);
        if (!hits.length) hits = validItems.filter((it, i) => labels[i] && (labels[i].includes(want) || want.includes(labels[i])));
        // Unique match only: several Sonali branches in one
        // thana/district must never be guessed.
        if (hits.length === 1) { desiredItem = hits[0]; break; }
        if (hits.length !== 1) break;
      }
    }
    if (!desiredItem && !explicitBranch && validItems.length === 1) desiredItem = validItems[0]; if(!desiredItem)return false;
    if (!desiredItem) return false;
    const branchId = idOf(desiredItem);
    if (branchId === undefined || branchId === null || String(branchId).trim() === '') return false;
    const modelChanged = headTarget ? setReactive(vmHead, headTarget, 'branch_name', branchId) : false;
    const shownChanged = selectVuetifyItem(c.vInst, it => it === desiredItem,
      { modelValue: modelChanged ? undefined : branchId });
    if (modelChanged || shownChanged) triggerVeeValidate(c.wrap);
    return !!(modelChanged || shownChanged);
  }


  function branchDesiredFromPayload(head) {
    const h = head || {};
    return { id:h.branch_name_id, explicitName:h.branch_name||'', fallbackNames:[h.address_thana_name,h.permanent_address_thana_name,h.bank_district_name,h.address_district_name,h.permanent_address_district_name].filter(v=>v&&String(v).trim()), names:[h.branch_name].filter(Boolean) };
  }
  // (v119) Bank selected but branch blank: load options through the
  // site's own methods inside this click and wait for them, then
  // select by panel id / exact-unique branch, thana or district
  // name. Enumerator-assigned branch (applyEnumeratorBankSelection)
  // is authoritative when present. No unique match = no guess.
  async function ensureBranchInClick(vmHead, allVms, headTarget, payloadHead, branchOpts) {
    const bOpts = branchOpts || {};
    const branchDeadline = Date.now()
      + fcTimeoutMs('__FC_BRANCH_TIMEOUT_MS__', 10000, 100);
    const branchStopCheck = () => {
      try { return !!(bOpts.stopToken && bOpts.stopToken.stopped)
        || (typeof bOpts.stopCheck === 'function' && bOpts.stopCheck()); }
      catch (_) { return false; }
    };
    const raceBranch = (factory, label) => fcBoundedPromise(factory,
      Math.max(1, branchDeadline - Date.now()), label,
      { stopCheck: branchStopCheck });
    const h = payloadHead || {};
    const accountType = Number(!isEmptyModelVal(headTarget&&headTarget.account_type)&&Number(headTarget.account_type)!==0?headTarget.account_type:(h.account_type??0));
    if (accountType !== 1) return { needed: false, filled: true };
    const desired = branchDesiredFromPayload(h);
    const current = headTarget ? headTarget.branch_name : undefined;
    if (!isEmptyModelVal(current) && String(current).trim() !== '0') {
      syncSingleBranch(vmHead, headTarget, desired);
      const mismatch=desired.id&&String(current)!==String(desired.id); if(mismatch)return{needed:true,filled:false,mismatch:true}; if(!desired.id&&!desired.explicitName)return{needed:true,filled:true};
    }
    const owners = [];
    for (const v of [vmHead, ...(allVms || [])]) {
      if (v && !owners.includes(v) && (typeof v.getBranches === 'function'
        || typeof v.applyEnumeratorBankSelection === 'function'
        || typeof v.loadPaymentProcessors === 'function'
        || Array.isArray(v.branches) || Array.isArray(v.branchs))) owners.push(v);
    }
    const bankId = (headTarget && headTarget.bank_name) ?? h.bank_name_id;
    // Bank division/district derive from panel/address when blank,
    // so getBranches(bank) is scoped to the right district.
    if (headTarget) {
      const divId = h.bank_division_id || h.address_division_id
        || h.permanent_address_division_id;
      const distId = h.bank_district_id || h.address_district_id
        || h.permanent_address_district_id;
      if (divId && isEmptyModelVal(headTarget.bank_division_id)) {
        setReactive(vmHead, headTarget, 'bank_division_id', divId);
      }
      if (distId && isEmptyModelVal(headTarget.bank_district_id)) {
        setReactive(vmHead, headTarget, 'bank_district_id', distId);
      }
      for (const owner of owners) {
        try {
          if (headTarget.bank_division_id
              && typeof owner.onChangeDivisionBank === 'function') {
            await raceBranch(() => owner.onChangeDivisionBank(headTarget.bank_division_id), 'Bank division load');
            if (distId && isEmptyModelVal(headTarget.bank_district_id)) {
              setReactive(vmHead, headTarget, 'bank_district_id', distId);
            }
          }
        } catch (_) {}
      }
    }
    for (const owner of owners) {
      try {
        if (typeof owner.applyEnumeratorBankSelection === 'function'
            && (owner.isEnumeratorBankAssigned
              || (owner.currentUser && owner.currentUser.bank_id))) {
          await raceBranch(() => owner.applyEnumeratorBankSelection({ preserveBranch: true }), 'Enumerator bank load');
        }
      } catch (_) {}
      try {
        if (bankId && typeof owner.getBranches === 'function') await raceBranch(() => owner.getBranches(bankId), 'Bank branch load');
      } catch (_) {}
    }
    for (let w = 0; w < 10; w++) {
      if (branchStopCheck() || Date.now() >= branchDeadline) break;
      let vh = vmHead, ht = headTarget;
      try {
        const fresh = getVueNodes();
        if (fresh.vmHead) vh = fresh.vmHead;
        ht = getHeadTargetObj(vh) || headTarget;
      } catch (_) {}
      syncSingleBranch(vh, ht, desired);
      const now = ht ? ht.branch_name : undefined;
      if (!isEmptyModelVal(now) && String(now).trim() !== '0') {
        return { needed: true, filled: true };
      }
      // Options may be on the owner model before the select mounts.
      for (const owner of owners) {
        const list = (owner.branches || owner.branchs
          || (owner.currentUser && owner.currentUser.bank_branches) || [])
          .filter(it => it && typeof it === 'object'
            ? (it.id ?? it.value) !== undefined && String(it.id ?? it.value).trim() !== ''
            : String(it ?? '').trim() !== '');
        if (Array.isArray(list) && list.length && ht) {
          const idOf = (it) => (it && typeof it === 'object') ? (it.id ?? it.value) : it;
          let pick = desired.id?list.find(it => String(idOf(it)) === String(desired.id ?? '')):null; const explicitB=!!(desired.id||desired.explicitName); if(desired.id&&!pick)pick=null; else { if (!pick && !explicitB && list.length === 1) pick = list[0]; desired.names=desired.explicitName?[desired.explicitName]:(desired.fallbackNames||[]); if (!pick && desired.names.length) {
            const norm = (v) => String(v || '').toLowerCase()
              .replace(/branch|শাখা|bank|ব্যাংক|[-–—_.,()]/g, ' ')
              .replace(/\s+/g, ' ').trim();
            const labelOf = (it) => norm(typeof it === 'object'
              ? (it.name_bn || it.name_en || it.name || it.text || it.label || '') : it);
            for (const rawName of desired.names) {
              const want = norm(rawName);
              if (!want) continue;
              let hits = list.filter(it => labelOf(it) === want);
              if (!hits.length) hits = list.filter(it => labelOf(it)
                && (labelOf(it).includes(want) || want.includes(labelOf(it))));
              if (hits.length === 1) { pick = hits[0]; break; }
              if (hits.length !== 1) break;
            }
          }
          } const pickId = pick ? idOf(pick) : null;
          if (pickId !== undefined && pickId !== null && String(pickId).trim() !== '') {
            setReactive(vh, ht, 'branch_name', pickId);
            syncSingleBranch(vh, ht, desired);
            return { needed: true, filled: true };
          }
        }
      }
      if (w < 9) await fcBoundedPromise(() => new Promise(r => setTimeout(r, 400)), Math.max(1, branchDeadline - Date.now()), 'Bank branch options wait', { stopCheck: branchStopCheck }).catch(() => {});
    }
    return { needed: true, filled: false };
  }

  // Background watcher: the site can null branch_name seconds after
  // autofill (payment-processors reload / enumerator-bank apply).
  // Re-apply the single-branch pick whenever it is empty again, until
  // the value sticks for 3 checks in a row or 30s pass. Never touches
  // anything when the branch list has more than one option, and never
  // overwrites a value the user picked.
  // "তথ্য সংগ্রহের ঠিকানা একই হলে ক্লিক করুন" — checking it runs the
  // site's copySameAsPermanent(), copying addressForm.permanent_* into
  // the collection address fields, AND it sets the sameAsPermanent
  // flag the submit sends as same_as_permanent (1/0). It is a
  // checkbox, not an option field: click it AT MOST ONCE per autofill
  // run, and only when it is unchecked. Two cases, both mirroring
  // the site's own rules (app.ea9222ad):
  //   (A) The collection address is empty and the permanent address
  //       has something to copy — click to copy permanent ->
  //       collection. Never overwrites an entered (different)
  //       collection address.
  //   (B) BOTH sides are complete and identical — the site's own
  //       draft load checks the box in exactly this case
  //       (sameAsPermanent = addressSideIsComplete("permanent_") &&
  //       addressSideIsComplete("") && addressSidesMatch()). The
  //       copy is then a no-op, but the FLAG is what matters: after
  //       Auto-Fill fills both sides with the same address, the box
  //       otherwise stays unchecked and the submit records
  //       same_as_permanent: 0 even though the addresses match.
  //       The match gate means a different permanent address is
  //       never copied over the collection address.
  // Clicking the real input fires the site's own change handler,
  // including its cascade reloads.
  let sameAsPermanentClickedThisRun = false;
  let sameClickedForAf = null;
  let fcPanelAddressSame = false;
  let fcAddressManualUntickAf = null;
  let fcAddressManualUntickAt = 0;
  let fcAddressManualUntickKey = '';
  let fcAddressOwnClickUntil = 0;
  // The site's addressSidesMatch() pairs, in its order.
  const ADDRESS_SIDE_PAIRS = [
    ['permanent_division_id', 'division_id'],
    ['permanent_district_id', 'district_id'],
    ['permanent_location_type', 'location_type'],
    ['permanent_sub_location_type', 'sub_location_type'],
    ['permanent_thana_id', 'thana_id'],
    ['permanent_union_id', 'union_id'],
    ['permanent_pouro_id', 'pouro_id'],
    ['permanent_city_id', 'city_id'],
    ['permanent_city_thana_id', 'city_thana_id'],
    ['permanent_district_pouro_id', 'district_pouro_id'],
    ['permanent_ward_id_city', 'ward_id_city'],
    ['permanent_ward_id_union', 'ward_id_union'],
    ['permanent_ward_id_pouro', 'ward_id_pouro'],
    ['permanent_ward_id_dist', 'ward_id_dist'],
    ['permanent_post_code', 'post_code'],
    ['permanent_address', 'address'],
  ];
  // The site's addressSideIsComplete(prefix): division + district +
  // location_type + the ward id for that location type (dist ->
  // ward_id_dist, city -> ward_id_city, union + sub 2 ->
  // ward_id_union, union + sub 1 -> ward_id_pouro) + address text.
  function addressSideIsComplete(af, prefix) {
    const a = Number(af[prefix + 'location_type']);
    let ward = null;
    if (a === 1) ward = af[prefix + 'ward_id_dist'];
    else if (a === 3) ward = af[prefix + 'ward_id_city'];
    else if (a === 2 && Number(af[prefix + 'sub_location_type']) === 2) ward = af[prefix + 'ward_id_union'];
    else if (a === 2 && Number(af[prefix + 'sub_location_type']) === 1) ward = af[prefix + 'ward_id_pouro'];
    return !!(af[prefix + 'division_id'] && af[prefix + 'district_id'] && a && ward && af[prefix + 'address']);
  }
  function addressSidesMatch(af) {
    return ADDRESS_SIDE_PAIRS.every(([p, c]) => String(af[p] ?? '') === String(af[c] ?? ''));
  }
  // (v132) Panel present=permanent: permanent fields absent or
  // equal to present counterparts. Any differing permanent value
  // means do not click (never copy over a different address).
  function panelAddressSame(payload) {
    const h = (payload && payload.head) || {};
    const defs = (payload && payload.form_defaults) || {};
    const norm = (v) => String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ')
      .replace(/[০-৯]/g, (c) => '০১২৩৪৫৬৭৮৯'.indexOf(c));
    const pairs = [
      ['address_division_id', 'permanent_address_division_id'],
      ['address_district_id', 'permanent_address_district_id'],
      ['address_thana_id', 'permanent_address_thana_id'],
      ['address_union_id', 'permanent_address_union_id'],
      ['address_pouro_id', 'permanent_address_pouro_id'],
      ['address_city_id', 'permanent_address_city_id'],
      ['address_city_thana_id', 'permanent_address_city_thana_id'],
      ['address_district_pouro_id', 'permanent_address_district_pouro_id'],
      ['address_ward_id', 'permanent_address_ward_id'],
      ['address_ward_key', 'permanent_address_ward_key'],
      ['address_location_type_id', 'permanent_address_location_type_id'],
      ['address_sub_location_type_id', 'permanent_address_sub_location_type_id'],
      ['address_text', 'permanent_address_text'],
      ['address_post_code', 'permanent_address_post_code'],
      ['address_division_name', 'permanent_address_division_name'],
      ['address_district_name', 'permanent_address_district_name'],
      ['address_thana_name', 'permanent_address_thana_name'],
      ['address_union_name', 'permanent_address_union_name'],
      ['address_pouro_name', 'permanent_address_pouro_name'],
      ['address_city_name', 'permanent_address_city_name'],
      ['address_city_thana_name', 'permanent_address_city_thana_name'],
      ['address_ward_name', 'permanent_address_ward_name'],
      ['address_ward_no', 'permanent_address_ward_no'],
    ];
    let present = false, permanent = false, differ = false;
    for (const [a, b] of pairs) {
      const av = h[a], bv = h[b];
      if (!isEmptyModelVal(av) && String(av).trim() !== '') present = true;
      if (!isEmptyModelVal(bv) && String(bv).trim() !== '') permanent = true;
      if (!isEmptyModelVal(av) && !isEmptyModelVal(bv) && norm(av) !== norm(bv)) differ = true;
    }
    const defEvidence = [defs.village, defs.post_code, defs.ward_no]
      .some((v) => v !== undefined && v !== null && String(v).trim() !== '');
    const flagRaw = h.same_as_permanent ?? h.sameAsPermanent ?? h.is_same_address
      ?? h.address_same ?? defs.same_as_permanent ?? defs.sameAsPermanent;
    const flag = (typeof flagRaw === 'string') ? flagRaw.trim().toLowerCase() : flagRaw;
    if (flag === false || flag === 0 || flag === '0' || flag === 'false' || flag === 'no') return false;
    if (differ) return false; // never copy over a differing side
    if (flag === true || flag === 1 || flag === '1' || flag === 'true' || flag === 'yes') {
      return present || permanent || defEvidence;
    }
    // Present-only / permanent-only / defaults-only: fill BOTH
    // sides from the same values, then tick (blank ward/village
    // is validation only). No address evidence = no tick.
    return present || permanent || defEvidence;
  }
  function panelAddressExplicitSameFlag(payload) {
    const h = (payload && payload.head) || {};
    const defs = (payload && payload.form_defaults) || {};
    const raw = h.same_as_permanent ?? h.sameAsPermanent ?? h.is_same_address
      ?? h.address_same ?? defs.same_as_permanent ?? defs.sameAsPermanent;
    const flag = (typeof raw === 'string') ? raw.trim().toLowerCase() : raw;
    if (flag === false || flag === 0 || flag === '0' || flag === 'false' || flag === 'no') return false;
    if (flag === true || flag === 1 || flag === '1' || flag === 'true' || flag === 'yes') return true;
    return null;
  }
  function fcFillBothAddressSides(owner, af, allowCross) {
    if (allowCross === false) return false; // differing/explicit0: no cross-fill
    let healed = false;
    for (const [perm, coll] of ADDRESS_SIDE_PAIRS) {
      if (isEmptyModelVal(af[coll]) && !isEmptyModelVal(af[perm])) {
        setReactive(owner, af, coll, af[perm]); healed = true;
      }
      if (isEmptyModelVal(af[perm]) && !isEmptyModelVal(af[coll])) {
        setReactive(owner, af, perm, af[coll]); healed = true;
      }
    }
    return healed;
  }
  function fcAddressLiveOwner(allVms, boxWrap) {
    const cands = (allVms || []).filter((v) => v && v.addressForm
      && (!v.$el || v.$el.isConnected !== false));
    if (!cands.length) return null;
    if (boxWrap) {
      // Checkbox owner same live form: when containment is
      // provable, only the owner containing this checkbox counts.
      const containing = cands.filter((v) => v.$el
        && typeof v.$el.contains === 'function' && v.$el.contains(boxWrap));
      if (containing.length) {
        return containing.find((v) => 'sameAsPermanent' in v) || containing[0];
      }
      const provable = cands.some((v) => v.$el
        && typeof v.$el.contains === 'function');
      if (provable && boxWrap.isConnected !== false) return null;
    }
    return cands.find((v) => 'sameAsPermanent' in v) || cands[0] || null;
  }
  function fcAddressTickChecked(owner, boxWrap) {
    // No stale OR: the real input is authoritative when present;
    // a stale VM/owner true cannot mask an unchecked input.
    const truthy = (v) => v === true || v === 1 || v === '1';
    if (!boxWrap) return !!(owner && truthy(owner.sameAsPermanent));
    const inp = boxWrap.querySelector
      ? boxWrap.querySelector('input[type="checkbox"]') : null;
    if (inp) return inp.checked === true;
    const vInst = getActiveVm(boxWrap);
    if (vInst && vInst.internalValue !== undefined) return truthy(vInst.internalValue);
    if (vInst && vInst.lazyValue !== undefined) return truthy(vInst.lazyValue);
    return !!(owner && truthy(owner.sameAsPermanent));
  }
  function fcAddressManualUntickActive(payload, af) {
    if (Date.now() - fcAddressManualUntickAt >= 1800000) return false;
    if (fcAddressManualUntickAf && af && fcAddressManualUntickAf === af) return true;
    const id = payload ? fcPayloadHeadId(payload) : '';
    const key = id ? (id + '|' + (isHalnagadUpdatePath() ? 'halnagad' : 'normal')) : '';
    return !!(key && fcAddressManualUntickKey && key === fcAddressManualUntickKey);
  }
  function fcApplyPanelAddressBothSides(owner, af, payload) {
    // Panel-same authoritative stale side (explicit fill only):
    // panel values overwrite a stale differing live side on BOTH.
    const h = (payload && payload.head) || {};
    const defs = (payload && payload.form_defaults) || {};
    const map = [
      ['division_id', h.address_division_id ?? h.permanent_address_division_id],
      ['district_id', h.address_district_id ?? h.permanent_address_district_id],
      ['thana_id', h.address_thana_id ?? h.permanent_address_thana_id],
      ['union_id', h.address_union_id ?? h.permanent_address_union_id],
      ['pouro_id', h.address_pouro_id ?? h.permanent_address_pouro_id],
      ['city_id', h.address_city_id ?? h.permanent_address_city_id],
      ['city_thana_id', h.address_city_thana_id ?? h.permanent_address_city_thana_id],
      ['district_pouro_id', h.address_district_pouro_id ?? h.permanent_address_district_pouro_id],
      ['location_type', h.address_location_type_id ?? h.permanent_address_location_type_id],
      ['sub_location_type', h.address_sub_location_type_id ?? h.permanent_address_sub_location_type_id],
      ['post_code', h.address_post_code ?? h.permanent_address_post_code ?? defs.post_code],
      ['address', h.address_text ?? h.permanent_address_text ?? defs.village],
      ['mobile', h.mobile_number ?? h.mobile],
    ];
    const wardKey = h.address_ward_key || h.permanent_address_ward_key || '';
    const wardId = h.address_ward_id ?? h.permanent_address_ward_id;
    if (wardKey && wardId !== undefined && wardId !== null && wardId !== '') {
      map.push([String(wardKey).replace(/^permanent_/, ''), wardId]);
    }
    let changed = false;
    for (const [k, v] of map) {
      if (v === undefined || v === null || String(v).trim() === '') continue;
      for (const key of [k, 'permanent_' + k]) {
        if (key in af && String(af[key] ?? '') !== String(v)) {
          setReactive(owner, af, key, v); changed = true;
        }
      }
    }
    return changed;
  }
  function fcFindSameAddressBox() {
    let boxWrap = null;
    try {
      document.querySelectorAll('.v-input').forEach(wrap => {
        if (boxWrap || (wrap.closest && wrap.closest('#fc-floating-root'))) return;
        if (wrap.isConnected === false) return;
        if (/তথ্য সংগ্রহের ঠিকানা একই|information collection address is the same/i.test(wrap.textContent || '')) boxWrap = wrap;
      });
    } catch (_) {}
    return boxWrap;
  }
  async function fcWaitAddressCascadeSettle(allVms, payload) {
    // post-click cascade settle verify: website copy/cascade
    // reloads are async; sequential save must wait until the
    // address model + tick are stable and both sides match.
    const panelSame = payload ? panelAddressSame(payload) : fcPanelAddressSame;
    if (!panelSame) return true;
    let lastSig = '', stable = 0, seenOwner = false;
    for (let i = 0; i < 24; i++) {
      if (!fcInjectorAlive()) return false;
      let vms = allVms;
      try {
        const fresh = getVueNodes();
        if (fresh.allVms && fresh.allVms.length) vms = fresh.allVms;
      } catch (_) {}
      const owner = fcAddressLiveOwner(vms, null);
      if (!owner) return !seenOwner; // no address form mounted: nothing to verify
      seenOwner = true;
      const af = owner.addressForm;
      // (v138) Generic saving/isSaving is not cascade-busy:
      // it can stay true after the destination tab merged
      // (saving-only settle grace), and counting it here made
      // the address tab stop after a successful grace fill.
      // Location/address/loading flags still block.
      const busy = !!(owner.loading
        || owner.isLoading || owner.addressLoading || owner.locationLoading
        || owner.contactLocationLoading || owner.permanentLocationLoading
        || owner.suppressLocationUiHandlers);
      if (!busy) {
        fcFillBothAddressSides(owner, af, true);
        const boxPre = fcFindSameAddressBox();
        if (!fcAddressManualUntickActive(payload, af)
            && (owner.sameAsPermanent !== true
              || (boxPre && !fcAddressTickChecked(owner, boxPre)))) {
          // Reverify/re-click tick after /show incomplete
          // hydration unchecks it (stale owner flag is not proof).
          try { syncSameAsPermanent(vms, payload); } catch (_) {}
        }
      }
      const sig = ADDRESS_SIDE_PAIRS.map(([a, b]) =>
        String(af[a] ?? '') + '=' + String(af[b] ?? '')).join('|')
        + '|' + (owner.sameAsPermanent === true ? '1' : '0')
        + '|' + (busy ? 'busy' : 'quiet');
      const boxNow = fcFindSameAddressBox();
      const tickOk = !boxNow
        || (owner.sameAsPermanent === true && fcAddressTickChecked(owner, boxNow));
      if (!busy && tickOk && addressSidesMatch(af) && sig === lastSig) {
        stable++;
        if (stable >= 2) return true;
      } else stable = 0;
      lastSig = sig;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  }
  function syncSameAsPermanent(allVms, payload, syncOpts) {
    const explicit = !!(syncOpts && syncOpts.explicit);
    const panelSame = payload ? panelAddressSame(payload) : fcPanelAddressSame;
    const explicitFlag = payload ? panelAddressExplicitSameFlag(payload) : null;
    if (explicit) {
      sameAsPermanentClickedThisRun = false;
      sameClickedForAf = null;
      fcAddressManualUntickAf = null;
      fcAddressManualUntickAt = 0;
      fcAddressManualUntickKey = '';
    }
    syncSameAsPermanent.needsRetry = false;
    syncSameAsPermanent.checkedVerified = false;
    const boxWrap = fcFindSameAddressBox();
    const owner = fcAddressLiveOwner(allVms, boxWrap);
    const af = owner ? owner.addressForm : null;
    if (!af) { syncSameAsPermanent.needsRetry = panelSame; return false; }
    const clearTickFlag = () => {
      let changed = false;
      if (owner.sameAsPermanent === true) {
        try { owner.sameAsPermanent = false; } catch (_) {} changed = true;
      }
      if (boxWrap) {
        const vi = getActiveVm(boxWrap);
        if (vi) { try { vi.internalValue = false; vi.lazyValue = false; } catch (_) {} }
        const ii = boxWrap.querySelector
          ? boxWrap.querySelector('input[type="checkbox"]') : null;
        if (ii && ii.checked) { try { ii.checked = false; } catch (_) {} changed = true; }
      }
      return changed;
    };
    if (explicit && panelSame && explicitFlag === true) fcApplyPanelAddressBothSides(owner, af, payload);
    // Both-fill even checkbox absent: checkbox may mount late,
    // but both address sides must already hold the values.
    // Absent/late/disabled is retryable, never verified.
    if (!boxWrap) {
      if (explicitFlag === false || !panelSame) return clearTickFlag();
      syncSameAsPermanent.needsRetry = true;
      return fcFillBothAddressSides(owner, af, true);
    }
    const vInst = getActiveVm(boxWrap);
    const inp = boxWrap.querySelector
      ? boxWrap.querySelector('input[type="checkbox"]') : null;
    if (!vInst || vInst.disabled || vInst.readonly || (inp && inp.disabled)) {
      if (explicitFlag === false || !panelSame) return clearTickFlag();
      syncSameAsPermanent.needsRetry = true;
      return fcFillBothAddressSides(owner, af, true);
    }
    const checked = fcAddressTickChecked(owner, boxWrap);
    // Tick reset on the same addressForm object (/show reuse):
    // lone same-tick signal must heal, click-once must not block.
    if (sameAsPermanentClickedThisRun && sameClickedForAf === af && !explicit) {
      if (checked) return false;
      sameAsPermanentClickedThisRun = false;
      sameClickedForAf = null;
    }
    // explicit same=0 absolute: fill both, never tick merely
    // because values match; clear a stale checked flag without
    // clicking (a click would run the copy cascade).
    if (explicitFlag === false || !panelSame) {
      // Differing/explicit0: no cross-fill contamination.
      return clearTickFlag();
    }
    // Manual untick stale VM: a stale checked VM/DOM signal must
    // not reverse the user's untick in background healing.
    if (!explicit && fcAddressManualUntickActive(payload, af)) {
      return false;
    }
    const sidesConflict0 = ADDRESS_SIDE_PAIRS.some(([perm, coll]) =>
      !isEmptyModelVal(af[perm]) && !isEmptyModelVal(af[coll])
      && String(af[perm]).trim() !== String(af[coll]).trim());
    if (checked && sidesConflict0 && !explicit) {
      // Checked conflict before force: background never forces
      // tick/values over a differing manual side.
      syncSameAsPermanent.needsRetry = true;
      return false;
    }
    if (checked) {
      // Checked healing only panel-same (above): reconcile
      // DOM/model/flag without a click and fill both sides.
      try { owner.sameAsPermanent = true; } catch (_) {}
      try { vInst.internalValue = true; vInst.lazyValue = true; } catch (_) {}
      if (inp) { try { inp.checked = true; } catch (_) {} }
      const healed = fcFillBothAddressSides(owner, af, true);
      syncSameAsPermanent.checkedVerified = true;
      sameAsPermanentClickedThisRun = true;
      sameClickedForAf = af;
      return healed || owner.sameAsPermanent !== true;
    }
    const sidesConflict = ADDRESS_SIDE_PAIRS.some(([perm, coll]) =>
      !isEmptyModelVal(af[perm]) && !isEmptyModelVal(af[coll])
      && String(af[perm]).trim() !== String(af[coll]).trim());
    // Fill BOTH sides first, then click tick even if same.
    const healed = fcFillBothAddressSides(owner, af, true);
    if (sidesConflict && !explicit) {
      syncSameAsPermanent.needsRetry = true;
      return healed;
    }
    if (sidesConflict && explicit) {
      // Panel-same authoritative: stale side already overwritten
      // from panel above; remaining conflict is a real differing
      // pair with no panel value — do not tick over it.
      if (ADDRESS_SIDE_PAIRS.some(([perm, coll]) =>
        !isEmptyModelVal(af[perm]) && !isEmptyModelVal(af[coll])
        && String(af[perm]).trim() !== String(af[coll]).trim())) {
        syncSameAsPermanent.needsRetry = true;
        return healed;
      }
    }
    const anyFilled = ADDRESS_SIDE_PAIRS.some(([perm, coll]) =>
      !isEmptyModelVal(af[perm]) || !isEmptyModelVal(af[coll]));
    if (!anyFilled) return healed;
    if (inp && !inp.disabled) {
      sameAsPermanentClickedThisRun = true;
      sameClickedForAf = af;
      fcAddressOwnClickUntil = Date.now() + 1000;
      inp.click();
      fcFillBothAddressSides(owner, af, true);
      if (fcAddressTickChecked(owner, boxWrap) || addressSidesMatch(af)) {
        syncSameAsPermanent.checkedVerified = true;
        try { owner.sameAsPermanent = true; } catch (_) {}
        try { vInst.internalValue = true; vInst.lazyValue = true; } catch (_) {}
        if (inp) { try { inp.checked = true; } catch (_) {} }
      }
      return true;
    }
    syncSameAsPermanent.needsRetry = true;
    return healed;
  }
  function installAddressManualUntickGuard() {
    if (typeof document === 'undefined' || !document.addEventListener) return;
    const handler = (event) => {
      if (!fcInjectorAlive() || Date.now() < fcAddressOwnClickUntil) return;
      const t = event && event.target;
      if (!t || (t.closest && t.closest('#fc-floating-root,#fc-helper-root'))) return;
      const wrap = t.closest ? t.closest('.v-input') : null;
      if (!wrap || !/তথ্য সংগ্রহের ঠিকানা একই|information collection address is the same/i.test(wrap.textContent || '')) return;
      setTimeout(() => {
        if (!fcInjectorAlive()) return;
        try {
          const nodes = getVueNodes();
          const owner = fcAddressLiveOwner(nodes.allVms, wrap);
          if (!owner) return;
          if (fcAddressTickChecked(owner, wrap)) {
            fcAddressManualUntickAf = null;
            fcAddressManualUntickAt = 0;
            fcAddressManualUntickKey = '';
          } else {
            fcAddressManualUntickAf = owner.addressForm;
            fcAddressManualUntickAt = Date.now();
            try {
              const liveIds = fcLiveIdentityState(nodes.allVms, '').ids || [];
              const lid = liveIds[0] || '';
              fcAddressManualUntickKey = lid
                ? (lid + '|' + (isHalnagadUpdatePath() ? 'halnagad' : 'normal')) : '';
            } catch (_) { fcAddressManualUntickKey = ''; }
            sameAsPermanentClickedThisRun = false;
            sameClickedForAf = null;
          }
        } catch (_) {}
      }, 50);
    };
    document.addEventListener('click', handler, true);
    fcInjectorListeners.push(['__document_click__', handler, true]);
  }
  installAddressManualUntickGuard();
  // Watcher timers from the current run. A second click must cancel
  // the previous run's watchers first — otherwise each click adds
  // another watcher set and an already-filled form keeps refilling.
  const activeWatchTimers = new Set();
  function registerWatchTimer(t) { activeWatchTimers.add(t); return t; }
  // Watchers pause while the tab is hidden (v89): no work, and the
  // hidden span does not eat the watch window.
  function watcherHidden() {
    try { return typeof document !== 'undefined' && !!document.hidden; } catch (_) { return false; }
  }
  function clearActiveWatchTimers() {
    for (const t of activeWatchTimers) { try { clearInterval(t); } catch (_) {} }
    activeWatchTimers.clear();
    // (v106) Generation-scope settle wakes: stale watcher closures
    // from earlier Auto-Fills must not all tick on one Submit
    // settle. New watchers re-register after this clear.
    try { siteSavingGateState.wakeCallbacks.clear(); } catch (_) {}
  }
  // (v132) Route/form-kind arm gate. SPA navigation (auto-Yes or
  // manual Yes) fires no pagehide, so payload-carrying watcher
  // closures from the normal form used to survive, re-scan, bind
  // to the halnagad VM and push JSON bank/programme/photo/cash/
  // address data before any explicit halnagad Auto-Fill. Every
  // background path now captures an epoch + form kind at arm and
  // self-disarms when the route kind flips. The halnagad watcher
  // additionally requires an explicit halnagad arm (sequence
  // entry, or a manual halnagad save adopting a handed record);
  // a handed record alone never re-arms it.
  let fcWatcherEpoch = 0;
  let fcHalnagadExplicitArm = null; // {id, at, source}
  let fcActiveWatcherBinding = null;
  function fcPayloadHeadId(payload) {
    const h = (payload && payload.head) || {};
    return String(h.nid || h.nid_or_brn || h.brn_id || h.verification_number || '').replace(/\D+/g, '');
  }
  const FC_HALNAGAD_PERSONAL_KEYS = new Set([
    'name_bn','name_en','father_name_bn','father_name_en',
    'mother_name_bn','mother_name_en','marital_status','maritial_status_id',
    'religion','religion_id','nationality','date_of_birth','dob',
    'gender','gender_id','sex','spouse_name_bn','spouse_name_en',
    'identification_mark','email','verification_type','verification_number',
    'nid','brn_id','nid_or_brn','mobile_operator','mobile_operator_id'
  ]);
  function fcIsHalnagadPersonalKey(k){return FC_HALNAGAD_PERSONAL_KEYS.has(String(k||''));}
  function fcHalnagadHusband(payload){
    const members=(payload&&Array.isArray(payload.family_members))?payload.family_members:[];
    return members.find(m=>m&&(m.relation==='Husband'||m.relationship==='Husband'
      ||Number(m.relationship_id||m.relation_id)===159))||null;
  }
  function fcFilterHalnagadHeadCorrections(correctionsHead,payload){
    if(!correctionsHead||typeof correctionsHead!=='object')return correctionsHead;
    const husband=fcHalnagadHusband(payload);
    const out={};
    for(const [k,v] of Object.entries(correctionsHead)){
      // Halnagad Personal Info absolute: mobile, plus spouse name
      // only if husband exists. Other personal corrections held.
      if(fcIsHalnagadPersonalKey(k)
        &&!(husband&&(k==='spouse_name_bn'||k==='spouse_name_en')))continue;
      out[k]=v;
    }
    return out;
  }
  function fcPanelMobile(payload){
    const h=(payload&&payload.head)||{};
    const corr=(payload&&payload.corrections&&payload.corrections.head)||{};
    return toEnDigits(String(corr.mobile_number||h.mobile_number||h.mobile||'')).replace(/\D+/g,'');
  }
  function fcIsMarriedSelected(vm, allVms){
    for(const v of [vm,...(allVms||[])]){
      if(!v||(v.$el&&v.$el.isConnected===false))continue;
      if('isMarriedSelected' in v){
        try{return typeof v.isMarriedSelected==='function'
          ? !!v.isMarriedSelected() : !!v.isMarriedSelected;}catch(_){return false;}
      }
    }
    const form=(vm&&vm.form)||{};
    return Number(form.marital_status)===101;
  }
  function fcApplyHalnagadMobileOnly(payload, vm, allVms, opts){
    const mob=fcPanelMobile(payload);
    const explicit=!!(opts&&opts.explicit);
    let changed=false;
    const targets=[];
    const seen=new Set();
    for(const v of [vm,...(allVms||[])]){
      if(!v||seen.has(v))continue;seen.add(v);
      if(v.$el&&v.$el.isConnected===false)continue;
      // Personal writes only live form.mobile/spouse_name_bn/en:
      // never data.* or member row (website save reads form only).
      if(v.form&&typeof v.form==='object')targets.push([v,v.form,'mobile']);
    }
    if(mob){
      for(const [owner,obj,key] of targets){
        const cur=toEnDigits(String(obj[key]||'')).replace(/\D+/g,'');
        if(explicit||!cur){
          if(cur!==mob){setReactive(owner,obj,key,mob);changed=true;}
        }
      }
    }
    let spouseChanged=false;
    const husband=fcHalnagadHusband(payload);
    const marriedSelected=fcIsMarriedSelected(vm,allVms);
    const spouseBlocked=!!(husband&&!marriedSelected);
    if(husband&&marriedSelected){
      const head=(payload&&payload.head)||{};
      const corr=(payload&&payload.corrections&&payload.corrections.head)||{};
      const spousePairs=[
        ['spouse_name_bn',corr.spouse_name_bn||head.spouse_name_bn||husband.name_bn],
        ['spouse_name_en',corr.spouse_name_en||head.spouse_name_en||husband.name_en]
      ];
      for(const [owner,obj] of targets.map(t=>[t[0],t[1]])){
        for(const [key,val] of spousePairs){
          if(!(key in obj)||!hasTextVal(val))continue;
          const cur=String(obj[key]||'').trim();
          if((explicit||!cur)&&cur!==String(val).trim()){
            setReactive(owner,obj,key,String(val).trim());
            spouseChanged=true;changed=true;
          }
        }
      }
    }
    return {changed,mobile:mob,spouseChanged,hasHusband:!!husband,marriedSelected,spouseBlocked,personalMobileOnly:true};
  }
  function fcIdsMatch(a, b) {
    const x = String(a || '').replace(/\D+/g, '');
    const y = String(b || '').replace(/\D+/g, '');
    if (!x || !y) return false;
    if (x === y) return true;
    // Suffix match ONLY for 13-digit NID vs 17-digit birth-year
    // prefixed form. 10-digit and BRN require exact match.
    const pair = x.length < y.length ? [x, y] : [y, x];
    return pair[0].length === 13 && pair[1].length === 17
      && /^(19|20)/.test(pair[1]) && pair[1].slice(-13) === pair[0];
  }
  function fcLiveIdentityState(vms, expectedId) {
    // scan all VMs for identity mismatch: do not stop at the
    // first matching ID if another live VM is a different person.
    // blank live identity fails closed when an identity is expected.
    const expected = String(expectedId || '').replace(/\D+/g, '');
    const ids = [];
    for (const v of (vms || [])) {
      if (!v || (v.$el && v.$el.isConnected === false)) continue;
      const row0 = Array.isArray(v.familyMembers) ? v.familyMembers[0] : null;
      const candidates = [
        v.form && (v.form.verification_number || v.form.nid || v.form.brn_id || v.form.nid_or_brn),
        v.data && (v.data.verification_number || v.data.nid || v.data.brn_id || v.data.nid_or_brn),
        v.beneficiary && (v.beneficiary.verification_number || v.beneficiary.nid
          || v.beneficiary.brn_id || v.beneficiary.nid_or_brn),
        row0 && (row0.verification_number || row0.nid || row0.brn_id || row0.nid_or_brn),
        v.verification_number || v.nid || v.brn_id || v.nid_or_brn,
      ];
      for (const c of candidates) {
        const id = String(c || '').replace(/\D+/g, '');
        if (id.length >= 10 && !ids.includes(id)) ids.push(id);
      }
    }
    if (!expected) return { status: ids.length ? 'present' : 'blank', ids, matched: false };
    if (ids.some((id) => !fcIdsMatch(expected, id))) {
      return { status: 'mismatch', ids, matched: false };
    }
    if (ids.some((id) => fcIdsMatch(expected, id))) {
      return { status: 'match', ids, matched: true };
    }
    return { status: 'blank', ids, matched: false };
  }
  function fcHashString(str) {
    let hash = 0, hash2 = 5381;
    const text = String(str || '');
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
      hash2 = ((hash2 << 5) + hash2 + text.charCodeAt(i)) | 0;
    }
    return hash + ':' + hash2 + ':' + text.length;
  }
  function fcRouteDraftToken() {
    let draftId = '', tokenHash = '';
    try {
      const q = new URLSearchParams(String((typeof location !== 'undefined'
        && location.search) || ''));
      draftId = String(q.get('draft_id') || '');
      const token = String(q.get('token') || '');
      if (token) tokenHash = fcHashString(token);
    } catch (_) {}
    return { draftId, tokenHash };
  }
  function fcFormBinding(payload, kind, vms) {
    const route = fcRouteDraftToken();
    let draftId = route.draftId;
    for (const v of (vms || [])) {
      if (!v || (v.$el && v.$el.isConnected === false)) continue;
      let id = '';
      try { id = (typeof mediaDraftIdValue === 'function' && mediaDraftIdValue(v)) || ''; } catch (_) {}
      id = id || v.editingDraftId || v.draftApplicationBusinessId || '';
      if (id) { draftId = String(id); break; }
    }
    return {
      id: fcPayloadHeadId(payload),
      kind: kind || (fcOnHalnagadForm(vms) ? 'halnagad' : 'normal'),
      epoch: fcWatcherEpoch,
      route: String((typeof location !== 'undefined' && location.pathname) || ''),
      draftId: draftId || '',
      tokenHash: route.tokenHash || '',
      at: Date.now(),
    };
  }
  function fcBindingStillValid(binding, vms, opts) {
    if (!binding) return true;
    if (!fcInjectorAlive()) return false;
    const o = opts || {};
    if (!o.ignoreEpoch && binding.epoch !== undefined
        && binding.epoch !== fcWatcherEpoch) return false;
    const hal = fcOnHalnagadForm(vms);
    if (binding.kind === 'halnagad' && !hal) return false;
    if (binding.kind === 'normal' && hal) return false;
    if (binding.id && Array.isArray(vms)) {
      const live = fcLiveIdentityState(vms, binding.id);
      if (!live.matched) return false; // blank/mismatch fail closed
    }
    const route = fcRouteDraftToken();
    if (binding.tokenHash && route.tokenHash
        && binding.tokenHash !== route.tokenHash) return false;
    if (binding.draftId && Array.isArray(vms)) {
      const now = fcFormBinding({ head: { nid: binding.id } }, binding.kind, vms);
      if (now.draftId && String(now.draftId) !== String(binding.draftId)) return false;
    }
    return true;
  }
  function fcOnHalnagadForm(vms) {
    if (isHalnagadUpdatePath()) return true;
    try {
      const p = String((typeof location !== 'undefined' && location.pathname) || '');
      if (/\/create(?=$|[\/?#])/.test(p)) return false;
    } catch (_) {}
    return (vms || []).some((v) => typeof isHalnagadUpdateVm === 'function' && isHalnagadUpdateVm(v));
  }
  function fcArmHalnagadExplicit(payload, source, vms) {
    const armId = fcPayloadHeadId(payload);
    if (!armId) { fcHalnagadExplicitArm = null; return null; }
    fcHalnagadExplicitArm = { id: armId, at: Date.now(), source: source || 'autofill',
      binding: fcFormBinding(payload, 'halnagad', vms || []) };
    try { window.__FC_HALNAGAD_EXPLICIT_ARM__ = fcHalnagadExplicitArm; } catch (_) {}
    return fcHalnagadExplicitArm;
  }
  function fcHalnagadArmRecord() {
    if (fcHalnagadExplicitArm) {
      if (Date.now() - (fcHalnagadExplicitArm.at || 0) < 1800000) {
        return fcHalnagadExplicitArm;
      }
      fcHalnagadExplicitArm = null;
      try { window.__FC_HALNAGAD_EXPLICIT_ARM__ = null; } catch (_) {}
      return null;
    }
    try {
      const rec = window.__FC_HALNAGAD_EXPLICIT_ARM__;
      if (rec && Date.now() - (rec.at || 0) < 1800000) { fcHalnagadExplicitArm = rec; return rec; }
      if (rec) window.__FC_HALNAGAD_EXPLICIT_ARM__ = null;
    } catch (_) {}
    return null;
  }
  function fcHalnagadWatcherAllowed(payload, vms, binding) {
    const arm = fcHalnagadArmRecord();
    if (!arm || !arm.id) return false;
    if (!fcOnHalnagadForm(vms)) return false;
    const pid = fcPayloadHeadId(payload);
    if (pid && !fcIdsMatch(arm.id, pid)) return false;
    const bind = binding || arm.binding || null;
    if (bind && bind.id && !fcIdsMatch(bind.id, arm.id)) return false;
    if (Array.isArray(vms)) {
      const live = fcLiveIdentityState(vms, arm.id);
      if (!live.matched) return false;
      if (bind && !fcBindingStillValid(bind, vms, { ignoreEpoch: true })) return false;
    }
    return true;
  }
  function fcClearHalnagadCarry() {
    fcHalnagadExplicitArm = null;
    try { window.__FC_HALNAGAD_WATCH__ = null; } catch (_) {}
    try { window.__FC_HALNAGAD_EXPLICIT_ARM__ = null; } catch (_) {}
  }
  // (v133) One-press token: identity + fingerprint + dialog nonce
  // bound; short expiry after dialog Yes / leaving normal route;
  // leaving the halnagad update route after seeing it invalidates.
  let fcHalnagadAutoStart = null;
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
          bySlot.set(slot, { slot, dataHash: fcHashString(data),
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
  function fcPayloadFingerprint(payload) {
    try {
      if (!payload || typeof payload !== 'object') return '';
      const clone = { ...payload };
      delete clone._fcHalnagadAutoStart;
      const normalized = normalizeFingerprintValue(clone, '') || {};
      return fcHashString(JSON.stringify(normalized));
    } catch (_) { return ''; }
  }
  function fcAutoStartDeadline(tok) {
    if (!tok) return 0;
    if (tok.leaveRouteAt) return tok.leaveRouteAt + 300000;
    if (tok.dialogAt) return tok.dialogAt + 300000;
    return (tok.at || 0) + 1800000;
  }
  function fcArmAutoStart(payload, armOpts) {
    const flag = (armOpts && armOpts.flag) || (payload && payload._fcHalnagadAutoStart);
    const flagId = String((flag && flag.id) || '').replace(/\D+/g, '');
    const headId = fcPayloadHeadId(payload) || flagId;
    if (!flagId || !headId || !fcIdsMatch(flagId, headId)) {
      fcHalnagadAutoStart = null;
      try { window.__FC_HALNAGAD_AUTOSTART__ = null; } catch (_) {}
      return null;
    }
    fcHalnagadAutoStart = { id: headId, at: Date.now(), used: false,
      fingerprint: String((flag && flag.fingerprint) || fcPayloadFingerprint(payload)),
      dialogKey: '', dialogAt: 0, leaveRouteAt: 0, seenHalnagad: false,
      stable: 0, stableSig: '', ackTries: 0, lastAskAt: 0, ackNonce: '',
      armOnly: !!(armOpts && armOpts.armOnly) };
    try { window.__FC_HALNAGAD_AUTOSTART__ = fcHalnagadAutoStart; } catch (_) {}
    return fcHalnagadAutoStart;
  }
  function fcAutoStartToken() {
    let tok = fcHalnagadAutoStart;
    if (!tok) {
      try {
        const rec = window.__FC_HALNAGAD_AUTOSTART__;
        if (rec && rec.id && !rec.used) tok = rec;
      } catch (_) {}
    }
    if (!tok || !tok.id || tok.used) return null;
    if (Date.now() > fcAutoStartDeadline(tok)) {
      fcClearAutoStart();
      return null;
    }
    fcHalnagadAutoStart = tok;
    return tok;
  }
  function fcClearAutoStart() {
    fcHalnagadAutoStart = null;
    try { window.__FC_HALNAGAD_AUTOSTART__ = null; } catch (_) {}
  }
  function fcHydrationSignature(vm, liveId) {
    if (!vm) return '';
    const info = (typeof halnagadTabInfo === 'function')
      ? halnagadTabInfo(vm) : { keys: [], idx: -1, key: '' };
    const filled = (obj) => obj && typeof obj === 'object'
      ? Object.values(obj).filter((x) => x !== null && x !== undefined && x !== '').length : 0;
    const prog = vm.halnagadCurrentProgram || vm.currentProgram || null;
    return [
      liveId || '',
      (info.keys || []).join(','),
      info.idx,
      info.key,
      filled(vm.form),
      filled(vm.beneficiary),
      Array.isArray(vm.familyMembers) ? vm.familyMembers.length : 0,
      Array.isArray(vm.familyMembers) && vm.familyMembers[0]
        ? String(vm.familyMembers[0].verification_number
          || vm.familyMembers[0].nid || vm.familyMembers[0].brn_id || '') : '',
      filled(vm.addressForm),
      prog ? String(prog.id || prog.name_en || prog.name_bn || prog.name || '') : '',
      String(vm.halnagadMigrateSource || vm.migrateSource || ''),
      String(vm.draftTabs || vm.draft_tabs || ''),
      String(vm.hasDraft ?? vm.has_draft ?? ''),
      String(vm.lastSavedTab || vm.last_saved_tab || ''),
      Array.isArray(vm.cashUsageRows)
        ? vm.cashUsageRows.map((r) => Number(r && r.amount || 0)).join(',') : '',
      (typeof halnagadBusy === 'function' && halnagadBusy(vm)) ? 'busy' : 'quiet',
    ].join('|');
  }
  function fcNormalWatcherAllowed(epoch, vms, binding) {
    if (epoch !== fcWatcherEpoch || fcOnHalnagadForm(vms)) return false;
    const bind = binding || fcActiveWatcherBinding;
    if (bind && bind.kind === 'normal' && Array.isArray(vms)) {
      return fcBindingStillValid(bind, vms);
    }
    return true;
  }
  // (v121) Cleanup: pagehide stops every watcher (bank/programme/
  // photo/halnagad timers + photo pending records).
  try {
    fcOnWindow('pagehide', () => {
      clearActiveWatchTimers();
      try { photoWatchState.pending.clear(); photoWatchState.timer = null; } catch (_) {}
    });
    // (v124) bfcache restore: pagehide killed the timers, so
    // re-arm the halnagad watcher from handed-over arm data.
    fcOnWindow('pageshow', (ev) => {
      try {
        if (!ev || !ev.persisted) return;
        const handed = window.__FC_HALNAGAD_WATCH__;
        if (handed && handed.payload && handed.explicitArm
            && Date.now() - (handed.at || 0) < 1800000
            && typeof watchHalnagadUpdate === 'function'
            && fcHalnagadWatcherAllowed(handed.payload, getVueNodes().allVms)) {
          watchHalnagadUpdate(handed.payload, handed.targetMemberList || [],
            handed.defs || {}, handed.force, handed.counts, handed.forcePmt);
        }
        const pp = window.__FC_PENDING_PHOTOS__;
        if (pp && pp.payload && Date.now() - (pp.at || 0) < 1800000 && !isHalnagadUpdatePath()) { const n = getVueNodes(); armPendingVerificationPhotos(pp.payload, n.vmHead, n.allVms, { at: pp.at }); }
        if (typeof fcTickPreVerifyContinuation === 'function') fcTickPreVerifyContinuation();
      } catch (_) {}
    });
  } catch (_) {}

  function isHalnagadUpdatePath() {
    try {
      const loc = (typeof location !== 'undefined' && location) || {};
      const here = String(loc.pathname || '') + String(loc.hash || '');
      return /\/online-application-family-card\/update(?=$|[\/?#])/.test(here)
        || /halnagad/i.test(here);
    } catch (_) { return false; }
  }
  function isHalnagadWatcherForm(vmHead, allVms, vmMembers) {
    return isHalnagadUpdatePath()
      || [vmHead, vmMembers, ...(allVms || [])].some((vm) =>
        typeof isHalnagadUpdateVm === 'function' && isHalnagadUpdateVm(vm));
  }

  function watchSingleBranch(desiredBranchId, vmHead0, allVms0, vmMembers0) {
    const armEpoch = fcWatcherEpoch;
    // (v110) Normal form: v96/v4.9.217 watcher exactly in timing and
    // recovery semantics — fresh Vue scan + syncSingleBranch every
    // 500ms for 10 minutes, no budget/backoff/saving/heavy gate.
    // Halnagad falls through to the safer v101-v106 watcher below.
    if (!isHalnagadWatcherForm(vmHead0, allVms0, vmMembers0)) {
      let t0 = Date.now();
      let lastTick = t0;
      const timer = registerWatchTimer(setInterval(() => {
        const nowTick = Date.now();
        if (watcherHidden()) { t0 += nowTick - lastTick; lastTick = nowTick; return; }
        lastTick = nowTick;
        try {
          if (!fcNormalWatcherAllowed(armEpoch, null)) { clearInterval(timer); return; }
          if (Date.now() - t0 > 1800000) { clearInterval(timer); return; }
          const { vmHead } = getVueNodes();
          if (!fcNormalWatcherAllowed(armEpoch, [vmHead])) { clearInterval(timer); return; }
          const headTarget = getHeadTargetObj(vmHead);
          if (!headTarget) return;
          syncSingleBranch(vmHead, headTarget, desiredBranchId, null, { background: true });
        } catch (_) {}
      }, 500));
      return;
    }
    // (v101) Safer branch watcher: cheap model-only ticks on the
    // cached VM owner; a DOM scan only when the model is
    // blank/stale or the display is mismatched AND the attempt
    // budget allows it. A filled valid branch that differs from
    // the panel id is a hand pick — never scanned/fought every
    // tick. A display that stays undefined gets the same bounded
    // budget + stable-stop as every other signal. Late null
    // recovery is preserved: the model is still read every ~2s
    // while stable-correct, inside the same 10-minute window.
    let t0 = Date.now();
    let lastTick = t0;
    let nextCheckAt = 0;
    let nextProbeAt = 0;
    let probeDelayMs = 5000;
    let cachedControl = null;
    const budget = (typeof getWatcherBudget === 'function' ? getWatcherBudget : (c,a,b,d,e)=>createSignalBudget(a,b,60000,d,e,c))('branch', 6, 2000, 60000, 12);
    const tick = () => {
      const nowTick = Date.now();
      if (watcherHidden()) { t0 += nowTick - lastTick; lastTick = nowTick; return; }
      lastTick = nowTick;
      try {
        if (!fcHalnagadWatcherAllowed(null, [vmHead0, vmMembers0])) { clearInterval(timer); return; }
        if (nowTick - t0 > 1800000) { clearInterval(timer); return; }
        const cachedBranch = getCachedVueNodes();
        if (!fcHalnagadWatcherAllowed(null, cachedBranch.allVms)) { clearInterval(timer); return; } if(cachedControl){const fpNow=branchValidItems(cachedControl.vInst).map(it=>String(optionItemId(cachedControl.vInst,it))).join(','); if(cachedControl._fpItems&&cachedControl._fpItems!==fpNow)nextCheckAt=0; cachedControl._fpItems=fpNow;} if (nowTick < nextCheckAt) return;
        if (siteSavingGate([cachedBranch.vmHead, cachedBranch.vmMembers], nowTick)) {
          t0 += 1000; nextCheckAt = nowTick + 1000; return;
        }
        const { vmHead } = cachedBranch;
        const headTarget = getHeadTargetObj(vmHead);
        if (!headTarget) { nextCheckAt = nowTick + 2000; return; }
        const modelVal = headTarget.branch_name;
        const modelFilled = modelVal !== undefined && modelVal !== null
          && String(modelVal).trim() !== '' && String(modelVal).trim() !== '0';
        const controlLive = cachedControl && cachedControl.vInst
          && (!cachedControl.wrap || cachedControl.wrap.isConnected !== false);
        if (!controlLive) cachedControl = null;
        let shown = undefined;
        let modelValid = null;
        if (cachedControl) {
          const validItems = branchValidItems(cachedControl.vInst);
          if (validItems.length) {
            modelValid = validItems.some(
              (it) => String(optionItemId(cachedControl.vInst, it)) === String(modelVal ?? ''));
          }
          const shownRaw = cachedControl.vInst.internalValue ?? cachedControl.vInst.lazyValue;
          shown = (shownRaw && typeof shownRaw === 'object')
            ? optionItemId(cachedControl.vInst, shownRaw) : shownRaw;
        }
        const stableCorrect = modelFilled && modelValid === true;
        if (stableCorrect && cachedControl && String(shown ?? '') !== String(modelVal)) {
          const item = branchValidItems(cachedControl.vInst)
            .find((it) => String(optionItemId(cachedControl.vInst, it)) === String(modelVal));
          if (item) selectVuetifyItem(cachedControl.vInst, (it) => it === item, { modelValue: modelVal });
        }
        if (stableCorrect) {
          signalBudgetNoteClear(budget, nowTick);
          nextCheckAt = nowTick + 1000; // model-only, no scan/emit
          return;
        }
        // Filled model, no live control to judge validity/display:
        // probe for the control at a backing-off rate (bank tab may
        // render late), never every tick.
        if (nowTick < nextProbeAt && (!cachedControl || !branchValidItems(cachedControl.vInst).length)) {
          nextCheckAt = Math.min(nextProbeAt, nowTick + 2000);
          return;
        }
        const fp = 'branch:' + String(desiredBranchId ?? '') + ':' + (cachedControl?branchValidItems(cachedControl.vInst).map(it=>String(optionItemId(cachedControl.vInst,it))).join(','):'');
        if (!signalBudgetCanRun(budget, fp, nowTick)) {
          nextCheckAt = nowTick + 2000;
          return;
        }
        if (!tryWatcherHeavy('branch')) { nextCheckAt = nowTick + 700; return; }
        let branchCharged = false, branchSuppress = false;
        try {
          if (siteSavingGate([vmHead, cachedBranch.vmMembers], Date.now())) {
            branchSuppress = true; nextCheckAt = Date.now() + 1000; return;
          }
          if (!cachedControl) cachedControl = findBranchControl();
          if (!cachedControl) {
            // No branch control rendered yet: bounded probe, and
            // not charged as a failed selection attempt.
            nextProbeAt = nowTick + probeDelayMs;
            probeDelayMs = Math.min(30000, probeDelayMs * 2);
            branchSuppress = true;
            nextCheckAt = nowTick + 2000;
            return;
          }
          if (!branchValidItems(cachedControl.vInst).length) {
            // Branch list not loaded yet: nothing to select, so
            // probe at backoff instead of burning the budget.
            branchSuppress = true;
            nextProbeAt = nowTick + probeDelayMs;
            probeDelayMs = Math.min(30000, probeDelayMs * 2);
            nextCheckAt = nowTick + 2000;
            return;
          }
          probeDelayMs = 5000;
          syncSingleBranch(vmHead, headTarget, desiredBranchId, cachedControl, { background: true });
          const after = headTarget.branch_name;
          const afterRaw = cachedControl.vInst.internalValue ?? cachedControl.vInst.lazyValue;
          const afterShown = (afterRaw && typeof afterRaw === 'object')
            ? optionItemId(cachedControl.vInst, afterRaw) : afterRaw;
          const cleared = after !== undefined && after !== null
            && String(after).trim() !== '' && String(after).trim() !== '0';
          signalBudgetAfter(budget, fp, cleared, Date.now()); branchCharged = true;
          nextCheckAt = Date.now() + (cleared ? 2000 : 500);
        } finally {
          if (!branchCharged && !branchSuppress) {
            try { signalBudgetAfter(budget, fp, false, Date.now()); } catch (_) {}
          }
          releaseWatcherHeavy('branch');
        }
      } catch (_) {}
    };
    const timer = registerWatchTimer(setInterval(tick, 1000));
    if (typeof registerSettleWake === 'function') registerSettleWake(() => { nextCheckAt = 0; tick(); });
  }

  function syncAllGenderAndReligionSelects(headGenderId, memberList, row0IsHead, familyReligionId, isVerificationPage, memberRows, headTarget) {
    if (isVerificationPage) return;
    const genderSelectVms = [];
    const relationSelectVms = [];
    const religionSelectVms = [];

    document.querySelectorAll('.v-input, .form-group').forEach(wrap => {
      if (wrap.closest('#fc-floating-root')) return;
      if (!wrap.classList.contains('v-input') && wrap.querySelector('.v-input')) return;
      const lbl = getControlLabel(wrap);
      const vInst = getActiveVm(wrap);
      if (!vInst) return;

      if (/^লিঙ্গ|লিঙ্গ\s*\*|gender|sex/i.test(lbl) && !/সংখ্যা|count|তৃতীয়|হিজড়া/i.test(lbl)) {
        if (!genderSelectVms.some(g => g.vInst === vInst)) genderSelectVms.push({ wrap, vInst });
      } else if (/সম্পর্ক|relation/i.test(lbl)) {
        if (!relationSelectVms.some(r => r.vInst === vInst)) relationSelectVms.push({ wrap, vInst });
      } else if (/ধর্ম|religion/i.test(lbl)) {
        if (!religionSelectVms.some(r => r.vInst === vInst)) religionSelectVms.push({ wrap, vInst });
      }
    });

    const matchGenderItem = (gid) => (it) => {
      const s = itemToStr(it).toLowerCase();
      if (typeof it === 'object' && it !== null && Number(it.id ?? it.value) === Number(gid)) return true;
      if (isFemaleGenderId(gid)) return /মহিলা|নারী|female/i.test(s);
      if (Number(gid) === GENDER_MALE || Number(gid) === 1) return /পুরুষ|male/i.test(s) && !/female/i.test(s);
      return /অন্যান্য|হিজড়া|হিজড়া|other|third|transgender/i.test(s);
    };

    const matchReligionItem = (rid) => (it) => {
      const s = itemToStr(it).toLowerCase();
      const nrid = normalizeReligionId(rid);
      if (typeof it === 'object' && it !== null && Number(it.id ?? it.value) === nrid) return true;
      if (nrid === 96) return /ইসলাম|islam|muslim/i.test(s);
      if (nrid === 97) return /হিন্দু|hindu|সনাতন/i.test(s);
      if (nrid === 98) return /বৌদ্ধ|buddh/i.test(s);
      if (nrid === 99) return /খ্রিস্টান|খ্রীষ্টান|christ/i.test(s);
      if (nrid === 100) return /অন্যান্য|other/i.test(s);
      return false;
    };

    const fcHalPersonalMobileOnly = (typeof isHalnagadUpdatePath==='function'&&isHalnagadUpdatePath());
    if (genderSelectVms.length > 0) {
      let startIdx = 0;
      if (!fcHalPersonalMobileOnly && !row0IsHead && genderSelectVms.length > memberList.length) {
        const headEntry = genderSelectVms[0];
        if (!headEntry.wrap.closest('.bg-gray-cursor-not-allowed')) {
          if (selectVuetifyItem(headEntry.vInst, matchGenderItem(headGenderId),
            { modelValue: headTarget ? (headTarget.gender_id ?? headTarget.gender) : undefined })) triggerVeeValidate(headEntry.wrap);
        }
        startIdx = 1;
      } else if (fcHalPersonalMobileOnly && !row0IsHead && genderSelectVms.length > memberList.length) {
        startIdx = 1; // skip head personal gender select entirely
      }
      memberList.forEach((m, idx) => {
        const targetEntry = genderSelectVms[startIdx + idx];
        if (!targetEntry || targetEntry.wrap.closest('.bg-gray-cursor-not-allowed')) return;
        const gid = resolveGenderId(m);
        if (selectVuetifyItem(targetEntry.vInst, matchGenderItem(gid),
          { modelValue: memberRows && memberRows[idx] ? (memberRows[idx].gender_id ?? memberRows[idx].gender) : undefined })) triggerVeeValidate(targetEntry.wrap);
      });
    }

    if (relationSelectVms.length > 0) {
      memberList.forEach((m, idx) => {
        const targetEntry = relationSelectVms[idx];
        if (!targetEntry || targetEntry.wrap.closest('.bg-gray-cursor-not-allowed')) return;
        const gid = resolveGenderId(m);
        let relName = canonicalRelationName(m.relation || m.relationship || m.relation_name || m.relation_bn || m.relation_en);
        if (!relName || relName === 'Auto' || !RELATION_ID_MAP[relName]) {
          relName = isFemaleGenderId(gid) ? 'Daughter' : 'Son';
        }
        const relId = relName === 'Daughter-in-law' ? 182 : Number(m.relationship_id || RELATION_ID_MAP[relName] || (isFemaleGenderId(gid) ? 161 : 160));
        if (selectVuetifyItem(targetEntry.vInst, it => {
          if (typeof it === 'object' && it !== null && Number(it.id ?? it.value) === relId) return true;
          return itemToStr(it).toLowerCase().includes(relName.toLowerCase());
        }, { modelValue: memberRows && memberRows[idx] ? (memberRows[idx].relationship_id ?? memberRows[idx].relation_id) : undefined })) triggerVeeValidate(targetEntry.wrap);
      });
    }

    if (religionSelectVms.length > 0) {
      religionSelectVms.forEach((entry, entryIdx) => {
        if(fcHalPersonalMobileOnly&&entryIdx===0)return; // head personal religion untouched
        const rowModel = memberRows && memberRows[entryIdx]
          ? (memberRows[entryIdx].religion_id ?? memberRows[entryIdx].religion) : undefined;
        const modelValue = entryIdx === 0 && headTarget
          ? (headTarget.religion_id ?? headTarget.religion) : rowModel;
        if (selectVuetifyItem(entry.vInst, matchReligionItem(familyReligionId),
          { modelValue })) triggerVeeValidate(entry.wrap);
      });
    }
  }

  /* =====================================================================
   * OPTION AUTOFILL — the dropdowns / radios this injector used to skip.
   * Added 2026-11-17 after reading the site's own app.js bundle.
   *
   * Member rows (familyMembers): literacy_id, education_status_id,
   * is_currently_student, livelihood_profession_id, health_condition_id,
   * disability_type_id, is_ssnp_covered,
   * is_dss_training_or_financial_benefit, facilities_ids.
   * Head form (data.* / form.*): education_status, profession,
   * marital_status (+ spouse name), plus single-item auto-pick for the
   * address cascade selects (division/district/thana/union/ward/...).
   *
   * How it works: option lists come from the site's API at runtime. The
   * ids in LOOKUP_IDS below are the REAL ids from that API
   * (GET getApplicationPageData, captured 2026-11-12, cross-checked
   * against a saved draft), so matching is id-first: we verify the id
   * exists in the live `items` array, then write it into the Vue row
   * model. If the API ever renumbers an option, the label-text patterns
   * (value_bn/value_en) are the fallback. Rendered selects update
   * themselves through reactivity.
   *
   * DEFAULTS ARE OVERRIDABLE via payload.form_defaults:
   *   form_defaults.member_options = {
   *     literacy_id: 241, education_status_id: 190, livelihood_profession_id: 214,
   *     health_condition_id: 203, maritial_status_id: 101, disability_type_id: 247,
   *     is_currently_student: 0, is_ssnp_covered: 0,
   *     is_dss_training_or_financial_benefit: 0, facilities_ids: [162]
   *   }
   *   form_defaults.head_options = { education_status: 190, profession: 150, marital_status: 101 }
   * A numeric id wins over the defaults. A string is treated as an extra
   * text pattern tried FIRST (disability/facility names also match a
   * keyword table). Set a key to null/false to leave it unfilled.
   * ===================================================================== */

  // Real lookup ids from getApplicationPageData (lookup types in comments).
  const LOOKUP_IDS = {
    literacy: { yes: 241, readOnly: 242, no: 243 }, // type 45
    // type 8 — education status (members + head)
    education: { none: 88, prePrimary: 188, class1: 189, class1to4: 190, class5: 191, class6to7: 192, jsc: 89, class9: 193, ssc: 90, hsc: 91, graduate: 92, pg: 93 },
    // type 44 — member livelihood/profession
    livelihood: { agriculture: 210, business: 211, privateJob: 212, govtJob: 213, dayLabourer: 214, garment: 215, rickshaw: 216, transport: 217, hotel: 218, domestic: 219, student: 220, apprentice: 221, unemployed: 222, retired: 223, elderlySick: 224, homemaker: 225, childNA: 275, others: 226 },
    // type 34 — head profession (DIFFERENT list from livelihood!)
    profession: { labourer: 109, housewife: 181, dayLabourer: 150, farmer: 151, business: 149, service: 107, student: 106, unemployed: 108, others: 110 },
    marital: { married: 101, unmarried: 102, widow: 103, separated: 104, divorced: 244, maritalSeparated: 245, widower: 276 }, // type 32
    health: { fit: 203, completelyDisabled: 204, partiallyAble: 205, disabled: 206 }, // type 43
    // type 11 — disability types
    disabilityType: { physical: 247, visual: 248, hearing: 249, speech: 250, intellectual: 251, mental: 252, autism: 253, deafBlind: 254, cerebral: 255, multi: 256, down: 257, others: 258 },
    // type 42 — government facilities/cards
    facility: { welfareCard: 162, vgfVgd: 163, ration: 164, fertilizer: 165, tcb: 166, freedomFighter: 167, scholarship: 168, migrant: 169, pension: 170, agriculture: 171, fishermen: 172, noCard: 185 },
    accountOwner: { myself: 142, familyMember: 143, closeRelative: 144, others: 148 } // type 37
  };

  // Head profession resolve (v80): head form type-34 + head row
  // type-44 are one person in two places. Validate both, rescue
  // cross-list ids, keep explicit valid pairs (109 + 219 is the
  // panel's গৃহকর্মী), and derive/default when blank or invalid so
  // neither place stays missing. Explicit values only ever fill an
  // empty form field unless a correction forces them (sync passes).
  const HEAD_PROFESSION_IDS = [109, 181, 150, 151, 149, 107, 106, 108, 110];
  const LIVELIHOOD_IDS = [210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 275, 226];
  const LIVELIHOOD_TO_HEAD_PROFESSION = { 210: 151, 211: 149, 212: 107, 213: 107, 214: 150, 215: 109, 216: 109, 217: 109, 218: 109, 219: 109, 220: 106, 221: 109, 222: 108, 223: 110, 224: 110, 225: 181, 275: 110, 226: 110 };
  const HEAD_TO_LIVELIHOOD_PROFESSION = { 151: 210, 149: 211, 107: 212, 150: 214, 109: 214, 106: 220, 108: 222, 110: 226, 181: 225 };
  function validHeadProfessionId(v) {
    return v !== undefined && v !== null && String(v).trim() !== '' && HEAD_PROFESSION_IDS.includes(Number(v));
  }
  function validLivelihoodId(v) {
    return v !== undefined && v !== null && String(v).trim() !== '' && LIVELIHOOD_IDS.includes(Number(v));
  }
  function resolveHeadProfession(head, defs) {
    const h = head || {};
    const aliasDef = professionAliasDef(h.profession_alias
      || (defs && defs.head_options && defs.head_options.profession_alias));
    if (aliasDef) return { profession: aliasDef.headProfessionId, livelihood_profession_id: aliasDef.memberProfessionId };
    const optProf = defs && defs.head_options ? defs.head_options.profession : undefined;
    let prof = validHeadProfessionId(optProf) ? Number(optProf)
      : (validHeadProfessionId(h.profession) ? Number(h.profession)
      : (validHeadProfessionId(h.profession_id) ? Number(h.profession_id) : undefined));
    let liv = validLivelihoodId(h.livelihood_profession_id) ? Number(h.livelihood_profession_id) : undefined;
    if (prof === undefined && liv === undefined && validLivelihoodId(h.profession)) liv = Number(h.profession);
    if (prof === undefined && liv === undefined && validHeadProfessionId(h.livelihood_profession_id)) prof = Number(h.livelihood_profession_id);
    if (prof === undefined && liv !== undefined) prof = LIVELIHOOD_TO_HEAD_PROFESSION[liv];
    const age = calculateAgeYears(h.dob);
    // Head is always a woman: only an explicit male marker derives Farmer.
    const female = !(String(h.gender || '').toLowerCase() === 'male' || Number(h.gender_id) === 1 || Number(h.gender_id) === 23);
    if (prof === undefined) {
      if (age !== null && age !== undefined && age >= 0) {
        prof = age < 6 ? 110 : (age <= 24 ? 106 : (female ? 181 : 151));
      } else {
        prof = female ? 181 : 151;
      }
    }
    if (liv === undefined) {
      liv = (age !== null && age !== undefined && age >= 0 && age < 6 && prof === 110)
        ? 275 : HEAD_TO_LIVELIHOOD_PROFESSION[prof];
    }
    return { profession: prof, livelihood_profession_id: liv };
  }

  // Keyword -> id for string overrides on disability_type_id / facilities_ids.
  const DISABILITY_TYPE_KEYWORDS = [
    [/শারীরিক|physical/i, 247], [/দৃষ্টি|visual|blind|eye/i, 248], [/শ্রবণ|hearing|deaf/i, 249],
    [/বাক|speech|mute/i, 250], [/বুদ্ধি|intellectual/i, 251], [/মানসিক|mental/i, 252],
    [/অটিজম|autism/i, 253], [/শ্রবণ-দৃষ্টি|deaf.?blind/i, 254], [/মস্তিষ্ক|cerebral/i, 255],
    [/বহুমাত্রিক|multiple|multi/i, 256], [/ডাউন|down/i, 257], [/অন্যান্য|other/i, 258]
  ];
  const FACILITY_KEYWORDS = [
    [/সমাজসেবা|ভাতা কার্ড|welfare|allowance/i, 162], [/ভিজিএফ|ভিজিডি|vgf|vgd/i, 163],
    [/রেশন|ration/i, 164], [/সার|fertilizer/i, 165], [/টিসিবি|tcb/i, 166],
    [/মুক্তিযোদ্ধা|freedom fighter|muktijoddha/i, 167], [/উপবৃত্তি|scholarship/i, 168],
    [/প্রবাসী|migrant/i, 169], [/পেনশন|pension/i, 170], [/কৃষি|agriculture/i, 171],
    [/মৎস্যজীবী|fishermen|fisher/i, 172], [/কোন কার্ড নাই|no card/i, 185]
  ];
  function keywordToId(str, table) {
    const s = String(str || '');
    for (const [re, id] of table) if (re.test(s)) return id;
    return null;
  }

  // Label-text fallback patterns (used only when the id is not found in
  // the live items). Kept in sync with the real API labels.
  const OPTION_PATTERNS = {
    literacyYes: [/পড়তে ও লিখতে পারেন|পড়তে.*লিখতে.*পার/i, /able to read and write/i],
    literacyNo: [/কোনোটিই পারেন না|পারেন? না/i, /cannot read or write/i],
    literacyReadOnly: [/শুধু পড়তে পারেন|শুধু.*পড়তে/i, /can read only/i],
    educationNone: [/নিরক্ষর|শিক্ষা প্রতিষ্ঠানে যায়নি|illiterate/i],
    educationPrePrimary: [/প্রাক-প্রাথমিক|প্রাক|pre.?primary|play|nursery|kg/i],
    educationClass1to4: [/১ম–৪র্থ|১ম-৪র্থ|class 1-4/i, /১ম শ্রেণি|class 1\b/i],
    educationClass5: [/৫ম|পিইসি|ইবতেদায়ী|class 5|psc|ebtedayi/i],
    educationClass6to7: [/৬ষ্ঠ|৭ম|class 6-7/i],
    educationJsc: [/অষ্টম|জেএসসি|জেডিসি|8th|jsc|jdc/i],
    educationClass9: [/৯ম|class 9/i],
    educationSsc: [/এসএসসি|দাখিল|ssc|dakhil|o-level/i],
    educationHsc: [/এইচএসসি|আলিম|hsc|alim|a-level/i],
    educationGraduate: [/স্নাতক(?!োত্তর)/i, /(?<!post )graduate/i],
    educationPg: [/স্নাতকোত্তর|কামিল|post.?graduate/i],
    livelihoodChild: [/প্রযোজ্য নয়|not applicable/i, /শিশু|child/i],
    livelihoodStudent: [/ছাত্র|ছাত্রী|শিক্ষার্থী|student/i],
    livelihoodHousewife: [/গৃহিণী|গৃহীনি|homemaker|house.?wife/i],
    livelihoodMale: [/দিনমজুর|day labo/i, /কৃষিকাজ|agricultur|farm/i, /শ্রমিক|labou?r|worker/i],
    professionHousewife: [/গৃহীনি|গৃহিণী|house.?wife/i],
    professionMale: [/দিনমজুর|day labo/i, /কৃষিকাজ|farm/i, /শ্রমজীবী|labou?r/i],
    maritalUnmarried: [/অবিবাহিত|unmarried|single/i],
    maritalMarried: [/বিবাহিত|married/i],
    maritalWidow: [/বিধবা|widow/i],
    maritalWidower: [/বিপত্নীক|widower/i],
    healthFit: [/কর্মক্ষম|সুস্থ|able-bodied|healthy|fit/i],
    healthUnfit: [/প্রতিবন্ধী|person with disability/i, /সম্পূর্ণ অক্ষম|completely disabled/i]
  };

  const MARRIED_RELATIONS = ['Husband', 'Wife', 'Father', 'Mother', 'Father-in-law', 'Mother-in-law', 'Son-in-law', 'Daughter-in-law'];

  function matchOptionItem(vInst, patterns, excludes = []) {
    if (!vInst || !Array.isArray(vInst.items) || !vInst.items.length || !patterns) return null;
    for (const pat of patterns) {
      const found = vInst.items.find(it => {
        const s = toEnDigits(itemToStr(it));
        if (excludes.some(ex => ex.test(s))) return false;
        return pat.test(s);
      });
      if (found !== undefined) return found;
    }
    return null;
  }

  function optionItemId(vInst, item) {
    if (item === null || item === undefined) return undefined;
    if (typeof item !== 'object') return item;
    if (!vInst || vInst.returnObject) return item;
    const valKey = (typeof vInst.itemValue === 'string' && vInst.itemValue in item) ? vInst.itemValue : null;
    return valKey ? item[valKey] : (item.value ?? item.id ?? item.code ?? item);
  }

  // Resolve a choice for one select field: numeric override id wins, then
  // a string override (keyword/pattern), then the preferred real ids
  // (verified to exist in the live items), then label-text patterns.
  // Returns { id, item } or null when nothing matched.
  function resolveOptionChoice(vInst, overrideVal, patterns, excludes = [], preferredIds = []) {
    if (overrideVal === null || overrideVal === false) return null;
    if (typeof overrideVal === 'number' || (typeof overrideVal === 'string' && /^\d+$/.test(overrideVal.trim()))) {
      return { id: Number(overrideVal), item: null };
    }
    if (typeof overrideVal === 'string' && overrideVal.trim()) {
      const esc = overrideVal.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const byOverride = matchOptionItem(vInst, [new RegExp(esc, 'i')], excludes);
      if (byOverride) return { id: optionItemId(vInst, byOverride), item: byOverride };
    }
    // Id-first: only accept an id that is actually present in the live list.
    if (Array.isArray(preferredIds) && preferredIds.length && vInst && Array.isArray(vInst.items)) {
      for (const wantId of preferredIds) {
        const found = vInst.items.find(it => Number(optionItemId(vInst, it)) === Number(wantId));
        if (found !== undefined) {
          const s = toEnDigits(itemToStr(found));
          if (!excludes.some(ex => ex.test(s))) return { id: optionItemId(vInst, found), item: found };
        }
      }
    }
    const item = matchOptionItem(vInst, patterns, excludes);
    if (!item) return null;
    return { id: optionItemId(vInst, item), item };
  }

  function getModelExpression(vInst) {
    try {
      const m = vInst && vInst.$vnode && vInst.$vnode.data && vInst.$vnode.data.model;
      if (m && m.expression) return String(m.expression).replace(/\s+/g, ' ').trim();
    } catch (_) {}
    return '';
  }

  function isEmptyModelVal(v) {
    return v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
  }

  // (v47) A blank payload value means "no data", never "clear the
  // field": the panel sends '' for a missing name / DOB / ID, and
  // setReactive writes '' straight into the model, wiping a name the
  // site (NID verification / draft hydration) or the user put there
  // — the draft then saved empty. A non-blank value still
  // overwrites, as before: the panel is the source of truth and a
  // name fixed there must still land. Whitespace-only counts as
  // blank; numbers (0 included) are never blank.
  function hasTextVal(v) {
    return v !== undefined && v !== null && (typeof v !== 'string' || v.trim() !== '');
  }

  // Wait (bounded) until every collected select has its API items loaded.
  async function waitForOptionItems(controls, timeoutMs = 3000) {
    const t0 = Date.now();
    for (;;) {
      const pending = controls.filter(c => c.isSelect && (!Array.isArray(c.vInst.items) || !c.vInst.items.length));
      if (!pending.length || Date.now() - t0 > timeoutMs) return;
      await new Promise(r => setTimeout(r, 150));
    }
  }

  // (v40) Wait for the program allowance values to land: they arrive
  // with the DRAFT data, which is async — waitForFormReady only waits
  // for the static lookup lists, so on a slow connection the pull
  // used to read applicationAllowanceValues while it was still the
  // initial [] and report MFS as unanswered. Polls the live VMs
  // (re-scanning each tick, so a late mount is seen) and returns as
  // soon as any non-empty array exists; a draft that genuinely has
  // no program answers just waits out the timeout, then the pull
  // proceeds with what it has.
  async function waitForProgramValues(timeoutMs = 4000) {
    const t0 = Date.now();
    for (;;) {
      const nodes = getVueNodes();
      const vms = [nodes.vmHead, nodes.vmMembers, ...(nodes.allVms || [])];
      for (const v of vms) {
        if (!v) continue;
        const lists = [v.applicationAllowanceValues, v.data && v.data.applicationAllowanceValues];
        if (lists.some((l) => Array.isArray(l) && l.length)) return true;
      }
      if (Date.now() - t0 > timeoutMs) return false;
      await new Promise(r => setTimeout(r, 150));
    }
  }

  // Why autofill used to need TWO clicks: the site loads its dropdown
  // data (lookups, PMT) over the network in created()/bootPage(),
  // renders expansion-panel content lazily, and may overwrite the
  // form models when its draft load() finishes. A first click that
  // runs before all that settles fills only the models; the DOM
  // passes find unmounted panels / empty option lists, so the user
  // had to click again once everything had loaded. Wait here until
  // the rendered controls stop growing AND some lookup data exists
  // AND no loading flag is set — bounded, so a slow page only costs
  // a few seconds, never a hang.
  async function waitForFormReady(vmHead, vmMembers, timeoutMs = 5000) {
    const t0 = Date.now();
    let lastCount = -1, stablePolls = 0;
    for (;;) {
      const count = document.querySelectorAll('.v-input').length;
      if (count === lastCount) stablePolls++;
      else { stablePolls = 0; lastCount = count; }

      let dataReady = false;
      for (const vm of [vmHead, vmMembers]) {
        if (!vm) continue;
        for (const k of ['family_relationships', 'family_gov_facilities', 'educationalStatus', 'lookups', 'programs', 'PMTVariables', 'injuryType', 'classes']) {
          if (Array.isArray(vm[k]) && vm[k].length) { dataReady = true; break; }
        }
        if (dataReady) break;
      }
      if (!dataReady) {
        const wraps = document.querySelectorAll('.v-input');
        for (const w of wraps) {
          const v = w.__vue__;
          if (v && Array.isArray(v.items) && v.items.length) { dataReady = true; break; }
        }
      }
      let stillLoading = false;
      for (const vm of [vmHead, vmMembers]) {
        if (vm && vm.loading === true) { stillLoading = true; break; }
      }
      if (!stillLoading && dataReady && stablePolls >= 2) return true;
      if (Date.now() - t0 > timeoutMs) return false;
      await new Promise(r => setTimeout(r, 150));
    }
  }

  // Collect every rendered v-select / v-radio-group on the form, with the
  // Vue model expression each one is bound to (e.g. "member.livelihood_profession_id",
  // "data.education_status", "addressForm.union_id").
  function collectOptionControls() {
    const controls = [];
    const seen = new Set();
    document.querySelectorAll('.v-input, .form-group, fieldset').forEach(wrap => {
      if (wrap.closest('#fc-floating-root')) return;
      if (!wrap.classList.contains('v-input') && wrap.querySelector('.v-input')) return;
      const vInst = getActiveVm(wrap);
      if (!vInst || seen.has(vInst)) return;
      seen.add(vInst);
      const tag = String(vInst.$options?._componentTag || vInst.$options?.name || '').toLowerCase();
      const isSelect = Array.isArray(vInst.items);
      const isRadio = tag.includes('radio-group');
      if (!isSelect && !isRadio) return;
      controls.push({ wrap, vInst, expr: getModelExpression(vInst), label: getControlLabel(wrap), isSelect, isRadio });
    });
    return controls;
  }

  // (v102) Shared cached option controls for watcher heavy
  // passes: halnagad re-apply, dynamic sync and the option
  // watcher reuse one collection while its wraps stay connected
  // (item lists update in place on the same VMs), instead of each
  // pass re-scanning every .v-input. A disconnected wrap or a
  // stale (>15s) cache re-collects once. Main Auto-Fill passes
  // still collect fresh unless they opt in via sharedControls.
  let optionControlsCache = { at: 0, controls: null };
  function optionControlsLive(controls) {
    return !!(controls && controls.length
      && controls.every((c) => !c.wrap || c.wrap.isConnected !== false));
  }
  function getSharedOptionControls(forceFresh) {
    const c = optionControlsCache;
    if (!forceFresh && optionControlsLive(c.controls)
        && Date.now() - c.at <= 15000) return c.controls;
    const controls = collectOptionControls();
    optionControlsCache = { at: Date.now(), controls };
    return controls;
  }

  function classifyControl(c) {
    const expr = c.expr || '';
    const m = expr.match(/^(member|data|form|addressForm)\.(.+)$/);
    if (m) return { scope: m[1], key: m[2] };
    // Fallback: label-based classification when the expression is unavailable.
    const lbl = c.label || '';
    if (/পড়তে\s*লিখতে|able to read/i.test(lbl)) return { scope: 'member', key: 'literacy_id' };
    if (/শিক্ষার্থী|currently student/i.test(lbl)) return { scope: 'member', key: 'is_currently_student' };
    // (v63) Govt job holder radio — the expression path
    // (member.is_gov_job_holder) normally classifies it; this is the
    // fallback when the expression is unavailable.
    if (/সরকারি চাকর|govt\.?\s*job holder|government job/i.test(lbl)) return { scope: 'member', key: 'is_gov_job_holder' };
    if (/জীবিকা|livelihood/i.test(lbl)) return { scope: 'member', key: 'livelihood_profession_id' };
    if (/স্বাস্থ্য\s*অবস্থা|health condition/i.test(lbl)) return { scope: 'member', key: 'health_condition_id' };
    if (/প্রতিবন্ধিতার\s*ধরণ|disability type/i.test(lbl)) return { scope: 'member', key: 'disability_type_id' };
    if (/সামাজিক\s*নিরাপত্তা|social safety/i.test(lbl)) return { scope: 'member', key: 'is_ssnp_covered' };
    if (/সমাজসেবা\s*অধিদপ্তর|department of social services/i.test(lbl)) return { scope: 'member', key: 'is_dss_training_or_financial_benefit' };
    if (/সরকারি\s*কার্ড|member_facility|facilities/i.test(lbl)) return { scope: 'member', key: 'facilities_ids' };
    if (/শিক্ষা|education/i.test(lbl)) return { scope: 'member', key: 'education_status_id' };
    if (/বৈবাহিক|marital/i.test(lbl)) return { scope: 'member', key: 'maritial_status_id' };
    if (/পেশা|profession/i.test(lbl)) return { scope: 'head', key: 'profession' };
    return { scope: '', key: '' };
  }

  function clickRadioValue(wrap, vInst, wantVal, modelValue) {
    // (v101) Already on the wanted value (model or checked input):
    // no click, no fallback emit. The old fallback emitted
    // input/change precisely when the correct radio was already
    // checked and therefore not clicked.
    if (modelValue !== undefined && modelValue !== null && modelValue !== ''
        && Number(modelValue) === Number(wantVal)) {
      if (vInst && String(vInst.internalValue ?? '') !== String(wantVal)) {
        try { vInst.internalValue = wantVal; } catch (_) {}
      }
      if (vInst && String(vInst.lazyValue ?? '') !== String(wantVal)) {
        try { vInst.lazyValue = wantVal; } catch (_) {}
      }
      return false;
    }
    const curRadio = vInst ? (vInst.internalValue ?? vInst.lazyValue) : undefined;
    if (modelValue === undefined && curRadio !== undefined && curRadio !== null && curRadio !== ''
        && Number(curRadio) === Number(wantVal)) return false;
    let clicked = false;
    let alreadyChecked = false;
    wrap.querySelectorAll('.v-radio').forEach(rEl => {
      const radVm = rEl.__vue__;
      const radVal = radVm ? radVm.value : rEl.querySelector('input')?.value;
      if (radVal !== undefined && Number(radVal) === Number(wantVal)) {
        const inp = rEl.querySelector('input[type="radio"]');
        if (inp && inp.checked) { clicked = true; alreadyChecked = true; }
        else if (inp && !inp.disabled) { inp.click(); clicked = true; }
      }
    });
    if (!clicked && vInst) {
      try {
        if ('internalValue' in vInst) vInst.internalValue = wantVal;
        if ('lazyValue' in vInst) vInst.lazyValue = wantVal;
        vInst.$emit('input', wantVal);
        vInst.$emit('change', wantVal);
        clicked = true;
      } catch (_) {}
    }
    return clicked && !alreadyChecked;
  }

  // Student flag (v54): the site's member-row question
  // "বর্তমানে শিক্ষার্থী?" (Currently Student? Age 3–34) is filled
  // from this — NOT from age alone any more. The PROFESSION drives
  // it: Student (head profession 106 / member livelihood 220) => Yes
  // at any age, so a hand-picked 25+ student still gets Yes. A panel
  // value (is_currently_student on the record — the user typed it, or
  // the panel derived it from the profession) always wins. Otherwise
  // an explicitly set non-Student profession => No (v56: the
  // profession the user picked beats the age rule); the age rule
  // (6-24 => Yes, 0-5 => No, 25+ => No) only applies when no
  // profession is set. The age-24 cap on DERIVING the Student
  // profession itself is NOT changed here (open question) —
  // only the profession=>Yes linkage is new.
  function studentFlagForMember(m) {
    if (!m) return 0;
    if (m.is_currently_student !== undefined && m.is_currently_student !== null && String(m.is_currently_student).trim() !== '') {
      return Number(m.is_currently_student) ? 1 : 0;
    }
    const isHeadRow = Number(m.relationship_id) === 260 || m.relation === 'Head/Self';
    const prof = isHeadRow ? m.profession : m.livelihood_profession_id;
    if (Number(prof) === (isHeadRow ? 106 : 220)) return 1;
    // (v56) An explicitly set non-Student profession beats the age
    // rule — the profession the user picked wins. The age rule only
    // applies when no profession is set (and only matters when the
    // panel sent a blank flag; a panel value already won above).
    if (prof !== undefined && prof !== null && String(prof).trim() !== '') return 0;
    const a = calculateAgeYears(m.dob);
    if (a === null || a < 0) return 0;
    if (a <= 5) return 0;
    return a <= 24 ? 1 : 0;
  }

  // Govt job holder (v63): the site's member-row Yes/No radio
  // (is_gov_job_holder) is filled from this — the profession drives
  // it: Govt Job (member livelihood 213) => Yes, any other
  // profession => No. A panel value (the panel derived it from the
  // profession) always wins. The 0 is explicit, never a falsy drop:
  // the check is `=== 0 || === 1`, so a panel No lands as 0.
  function govtJobFlagForMember(m) {
    if (!m) return 0;
    const aliasDef = professionAliasDef(m.profession_alias);
    if (aliasDef) return aliasDef.govJobHolder;
    if (m.is_gov_job_holder !== undefined && m.is_gov_job_holder !== null && String(m.is_gov_job_holder).trim() !== '') {
      return Number(m.is_gov_job_holder) ? 1 : 0;
    }
    return Number(m.livelihood_profession_id) === 213 ? 1 : 0;
  }

  function memberOptionPatterns(m, age, genderId, hasSpouseInHousehold, spousePresence) {
    const relName = canonicalRelationName(m.relation || m.relationship || m.relation_name || m.relation_bn || m.relation_en);
    const isChild = age !== null && age < 18;
    const isLittleChild = age !== null && age < 6;
    // Student age for profession/livelihood: 6-24 covers Class 1
    // through school, HSC, honours and masters. (v4.9.79: school
    // starts at 6 in Bangladesh — a 4- or 5-year-old has not started
    // studying yet, so they are Not Applicable, not Student.) Kept
    // separate from isChild so marital status still treats only
    // under-18s as unmarried.
    const isStudentAge = age !== null && age >= 6 && age <= 24;
    const female = isFemaleGenderId(genderId);
    const E = LOOKUP_IDS.education, L = LOOKUP_IDS.livelihood, P = LOOKUP_IDS.profession;

    // Education by age band, using the real type-8 ids. The school
    // bands below 18 use whole years, but the top bands switch
    // mid-year on the EXACT age (fractional): HSC below 23.5,
    // Graduate 23.5–25.5 (honours finishes at 24, masters takes
    // 1.2–1.8 years in BD), Post Graduate 25.5–27.5. Age 27.5+ has no
    // guess at all (blank, never Class 1-4) — override via
    // form_defaults if the real level is known.
    let education = null, educationIds = [];
    if (age !== null) {
      const ageFrac = calculateAgeFractional(m.dob);
      const frac = (ageFrac !== null && ageFrac !== undefined) ? ageFrac : age;
      if (age < 3) { education = OPTION_PATTERNS.educationNone; educationIds = [E.none]; }
      else if (age <= 5) { education = OPTION_PATTERNS.educationPrePrimary; educationIds = [E.prePrimary, E.none]; }
      else if (age === 6) { education = OPTION_PATTERNS.educationClass1to4; educationIds = [E.class1, E.class1to4]; }
      else if (age <= 10) { education = OPTION_PATTERNS.educationClass1to4; educationIds = [E.class1to4]; }
      else if (age === 11) { education = OPTION_PATTERNS.educationClass5; educationIds = [E.class5, E.class1to4]; }
      else if (age <= 13) { education = OPTION_PATTERNS.educationClass6to7; educationIds = [E.class6to7, E.class5]; }
      else if (age === 14) { education = OPTION_PATTERNS.educationJsc; educationIds = [E.jsc, E.class6to7]; }
      else if (age === 15) { education = OPTION_PATTERNS.educationClass9; educationIds = [E.class9, E.jsc]; }
      else if (age < 18) { education = OPTION_PATTERNS.educationSsc; educationIds = [E.ssc, E.class9]; }
      else if (frac < 23.5) { education = OPTION_PATTERNS.educationHsc; educationIds = [E.hsc, E.ssc]; }
      else if (frac < 25.5) { education = OPTION_PATTERNS.educationGraduate; educationIds = [E.graduate, E.hsc]; }
      else if (frac < 27.5) { education = OPTION_PATTERNS.educationPg; educationIds = [E.pg, E.graduate]; }
      else { education = null; educationIds = []; } // 27.5+ blank — no Class 1-4 guess
    }

    // Literacy follows education in three levels: নিরক্ষর (88) cannot
    // read or write (243); Play/KG (188) can read only (242); Class 1
    // and above can read and write (241).
    let literacy = null, literacyIds = [];
    if (age !== null) {
      const edu0 = educationIds[0];
      if (edu0 === E.none) { literacy = OPTION_PATTERNS.literacyNo; literacyIds = [LOOKUP_IDS.literacy.no]; }
      else if (edu0 === E.prePrimary) { literacy = OPTION_PATTERNS.literacyReadOnly; literacyIds = [LOOKUP_IDS.literacy.readOnly]; }
      else { literacy = OPTION_PATTERNS.literacyYes; literacyIds = [LOOKUP_IDS.literacy.yes]; }
    }

    let livelihood = null, livelihoodIds = [];
    if (isLittleChild) { livelihood = OPTION_PATTERNS.livelihoodChild; livelihoodIds = [L.childNA, L.others]; }
    else if (isStudentAge) { livelihood = OPTION_PATTERNS.livelihoodStudent; livelihoodIds = [L.student]; }
    else if (female) { livelihood = OPTION_PATTERNS.livelihoodHousewife; livelihoodIds = [L.homemaker]; }
    else { livelihood = OPTION_PATTERNS.livelihoodMale; livelihoodIds = [L.agriculture, L.dayLabourer, L.others]; }

    // Head profession uses the DIFFERENT type-34 list.
    let profession = null, professionIds = [];
    if (isLittleChild) { profession = OPTION_PATTERNS.livelihoodChild; professionIds = [P.others]; }
    else if (isStudentAge) { profession = OPTION_PATTERNS.livelihoodStudent; professionIds = [P.student]; }
    else if (female) { profession = OPTION_PATTERNS.professionHousewife; professionIds = [P.housewife]; }
    else { profession = OPTION_PATTERNS.professionMale; professionIds = [P.farmer, P.dayLabourer, P.labourer, P.others]; }

    let marital = null, maritalIds = [];
    let maritalExcludes = [];
    const marriedIds = () => {
      marital = OPTION_PATTERNS.maritalMarried;
      maritalIds = [LOOKUP_IDS.marital.married];
      // "বিবাহিত" is a substring of "অবিবাহিত" — exclude the unmarried
      // option when we actually want Married.
      maritalExcludes = [/অবিবাহিত|unmarried/i];
    };
    if (isChild) {
      marital = OPTION_PATTERNS.maritalUnmarried;
      maritalIds = [LOOKUP_IDS.marital.unmarried];
    } else if (MARRIED_RELATIONS.includes(relName) || relName === 'Head/Self') {
      // Head default is Married / বিবাহিত (101), with or without a
      // spouse listed yet — the head is married in almost every family
      // here, and the spouse is added by hand afterwards. (Blank was
      // tried in v29 and reverted: with a blank marital the site hides
      // the spouse-name field and the spouse-name fill below is skipped,
      // so nothing got added when Husband was selected.)
      marriedIds();
    } else if (spousePresence && spousePresence.son && relName === 'Son') {
      // Spouse-presence (v4.9.47): a Daughter-in-law in the household
      // proves the (only) Son is married. Age alone never makes
      // anyone married.
      marriedIds();
    } else if (spousePresence && spousePresence.daughter && relName === 'Daughter') {
      // A Son-in-law in the household proves the (only) Daughter is married.
      marriedIds();
    } else {
      marital = OPTION_PATTERNS.maritalUnmarried;
      maritalIds = [LOOKUP_IDS.marital.unmarried];
    }

    const isDisabled = Number(m.is_disabled) === 1 || Number(m.is_member_disabled) === 1;
    const health = isDisabled ? OPTION_PATTERNS.healthUnfit : OPTION_PATTERNS.healthFit;
    const healthIds = isDisabled
      ? [LOOKUP_IDS.health.disabled, LOOKUP_IDS.health.completelyDisabled]
      : [LOOKUP_IDS.health.fit];
    const healthExcludes = isDisabled ? [] : [/অক্ষম|আংশিক|অসুস্থ|unable|disabled/i];

    return { literacy, literacyIds, education, educationIds, livelihood, livelihoodIds, profession, professionIds, marital, maritalIds, maritalExcludes, health, healthIds, healthExcludes, isDisabled };
  }

  // Head education follows the head member row: the head's education is
  // asked twice — once on the head page (data/form.education_status)
  // and once on the সদস্য page (row 0, Head/Self). The row is the
  // source of truth, so a "didn't study" correction on the member page
  // reaches the head page too. Returns null when there is no head row
  // or the row has no education yet.
  function headRowEducationId(memberRows, targetMemberList) {
    if (!Array.isArray(memberRows) || !Array.isArray(targetMemberList)) return null;
    const idx = targetMemberList.findIndex(m => m && ((m.relation || '') === 'Head/Self' || Number(m.relationship_id || m.relation_id || 0) === 260));
    if (idx < 0) return null;
    const row = memberRows[idx];
    if (!row) return null;
    const v = row.education_status_id;
    if (v === undefined || v === null || String(v).trim() === '') return null;
    const n = Number(v);
    return Number.isNaN(n) ? null : n;
  }

  // Head corrections (v25): the panel records the head fields the user
  // changed on the card AFTER a fill, as payload.corrections.head
  // (panel head-record keys). On a re-fill these must OVERWRITE the
  // form's current values — the normal passes only fill empty fields,
  // so without this a correction never lands. Only the listed fields
  // are forced; everything else stays empty-only, so a hand-filled
  // value is never touched. Profession has no row key: the member row
  // uses the different type-44 livelihood list, not the head's type-34
  // profession list. A corrected education also forces PMT Q14 (the
  // head-education band) to be re-derived in the model-only pass.
  // Name corrections (v62): the panel records a name the user fixed
  // on the card after a fill, as TEXT in payload.corrections.head /
  // .members. The v4.9.33 assumption that names "are already written
  // unconditionally by the injector on every fill" is wrong for the
  // site-locked names (v26): the model fill skips a locked name, so a
  // fix never landed. Only a recorded correction — an explicit hand
  // edit in the panel — may overwrite a locked/filled name; a
  // derivation, AI extraction or pulled value never reaches this
  // path. The head is one person in two places (head form + head
  // member row), so a head name correction targets both; a member
  // name correction targets the member row. The head form is the
  // only place for the parents' EN names (the member row has no EN
  // parent fields), so member corrections carry only the four keys
  // the member card shows.
  const HEAD_NAME_CORRECTION_KEYS = ['name_bn', 'name_en', 'father_name_bn', 'father_name_en', 'mother_name_bn', 'mother_name_en'];
  // Mobile (v84): same text-correction path — halnagad locks the
  // head mobile_number, so a hand-edited panel number was skipped
  // by every fill and load() kept restoring the old one.
  const HEAD_TEXT_CORRECTION_KEYS = [...HEAD_NAME_CORRECTION_KEYS, 'mobile_number'];
  const MEMBER_NAME_CORRECTION_KEYS = ['name_bn', 'name_en', 'father_name_bn', 'mother_name_bn'];
  const HEAD_CORRECTION_MAP = {
    // Literacy follows the education (v23 rule), so a corrected
    // education also re-derives the head row's literacy_id.
    education_status_id: { head: ['education_status'], row: ['education_status_id', 'literacy_id'], pmt: [14] },
    profession: { head: ['profession'], row: ['livelihood_profession_id'], pmt: [] },
    livelihood_profession_id: { head: [], row: ['livelihood_profession_id'], pmt: [] },
    estimate_annual_income: { head: [], row: ['estimate_annual_income'], pmt: [] },
    is_gov_job_holder: { head: [], row: ['is_gov_job_holder'], pmt: [] },
    marital_status: { head: ['marital_status'], row: ['maritial_status_id'], pmt: [] },
    // Student flag (v54): the head form has no such field (the
    // question lives on the member row only), so head: [] — but the
    // head ROW does, so row: ['is_currently_student']. The count is
    // what matters: a flag correction skips the fast path.
    is_currently_student: { head: [], row: ['is_currently_student'], pmt: [] },
  };
  function headCorrectionSets(correctionsHead) {
    const headKeys = new Set(), rowKeys = new Set(), pmtQids = new Set();
    // Name corrections (v62): key -> corrected text (trimmed). They
    // count (so a name correction skips the fast path) but map to no
    // option key. A blank one counts as nothing — the panel never
    // sends one; correctionLanding reports it stale instead.
    const name = new Map();
    const text = name; // names + mobile_number (v84), same map
    let count = 0;
    if (correctionsHead && typeof correctionsHead === 'object') {
      for (const key of Object.keys(correctionsHead)) {
        if (key === 'profession_alias') {
          // Panel-only alias: force mapped website fields, never
          // write profession_alias itself into a website model.
          count++;
          headKeys.add('profession');
          rowKeys.add('livelihood_profession_id');
          rowKeys.add('estimate_annual_income');
          rowKeys.add('is_gov_job_holder');
          continue;
        }
        const map = HEAD_CORRECTION_MAP[key];
        if (map) {
          count++;
          map.head.forEach(k => headKeys.add(k));
          map.row.forEach(k => rowKeys.add(k));
          map.pmt.forEach(q => pmtQids.add(q));
          continue;
        }
        if (HEAD_TEXT_CORRECTION_KEYS.includes(key)) {
          const v = correctionsHead[key];
          if (v !== undefined && v !== null && String(v).trim() !== '') {
            name.set(key, String(v).trim());
            count++;
          }
          continue;
        }
        // (v106) Any other panel change counts and forces its PMT
        // question / model key, so refill applies it.
        const PMT_KEY_QID = { pmt_kitchen:36, pmt_dining:33, pmt_land:25, pmt_ownership:571,
          pmt_water:40, pmt_latrine:41, pmt_electricity:567, pmt_fuel:548,
          pmt_occupation:22, pmt_remittance:29, no_of_room:500, pmt_lpg:579,
          pmt_diesel:595, pmt_floor:536, pmt_wall:30, pmt_roof:393, pmt_assets:47,
          mfs_provider_id:138, program_abroad_male:139, program_abroad_female:140,
          program_abroad_hijra:141 };
        if (PMT_KEY_QID[key]) pmtQids.add(PMT_KEY_QID[key]);
        headKeys.add(key); rowKeys.add(key);
        count++;
      }
    }
    return { headKeys, rowKeys, pmtQids, name, text, count };
  }

  // Member corrections (v53): the member-card equivalent of
  // HEAD_CORRECTION_MAP. The panel records the member option fields
  // the user changed on the card after a fill, as
  // payload.corrections.members[idKey] — idKey is the member's
  // NID/BRN, whitespace-stripped (the person, not the row, so it
  // survives reordering and follows her if she becomes head). An
  // education correction also forces the literacy: literacy follows
  // the education (v23 rule), and the panel's literacy_id goes stale
  // when the education is edited on the card, so the sync re-derives
  // it from the corrected education instead of the stale value.
  const MEMBER_CORRECTION_MAP = {
    education_status_id: ['education_status_id', 'literacy_id'],
    livelihood_profession_id: ['livelihood_profession_id'],
    maritial_status_id: ['maritial_status_id'],
    literacy_id: ['literacy_id'],
    health_condition_id: ['health_condition_id'],
    disability_type_id: ['disability_type_id'],
    // Student flag (v54): a hand-picked flag is a member correction —
    // it forces the row radio on a re-fill (and skips the fast path).
    is_currently_student: ['is_currently_student'],
    estimate_annual_income: ['estimate_annual_income'],
    is_gov_job_holder: ['is_gov_job_holder'],
  };
  // Canonical correction key (v89): English digits, no spaces, a
  // 13-digit NID converted with the DOB year — matches the panel.
  function canonicalCorrectionIdKey(rawId, rawDob, docType) {
    const digits = toEnDigits(String(rawId || '')).replace(/\s+/g, '');
    if (!digits) return '';
    if (String(docType || '').toUpperCase().trim() !== 'BRN' && digits.length === 13) {
      const parts = (typeof parseDobParts === 'function') ? parseDobParts(rawDob) : null;
      const year = parts && (parts.year || String(parts.iso || '').slice(0, 4));
      if (year && /^(19|20)\d\d$/.test(String(year))) return String(year) + digits;
    }
    return digits;
  }
  function memberCorrectionSets(correctionsMembers, targetMemberList) {
    const byIdx = new Map();
    // (v60) Landing detail: idx -> Map(normalised panel key -> Map(row key
    // -> expected value)), so the fill result can report which corrections
    // actually landed. A literacy target of an education correction holds
    // the literacy DERIVED from the corrected education (88 -> 243,
    // 188 -> 242, else 241), not the education id itself. Stale keys are
    // corrections for a person no longer in the list, or with a blank
    // value (the panel never sends those) — they can never land, so the
    // panel may clear them instead of carrying them forever.
    const byIdxDetail = new Map();
    // Name corrections (v62): idx -> Map(name key -> corrected
    // text). Mirrors byIdxDetail but for TEXT — landing verifies
    // these separately (correctionLanding), since they compare
    // strings, not option ids.
    const nameByIdx = new Map();
    const staleKeys = [];
    const reportKeyByIdx = new Map();
    let count = 0;
    if (correctionsMembers && typeof correctionsMembers === 'object' && Array.isArray(targetMemberList)) {
      const matchedIdKeys = new Set();
      // Canonical map: a legacy 13-digit key matches the converted
      // 17-digit member; the ORIGINAL key is reported back so the
      // panel clears the entry it actually stored.
      const canonToOriginal = new Map();
      for (const k of Object.keys(correctionsMembers)) {
        const memberForKey = targetMemberList.find((mm) => mm
          && canonicalCorrectionIdKey(mm.nid_or_brn || mm.nid || mm.brn_id || mm.verification_number || '', mm.dob, mm.doc_type)
            === canonicalCorrectionIdKey(k, mm.dob, mm.doc_type));
        const canon = memberForKey
          ? canonicalCorrectionIdKey(k, memberForKey.dob, memberForKey.doc_type)
          : canonicalCorrectionIdKey(k, null, null);
        if (canon && !canonToOriginal.has(canon)) canonToOriginal.set(canon, k);
      }
      for (let idx = 0; idx < targetMemberList.length; idx++) {
        const m = targetMemberList[idx];
        if (!m) continue;
        const canonKey = canonicalCorrectionIdKey(m.nid_or_brn || m.nid || m.brn_id || m.verification_number || '', m.dob, m.doc_type);
        const idxKey = 'idx:' + (idx - (targetMemberList[0] && (targetMemberList[0].is_self === true || Number(targetMemberList[0].relationship_id) === 260 || targetMemberList[0].relation === 'Head/Self') ? 1 : 0));
        if (!canonKey && !correctionsMembers[idxKey]) continue;
        const idKey = (canonKey && (canonToOriginal.get(canonKey) || canonKey))
          || (correctionsMembers[idxKey] ? idxKey : canonKey);
        matchedIdKeys.add(idKey);
        reportKeyByIdx.set(idx, idKey);
        const corr = correctionsMembers[idKey];
        if (!corr || typeof corr !== 'object') continue;
        const keys = new Set();
        const detail = new Map();
        for (const rawKey of Object.keys(corr)) {
          // The panel notifies a marital change as 'marital_status'
          // (the card's key); the member row's key is the site's typo
          // 'maritial_status_id'.
          const key = rawKey === 'marital_status' ? 'maritial_status_id' : rawKey;
          if (key === 'profession_alias') {
            count++;
            keys.add('livelihood_profession_id');
            keys.add('estimate_annual_income');
            keys.add('is_gov_job_holder');
            const aliasDef = professionAliasDef(corr[rawKey]);
            const want = new Map();
            if (aliasDef) {
              want.set('livelihood_profession_id', aliasDef.memberProfessionId);
              want.set('is_gov_job_holder', aliasDef.govJobHolder);
              const inc = Number(m.estimate_annual_income ?? m.income);
              if (Number.isFinite(inc)) want.set('estimate_annual_income', inc);
            } else {
              // Explicit clear lands when mapped generic fields in
              // the same correction/record are on the row.
              if (validLivelihoodId(m.livelihood_profession_id)) {
                want.set('livelihood_profession_id', Number(m.livelihood_profession_id));
              }
              want.set('is_gov_job_holder', govtJobFlagForMember(m));
              const inc = Number(m.estimate_annual_income ?? m.income);
              if (Number.isFinite(inc)) want.set('estimate_annual_income', inc);
            }
            detail.set(key, want);
            continue;
          }
          const mapped = MEMBER_CORRECTION_MAP[key];
          if (!mapped && MEMBER_NAME_CORRECTION_KEYS.includes(key)) {
            // A name correction is TEXT (v62): the corrected spelling
            // for this row. It counts (so it skips the fast path) but
            // maps to no option key; a blank one is stale instead.
            const v = corr[rawKey];
            if (v === undefined || v === null || String(v).trim() === '') { staleKeys.push('member:' + idKey + ':' + key); continue; }
            count++;
            let nm = nameByIdx.get(idx);
            if (!nm) { nm = new Map(); nameByIdx.set(idx, nm); }
            nm.set(key, String(v).trim());
            continue;
          }
          if (!mapped) {
            // (v106) Generic panel change: counts, forces the key.
            count++;
            keys.add(key);
            continue;
          }
          count++;
          mapped.forEach(k => keys.add(k));
          const val = corr[rawKey];
          if (val === undefined || val === null || String(val).trim() === '') { staleKeys.push('member:' + idKey + ':' + key); continue; }
          const want = new Map();
          for (const k of mapped) {
            if (k === 'literacy_id' && key === 'education_status_id') {
              const n = Number(val);
              want.set(k, n === 88 ? 243 : n === 188 ? 242 : 241);
            } else {
              want.set(k, val);
            }
          }
          detail.set(key, want);
        }
        if (keys.size) byIdx.set(idx, keys);
        if (detail.size) byIdxDetail.set(idx, detail);
      }
      for (const idKey of Object.keys(correctionsMembers)) {
        if (!matchedIdKeys.has(idKey)) {
          const corr = correctionsMembers[idKey];
          if (corr && typeof corr === 'object') {
            for (const rawKey of Object.keys(corr)) {
              staleKeys.push('member:' + idKey + ':' + (rawKey === 'marital_status' ? 'maritial_status_id' : rawKey));
            }
          }
        }
      }
    }
    return { byIdx, byIdxDetail, nameByIdx, staleKeys, count, reportKeyByIdx };
  }

  // Correction landing (v60): a correction counts as applied only when
  // the form actually holds the corrected value afterwards — on every
  // model it targets. A head correction is one key ('head:marital_status');
  // a member correction is one key per person ('member:<id>:maritial_status_id').
  // A correction that did not land is pending: the panel keeps it for the
  // next Auto-Fill instead of deleting it after a fill that merely ran.
  // Only a recorded correction can land here — a derived default (head ->
  // Married 101, female head -> Housewife 181) is never a correction, so
  // it can never overwrite a verified Divorced / Widow through this path.
  // PMT Q14 (the head-education band) is not checked: it follows a
  // corrected education through the forced PMT pass, and the existing
  // head-corrections test pins that separately.
  function correctionLanding(correctionsHead, memberSets, headTarget, memberRows, targetMemberList) {
    const landed = [], pending = [], stale = [];
    const numEq = (a, b) => {
      if (a === undefined || a === null || b === undefined || b === null) return false;
      if (String(a).trim() === '' || String(b).trim() === '') return false;
      const na = Number(a), nb = Number(b);
      return Number.isFinite(na) && Number.isFinite(nb) && na === nb;
    };
    // Name comparison (v62): spelling-sensitive. Bangla compares
    // exact after NFC + trim — ু vs ূ are different letters, never
    // normalised away (same rule as the BRN name check). English
    // compares case-insensitively — the panel stores EN names
    // uppercase and the site may not.
    const textEq = (a, b) => {
      if (a === undefined || a === null || b === undefined || b === null) return false;
      const sa = String(a).trim().normalize('NFC'), sb = String(b).trim().normalize('NFC');
      return sa !== '' && sb !== '' && sa === sb;
    };
    const textEqEn = (a, b) => {
      if (a === undefined || a === null || b === undefined || b === null) return false;
      const sa = String(a).trim().normalize('NFC').toLowerCase(), sb = String(b).trim().normalize('NFC').toLowerCase();
      return sa !== '' && sb !== '' && sa === sb;
    };
    const litForEdu = (edu) => (Number(edu) === 88 ? 243 : Number(edu) === 188 ? 242 : 241);
    if (correctionsHead && typeof correctionsHead === 'object') {
      const headRowIdx = targetMemberList.findIndex(m => m && ((m.relation || '') === 'Head/Self' || Number(m.relationship_id || m.relation_id || 0) === 260));
      const headRow = headRowIdx >= 0 ? memberRows[headRowIdx] : null;
      for (const key of Object.keys(correctionsHead)) {
        const map = HEAD_CORRECTION_MAP[key];
        const val = correctionsHead[key];
        if (key === 'profession_alias') {
          const headEntry = headRowIdx >= 0 ? targetMemberList[headRowIdx] : null;
          const aliasDef = professionAliasDef(val);
          let ok = !!headRow;
          if (aliasDef) {
            ok = ok && numEq(headTarget && headTarget.profession, aliasDef.headProfessionId)
              && numEq(headRow.livelihood_profession_id, aliasDef.memberProfessionId)
              && numEq(headRow.is_gov_job_holder, aliasDef.govJobHolder);
            const wantInc = correctionsHead.estimate_annual_income
              ?? (headEntry && (headEntry.estimate_annual_income ?? headEntry.income));
            if (wantInc !== undefined && wantInc !== null && String(wantInc).trim() !== '') {
              ok = ok && numEq(headRow.estimate_annual_income, wantInc);
            }
          } else {
            ok = ok && !(headEntry && professionAliasDef(headEntry.profession_alias));
            if (headEntry && validLivelihoodId(headEntry.livelihood_profession_id)) {
              ok = ok && numEq(headRow.livelihood_profession_id,
                headEntry.livelihood_profession_id);
            }
          }
          (ok ? landed : pending).push('head:' + key);
          continue;
        }
        if (!map && !HEAD_TEXT_CORRECTION_KEYS.includes(key)) { stale.push('head:' + key); continue; }
        if (val === undefined || val === null || String(val).trim() === '') { stale.push('head:' + key); continue; }
        if (!map) {
          if (key === 'mobile_number') {
            // Mobile correction (v84): head form data.mobile AND head
            // row mobile_number must both hold the new digits.
            const want = toEnDigits(String(val)).replace(/\D+/g, '');
            const gotForm = toEnDigits(String((headTarget && headTarget.mobile) || '')).replace(/\D+/g, '');
            const gotRow = toEnDigits(String((headRow && headRow.mobile_number) || '')).replace(/\D+/g, '');
            (want && gotForm === want && gotRow === want ? landed : pending).push('head:' + key);
            continue;
          }
          // Name correction (v62): the head form AND the head member
          // row must both hold the corrected spelling.
          const eq = key.endsWith('_en') ? textEqEn : textEq;
          let ok = eq(headTarget ? headTarget[key] : undefined, val);
          if (ok) ok = headRow ? eq(headRow[key], val) : false;
          (ok ? landed : pending).push('head:' + key);
          continue;
        }
        let ok = true;
        for (const hk of map.head) { if (!numEq(headTarget ? headTarget[hk] : undefined, val)) ok = false; }
        for (const rk of map.row) {
          if (!headRow) { ok = false; continue; }
          if (rk === 'literacy_id' && key === 'education_status_id') {
            if (!numEq(headRow.literacy_id, litForEdu(val))) ok = false;
          } else if (rk === 'livelihood_profession_id' && key === 'profession') {
            const headEntry = headRowIdx >= 0 ? targetMemberList[headRowIdx] : null;
            const wantLiv = validLivelihoodId(headEntry && headEntry.livelihood_profession_id)
              ? Number(headEntry.livelihood_profession_id)
              : HEAD_TO_LIVELIHOOD_PROFESSION[Number(val)];
            if (!numEq(headRow[rk], wantLiv)) ok = false;
          } else if (!numEq(headRow[rk], val)) ok = false;
        }
        (ok ? landed : pending).push('head:' + key);
      }
    }
    if (memberSets && memberSets.byIdxDetail) {
      for (const [idx, detail] of memberSets.byIdxDetail) {
        const row = memberRows[idx];
        const m = targetMemberList[idx];
        const idKey = (memberSets.reportKeyByIdx && memberSets.reportKeyByIdx.get(idx))
          || (m ? canonicalCorrectionIdKey(m.nid_or_brn || m.nid || m.brn_id || m.verification_number || '', m.dob, m.doc_type) : '');
        const eduVal = detail.has('education_status_id') ? detail.get('education_status_id').get('education_status_id') : undefined;
        for (const [normKey, targets] of detail) {
          let ok = !!row;
          for (const [rk, want] of targets) {
            // An education correction wins over a literacy correction
            // for the same row: the option sync derives the literacy
            // from the corrected education, so expect that value.
            const w = (rk === 'literacy_id' && eduVal !== undefined) ? litForEdu(eduVal) : want;
            if (!row || !numEq(row[rk], w)) ok = false;
          }
          (ok ? landed : pending).push('member:' + idKey + ':' + normKey);
        }
      }
    }
    // Member name corrections (v62): the member row must hold the
    // corrected spelling.
    if (memberSets && memberSets.nameByIdx) {
      for (const [idx, nm] of memberSets.nameByIdx) {
        const row = memberRows[idx];
        const m = targetMemberList[idx];
        const idKey = (memberSets.reportKeyByIdx && memberSets.reportKeyByIdx.get(idx))
          || (m ? canonicalCorrectionIdKey(m.nid_or_brn || m.nid || m.brn_id || m.verification_number || '', m.dob, m.doc_type) : '');
        for (const [key, want] of nm) {
          const eq = key.endsWith('_en') ? textEqEn : textEq;
          const ok = !!row && eq(row[key], want);
          (ok ? landed : pending).push('member:' + idKey + ':' + key);
        }
      }
    }
    if (memberSets && Array.isArray(memberSets.staleKeys)) stale.push(...memberSets.staleKeys);
    return { landed, pending, stale };
  }

  // Name corrections (v62): write the recorded corrected names onto
  // the form, bypassing the site lock the model fill respects. Only
  // a recorded correction reaches here — the values are the exact
  // text the user typed in the panel, never a derivation, AI
  // extraction or pulled value. Head: the head form AND the head
  // member row (one person, two places). Member: the member row. A
  // blank correction never reaches here (the panel never sends one).
  function applyNameCorrections(headName, memberNameByIdx, vmHead, vmMembers, headTarget, targetMemberList, syncOpts) {
    const background = !!(syncOpts && syncOpts.background);
    const halPersonalMobileOnly = !!(syncOpts && syncOpts.halnagadPersonalMobileOnly);
    let changed = false;
    if (headName && headName.size && headTarget) {
      for (const [k, v] of headName) {
        if(halPersonalMobileOnly&&k!=='mobile_number')continue;
        if (k === 'mobile_number') {
          // Mobile correction (v84): form key is data.mobile, row key
          // mobile_number. An account_number that was following the
          // old mobile (site watcher semantics) follows the new one;
          // a different real account number is preserved.
          const mob = toEnDigits(String(v)).replace(/\D+/g, '');
          if (!mob) continue;
          const oldMob = toEnDigits(String(headTarget.mobile || '')).replace(/\D+/g, '');
          if (!background || !oldMob) changed = setReactive(vmHead, headTarget, 'mobile', mob) || changed;
          const acct = toEnDigits(String(headTarget.account_number || '')).replace(/\D+/g, '');
          if ('account_number' in headTarget && (!acct || (!background && acct === oldMob))) {
            changed = setReactive(vmHead, headTarget, 'account_number', mob) || changed;
          }
        } else if (!background || isEmptyModelVal(headTarget[k]) || isDigitsOnlyName(headTarget[k])) {
          changed = setReactive(vmHead, headTarget, k, v) || changed;
        }
      }
      const headRowIdx = targetMemberList.findIndex(m => m && ((m.relation || '') === 'Head/Self' || Number(m.relationship_id || m.relation_id || 0) === 260));
      const headRow = (headRowIdx >= 0 && vmMembers && Array.isArray(vmMembers.familyMembers)) ? vmMembers.familyMembers[headRowIdx] : null;
      if (headRow) for (const [k, v] of headName) {
        if(halPersonalMobileOnly&&k!=='mobile_number')continue;
        if (background && !isEmptyModelVal(headRow[k]) && !isDigitsOnlyName(headRow[k])) continue;
        changed = setReactive(vmMembers, headRow, k, k === 'mobile_number' ? toEnDigits(String(v)).replace(/\D+/g, '') : v) || changed;
      }
    }
    if (memberNameByIdx && memberNameByIdx.size && vmMembers && Array.isArray(vmMembers.familyMembers)) {
      for (const [idx, nm] of memberNameByIdx) {
        const row = vmMembers.familyMembers[idx];
        if (!row) continue;
        for (const [k, v] of nm) {
          if (background && !isEmptyModelVal(row[k]) && !isDigitsOnlyName(row[k])) continue;
          changed = setReactive(vmMembers, row, k, v) || changed;
        }
      }
    }
    return changed;
  }

  // --- Halnagad / other-programme benefit + locked personal fields (v26) ---
  // When an NID is verified, the site checks whether the person is already
  // under another programme (POST family-card-halnagad/eligibility). The
  // form component then carries halnagadCurrentProgram (the programme
  // name) and halnagadMigrateSource ('application' = only applied,
  // 'beneficiary' = already receiving). Only a beneficiary counts as
  // covered (SSNP Yes); an applicant is NOT covered yet.
  // Programme name -> Government Card (lookup type 42). Unknown names
  // map to 0 — the card is left for the user to pick. First-match-wins,
  // so the most specific phrases go first (v53): a scholarship / student
  // stipend is checked before disability — "প্রতিবন্ধী শিক্ষার্থীদের
  // উপবৃত্তি" is a stipend (168), not a disability allowance (162).
  const HALNAGAD_CARD_KEYWORDS = [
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
  function halnagadCardId(programName) {
    const s = String(programName || '');
    if (!s.trim()) return 0;
    for (const [re, id] of HALNAGAD_CARD_KEYWORDS) {
      if (re.test(s)) return id;
    }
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
  // (v125) Site VM programme may be a string (legacy) or the API
  // object {id,name_bn,name_en,status}. Only beneficiary Active
  // (1, or missing legacy status) is receiving.
  function halnagadBenefitState(vm) {
    const raw = vm ? vm.halnagadCurrentProgram : null;
    const program = (raw && typeof raw === 'object')
      ? String(raw.name_bn || raw.name_en || raw.name || raw.title || '').trim()
      : String(raw || '').trim();
    const source = String((vm && vm.halnagadMigrateSource) || '').trim().toLowerCase();
    const rawStatus = (raw && typeof raw === 'object') ? raw.status : null;
    const statusCode = (rawStatus === null || rawStatus === undefined || rawStatus === '')
      ? null : Number(rawStatus);
    const isBeneficiary = source === 'beneficiary' && !!program
      && (statusCode === null || statusCode === 1);
    const isNonReceiving = !!program && (source === 'application'
      || (source === 'beneficiary' && [2, 3, 4].includes(statusCode)));
    return {
      program, source, statusCode,
      statusLabel: benefitStatusLabel(source, statusCode),
      isBeneficiary, isNonReceiving,
      cardId: isBeneficiary ? halnagadCardId(program) : 0,
    };
  }
  function clearAutoBenefitRecord(rec) {
    if (!rec) return [];
    const sources = (rec.facilities_card_sources && typeof rec.facilities_card_sources === 'object')
      ? rec.facilities_card_sources : {};
    const proof = strongBenefitCardProof(rec);
    const hadAutoCard = Number(rec.benefit_auto_card_id || 0) > 0
      || Object.values(sources).includes('auto');
    const hadEvidence = hadAutoCard || !!benefitProgramTextOf(rec)
      || !!rec.benefit_status_program
      || Number(rec.benefit_card_id || 0) > 0;
    const autoSsnp = rec.benefit_ssnp_auto === true
      || (rec.benefit_ssnp_auto !== false && hadEvidence);
    const autoDss = rec.benefit_dss_auto === true
      || (rec.benefit_dss_auto !== false && hadEvidence
        && (Number(rec.benefit_card_id || rec.benefit_auto_card_id || 0) === 162
          || normalizeFacilityIds(rec.facilities_ids).includes(162)));
    rec.benefit_program = ''; rec.benefit_card_id = 0;
    const kept = sanitizeBenefitCards(rec, { clearAuto: true });
    const keptHandCard = kept.some(id => proof[String(id)]
      || sources[String(id)] === 'hand' || sources[String(id)] === 'pulled');
    if (keptHandCard) { rec.is_ssnp_covered = 1; rec.ssnp_explicit = true; }
    else if (autoSsnp && Number(rec.is_ssnp_covered) === 1) {
      rec.is_ssnp_covered = 0; rec.ssnp_explicit = true;
    }
    rec.benefit_ssnp_auto = false;
    if (!(keptHandCard && kept.includes(162)) && autoDss
        && Number(rec.is_dss_training_or_financial_benefit) === 1) {
      rec.is_dss_training_or_financial_benefit = 0; rec.dss_explicit = true;
    }
    rec.benefit_dss_auto = false;
    return kept;
  }
  // The site's locked personal fields (Fi in app.js). Once the site fills
  // one of these from verification/migration, it locks it
  // (isMemberFieldLocked) and the panel must not overwrite it. The lock
  // only ever applies to the self/head member row.
  const LOCKED_PERSONAL_FIELDS = ['name_en', 'name_bn', 'father_name_bn', 'mother_name_bn', 'gender_id', 'maritial_status_id', 'religion_id', 'dob', 'mobile_number', 'verification_type', 'nid', 'brn_id'];
  function lockedFieldSet(row) {
    if (!row || !row.is_self || !Array.isArray(row._lockedFields)) return new Set();
    return new Set(row._lockedFields.filter(f => LOCKED_PERSONAL_FIELDS.includes(f)));
  }
  function isLockedField(row, field) {
    return !!row && !!row.is_self && Array.isArray(row._lockedFields) && row._lockedFields.includes(field);
  }
  // Resolve each member's benefit (SSNP / cards / DSS) from, in order:
  // the panel member's own fields, the Halnagad migration state (head
  // only, beneficiary), the global member_options override, then the
  // default (SSNP No, DSS No, no cards). `provided` marks an explicit
  // value (panel / Halnagad / override) — only those force past the
  // empty-only guard, so a plain default never clobbers a hand-set Yes.
  // Picking cards implies covered (SSNP Yes) unless SSNP was explicitly
  // set to No; SSNP No always clears the cards.
  // Benefit provenance (v89): ssnp_explicit / dss_explicit mark a
  // hand-picked Yes/No (or a provided Yes/card). A default No (0
  // with no flag) is UNKNOWN — it never overrides a halnagad
  // beneficiary Yes/card or a hand Yes, while a hand No wins.
  function benefitExplicit(person, kind) {
    if (!person) return false;
    if (kind === 'ssnp') {
      return person.ssnp_explicit === true
        || Number(person.is_ssnp_covered) === 1
        || normalizeFacilityIds(person.facilities_ids !== undefined ? person.facilities_ids : person.facilities).length > 0;
    }
    return person.dss_explicit === true
      || Number(person.is_dss_training_or_financial_benefit) === 1;
  }
  // (v115) Benefit-card invariant, mirror of panel v4.9.239: the
  // auto benefit owns exactly one card; another card beside it
  // needs STRONG proof (facilities_card_proof hand-v239 /
  // pulled-v239). Weak hand/pulled tags and unknown extras on a
  // benefit-evidence record are pruned in EVERY branch — halnagad,
  // non-halnagad panel, and member_options alike. Without benefit
  // evidence the record's own deduped cards stand (stale
  // auto-source cards dropped).
// (v116) Programme text / facilities normalization, mirror of
  // panel v4.9.240. Programme-only evidence owns its card;
  // scholarship/stipend derives 168 before disability 162.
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
  function normalizeFacilityIds(raw) {
    const out = [];
    const push = (v) => {
      if (v === null || v === undefined || v === '') return;
      if (Array.isArray(v)) { v.forEach(push); return; }
      if (typeof v === 'object') {
        const inner = v.id ?? v.value ?? v.facility_id ?? v.card_id
          ?? v.lookup_id ?? v.gov_facility_id ?? v.name_en ?? v.name_bn ?? v.name ?? v.label;
        if (inner !== undefined && inner !== null && inner !== '') { push(inner); return; }
        for (const k of Object.keys(v)) if (/^\d+$/.test(k) && v[k]) push(Number(k));
        return;
      }
      let n = Number(v);
      if (Number.isNaN(n) && typeof v === 'string'
          && typeof keywordToId === 'function' && typeof FACILITY_KEYWORDS !== 'undefined') {
        n = keywordToId(v, FACILITY_KEYWORDS) || halnagadCardId(v) || NaN;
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
  function sanitizeBenefitCards(person, opts) {
    if (!person || typeof person !== 'object') return [];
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
    const nonActiveBenefit = person.benefit_status_source === 'beneficiary'
      && [2, 3, 4].includes(Number(person.benefit_status_code));
    const programText = nonActiveBenefit ? '' : benefitProgramTextOf(person);
    const programCardId = halnagadCardId(programText);
    const evCard = programCardId === 162 ? 162
      : (Number(person.benefit_auto_card_id || person.benefit_card_id || 0) || programCardId);
    let autoCardId = o.clearAuto ? 0 : (Number(o.autoCardId || 0) || evCard || 0);
    // (v116) Absolute 162 programme: exactly [162], extras and
    // stale suppression/provenance never stand. Hand SSNP No wins.
    const absolute162 = !o.clearAuto && programCardId === 162;
    if (absolute162) autoCardId = 162;
    const evidence = !o.clearAuto
      && !!(o.benefitEvidence || programText || evCard || autoCardId);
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
        } else if (!evidence && prevSources[String(id)] !== 'auto') {
          kept.push(id);
          if (prevSources[String(id)] === 'hand' || prevSources[String(id)] === 'pulled') {
            sources[String(id)] = prevSources[String(id)];
          }
        }
      }
      if (evidence && autoCardId && !suppressed && !kept.includes(autoCardId)) {
        kept.push(autoCardId);
        sources[String(autoCardId)] = 'auto';
      }
    }
    person.facilities_ids = kept;
    person.facilities_card_sources = sources;
    if (Object.keys(proof).length) person.facilities_card_proof = proof;
    else delete person.facilities_card_proof;
    person.benefit_auto_card_id = (evidence && autoCardId && kept.includes(autoCardId)
      && sources[String(autoCardId)] === 'auto') ? autoCardId : 0;
    if (!handSsnpNo && kept.includes(162)) {
      person.is_ssnp_covered = 1;
      person.ssnp_explicit = true;
      if (absolute162) {
        if (!Number(person.benefit_card_id || 0)) person.benefit_card_id = 162;
        delete person.benefit_card_hand_deselected;
      }
      // DSS Yes follows absolute 162 unless hand-explicit DSS No.
      if (absolute162 && Number(person.is_dss_training_or_financial_benefit) !== 1
          && !(person.dss_explicit === true
            && Number(person.is_dss_training_or_financial_benefit) === 0)) {
        person.is_dss_training_or_financial_benefit = 1;
        person.dss_explicit = true;
      }
    }
    return kept;
  }
  function resolveMemberBenefits(vmMembers, targetMemberList, defs) {
    const over = (defs && defs.member_options) || {};
    const halnagad = halnagadBenefitState(vmMembers);
    const halnagadProgram = halnagad.program;
    const halnagadIsBeneficiary = halnagad.isBeneficiary;
    const halnagadCard = halnagad.cardId;
    const headIdx = targetMemberList.findIndex(m => m && ((m.relation || '') === 'Head/Self' || Number(m.relationship_id || m.relation_id || 0) === 260));
    const headRowIdx = headIdx >= 0 ? headIdx : 0;
    const byIdx = targetMemberList.map((m, idx) => {
      const b = { ssnp: 0, ssnpProvided: false, facilities: [], facilitiesProvided: false, dss: 0, dssProvided: false, dssDetails:'', dssDetailsProvided:false }; if(m&&typeof m.dss_benefit_details==='string'&&m.dss_benefit_details.trim()){b.dssDetails=m.dss_benefit_details.trim().slice(0,255);b.dssDetailsProvided=true;} // (v132) pass-through only, string-only: blank never provided, never wipes website value
      const isHead = idx === headRowIdx;
      // (v115) Panel-owned card list: an explicit facilities_ids
      // array (even empty), sources/proof, benefit evidence or a
      // hand-deselect suppression. Provided lists are exact-set:
      // the row is corrected to precisely this list, empty too.
      const panelOwnsCards = !!m && (m.facilities_ids !== undefined || m.facilities !== undefined
        || (m.facilities_card_sources && typeof m.facilities_card_sources === 'object')
        || (m.facilities_card_proof && typeof m.facilities_card_proof === 'object')
        || !!Number(m.benefit_card_hand_deselected || 0)
        || !!benefitProgramTextOf(m) || !!Number(m.benefit_card_id || m.benefit_auto_card_id || 0));
      const handSsnpNo = !!(m && m.ssnp_explicit === true
        && Number(m.is_ssnp_covered) === 0);
      let halnagadResolved = false;
      if (isHead && halnagad.isNonReceiving && m) {
        // Waiting/inactive/deleted/application: stale auto benefit
        // must not re-promote. Hand SSNP/DSS/cards stand; otherwise
        // SSNP No + DSS No are provided so the form is corrected.
        halnagadResolved = true;
        const hgRec = { ...m };
        b.facilities = clearAutoBenefitRecord(hgRec);
        b.facilitiesProvided = true;
        b.ssnp = Number(hgRec.is_ssnp_covered) === 1 ? 1 : 0;
        b.ssnpProvided = true;
        b.dss = Number(hgRec.is_dss_training_or_financial_benefit) === 1 ? 1 : 0;
        b.dssProvided = true;
        // Preserve a hand SSNP Yes with no cards / hand DSS Yes
        // that clear-auto could not distinguish from legacy auto
        // only when explicitly marked not-auto.
        if (m.benefit_ssnp_auto === false && Number(m.is_ssnp_covered) === 1) b.ssnp = 1;
        if (m.benefit_dss_auto === false
            && Number(m.is_dss_training_or_financial_benefit) === 1) b.dss = 1;
        // Waiting/non-receiving: stale details suppressed even if
        // hand DSS Yes stands, unless explicitly hand-marked.
        if (!(m.benefit_dss_auto === false && m.dss_explicit === true)) {
          b.dssDetails = ''; b.dssDetailsProvided = false;
        }
      } else if (isHead && halnagadIsBeneficiary && !handSsnpNo) {
        // Single auto slot: halnagad contributes exactly its one
        // card, merged with strong-proof panel cards only.
        halnagadResolved = true;
        b.ssnp = 1; b.ssnpProvided = true;
        const hgRec = m || {};
        if (!benefitProgramTextOf(hgRec)) hgRec.benefit_program = halnagadProgram;
        if (!Number(hgRec.benefit_card_id || 0) && halnagadCard) hgRec.benefit_card_id = halnagadCard;
        b.facilities = sanitizeBenefitCards(hgRec, {
          autoCardId: halnagadCard, benefitEvidence: true,
        });
        b.facilitiesProvided = true;
      }
      if (m && !(isHead && halnagad.isNonReceiving)) {
        const ss = (m.is_ssnp_covered === 0 || m.is_ssnp_covered === 1 || m.is_ssnp_covered === '0' || m.is_ssnp_covered === '1') ? Number(m.is_ssnp_covered) : null;
        // Only an explicit panel SSNP wins over halnagad; an
        // unknown/default No leaves the beneficiary Yes standing.
        if (ss !== null && benefitExplicit(m, 'ssnp') && !halnagadResolved) { b.ssnp = ss; b.ssnpProvided = true; }
        if (handSsnpNo) {
          b.ssnp = 0; b.ssnpProvided = true;
          b.facilities = sanitizeBenefitCards(m, {
            autoCardId: halnagadCard || Number(m.benefit_card_id || m.benefit_auto_card_id || 0),
            benefitEvidence: halnagadResolved || !!benefitProgramTextOf(m)
              || !!Number(m.benefit_card_id || m.benefit_auto_card_id || 0),
          });
          b.facilitiesProvided = true;
        } else if (!halnagadResolved && panelOwnsCards) {
          // Non-halnagad branch prunes exactly like halnagad: a
          // benefit-evidence record keeps one auto + strong proof.
          b.facilities = sanitizeBenefitCards(m);
          b.facilitiesProvided = true;
          if (b.facilities.length || benefitProgramTextOf(m)
              || Number(m.benefit_card_id || m.benefit_auto_card_id || 0)) {
            if (!b.ssnpProvided || b.ssnp === 0) { b.ssnp = 1; b.ssnpProvided = true; }
          }
        }
        const ddRaw = (m.is_dss_training_or_financial_benefit !== undefined && m.is_dss_training_or_financial_benefit !== null) ? m.is_dss_training_or_financial_benefit : m.is_dss_training;
        const dd = (ddRaw === 0 || ddRaw === 1 || ddRaw === '0' || ddRaw === '1') ? Number(ddRaw) : null;
        if (dd !== null && benefitExplicit(m, 'dss')) { b.dss = dd; b.dssProvided = true; }
      }
      if (!(isHead && halnagad.isNonReceiving) && !b.ssnpProvided && over.is_ssnp_covered !== undefined && over.is_ssnp_covered !== null
          && benefitExplicit(over, 'ssnp')) { b.ssnp = Number(over.is_ssnp_covered); b.ssnpProvided = true; }
      if (!(isHead && halnagad.isNonReceiving) && !b.facilitiesProvided && (over.facilities_ids !== undefined || over.facilities !== undefined
            || benefitProgramTextOf(over) || Number(over.benefit_card_id || over.benefit_auto_card_id || 0))
          && !(over.ssnp_explicit === true && Number(over.is_ssnp_covered) === 0)) {
        // member_options is pruned by the same invariant; an
        // explicit empty override list is exact-set too.
        b.facilities = sanitizeBenefitCards({ ...over });
        b.facilitiesProvided = true;
        if (b.facilities.length && !b.ssnpProvided) { b.ssnp = 1; b.ssnpProvided = true; }
      }
      if (!(isHead && halnagad.isNonReceiving) && !b.dssProvided && over.is_dss_training_or_financial_benefit !== undefined && over.is_dss_training_or_financial_benefit !== null
          && benefitExplicit(over, 'dss')) { b.dss = Number(over.is_dss_training_or_financial_benefit); b.dssProvided = true; }
      if (!b.ssnpProvided && b.facilities.length) { b.ssnp = 1; b.ssnpProvided = true; }
      // Card 162 is a DSS benefit: DSS Yes unless hand-explicit No.
      if (b.ssnp === 1 && b.facilities.map(Number).includes(162) && !b.dssProvided) {
        b.dss = 1; b.dssProvided = true;
      }
      if (b.ssnp === 0 && b.ssnpProvided) { b.facilities = []; b.facilitiesProvided = true; }
      // (v132) Stale details never land when DSS No / Waiting not receiving.
      if (b.dss !== 1) { b.dssDetails = ''; b.dssDetailsProvided = false; }
      return b;
    });
    const anyDss = byIdx.some(b => b.dss === 1);
    const providedCount = byIdx.reduce((n, b) => n + ((b.ssnpProvided || b.facilitiesProvided || b.dssProvided) ? 1 : 0), 0);
    return { byIdx, halnagad, anyDss, providedCount, headIdx: headRowIdx };
  }

  // Fill every option control the old injector skipped. `memberRows` are the
  // live Vue row objects (same order as targetMemberList). `headMember` is
  // the payload head (for age/gender/relation-aware head defaults).
  // Returns an array of human-readable "not filled" notes for the result message.
  async function syncOptionSelects(vmHead, vmMembers, memberRows, targetMemberList, headTarget, headMember, defs, onlyEmpty, force, preCollectedControls, syncOpts) {
    const unfilled = [];
    // (v117) Background watcher mode: corrections/provided values
    // never overwrite a non-blank manual website edit. Explicit
    // Auto-Fill does not set this flag and keeps force behaviour.
    const background = !!(syncOpts && syncOpts.background);
    if (background) onlyEmpty = true;
    const forceSets = background
      ? { headKeys: new Set(), rowKeys: new Set(), memberByIdx: new Map() }
      : (force || { headKeys: new Set(), rowKeys: new Set() });
    // The head row is the member whose relation is Head/Self (row 0
    // when the head is in the list). Row corrections apply only to it.
    const headRowIdx = targetMemberList.findIndex(m => m && ((m.relation || '') === 'Head/Self' || Number(m.relationship_id || m.relation_id || 0) === 260));
    const onlyMemberFields = syncOpts && syncOpts.onlyMemberFields
      ? new Set(syncOpts.onlyMemberFields) : null;
    const memberOverrides = (defs && defs.member_options) || {};
    const headOverrides = (defs && defs.head_options) || {};
    // Per-member benefit (v26): Halnagad / panel member fields /
    // member_options override. Read fresh each pass so a late NID
    // verification that reveals a programme still lands.
    const benefits = resolveMemberBenefits(vmMembers, targetMemberList, defs);

    const controls = preCollectedControls
      || ((syncOpts && syncOpts.sharedControls) ? getSharedOptionControls() : collectOptionControls());
    // (v101) Watcher passes do not wait up to 3s for items: they
    // retry under their budget instead of holding the heavy gate.
    await waitForOptionItems(controls,
      syncOpts && syncOpts.waitMs !== undefined ? syncOpts.waitMs : 3000);

    // Index rendered controls by (scope, key) in DOM order.
    const byField = new Map();
    controls.forEach(c => {
      const { scope, key } = classifyControl(c);
      if (!scope || !key) return;
      const mapKey = scope + '.' + key;
      if (!byField.has(mapKey)) byField.set(mapKey, []);
      byField.get(mapKey).push(c);
    });

    const firstSelectFor = (scope, key) => {
      const list = byField.get(scope + '.' + key) || [];
      return list.find(c => c.isSelect) || null;
    };

    const hasSpouseInHousehold = targetMemberList.some(mm => mm.relation === 'Husband' || mm.relation === 'Wife');

    // Spouse-presence marital inference (v4.9.47): a Daughter-in-law
    // proves the Son is married, a Son-in-law proves the Daughter is
    // — but only when there is exactly ONE son / daughter. With
    // several, nobody knows which one is married, so they stay
    // Unmarried and the user picks it by hand.
    const countRel = (rel) => targetMemberList.filter((mm) => mm && canonicalRelationName(mm.relation) === rel).length;
    const spousePresence = {
      son: countRel('Daughter-in-law') > 0 && countRel('Son') === 1,
      daughter: countRel('Son-in-law') > 0 && countRel('Daughter') === 1
    };

    // ---- Member selects: resolve the id once per field, write into each row.
    const memberSelectFields = [
      { key: 'literacy_id', patternsOf: (p) => p.literacy, excludesOf: () => [], idsOf: (p) => p.literacyIds },
      { key: 'education_status_id', patternsOf: (p) => p.education, excludesOf: () => [], idsOf: (p) => p.educationIds },
      { key: 'livelihood_profession_id', patternsOf: (p) => p.livelihood, excludesOf: () => [], idsOf: (p) => p.livelihoodIds },
      { key: 'health_condition_id', patternsOf: (p) => p.health, excludesOf: (p) => p.healthExcludes, idsOf: (p) => p.healthIds },
      { key: 'maritial_status_id', patternsOf: (p) => p.marital, excludesOf: (p) => p.maritalExcludes, idsOf: (p) => p.maritalIds },
      { key: 'disability_type_id', patternsOf: () => [], excludesOf: () => [], idsOf: () => [] }
    ];

    for (const field of memberSelectFields) {
      if (onlyMemberFields && !onlyMemberFields.has(field.key)) continue;
      const sample = firstSelectFor('member', field.key);
      if (!sample) {
        // (v60) No rendered control for this field anywhere (its tab was
        // never opened — the site renders tab content lazily): a corrected
        // value, or an explicit panel value on an empty row, still has to
        // land — write it straight into the row models, the same
        // model-first pattern the PMT/program passes use (the select
        // renders from the model when its tab opens). A filled row
        // without a correction is never touched, so a hand-set value on
        // the form survives. A non-numeric value (a label) cannot be
        // resolved without a control's items, so it stays pending.
        for (let idx = 0; idx < targetMemberList.length; idx++) {
          const m = targetMemberList[idx];
          const row = memberRows[idx];
          if (!row) continue;
          if (field.key === 'disability_type_id' && Number(row.is_member_disabled) !== 1) continue;
          const memberForcedKeys = (forceSets.memberByIdx && forceSets.memberByIdx.get(idx)) || null;
          const isForcedRowField = (forceSets.rowKeys.has(field.key) && idx === headRowIdx)
            || (memberForcedKeys !== null && memberForcedKeys.has(field.key));
          if (!isForcedRowField && !isEmptyModelVal(row[field.key]) && !(!background && field.key === 'livelihood_profession_id' && !validLivelihoodId(row[field.key]))) continue;
          let overrideVal = memberOverrides[field.key] ?? m[field.key] ?? m[field.key.replace(/_id$/, '')];
          if (field.key === 'livelihood_profession_id' && !validLivelihoodId(overrideVal)) {
            // Invalid/cross-list/blank (v80): rescue, else derive —
            // the head row especially must never stay missing.
            if (validHeadProfessionId(overrideVal)) overrideVal = HEAD_TO_LIVELIHOOD_PROFESSION[Number(overrideVal)];
            else if (idx === headRowIdx) overrideVal = resolveHeadProfession(m, defs).livelihood_profession_id;
            else if (validHeadProfessionId(m.profession)) overrideVal = HEAD_TO_LIVELIHOOD_PROFESSION[Number(m.profession)];
            else {
              const pats0 = memberOptionPatterns(m, calculateAgeYears(m.dob), resolveGenderId(m), hasSpouseInHousehold, spousePresence);
              overrideVal = pats0.livelihoodIds[0];
            }
          }
          if (field.key === 'literacy_id') {
            const eduCorrected = (forceSets.rowKeys.has('education_status_id') && idx === headRowIdx)
              || (memberForcedKeys !== null && memberForcedKeys.has('education_status_id'));
            if (eduCorrected) {
              const eduRaw = m.education_status_id ?? m.education_status ?? row.education_status_id;
              const n = Number(eduRaw);
              overrideVal = Number.isNaN(n) ? undefined : (n === 88 ? 243 : n === 188 ? 242 : 241);
            }
          }
          let num = Number(overrideVal);
          if (field.key === 'maritial_status_id' && !Number.isNaN(num)) num = maritalIdForGender(num, resolveGenderId(m));
          if (overrideVal === undefined || overrideVal === null || String(overrideVal).trim() === '' || Number.isNaN(num)) continue;
          if (String(row[field.key] ?? '') !== String(num)) setReactive(vmMembers, row, field.key, num);
        }
        continue; // field not rendered anywhere (e.g. no disabled member)
      }
      for (let idx = 0; idx < targetMemberList.length; idx++) {
        const m = targetMemberList[idx];
        const row = memberRows[idx];
        if (!row) continue;
        if (field.key === 'disability_type_id' && Number(row.is_member_disabled) !== 1) continue;
        // A head correction (v25) overwrites the head row's value even
        // when it is already filled — but only the head row, and only
        // the corrected fields. (v53) A member correction does the
        // same for its own row: the panel recorded the field the user
        // changed on that member's card, so the corrected value
        // overwrites. Every other row stays empty-only, so a hand
        // correction ON THE FORM survives a re-fill.
        const memberForcedKeys = (forceSets.memberByIdx && forceSets.memberByIdx.get(idx)) || null;
        const isForcedRowField = (forceSets.rowKeys.has(field.key) && idx === headRowIdx)
          || (memberForcedKeys !== null && memberForcedKeys.has(field.key));
        if (onlyEmpty && !isForcedRowField && !isEmptyModelVal(row[field.key]) && !(!background && field.key === 'livelihood_profession_id' && !validLivelihoodId(row[field.key]))) continue;
        const age = calculateAgeYears(m.dob);
        const genderId = resolveGenderId(m);
        const pats = memberOptionPatterns(m, age, genderId, hasSpouseInHousehold, spousePresence);
        const patterns = field.patternsOf(pats) || [];
        let overrideVal = memberOverrides[field.key] ?? m[field.key] ?? m[field.key.replace(/_id$/, '')];
        if (field.key === 'livelihood_profession_id' && !validLivelihoodId(overrideVal)) {
          if (validHeadProfessionId(overrideVal)) overrideVal = HEAD_TO_LIVELIHOOD_PROFESSION[Number(overrideVal)];
          else if (idx === headRowIdx) overrideVal = resolveHeadProfession(m, defs).livelihood_profession_id;
          else if (validHeadProfessionId(m.profession)) overrideVal = HEAD_TO_LIVELIHOOD_PROFESSION[Number(m.profession)];
          else overrideVal = undefined; // age/gender patterns below derive it
        }
        // (v53) A corrected education re-derives the literacy: the
        // panel's literacy_id goes stale when the education is edited
        // on the card, so ignore it and derive from the corrected
        // education (the block below does that when overrideVal is
        // empty). Covers the head row too — its education correction
        // already forces the literacy field.
        if (field.key === 'literacy_id') {
          const eduCorrected = (forceSets.rowKeys.has('education_status_id') && idx === headRowIdx)
            || (memberForcedKeys !== null && memberForcedKeys.has('education_status_id'));
          if (eduCorrected) overrideVal = undefined;
        }
        // Literacy follows the education: নিরক্ষর (88) -> "cannot read
        // or write" (243); Play/KG (188) -> "read only" (242). Class 1+
        // keeps the age-derived "read and write" (241). Literacy is
        // resolved before education in this loop, so check the panel's
        // explicit education (and the row) here.
        if (field.key === 'literacy_id' && (overrideVal === undefined || overrideVal === null || String(overrideVal).trim() === '')) {
          const eduRaw = m.education_status_id ?? m.education_status ?? row.education_status_id;
          let eduLitId = null;
          if (eduRaw !== undefined && eduRaw !== null && String(eduRaw).trim() !== '') {
            if (/^\d+$/.test(String(eduRaw).trim())) {
              const n = Number(eduRaw);
              if (n === LOOKUP_IDS.education.none) eduLitId = LOOKUP_IDS.literacy.no;
              else if (n === LOOKUP_IDS.education.prePrimary) eduLitId = LOOKUP_IDS.literacy.readOnly;
            } else {
              if (OPTION_PATTERNS.educationNone.some(re => re.test(String(eduRaw)))) eduLitId = LOOKUP_IDS.literacy.no;
              else if (OPTION_PATTERNS.educationPrePrimary.some(re => re.test(String(eduRaw)))) eduLitId = LOOKUP_IDS.literacy.readOnly;
            }
          }
          if (eduLitId !== null) overrideVal = eduLitId;
        }
        // String disability type ("physical", "শারীরিক") -> real id.
        if (field.key === 'disability_type_id' && typeof overrideVal === 'string' && overrideVal.trim() && !/^\d+$/.test(overrideVal.trim())) {
          const kid = keywordToId(overrideVal, DISABILITY_TYPE_KEYWORDS);
          if (kid) overrideVal = kid;
        }
        if (field.key === 'maritial_status_id' && overrideVal !== undefined && overrideVal !== null && /^\d+$/.test(String(overrideVal).trim())) {
          overrideVal = maritalIdForGender(Number(overrideVal), genderId);
        }
        const choice = resolveOptionChoice(sample.vInst, overrideVal, patterns, field.excludesOf(pats), field.idsOf(pats));
        if (choice && choice.id !== undefined) {
          // Already correct: don't re-write (avoids re-driving a
          // filled form on every click).
          if (String(row[field.key] ?? '') !== String(choice.id)) setReactive(vmMembers, row, field.key, choice.id);
        } else if (field.key !== 'disability_type_id') {
          unfilled.push(`Member ${idx + 1}: ${field.key}`);
        } else {
          unfilled.push(`Member ${idx + 1}: disability_type_id (disabled — type unknown)`);
        }
      }
      // Fire input/change on the rendered selects so validation picks the
      // new model values up. Only safe 1:1 when counts match.
      const rendered = byField.get('member.' + field.key) || [];
      if (rendered.length === targetMemberList.length) {
        rendered.forEach((c, idx) => {
          const row = memberRows[idx];
          if (!row || isEmptyModelVal(row[field.key])) return;
          const want = String(row[field.key]);
          const shownRaw = c.vInst.internalValue ?? c.vInst.lazyValue;
          const shown = (shownRaw && typeof shownRaw === 'object')
            ? optionItemId(c.vInst, shownRaw) : shownRaw;
          if (String(shown ?? '') === want) return; // already correct: zero emits
          selectVuetifyItem(c.vInst, it => String(optionItemId(c.vInst, it)) === want,
            { modelValue: row[field.key] });
        });
      }
      // Counts mismatch: no 1:1 drive and no blanket validation
      // firing on every pass (v101).
    }

    // ---- Member radios: model first (0/1 are known), click where mapping is safe.
    const memberRadioFields = [
      { key: 'is_currently_student', valueOf: (m) => studentFlagForMember(m) },
      { key: 'is_gov_job_holder', valueOf: (m) => govtJobFlagForMember(m) },
      { key: 'is_ssnp_covered', valueOf: () => 0 },
      { key: 'is_dss_training_or_financial_benefit', valueOf: () => 0 }
    ];
    for (const field of memberRadioFields) {
      if (onlyMemberFields && !onlyMemberFields.has(field.key)) continue;
      const rendered = byField.get('member.' + field.key) || [];
      for (let idx = 0; idx < targetMemberList.length; idx++) {
        const m = targetMemberList[idx];
        const row = memberRows[idx];
        if (!row) continue;
        const overrideVal = memberOverrides[field.key];
        // A provided benefit (panel / Halnagad / override) forces the
        // radio even when the row already has a value — the user changed
        // the benefit, or the site just revealed it. A plain default
        // stays empty-only so it never clobbers a hand-set Yes.
        const ben = benefits.byIdx[idx] || null;
        let val, forceIt = false;
        if (field.key === 'is_ssnp_covered' && ben && ben.ssnpProvided) { val = ben.ssnp; forceIt = !background; }
        else if (field.key === 'is_dss_training_or_financial_benefit' && ben && ben.dssProvided) { val = ben.dss; forceIt = !background; }
        // Student flag (v54): a panel value (the user typed it, or the
        // panel derived it from a Student profession) forces the radio
        // even when the row already has a value — the panel is the
        // source of truth, and a 25+ hand-picked student must still
        // land Yes on a re-fill. A plain derivation stays empty-only.
        else if (field.key === 'is_currently_student' && m.is_currently_student !== undefined && m.is_currently_student !== null && String(m.is_currently_student).trim() !== '') { val = Number(m.is_currently_student) ? 1 : 0; forceIt = !background; }
        // Govt job holder (v63): a panel value (the panel derived it
        // from a Govt Job profession) forces the radio even when the
        // row already has a value — the panel is the source of truth,
        // and a profession change 213 -> other must still land No on
        // a re-fill. A plain derivation stays empty-only.
        else if (field.key === 'is_gov_job_holder' && m.is_gov_job_holder !== undefined && m.is_gov_job_holder !== null && String(m.is_gov_job_holder).trim() !== '') { val = Number(m.is_gov_job_holder) ? 1 : 0; forceIt = !background; }
        else { val = (overrideVal === undefined || overrideVal === null) ? field.valueOf(m) : Number(overrideVal); }
        if (onlyEmpty && !forceIt && !isEmptyModelVal(row[field.key])) continue;
        if (String(row[field.key] ?? '') !== String(val)) setReactive(vmMembers, row, field.key, val);
      }
      if (rendered.length === targetMemberList.length) {
        rendered.forEach((c, idx) => {
          const row = memberRows[idx];
          if (!row || isEmptyModelVal(row[field.key])) return;
          if (clickRadioValue(c.wrap, c.vInst, Number(row[field.key]), row[field.key])) {
            triggerVeeValidate(c.wrap);
          }
        });
      }
    }

    // ---- Member facilities (multi-select): only from explicit payload data.
    // (v115) A provided benefit list is exact-set: the row is
    // corrected to precisely the sanitized list, empty included —
    // stale website extras never stand beside the one auto card.
    // The model is written even when the control is not rendered yet
    // (v26): SSNP=1 makes the control appear on the next pass, and the
    // watcher re-runs this block — but the model must hold the cards
    // from the first pass, so a re-fill still lands them.
    targetMemberList.forEach((m, idx) => {
      if (onlyMemberFields && !onlyMemberFields.has('facilities_ids')) return;
      const row = memberRows[idx];
      if (!row) return;
      const ben = benefits.byIdx[idx] || null;
      if (ben && ben.facilitiesProvided) {
        const want = ben.facilities.map(Number);
        const cur = normalizeFacilityIds(row.facilities_ids !== undefined ? row.facilities_ids : row.facilities);
        // (v117) Manual card set stands; manual SSNP No (0) also
        // stands even though its card list is empty.
        if (background && (cur.length || Number(row.is_ssnp_covered) === 0)) return;
        if (JSON.stringify(cur) !== JSON.stringify(want)) {
          setReactive(vmMembers, row, 'facilities_ids', want.slice());
        }
        return;
      }
      // Legacy payload with no provided list: sanitized fallback
      // only, empty-only — never a wholesale union onto the row.
      const fallback = sanitizeBenefitCards({
        facilities_ids: (m && (m.facilities_ids !== undefined ? m.facilities_ids : m.facilities))
          ?? memberOverrides.facilities_ids ?? memberOverrides.facilities ?? [],
        facilities_card_sources: m && m.facilities_card_sources,
        facilities_card_proof: m && m.facilities_card_proof,
        benefit_program: m && benefitProgramTextOf(m),
        benefit_card_id: m && m.benefit_card_id,
        benefit_auto_card_id: m && m.benefit_auto_card_id,
        benefit_card_hand_deselected: m && m.benefit_card_hand_deselected,
        ssnp_explicit: m && m.ssnp_explicit,
        is_ssnp_covered: m && m.is_ssnp_covered,
      });
      if (!fallback.length) return;
      if (onlyEmpty && (!isEmptyModelVal(row.facilities_ids) || (background && Number(row.is_ssnp_covered) === 0))) return;
      if (JSON.stringify(normalizeFacilityIds(row.facilities_ids !== undefined ? row.facilities_ids : row.facilities)) !== JSON.stringify(fallback)) {
        setReactive(vmMembers, row, 'facilities_ids', fallback.slice());
      }
    });

    // ---- Head selects (data.* / form.*): drive the single rendered control.
    if (headTarget && headMember && !onlyMemberFields) {
      const headAge = calculateAgeYears(headMember.dob);
      const headGenderId = resolveGenderId({ ...headMember, relation: 'Head/Self' });
      const headPats = memberOptionPatterns(
        { ...headMember, relation: 'Head/Self' }, headAge, headGenderId, hasSpouseInHousehold, spousePresence
      );
      const fcHalPersonalMobileOnly = (typeof isHalnagadUpdatePath==='function'&&isHalnagadUpdatePath())
        || (typeof isHalnagadUpdateVm==='function'&&(isHalnagadUpdateVm(vmHead)||isHalnagadUpdateVm(vmMembers)));
      const headFields = [
        { keys: ['education_status'], patternsOf: (p) => p.education, excludesOf: () => [], idsOf: (p) => p.educationIds },
        { keys: ['profession'], patternsOf: (p) => p.profession, excludesOf: () => [], idsOf: (p) => p.professionIds },
        // Halnagad Personal Info: marital is personal, mobile only.
        ...(fcHalPersonalMobileOnly?[]:[{ keys: ['marital_status'], patternsOf: (p) => p.marital, excludesOf: (p) => p.maritalExcludes, idsOf: (p) => p.maritalIds }])
      ];
      for (const field of headFields) {
        for (const scope of ['data', 'form']) {
          for (const key of field.keys) {
            const list = byField.get(scope + '.' + key) || [];
            // Education: the head member row (সদস্য page) is the source
            // of truth — it wins over the age derivation, unless an
            // explicit head override is set. (v60) Profession / marital:
            // the panel record itself is the fallback — a value the panel
            // holds explicitly (picked on the card, or pulled from the
            // draft) must reach the head form, not just a head_options
            // override. A pulled value never becomes a correction, so it
            // only fills an EMPTY head field (the onlyEmpty skip below
            // still protects a filled one); a derived default can never
            // overwrite a verified value through this fallback.
            let overrideVal = key === 'education_status'
              ? (headOverrides[key] ?? headRowEducationId(memberRows, targetMemberList))
              : (headOverrides[key] ?? (headMember ? headMember[key] : undefined));
            if (key === 'marital_status' && overrideVal !== undefined && overrideVal !== null && /^\d+$/.test(String(overrideVal).trim())) {
              overrideVal = maritalIdForGender(Number(overrideVal), headGenderId);
            }
            if (key === 'profession' && !validHeadProfessionId(overrideVal)) {
              overrideVal = resolveHeadProfession(headMember, defs).profession;
            }
            for (const c of list) {
              if (c.vInst.disabled || c.vInst.readonly) continue;
              const currentVal = c.vInst.internalValue ?? c.vInst.lazyValue;
              // A head correction (v25) overwrites the head form's
              // value even when it is already filled — but only the
              // corrected fields. Everything else stays empty-only.
              if (onlyEmpty && !forceSets.headKeys.has(key) && !isEmptyModelVal(currentVal) && !(!background && key === 'profession' && !validHeadProfessionId(currentVal))) continue;
              const choice = resolveOptionChoice(c.vInst, overrideVal, field.patternsOf(headPats), field.excludesOf(headPats), field.idsOf(headPats));
              if (choice && choice.id !== undefined) {
                const want = String(choice.id);
                if (String(currentVal ?? '') === want
                    && String(headTarget[key] ?? '') === want) continue;
                const modelChanged = setReactive(vmHead, headTarget, key, choice.id);
                const shownChanged = selectVuetifyItem(c.vInst,
                  it => String(optionItemId(c.vInst, it)) === want,
                  { modelValue: modelChanged ? undefined : headTarget[key] });
                if (modelChanged || shownChanged) triggerVeeValidate(c.wrap);
              } else {
                unfilled.push(`Head: ${key}`);
              }
            }
            // (v60) No rendered control wrote the value (its tab was
            // never opened, or the control is disabled): a corrected
            // value, or an explicit panel value on an empty head field,
            // still has to land — write it straight into the head model;
            // the select renders from the model when its tab opens. A
            // filled head field without a correction is never touched.
            if (forceSets.headKeys.has(key) || isEmptyModelVal(headTarget[key]) || (!background && key === 'profession' && !validHeadProfessionId(headTarget[key]))) {
              const num = Number(overrideVal);
              if (overrideVal !== undefined && overrideVal !== null && String(overrideVal).trim() !== '' && !Number.isNaN(num)
                  && String(headTarget[key] ?? '') !== String(num)) {
                setReactive(vmHead, headTarget, key, num);
              }
            }
          }
        }
      }
    }

    // ---- (v38) Head id fields the pull now brings: bank + address
    // selects. The value is the form's own stored id (the panel
    // keeps it beside the resolved display name). Each entry writes
    // the MODEL when it is empty (which also drives the site's own
    // cascade watchers — division loads districts, and so on) and
    // drives the rendered select when it exists and the id is in its
    // items. A cascade that has not loaded yet simply waits for the
    // next watcher pass. branch_name is included — the existing
    // single-branch watcher only fires when exactly one branch
    // exists, so a many-branch bank needs the pulled id.
    if (headTarget && headMember && !onlyMemberFields) {
      // (v38) allVms is not a parameter here — the address tab's model
      // lives on its own component VM, so re-scan for it (the fill
      // does the same at its start and after mounting tabs).
      const afOwnerS = getCachedVueNodes().allVms.find((v) => v && v.addressForm);
      const afS = afOwnerS ? afOwnerS.addressForm : null;
      const headIdFields = [
        { scope: 'addressForm', key: 'location_type', value: headMember.address_location_type_id ?? headMember.permanent_address_location_type_id },
        { scope: 'addressForm', key: 'sub_location_type', value: headMember.address_sub_location_type_id ?? headMember.permanent_address_sub_location_type_id },
        { scope: 'addressForm', key: 'permanent_location_type', value: headMember.permanent_address_location_type_id ?? headMember.address_location_type_id },
        { scope: 'addressForm', key: 'permanent_sub_location_type', value: headMember.permanent_address_sub_location_type_id ?? headMember.address_sub_location_type_id },
        { scope: 'addressForm', key: 'division_id', value: headMember.address_division_id ?? headMember.permanent_address_division_id },
        { scope: 'addressForm', key: 'district_id', value: headMember.address_district_id ?? headMember.permanent_address_district_id },
        { scope: 'addressForm', key: 'thana_id', value: headMember.address_thana_id ?? headMember.permanent_address_thana_id },
        { scope: 'addressForm', key: 'union_id', value: headMember.address_union_id ?? headMember.permanent_address_union_id },
        { scope: 'addressForm', key: 'pouro_id', value: headMember.address_pouro_id ?? headMember.permanent_address_pouro_id },
        { scope: 'addressForm', key: 'city_id', value: headMember.address_city_id ?? headMember.permanent_address_city_id },
        { scope: 'addressForm', key: 'city_thana_id', value: headMember.address_city_thana_id ?? headMember.permanent_address_city_thana_id },
        { scope: 'addressForm', key: 'district_pouro_id', value: headMember.address_district_pouro_id ?? headMember.permanent_address_district_pouro_id },
        { scope: 'addressForm', key: 'ward_id_union', value: (headMember.address_ward_id ?? headMember.permanent_address_ward_id) === undefined ? undefined : ((headMember.address_ward_key || headMember.permanent_address_ward_key) === 'ward_id_union' ? (headMember.address_ward_id ?? headMember.permanent_address_ward_id) : undefined) },
        { scope: 'addressForm', key: 'ward_id_pouro', value: (headMember.address_ward_id ?? headMember.permanent_address_ward_id) === undefined ? undefined : ((headMember.address_ward_key || headMember.permanent_address_ward_key) === 'ward_id_pouro' ? (headMember.address_ward_id ?? headMember.permanent_address_ward_id) : undefined) },
        { scope: 'addressForm', key: 'ward_id_city', value: (headMember.address_ward_id ?? headMember.permanent_address_ward_id) === undefined ? undefined : ((headMember.address_ward_key || headMember.permanent_address_ward_key) === 'ward_id_city' ? (headMember.address_ward_id ?? headMember.permanent_address_ward_id) : undefined) },
        { scope: 'addressForm', key: 'ward_id_dist', value: (headMember.address_ward_id ?? headMember.permanent_address_ward_id) === undefined ? undefined : ((headMember.address_ward_key || headMember.permanent_address_ward_key) === 'ward_id_dist' ? (headMember.address_ward_id ?? headMember.permanent_address_ward_id) : undefined) },
        { scope: 'addressForm', key: 'permanent_division_id', value: headMember.permanent_address_division_id ?? headMember.address_division_id },
        { scope: 'addressForm', key: 'permanent_district_id', value: headMember.permanent_address_district_id ?? headMember.address_district_id },
        { scope: 'addressForm', key: 'permanent_thana_id', value: headMember.permanent_address_thana_id ?? headMember.address_thana_id },
        { scope: 'addressForm', key: 'permanent_union_id', value: headMember.permanent_address_union_id ?? headMember.address_union_id },
        { scope: 'addressForm', key: 'permanent_pouro_id', value: headMember.permanent_address_pouro_id ?? headMember.address_pouro_id },
        { scope: 'addressForm', key: 'permanent_city_id', value: headMember.permanent_address_city_id ?? headMember.address_city_id },
        { scope: 'addressForm', key: 'permanent_city_thana_id', value: headMember.permanent_address_city_thana_id ?? headMember.address_city_thana_id },
        { scope: 'addressForm', key: 'permanent_district_pouro_id', value: headMember.permanent_address_district_pouro_id ?? headMember.address_district_pouro_id },
        { scope: 'addressForm', key: 'permanent_ward_id_union', value: (headMember.permanent_address_ward_id ?? headMember.address_ward_id) === undefined ? undefined : ((headMember.permanent_address_ward_key || headMember.address_ward_key) === 'ward_id_union' ? (headMember.permanent_address_ward_id ?? headMember.address_ward_id) : undefined) },
        { scope: 'addressForm', key: 'permanent_ward_id_pouro', value: (headMember.permanent_address_ward_id ?? headMember.address_ward_id) === undefined ? undefined : ((headMember.permanent_address_ward_key || headMember.address_ward_key) === 'ward_id_pouro' ? (headMember.permanent_address_ward_id ?? headMember.address_ward_id) : undefined) },
        { scope: 'addressForm', key: 'permanent_ward_id_city', value: (headMember.permanent_address_ward_id ?? headMember.address_ward_id) === undefined ? undefined : ((headMember.permanent_address_ward_key || headMember.address_ward_key) === 'ward_id_city' ? (headMember.permanent_address_ward_id ?? headMember.address_ward_id) : undefined) },
        { scope: 'addressForm', key: 'permanent_ward_id_dist', value: (headMember.permanent_address_ward_id ?? headMember.address_ward_id) === undefined ? undefined : ((headMember.permanent_address_ward_key || headMember.address_ward_key) === 'ward_id_dist' ? (headMember.permanent_address_ward_id ?? headMember.address_ward_id) : undefined) },
        { scope:'data',key:'account_type',value:headMember.account_type },
        { scope:'data',key:'bank_division_id',value:headMember.bank_division_id||headMember.address_division_id },
        { scope:'data',key:'bank_district_id',value:headMember.bank_district_id||headMember.address_district_id },
        { scope:'data',key:'account_owner',value:headMember.account_owner_id },
        { scope:'data',key:'bank_name',value:headMember.bank_name_id },
        { scope:'data',key:'branch_name',value:undefined }, // branch only via ensureBranchInClick explicit-match
        { scope:'data',key:'mobile_operator',value:headMember.mobile_operator_id }
      ];
      const panelSameIds = panelAddressSame({ head: headMember, form_defaults: defs });
      for (const f of headIdFields) {
        const want = Number(f.value);
        if (!Number.isFinite(want) || want <= 0) continue;
        const modelObj = f.scope === 'addressForm' ? afS : headTarget;
        const modelVm = f.scope === 'addressForm' ? afOwnerS : vmHead;
        if (f.scope==='addressForm' && headTarget && f.key in headTarget && isEmptyModelVal(headTarget[f.key])) setReactive(vmHead,headTarget,f.key,want);
        if (!modelObj || !(f.key in modelObj)) continue;
        if (onlyEmpty && !isEmptyModelVal(modelObj[f.key])) continue;
        if (isEmptyModelVal(modelObj[f.key])) setReactive(modelVm, modelObj, f.key, want);
        const list = byField.get(f.scope + '.' + f.key) || [];
        for (const c of list) {
          if (!c.isSelect || c.vInst.disabled || c.vInst.readonly) continue;
          if (!Array.isArray(c.vInst.items) || !c.vInst.items.length) continue;
          const currentVal = c.vInst.internalValue ?? c.vInst.lazyValue;
          if (onlyEmpty && !isEmptyModelVal(currentVal)) continue;
          const shownId = (currentVal && typeof currentVal === 'object')
            ? optionItemId(c.vInst, currentVal) : currentVal;
          if (Number(shownId) === want) continue; // already showing it
          if (!c.vInst.items.some((it) => Number(optionItemId(c.vInst, it)) === want)) continue;
          selectVuetifyItem(c.vInst, (it) => Number(optionItemId(c.vInst, it)) === want,
            { modelValue: modelObj[f.key] });
        }
      }
    }

    // MFS name + account prefix (v120)
    try{
      const providerId=Number(headMember&&headMember.mfs_provider_id||defs.program_fields&&defs.program_fields[138]||0);
      const providerName={679:'Bkash',680:'Nagad',681:'Rocket',682:'Upay',683:'MCash'}[providerId];
      if(providerName&&headTarget&&'mfs_name' in headTarget&&isEmptyModelVal(headTarget.mfs_name)){
        let mfss=[]; for(const v of [vmHead,...getCachedVueNodes().allVms]){if(Array.isArray(v&&v.mfss))mfss=v.mfss; if(v&&v.data&&Array.isArray(v.data.mfss))mfss=v.data.mfss;}
        const hit=mfss.find(x=>String(x.name_en||x.name||x.label||'').toLowerCase().includes(providerName.toLowerCase()));
        if(hit)setReactive(vmHead,headTarget,'mfs_name',hit.id??hit.value);
      }
      if(headTarget&&headTarget.account_number){const norm=normalizeAccountNumber(headTarget.account_number,Number(headTarget.account_type)!==1);if(norm!==String(headTarget.account_number))setReactive(vmHead,headTarget,'account_number',norm);}
      if(headTarget&&headTarget.mfs_number){const norm=normalizeAccountNumber(headTarget.mfs_number,true);if(norm!==String(headTarget.mfs_number))setReactive(vmHead,headTarget,'mfs_number',norm);}
    }catch(_){}
    // ---- Address cascade: auto-pick when exactly one usable option exists.
    const geoKeyRe = /^(division|district|thana|union|ward|pouro|city|district_pouro|city_thana)(_id)?(_city|_dist|_pouro|_union)?$/;
    const geoKeyRe2 = /^(permanent_)?(division|district|thana|union|ward|pouro|city)/;
    for (const c of onlyMemberFields ? [] : controls) {
      if (!c.isSelect) continue;
      const { scope, key } = classifyControl(c);
      if (!/^(data|form|addressForm)$/.test(scope)) continue;
      if (!geoKeyRe.test(key) && !geoKeyRe2.test(key)) continue;
      if (c.vInst.disabled || c.vInst.readonly) continue;
      if (!Array.isArray(c.vInst.items) || !c.vInst.items.length) continue;
      const currentVal = c.vInst.internalValue ?? c.vInst.lazyValue;
      if (!isEmptyModelVal(currentVal)) continue;
      const usable = c.vInst.items.filter(it => {
        const v = optionItemId(c.vInst, it);
        return v !== undefined && v !== null && String(v).trim() !== '';
      });
      if (usable.length === 1) {
        if (selectVuetifyItem(c.vInst, it => it === usable[0])) triggerVeeValidate(c.wrap);
      }
    }

    // ---- Head education follows the head member row on every pass:
    // a hand correction on the সদস্য page (e.g. Class 1-4 -> "didn't
    // study") reaches the head page within a watcher tick. One way
    // only — the member row is never overwritten from the head form.
    // Runs even on empty-only passes, so it is not blocked by the
    // head field already being filled. An explicit head override
    // (form_defaults.head_options.education_status) still wins.
    const rowEdu = headRowEducationId(memberRows, targetMemberList);
    const hasHeadEduOverride = headOverrides.education_status !== undefined && headOverrides.education_status !== null;
    if (rowEdu !== null && !hasHeadEduOverride && headTarget && !onlyMemberFields && (!background || isEmptyModelVal(headTarget.education_status))) {
      for (const scope of ['data', 'form']) {
        const list = byField.get(scope + '.education_status') || [];
        for (const c of list) {
          if (!c.isSelect || c.vInst.disabled || c.vInst.readonly) continue;
          const currentVal = c.vInst.internalValue ?? c.vInst.lazyValue;
          if (String(currentVal ?? '') === String(rowEdu)
              && String(headTarget.education_status ?? '') === String(rowEdu)) continue;
          const eduModelChanged = setReactive(vmHead, headTarget, 'education_status', rowEdu);
          const eduShownChanged = selectVuetifyItem(c.vInst,
            it => String(optionItemId(c.vInst, it)) === String(rowEdu),
            { modelValue: eduModelChanged ? undefined : headTarget.education_status });
          if (eduModelChanged || eduShownChanged) triggerVeeValidate(c.wrap);
        }
      }
    }

    // ---- Literacy follows education: নিরক্ষর (88) -> cannot read or
    // write (243); Play/KG (188) -> read only (242). Fix a row whose
    // literacy was filled as "Yes" before the education was corrected
    // on the member page. Only when the payload did not set literacy
    // explicitly.
    const litControls = byField.get('member.literacy_id') || [];
    const litOneToOne = litControls.length === memberRows.length;
    targetMemberList.forEach((m, idx) => {
      if (onlyMemberFields && !onlyMemberFields.has('literacy_id')) return;
      const row = memberRows[idx];
      if (!row) return;
      const rowEduId = Number(row.education_status_id || 0);
      const wantLit = rowEduId === LOOKUP_IDS.education.none ? LOOKUP_IDS.literacy.no
        : rowEduId === LOOKUP_IDS.education.prePrimary ? LOOKUP_IDS.literacy.readOnly : null;
      if (wantLit === null) return;
      if (background && !isEmptyModelVal(row.literacy_id)) return;
      if (String(row.literacy_id ?? '') === String(wantLit)) return;
      const explicitLit = memberOverrides.literacy_id ?? m.literacy_id ?? m.literacy;
      if (explicitLit !== undefined && explicitLit !== null && String(explicitLit).trim() !== '') return;
      const litModelChanged = setReactive(vmMembers, row, 'literacy_id', wantLit);
      const c = litOneToOne ? litControls[idx] : null;
      if (c && c.isSelect && !c.vInst.disabled && !c.vInst.readonly) {
        const litShownChanged = selectVuetifyItem(c.vInst,
          it => String(optionItemId(c.vInst, it)) === String(wantLit),
          { modelValue: litModelChanged ? undefined : row.literacy_id });
        if (litModelChanged || litShownChanged) triggerVeeValidate(c.wrap);
      }
    });

    return unfilled;
  }

  /* =====================================================================
   * PMT + PROGRAM ADDITIONAL FIELDS — the "যোগ্যতার অন্যান্য তথ্য"
   * (PMT score questions) and "প্রোগ্রাম অনুযায়ী তথ্য" (program
   * counts) sections. Added 2026-11-17 after the user showed these
   * sections unfilled on the real page.
   *
   * PMT: v-selects bound to `data.application_pmt[i].sub_variables`,
   * items = the question's `children` (id + name_bn/name_en + score,
   * parent_id = question id). field_type 2 (multi) renders as a
   * checkbox grid (.fc-pmt-multi-grid). Question ids/children are the
   * REAL ones from getApplicationPageData (24 questions, captured
   * 2026-11-12).
   *
   * Program fields (Family Card, program 24): v-selects bound to
   * `values[i].allowance_program_additional_field_values_id`, items =
   * additional_field_value (id + value_bn/value_en, additional_field_id
   * = field id).
   *
   * DERIVABLE answers (filled automatically):
   *   PMT 576 ethnic minority <- is_ethnic; 530 location <- area type;
   *   1 household size, 7 children count <- household counts;
   *   12 head age band <- head DOB; 14 head education band <-
   *   head education_status; 18 spouse education band (or 604 N/A);
   *   29 remittance = No (no member abroad).
   *   Program 75/77/142 male/female/hijra counts; 96 DSS = Yes (650) if
   *   any member got the DSS benefit, else No (651);
   *   139/140/141 abroad counts = 0.
   * Everything else (house materials, water, fuel, land, rooms,
   * assets, MFS provider, ...) is FACTUAL household data the
   * bookmarklet does not have — it is left for manual selection
   * unless preset via overrides, or covered by a user default
   * (kitchen Yes 297, dining No 292, land 0.5 acre 405, diesel
   * 0 kg 596, LPG 0 kg 590 when the fuel is not LPG — all
   * overridable via form_defaults.pmt):
   *   form_defaults.pmt = { '571': 572, '47': [435, 559] }
   *   form_defaults.program_fields = { '138': 679 }
   * Numeric ids win; strings match option labels; null/false skips.
   * ===================================================================== */

  // Order matters: Q579's label contains Q548's wording, and Q25's
  // English name contains Q571's — the more specific pattern goes first.
  const PMT_QUESTION_LABELS = [
    { id: 579, re: /এলপিজি.*পরিমান|lpg/i },
    { id: 548, re: /জ্বালানির প্রধান উপকরণ|primary fuel/i },
    { id: 25, re: /জমির পরিমাণ|household land/i },
    { id: 571, re: /মালিকানা ধরণ|land ownership/i },
    { id: 576, re: /ক্ষুদ্র নৃগোষ্ঠী|ethnic minority/i },
    { id: 530, re: /কোথায় অবস্থিত|কোথায় অবস্থিত|household location/i },
    { id: 1, re: /খানার সদস্য সংখ্যা|households size/i },
    { id: 7, re: /শিশু সংখ্যা|number of children/i },
    { id: 12, re: /প্রধানের বয়স|head is aged/i },
    { id: 14, re: /খানা প্রধানের শিক্ষা|head.?s education/i },
    { id: 18, re: /স্বামীর শিক্ষা|education level of spouse/i },
    { id: 500, re: /রুম\/কক্ষ সংখ্যা|number of rooms|ঘরের সংখ্যা/i },
    { id: 36, re: /পৃথক রান্নাঘর|separate kitchen/i },
    { id: 33, re: /পৃথক খাবার ঘর|separate dining/i },
    { id: 536, re: /মেঝে বা ফ্লোর|floor/i },
    { id: 393, re: /ঘরের ছাদ|room roof/i },
    { id: 30, re: /ঘরের দেয়াল|room wall/i },
    { id: 40, re: /খাবার পানির উৎস|drinking water/i },
    { id: 41, re: /পায়খানা|টয়লেট|latrine|toilet/i },
    { id: 567, re: /বিদ্যুৎ লাইনের উৎস|source of electricity/i },
    { id: 29, re: /বিদেশে অবস্থানরত কারো|remittance/i },
    { id: 22, re: /শ্রমিক হিসেবে নিয়োজিত|members.? occupation/i },
    { id: 595, re: /ডিজেল ব্যবহার|diesel/i },
    { id: 47, re: /পরিসম্পদ|durable assets/i }
  ];
  const PROGRAM_FIELD_LABELS = [
    { id: 139, re: /বিদেশে.*পুরুষ|male member in abroad/i },
    { id: 140, re: /বিদেশে.*মহিলা|female member in abroad/i },
    { id: 141, re: /বিদেশে.*হিজড়া|hijra member in abroad/i },
    { id: 75, re: /পুরুষ সদস্য সংখ্যা|no\.? of male/i },
    { id: 77, re: /নারী সদস্য সংখ্যা|no\.? of.? female/i },
    { id: 142, re: /হিজড়া সদস্য সংখ্যা|hijra member/i },
    { id: 96, re: /সমাজসেবা অধিদপ্তর থেকে কোন প্রশিক্ষণ|training information from dss/i },
    { id: 138, re: /মোবাইল ব্যাংকিং|mfs account/i }
  ];
  function matchPmtLabel(labelTxt) {
    const s = String(labelTxt || '');
    for (const q of PMT_QUESTION_LABELS) if (q.re.test(s)) return q.id;
    return null;
  }
  function matchProgramLabel(labelTxt) {
    const s = String(labelTxt || '');
    for (const f of PROGRAM_FIELD_LABELS) if (f.re.test(s)) return f.id;
    return null;
  }

  // Education (lookup type 8) -> PMT education band. The two questions
  // use DIFFERENT child ids for the same bands (Q14: 382/383/384/385,
  // Q18: 409/410/411/412), so map through a band index, not raw ids.
  const EDU_ID_TO_BAND = {
    88: 'illit', 188: 0, 189: 0, 190: 0, 191: 0, 192: 1, 89: 1, 193: 1,
    90: 1, 91: 1, 92: 2, 93: 2, 194: 2, 195: 2, 196: 2, 197: 2, 198: 2,
    199: 0, 94: 0
  };
  const PMT_EDU_BAND = {
    14: { illit: 385, 0: 382, 1: 383, 2: 384 },
    18: { illit: 412, 0: 409, 1: 410, 2: 411 }
  };

  function identifyDynamicControl(c) {
    const expr = c.expr || '';
    const items = c.vInst && Array.isArray(c.vInst.items) ? c.vInst.items : [];
    const first = items.length ? items[0] : null;
    // Item keys identify the section exactly: PMT children carry
    // parent_id (= question id) + score; program values carry
    // additional_field_id (= field id). Lookup/geo items have neither.
    if (first && typeof first === 'object') {
      if (first.parent_id !== undefined && first.parent_id !== null && 'score' in first) {
        return { kind: 'pmt', id: Number(first.parent_id) };
      }
      if (first.additional_field_id !== undefined && first.additional_field_id !== null) {
        return { kind: 'program', id: Number(first.additional_field_id) };
      }
    }
    if (/application_pmt/.test(expr)) {
      const qid = matchPmtLabel(c.label);
      if (qid) return { kind: 'pmt', id: qid };
    }
    if (/allowance_program_additional_field_values_id/.test(expr)) {
      const fid = matchProgramLabel(c.label);
      if (fid) return { kind: 'program', id: fid };
    }
    if (first && typeof first === 'object' && 'score' in first) {
      const qid = matchPmtLabel(c.label);
      if (qid) return { kind: 'pmt', id: qid };
    }
    return null;
  }

  // PMT model state. Entries live in data.application_pmt (main form)
  // or applicationPmt (halnagad variant), and are keyed by variable_id
  // — NOT id (createEmptyApplicationPmtRow builds
  // {variable_id, sub_variables}). Matching only `id` silently skipped
  // every direct model write on the real page, leaving PMT to DOM
  // drives alone — which cannot run while the PMT tab is not open.
  function resolvePmtState(vmHead, allVms, headTarget) {
    let pmtArray = null, pmtOwnerVm = null, pmtVariables = null; const pmtArrays=[];
    const consider = (vm, arr) => { if (Array.isArray(arr) && !pmtArrays.includes(arr)) pmtArrays.push(arr); if (!pmtArray && Array.isArray(arr)) { pmtArray = arr; pmtOwnerVm = vm; } };
    if (headTarget) {
      consider(vmHead, headTarget.application_pmt);
      if (Array.isArray(headTarget.PMTVariables) && headTarget.PMTVariables.length) pmtVariables = headTarget.PMTVariables;
    }
    (allVms || []).forEach(v => {
      if (!v) return;
      if (v.data) consider(v, v.data.application_pmt);
      consider(v, v.applicationPmt);
      if (!pmtVariables && Array.isArray(v.PMTVariables) && v.PMTVariables.length) pmtVariables = v.PMTVariables;
      if (!pmtVariables && v.data && Array.isArray(v.data.PMTVariables) && v.data.PMTVariables.length) pmtVariables = v.data.PMTVariables;
    });
    // (v124) An empty first array must not shadow the populated
    // rendered/submit array: primary = longest, then most filled.
    if (pmtArrays.length > 1) {
      const score = (a) => a.length * 1000
        + a.filter((e) => e && !isEmptyModelVal(e.sub_variables)).length;
      const best = [...pmtArrays].sort((a, b) => score(b) - score(a))[0];
      if (best && best !== pmtArray) pmtArray = best;
    }
    return { pmtArray, pmtArrays, pmtOwnerVm, pmtVariables };
  }
  // PMT multi-answer set equality (v89): an explicit Q47 override
  // (including []) is exact — a removed asset must come off the
  // form, not merely have the wanted ones present.
  function pmtIdSetEqual(a, b) {
    const norm = (v) => [...new Set((Array.isArray(v) ? v : [v]).map(Number).filter((n) => Number.isFinite(n) && n > 0))].sort((x, y) => x - y);
    const aa = norm(a), bb = norm(b);
    return aa.length === bb.length && aa.every((v, i) => v === bb[i]);
  }
  function findPmtEntryIn(pmtArray, qid) {
    if (!Array.isArray(pmtArray)) return null;
    return pmtArray.find(e => e && (Number(e.variable_id) === Number(qid) || Number(e.id) === Number(qid))) || null;
  }
  // Program additional-field values + field definitions (the parent
  // owns both; DynamicAdditionalFields only renders them).
  // (v42) The allowance entry's FIELD key has TWO spellings on the
  // site, and the pull only knew one of them. The API-shaped data the
  // user pasted (and every test fixture built from it) uses the
  // SINGULAR key, allowance_program_additional_field_id — but the
  // live form's own code builds d.application_allowance_values with
  // the PLURAL key, allowance_program_additional_fields_id (verified
  // in app.ea9222ad: the fresh-form builder, the draft hydrator, the
  // submit payload builder and the merge lookup all use the plural
  // spelling), while the program component's camelCase
  // applicationAllowanceValues uses the singular one. The pull's
  // merge matched only the singular key, so every entry from the
  // draft's own snake_case list parsed as NaN and was dropped — MFS
  // stayed "—" on the live site even after the v40 empty-array fix,
  // because on the draft-edit page that list is the ONLY populated
  // one (the component's camelCase array stays empty there). Every
  // field-id match in the file now goes through this helper, which
  // accepts either spelling. The VALUE key,
  // allowance_program_additional_field_values_id, is spelled the same
  // in both shapes, so it needs no such treatment.
  function allowanceFieldId(x) {
    if (!x) return NaN;
    const v = x.allowance_program_additional_field_id ?? x.allowance_program_additional_fields_id;
    return Number(v);
  }

  function alignIndexedEntries(arr, ids, getId, createEntry, preserveUnknown){
    if(!Array.isArray(arr)||!Array.isArray(ids)||!ids.length) return arr;
    const by=new Map(); for(const e of arr){const id=Number(getId(e)); if(Number.isFinite(id)&&!by.has(id))by.set(id,e);}
    const next=ids.map(id=>by.get(Number(id))||createEntry(Number(id)));
    // Explicit fill: site binds by index, drop duplicates/unknown
    // when definitions authoritative. Background watcher passes
    // preserveUnknown: unknown manual entries survive after the
    // aligned known entries (definitions may be a subset).
    if(preserveUnknown){const known=new Set(ids.map(Number)); for(const e of arr){const id=Number(getId(e)); if(!known.has(id))next.push(e);}}
    arr.splice(0,arr.length,...next); return arr;
  }
  function canonicalCashWants(payload){
    const by=new Map(); for(const u of (payload&&Array.isArray(payload.cash_usages)?payload.cash_usages:[])){
      const id=Number(u&&(u.lookup_id??u.id)); if(!(id>=266&&id<=274))continue;
      const amt=Math.max(0,Math.round(Number(u.amount||0)||0));
      const prev=by.get(id); by.set(id,{amount:prev?Math.max(prev.amount,amt):amt,other_detail:String(u.other_detail||(prev&&prev.other_detail)||'').trim()||null,explicit_zero:u.explicit_zero===true||amt===0,detail_provided:'other_detail' in u});
    } return by;
  }
  function normalizeAccountNumber(v,isMfs){
    let x=String(v??'').replace(/[০-৯]/g,d=>String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[\s-]/g,'');
    if(isMfs){ if(/^\+88(01[3-9]\d{8})$/.test(x))x=x.slice(3); else if(/^88(01[3-9]\d{8})$/.test(x))x=x.slice(2); }
    return x;
  }
  function consentCheckboxEl(allVms){
    try{
      const els=[...document.querySelectorAll('input[type="checkbox"]')];
      const matches=els.filter(e=>{
        if(e.isConnected===false)return false;
        if(e.closest && e.closest('#fc-floating-root,#fc-helper-root'))return false;
        const wrap=e.closest?e.closest('.v-input'):null;
        const txt=((wrap&&wrap.textContent)||'')+' '+(e.name||'')+' '+(e.id||'');
        return /সম্মতি|ঘোষণা|consent|declaration/i.test(txt);
      });
      if(!matches.length)return null;
      const owners=(allVms||[]).filter(v=>v&&(!v.$el||v.$el.isConnected!==false));
      const contained=matches.find(e=>{
        const wrap=e.closest?e.closest('.v-input'):e;
        return owners.some(v=>v.$el&&typeof v.$el.contains==='function'
          &&(v.$el.contains(wrap)||v.$el.contains(e)));
      });
      if(contained)return contained;
      const provable=owners.some(v=>v.$el&&typeof v.$el.contains==='function');
      // Checkbox owner same live form: if containment is provable
      // and none matches, do not touch a stale/other-form box.
      if(provable&&owners.length)return null;
      return matches[0];
    }catch(_){return null;}
  }
  function consentStatus(vmHead,allVms,headTarget){
    for(const v of [vmHead,...(allVms||[])]){if(v&&(!v.$el||v.$el.isConnected!==false)&&'isDeclarationConsented' in v)return Number(v.isDeclarationConsented)===1?'checked':'unchecked';}
    const el=consentCheckboxEl(allVms); if(el)return el.checked?'checked':'unchecked';
    if(headTarget&&headTarget.is_declaration_consented!==undefined)return Number(headTarget.is_declaration_consented)===1?'checked':'unchecked';
    return 'not-found';
  }
  let consentContext=null; let consentManualUntick=false;
  function fcPhotoResultList(value, photoResults, statuses){
    const slots=Array.isArray(photoResults&&photoResults.slots)
      ? photoResults.slots.filter(x=>x&&(!statuses||statuses.includes(x.status)))
          .map(x=>String(x.slot||x.field||'photo'))
      : [];
    if(Array.isArray(value)){
      const out=value.map(x=>{
        if(typeof x==='string')return x;
        if(x&&typeof x==='object')return String(x.slot||x.field||x.message||'photo');
        return String(x||'photo');
      }).filter(Boolean);
      return out.length?out:slots;
    }
    if(value===true)return slots.length?slots:['photo'];
    if(typeof value==='string'&&value.trim())return [value.trim()];
    if(value&&typeof value==='object'){
      return [String(value.slot||value.field||value.message||'photo')];
    }
    return [];
  }
  function fcFirstPhotoFailure(photoResults){
    const failed=Array.isArray(photoResults&&photoResults.failed)
      ? photoResults.failed : [];
    const seen=new Set();
    for(const f of failed){
      const raw=String((f&&f.message)||'').trim();
      if(!raw)continue;
      const clean=raw.replace(/\s*\(tried \d+ times?\)\s*$/i,'').trim();
      const key=clean.toLowerCase();
      if(seen.has(key))continue;
      seen.add(key);
      if(/superseded|stopped by user/i.test(clean))continue;
      return clean;
    }
    return '';
  }
  function consentMissingFields(vmHead,vmMembers,allVms,headTarget,targetMemberList,counts,defs,extras){
    const missing=[]; const add=x=>{if(x&&!missing.includes(x))missing.push(x);};
    const ht=headTarget||getHeadTargetObj(vmHead)||{};
    const mob=toEnDigits(String(ht.mobile||'')).replace(/\D+/g,'');
    if(!/^01\d{9}$/.test(mob))add('Mobile number');
    if(!String(ht.name_bn||'').trim())add('Head name (Bangla)');
    if(!String(ht.name_en||'').trim())add('Head name (English)');
    if(!(ht.verification_number||ht.nid||ht.brn_id))add('Head NID/BRN');
    if(!(ht.date_of_birth||ht.dob))add('Head date of birth');
    if(isEmptyModelVal(ht.education_status))add('Head education');
    if(isEmptyModelVal(ht.profession)||!validHeadProfessionId(ht.profession))add('Head profession');
    if(isEmptyModelVal(ht.marital_status))add('Head marital status');
    if(Number(ht.account_type)===1){ if(isEmptyModelVal(ht.bank_name))add('Bank name'); if(isEmptyModelVal(ht.branch_name)||String(ht.branch_name)==='0')add('Bank branch'); }
    else if(Number(ht.account_type)===2){ if(isEmptyModelVal(ht.mfs_name))add('MFS name'); }
    else add('Account type');
    if(targetMemberList&&targetMemberList.length&&counts&&defs){
      let full=false; try{full=isFormFullyFilled(vmHead,vmMembers,allVms,ht,targetMemberList,counts,defs);}catch(_){}
      if(!full)add('Member/PMT/Programme fields');
    }
    const ex=extras||{};
    // (v138) One message per photo slot: a failed slot is also
    // required-missing, and optionUnfilled may repeat it as
    // "Required photo missing: applicant" — report it once.
    const photoSlotOf=(x)=>{
      const t=String(x||'').toLowerCase();
      if(/applicant|\bimage\b/.test(t))return 'image';
      if(/signature/.test(t))return 'signature';
      if(/house/.test(t))return 'house_image';
      return t;
    };
    // (v141) Pending-verification slots report ONE pending
    // message only: never also failed/required for the same slot
    // (live status showed all three for pre-Verify photos).
    const pendingSlots=new Set();
    if(ex.photoResults){
      fcPhotoResultList(ex.photoResults.pendingVerification,ex.photoResults,
        ['pending-verification','pending']).forEach(x=>pendingSlots.add(photoSlotOf(x)));
      fcPhotoResultList(ex.photoResults.deferred,ex.photoResults,
        ['pending-verification','pending','deferred']).forEach(x=>pendingSlots.add(photoSlotOf(x)));
    }
    try{
      const pp0=(typeof photoWatchState!=='undefined'&&photoWatchState)
        ? photoWatchState.pendingVerification : null;
      if(pp0&&Date.now()<=(pp0.expiresAt||0)
          &&pp0.payload&&Array.isArray(pp0.payload.images)){
        pp0.payload.images.forEach(im=>{ if(im&&im.slot)pendingSlots.add(photoSlotOf(im.slot)); });
      }
    }catch(_){}
    const failedSlots=new Set(ex.photoResults
      ? fcPhotoResultList(ex.photoResults.failed,ex.photoResults,['failed'])
          .map(photoSlotOf).filter(x=>!pendingSlots.has(x)) : []);
    (Array.isArray(ex.optionUnfilled)?ex.optionUnfilled:[]).forEach(x=>{
      const t=String(x);
      if(/^Required photo missing:/i.test(t)
          && (failedSlots.has(photoSlotOf(t))
            || pendingSlots.has(photoSlotOf(t))))return;
      add(t);
    });
    (Array.isArray(ex.landingPending)?ex.landingPending:[])
      .forEach(x=>add('Correction not landed: '+x));
    if(ex.photoResults){
      const pr=ex.photoResults;
      const failed=fcPhotoResultList(pr.failed,pr,['failed'])
        .filter(slot=>!pendingSlots.has(photoSlotOf(slot)));
      if(failed.length){
        const firstFailure=fcFirstPhotoFailure(pr);
        add('Photo upload failed: '+failed.join(', ')
          +(firstFailure?' — '+firstFailure:''));
      }
      // Boolean pendingVerification/deferred shapes normalize:
      // consent must not tick until verification + upload land.
      const pending=fcPhotoResultList(pr.pendingVerification,pr,
        ['pending-verification','pending']);
      if(pending.length)add('Photo pending NID verification: '+pending.join(', '));
      else {
        const deferred=fcPhotoResultList(pr.deferred,pr,
          ['pending-verification','pending','deferred']);
        if(deferred.length)add('Photo pending: '+deferred.join(', '));
      }
      const required=fcPhotoResultList(pr.requiredMissing,pr,['missing','required-missing'])
        .filter(slot=>!failedSlots.has(photoSlotOf(slot))
          &&!pendingSlots.has(photoSlotOf(slot)));
      if(required.length)add('Required photo missing: '+required.join(', '));
    }
    // Existing pending-verification record blocks even when the
    // website already shows stored photos from another upload.
    try{
      const pp=(typeof photoWatchState!=='undefined'&&photoWatchState)
        ? photoWatchState.pendingVerification : null;
      if(pp&&Date.now()<=(pp.expiresAt||0)){
        const ppId=pp.headId||pp.headNid||fcPayloadHeadId(pp.payload);
        const live=fcLiveIdentityState(allVms,ppId);
        if(!ppId||live.matched){
          const slots=(pp.payload&&Array.isArray(pp.payload.images))
            ? pp.payload.images.map(im=>im&&im.slot).filter(Boolean) : [];
          add('Photo pending NID verification: '+(slots.length?slots.join(', '):'photo'));
        }
      }
    }catch(_){}
    try{
      const st=(typeof photoWatchState!=='undefined')?photoWatchState:null;
      if(st&&st.pendingClaim)add('Photo upload in flight');
      else if(typeof photoUploadInFlight!=='undefined'&&photoUploadInFlight
          &&ex.photoResults&&(ex.photoResults.pendingVerification||ex.photoResults.deferred)){
        add('Photo upload in flight');
      }
    }catch(_){}
    if(ex.cashUsage&&Array.isArray(ex.cashUsage.warnings))ex.cashUsage.warnings.forEach(x=>add(String(x)));
    return missing;
  }
  function applyConsentValue(vmHead,allVms,headTarget,want){
    // Normal form only. Halnagad consent is manual only and this
    // helper must never be called for it.
    if(fcOnHalnagadForm(allVms))return false;
    const val=want?1:0; let touched=false; const seen=new Set();
    for(const v of [vmHead,...(allVms||[])]){
      if(!v||seen.has(v))continue; seen.add(v);
      if(v.$el&&v.$el.isConnected===false)continue;
      const isFormVm=('isDeclarationConsented' in v)||typeof v.markDraftModuleDirty==='function'||Array.isArray(v.familyMembers);
      if(!isFormVm)continue;
      if(!('isDeclarationConsented' in v)&&v!==vmHead)continue;
      setReactive(v,v,'isDeclarationConsented',val); touched=true;
      if(v.data&&typeof v.data==='object'&&'is_declaration_consented' in v.data)setReactive(v,v.data,'is_declaration_consented',val);
      try{if(typeof v.markDraftModuleDirty==='function')v.markDraftModuleDirty('consent');}catch(_){}
      try{if(typeof v.$forceUpdate==='function')v.$forceUpdate();}catch(_){}
    }
    if(headTarget&&'is_declaration_consented' in headTarget)setReactive(vmHead,headTarget,'is_declaration_consented',val);
    const el=consentCheckboxEl(allVms);
    if(el){el.checked=!!want; try{el.setAttribute&&el.setAttribute('aria-checked',want?'true':'false');}catch(_){}
      const wrap=el.closest?el.closest('.v-input'):null;
      if(wrap&&wrap.__vue__){const cv=wrap.__vue__; try{cv.internalValue=val;cv.lazyValue=val;if('isActive' in cv)cv.isActive=!!want;cv.$forceUpdate&&cv.$forceUpdate();}catch(_){}}
    }
    return touched||!!el;
  }
  function fcConsentFreshExtras(nodes, photoResults){
    const freshExtras={optionUnfilled:[],landingPending:[],
      photoResults:photoResults||null,cashUsage:null};
    try{
      const mv=findUploadMediaVm(nodes.vmHead,nodes.allVms);
      if(mv){
        // (v138) Current server/preview proof wins over stale
        // photoResults: a slot with a stored path or a real
        // preview is not failed/required-missing anymore.
        const stored=new Set();
        const req=[];
        for(const f of ['image','signature','house_image']){
          let has=false;
          try{has=!!storedMediaPath(mv,f);}catch(_){}
          if(!has){
            const spec=(typeof MEDIA_SLOT_KEYS!=='undefined')
              ? MEDIA_SLOT_KEYS[f] : null;
            const pk=spec&&spec.preview&&spec.preview[0];
            const prev=pk?(mv[pk]||(mv.data&&mv.data[pk])||null):null;
            const hk=(typeof HALNAGAD_PHOTO_KEYS!=='undefined')
              ? HALNAGAD_PHOTO_KEYS[f] : null;
            const dataUrl=hk?mv[hk.dataUrl]||null:null;
            has=!isPlaceholderPhotoValue(prev)||!isPlaceholderPhotoValue(dataUrl);
            try{has=has&&!photoSlotMissingFlag(mv,f);}catch(_){}
          }
          if(has)stored.add(f); else req.push(f);
        }
        const base=freshExtras.photoResults||{};
        const keepFailed=(Array.isArray(base.failed)?base.failed:[])
          .filter(x=>!stored.has(String((x&&x.slot)||x)));
        freshExtras.photoResults={...base,failed:keepFailed,
          requiredMissing:req,
          slots:(Array.isArray(base.slots)?base.slots:[]).map(x=>
            stored.has(String((x&&x.slot)||''))
              ? {...x,status:'uploaded'} : x)};
      }
    }catch(_){}
    return freshExtras;
  }
  function fcConsentReevaluateAfterHeal(reason, photoResults){
    // Normal-form watcher heal re-evaluation only. Halnagad:
    // never auto-tick, auto-untick or evaluate consent.
    try{
      if(!fcInjectorAlive())return false;
      const ctx=consentContext;
      if(!ctx)return false;
      // consent expiry checked first
      const expiresAt=ctx.expiresAt||((ctx.at||0)+600000);
      if(Date.now()>expiresAt){consentContext=null;return false;}
      if(ctx.kind!=='normal')return false;
      const nodes=getVueNodes();
      if(fcOnHalnagadForm(nodes.allVms))return false;
      if(ctx.binding&&!fcBindingStillValid(ctx.binding,nodes.allVms))return false;
      if(!ctx.headId)return false; // blank identity fail closed
      {
        const live=fcLiveIdentityState(nodes.allVms,ctx.headId);
        if(!live.matched)return false; // blank/mismatch fail closed
      }
      if(ctx.skippedTabs&&ctx.skippedTabs.length)return false;
      // (v141) No consent tick/removal/toast before Verify.
      if(!fcStrictVerified(ctx.headId,nodes.allVms))return false;
      const ht=getHeadTargetObj(nodes.vmHead);
      const missing=consentMissingFields(nodes.vmHead,nodes.vmMembers,
        nodes.allVms,ht,ctx.targetMemberList,ctx.counts,ctx.defs,
        fcConsentFreshExtras(nodes,photoResults));
      if(missing.length){
        applyConsentValue(nodes.vmHead,nodes.allVms,ht,false);
        consentManualUntick=false;
        try{window.dispatchEvent(new CustomEvent(fcEvent('WEBSITE_TOAST'),
          {detail:{kind:'warning',
            text:'Consent tick removed — missing: '+missing.join('; ')}}));}catch(_){}
        return false;
      }
      if(consentManualUntick)return false;
      applyConsentValue(nodes.vmHead,nodes.allVms,ht,true);
      return true;
    }catch(_){return false;}
  }
  function installConsentGuard(){
    if(typeof document==='undefined'||!document.addEventListener)return;
    const handler=(event)=>{
      if(!fcInjectorAlive())return;
      const t=event&&event.target; if(!t||(t.closest&&t.closest('#fc-floating-root,#fc-helper-root')))return;
      const wrap=t.closest?t.closest('.v-input'):null; if(!wrap)return;
      if(!/সম্মতি|ঘোষণা|consent|declaration/i.test(wrap.textContent||''))return;
      const input=wrap.querySelector?wrap.querySelector('input[type="checkbox"]'):null; if(!input||input.disabled)return;
      setTimeout(()=>{
        if(!fcInjectorAlive())return;
        let nodes; try{nodes=getVueNodes();}catch(_){return;}
        // Halnagad consent manual only: never evaluate/remove/tick.
        if(fcOnHalnagadForm(nodes.allVms))return;
        const ctx=consentContext;
        if(!ctx||ctx.kind!=='normal')return;
        // consent expiry checked first, before identity/skipped/tick work
        const expiresAt=ctx.expiresAt||((ctx.at||0)+600000);
        if(Date.now()>expiresAt){consentContext=null;return;}
        if(ctx.binding&&!fcBindingStillValid(ctx.binding,nodes.allVms))return;
        if(ctx.headId){
          const live=fcLiveIdentityState(nodes.allVms,ctx.headId);
          if(!live.matched)return; // blank live identity fails closed
        }
        const ht=getHeadTargetObj(nodes.vmHead);
        if(ctx.skippedTabs&&ctx.skippedTabs.length){
          applyConsentValue(nodes.vmHead,nodes.allVms,ht,false);
          try{window.dispatchEvent(new CustomEvent(fcEvent('WEBSITE_TOAST'),{detail:{kind:'warning',text:'Consent tick removed — earlier tabs skipped: '+ctx.skippedTabs.join(', ')}}));}catch(_){}
          return;
        }
        const missing=consentMissingFields(nodes.vmHead,nodes.vmMembers,nodes.allVms,ht,ctx.targetMemberList,ctx.counts,ctx.defs,fcConsentFreshExtras(nodes,null));
        const cv=wrap.__vue__;
        const wantNow=cv&&cv.internalValue!==undefined?Number(cv.internalValue)===1:!!input.checked;
        if(missing.length){
          applyConsentValue(nodes.vmHead,nodes.allVms,ht,false); consentManualUntick=false;
          try{window.dispatchEvent(new CustomEvent(fcEvent('WEBSITE_TOAST'),{detail:{kind:'warning',text:'Consent tick removed — missing: '+missing.join('; ')}}));}catch(_){}
        }else{ applyConsentValue(nodes.vmHead,nodes.allVms,ht,wantNow); consentManualUntick=!wantNow; }
      },50);
    };
    document.addEventListener('click',handler,true);
    fcInjectorListeners.push(['__document_click__',handler,true]);
  }
  installConsentGuard();

  function resolveProgramState(vmHead, allVms, headTarget) {
    // (v40) Prefer a NON-EMPTY applicationAllowanceValues array: the
    // main form component initialises it to [] and it only fills when
    // the draft data lands, so taking the first array found (v38)
    // let an empty array shadow the populated one on the program
    // component — and the pull then read MFS as unanswered even
    // though বিকাশ was selected on the program tab. If every array
    // is empty, fall back to the first one found (the fill only ever
    // mutates entries that already exist, so returning the populated
    // array is safe for it too).
    let values = null, fields = null, firstValues = null;
    const valuesArrays = [];
    const consider = (v) => {
      if (!v) return;
      // (v118) The normal form's live/submit programme model is
      // snake-case data.application_allowance_values; the programme
      // component uses camelCase applicationAllowanceValues. The
      // v108 fix collected BOTH distinct arrays and filled/verified
      // every one; the v110 base (from v106) dropped it, so an
      // unopened Programme tab wrote nowhere on the first click and
      // only the (now removed) normal watcher masked it. Collect
      // every distinct array again — a filled shadow array must
      // never hide a blank rendered/submit array.
      for (const arr of [v.applicationAllowanceValues, v.application_allowance_values]) {
        if (!Array.isArray(arr) || valuesArrays.includes(arr)) continue;
        valuesArrays.push(arr);
        if (!firstValues) firstValues = arr;
        if (!values && arr.length) values = arr;
      }
      if (!fields && Array.isArray(v.displayAdditionalFields) && v.displayAdditionalFields.length) fields = v.displayAdditionalFields;
      if (v.data && v.data !== v) consider(v.data);
    };
    consider(vmHead);
    if (headTarget) consider(headTarget);
    (allVms || []).forEach(consider);
    return { values: values || firstValues, valuesArrays, fields };
  }

  // (v118) Deterministic programme option ids when the field
  // definitions are not mounted (Programme tab never opened):
  // count fields are base+number (same bases the pull naming uses,
  // PROGRAM_COUNT_BASE below), DSS 96 is 650/651, MFS/abroad arrive
  // as numeric overrides. Ranges are the site's option counts;
  // out-of-range counts resolve to null (reported, never guessed).
  const PROGRAM_COUNT_RANGE = { 75: [0, 10], 77: [1, 10], 142: [0, 6], 139: [0, 6], 140: [0, 6], 141: [0, 6] };
  function programFallbackId(fid, derived, progOverrides) {
    const ov = progOverrides ? (progOverrides[fid] ?? progOverrides[String(fid)]) : undefined;
    if (ov !== undefined && ov !== null && ov !== false && /^\d+$/.test(String(ov).trim())) return Number(ov);
    if (derived && typeof derived === 'object' && derived.number !== undefined) {
      const base = (typeof PROGRAM_COUNT_BASE !== 'undefined') ? PROGRAM_COUNT_BASE[fid] : undefined;
      const range = PROGRAM_COUNT_RANGE[fid];
      const num = Number(derived.number);
      if (base === undefined || !Number.isFinite(num)) return null;
      if (range && (num < range[0] || num > range[1])) return null;
      if (Number(fid) === 77 && num === 0) return null; // no 0 option
      return base + num;
    }
    if (typeof derived === 'number') return derived;
    return null;
  }

  // Cash usage — the 2500 Tk distribution (v27). The form component
  // holds cashUsageRows (one row per type-46 category: lookup_id,
  // amount, other_detail, value_bn/value_en, keyword). The panel sends
  // payload.cash_usages = [{lookup_id, amount, other_detail}]; the
  // site's own buildCashUsagesPayload reads the rows back on submit,
  // so writing the rows IS the fill. A panel-provided amount is a
  // deliberate user choice, so it overwrites the row (like a provided
  // benefit), it does not wait for the row to be empty. The panel
  // already caps the total at the site's cash_usage_cap (2500).
  // Effective cash total (v96): website rows merged with the panel
  // amounts that overwrite them. Users who filled cash usage
  // directly on the website keep their total when the panel sends
  // nothing; a panel amount replaces only its own category.
  // cashVerified is false when the site rows cannot be read, so
  // the panel must not claim the total is definitely wrong.
  function effectiveCashUsage(vmHead, allVms, payload) {
    const wants = canonicalCashWants(payload);
    const owners=[]; for(const v of [vmHead,...(allVms||[])]) if(v&&Array.isArray(v.cashUsageRows)&&!owners.includes(v))owners.push(v);
    const owner=owners[0]||vmHead;
    if(!owner)return{wants,owner:null,owners,rows:[],effectiveTotal:null,cashVerified:false,cap:Number(payload&&payload.cash_usage_cap)||2500,unmatched:[...wants.keys()]};
    for(const o of owners) if((!o.cashUsageRows.length)&&typeof o.ensureCashUsageRows==='function')try{o.ensureCashUsageRows();}catch(_){}
    const rows=Array.isArray(owner.cashUsageRows)?owner.cashUsageRows:[];
    const cap=Number(owner.cashUsageCapOverride||owner.cash_usage_cap||payload&&payload.cash_usage_cap||2500)||2500;
    if(!rows.length)return{wants,owner,owners,rows,effectiveTotal:null,cashVerified:false,cap,unmatched:[...wants.keys()]};
    let effectiveTotal=0; const seen=new Set();
    for(const row of rows){const lid=Number(row.lookup_id||0);seen.add(lid);const w=wants.get(lid);effectiveTotal+=w?w.amount:Math.max(0,Number(row.amount||0)||0);}
    return{wants,owner,owners,rows,effectiveTotal,cashVerified:true,cap,unmatched:[...wants.keys()].filter(id=>!seen.has(id))};
  }
  function syncCashUsage(vmHead, allVms, payload, syncOpts) {
    const background=!!(syncOpts&&syncOpts.background); const eff=effectiveCashUsage(vmHead,allVms,payload);
    if(!eff.wants.size||!eff.owner)return{filled:0,total:0,effectiveTotal:eff.effectiveTotal,cashVerified:eff.cashVerified,cap:eff.cap,unmatched:eff.unmatched};
    let filled=0,total=0;
    for(const owner of eff.owners){ for(const row of owner.cashUsageRows||[]){const w=eff.wants.get(Number(row.lookup_id||0));if(!w)continue;
      if((!background||!Number(row.amount||0))&&Number(row.amount||0)!==w.amount)setReactive(owner,row,'amount',w.amount);
      if(w.detail_provided&&(!background||isEmptyModelVal(row.other_detail))&&String(row.other_detail||'')!==(w.other_detail||''))setReactive(owner,row,'other_detail',w.other_detail);
      if(owner===eff.owner){filled++;total+=w.amount;}
    }}
    const other=eff.wants.get(274); const warnings=[];
    if(other&&other.amount>0&&!other.other_detail)warnings.push('Cash Other detail missing');
    if(other&&other.amount===0&&other.other_detail)warnings.push('Cash Other detail without amount');
    if(eff.unmatched.length)warnings.push('Cash category not on form: '+eff.unmatched.join(','));
    if(eff.effectiveTotal!==null&&eff.effectiveTotal>eff.cap)warnings.push('Cash total over cap '+eff.cap);
    return{filled,total,effectiveTotal:eff.effectiveTotal,cashVerified:eff.cashVerified,cap:eff.cap,unmatched:eff.unmatched,warnings};
  }

  // Read the cash usage rows back for Pull Draft, so the panel can
  // show (and correct) amounts already on the form (v27).
  function readCashUsages(vmHead, allVms) {
    const owner = (allVms || []).find((v) => v && Array.isArray(v.cashUsageRows)) || vmHead;
    if (!owner || !Array.isArray(owner.cashUsageRows)) return { usages: [], cap: 2500 };
    const cap = Number(owner.cashUsageCapOverride || owner.cash_usage_cap || 2500) || 2500;
    const usages = owner.cashUsageRows
      .filter((r) => r && (Number(r.amount || 0) > 0 || String(r.other_detail||'').trim()))
      .map((r) => ({ lookup_id: Number(r.lookup_id || 0), amount: Math.max(0,Math.round(Number(r.amount || 0)||0)), other_detail: r.other_detail || null }));
    return { usages, cap };
  }

  // Rooms Q500 (v71): the site filters Q500 OUT of PMTVariables /
  // applicationPmt — the rooms select binds a scalar instead:
  // data.no_of_room (main form) or vm.no_of_room (Halnagad update),
  // option ids 501-520. Writing an applicationPmt Q500 entry (the
  // old path) changed nothing on screen. Panel pick wins.
  // Panel income may be typed with commas / Bangla digits.
  function panelIncomeValue(m) {
    const raw = m && m.estimate_annual_income;
    if (raw === undefined || raw === null || String(raw).trim() === '') return null;
    const n = Number(toEnDigits(String(raw)).replace(/[^0-9.]/g, ''));
    return Number.isFinite(n) ? n : null;
  }
  function roomsOptionId(v) {
    const n = Number(v);
    if (n >= 501 && n <= 520) return n;
    if (n >= 1 && n <= 20) return 500 + n;
    return null;
  }
  function roomsScalarOwners(vmHead, allVms, headTarget) {
    const owners = [];
    const seen = new Set();
    const add = (vm, obj) => { if (obj && 'no_of_room' in obj && !seen.has(obj)) { seen.add(obj); owners.push({ vm, obj }); } };
    add(vmHead, headTarget);
    (allVms || []).forEach((v) => { if (v) { add(v, v); add(v, v.data); } });
    if (vmHead) { add(vmHead, vmHead); add(vmHead, vmHead.data); }
    return owners;
  }
  function applyRoomsScalar(vmHead, allVms, headTarget, roomsRaw, syncOpts) {
    const rooms = roomsOptionId(roomsRaw);
    if (!rooms) return false;
    let done = false;
    const changedVms = new Set();
    for (const { vm, obj } of roomsScalarOwners(vmHead, allVms, headTarget)) {
      if (syncOpts && syncOpts.background && Number(obj.no_of_room) > 0) continue;
      if (Number(obj.no_of_room) !== rooms) {
        setReactive(vm, obj, 'no_of_room', rooms);
        done = true; if (vm) changedVms.add(vm);
      }
    }
    for (const vm of changedVms) {
      try {
        if (typeof vm.syncPmtScoresFromSelection === 'function') vm.syncPmtScoresFromSelection();
        else if (Array.isArray(vm.no_of_rooms) && vm.no_of_rooms.length && typeof vm.onChange === 'function') vm.onChange(rooms);
      } catch (_) {}
    }
    return done;
  }
  function roomsScalarWiped(vmHead, allVms, headTarget, roomsRaw) {
    const rooms = roomsOptionId(roomsRaw);
    if (!rooms) return false;
    const owners = roomsScalarOwners(vmHead, allVms, headTarget);
    return owners.length > 0 && owners.some(({ obj }) => !(Number(obj.no_of_room) > 0));
  }

  // Household Size (v77): PMT Q1's answer also lives in a scalar —
  // data.house_size (main form) or vm.house_size (halnagad update,
  // top-level, NOT vm.form). The site validates familyMembers.length
  // against it ("প্রয়োজন 0 টি" when it ends 0/blank after a load()
  // rebuild). The real row count (head + members) is the truth;
  // a stale defs/dump 0 must never win over it.
  function householdSizeNumber(v) {
    const m = toEnDigits(String(v ?? '')).match(/\d+/);
    const n = m ? parseInt(m[0], 10) : 0;
    return Number.isFinite(n) && n > 0 ? n : 0;
  }
  function desiredHouseholdSize(defs, targetMemberList, payload) {
    return Array.isArray(targetMemberList) ? targetMemberList.length : 0;
  }
  function houseSizeScalarOwners(vmHead, allVms, headTarget) {
    const owners = [];
    const seen = new Set();
    const add = (vm, obj) => { if (obj && 'house_size' in obj && !seen.has(obj)) { seen.add(obj); owners.push({ vm, obj }); } };
    add(vmHead, headTarget);
    (allVms || []).forEach((v) => { if (v) { add(v, v); add(v, v.data); } });
    if (vmHead) { add(vmHead, vmHead); add(vmHead, vmHead.data); }
    return owners;
  }
  function applyHouseSizeScalar(vmHead, allVms, headTarget, totalRaw, syncOpts) {
    const total = householdSizeNumber(totalRaw);
    if (!total) return false; // never write 0/blank over a correct size
    let done = false;
    const changedVms = new Set();
    for (const { vm, obj } of houseSizeScalarOwners(vmHead, allVms, headTarget)) {
      if (syncOpts && syncOpts.background && householdSizeNumber(obj.house_size) > 0) continue;
      if (householdSizeNumber(obj.house_size) !== total) {
        setReactive(vm, obj, 'house_size', total);
        done = true; if (vm) changedVms.add(vm);
      }
    }
    for (const vm of changedVms) {
      try { if (typeof vm.syncPmtScoresFromSelection === 'function') vm.syncPmtScoresFromSelection(); } catch (_) {}
    }
    return done;
  }
  function houseSizeScalarWiped(vmHead, allVms, headTarget, totalRaw) {
    const total = householdSizeNumber(totalRaw);
    if (!total) return false;
    const owners = houseSizeScalarOwners(vmHead, allVms, headTarget);
    return owners.length > 0 && owners.some(({ obj }) => !(householdSizeNumber(obj.house_size) > 0));
  }
  // PMT Q1 entry must hold the child whose label is the total.
  function applyHouseSizePmtEntry(vm, allVms, totalRaw, syncOpts) {
    const total = householdSizeNumber(totalRaw);
    if (!total) return false;
    const { pmtArray, pmtOwnerVm, pmtVariables } = resolvePmtState(vm, allVms && allVms.length ? allVms : [vm], vm && vm.form);
    const entry = findPmtEntryIn(pmtArray, 1);
    const question = Array.isArray(pmtVariables) ? pmtVariables.find((q) => Number(q.id) === 1) : null;
    if (!entry || !question || !Array.isArray(question.children)) return false;
    const child = question.children.find((c) => householdSizeNumber(c && (c.name_en ?? c.name_bn)) === Math.min(10, total));
    if (!child || Number(entry.sub_variables) === Number(child.id)) return false;
    if (syncOpts && syncOpts.background && !isEmptyModelVal(entry.sub_variables)) return false;
    setReactive(pmtOwnerVm || vm, entry, 'sub_variables', child.id);
    return true;
  }

  // Agriculture Q22 (v85): any member কৃষিকাজ (210) or head Farmer
  // (151) forces PMT Q22 কৃষি খাতে শ্রম (402), even over a filled
  // wrong/pulled answer. Panel sends same derivation; injector
  // re-derives from payload/live rows so stale override cannot win.
  function hasAgricultureProfession(headMember, targetMemberList, memberRows, headTarget) {
    if (headMember && (Number(headMember.profession) === 151 || Number(headMember.livelihood_profession_id) === 210)) return true;
    if (headTarget && Number(headTarget.profession) === 151) return true;
    if ((targetMemberList || []).some((m) => m && (Number(m.livelihood_profession_id) === 210 || Number(m.profession) === 151))) return true;
    return (memberRows || []).some((r) => r && Number(r.livelihood_profession_id) === 210);
  }
  // Q22 occupation state (v97). Options: 402 কৃষি খাতে শ্রম,
  // 403 অকৃষি খাতে শ্রম, 404 শ্রমিক/দিনমজুর নেই.
  // - Agriculture (member 210 / head Farmer 151) forces 402.
  // - Labour-like professions are AMBIGUOUS for 402 vs 403 and are
  //   never silently classified: member 214 কৃষি/অকৃষি দিনমজুর
  //   (the label itself spans both), 215 Garment Worker, 216
  //   Rickshaw/Van Driver, 217 Transport Worker, 218 Hotel/
  //   Restaurant Worker, 219 Domestic Worker, 221 Apprentice
  //   (all শ্রমিক/worker-like, mapping to head Laborer), and head
  //   109 শ্রমজীবী/Laborer + 150 দিনমজুর/Day Laborer. A hand pick
  //   (form_defaults.pmt[22]) or pulled answer is preserved;
  //   otherwise Q22 stays blank for a manual pick (warning).
  // - No agriculture and no labour-like profession: default 404,
  //   unless a hand/pulled answer exists (that is preserved).
  // exact = the value watcher/refill completeness must see, or
  // null when ambiguous with no hand/pulled answer (or explicit
  // null/false opt-out). derived = value Auto-Fill may write
  // without a hand/pulled answer (402/404), else null.
  function q22OccupationState(headMember, targetMemberList, memberRows, headTarget, defs) {
    const ov = defs && defs.pmt ? (defs.pmt[22] ?? defs.pmt['22']) : undefined;
    if (ov === null || ov === false) {
      return { kind: 'opt-out', exact: null, derived: null, hand: null, pulled: null, handPresent: false };
    }
    const valid = (v) => [402, 403, 404].includes(Number(v)) ? Number(v) : null;
    const hand = valid(ov);
    const handPresent = hand !== null || (typeof ov === 'string' && ov.trim() !== '');
    let pulled = null;
    try {
      const pm = defs && defs.pulledPmt && typeof defs.pulledPmt.get === 'function' ? defs.pulledPmt.get(22) : null;
      const list = Array.isArray(pm) ? pm : (pm === undefined || pm === null ? [] : [pm]);
      for (const v of list) { pulled = valid(v); if (pulled) break; }
    } catch (_) {}
    if (hasAgricultureProfession(headMember, targetMemberList, memberRows, headTarget)) {
      return { kind: 'agriculture', exact: 402, derived: 402, hand, pulled, handPresent };
    }
    const memberLabour = [214, 215, 216, 217, 218, 219, 221];
    const headLabour = [109, 150];
    const labourLike = (p) => !!p && (memberLabour.includes(Number(p.livelihood_profession_id))
      || headLabour.includes(Number(p.profession)));
    const ambiguous = labourLike(headMember)
      || (headTarget && headLabour.includes(Number(headTarget.profession)))
      || (targetMemberList || []).some(labourLike)
      || (memberRows || []).some((r) => r && memberLabour.includes(Number(r.livelihood_profession_id)));
    if (ambiguous) {
      return { kind: 'ambiguous', exact: hand || pulled, derived: null, hand, pulled, handPresent };
    }
    return {
      kind: 'none',
      exact: hand || pulled || 404,
      derived: (handPresent || pulled) ? null : 404,
      hand, pulled, handPresent
    };
  }
  // (v105) One wanted-eligibility list shared by the sync, the
  // dynamic watcher's missing signals, the refill fast-path check
  // and halnagad signalling. Before this, the watcher/full-filled
  // lists omitted derived Q36/33/25/595/579, override-only
  // Q536/30/393/500, program 138 and pulled/override questions, so
  // a partially filled joggota page looked verified and needed a
  // second Auto-Fill click.
  const ELIGIBILITY_PMT_DERIVED = [576, 530, 1, 7, 12, 14, 18, 29, 571, 47, 548, 40, 567, 41, 36, 33, 25, 595, 579, 22];
  const ELIGIBILITY_PMT_CORE = [576, 530, 571, 1, 7, 12, 14, 18, 29, 47, 548, 40, 567, 41, 22];
  const ELIGIBILITY_PMT_OVERRIDE_ONLY = [536, 30, 393, 500];
  const ELIGIBILITY_PROG_DERIVED = [75, 77, 142, 96, 139, 140, 141];
  const ELIGIBILITY_PROG_CORE = [75, 142, 96, 139, 140, 141, 77];
  function eligibilityWantedIds(defs, counts) {
    const pmtOv = (defs && defs.pmt) || {};
    const progOv = (defs && defs.program_fields) || {};
    const pmt = new Set(ELIGIBILITY_PMT_DERIVED);
    for (const id of ELIGIBILITY_PMT_OVERRIDE_ONLY) {
      if (pmtOv[id] !== undefined || pmtOv[String(id)] !== undefined) pmt.add(id);
    }
    for (const k of Object.keys(pmtOv)) {
      const id = Number(k);
      if (Number.isFinite(id) && id > 0 && pmtOv[k] !== null && pmtOv[k] !== false) pmt.add(id);
    }
    const pulled = defs && defs.pulledPmt;
    if (pulled && typeof pulled.keys === 'function') {
      for (const k of pulled.keys()) {
        const id = Number(k);
        if (Number.isFinite(id) && id > 1) pmt.add(id);
      }
    }
    for (const id of [...pmt]) {
      const ov = pmtOv[id] ?? pmtOv[String(id)];
      if (ov === null || ov === false) pmt.delete(id);
    }
    const prog = new Set(ELIGIBILITY_PROG_DERIVED);
    if (counts && Number(counts.femaleCount) === 0
        && progOv[77] === undefined && progOv['77'] === undefined) prog.delete(77);
    for (const k of Object.keys(progOv)) {
      const id = Number(k);
      if (Number.isFinite(id) && id > 0 && progOv[k] !== null && progOv[k] !== false) prog.add(id);
    }
    for (const id of [...prog]) {
      const ov = progOv[id] ?? progOv[String(id)];
      if (ov === null || ov === false) prog.delete(id);
    }
    return { pmt: [...pmt], prog: [...prog] };
  }

  async function syncDynamicSections(vmHead, allVms, headTarget, memberRows, targetMemberList, headMember, counts, defs, onlyEmpty, forcePmt, syncOpts) {
    const background = !!(syncOpts && syncOpts.background);
    if (background) { onlyEmpty = true; forcePmt = null; }
    // (v121) Programme-only background sync: model pass + index
    // alignment for Programme arrays only. No PMT controls/model/
    // grids/scalars are touched by the normal Programme watcher.
    const programmeOnly = !!(syncOpts && syncOpts.programmeOnly);
    const unfilled = [];
    const gridNotes = [];
    const seenPmt = new Set();
    const seenProgram = new Set();
    const agricultureOccupation = hasAgricultureProfession(headMember, targetMemberList, memberRows, headTarget);
    const q22 = q22OccupationState(headMember, targetMemberList, memberRows, headTarget, defs);
    // Clone: Q22 handling below must never mutate the panel's defs.
    const pmtOverrides = { ...((defs && defs.pmt) || {}) };
    delete pmtOverrides[1]; delete pmtOverrides['1'];
    const rowsMatchHouse = targetMemberList.length > 0
      && Array.isArray(memberRows) && memberRows.length === targetMemberList.length;
    const onlyPmtIds = syncOpts && syncOpts.onlyPmtIds ? new Set(syncOpts.onlyPmtIds.map(Number)) : null;
    const onlyProgIds = syncOpts && syncOpts.onlyProgIds ? new Set(syncOpts.onlyProgIds.map(Number)) : null;
    const changedPmtQids = new Set();
    if (agricultureOccupation) { pmtOverrides[22] = 402; pmtOverrides['22'] = 402; }
    else if (!q22.handPresent && q22.kind !== 'opt-out') {
      // No hand pick: drop any stale/invalid Q22 override so the
      // derivation (404) or pulled answer decides — ambiguous
      // labour-like households get neither and stay blank.
      delete pmtOverrides[22]; delete pmtOverrides['22'];
    }
    const progOverrides = (defs && defs.program_fields) || {};
    const pulledPmt = (defs && defs.pulledPmt && typeof defs.pulledPmt.get === 'function') ? defs.pulledPmt : null;
    const hasSpouseInHousehold = targetMemberList.some(mm => mm.relation === 'Husband' || mm.relation === 'Wife');

    const headAge = headMember ? calculateAgeYears(headMember.dob) : null;
    // Q14 (head education band) reads the head MEMBER row first — the
    // source of truth for education (v19) — falling back to the head
    // form. The head form's education_status is only set when the head
    // tab's education select is rendered; on the real site the fill
    // often runs from the member tab, so the head form stays empty
    // while the member row IS filled (Class 1-4) — and Q14 never
    // derived, even though Q18 (spouse, read from the spouse row)
    // filled fine. Reading the row fixes that.
    // A head education correction (v25) wins over both: the row may
    // not be rendered yet, but the corrected id is the truth.
    const headRowEdu = headRowEducationId(memberRows, targetMemberList);
    const correctedHeadEdu = (forcePmt && forcePmt.headEduId) ? Number(forcePmt.headEduId) : 0;
    const headEduId = Number(correctedHeadEdu || headRowEdu || (headTarget ? headTarget.education_status : 0) || 0);
    let spouseEduId = 0;
    targetMemberList.forEach((m, idx) => {
      if ((m.relation === 'Husband' || m.relation === 'Wife') && memberRows[idx]) {
        spouseEduId = Number(memberRows[idx].education_status_id || 0);
      }
    });

    const derivedPmt = new Map();
    derivedPmt.set(576, Number(counts.isEthnic) === 1 ? 577 : 578);
    derivedPmt.set(530, counts.areaTypeId === 2 ? 532 : (counts.areaTypeId === 3 ? 531 : 534));
    if (rowsMatchHouse && householdSizeNumber(counts.totalMembers)) derivedPmt.set(1, { number: Math.min(10, householdSizeNumber(counts.totalMembers)) });
    derivedPmt.set(7, { number: counts.childrenUnder18 });
    if (headAge !== null) derivedPmt.set(12, headAge < 41 ? 439 : (headAge < 60 ? 440 : 441));
    const headBand = EDU_ID_TO_BAND[headEduId];
    if (headBand !== undefined) derivedPmt.set(14, PMT_EDU_BAND[14][headBand]);
    if (!hasSpouseInHousehold) derivedPmt.set(18, 604);
    else {
      const spouseBand = EDU_ID_TO_BAND[spouseEduId];
      if (spouseBand !== undefined) derivedPmt.set(18, PMT_EDU_BAND[18][spouseBand]);
    }
    const abroadPeople=[headMember,...targetMemberList].filter(Boolean); const abroadByGender={male:0,female:0,hijra:0,total:0}; abroadPeople.forEach(m=>{if(Number(m.is_abroad)!==1)return;abroadByGender.total++;const gid=Number(m.gender_id??m.genderId??0);const g=m.gender||(gid===23?'Male':gid===24?'Female':gid===95?'Other':'');if(g==='Male')abroadByGender.male++;else if(g==='Female')abroadByGender.female++;else if(g==='Other')abroadByGender.hijra++;}); derivedPmt.set(29, abroadByGender.total?275:276);
    derivedPmt.set(571, 572); // land/dwelling ownership: নিজস্ব (Owner) — user default; override via form_defaults.pmt
    derivedPmt.set(47, [559, 563, 435, 591]); // durable assets everyone has: fan, bed, mobile, tubewell — user default; override via form_defaults.pmt
    derivedPmt.set(548, 550); // cooking fuel: কাঠ/খড়ি/লাকড়ি (wood) — user default; override via form_defaults.pmt
    derivedPmt.set(40, 399); // drinking water source: টিউবওয়েল (tubewell) — user default; override via form_defaults.pmt
    derivedPmt.set(567, 568); // electricity source: জাতীয় গ্রিড (national grid) — user default; override via form_defaults.pmt
    derivedPmt.set(41, 386); // latrine type: স্যানিটারি/উন্নত ল্যাট্রিন (sanitary) — user default; override via form_defaults.pmt
    derivedPmt.set(36, 297); // separate kitchen: হ্যা (Yes) — common (user default); override via form_defaults.pmt
    derivedPmt.set(33, 292); // separate dining room: না (No) — uncommon (user default); override via form_defaults.pmt
    derivedPmt.set(25, 405); // land: ০.৫০ একর বা তার কম (0.5 acre or less) — most common (user default); override via form_defaults.pmt
    derivedPmt.set(595, 596); // diesel use: ০ কেজি (0 kg) — most common (user default); override via form_defaults.pmt
    // LPG amount: ০ কেজি (0 kg) when the cooking fuel is not LPG (the
    // fuel preset is wood 550; an LPG fuel override 556 leaves the
    // amount for a manual pick).
    if (Number(pmtOverrides[548] ?? 550) !== 556) derivedPmt.set(579, 590);
    if (q22.derived) derivedPmt.set(22, q22.derived); // 402 agriculture / 404 no labour-like profession

    const derivedProg = new Map();
    derivedProg.set(75, { number: counts.maleCount });
    derivedProg.set(77, { number: counts.femaleCount });
    derivedProg.set(142, { number: counts.otherGenderCount || 0 });
    // DSS training (96): Yes (650) if ANY member got the DSS benefit,
    // else No (651). Read from the live rows (already benefit-filled by
    // the row loop / radio sync above) and the panel list as a backup.
    const anyDssMember = memberRows.some(r => r && Number(r.is_dss_training_or_financial_benefit) === 1)
      || targetMemberList.some(m => m && Number(m.is_dss_training_or_financial_benefit) === 1);
    derivedProg.set(96, anyDssMember ? 650 : 651);
    derivedProg.set(139, { number: Math.min(6,abroadByGender.male) });
    derivedProg.set(140, { number: Math.min(6,abroadByGender.female) });
    derivedProg.set(141, { number: Math.min(6,abroadByGender.hijra) });
    // 138 (MFS provider): override-only, never guessed.

    const controls = programmeOnly ? []
      : ((syncOpts && syncOpts.controls)
      || ((syncOpts && syncOpts.sharedControls) ? getSharedOptionControls() : collectOptionControls()));
    await waitForOptionItems(controls,
      syncOpts && syncOpts.waitMs !== undefined ? syncOpts.waitMs : 3000);
    if (typeof watcherYield === 'function') await watcherYield();

    // PMT model array owner (for direct writes alongside select drives).
    const { pmtArray, pmtOwnerVm, pmtVariables } = resolvePmtState(vmHead, allVms, headTarget);
    const findPmtEntry = (qid) => findPmtEntryIn(pmtArray, qid);

    // Numeric options: itemToStr concatenates every label field plus
    // the item id ("২ 2 ... 443"), so match the FIRST standalone
    // number token (the Bengali/English label), never the whole string.
    const matchNumberItem = (vInst, num) => {
      const want = String(num);
      return (vInst.items || []).find(it => {
        const m = toEnDigits(itemToStr(it)).match(/(^|\s)(\d+)(\s|$)/);
        return m !== null && m[2] === want;
      }) || null;
    };
    const matchIdItem = (vInst, id) =>
      (vInst.items || []).find(it => Number(optionItemId(vInst, it)) === Number(id)) || null;
    // Exact single-label match: substring matching is wrong here
    // ("মাটি" is inside "পোড়ামাটি" in the ঢালাই option), so a string
    // override/derivation must prefer an exactly-named item.
    const matchExactLabelItem = (vInst, text) => {
      const strip = (s) => String(s || '').replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
      const want = strip(text);
      if (!want) return null;
      return (vInst.items || []).find(it => {
        for (const k of ['name_bn', 'name_en', 'value_bn', 'value_en', 'label', 'text', 'name']) {
          const lbl = strip(it[k]);
          if (lbl && (lbl === want || lbl.startsWith(want + ' '))) return true;
        }
        return false;
      }) || null;
    };

    // Resolve one control's answer: override > derivation > pulled
    // (v42: the draft's saved answer, last resort only). Returns
    // { ids: [...] } or null.
    const resolveChoice = (vInst, key, derived, overrides, pulled) => {
      const ov = overrides[key] ?? overrides[String(key)];
      if (ov === null || ov === false) return null;
      if (ov !== undefined) {
        const list = Array.isArray(ov) ? ov : [ov];
        const ids = [];
        for (const v of list) {
          const numeric = typeof v === 'number' || /^\d+$/.test(String(v).trim());
          let item = numeric ? matchIdItem(vInst, Number(v)) : null;
          if (!item && typeof v === 'string' && v.trim()) {
            item = matchExactLabelItem(vInst, v.trim());
          }
          if (!item && typeof v === 'string' && v.trim()) {
            const esc = v.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            item = matchOptionItem(vInst, [new RegExp(esc, 'i')]);
          }
          if (item) ids.push(optionItemId(vInst, item));
          else if (numeric) ids.push(Number(v)); // trust a numeric override id
        }
        return (ids.length || Array.isArray(ov)) ? { ids } : null;
      }
      if (derived !== undefined) {
        if (Array.isArray(derived)) {
          // Multi-answer derivation (e.g. Q47 assets): resolve each id.
          const ids = [];
          for (const v of derived) {
            const item = matchIdItem(vInst, Number(v));
            if (item) ids.push(optionItemId(vInst, item));
            else if (!Number.isNaN(Number(v))) ids.push(Number(v));
          }
          if (ids.length) return { ids };
        } else if (derived && typeof derived === 'object' && derived.number !== undefined) {
          const item = matchNumberItem(vInst, derived.number);
          if (item) return { ids: [optionItemId(vInst, item)] };
        } else {
          const item = matchIdItem(vInst, derived);
          if (item) return { ids: [optionItemId(vInst, item)] };
        }
      }
      // Pulled fallback: the draft's saved answer for this question.
      // Only reached when neither an override nor a derivation
      // resolved anything. Numeric ids are trusted (as overrides are).
      if (pulled !== undefined && pulled !== null) {
        const list = Array.isArray(pulled) ? pulled : [pulled];
        const ids = [];
        for (const v of list) {
          const item = matchIdItem(vInst, Number(v));
          if (item) ids.push(optionItemId(vInst, item));
          else if (!Number.isNaN(Number(v))) ids.push(Number(v));
        }
        if (ids.length) return { ids };
      }
      return null;
    };

    const progStateForControls = resolveProgramState(vmHead, allVms, headTarget);
    for (const c of controls) {
      if (!c.isSelect) continue;
      const ident = identifyDynamicControl(c);
      if (!ident) continue;
      if (ident.kind === 'pmt' && onlyPmtIds && !onlyPmtIds.has(Number(ident.id))) continue;
      if (ident.kind !== 'pmt' && onlyProgIds && !onlyProgIds.has(Number(ident.id))) continue;
      if (ident.kind === 'pmt') seenPmt.add(ident.id);
      else seenProgram.add(ident.id);
      if (c.vInst.disabled || c.vInst.readonly) continue;
      const isMulti = !!c.vInst.multiple;
      const shortLabel = (c.label || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      if (ident.kind === 'pmt') {
        const entry = findPmtEntry(ident.id);
        const currentVal = entry ? entry.sub_variables : (c.vInst.internalValue ?? c.vInst.lazyValue);
        // Q500 rooms: panel pick wins over the site default (v71).
        const roomsPick = !background && ident.id === 500 ? roomsOptionId(pmtOverrides[500] ?? pmtOverrides['500']) : null;
        // Q1 Household Size (v77): derived total wins over a stale
        // 0/wrong selection, like the rooms pick.
        const housePick = !background && ident.id === 1 && rowsMatchHouse && householdSizeNumber(counts.totalMembers) > 0;
        // Q22 (v97): agriculture 402 and a panel hand pick win over
        // a filled value; the 404 default / pulled answer never
        // overwrite a valid Q22 already picked on the website.
        const occupationPick = !background && ident.id === 22 && (agricultureOccupation || q22.handPresent);
        if (ident.id === 22 && !occupationPick && [402, 403, 404].includes(Number(currentVal))) continue;
        // Home made of (v75): floor Q536 is ft=2 multi, wall Q30 /
        // roof Q393 single — the panel combo pick is exactly one
        // material each and REPLACES any existing selection (the
        // old floor stayed selected beside the new one).
        const homePick = !background && [536, 30, 393].includes(ident.id)
          && (pmtOverrides[ident.id] ?? pmtOverrides[String(ident.id)]) !== undefined
          && (pmtOverrides[ident.id] ?? pmtOverrides[String(ident.id)]) !== null;
        const assetsPick = !background && ident.id === 47
          && (pmtOverrides[47] ?? pmtOverrides['47']) !== undefined
          && (pmtOverrides[47] ?? pmtOverrides['47']) !== null;
        if (onlyEmpty && !isEmptyModelVal(currentVal) && !roomsPick && !homePick && !housePick && !occupationPick && !assetsPick) continue;
        const choice = resolveChoice(c.vInst, ident.id, derivedPmt.get(ident.id), pmtOverrides, ident.id === 1 ? undefined : (pulledPmt ? pulledPmt.get(ident.id) : undefined));
        if (!choice) { unfilled.push(`PMT Q${ident.id} (${shortLabel})`); continue; }
        if (assetsPick && pmtIdSetEqual(currentVal, choice.ids)) continue;
        const ids = (isMulti && !homePick) ? choice.ids : [choice.ids[0]];
        const entryChanged = entry
          && JSON.stringify(entry.sub_variables ?? null) !== JSON.stringify(isMulti ? ids : ids[0]);
        if (entryChanged && setReactive(pmtOwnerVm, entry, 'sub_variables', isMulti ? ids : ids[0])) changedPmtQids.add(Number(ident.id));
        const shownRawD = c.vInst.internalValue ?? c.vInst.lazyValue;
        const shownIds = (Array.isArray(shownRawD) ? shownRawD : [shownRawD])
          .map((v) => Number((v && typeof v === 'object') ? optionItemId(c.vInst, v) : v));
        const displayCorrect = shownIds.length === ids.length
          && ids.every((id) => shownIds.includes(Number(id)));
        if (!entryChanged && entry) {
          // Model already correct: align display silently, even
          // when shown value is undefined. Never emit/validate.
          try {
            if ('internalValue' in c.vInst) c.vInst.internalValue = isMulti ? ids : ids[0];
            if ('lazyValue' in c.vInst) c.vInst.lazyValue = isMulti ? ids : ids[0];
          } catch (_) {}
          continue;
        }
        if (displayCorrect && !entryChanged) continue;
        let dynamicChanged = !!entryChanged;
        if (isMulti) {
          if (!displayCorrect) {
            try {
              if ('internalValue' in c.vInst) c.vInst.internalValue = ids;
              if ('lazyValue' in c.vInst) c.vInst.lazyValue = ids;
              c.vInst.$emit('input', ids);
              c.vInst.$emit('change', ids);
              dynamicChanged = true;
            } catch (_) {}
          }
        } else if (!displayCorrect) {
          dynamicChanged = selectVuetifyItem(c.vInst,
            it => Number(optionItemId(c.vInst, it)) === Number(ids[0]),
            { modelValue: entryChanged ? undefined : currentVal }) || dynamicChanged;
        }
        if (dynamicChanged) triggerVeeValidate(c.wrap);
      } else {
        const progEntry = Array.isArray(progStateForControls.values)
          ? progStateForControls.values.find((e) => e && allowanceFieldId(e) === Number(ident.id)) : null;
        const progModel = progEntry
          ? (progEntry.allowance_program_additional_field_values_id ?? progEntry.allow_addi_field_values_id)
          : undefined;
        const currentVal = progEntry ? progModel : (c.vInst.internalValue ?? c.vInst.lazyValue);
        if (onlyEmpty && !isEmptyModelVal(currentVal)
            && !(forcePmt && forcePmt.qids && forcePmt.qids.has(Number(ident.id)))) continue;
        const choice = resolveChoice(c.vInst, ident.id, derivedProg.get(ident.id), progOverrides);
        if (!choice) { unfilled.push(`Program field ${ident.id} (${shortLabel})`); continue; }
        if (progEntry && Number(progModel) === Number(choice.ids[0])) {
          selectVuetifyItem(c.vInst, it => Number(optionItemId(c.vInst, it)) === Number(choice.ids[0]),
            { modelValue: progModel });
          continue;
        }
        const shownProg = (currentVal && typeof currentVal === 'object')
          ? optionItemId(c.vInst, currentVal) : currentVal;
        if (!progEntry && Number(shownProg) === Number(choice.ids[0])) continue;
        if (selectVuetifyItem(c.vInst, it => Number(optionItemId(c.vInst, it)) === Number(choice.ids[0]),
          { modelValue: progModel })) {
          triggerVeeValidate(c.wrap);
        }
      }
    }

    // Model-only passes: the PMT and program sections live on their
    // own tabs, and tab content renders lazily — when a tab was never
    // opened, its controls do not exist at all, so no select drive can
    // run. Write the answers straight into the models (resolving
    // numbers/labels against the live PMTVariables children and
    // displayAdditionalFields options), so each tab shows filled values
    // whenever the user opens it. Never overwrites a non-empty entry.
    if(!programmeOnly){ const pmtStateAlign=resolvePmtState(vmHead,allVms,headTarget); const defIds=Array.isArray(pmtVariables)?pmtVariables.map(q=>Number(q.id??q.variable_id)).filter(Number.isFinite):[];
      if(defIds.length) for(const arr of pmtStateAlign.pmtArrays||[]) alignIndexedEntries(arr,defIds,e=>e&&(e.variable_id??e.id),id=>({variable_id:id,sub_variables:null})); }
    if (pmtArray && !programmeOnly) {
      const allQids = new Set([...derivedPmt.keys(),
        ...(typeof eligibilityWantedIds === 'function' ? eligibilityWantedIds(defs, counts).pmt : [])]);
      for (const qid of allQids) {
        if (onlyPmtIds && !onlyPmtIds.has(Number(qid))) continue;
        if (Number(qid) === 1 && !rowsMatchHouse) continue;
        let entry = findPmtEntry(qid);
        if (!entry) { entry={variable_id:Number(qid),sub_variables:null}; const st=resolvePmtState(vmHead,allVms,headTarget); for(const arr of st.pmtArrays||[pmtArray]) if(arr&&!findPmtEntryIn(arr,qid)) arr.push({...entry}); entry=findPmtEntry(qid)||entry; }
        const question = pmtVariables ? pmtVariables.find(q => Number(q.id) === Number(qid)) : null;
        const fakeVInst = { items: (question && question.children) || [], itemValue: 'id', returnObject: false };
        let choice = resolveChoice(fakeVInst, qid, derivedPmt.get(qid), pmtOverrides, Number(qid) === 1 ? undefined : (pulledPmt ? pulledPmt.get(qid) : undefined));
        if (!choice) {
          // Numeric override/derivation needs no option list.
          const raw = (pmtOverrides[qid] ?? pmtOverrides[String(qid)]) ?? derivedPmt.get(qid);
          const ids = (Array.isArray(raw) ? raw : [raw]).map(Number).filter((n) => Number.isFinite(n) && n > 0);
          if (ids.length) choice = { ids };
        }
        if (!choice) continue;
        const isMulti = question ? Number(question.field_type) === 2 : Array.isArray(choice.ids) && choice.ids.length > 1;
        const homeOverride = [536, 30, 393].includes(qid) ? (pmtOverrides[qid] ?? pmtOverrides[String(qid)]) : undefined;
        if (background && !isEmptyModelVal(entry.sub_variables)) continue;
        if (homeOverride !== undefined && homeOverride !== null) {
          // Exactly one (v75): panel combo pick replaces the whole
          // selection — never merge the old floor/wall/roof in.
          const homeWant = isMulti ? [choice.ids[0]] : choice.ids[0];
          if (JSON.stringify(entry.sub_variables ?? null) !== JSON.stringify(homeWant)) {
            if (setReactive(pmtOwnerVm, entry, 'sub_variables', homeWant)) changedPmtQids.add(Number(qid));
          }
        } else if (isMulti) {
          const existing = Array.isArray(entry.sub_variables) ? entry.sub_variables.map(Number) : [];
          const ovMulti = pmtOverrides[qid] ?? pmtOverrides[String(qid)];
          if (qid === 47 && ovMulti !== undefined && ovMulti !== null) {
            // Explicit Q47 override is exact (v89): replace, so a
            // removed asset (or explicit empty) lands.
            if (!pmtIdSetEqual(existing, choice.ids) && setReactive(pmtOwnerVm, entry, 'sub_variables', choice.ids.map(Number))) changedPmtQids.add(Number(qid));
          } else {
            // Derived multi-answer: COMPLETE a partial entry — add
            // missing wanted ids, never remove existing ones.
            const merged = [...new Set([...existing, ...choice.ids.map(Number)])];
            if (merged.length !== existing.length && setReactive(pmtOwnerVm, entry, 'sub_variables', merged)) changedPmtQids.add(Number(qid));
          }
        } else {
          // A corrected head education (v25) re-derives Q14 even when
          // it is already filled — the band must follow the new
          // education. Every other question stays empty-only here.
          const panelOverride = pmtOverrides[qid] ?? pmtOverrides[String(qid)];
          const overrideWins = (qid === 500 && Number(panelOverride) > 0)
            || (qid === 1 && rowsMatchHouse && householdSizeNumber(counts.totalMembers) > 0)
            || (qid === 22 && (agricultureOccupation || q22.handPresent));
          if (!isEmptyModelVal(entry.sub_variables) && !overrideWins && !(forcePmt && forcePmt.qids && forcePmt.qids.has(qid))) continue;
          if (String(entry.sub_variables ?? '') !== String(choice.ids[0])
              && setReactive(pmtOwnerVm, entry, 'sub_variables', choice.ids[0])) {
            changedPmtQids.add(Number(qid));
          }
        }
      }
    }
    // Rooms scalar (v71): authoritative write, panel pick wins.
    if (!programmeOnly && (!onlyPmtIds || onlyPmtIds.has(500))) applyRoomsScalar(vmHead, allVms, headTarget, pmtOverrides[500] ?? pmtOverrides['500'], { background });
    // Household Size scalar (v77): vm.house_size / data.house_size
    // follows the real total on every dynamic pass + watcher tick.
    if (!programmeOnly && rowsMatchHouse && (!onlyPmtIds || onlyPmtIds.has(1))) applyHouseSizeScalar(vmHead, allVms, headTarget, counts.totalMembers, { background });
    // (v118) Programme model pass, every distinct snake+camel
    // array, definitions optional: an unopened Programme tab has no
    // displayAdditionalFields and may have no entries yet, so the
    // old gate (values AND fields AND pre-existing entry AND live
    // options) silently wrote nothing on the first click. Choice
    // resolves through live options when present, else the
    // deterministic fallback id; missing entries are created in
    // every array. Explicit Auto-Fill writes the exact wanted id
    // (counts/DSS/MFS/abroad); background (halnagad watcher) stays
    // blank-only so a manual website edit stands.
    const progState = resolveProgramState(vmHead, allVms, headTarget);
    const progFields = progState.fields;
    const progWanted = new Set([...derivedProg.keys(),
      ...(typeof eligibilityWantedIds === 'function' ? eligibilityWantedIds(defs, counts).prog : [])]);
    const progChoiceByFid = new Map();
    for (const fid of progWanted) {
      const ov = progOverrides[fid] ?? progOverrides[String(fid)];
      if (ov === null || ov === false) continue;
      if (Number(fid) === 77 && Number(counts.femaleCount) === 0
          && ov === undefined) continue; // no 0 option for female count
      const field = Array.isArray(progFields) ? progFields.find(f => Number(f.id) === Number(fid)) : null;
      // (v64) Halnagad program fields may carry options under the
      // plural key; accept either (bundle uses singular, API plural).
      const fieldOptions = field && (field.additional_field_value || field.additional_field_values);
      let choice = null;
      if (Array.isArray(fieldOptions) && fieldOptions.length) {
        choice = resolveChoice({ items: fieldOptions, itemValue: 'id', returnObject: false },
          fid, derivedProg.get(fid), progOverrides);
      }
      if (!choice) {
        const fallbackId = programFallbackId(fid, derivedProg.get(fid), progOverrides);
        if (fallbackId) choice = { ids: [fallbackId] };
      }
      if (choice) progChoiceByFid.set(Number(fid), Number(choice.ids[0]));
    }
    { const canonical=[75,77,142,96,138,139,140,141]; const defIds=Array.isArray(progFields)&&progFields.length?progFields.map(f=>Number(f.id)).filter(Number.isFinite):canonical;
      for(const arr of progState.valuesArrays) alignIndexedEntries(arr,defIds,e=>allowanceFieldId(e),id=>({allowance_program_additional_field_id:id,allowance_program_additional_fields_id:id,allowance_program_additional_field_values_id:null,value:null}),background); }
    for (const [fid, wantId] of progChoiceByFid) {
      if (onlyProgIds && !onlyProgIds.has(Number(fid))) continue;
      for (const progValues of progState.valuesArrays) {
        let entry = progValues.find(e => e && allowanceFieldId(e) === Number(fid));
        if (!entry) {
          entry = {
            allowance_program_additional_field_id: Number(fid),
            allowance_program_additional_fields_id: Number(fid),
            allowance_program_additional_field_values_id: null,
            value: null,
          };
          progValues.push(entry);
        }
        const curProgVal = entry.allowance_program_additional_field_values_id ?? entry.allow_addi_field_values_id;
        if (background && !isEmptyModelVal(curProgVal)) continue;
        if (String(curProgVal ?? '') !== String(wantId)) {
          setReactive(vmHead, entry, 'allowance_program_additional_field_values_id', wantId);
        }
      }
    }
    // (v118) Exact programme verification for the in-click loop:
    // every wanted field must hold the wanted id in EVERY array;
    // no array at all is missing, never "verified". Background
    // mode verifies blank-only (manual non-blank stands).
    const progMissing = [];
    for (const [fid, wantId] of progChoiceByFid) {
      if (onlyProgIds && !onlyProgIds.has(Number(fid))) continue;
      if (!progState.valuesArrays.length) { progMissing.push(Number(fid)); continue; }
      for (const progValues of progState.valuesArrays) {
        const entry = progValues.find(e => e && allowanceFieldId(e) === Number(fid));
        const cur = entry
          ? (entry.allowance_program_additional_field_values_id ?? entry.allow_addi_field_values_id)
          : undefined;
        const ok = background ? !isEmptyModelVal(cur) : Number(cur) === Number(wantId);
        if (!ok) { progMissing.push(Number(fid)); break; }
      }
    }

    // Multi-answer PMT questions render as a checkbox grid. Answers
    // come from overrides, falling back to derivations (Q47 assets).
    (programmeOnly ? [] : document.querySelectorAll('.fc-pmt-multi-grid')).forEach(grid => {
      // The question label is a sibling <label> of some ancestor wrapper.
      let node = grid, labelTxt = '';
      while (node && node !== document.body && !labelTxt) {
        const parent = node.parentElement;
        if (!parent) break;
        for (const child of parent.children) {
          if (child !== node && child.tagName === 'LABEL') { labelTxt = child.textContent || ''; break; }
        }
        node = parent;
      }
      const qid = matchPmtLabel(labelTxt);
      if (!qid) return;
      if (onlyPmtIds && !onlyPmtIds.has(Number(qid))) return;
      const ov = pmtOverrides[qid] ?? pmtOverrides[String(qid)];
      if (ov === null || ov === false) return;
      // Override wins; otherwise fall back to a derivation (Q47 assets).
      const src = ov !== undefined ? ov : derivedPmt.get(qid);
      if (src === undefined) return;
      const entry = findPmtEntry(qid);
      const exactlyOne = [536, 30, 393].includes(qid) && ov !== undefined;
      const wantList = (Array.isArray(src) ? src : [src]).slice(0, exactlyOne ? 1 : undefined);
      const wantIds = new Set(), wantLabels = [];
      wantList.forEach(v => {
        if (typeof v === 'number' || /^\d+$/.test(String(v).trim())) wantIds.add(Number(v));
        else wantLabels.push(String(v).toLowerCase().trim());
      });
      // Compare stripped labels for equality: substring matching is
      // wrong here ("মাটি" is inside "পোড়ামাটি" in the ঢালাই option).
      const stripLabel = (s) => String(s || '').replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
      // Labels of the live question children: a box can still match by
      // label when its VM value does not read, and label overrides
      // resolve to ids for the merge filter below.
      const labelToId = new Map();
      try {
        const liveQ = Array.isArray(pmtVariables) ? pmtVariables.find(q => Number(q.id) === Number(qid) || Number(q.variable_id) === Number(qid)) : null;
        for (const ch of (liveQ && liveQ.children) || []) {
          const id = Number(ch.id);
          for (const k of ['name_bn', 'name_en', 'value_bn', 'value_en']) {
            if (ch[k]) labelToId.set(stripLabel(ch[k]), id);
          }
        }
      } catch (_) {}
      // Every id this question should hold: numeric wants plus ids
      // whose labels exactly match a label want (never substring).
      const wantedIds = new Set(wantIds);
      for (const w of wantLabels) {
        const sw = stripLabel(w);
        for (const [lbl, id] of labelToId) {
          if (lbl === sw || lbl.startsWith(sw + ' ')) wantedIds.add(id);
        }
      }
      const entryIds = entry && Array.isArray(entry.sub_variables) ? entry.sub_variables.map(Number) : [];
      if (background && entryIds.length) return;
      // Multi-answer completeness: "filled" means ALL wanted ids are
      // present, not merely non-empty — a single stale id (draft load,
      // rebuild) must be completed, not treated as done.
      const assetsExact = qid === 47 && ov !== undefined;
      const alreadyFilled = assetsExact
        ? (entry && pmtIdSetEqual(entryIds, [...wantedIds]))
        : (entry && entryIds.length > 0 && [...wantedIds].every(id => entryIds.includes(id))
          && (!exactlyOne || entryIds.length === wantedIds.size));
      if (!(onlyEmpty && alreadyFilled)) {
      const entryIdSet = new Set(entryIds);
      const chosen = [];
      grid.querySelectorAll('.fc-pmt-multi-checkbox, .v-checkbox').forEach(box => {
        const bvm = box.__vue__;
        const cid = bvm ? Number(bvm.value ?? (bvm.$attrs && bvm.$attrs.value)) : NaN;
        const txt = stripLabel(box.textContent);
        let matchedId = wantIds.has(cid) ? cid : NaN;
        if (Number.isNaN(matchedId)) {
          const byLabel = labelToId.get(txt);
          if (byLabel !== undefined && wantIds.has(byLabel)) matchedId = byLabel;
          else if (!wantLabels.some(w => w && (txt === stripLabel(w) || txt.startsWith(stripLabel(w) + ' ')))) return;
        }
        if (!Number.isNaN(matchedId)) chosen.push(matchedId);
        else if (!Number.isNaN(cid)) chosen.push(cid);
        // Never click a box whose id is already in the model: the
        // model is authoritative and Vue renders it checked. Clicking
        // a stale-unchecked box that the model already holds risks
        // toggling the id back OUT of the model. Only click genuine
        // adds (id absent from the model), which are safe under any
        // checkbox semantics.
        const effectiveId = !Number.isNaN(matchedId) ? matchedId : cid;
        const alreadyInModel = !Number.isNaN(effectiveId) && entryIdSet.has(effectiveId);
        const inp = box.querySelector('input[type="checkbox"]');
        const checked = inp ? inp.checked : !!(bvm && bvm.isActive);
        if (!checked && !alreadyInModel && inp && !inp.disabled) inp.click();
      });
      // Merge with what the model already holds, keeping only wanted
      // ids — never shrink the array if one box failed to match (e.g.
      // an unreadable value), and never keep a loosely-matched id the
      // exact grid match rejected (e.g. ঢালাই for a মাটি override).
      if (entry && (chosen.length || assetsExact)) {
        const existing = (exactlyOne || assetsExact) ? [] : (Array.isArray(entry.sub_variables) ? entry.sub_variables.map(Number).filter(id => wantedIds.has(id)) : []);
        const merged = [...new Set([...existing, ...chosen.map(Number)])].slice(0, exactlyOne ? 1 : undefined);
        if (setReactive(pmtOwnerVm, entry, 'sub_variables', assetsExact ? [...wantedIds] : merged)) changedPmtQids.add(Number(qid));
      }
      // Exactly-one deselect (v75): an unwanted box still showing
      // checked (old floor beside the new pick) is unchecked in the
      // DOM without a click — the model above is authoritative and
      // a click could toggle ids back through a stale binding.
      if (exactlyOne || assetsExact) {
        grid.querySelectorAll('.fc-pmt-multi-checkbox, .v-checkbox').forEach(box => {
          const bvm = box.__vue__;
          let bid = bvm ? Number(bvm.value ?? (bvm.$attrs && bvm.$attrs.value)) : NaN;
          if (Number.isNaN(bid)) bid = labelToId.get(stripLabel(box.textContent));
          if (bid === undefined || Number.isNaN(bid) || wantedIds.has(bid)) return;
          const inp = box.querySelector('input[type="checkbox"]');
          if (inp && inp.checked) inp.checked = false;
          if (bvm && typeof bvm.$forceUpdate === 'function') { try { bvm.$forceUpdate(); } catch (_) {} }
        });
      }
      }
      // Reconcile + verify on EVERY pass (even when the entry was
      // already filled): if the model holds an id but its box renders
      // unchecked — stale DOM, a missed click, a late rebuild — fix it
      // without ever risking a toggle-out. A box whose own VM says
      // inactive gets one click (a genuine add through its binding);
      // a box whose VM says active only gets a re-render. Notes feed
      // the result message so a stubborn box is visible.
      if (entry) {
        const modelIds = new Set(Array.isArray(entry.sub_variables) ? entry.sub_variables.map(Number) : []);
        const seenBoxIds = new Set();
        grid.querySelectorAll('.fc-pmt-multi-checkbox, .v-checkbox').forEach(box => {
          const bvm = box.__vue__;
          let bid = bvm ? Number(bvm.value ?? (bvm.$attrs && bvm.$attrs.value)) : NaN;
          const txt = stripLabel(box.textContent);
          if (Number.isNaN(bid)) {
            let byLabel = labelToId.get(txt);
            if (byLabel === undefined) {
              for (const [lbl, id] of labelToId) { if (txt.startsWith(lbl + ' ')) { byLabel = id; break; } }
            }
            if (byLabel !== undefined) bid = byLabel;
          }
          if (Number.isNaN(bid)) return;
          seenBoxIds.add(bid);
          if ((exactlyOne || assetsExact) && !wantedIds.has(bid)) {
            const inp0 = box.querySelector('input[type="checkbox"]');
            if (inp0 && inp0.checked) inp0.checked = false;
            return;
          }
          if (!modelIds.has(bid)) return;
          const inp = box.querySelector('input[type="checkbox"]');
          const vmActive = !!(bvm && bvm.isActive);
          if (inp && !inp.checked && !inp.disabled) {
            inp.checked = true; // silent DOM align, never click/toggle
            if (bvm && typeof bvm.$forceUpdate === 'function') {
              try { bvm.$forceUpdate(); } catch (_) {}
            }
          }
        });
        if (seenBoxIds.size) {
          for (const wid of wantIds) {
            if (!seenBoxIds.has(wid)) gridNotes.push('Q' + qid + ': no matching box found for id ' + wid);
          }
        }
      }
      // Re-fire a change on one checked box ONLY while the grid shows
      // its error state — the site's own change handler re-validates
      // and clears it. Never fire when no error is showing.
      if (entry && !isEmptyModelVal(entry.sub_variables)) {
        const showsError = grid.classList && typeof grid.classList.contains === 'function' && grid.classList.contains('fc-pmt-multi-grid--error');
        if (showsError && changedPmtQids.has(Number(qid))) {
          try {
            const boxes = grid.querySelectorAll('.fc-pmt-multi-checkbox, .v-checkbox');
            for (const box of boxes) {
              const inp = box.querySelector ? box.querySelector('input[type="checkbox"]') : null;
              if (inp && inp.checked && !inp.disabled && typeof inp.dispatchEvent === 'function') {
                inp.dispatchEvent(new Event('change', { bubbles: true }));
                break;
              }
            }
          } catch (_) {}
        }
      }
    });

    // Ambiguous Q22 (v97): labour-like profession, no hand/pulled
    // answer, and nothing valid on the form — leave blank and warn
    // for a manual কৃষি/অকৃষি pick instead of classifying silently.
    // (The control loop may already have noted Q22; do not repeat.)
    if (!programmeOnly && q22.kind === 'ambiguous' && !q22.exact && !q22.handPresent) {
      const e22 = findPmtEntry(22);
      if (!e22 || ![402, 403, 404].includes(Number(e22.sub_variables))) {
        if (!unfilled.some((n) => /^PMT Q22\b/.test(n))) {
          unfilled.push('PMT Q22 (শ্রমিক/দিনমজুর — কৃষি/অকৃষি খাতে শ্রম নিজে বেছে নিন)');
        }
      }
    }
    return { unfilled, seenPmt, seenProgram, gridNotes, progMissing, progWanted: [...progChoiceByFid.keys()] };
  }

  // Background watcher for the PMT + program sections. The program
  // section only renders once the async program/draft data arrives
  // (DynamicAdditionalFields is v-if'd on displayAdditionalFields AND
  // applicationAllowanceValues), and the parent REBUILDS
  // applicationAllowanceValues from the draft when that data lands —
  // wiping any picks made before the rebuild. That is why the program
  // section used to need a second click. Re-run the dynamic sync
  // (onlyEmpty: never overwrites a filled/user value) until every
  // derivable id has been seen and filled, or 30s pass.
  function watchDynamicSections(vmHead, allVms, headTarget, memberRows, targetMemberList, headMember, counts, defs, forcePmt) {
    const armEpoch = fcWatcherEpoch;
    // (v110) Normal form: v96/v4.9.217 dynamic watcher — 1s ticks for
    // 10 minutes, fresh Vue scan and full empty-only sync every tick
    // until PMT/program verify for two consecutive ticks, then a
    // model check every tick and immediate re-sync on a wipe. No
    // attempt budget, backoff, saving gate, heavy mutex, cached
    // owners/controls, scoped sync or settle wake. The wanted list
    // and sync itself keep the v105-v106 eligibility/Q22 additions.
    if (!isHalnagadWatcherForm(vmHead, allVms, null)) {
      const wantedIds = eligibilityWantedIds(defs, counts);
      const wantPmt = wantedIds.pmt;
      const wantProg = wantedIds.prog;
      let seenAny = false;
      let inFlight = false;
      let verifiedTicks = 0;
      let t0 = Date.now();
      let lastTick = t0;
      const pmtOkFor = (vh, vms, ht) => {
        const { pmtArray } = resolvePmtState(vh, vms, ht);
        const q22 = q22OccupationState(headMember, targetMemberList, memberRows, ht, defs);
        return wantPmt.every((id) => {
          const e = findPmtEntryIn(pmtArray, id);
          if (id === 22) return q22.exact === null || !e || !isEmptyModelVal(e.sub_variables);
          if (id === 47) return true; // manual subset/empty stands in background
          if (!e) return !ELIGIBILITY_PMT_CORE.includes(id);
          return !isEmptyModelVal(e.sub_variables);
        });
      };
      const progOkFor = (vh, vms, ht, res) => {
        const progSt = resolveProgramState(vh, vms, ht);
        if (progSt.valuesArrays.length) {
          return wantProg.every((id) => progSt.valuesArrays.every((arr) => {
            const e = arr.find((x) => x && allowanceFieldId(x) === Number(id));
            if (!e) return !ELIGIBILITY_PROG_CORE.includes(id);
            return !isEmptyModelVal(
              e.allowance_program_additional_field_values_id ?? e.allow_addi_field_values_id);
          }));
        }
        if (!res) return false;
        const unfilledIds = new Set();
        for (const n of res.unfilled || []) {
          const m = String(n).match(/(?:PMT Q|Program field )(\d+)/);
          if (m) unfilledIds.add(Number(m[1]));
        }
        return wantProg.every((id) => res.seenProgram.has(id) && !unfilledIds.has(id));
      };
      const timer = registerWatchTimer(setInterval(async () => {
        const nowTick = Date.now();
        if (watcherHidden()) { t0 += nowTick - lastTick; lastTick = nowTick; return; }
        lastTick = nowTick;
        if (inFlight) return;
        try {
          if (!fcNormalWatcherAllowed(armEpoch, null)) { clearInterval(timer); return; }
          if (Date.now() - t0 > 1800000) { clearInterval(timer); return; }
          if (verifiedTicks >= 2) {
            const fresh0 = getVueNodes();
            const vh0 = fresh0.vmHead || vmHead;
            const ht0 = getHeadTargetObj(vh0) || headTarget;
            if (pmtOkFor(vh0, fresh0.allVms || allVms, ht0)
                && progOkFor(vh0, fresh0.allVms || allVms, ht0, null)) return;
            verifiedTicks = 0;
          }
          inFlight = true;
          const fresh = getVueNodes();
          const vh = fresh.vmHead || vmHead;
          const ht = getHeadTargetObj(vh) || headTarget;
          const res = await syncDynamicSections(vh, fresh.allVms || allVms, ht,
            memberRows, targetMemberList, headMember, counts, defs, true, forcePmt, { background: true });
          if (res.seenPmt.size || res.seenProgram.size) seenAny = true;
          if (pmtOkFor(vh, fresh.allVms || allVms, ht)
              && progOkFor(vh, fresh.allVms || allVms, ht, res)) verifiedTicks++;
          else verifiedTicks = 0;
          const { pmtArray } = resolvePmtState(vh, fresh.allVms || allVms, ht);
          const { values: progVals } = resolveProgramState(vh, fresh.allVms || allVms, ht);
          if (!seenAny && !pmtArray && !(Array.isArray(progVals) && progVals.length)
              && Date.now() - t0 > 10000) clearInterval(timer);
        } catch (_) {
        } finally {
          inFlight = false;
        }
      }, 1000));
      return;
    }
    // (v101) Safer dynamic watcher: cheap model-only checks on
    // cached owners; a full DOM sync only when the missing-signal
    // fingerprint needs action and the budget allows it — whether
    // or not it ever verified (no everVerified bypass: a wipe
    // after verification is budgeted like any other signal, with
    // sustained-clear reset). No sync at all while the model
    // signature is verified/unchanged.
    const wantedIds = (typeof eligibilityWantedIds === 'function')
      ? eligibilityWantedIds(defs, counts)
      : { pmt: [576, 530, 571, 1, 7, 12, 14, 18, 29, 47, 548, 40, 567, 41, 22],
          prog: [75, 142, 96, 139, 140, 141, 77] };
    const wantPmt = wantedIds.pmt;
    const wantProg = wantedIds.prog;
    let inFlight = false;
    let t0 = Date.now();
    let lastTick = t0;
    let nextCheckAt = 0;
    let lastRowLength = -1, lastGateEpoch = -1;
    const budget = (typeof getWatcherBudget === 'function' ? getWatcherBudget : (c,a,b,d,e)=>createSignalBudget(a,b,60000,d,e,c))('dynamic', 8, 1000, 60000, 16);
    function missingSignals(vh, vms, ht, liveRows) {
      const rowsForSignals = Array.isArray(liveRows) ? liveRows : memberRows;
      const missing = [];
      const { pmtArray, pmtVariables } = resolvePmtState(vh, vms, ht);
      const progStSig = resolveProgramState(vh, vms, ht);
      const progVals = progStSig.values;
      if (!pmtArray && !progStSig.valuesArrays.length) {
        return ['no-model'];
      }
      for (const id of wantPmt) {
        const e = findPmtEntryIn(pmtArray, id);
        if (id === 22) {
          const q = q22OccupationState(headMember, targetMemberList, rowsForSignals, ht, defs);
          if (q.exact && e && isEmptyModelVal(e.sub_variables)) missing.push('pmt22');
          continue;
        }
        if (id === 47 && Array.isArray(defs && defs.pmt && (defs.pmt[47] ?? defs.pmt['47']))
            && (defs.pmt[47] ?? defs.pmt['47']).length === 0) {
          // manual assets (including explicit empty) stand
          continue;
        }
        if (id === 1) {
          const rowsNow = Array.isArray(rowsForSignals) ? rowsForSignals.length : -1;
          if (rowsNow === targetMemberList.length) {
            const q1 = Array.isArray(pmtVariables) ? pmtVariables.find((q) => Number(q.id) === 1) : null;
            const child = q1 && Array.isArray(q1.children)
              ? q1.children.find((c) => (typeof householdSizeNumber === 'function' ? householdSizeNumber(c && (c.name_en ?? c.name_bn)) : Number(c && (c.name_en ?? c.name_bn))) === Math.min(10, targetMemberList.length)) : null;
            if ((e && isEmptyModelVal(e.sub_variables))
                || (typeof houseSizeScalarWiped === 'function' && houseSizeScalarWiped(vh, vms, ht, targetMemberList.length))) missing.push('pmt1');
          }
          continue;
        }
        if (e && isEmptyModelVal(e.sub_variables)) missing.push('pmt' + id);
        else if (!e && (typeof ELIGIBILITY_PMT_CORE === 'undefined'
            || ELIGIBILITY_PMT_CORE.includes(id))) missing.push('pmt' + id);
      }
      if (Array.isArray(rowsForSignals) && rowsForSignals.length === targetMemberList.length
          && halnagadPmtWiped(vh, vms, defs, targetMemberList.length,
          q22OccupationState(headMember, targetMemberList, rowsForSignals, ht, defs).exact, rowsForSignals.length)) {
        missing.push('halnagad-pmt');
      }
      for (const id of wantProg) {
        for (const arr of progStSig.valuesArrays) {
          const e = arr.find((x) => x && allowanceFieldId(x) === Number(id));
          if (e && isEmptyModelVal(
              e.allowance_program_additional_field_values_id ?? e.allow_addi_field_values_id)) {
            missing.push('prog' + id); break;
          } else if (!e && (typeof ELIGIBILITY_PROG_CORE === 'undefined'
              || ELIGIBILITY_PROG_CORE.includes(id))) {
            missing.push('prog' + id); break;
          }
        }
      }
      return missing;
    }
    const tick = async () => {
      const nowTick = Date.now();
      if (watcherHidden()) { t0 += nowTick - lastTick; lastTick = nowTick; return; }
      lastTick = nowTick;
      if (inFlight) return;
      try {
        if (!fcHalnagadWatcherAllowed(null, [vmHead])) { clearInterval(timer); return; }
        if (nowTick - t0 > 1800000) { clearInterval(timer); return; }
        if (nowTick < nextCheckAt) return;
        const cached = getCachedVueNodes();
        if (!fcHalnagadWatcherAllowed(null, cached.allVms)) { clearInterval(timer); return; }
        // (v102) No dynamic sync concurrent with site saving/reload.
        if (siteSavingGate([cached.vmHead, cached.vmMembers, vmHead], nowTick)) {
          nextCheckAt = nowTick + 1000;
          return;
        }
        const vh0 = cached.vmHead || vmHead;
        const ht0 = getHeadTargetObj(vh0) || headTarget;
        const vmMembers0 = cached.vmMembers || null;
        const liveRows0 = vmMembers0 && Array.isArray(vmMembers0.familyMembers) ? vmMembers0.familyMembers : memberRows;
        const rowLength0 = vmMembers0 && Array.isArray(vmMembers0.familyMembers)
          ? vmMembers0.familyMembers.length : -1;
        if (lastRowLength === -1 && lastGateEpoch === -1) {
          lastRowLength = rowLength0;
          lastGateEpoch = (typeof siteSavingGateState !== 'undefined' ? siteSavingGateState.epoch : 0);
        } else if (rowLength0 !== lastRowLength || (typeof siteSavingGateState !== 'undefined' ? siteSavingGateState.epoch : 0) !== lastGateEpoch) {
          lastRowLength = rowLength0;
          lastGateEpoch = (typeof siteSavingGateState !== 'undefined' ? siteSavingGateState.epoch : 0);
          try { reconcileHouseholdCount(vh0, vmMembers0, cached.allVms || allVms, ht0, targetMemberList, { background: true }); } catch (_) {}
          signalBudgetEpochAllowance(budget, nowTick);
          lastRowLength = vmMembers0 && Array.isArray(vmMembers0.familyMembers)
            ? vmMembers0.familyMembers.length : rowLength0;
        }
        const missing = missingSignals(vh0, cached.allVms || allVms, ht0, liveRows0);
        if (!missing.length) {
          signalBudgetNoteClear(budget, nowTick);
          nextCheckAt = nowTick + 1000; // verified: model-only
          return;
        }
        const fp = 'dynamic:' + [...new Set(missing)].sort().join(',');
        if (!signalBudgetCanRun(budget, fp, nowTick)) {
          nextCheckAt = nowTick + 2000;
          return;
        }
        if (!tryWatcherHeavy('dynamic')) { nextCheckAt = nowTick + 900; return; }
        inFlight = true;
        let dynamicCharged = false, dynamicSuppress = false;
        try {
          const fresh = getVueNodes(15000);
          if (siteSavingGate([fresh.vmHead, fresh.vmMembers, vmHead], Date.now())) {
            dynamicSuppress = true;
            nextCheckAt = Date.now() + 1000;
            return;
          }
          const vh = fresh.vmHead || vmHead;
          const ht = getHeadTargetObj(vh) || headTarget;
          const onlyPmtIds = missing.filter((m) => m.startsWith('pmt')).map((m) => Number(m.slice(3)));
          const onlyProgIds = missing.filter((m) => m.startsWith('prog')).map((m) => Number(m.slice(4)));
          if (missing.includes('halnagad-pmt')) onlyPmtIds.push(...wantPmt);
          if (onlyPmtIds.length) onlyProgIds.push(...wantProg);
          if (onlyProgIds.length) onlyPmtIds.push(...wantPmt);
          const scoped = !missing.includes('no-model');
          await syncDynamicSections(vh, fresh.allVms || allVms, ht, (fresh.vmMembers && Array.isArray(fresh.vmMembers.familyMembers)) ? fresh.vmMembers.familyMembers : liveRows0,
            targetMemberList, headMember, counts, defs, true, forcePmt,
            { waitMs: 0, sharedControls: true, background: true,
              onlyPmtIds: scoped ? onlyPmtIds : undefined,
              onlyProgIds: scoped ? onlyProgIds : undefined });
          await watcherYield();
          if (siteSavingGate([fresh.vmHead, fresh.vmMembers, vmHead], Date.now())) {
            nextCheckAt = Date.now() + 1000;
            return;
          }
          const after = missingSignals(vh, fresh.allVms || allVms, ht, (fresh.vmMembers && Array.isArray(fresh.vmMembers.familyMembers)) ? fresh.vmMembers.familyMembers : liveRows0);
          signalBudgetAfter(budget, fp, after.length === 0, Date.now());
          // Halnagad consent manual only: watcher never evaluates,
          // auto-ticks or auto-unticks consent.
          dynamicCharged = true;
          nextCheckAt = Date.now() + 250;
        } finally {
          if (!dynamicCharged && !dynamicSuppress) {
            try { signalBudgetAfter(budget, fp, false, Date.now()); } catch (_) {}
          }
          inFlight = false;
          releaseWatcherHeavy('dynamic');
        }
      } catch (_) {
        inFlight = false;
        nextCheckAt = Date.now() + 2000;
        releaseWatcherHeavy('dynamic');
      }
    };
    const timer = registerWatchTimer(setInterval(tick, 1000));
    if (typeof registerSettleWake === 'function') registerSettleWake(() => { nextCheckAt = 0; tick(); });
  }

  // (v121) Normal-form scoped watcher: bank branch + Programme
  // info ONLY (photo has its own guard in watchUploadedPhotos).
  // User asked to keep these watchers; everything else in the
  // normal form stays watcher-free (no PMT/option/member/cash/
  // consent background sync, manual edits stand). Bounded: 1s
  // cheap cached-model ticks, 10-minute active window (hidden /
  // saving pauses extend it), per-signal budgets with backoff,
  // heavy-work mutex, saving/settle gate. Heal rules are
  // blank/stale only: a manual non-blank different branch or
  // Programme value stands and is never fought.
  function watchNormalBankProgramme(vmHead, allVms, vmMembers, headTarget, memberRows, targetMemberList, headMember, counts, defs, payloadHead) {
    const armEpoch = fcWatcherEpoch;
    if (!fcNormalWatcherAllowed(armEpoch, allVms)) return;
    const desired = branchDesiredFromPayload(payloadHead);
    // Snapshot what actually landed in-click (single-option /
    // unique-name / enumerator branch may have no panel id to
    // restore from). Heal only while bank + account type are
    // unchanged; a manual bank/account-type change stops bank.
    const bankSnap = {
      accountType: headTarget ? headTarget.account_type : undefined,
      bankName: headTarget ? headTarget.bank_name : undefined,
      branch: headTarget ? headTarget.branch_name : undefined,
    };
    if (!isEmptyModelVal(bankSnap.branch) && String(bankSnap.branch).trim() !== '0'
        && !desired.id) desired.id = bankSnap.branch;
    const wantProg = (typeof eligibilityWantedIds === 'function')
      ? eligibilityWantedIds(defs, counts).prog
      : [75, 77, 142, 96, 138, 139, 140, 141];
    const bankBudget = (typeof getWatcherBudget === 'function' ? getWatcherBudget : (c, a, b, d, e) => createSignalBudget(a, b, 60000, d, e, c))('normal-bank', 6, 2000, 60000, 12);
    const progBudget = (typeof getWatcherBudget === 'function' ? getWatcherBudget : (c, a, b, d, e) => createSignalBudget(a, b, 60000, d, e, c))('normal-programme', 8, 1000, 60000, 16);
    let inFlight = false;
    let bankStopped = false;
    let cachedBranchControl = null;
    let lastBranchProbeAt = 0;
    let t0 = Date.now();
    let lastTick = t0;
    let nextCheckAt = 0;

    function programmeSignals(vh, vms, ht) {
      const st = resolveProgramState(vh, vms, ht);
      if (!st.valuesArrays.length) return ['prog:no-array'];
      const canonical = [75, 77, 142, 96, 138, 139, 140, 141];
      const defIds = (Array.isArray(st.fields) && st.fields.length)
        ? st.fields.map((f) => Number(f.id)).filter(Number.isFinite) : canonical;
      const missing = [];
      for (const arr of st.valuesArrays) {
        // Shifted: entries no longer index-aligned with the
        // definitions the site binds by position.
        for (let i = 0; i < Math.min(arr.length, defIds.length); i++) {
          if (!arr[i] || allowanceFieldId(arr[i]) !== defIds[i]) { missing.push('prog:shifted'); break; }
        }
        for (const fid of wantProg) {
          const e = arr.find((x) => x && allowanceFieldId(x) === Number(fid));
          const cur = e
            ? (e.allowance_program_additional_field_values_id ?? e.allow_addi_field_values_id)
            : undefined;
          if (isEmptyModelVal(cur)) missing.push('prog' + fid);
        }
      }
      return [...new Set(missing)];
    }

    function bankSignal(ht, nowTick) {
      if (bankStopped || !ht) return '';
      const accountType = Number(!isEmptyModelVal(ht.account_type) && Number(ht.account_type) !== 0
        ? ht.account_type : (payloadHead && payloadHead.account_type) || 0);
      if (accountType !== 1) return '';
      // Manual bank / account-type change: the landed branch no
      // longer belongs to this account — stop, never restore it.
      if (!isEmptyModelVal(bankSnap.bankName)
          && !isEmptyModelVal(ht.bank_name)
          && String(ht.bank_name) !== String(bankSnap.bankName)) { bankStopped = true; return ''; }
      if (!isEmptyModelVal(bankSnap.accountType)
          && !isEmptyModelVal(ht.account_type)
          && String(ht.account_type) !== String(bankSnap.accountType)) { bankStopped = true; return ''; }
      const current = ht.branch_name;
      if (isEmptyModelVal(current) || String(current).trim() === '0') return 'bank:blank';
      // Stale: our landed/panel branch is in the model but the
      // loaded option list no longer contains it (display blank).
      // A different non-blank branch is a manual pick and stands.
      if (desired.id && String(current) === String(desired.id)) {
        if (cachedBranchControl && cachedBranchControl.vInst
            && cachedBranchControl.wrap && cachedBranchControl.wrap.isConnected === false) {
          cachedBranchControl = null;
        }
        if (!cachedBranchControl && nowTick - lastBranchProbeAt >= 5000) {
          lastBranchProbeAt = nowTick;
          try { cachedBranchControl = findBranchControl(); } catch (_) {}
        }
        if (cachedBranchControl) {
          const items = branchValidItems(cachedBranchControl.vInst);
          if (items.length && !items.some((it) => String(optionItemId(cachedBranchControl.vInst, it)) === String(current))) {
            return 'bank:stale';
          }
          if (!items.length) return 'bank:stale';
        }
      }
      return '';
    }

    const tick = async () => {
      const nowTick = Date.now();
      if (watcherHidden()) { t0 += nowTick - lastTick; lastTick = nowTick; return; }
      lastTick = nowTick;
      if (inFlight) return;
      try {
        if (!fcNormalWatcherAllowed(armEpoch, null)) { clearInterval(timer); return; }
        if (nowTick - t0 > 1800000) { clearInterval(timer); return; }
        if (nowTick < nextCheckAt) return;
        const cached = (typeof getCachedVueNodes === 'function')
          ? getCachedVueNodes() : { vmHead, vmMembers, allVms };
        if (!fcNormalWatcherAllowed(armEpoch, cached.allVms)) { clearInterval(timer); return; }
        if (typeof siteSavingGate === 'function'
            && siteSavingGate([cached.vmHead, cached.vmMembers, vmHead], nowTick)) {
          t0 += 1000; nextCheckAt = nowTick + 1000; return;
        }
        const vh = cached.vmHead || vmHead;
        const vms = cached.allVms || allVms;
        const ht = getHeadTargetObj(vh) || headTarget;
        const rows = (cached.vmMembers && Array.isArray(cached.vmMembers.familyMembers))
          ? cached.vmMembers.familyMembers : memberRows;
        const progMissing = programmeSignals(vh, vms, ht);
        const bankSig = bankSignal(ht, nowTick);
        if (!progMissing.length) signalBudgetNoteClear(progBudget, nowTick);
        if (!bankSig) signalBudgetNoteClear(bankBudget, nowTick);
        if (!progMissing.length && !bankSig) { nextCheckAt = nowTick + 1000; return; }

        // Programme first (model-only, cheap), then bank (may load
        // branch options through the site's own methods).
        if (progMissing.length) {
          const fp = 'normal-programme:' + progMissing.slice().sort().join(',');
          if (!signalBudgetCanRun(progBudget, fp, nowTick)) { nextCheckAt = nowTick + 2000; return; }
          if (typeof tryWatcherHeavy === 'function' && !tryWatcherHeavy('normal-programme')) {
            nextCheckAt = nowTick + 900; return;
          }
          inFlight = true;
          let charged = false;
          try {
            const fresh = getVueNodes(15000);
            if (!fcNormalWatcherAllowed(armEpoch, fresh.allVms)) { clearInterval(timer); return; }
            const vh2 = fresh.vmHead || vh;
            const ht2 = getHeadTargetObj(vh2) || ht;
            const rows2 = (fresh.vmMembers && Array.isArray(fresh.vmMembers.familyMembers))
              ? fresh.vmMembers.familyMembers : rows;
            await syncDynamicSections(vh2, fresh.allVms || vms, ht2, rows2,
              targetMemberList, headMember, counts, defs, true, null,
              { background: true, programmeOnly: true, onlyPmtIds: [], onlyProgIds: wantProg, waitMs: 0 });
            if (typeof watcherYield === 'function') await watcherYield();
            const after = programmeSignals(vh2, fresh.allVms || vms, ht2);
            signalBudgetAfter(progBudget, fp, after.length === 0, Date.now());
            charged = true;
            nextCheckAt = Date.now() + (after.length ? 500 : 1000);
          } finally {
            if (!charged) { try { signalBudgetAfter(progBudget, fp, false, Date.now()); } catch (_) {} }
            inFlight = false;
            if (typeof releaseWatcherHeavy === 'function') releaseWatcherHeavy('normal-programme');
          }
          return;
        }

        if (bankSig) {
          const fp = 'normal-' + bankSig + ':' + String(desired.id || desired.explicitName || '');
          if (!signalBudgetCanRun(bankBudget, fp, nowTick)) { nextCheckAt = nowTick + 2000; return; }
          if (typeof tryWatcherHeavy === 'function' && !tryWatcherHeavy('normal-bank')) {
            nextCheckAt = nowTick + 700; return;
          }
          inFlight = true;
          let charged = false;
          try {
            const fresh = getVueNodes(15000);
            if (!fcNormalWatcherAllowed(armEpoch, fresh.allVms)) { clearInterval(timer); return; }
            const vh2 = fresh.vmHead || vh;
            const ht2 = getHeadTargetObj(vh2) || ht;
            // Re-check manual state on the fresh model before writing.
            const sig2 = bankSignal(ht2, Date.now());
            if (sig2) {
              const headForBranch = { ...(payloadHead || {}),
                branch_name_id: desired.id || (payloadHead && payloadHead.branch_name_id) };
              await ensureBranchInClick(vh2, fresh.allVms || vms, ht2, headForBranch);
              cachedBranchControl = null;
            }
            const after = bankSignal(ht2, Date.now() + 5000);
            signalBudgetAfter(bankBudget, fp, !after, Date.now());
            charged = true;
            nextCheckAt = Date.now() + (after ? 500 : 1000);
          } finally {
            if (!charged) { try { signalBudgetAfter(bankBudget, fp, false, Date.now()); } catch (_) {} }
            inFlight = false;
            if (typeof releaseWatcherHeavy === 'function') releaseWatcherHeavy('normal-bank');
          }
        }
      } catch (_) {
        inFlight = false;
        nextCheckAt = Date.now() + 2000;
      }
    };
    const timer = registerWatchTimer(setInterval(tick, 1000));
    try { if (timer && typeof timer.unref === 'function') timer.unref(); } catch (_) {}
    if (typeof registerSettleWake === 'function') registerSettleWake(() => { nextCheckAt = 0; tick(); });
  }

  // Signature of everything the option sync writes, plus how many
  // items each rendered select currently offers. The option watcher
  // stops once this stops changing: values settled AND no new
  // option lists arriving.
  function optionWatcherSignature(memberRows, headTarget, controls) {
    const mKeys = ['literacy_id', 'education_status_id', 'livelihood_profession_id', 'health_condition_id', 'maritial_status_id', 'disability_type_id', 'is_currently_student', 'is_gov_job_holder', 'is_ssnp_covered', 'is_dss_training_or_financial_benefit', 'facilities_ids'];
    const hKeys = ['education_status', 'profession', 'marital_status'];
    const vals = [];
    for (const r of (memberRows || [])) for (const k of mKeys) {
      vals.push(!r ? null : k === 'facilities_ids'
        ? normalizeFacilityIds(r.facilities_ids !== undefined ? r.facilities_ids : r.facilities)
        : (r[k] ?? null));
    }
    for (const k of hKeys) vals.push(headTarget ? (headTarget[k] ?? null) : null);
    const items = (controls || []).map(c => (c.vInst && Array.isArray(c.vInst.items)) ? c.vInst.items.length : -1);
    return JSON.stringify([vals, items]);
  }

  // Option watcher: on a slow connection the lookup lists behind the
  // member/head dropdowns can arrive AFTER the option passes ran,
  // which used to force a second click (and the second click
  // re-drove the whole form). Re-run the empty-only option sync
  // until nothing changes any more, up to ~30s. Empty-only, so
  // hand corrections are never touched.
  function watchOptionSelects(vmHead, vmMembers, memberRows, targetMemberList, headTarget, headMember, defs, force) {
    const armEpoch = fcWatcherEpoch;
    // (v110) Normal form: v96/v4.9.217 option watcher — fresh Vue
    // scan, fresh control collection and full empty-only sync every
    // 1s for 30s, stopping after two stable ticks once lookup data
    // has been seen (10s no-data stop). No budget/backoff/saving/
    // heavy gate, cached controls, scoped fields or settle wake.
    if (!isHalnagadWatcherForm(vmHead, null, vmMembers)) {
      let inFlight = false;
      let stableTicks = 0;
      let seenData = false;
      let t0 = Date.now();
      let lastTick = t0;
      const timer = registerWatchTimer(setInterval(async () => {
        const nowTick = Date.now();
        if (watcherHidden()) { t0 += nowTick - lastTick; lastTick = nowTick; return; }
        lastTick = nowTick;
        if (inFlight) return;
        try {
          if (!fcNormalWatcherAllowed(armEpoch, null)) { clearInterval(timer); return; }
          if (Date.now() - t0 > 30000) { clearInterval(timer); return; }
          inFlight = true;
          const fresh = getVueNodes();
          const vh = fresh.vmHead || vmHead;
          const vm = fresh.vmMembers || vmMembers;
          const ht = getHeadTargetObj(vh) || headTarget;
          const rows = (vm && Array.isArray(vm.familyMembers)) ? vm.familyMembers : memberRows;
          const controls = collectOptionControls();
          if (controls.some((c) => c.vInst && Array.isArray(c.vInst.items) && c.vInst.items.length)) seenData = true;
          const sigBefore = optionWatcherSignature(rows, ht, controls);
          await syncOptionSelects(vh, vm, rows, targetMemberList, ht, headMember, defs, true, force, null, { background: true });
          const sigAfter = optionWatcherSignature(rows, ht, collectOptionControls());
          if (sigAfter === sigBefore) {
            if (seenData && ++stableTicks >= 2) { clearInterval(timer); return; }
          } else {
            stableTicks = 0;
          }
          if (!seenData && Date.now() - t0 > 10000) clearInterval(timer);
        } catch (_) {
        } finally {
          inFlight = false;
        }
      }, 1000));
      return;
    }
    // (v101) Safer option watcher: controls are collected once and
    // cached (item lists update in place on the same VMs); cheap
    // signature checks on the cached controls/models gate every
    // pass, so a settled form costs no collect, no sync, no emits.
    // Re-collect only when a cached wrap disconnects or no
    // controls/items have rendered yet (backing-off probe).
    // Attempts are budgeted; watcher passes never wait 3s.
    let inFlight = false;
    let stableTicks = 0;
    let seenData = false;
    let cachedControls = null;
    let lastSigAfter = '';
    let nextProbeAt = 0;
    let probeDelayMs = 2000;
    let nextCheckAt = 0;
    let t0 = Date.now();
    let lastTick = t0;
    const budget = (typeof getWatcherBudget === 'function' ? getWatcherBudget : (c,a,b,d,e)=>createSignalBudget(a,b,60000,d,e,c))('option', 6, 1000, 30000, 12);
    const tick = async () => {
      const nowTick = Date.now();
      if (watcherHidden()) { t0 += nowTick - lastTick; lastTick = nowTick; return; }
      lastTick = nowTick;
      if (inFlight) return;
      try {
        if (!fcHalnagadWatcherAllowed(null, [vmHead, vmMembers])) { clearInterval(timer); return; }
        if (nowTick - t0 > 30000) { clearInterval(timer); return; }
        if (nowTick < nextCheckAt) return;
        const cached = getCachedVueNodes();
        if (!fcHalnagadWatcherAllowed(null, cached.allVms)) { clearInterval(timer); return; }
        if (siteSavingGate([cached.vmHead, cached.vmMembers, vmHead, vmMembers], nowTick)) {
          t0 += 1000; nextCheckAt = nowTick + 1000; return;
        }
        const vh = cached.vmHead || vmHead;
        const vm = cached.vmMembers || vmMembers;
        const ht = getHeadTargetObj(vh) || headTarget;
        const rows = (vm && Array.isArray(vm.familyMembers)) ? vm.familyMembers : memberRows;
        const controlsLive = cachedControls && cachedControls.length
          && cachedControls.every((c) => !c.wrap || c.wrap.isConnected !== false);
        let heavyHeld = false;
        if (!controlsLive) {
          if (cachedControls && cachedControls.length) cachedControls = null;
          if (nowTick < nextProbeAt) { nextCheckAt = nowTick + 1000; return; }
          if (!tryWatcherHeavy('option')) { nextCheckAt = nowTick + 1100; return; }
          heavyHeld = true; // collect + sync share one heavy slot
          cachedControls = getSharedOptionControls(); // (v102) shared with halnagad/dynamic heavy passes
          nextProbeAt = nowTick + probeDelayMs;
          probeDelayMs = Math.min(8000, probeDelayMs * 2);
          if (!cachedControls.length) { releaseWatcherHeavy('option'); nextCheckAt = nowTick + 1000; return; }
        }
        const controls = cachedControls;
        if (controls.some((c) => c.vInst && Array.isArray(c.vInst.items) && c.vInst.items.length)) {
          seenData = true;
        }
        const sigBefore = optionWatcherSignature(rows, ht, controls);
        if (seenData && sigBefore === lastSigAfter) {
          // Settled: signature unchanged since the last sync.
          if (heavyHeld) releaseWatcherHeavy('option');
          if (++stableTicks >= 2) { clearInterval(timer); return; }
          nextCheckAt = nowTick + 1000;
          return;
        }
        const fp = 'option';
        if (!signalBudgetCanRun(budget, fp, nowTick)) {
          if (heavyHeld) releaseWatcherHeavy('option');
          nextCheckAt = nowTick + 1000;
          return;
        }
        if (!heavyHeld && !tryWatcherHeavy('option')) { nextCheckAt = nowTick + 1100; return; }
        inFlight = true;
        let optionCharged = false, optionSuppress = false;
        try {
          if (siteSavingGate([vh, vm, vmHead, vmMembers], Date.now())) {
            optionSuppress = true; t0 += 1000; nextCheckAt = Date.now() + 1000; return;
          }
          let onlyMemberFields;
          try {
            const beforeVals = JSON.parse(sigBefore)[0];
            const afterVals = lastSigAfter ? JSON.parse(lastSigAfter)[0] : null;
            if (afterVals && beforeVals.length === afterVals.length) {
              const keys = ['literacy_id', 'education_status_id', 'livelihood_profession_id', 'health_condition_id', 'maritial_status_id', 'disability_type_id', 'is_currently_student', 'is_gov_job_holder', 'is_ssnp_covered', 'is_dss_training_or_financial_benefit', 'facilities_ids'];
              const changed = new Set();
              beforeVals.forEach((v, i) => {
                if (JSON.stringify(v) !== JSON.stringify(afterVals[i]) && i < rows.length * keys.length) {
                  changed.add(keys[i % keys.length]);
                }
              });
              if (changed.size) onlyMemberFields = [...changed];
            }
          } catch (_) {}
          await syncOptionSelects(vh, vm, rows, targetMemberList, ht, headMember,
            defs, true, force, controls, { waitMs: 0, onlyMemberFields, background: true });
          if (siteSavingGate([vh, vm, vmHead, vmMembers], Date.now())) {
            t0 += 1000; nextCheckAt = Date.now() + 1000; return;
          }
          const sigAfter = optionWatcherSignature(rows, ht, controls);
          lastSigAfter = sigAfter;
          signalBudgetAfter(budget, fp, sigAfter !== sigBefore, Date.now());
          optionCharged = true;
          stableTicks = sigAfter === sigBefore ? stableTicks + 1 : 0;
          if (seenData && stableTicks >= 2) { clearInterval(timer); return; }
          nextCheckAt = Date.now() + 250;
        } finally {
          if (!optionCharged && !optionSuppress) {
            try { signalBudgetAfter(budget, fp, false, Date.now()); } catch (_) {}
          }
          inFlight = false;
          releaseWatcherHeavy('option');
        }
      } catch (_) {
        inFlight = false;
        nextCheckAt = Date.now() + 2000; nextProbeAt = Date.now() + 2000;
        releaseWatcherHeavy('option');
      }
    };
    const timer = registerWatchTimer(setInterval(tick, 1000));
    if (typeof registerSettleWake === 'function') registerSettleWake(() => { nextCheckAt = 0; tick(); });
  }

  // (v66) Halnagad update (FamilyCardHalnagadUpdate, bundle-verified):
  // goNextTab()/saveCurrentTab() post ONLY the current tab
  // (buildTabPayload), then load() rebuilds familyMembers
  // (mapFamilyMembersFromApi), photos (imageUrl/imageDataUrl/… from
  // beneficiary), cashUsageRows (hydrateCashUsageRows) and
  // applicationAllowanceValues from the server. Auto-Fill values on
  // tabs not yet saved are wiped by that reload — member-2 empty,
  // photo placeholders, cash all 0. Watch for the wipe and re-apply
  // empty-only, so hand edits on the form survive.
  function isHalnagadUpdateVm(vm) {
    // (v88) beneficiary is null/absent before load() finishes and a
    // shape variant may lack imageDataUrl — neither is required.
    // activeTab + cashUsageRows still exclude the create VM (it has
    // familyMembers/cashUsageRows/imageDataUrl but no activeTab).
    return !!(vm && vm.form && Array.isArray(vm.familyMembers)
      && 'activeTab' in vm
      && (Array.isArray(vm.cashUsageRows) || 'imageDataUrl' in vm
        || typeof vm.goNextTab === 'function'
        || Array.isArray(vm.visibleTabDefs)
        || (vm.beneficiary && typeof vm.beneficiary === 'object')));
  }
  function halnagadEmptyMemberRow(vm) {
    if (vm && typeof vm.createEmptyFamilyMember === 'function') {
      try { return vm.createEmptyFamilyMember(); } catch (_) {}
    }
    if (!isHalnagadUpdateVm(vm)) return {};
    return {
      is_self: false, _lockedFields: [], name_en: '', name_bn: '',
      verification_type: 1, nid: '', brn_id: '', dob: '', relationship_id: '',
      father_name_bn: '', mother_name_bn: '', facilities_ids: [], gender_id: '',
      maritial_status_id: '', religion_id: '', profession_id: '', mobile_number: '',
      literacy_id: '', education_status_id: '', health_condition_id: '',
      livelihood_profession_id: '', disability_type_id: '', is_currently_student: '',
      is_ssnp_covered: '', is_dss_training_or_financial_benefit: '',
      estimate_annual_income: '', is_gov_job_holder: '', is_member_disabled: ''
    };
  }
  function halnagadMemberWiped(vm, targetMemberList) {
    if (!vm || !Array.isArray(vm.familyMembers) || !targetMemberList.length) return false;
    if (vm.familyMembers.length < targetMemberList.length) return true;
    if (vm.familyMembers.length > targetMemberList.length
        && typeof isTrimmableEmptyMemberRow === 'function'
        && isTrimmableEmptyMemberRow(vm.familyMembers[vm.familyMembers.length - 1])) return true;
    return targetMemberList.some((m, idx) => {
      const row = vm.familyMembers[idx];
      if (!row) return true;
      const wantId = String(m.nid_or_brn || m.nid || '').replace(/\s+/g, '');
      const rowId = String(row.verification_number || row.nid || row.brn_id || '').replace(/\s+/g, '');
      // (v101) A locked empty field cannot be written by re-apply;
      // signalling it only loops the watcher. Digits-only names
      // stay signalled (re-apply may replace those).
      const lockedW = lockedFieldSet(row);
      if (wantId && !rowId && !lockedW.has('nid') && !lockedW.has('brn_id')) return true;
      if (wantId && !lockedW.has('verification_type') && isEmptyModelVal(row.verification_type)) return true;
      if (hasTextVal(m.name_bn) && !hasTextVal(row.name_bn)
          && (!lockedW.has('name_bn') || isDigitsOnlyName(row.name_bn))) return true;
      if (hasTextVal(m.name_en) && !hasTextVal(row.name_en)
          && (!lockedW.has('name_en') || isDigitsOnlyName(row.name_en))) return true;
      if (hasTextVal(m.dob) && isEmptyModelVal(row.dob) && isEmptyModelVal(row.date_of_birth) && !lockedW.has('dob')) return true;
      if ((panelIncomeValue(m) > 0 || abroadCountryIncomeMid(m) > 0) && !(Number(row.estimate_annual_income) > 0)) return true; // (v86) country income wipe counts
      // Student radio (v72): lone wipe must trigger re-apply — it was
      // missing from the key list below, so '' survived when every
      // other field was filled. Panel flag / Student profession wins
      // over a site No too.
      const stuExplicit = (m.is_currently_student !== undefined && m.is_currently_student !== null && String(m.is_currently_student).trim() !== '')
        || Number(m.livelihood_profession_id) === 220 || Number(m.profession) === 106;
      if (isEmptyModelVal(row.is_currently_student)) return true;
      // SSNP + govt-job radios (v72): same lone-wipe gap — panel may
      // send no explicit flag (derived No), so empty always counts;
      // explicit panel value / Govt Job profession wins over site No.
      const govExplicit = (m.is_gov_job_holder !== undefined && m.is_gov_job_holder !== null && String(m.is_gov_job_holder).trim() !== '')
        || Number(m.livelihood_profession_id) === 213;
      const ssnpExplicit = benefitExplicit(m, 'ssnp');
      const dssExplicit = benefitExplicit(m, 'dss');
      if (isEmptyModelVal(row.is_gov_job_holder) || isEmptyModelVal(row.is_ssnp_covered)) return true;
      // Halnagad beneficiary (head row): a wiped SSNP Yes/card/DSS
      // counts even when the panel value is an unknown default No.
      const benW = resolveMemberBenefits(vm, targetMemberList, {}).byIdx[idx];
      if (benW && benW.ssnpProvided && isEmptyModelVal(row.is_ssnp_covered)) return true;
      if (benW && benW.dssProvided && isEmptyModelVal(row.is_dss_training_or_financial_benefit)) return true;
      if (benW && benW.dssDetailsProvided && benW.dssDetails && (typeof row.dss_benefit_details!=='string'||!row.dss_benefit_details.trim())) return true; // lone DSS-details wipe
      if (benW && benW.facilitiesProvided && benW.facilities.length
          && !normalizeFacilityIds(row.facilities_ids !== undefined ? row.facilities_ids : row.facilities).length
          && Number(row.is_ssnp_covered) !== 0) return true;
      for (const k of ['education_status_id', 'livelihood_profession_id', 'maritial_status_id', 'is_gov_job_holder', 'is_ssnp_covered', 'is_dss_training_or_financial_benefit', 'literacy_id', 'health_condition_id', 'disability_type_id', 'gender_id', 'religion_id', 'relationship_id', 'father_name_bn', 'mother_name_bn']) {
        if (lockedW.has(k)) continue;
        if (m[k] !== undefined && m[k] !== null && m[k] !== '' && isEmptyModelVal(row[k])) return true;
      }
      return false;
    });
  }
  function halnagadCashWiped(vm, payload) {
    const wants = (payload && Array.isArray(payload.cash_usages) ? payload.cash_usages : [])
      .filter((u) => u && Number(u.amount) > 0);
    if (!wants.length || !vm || !Array.isArray(vm.cashUsageRows)
        || !vm.cashUsageRows.length) return false;
    // (v101) No row carries a wanted lookup id: re-apply cannot
    // land the amounts, so do not signal (rows rendering later
    // re-create the signal then).
    const wantIds = new Set(wants.map((u) => Number(u.lookup_id || u.id || 0)));
    if (!vm.cashUsageRows.some((r) => wantIds.has(Number(r && r.lookup_id || 0)))) return false;
    // Only an all-zero wipe re-applies: a hand-changed amount (any
    // non-zero row) is the user's, never reverted.
    return vm.cashUsageRows.every((r) => !Number(r && r.amount));
  }
  // (v98) Halnagad photo loop-breaker. The watcher used to run the
  // full re-apply every second for 10 minutes whenever a wiped
  // signal never cleared — e.g. signature placeholder preview with
  // a stored path present: wiped said yes, the photo run skipped
  // (stored path = occupied), placeholder never changed, repeat.
  // Now: stored-path occupancy agrees with mediaSlotHasPhoto, and
  // each slot/photo gets an attempt budget with backoff; after the
  // budget the slot stops triggering re-apply and the reason is
  // recorded. A slot that lands resets its budget, so a later
  // genuine wipe restores again.
  const halnagadPhotoReapplyState = { attempts: new Map(), stopped: new Map(), maxAttempts: 5 };
  // (v105/v106) One-time photo upload registry, keyed slot + photo
  // fingerprint (never VM identity, which a remount defeats).
  // Adoption is identity-aware: only the recorded landed path/
  // preview, or a value demonstrably changed from the recorded
  // old path/preview, counts. Any HTTPS preview / any stored path
  // (the v105 rule) adopted the OLD photo and skipped the real
  // applicant upload. Placeholder preview or a draft-missing flag
  // always overrides a stale stored path.
  const photoLandedRegistry = new Map();
  function photoRegistryKey(slot, im) {
    return slot + '|' + photoFingerprint(im);
  }
  function photoRegistryGet(slot, im) {
    return (slot && im) ? photoLandedRegistry.get(photoRegistryKey(slot, im)) : null;
  }
  function photoDraftIdentity(vm) {
    try {
      const d = (vm && vm.data) || {};
      const id = mediaDraftIdValue(vm) || d.id || d.application_id || d.draft_id
        || (vm && (vm.applicationId || vm.draftId)) || '';
      // (v110) Pathname alone is not a draft identity: the same URL
      // can host a different draft, so unknown-old adoption must
      // never treat it as same-draft proof.
      if (!id) return '';
      const raw = String(id);
      let h = 2166136261;
      for (let i = 0; i < raw.length; i++) { h ^= raw.charCodeAt(i); h = Math.imul(h, 16777619); }
      return (h >>> 0).toString(36);
    } catch (_) { return ''; }
  }
  function photoRegistryMarkLandedByKey(key, newPath, newPreview, meta) {
    if (!key) return;
    const prev = photoLandedRegistry.get(key) || {};
    const m = meta || {};
    photoLandedRegistry.set(key, {
      state: 'landed',
      newPath: newPath || prev.newPath || null,
      newPreview: newPreview || prev.newPreview || null,
      oldPath: m.oldPath !== undefined ? m.oldPath : (prev.oldPath ?? null),
      oldPreview: m.oldPreview !== undefined ? m.oldPreview : (prev.oldPreview ?? null),
      oldKnown: m.oldKnown !== undefined ? !!m.oldKnown : !!prev.oldKnown,
      draftId: m.draftId !== undefined ? m.draftId : (prev.draftId || ''),
      at: Date.now()
    });
  }
  function isHttpsPhotoValue(v) {
    return /^https?:\/\//i.test(String(v || '')) && !isPlaceholderPhotoValue(v);
  }
  function isExplicitPlaceholderPhotoValue(v) {
    const str = String(v || '').trim();
    return !!str && isPlaceholderPhotoValue(str);
  }
  // Shared adoption predicate. cur: {path, preview, missing, draftId}
  function photoAdoptionOk(reg, cur) {
    if (!reg || reg.state !== 'landed' || !cur) return false;
    if (cur.missing === true) return false;
    if (reg.draftId && cur.draftId && reg.draftId !== cur.draftId) return false;
    const preview = cur.preview || null;
    if (isExplicitPlaceholderPhotoValue(preview)) return false;
    const path = cur.path || null;
    if (path && reg.oldPath && path === reg.oldPath) return false;
    if (preview && reg.oldPreview && preview === reg.oldPreview
      && !isPlaceholderPhotoValue(preview)) return false;
    if (path && reg.newPath && path === reg.newPath) return true;
    if (preview && reg.newPreview && preview === reg.newPreview
      && !isPlaceholderPhotoValue(preview)) return true;
    // Changed from the recorded old value = stored version of the
    // landed capture (save/load returns HTTPS preview / new path).
    const hasOldValue = !!(reg.oldPath
      || (reg.oldPreview && !isPlaceholderPhotoValue(reg.oldPreview)));
    if (!hasOldValue) return false;
    if (path && reg.oldPath && path !== reg.oldPath
      && !isPlaceholderPhotoValue(preview)) return true;
    if (isHttpsPhotoValue(preview) && preview !== reg.oldPreview
      && preview !== reg.newPreview) return true;
    if (path && !reg.oldPath && isHttpsPhotoValue(preview)
      && preview !== reg.oldPreview) return true;
    return false;
  }
  function photoSlotMissingFlag(vm, field) {
    try {
      const spec = (typeof MEDIA_SLOT_KEYS !== 'undefined') ? MEDIA_SLOT_KEYS[field] : null;
      if (spec && spec.missing && vm && vm[spec.missing] === true) return true;
      if (field === 'image' && vm && vm.draftApplicantImageMissing === true) return true;
      if (field === 'house_image' && vm && vm.draftHouseImageMissing === true) return true;
      // (v116) Computed draft-missing: flag may lag / be absent
      // while draftStored + data/draftApplicant hold no qualifying
      // draft-media path.
      if (typeof draftMediaMissing === 'function' && draftMediaMissing(vm, field)) return true;
    } catch (_) {}
    return false;
  }
  function halnagadPhotoKey(im) {
    return (im && im.slot) + '|' + (im && im.replace ? '1' : '0') + '|' + photoFingerprint(im);
  }
  function halnagadPhotoWipedSlots(vm, payload) {
    const images = payload && Array.isArray(payload.images) ? payload.images : [];
    if (!images.length || !vm) return [];
    const keys = {
      image: ['imageDataUrl', 'imageUrl'],
      signature: ['signatureDataUrl', 'signUrl'],
      house_image: ['houseDataUrl', 'houseImageUrl'],
      nominee_image: ['nomineeImageDataUrl', 'nomineeImageUrl'],
      nominee_signature: ['nomineeSignatureDataUrl', 'nomineeSignUrl']
    };
    const fileKeys = {
      image: 'imageFile', signature: 'signatureFile', house_image: 'houseFile',
      nominee_image: 'nomineeImageFile', nominee_signature: 'nomineeSignatureFile'
    };
    const out = [];
    for (const im of images) {
      const k = im && keys[im.slot];
      if (!k || !im.dataUrl) continue;
      const placeholder = isPlaceholderPhotoValue(vm[k[0]]) && isPlaceholderPhotoValue(vm[k[1]])
        && !vm[fileKeys[im.slot]];
      // Stored path = occupied (same rule as mediaSlotHasPhoto):
      // a placeholder preview over a stored path is not a wipe a
      // no-replace restore can fix, and must not loop the watcher.
      let stored = null;
      try { stored = storedMediaPath(vm, im.slot); } catch (_) {}
      if (placeholder && (!stored || photoSlotMissingFlag(vm, im.slot))) { out.push({ im, slot: im.slot, key: halnagadPhotoKey(im) }); continue; }
      // (v78) Deliberate replace capture: site reload bringing the
      // old beneficiary https preview back over it is a wipe. A
      // different data: photo picked on the website is the user's
      // newer choice, never reverted.
      if (im.replace && typeof im.dataUrl === 'string' && im.dataUrl.startsWith('data:')
        && vm[k[0]] !== im.dataUrl && vm[k[1]] !== im.dataUrl
        && !String(vm[k[0]] || '').startsWith('data:')
        && !String(vm[k[1]] || '').startsWith('data:')) {
        // (v106) Adopt only the recorded landed value or a value
        // changed from the recorded old one. The old HTTPS preview
        // returning after save/load is a wipe, not adoption.
        const reg = (typeof photoRegistryGet === 'function') ? photoRegistryGet(im.slot, im) : null;
        const curPreview = isHttpsPhotoValue(vm[k[0]]) ? vm[k[0]]
          : (isHttpsPhotoValue(vm[k[1]]) ? vm[k[1]]
            : (vm[k[1]] || vm[k[0]] || null));
        if (photoAdoptionOk(reg, {
          path: stored, preview: curPreview,
          missing: photoSlotMissingFlag(vm, im.slot),
          draftId: photoDraftIdentity(vm)
        })) {
          if (isHttpsPhotoValue(curPreview)) reg.newPreview = curPreview;
          if (stored) reg.newPath = stored;
          continue;
        }
        // (v117) A different real photo is a manual website
        // replacement and stands; only old/placeholder/missing heals.
        const curReal = isHttpsPhotoValue(curPreview) || String(curPreview || '').startsWith('data:');
        if (!curReal || curPreview === (reg && reg.oldPreview)) {
          out.push({ im, slot: im.slot, key: halnagadPhotoKey(im) });
        }
      }
    }
    return out;
  }
  function halnagadPhotoBudgetEligible(entry, now) {
    const st = halnagadPhotoReapplyState;
    if (st.stopped.has(entry.key)) return false;
    const rec = st.attempts.get(entry.key);
    if (!rec) return true;
    if (rec.count >= st.maxAttempts) return false;
    return now >= (rec.nextAt || 0);
  }
  function halnagadPhotosWiped(vm, payload) {
    const now = Date.now();
    return halnagadPhotoWipedSlots(vm, payload)
      .some((entry) => halnagadPhotoBudgetEligible(entry, now));
  }
  // Record one re-apply attempt per wiped slot before uploading;
  // afterwards, slots still wiped keep counting toward the budget
  // (backoff 2s/4s/8s/16s), landed slots reset.
  function halnagadPhotoAttemptBegin(entries) {
    const st = halnagadPhotoReapplyState;
    const now = Date.now();
    for (const entry of entries) {
      const rec = st.attempts.get(entry.key) || { count: 0, nextAt: 0 };
      rec.count++;
      rec.nextAt = now + Math.min(16000, 1000 * Math.pow(2, rec.count));
      st.attempts.set(entry.key, rec);
    }
  }
  function halnagadPhotoAttemptEnd(vm, payload, entries) {
    const st = halnagadPhotoReapplyState;
    const still = new Set(halnagadPhotoWipedSlots(vm, payload).map((e) => e.key));
    const stopped = [];
    for (const entry of entries) {
      if (!still.has(entry.key)) {
        st.attempts.delete(entry.key);
        st.stopped.delete(entry.key);
        continue;
      }
      const rec = st.attempts.get(entry.key);
      if (rec && rec.count >= st.maxAttempts && !st.stopped.has(entry.key)) {
        const reason = entry.slot + ' photo could not be restored after '
          + st.maxAttempts + ' attempts — stopped retrying';
        st.stopped.set(entry.key, reason);
        stopped.push({ slot: entry.slot, reason });
      }
    }
    return stopped;
  }

  // (v67) Halnagad address upper section (যোগাযোগ/ঠিকানা): ward +
  // village + post code empty after Auto-Fill. Bundle keys
  // (addressForm, Nn list): ward_id_city/union/pouro/dist +
  // permanent_ward_id_*, post_code/permanent_post_code,
  // address/permanent_address (village text). The smart-defaults
  // pass wrote village/ward_no/post_code to the head model + DOM
  // labels only — keys the update address tab does not read, and
  // the tab may not even be rendered at Auto-Fill time — and
  // load() then rebuilds addressForm from the server, wiping
  // whatever landed. Re-apply empty-only into addressForm.
  function halnagadAddressWants(payload, defs) {
    const head = (payload && payload.head) || {};
    const d = defs || {};
    const village = String(d.village || head.address_text || head.permanent_address_text || '').trim();
    const post = toEnDigits(String(d.post_code || head.address_post_code || head.permanent_address_post_code || '')).replace(/\D+/g, '');
    return {
      village,
      permVillage: (d.village_custom === true && String(d.village || '').trim()) ? village : (String(head.permanent_address_text || '').trim() || village),
      post,
      permPost: toEnDigits(String(head.permanent_address_post_code || '')).replace(/\D+/g, '') || post,
      wardNo: toEnDigits(String(d.ward_no || '')).replace(/\D+/g, ''),
      wardId: Number(head.address_ward_id) > 0 ? Number(head.address_ward_id) : null,
      villageCustom: d.village_custom === true && !!String(d.village || '').trim(),
      wardKey: head.address_ward_key || '',
      permWardId: Number(head.permanent_address_ward_id) > 0 ? Number(head.permanent_address_ward_id) : null,
      permWardKey: head.permanent_address_ward_key || ''
    };
  }
  const HALNAGAD_WARD_LISTS = [
    ['wards_upazila_union', 'ward_id_union'],
    ['wards_upazila_pouro', 'ward_id_pouro'],
    ['wards_city', 'ward_id_city'],
    ['wards_dist', 'ward_id_dist']
  ];
  function halnagadResolveWard(owner, prefix, wardNo) {
    const no = String(parseInt(wardNo, 10) || '');
    if (!owner || !no) return null;
    for (const [listKey, fieldKey] of HALNAGAD_WARD_LISTS) {
      const list = owner[prefix + listKey];
      if (!Array.isArray(list) || !list.length) continue;
      const hit = list.find((it) => {
        if (!it || typeof it !== 'object') return false;
        const name = toEnDigits(`${it.name_bn || ''} ${it.name_en || ''} ${it.text || ''} ${it.label || ''}`);
        return new RegExp(`(^|\\D)0?${no}(\\D|$)`).test(name);
      });
      if (hit && hit.id !== undefined && hit.id !== null && String(hit.id).trim() !== '') {
        return { key: prefix + fieldKey, id: hit.id };
      }
    }
    return null;
  }
  function halnagadAddressOwner(vm, allVms) {
    if (vm && vm.addressForm) return vm;
    return (allVms || []).find((v) => v && v.addressForm) || null;
  }
  function halnagadAddressWiped(vm, allVms, payload, defs) {
    const owner = halnagadAddressOwner(vm, allVms);
    if (!owner) return false;
    const af = owner.addressForm;
    const w = halnagadAddressWants(payload, defs);
    const panelSameWipe = payload ? panelAddressSame(payload) : fcPanelAddressSame;
    // (v101) Only signal keys the apply pass can actually write
    // (present in addressForm); an absent key is unfixable here.
    if (w.village && 'address' in af && isEmptyModelVal(af.address)) return true;
    if (w.permVillage && 'permanent_address' in af && isEmptyModelVal(af.permanent_address)) return true;
    if (w.post && 'post_code' in af && isEmptyModelVal(af.post_code)) return true;
    if (w.permPost && 'permanent_post_code' in af && isEmptyModelVal(af.permanent_post_code)) return true;
    if (panelSameWipe && !isEmptyModelVal(af.permanent_address) && isEmptyModelVal(af.address)) return true;
    // Lone same-tick signal: values landed but /show reset the
    // tick (same addressForm object reused) — watcher must heal.
    if (panelSameWipe && owner.sameAsPermanent !== true
        && !fcAddressManualUntickActive(payload, af)
        && ADDRESS_SIDE_PAIRS.some(([perm, coll]) =>
          !isEmptyModelVal(af[perm]) || !isEmptyModelVal(af[coll]))) return true;
    if (panelSameWipe && ADDRESS_SIDE_PAIRS.some(([perm, coll]) =>
      (!isEmptyModelVal(af[perm]) && isEmptyModelVal(af[coll]))
      || (!isEmptyModelVal(af[coll]) && isEmptyModelVal(af[perm])))) return true;
    const wardEmpty = (prefix) => HALNAGAD_WARD_LISTS.every(([, k]) => isEmptyModelVal(af[prefix + k]));
    const wardWritable = (prefix, id, key) => {
      if (id && key && (prefix + key) in af) return true;
      const resolved = halnagadResolveWard(owner, prefix, w.wardNo);
      return !!(resolved && resolved.key in af);
    };
    if (wardEmpty('') && wardWritable('', w.wardId, w.wardKey)) return true;
    if (wardEmpty('permanent_')
        && wardWritable('permanent_', w.permWardId || w.wardId, w.permWardKey || w.wardKey)) return true;
    return false;
  }
  function halnagadApplyAddress(vm, allVms, payload, defs, permanentOnly, syncOpts) {
    const owner = halnagadAddressOwner(vm, allVms);
    if (!owner) return false;
    const af = owner.addressForm;
    const w = halnagadAddressWants(payload, defs);
    let done = false;
    const put = (k, v, overwrite) => {
      if (v === undefined || v === null || String(v).trim() === '') return;
      if (k in af && (isEmptyModelVal(af[k]) || (overwrite && String(af[k] || '').trim() !== String(v).trim()))) { setReactive(owner, af, k, v); done = true; }
    };
    const panelSameAddr = payload ? panelAddressSame(payload) : fcPanelAddressSame;
    // Both-fill even checkbox absent / permanentOnly legacy arg:
    // both sides first, tick later only when panel says same.
    void permanentOnly;
    put('address', w.village, w.villageCustom && !(syncOpts && syncOpts.background));
    put('permanent_address', w.permVillage, w.villageCustom && !(syncOpts && syncOpts.background));
    put('post_code', w.post);
    put('permanent_post_code', w.permPost);
    // Address permanent_mobile sync head mobile, no stale value.
    const headMobile = fcPanelMobile(payload);
    if (headMobile) {
      for (const k of ['mobile', 'permanent_mobile']) {
        if (k in af && String(af[k] || '') !== headMobile) {
          setReactive(owner, af, k, headMobile); done = true;
        }
      }
    }
    const wardSide = (prefix, id, key) => {
      const anyFilled = HALNAGAD_WARD_LISTS.some(([, k]) => !isEmptyModelVal(af[prefix + k]));
      if (anyFilled) return;
      if (id && key) { put(prefix + key, id); return; }
      const resolved = halnagadResolveWard(owner, prefix, w.wardNo);
      if (resolved) put(resolved.key, resolved.id);
    };
    // Differing addresses must not contaminate each other:
    // cross-side ward fallback only when panel says same.
    wardSide('', w.wardId || (panelSameAddr ? w.permWardId : null),
      w.wardKey || (panelSameAddr ? w.permWardKey : ''));
    wardSide('permanent_', w.permWardId || (panelSameAddr ? w.wardId : null),
      w.permWardKey || (panelSameAddr ? w.wardKey : ''));
    return done;
  }

  // (v67) PMT mismatch on Halnagad update: assets Q47 left with
  // only mobile (435) — fan/bed/tubewell presets missing — and
  // rooms Q500 showing site ১ while panel picked ৩. load() rebuild
  // restores server answers; non-empty counted as done. Panel
  // value wins: Q47 merges the full wanted set, Q500 override
  // overwrites the server default.
  function halnagadPmtWants(defs, totalRaw, q22Exact) {
    const ov = (defs && defs.pmt) || {};
    const assetsRaw = ov[47] ?? ov['47'];
    const assetsExplicit = assetsRaw !== undefined && assetsRaw !== null;
    const assets = (Array.isArray(assetsRaw) ? assetsRaw : (assetsExplicit ? [assetsRaw] : [559, 563, 435, 591]))
      .map(Number).filter((n) => Number.isFinite(n) && n > 0);
    const roomsRaw = ov[500] ?? ov['500'];
    const rooms = roomsOptionId(roomsRaw);
    const houseSize = householdSizeNumber(totalRaw);
    // Q22 (v97): caller-computed exact (402 agriculture / 404
    // no-labour / hand-pulled 402-404) wins; a valid panel value is
    // the fallback. Ambiguous with neither: null — never classify.
    const validQ22 = (v) => [402, 403, 404].includes(Number(v)) ? Number(v) : null;
    const occupation = validQ22(q22Exact) || validQ22(ov[22] ?? ov['22']);
    // Force over a filled server value only for agriculture 402 or
    // a panel hand pick; a derived 404 / pulled value fills blank
    // only and never overwrites a valid website hand pick.
    const occupationForce = occupation === 402
      || (occupation !== null && occupation === validQ22(ov[22] ?? ov['22']));
    return { assets, assetsExplicit, rooms, houseSize, occupation, occupationForce };
  }
  function halnagadPmtWiped(vm, allVms, defs, totalRaw, q22Exact, rowCount) {
    const w = halnagadPmtWants(defs, totalRaw, q22Exact);
    if (w.houseSize && Number(rowCount) === w.houseSize && houseSizeScalarWiped(vm, allVms, vm && vm.form, w.houseSize)) return true;
    const { pmtArray, pmtVariables } = resolvePmtState(vm, allVms && allVms.length ? allVms : [vm], vm && vm.form);
    if (!pmtArray) {
      return !!(w.rooms && roomsScalarWiped(vm, allVms, vm && vm.form, w.rooms));
    }
    if (w.houseSize && Number(rowCount) === w.houseSize) {
      const e1 = findPmtEntryIn(pmtArray, 1);
      const q1 = Array.isArray(pmtVariables) ? pmtVariables.find((q) => Number(q.id) === 1) : null;
      const child = q1 && Array.isArray(q1.children)
        ? q1.children.find((c) => householdSizeNumber(c && (c.name_en ?? c.name_bn)) === Math.min(10, w.houseSize)) : null;
      if (e1 && child && isEmptyModelVal(e1.sub_variables)) return true;
    }
    const e47 = findPmtEntryIn(pmtArray, 47);
    if (e47 && w.assets.length && isEmptyModelVal(e47.sub_variables)) return true;
    const e22 = findPmtEntryIn(pmtArray, 22);
    // (v101) No Q22 entry in the model: apply cannot write one,
    // so it is not a re-apply signal (entry appearing later is).
    if (w.occupation && e22 && isEmptyModelVal(e22.sub_variables)) return true;
    const e500 = findPmtEntryIn(pmtArray, 500);
    if (e500 && w.rooms && isEmptyModelVal(e500.sub_variables)) return true;
    if (w.rooms && roomsScalarWiped(vm, allVms, vm && vm.form, w.rooms)) return true;
    // (v105) Complete eligibility coverage: any other wanted
    // PMT/program entry present but empty is a wipe. The apply
    // side runs the shared dynamic sync for these ids, so the
    // signal always has a matching write.
    const wanted = (typeof eligibilityWantedIds === 'function')
      ? eligibilityWantedIds(defs, null) : { pmt: [], prog: [] };
    for (const id of wanted.pmt) {
      if ([1, 47, 22, 500].includes(id)) continue;
      const e = findPmtEntryIn(pmtArray, id);
      if (e && isEmptyModelVal(e.sub_variables)) return true;
    }
    try {
      const progStWipe = resolveProgramState(
        vm, allVms && allVms.length ? allVms : [vm], vm && vm.form);
      for (const id of wanted.prog) {
        for (const arr of progStWipe.valuesArrays) {
          const e = arr.find((x) => x && allowanceFieldId(x) === Number(id));
          if (e && isEmptyModelVal(
              e.allowance_program_additional_field_values_id ?? e.allow_addi_field_values_id)) {
            return true;
          }
        }
      }
    } catch (_) {}
    return false;
  }
  function halnagadApplyPmt(vm, allVms, defs, totalRaw, q22Exact, rowCount) {
    const w = halnagadPmtWants(defs, totalRaw, q22Exact);
    let done = false;
    const rowsMatchHouse = Number(rowCount) === w.houseSize;
    if (rowsMatchHouse && w.houseSize && applyHouseSizeScalar(vm, allVms, vm && vm.form, w.houseSize, { background: true })) done = true;
    if (rowsMatchHouse && w.houseSize && applyHouseSizePmtEntry(vm, allVms, w.houseSize, { background: true })) done = true;
    const { pmtArray, pmtOwnerVm } = resolvePmtState(vm, allVms && allVms.length ? allVms : [vm], vm && vm.form);
    if (!pmtArray) {
      return done || !!(w.rooms && applyRoomsScalar(vm, allVms, vm && vm.form, w.rooms, { background: true }));
    }
    const e47 = findPmtEntryIn(pmtArray, 47);
    if (e47 && w.assets.length && isEmptyModelVal(e47.sub_variables)) {
      setReactive(pmtOwnerVm || vm, e47, 'sub_variables', w.assets.slice()); done = true;
    }
    const e22 = findPmtEntryIn(pmtArray, 22);
    if (e22 && w.occupation && isEmptyModelVal(e22.sub_variables)) {
      setReactive(pmtOwnerVm || vm, e22, 'sub_variables', w.occupation); done = true;
    }
    const e500 = findPmtEntryIn(pmtArray, 500);
    if (e500 && w.rooms && isEmptyModelVal(e500.sub_variables)) {
      setReactive(pmtOwnerVm || vm, e500, 'sub_variables', w.rooms); done = true;
    }
    if (w.rooms && applyRoomsScalar(vm, allVms, vm && vm.form, w.rooms, { background: true })) done = true;
    return done;
  }
  async function reapplyHalnagadFill(vm, allVms, payload, targetMemberList, defs, force, opts) {
    const done = { members: false, cash: false, photos: false, head: false, address: false };
    if (!isHalnagadUpdateVm(vm)) return done;
    const scopedSignals = opts && Array.isArray(opts.signals) ? opts.signals : null;
    const hasSignal = (...prefixes) => !scopedSignals
      || scopedSignals.some((sig) => prefixes.some((pre) => sig === pre || sig.startsWith(pre + ':')));
    const quiet = () => !!(opts && typeof opts.quietCheck === 'function' && opts.quietCheck());
    if (quiet()) { done.aborted = 'quiet'; return done; }
    const head = (payload && payload.head) || null;
    const tabInfoNow = (typeof halnagadTabInfo==='function') ? halnagadTabInfo(vm) : {key:''};
    const personalTabOnly = tabInfoNow.key === 'personal_info';
    // Halnagad Personal Info absolute: only phone/mobile may
    // change. Names/father/mother/marital/religion/nationality/
    // DOB/gender/spouse etc are never watcher-healed, even from
    // panel corrections. Bank fields below are another tab.
    if (head && vm.form && hasSignal('head', 'correction')) {
      const mobileRes = fcApplyHalnagadMobileOnly(payload, vm, allVms, {explicit:false});
      if (mobileRes.changed) done.head = true;
      // (v101) Bank/account/MFS: needs checked these empty vs the
      // payload but re-apply never wrote them — an uncleared
      // signal looping the full fill. Write empty-only (bank/
      // branch id 0 counts as empty); a filled value, hand-typed
      // or site-loaded, is never overwritten here.
      const bankPairs = [
        ['bank_name', head.bank_name_id], ['branch_name', head.branch_name_id],
        ['account_number', head.account_number], ['account_name', head.account_name],
        ['mfs_number', head.mfs_number], ['account_type', head.account_type]
      ];
      for (const [k, v] of bankPairs) {
        if (!(k in vm.form) || !hasTextVal(v)) continue;
        const cur = vm.form[k];
        const curEmpty = isEmptyModelVal(cur) || String(cur).trim() === '0';
        if (curEmpty) { setReactive(vm, vm.form, k, v); done.head = true; }
      }
    }
    // Members: recreate missing rows with the site's own empty-row
    // shape (addFamilyMember does not exist on the update component),
    // then empty-only identity/radio writes + the option sync for
    // education/profession/marital/literacy/health.
    if (targetMemberList.length && hasSignal('member', 'digits-member', 'correction-member')) {
      if (typeof trimExcessMemberRows === 'function') trimExcessMemberRows(vm, targetMemberList.length);
      while (vm.familyMembers.length < targetMemberList.length) {
        vm.familyMembers.push(halnagadEmptyMemberRow(vm));
      }
      const familyReligionId = 96;
      targetMemberList.forEach((m, idx) => {
        const row = vm.familyMembers[idx];
        if (!row) return;
        const locked = lockedFieldSet(row);
        const cleanId = String(m.nid_or_brn || m.nid || '').replace(/\s+/g, '');
        const isNID = determineIsNID(m.doc_type, cleanId, m.dob);
        const relId = relationIdForMember(m);
        const put = (k, v) => {
          if (v === undefined || v === null || v === '') return;
          if (isEmptyModelVal(row[k]) || (isDigitsOnlyName(row[k]) && !isDigitsOnlyName(v))) { setReactive(vm, row, k, v); done.members = true; }
        };
        // Panel doc type wins: empty rows default verification_type
        // to 1 (NID), so empty-only put() never landed BRN (v71).
        if (!locked.has('verification_type') && isEmptyModelVal(row.verification_type)) {
          setReactive(vm, row, 'verification_type', isNID ? 1 : 2); done.members = true;
        }
        if (!locked.has('nid') && !locked.has('brn_id') && cleanId
            && isEmptyModelVal(row.nid) && isEmptyModelVal(row.brn_id)
            && isEmptyModelVal(row.verification_number)) {
          setReactive(vm, row, isNID ? 'nid' : 'brn_id', cleanId); done.members = true;
          put('verification_number', cleanId);
        }
        const dobParts = parseDobParts(m.dob);
        if (!locked.has('dob') && dobParts) { put('dob', dobParts.iso); put('date_of_birth', dobParts.iso); }
        if (!locked.has('name_bn') || isDigitsOnlyName(row.name_bn)) put('name_bn', m.name_bn);
        if (!locked.has('name_en') || isDigitsOnlyName(row.name_en)) put('name_en', m.name_en);
        if (!locked.has('father_name_bn') || isDigitsOnlyName(row.father_name_bn)) put('father_name_bn', m.father_name_bn);
        if (!locked.has('mother_name_bn') || isDigitsOnlyName(row.mother_name_bn)) put('mother_name_bn', m.mother_name_bn);
        if (relId) put('relationship_id', relId);
        if (!locked.has('gender_id')) put('gender_id', resolveGenderId(m));
        if (!locked.has('religion_id')) put('religion_id', resolveReligionId(m, familyReligionId));
        put('is_member_disabled', Number(m.is_disabled) === 1 ? 1 : 0); // put() is blank-only
        const govExplicit = (m.is_gov_job_holder !== undefined && m.is_gov_job_holder !== null && String(m.is_gov_job_holder).trim() !== '')
          || Number(m.livelihood_profession_id) === 213;
        put('is_gov_job_holder', govtJobFlagForMember(m));
        // Student radio (v72): panel flag / Student profession wins
        // over site ''/No; plain derivation stays empty-only.
        const stuExplicit = (m.is_currently_student !== undefined && m.is_currently_student !== null && String(m.is_currently_student).trim() !== '')
          || Number(m.livelihood_profession_id) === 220 || Number(m.profession) === 106;
        put('is_currently_student', studentFlagForMember(m));
        // Resolved benefit (v89): beneficiary Yes/card wins over an
        // unknown default No; a hand-explicit No wins over both.
        const benH = resolveMemberBenefits(vm, targetMemberList, defs || {}).byIdx[idx];
        if (benH && benH.ssnpProvided) {
          put('is_ssnp_covered', benH.ssnp);
          if (benH.facilitiesProvided && benH.facilities.length
              && !normalizeFacilityIds(row.facilities_ids !== undefined ? row.facilities_ids : row.facilities).length
              && Number(row.is_ssnp_covered) !== 0) {
            setReactive(vm, row, 'facilities_ids', benH.facilities.slice()); done.members = true;
          }
        } else put('is_ssnp_covered', 0);
        if (benH && benH.dssProvided) put('is_dss_training_or_financial_benefit', benH.dss);
        else put('is_dss_training_or_financial_benefit', 0); if(benH&&benH.dssDetailsProvided&&(typeof row.dss_benefit_details!=='string'||!row.dss_benefit_details.trim())&&benH.dssDetails){setReactive(vm,row,'dss_benefit_details',benH.dssDetails);done.members=true;}
        if (m.disability_type_id) put('disability_type_id', Number(m.disability_type_id));
        // Income: site 0 is a wipe/default, not a hand edit — panel
        // value wins over 0 (empty-only otherwise).
        if ((panelIncomeValue(m) > 0 || abroadCountryIncomeMid(m) > 0) && !(Number(row.estimate_annual_income) > 0)) {
          setReactive(vm, row, 'estimate_annual_income',
            panelIncomeValue(m) > 0 ? panelIncomeValue(m) : rollIncome(abroadCountryIncomeMid(m)));
          done.members = true;
        }
      });
      try {
        if (typeof watcherYield === 'function') await watcherYield();
        if (quiet()) { done.aborted = 'quiet'; return done; }
        await syncOptionSelects(vm, vm, vm.familyMembers, targetMemberList, vm.form, head, defs || {}, true, force, null, { waitMs: 0, sharedControls: true, background: true });
      } catch (_) {}
    }
    // (v76, v84) A site reload can restore the OLD locked name/mobile
    // over a landed correction; re-apply the recorded text corrections
    // (explicit hand edits only) on every watcher re-apply.
    if (quiet()) { done.aborted = 'quiet'; return done; }
    try {
      if (hasSignal('correction', 'correction-member')
          && force && ((force.name && force.name.size) || (force.memberNameByIdx && force.memberNameByIdx.size))) {
        done.head = applyNameCorrections(force.name, force.memberNameByIdx, vm, vm, vm.form, targetMemberList, { background: true, halnagadPersonalMobileOnly: true }) || done.head;
      }
    } catch (_) {}
    if (quiet()) { done.aborted = 'quiet'; return done; }
    if (hasSignal('address')) {
      try { done.address = halnagadApplyAddress(vm, allVms, payload, defs, false, { background: true }); } catch (_) {}
      try { syncSameAsPermanent(allVms, payload); } catch (_) {}
    }
    if (quiet()) { done.aborted = 'quiet'; return done; }
    if (hasSignal('pmt')) {
      try { done.pmt = halnagadApplyPmt(vm, allVms, defs, desiredHouseholdSize(defs, targetMemberList, payload),
        typeof q22OccupationState === 'function'
          ? q22OccupationState((payload && payload.head) || targetMemberList[0], targetMemberList, vm.familyMembers, vm.form, defs).exact : null,
        vm.familyMembers.length); } catch (_) {}
      // (v105) Complete eligibility write for every wanted id
      // the halnagad-specific pass does not cover (derived
      // Q36/33/25/595/579, override Q536/30/393, program 138...).
      if (opts && opts.counts && !quiet()) {
        try {
          await syncDynamicSections(vm, allVms && allVms.length ? allVms : [vm],
            vm.form, vm.familyMembers, targetMemberList, head, opts.counts,
            defs, true, opts.forcePmt, { waitMs: 0, sharedControls: true, background: true });
          done.pmt = true;
        } catch (_) {}
      }
    }
    if (quiet()) { done.aborted = 'quiet'; return done; }
    if (hasSignal('cash') && halnagadCashWiped(vm, payload)) {
      try { done.cash = syncCashUsage(vm, allVms && allVms.length ? allVms : [vm], payload, { background: true }).filled > 0; } catch (_) {}
    }
    if (quiet()) { done.aborted = 'quiet'; return done; }
    const wipedPhotoEntries = (hasSignal('photo') ? halnagadPhotoWipedSlots(vm, payload) : [])
      .filter((entry) => halnagadPhotoBudgetEligible(entry, Date.now()));
    if (wipedPhotoEntries.length
        && (typeof halnagadTabInfo !== 'function'
          || halnagadTabInfo(vm).key !== 'image')) {
      // Preview-only staging on a non-image tab would be wiped by
      // that tab's save+/show and must not be called uploaded.
      // Honest status once per slot; image-tab save is the fix.
      const stopped = [];
      for (const entry of wipedPhotoEntries) {
        if (!halnagadPhotoReapplyState.stopped.has(entry.key)) {
          const reason = entry.slot + ' photo preview was wiped outside the image tab'
            + ' — not re-staged; open the image tab and press Auto-Fill/save there';
          halnagadPhotoReapplyState.stopped.set(entry.key, reason);
          stopped.push({ slot: entry.slot, reason });
        }
      }
      if (stopped.length) {
        done.photoStopped = stopped;
        try {
          window.dispatchEvent(new CustomEvent(fcEvent('PHOTO_STOPPED'), {
            detail: { version: FC_INJECT_VERSION, stopped }
          }));
        } catch (_) {}
      }
    } else if (wipedPhotoEntries.length) {
      halnagadPhotoAttemptBegin(wipedPhotoEntries);
      try {
        const r = await uploadPulledPhotos(payload, vm, allVms && allVms.length ? allVms : [vm]);
        done.photos = !!(r && (r.staged > 0 || r.uploaded > 0 || r.linked > 0));
      } catch (_) {}
      try {
        const stopped = halnagadPhotoAttemptEnd(vm, payload, wipedPhotoEntries);
        if (stopped.length) {
          done.photoStopped = stopped;
          // (v104) Surface once per slot (attempt-end only reports
          // newly stopped slots) instead of failing silently.
          try {
            window.dispatchEvent(new CustomEvent(fcEvent('PHOTO_STOPPED'), {
              detail: { version: FC_INJECT_VERSION, stopped }
            }));
          } catch (_) {}
        }
      } catch (_) {}
    }
    return done;
  }
  // Did a halnagad load() rebuild wipe Auto-Fill values? The
  // background watcher re-applies empty-only after manual tab saves.
  // (v101) Named re-apply signals: the watcher budgets by this
  // fingerprint, so the same uncleared signal cannot full-reapply
  // repeatedly. Every signal here has a matching write in
  // reapplyHalnagadFill (needs/apply alignment).
  function halnagadReapplySignals(vm, allVms, payload, targetMemberList, defs, force) {
    const signals = [];
    if (!vm) return signals;
    const h = (payload && payload.head) || {};
    const tabInfoNow = (typeof halnagadTabInfo==='function') ? halnagadTabInfo(vm) : {key:''};
    const personalTabOnly = tabInfoNow.key === 'personal_info';
    // Personal Info mobile only: no name/father/mother signals.
    const husbandSig = fcHalnagadHusband(payload);
    const pairs = personalTabOnly
      ? [['mobile', h.mobile_number],
         ...(husbandSig ? [['spouse_name_bn', h.spouse_name_bn || husbandSig.name_bn],
           ['spouse_name_en', h.spouse_name_en || husbandSig.name_en]] : []),
         ['account_type', h.account_type], ['bank_name', h.bank_name_id],
         ['branch_name', h.branch_name_id], ['account_number', h.account_number],
         ['account_name', h.account_name], ['mfs_number', h.mfs_number]]
      : [['account_type', h.account_type],
        ['mobile', h.mobile_number], ['bank_name', h.bank_name_id], ['branch_name', h.branch_name_id],
        ['account_number', h.account_number], ['account_name', h.account_name], ['mfs_number', h.mfs_number]];
    for (const [k, v] of pairs) {
      if (v === undefined || v === null || String(v).trim() === '') continue;
      if (!vm.form || !(k in vm.form)) continue;
      const cur = vm.form[k];
      // Bank/branch id 0 is empty, matching the apply write.
      const curEmpty = isEmptyModelVal(cur)
        || ((k === 'bank_name' || k === 'branch_name') && String(cur).trim() === '0');
      if (curEmpty) signals.push('head:' + k);
    }
    // Digits-only name reasserted by load() (v84) needs re-apply.
    try {
      if (Array.isArray(vm.familyMembers)) {
        for (let i = 0; i < targetMemberList.length; i++) {
          const r = vm.familyMembers[i], m = targetMemberList[i];
          if (!r || !m) continue;
          for (const k of ['name_bn', 'father_name_bn', 'mother_name_bn']) {
            if (isDigitsOnlyName(r[k]) && hasTextVal(m[k]) && !isDigitsOnlyName(m[k])) {
              signals.push('digits-member:' + i + ':' + k);
            }
          }
        }
      }
    } catch (_) {}
    try {
      if (force && force.name && force.name.size && vm.form) {
        for (const [k, v] of force.name) {
          if (k === 'mobile_number') {
            const want = toEnDigits(String(v)).replace(/\D+/g, '');
            const got = toEnDigits(String(vm.form.mobile || '')).replace(/\D+/g, '');
            const row0 = Array.isArray(vm.familyMembers) ? vm.familyMembers[0] : null;
            const gotRow = toEnDigits(String((row0 && row0.mobile_number) || '')).replace(/\D+/g, '');
            if (want && (!got || (row0 && !gotRow))) signals.push('correction:mobile');
            continue;
          }
          // Held on halnagad: personal corrections except mobile.
          continue;
        }
      }
      if (force && force.memberNameByIdx && force.memberNameByIdx.size && Array.isArray(vm.familyMembers)) {
        for (const [idx, nm] of force.memberNameByIdx) {
          const row = vm.familyMembers[idx];
          if (!row) continue;
          for (const [k, v] of nm) {
            if (isEmptyModelVal(row[k]) || isDigitsOnlyName(row[k])) {
              signals.push('correction-member:' + idx + ':' + k);
            }
          }
        }
      }
    } catch (_) {}
    if (halnagadMemberWiped(vm, targetMemberList)) signals.push('member');
    if (halnagadCashWiped(vm, payload)) signals.push('cash');
    if (halnagadPhotosWiped(vm, payload)) signals.push('photo');
    if (halnagadAddressWiped(vm, allVms, payload, defs)) signals.push('address');
    if (halnagadPmtWiped(vm, allVms, defs, desiredHouseholdSize(defs, targetMemberList, payload),
        typeof q22OccupationState === 'function'
          ? q22OccupationState((payload && payload.head) || targetMemberList[0], targetMemberList, vm.familyMembers, vm.form, defs).exact : null,
        Array.isArray(vm.familyMembers) ? vm.familyMembers.length : undefined)) {
      signals.push('pmt');
    }
    return signals;
  }
  function halnagadNeedsReapply(vm, allVms, payload, targetMemberList, defs, force) {
    return halnagadReapplySignals(vm, allVms, payload, targetMemberList, defs, force).length > 0;
  }
  function watchHalnagadUpdate(payload, targetMemberList, defs, force, counts, forcePmt) {
    // (v132) Explicit-arm only: a handed/stale record or a normal
    // Auto-Fill payload must never arm this watcher by itself.
    if (!fcHalnagadWatcherAllowed(payload, null)) return;
    // (v124) Hand the arm data over in-page: a bookmarklet rerun /
    // injector replacement destroys this closure's timers, and
    // the successor re-arms from this record (below) instead of
    // the watcher silently dying until the next Auto-Fill click.
    try {
      halnagadPhotoReapplyState.attempts.clear();
      halnagadPhotoReapplyState.stopped.clear();
    } catch (_) {}
    try {
      window.__FC_HALNAGAD_WATCH__ = {
        payload, targetMemberList, defs, force, counts, forcePmt,
        explicitArm: true, headId: fcPayloadHeadId(payload),
        at: Date.now()
      };
    } catch (_) {}
    // (v101) Halnagad watcher kept (load-wipe recovery), made
    // safer: cheap model-only signal check on cached owners every
    // ~2s while clean; a full re-apply only under the per-signal
    // budget (same fingerprint: max 6 attempts, doubling backoff,
    // then stable-stop until a sustained clear) and the heavy
    // mutex. Clear-then-revert does not reset the budget.
    let inFlight = false;
    let t0 = Date.now();
    let lastTick = t0;
    let nextCheckAt = 0;
    let lastRowLength = -1, lastGateEpoch = -1;
    const budget = (typeof getWatcherBudget === 'function' ? getWatcherBudget : (c,a,b,d,e)=>createSignalBudget(a,b,60000,d,e,c))('halnagad', 6, 2000, 60000, 12);
    const tick = async () => {
      const nowTick = Date.now();
      if (watcherHidden()) { t0 += nowTick - lastTick; lastTick = nowTick; return; }
      lastTick = nowTick;
      if (inFlight) return;
      if (halnagadSeqActive) { nextCheckAt = nowTick + 1000; return; }
      if (!fcHalnagadWatcherAllowed(payload, null)) { clearInterval(timer); return; }
      if (nowTick - t0 > 1800000) { clearInterval(timer); return; }
      if (nowTick < nextCheckAt) return;
      try {
        const cached = getCachedVueNodes();
        if (!fcHalnagadWatcherAllowed(payload, cached.allVms)) { clearInterval(timer); return; }
        const vm = (cached.allVms || []).find(isHalnagadUpdateVm)
          || (isHalnagadUpdateVm(cached.vmMembers) ? cached.vmMembers : null)
          || (isHalnagadUpdateVm(cached.vmHead) ? cached.vmHead : null);
        if (!vm) { nextCheckAt = nowTick + 2000; return; }
        // Live identity each tick: a different draft/person on the
        // same route must never receive this payload.
        const liveRow0 = Array.isArray(vm.familyMembers) ? vm.familyMembers[0] : null;
        const liveIdW = (vm.form && (vm.form.verification_number || vm.form.nid || vm.form.brn_id))
          || (liveRow0 && (liveRow0.verification_number || liveRow0.nid || liveRow0.brn_id)) || '';
        if (liveIdW && !fcIdsMatch(fcPayloadHeadId(payload), liveIdW)) { clearInterval(timer); return; }
        // (v102) Pause during site saving/silent reload + grace;
        // recovery runs on the first tick after the rebuild settles.
        if (siteSavingGate([vm, cached.vmHead, cached.vmMembers], nowTick)) {
          nextCheckAt = nowTick + 1000;
          return;
        }
        const rowLength0 = Array.isArray(vm.familyMembers) ? vm.familyMembers.length : -1;
        if (lastRowLength === -1 && lastGateEpoch === -1) {
          lastRowLength = rowLength0;
          lastGateEpoch = (typeof siteSavingGateState !== 'undefined' ? siteSavingGateState.epoch : 0);
        } else if (rowLength0 !== lastRowLength || (typeof siteSavingGateState !== 'undefined' ? siteSavingGateState.epoch : 0) !== lastGateEpoch) {
          lastRowLength = rowLength0;
          lastGateEpoch = (typeof siteSavingGateState !== 'undefined' ? siteSavingGateState.epoch : 0);
          try { reconcileHouseholdCount(vm, vm, cached.allVms, vm.form, targetMemberList, { background: true }); } catch (_) {}
          signalBudgetEpochAllowance(budget, nowTick);
          lastRowLength = Array.isArray(vm.familyMembers) ? vm.familyMembers.length : rowLength0;
        }
        const signals = halnagadReapplySignals(
          vm, cached.allVms, payload, targetMemberList, defs, force);
        if (!signals.length) {
          signalBudgetNoteClear(budget, nowTick);
          nextCheckAt = nowTick + 1000;
          return;
        }
        const fp = 'halnagad:' + [...new Set(signals.map((sig) => sig.split(':')[0]))].sort().join(',');
        if (!signalBudgetCanRun(budget, fp, nowTick)) {
          nextCheckAt = nowTick + 1000;
          return;
        }
        if (!tryWatcherHeavy('halnagad')) { nextCheckAt = nowTick + 1300; return; }
        inFlight = true;
        let halCharged = false, halSuppress = false;
        try {
          const fresh = getVueNodes(15000);
          if (!fcHalnagadWatcherAllowed(payload, fresh.allVms)) { clearInterval(timer); return; }
          const freshVm = (fresh.allVms || []).find(isHalnagadUpdateVm) || vm;
          if (siteSavingGate([freshVm, fresh.vmHead, fresh.vmMembers], Date.now())) {
            halSuppress = true;
            nextCheckAt = Date.now() + 1000;
            return;
          }
          const result = await reapplyHalnagadFill(freshVm, fresh.allVms, payload,
            targetMemberList, defs, force, {
              signals, counts, forcePmt,
              quietCheck: () => siteSavingGate([freshVm, fresh.vmHead, fresh.vmMembers], Date.now())
            });
          if (result && result.aborted === 'quiet') {
            if (!Object.values(result).some((v) => v === true)) halSuppress = true;
            nextCheckAt = Date.now() + 1000;
            return;
          }
          await watcherYield();
          if (siteSavingGate([freshVm, fresh.vmHead, fresh.vmMembers], Date.now())) {
            nextCheckAt = Date.now() + 1000;
            return;
          }
          const after = halnagadReapplySignals(
            freshVm, fresh.allVms, payload, targetMemberList, defs, force);
          signalBudgetAfter(budget, fp, after.length === 0, Date.now());
          halCharged = true;
          nextCheckAt = Date.now() + 250;
        } finally {
          if (!halCharged && !halSuppress) {
            try { signalBudgetAfter(budget, fp, false, Date.now()); } catch (_) {}
          }
          inFlight = false;
          releaseWatcherHeavy('halnagad');
        }
      } catch (_) {
        inFlight = false;
        nextCheckAt = Date.now() + 2000;
        releaseWatcherHeavy('halnagad');
      }
    };
    const timer = registerWatchTimer(setInterval(tick, 1000));
    if (typeof registerSettleWake === 'function') registerSettleWake(() => { nextCheckAt = 0; tick(); });
    // (v124) First check now, not after 1s: a wipe that already
    // happened before arming heals immediately.
    try { tick(); } catch (_) {}
  }

  // (v97) Website toast auto-close: site popup alerts (green
  // "Draft updated", red required-fields) freeze touch on the
  // tablet until dismissed. Auto-dismiss WEBSITE toasts only
  // (Vue-Toastification / generic toast / Vuetify snackbar),
  // never panel status inside #fc-floating-root. Bounded cost:
  // one MutationObserver on body childList, addedNodes only —
  // no repeated document scans, no attribute/characterData
  // watching, own dismissal mutations have no added toast nodes
  // and are ignored.
  let toastAutoCloseState = {
    installed: false, observer: null, seen: new WeakSet(), delayMs: 0,
    queue: [], head: 0, queued: new Set(), processing: false, attempts: new WeakMap(), overflowSweep: false
  };
  function dismissWebsiteToast(el) {
    if (!el || el.isConnected === false) return false;
    let clicked = false;
    try {
      const closeBtn = el.querySelector
        ? el.querySelector('.Vue-Toastification__close-button, .v-toast__close, .toast-close, .btn-close, button[aria-label="Close"], button[aria-label="close"]')
        : null;
      if (closeBtn && typeof closeBtn.click === 'function') { closeBtn.click(); clicked = true; }
    } catch (_) {}
    if (!clicked) {
      try { if (typeof el.click === 'function') el.click(); } catch (_) {}
    }
    // (v102) Verify-and-remove fallback on EVERY path, including a
    // close-button click that failed to dismiss: the old code
    // returned after the click and the WeakSet then prevented any
    // reschedule, leaving the toast forever. If it is still
    // connected, remove it; if removal did not take, clear the
    // seen mark and reschedule (bounded attempts).
    try {
      const timer = setTimeout(() => {
        try {
          if (el.isConnected === false) {
            toastAutoCloseState.seen.delete(el);
            toastAutoCloseState.attempts.delete(el);
            return;
          }
          if (el.parentNode) el.parentNode.removeChild(el);
          else if (typeof el.remove === 'function') el.remove();
        } catch (_) {}
        try {
          if (el.isConnected === false) {
            toastAutoCloseState.seen.delete(el);
            toastAutoCloseState.attempts.delete(el);
            return;
          }
          const st = toastAutoCloseState;
          const n = (st.attempts.get(el) || 0) + 1;
          st.attempts.set(el, n);
          if (n <= 3) {
            st.seen.delete(el);
            scheduleWebsiteToastAutoClose(el, 350);
          }
        } catch (_) {}
      }, 350);
      try { if (timer && typeof timer.unref === 'function') timer.unref(); } catch (_) {}
    } catch (_) {}
    return true;
  }
  function scheduleWebsiteToastAutoClose(el, delayOverride) {
    const st = toastAutoCloseState;
    if (!el || st.seen.has(el)) return false;
    try { if (el.closest && el.closest('#fc-floating-root,#fc-helper-root')) return false; } catch (_) {}
    st.seen.add(el);
    const text = String(el.textContent || '').trim();
    const cls = String(el.className || '');
    const isError = /--error|error|danger|red/i.test(cls);
    const isWarning = /--warning|warning|amber|yellow/i.test(cls);
    const isSuccess = !isError && (/--success|success|green/i.test(cls)
      || /^(Draft updated\.|Bank information draft updated\.|খসড়া আপডেট হয়েছে।|ব্যাংক তথ্য খসড়া আপডেট হয়েছে।)$/.test(text));
    if ((isError || isWarning) && text) {
      const clean = text.replace(/\s+/g, ' ').replace(/\s*×\s*$/, '').slice(0, 300);
      try { window.__FC_LAST_WEBSITE_ERROR__ = { text: clean, at: Date.now() }; } catch (_) {}
      try { window.dispatchEvent(new CustomEvent(fcEvent('WEBSITE_TOAST'), { detail: { kind: isError ? 'error' : 'warning', text: clean } })); } catch (_) {}
    }
    const delay = Number(delayOverride) > 0 ? Number(delayOverride)
      : (Number(st.delayMs) > 0 ? Number(st.delayMs)
        : (isError ? 4000 : (isWarning ? 3000 : (isSuccess ? 700 : 1200))));
    const timer = setTimeout(() => dismissWebsiteToast(el), delay);
    try { if (timer && typeof timer.unref === 'function') timer.unref(); } catch (_) {}
    return true;
  }
  // (v102) Coalesced toast scanning: a save/reload burst adds
  // thousands of nodes in one mutation batch; scanning each added
  // subtree synchronously (closest/matches/querySelectorAll) was
  // O(N)-O(N^2) work in the fragile toast window. Added nodes are
  // queued (deduped, panel/Helper roots skipped by target), then
  // processed in capped slices on later tasks; a queued ancestor
  // covers its descendants, which are dropped without scanning.
  // (v104) Bounded queue: a reload burst can add 10k nodes; only
  // toast-like nodes are guaranteed a slot, other roots are dropped
  // once 240 are pending (stale-drop), entries carry enqueue time,
  // and dequeue uses a head index instead of O(n) shift().
  function toastLikeNode(node) {
    try { return /toast|snack/i.test(String(node.className || '')); } catch (_) { return false; }
  }
  function queueToastScanNodes(nodes) {
    const st = toastAutoCloseState;
    const now = Date.now();
    for (const node of nodes) {
      if (!node || node.nodeType !== 1 || st.queued.has(node)) continue;
      // Direct toast: schedule now, never queued/dropped/delayed.
      try {
        if (node.matches && node.matches('.Vue-Toastification__toast, .v-toast, .toast, .v-snack__wrapper')) {
          scheduleWebsiteToastAutoClose(node); continue;
        }
      } catch (_) {}
      const pending = st.queue.length - st.head;
      if (!toastLikeNode(node) && pending >= 240) { st.overflowSweep = true; continue; }
      if (pending >= 300) { st.overflowSweep = true; continue; }
      st.queued.add(node);
      st.queue.push({ node, at: now });
    }
    if (st.queue.length - st.head > 0 && !st.processing) {
      st.processing = true;
      const timer = setTimeout(processToastScanQueue, 0);
      try { if (timer && typeof timer.unref === 'function') timer.unref(); } catch (_) {}
    }
  }
  function processToastScanQueue() {
    const st = toastAutoCloseState;
    const selector = '.Vue-Toastification__toast, .v-toast, .toast, .v-snack__wrapper';
    let scanned = 0;   // roots actually scanned this slice
    let iterations = 0; // total dequeued, incl. free skips
    const covered = [];
    const sliceStart = Date.now();
    try {
      while (st.head < st.queue.length && scanned < 40 && iterations < 500) {
        // (v104) Time-slice: never hold the main thread >~6ms.
        if (iterations > 0 && Date.now() - sliceStart >= 6) break;
        iterations++;
        const entry = st.queue[st.head++];
        const node = entry && entry.node ? entry.node : entry;
        st.queued.delete(node);
        // Stale non-toast roots from an old burst are dropped.
        if (entry && entry.at && Date.now() - entry.at > 2500 && !toastLikeNode(node)) continue;
        if (node.isConnected === false) continue; // detached: free skip
        if (covered.some((a) => a !== node && a.contains && a.contains(node))) continue;
        try {
          if (node.closest && node.closest('#fc-floating-root,#fc-helper-root')) continue;
        } catch (_) {}
        covered.push(node);
        scanned++;
        try {
          if (node.matches && node.matches(selector)) scheduleWebsiteToastAutoClose(node);
          else if (node.firstElementChild && node.querySelectorAll) {
            node.querySelectorAll(selector).forEach((el) => scheduleWebsiteToastAutoClose(el));
          }
        } catch (_) {}
      }
    } catch (_) {}
    if (st.head >= st.queue.length) { st.queue = []; st.head = 0; }
    else if (st.head > 1024) { st.queue = st.queue.slice(st.head); st.head = 0; }
    if (st.queue.length - st.head > 0) {
      // Yield a frame between slices so touch/scroll interleave.
      const timer = setTimeout(processToastScanQueue, 16);
      try { if (timer && typeof timer.unref === 'function') timer.unref(); } catch (_) {}
    } else {
      st.processing = false;
      // Rescue sweep: a toast nested in a dropped container is
      // still found once the queue drains (seen dedupes).
      if (st.overflowSweep) {
        st.overflowSweep = false;
        try {
          document.querySelectorAll('.Vue-Toastification__toast, .v-toast, .toast, .v-snack__wrapper')
            .forEach((el) => scheduleWebsiteToastAutoClose(el));
        } catch (_) {}
      }
    }
  }
  function installWebsiteToastAutoClose() {
    const st = toastAutoCloseState;
    if (st.installed) return false;
    if (typeof document === 'undefined' || !document.body) return false;
    st.installed = true;
    const selector = '.Vue-Toastification__toast, .v-toast, .toast, .v-snack__wrapper';
    // One initial scan for a toast already showing; after that
    // only added nodes are inspected (coalesced, slice-capped).
    try {
      document.querySelectorAll(selector).forEach((el) => scheduleWebsiteToastAutoClose(el));
    } catch (_) {}
    if (typeof MutationObserver === 'undefined') return true;
    try {
      st.observer = new MutationObserver((mutations) => {
        const added = [];
        for (const m of mutations) {
          if (!m.addedNodes || !m.addedNodes.length) continue;
          // Panel/Helper DOM churn is never a website toast.
          try {
            if (m.target && m.target.nodeType === 1 && m.target.closest
              && m.target.closest('#fc-floating-root,#fc-helper-root')) continue;
          } catch (_) {}
          for (const node of m.addedNodes) added.push(node);
        }
        if (added.length) queueToastScanNodes(added);
      });
      st.observer.observe(document.body, { childList: true, subtree: true });
    } catch (_) {}
    return true;
  }
  try { installWebsiteToastAutoClose(); } catch (_) {}
  // Pull helper (v36): a lookup id from the form model — a finite
  // number above 0, else undefined (JSON drops undefined, so the
  // panel sees "not on the form" instead of a bogus 0).
  function pullId(v) {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  }

  // (v38) Like pullId, but 0 counts — an annual income of 0 is a
  // real answer (the head's income), not a missing one.
  function pullNum(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  }

  function parseMemberRow(m) {
    const canonicalRel = canonicalRelationName(m.relation || m.relationship || m.relation_name || m.relation_bn || m.relation_en);
    const rawRelId = Number(m.relationship_id || m.relation_id || 0);
    // (v106) Blank/unknown relation defaults by gender — a female
    // row is Daughter, never Son. Self/260 is excluded by Pull and
    // panel normalize; if it ever reaches here it is not emitted
    // as a member relation.
    const gEarly = normalizeGenderId(m.gender_id || m.gender || 0);
    const blankRelName = gEarly === GENDER_FEMALE ? 'Daughter' : 'Son';
    const relId = canonicalRel === 'Daughter-in-law' ? 182
      : (rawRelId === 260 || rawRelId === 185 ? 0 : rawRelId);
    let relName = canonicalRel === 'Daughter-in-law' ? canonicalRel
      : (ID_TO_RELATION_MAP[relId] || canonicalRel || blankRelName);
    if (relName === 'Head/Self' || relName === 'Self') relName = blankRelName;
    if (!RELATION_ID_MAP[relName]) relName = blankRelName;
    const finalRelId = relId || RELATION_ID_MAP[relName] || 160;

    const verType = Number(m.verification_type);
    const idVal = String(m.verification_number || (verType === 2 ? m.brn_id : m.nid) || m.brn_id || m.nid || '').trim();
    const isBRN = verType === 2 || (!verType && idVal.length === 17 && Boolean(m.brn_id));

    const gVal = Number(m.gender_id || m.gender || 0);
    let genderStr = 'Male';
    const normG = gVal ? normalizeGenderId(gVal) : 0;
    if (relName === 'Daughter-in-law') genderStr = 'Female';
    else if (normG === GENDER_FEMALE) genderStr = 'Female';
    else if (normG === GENDER_OTHER) genderStr = 'Other';
    else if (!gVal && RELATION_GENDER_MAP[relName] === GENDER_FEMALE) genderStr = 'Female';

    return {
      relation: relName === 'Head/Self' ? 'Wife' : relName,
      relationship_id: finalRelId,
      gender: genderStr,
      gender_id: relName === 'Daughter-in-law' ? GENDER_FEMALE : (normG || (genderStr === 'Female' ? GENDER_FEMALE : GENDER_MALE)),
      religion: 'Islam',
      religion_id: 96,
      doc_type: isBRN ? 'BRN' : 'NID',
      nid_or_brn: idVal,
      dob: m.date_of_birth || m.dob || '',
      // (No member mobile: the form never renders a mobile input on a
      // member row. v4.9.50.)
      name_bn: cleanPulledName(m.name_bn),
      name_en: cleanPulledName(m.name_en),
      father_name_bn: cleanPulledName(m.father_name_bn),
      father_name_en: cleanPulledName(m.father_name_en),
      mother_name_bn: cleanPulledName(m.mother_name_bn),
      mother_name_en: cleanPulledName(m.mother_name_en),
      is_disabled: Number(m.is_member_disabled) === 1 ? 1 : 0,
      // Dropdown values (v36): the pull never read these, so the
      // panel showed the DOB guess (or blank) instead of what the
      // form holds. The panel already keeps all of them from a pull
      // payload (normalizeOutput) — the injector just never sent
      // them. (literacy / student / income are NOT sent: the panel
      // derives them from education + age, it has no card field for
      // them.)
      education_status_id: pullId(m.education_status_id),
      livelihood_profession_id: pullId(m.livelihood_profession_id),
      maritial_status_id: pullId(m.maritial_status_id),
      disability_type_id: pullId(m.disability_type_id),
      health_condition_id: pullId(m.health_condition_id),
      // (v38) The rest of the member row's own fields: literacy
      // (the panel derives it from education, but the form's own
      // answer is the ground truth), annual income (the panel used
      // to guess 0 / 60000 — the form holds the real number, e.g.
      // 150000 for the husband), and the government-job flag.
      literacy_id: pullId(m.literacy_id),
      estimate_annual_income: pullNum(m.estimate_annual_income),
      is_gov_job_holder: (m.is_gov_job_holder === 0 || m.is_gov_job_holder === 1) ? Number(m.is_gov_job_holder) : undefined,
      // Benefit (v26): what the form itself holds for this member.
      is_ssnp_covered: (m.is_ssnp_covered === 0 || m.is_ssnp_covered === 1) ? Number(m.is_ssnp_covered) : null,
      ssnp_explicit: Number(m.is_ssnp_covered) === 1
        || normalizeFacilityIds(m.facilities_ids !== undefined ? m.facilities_ids : m.facilities).length > 0
        || !!benefitProgramTextOf(m),
      facilities_ids: normalizeFacilityIds(m.facilities_ids !== undefined ? m.facilities_ids : m.facilities),
      benefit_program: benefitProgramTextOf(m) || undefined,
      benefit_card_id: Number(m.benefit_card_id || m.benefit_auto_card_id || 0)
        || halnagadCardId(benefitProgramTextOf(m)) || undefined,
      is_dss_training_or_financial_benefit: (m.is_dss_training_or_financial_benefit === 0 || m.is_dss_training_or_financial_benefit === 1) ? Number(m.is_dss_training_or_financial_benefit) : null,
      dss_explicit: Number(m.is_dss_training_or_financial_benefit) === 1, dss_benefit_details: (typeof m.dss_benefit_details==='string'?m.dss_benefit_details.trim().slice(0,255):''),
      // Locked official fields (v26): the site's _lockedFields for this
      // row — the panel must take the pulled values for these, never its
      // own AI reading.
      _lockedFields: Array.isArray(m._lockedFields) ? m._lockedFields.filter(f => LOCKED_PERSONAL_FIELDS.includes(f)) : []
    };
  }

  function isRowPopulated(m) {
    if (!m) return false;
    return Boolean(
      (m.verification_number && String(m.verification_number).trim()) ||
      (m.nid && String(m.nid).trim()) ||
      (m.brn_id && String(m.brn_id).trim()) ||
      (m.name_bn && String(m.name_bn).trim()) ||
      (m.name_en && String(m.name_en).trim())
    );
  }

  // True when every field the passes would fill is already filled:
  // member/head dropdowns + radios, PMT + program derivable entries,
  // and the single-option branch pick. Used by the fast path so a
  // re-click on a filled form returns in under a second instead of
  // re-driving everything. Conservative: anything unknown or empty
  // means "not fully filled" (the normal passes run).
  function isFormFullyFilled(vmHead, vmMembers, allVms, headTarget, targetMemberList, counts, defs) {
    const rows = (vmMembers && Array.isArray(vmMembers.familyMembers)) ? vmMembers.familyMembers : [];
    if (!targetMemberList.length || rows.length !== targetMemberList.length) return false;
    const mKeys = ['literacy_id', 'education_status_id', 'livelihood_profession_id', 'health_condition_id', 'maritial_status_id', 'is_currently_student', 'is_gov_job_holder', 'is_ssnp_covered', 'is_dss_training_or_financial_benefit'];
    for (let idx = 0; idx < targetMemberList.length; idx++) {
      const row = rows[idx];
      if (!row) return false;
      for (const k of mKeys) if (isEmptyModelVal(row[k])) return false;
      if (Number(row.is_member_disabled) === 1 && isEmptyModelVal(row.disability_type_id)) return false;
      if ((panelIncomeValue(targetMemberList[idx]) > 0 || abroadCountryIncomeMid(targetMemberList[idx]) > 0) && !(Number(row.estimate_annual_income) > 0)) return false; // (v86) country income must land
    }
    // (v116) Benefit exact-set is part of fully-filled: a missing
    // programme 162 (or extras beside it) must not fast-path skip.
    try {
      const benFull = resolveMemberBenefits(vmMembers, targetMemberList, defs);
      for (let idx = 0; idx < targetMemberList.length; idx++) {
        const ben = benFull.byIdx[idx];
        const row = rows[idx];
        if (!ben || !row) continue;
        if (ben.ssnpProvided && Number(row.is_ssnp_covered) !== ben.ssnp) return false;
        if (ben.dssProvided && Number(row.is_dss_training_or_financial_benefit) !== ben.dss) return false;
        if (ben.facilitiesProvided
            && JSON.stringify(normalizeFacilityIds(row.facilities_ids !== undefined ? row.facilities_ids : row.facilities))
              !== JSON.stringify(ben.facilities.map(Number))) return false;
      }
    } catch (_) { return false; }
    if (!headTarget) return false;
    // (v132) Address both-sides + tick is part of fully-filled:
    // fast path must not skip a blank/mismatched address.
    try {
      const afOwnerF = (allVms || []).find((v) => v && v.addressForm && (!v.$el || v.$el.isConnected !== false));
      if (afOwnerF && typeof fcPanelAddressSame !== 'undefined' && fcPanelAddressSame) {
        const afF = afOwnerF.addressForm;
        const anyAddr = ADDRESS_SIDE_PAIRS.some(([a, b]) => !isEmptyModelVal(afF[a]) || !isEmptyModelVal(afF[b]));
        if (!anyAddr || !addressSidesMatch(afF)) return false;
        if ('sameAsPermanent' in afOwnerF && afOwnerF.sameAsPermanent !== true) return false;
      }
    } catch (_) { return false; }
    for (const k of ['education_status', 'profession', 'marital_status']) {
      if (isEmptyModelVal(headTarget[k])) return false;
    }
    if (!validHeadProfessionId(headTarget.profession)) return false;
    if (rows[0] && !validLivelihoodId(rows[0].livelihood_profession_id)) return false;
    // PMT: every derivable question answered. Questions with an
    // explicit null/false override are skipped (nothing to verify).
    if (houseSizeScalarWiped(vmHead, allVms, headTarget, targetMemberList.length)) return false;
    const { pmtArray, pmtArrays, pmtVariables } = resolvePmtState(vmHead, allVms, headTarget);
    if (!pmtArray) return false;
    if (pmtArray) {
      const e1 = findPmtEntryIn(pmtArray, 1);
      const q1 = Array.isArray(pmtVariables) ? pmtVariables.find((q) => Number(q.id) === 1) : null;
      const child1 = q1 && Array.isArray(q1.children)
        ? q1.children.find((c) => (typeof householdSizeNumber === 'function' ? householdSizeNumber(c && (c.name_en ?? c.name_bn)) : Number(c && (c.name_en ?? c.name_bn))) === Math.min(10, targetMemberList.length)) : null;
      if (e1 && child1 && Number(e1.sub_variables) !== Number(child1.id)) return false;
      const pmtOverrides = (defs && defs.pmt) || {};
      const wantPmt = ((typeof eligibilityWantedIds === 'function')
        ? eligibilityWantedIds(defs, counts).pmt
        : [576, 530, 571, 1, 7, 12, 14, 18, 29, 47, 548, 40, 567, 41]).filter((id) => id !== 22);
      for (const qid of wantPmt) {
        const ov = pmtOverrides[qid] ?? pmtOverrides[String(qid)];
        if (ov === null || ov === false) continue;
        if (qid === 47 && Array.isArray(ov) && ov.length === 0) continue;
        const e = findPmtEntryIn(pmtArray, qid);
        if (e && isEmptyModelVal(e.sub_variables)) return false;
        if (!e) return false;
      }
      // Q22 (v97): agriculture 402 / no-labour 404 / hand-pulled
      // exact must be present. Ambiguous labour-like with no
      // hand/pulled answer is NOT fully filled while blank (a
      // refill must warn for the manual pick), but any valid
      // website hand pick completes it.
      {
        const q22 = q22OccupationState(targetMemberList[0], targetMemberList, rows, headTarget, defs);
        const e22 = findPmtEntryIn(pmtArray, 22);
        if (q22.exact) {
          const filledValid = e22 && [402, 403, 404].includes(Number(e22.sub_variables));
          // A derived 404 / pulled exact does not invalidate a
          // different valid website hand pick; agriculture and a
          // panel hand pick are exact.
          const exactRequired = q22.kind === 'agriculture' || q22.handPresent;
          if (!e22 || (exactRequired ? Number(e22.sub_variables) !== q22.exact : !filledValid)) return false;
        } else if (q22.kind === 'ambiguous') {
          if (!e22 || ![402, 403, 404].includes(Number(e22.sub_variables))) return false;
        }
      }
      // Q47 completeness: it is multi-answer, so non-empty is not
      // enough — the full wanted set must be present (default set,
      // or the numeric override set; a label override forces the
      // normal passes to resolve it).
      const ov47 = pmtOverrides[47] ?? pmtOverrides['47'];
      if (ov47 !== null && ov47 !== false) {
        let want47 = [559, 563, 435, 591];
        if (ov47 !== undefined) {
          const list = Array.isArray(ov47) ? ov47 : [ov47];
          if (list.some(v => typeof v === 'string' && !/^\d+$/.test(String(v).trim()))) return false;
          want47 = list.map(v => Number(v)).filter(v => !Number.isNaN(v));
        }
        const e47 = findPmtEntryIn(pmtArray, 47);
        if (!e47) return false;
        const got47 = (Array.isArray(e47.sub_variables) ? e47.sub_variables : [e47.sub_variables]).map(Number);
        if (ov47 !== undefined ? !pmtIdSetEqual(got47, want47) : !want47.every(id => got47.includes(id))) return false;
      }
    }
    // Rooms scalar completeness (v71): panel pick must match.
    if (roomsScalarWiped(vmHead, allVms, headTarget, (defs && defs.pmt) ? (defs.pmt[500] ?? defs.pmt['500']) : null)) return false;
    // Program (v118): exact wanted id in EVERY snake+camel array.
    // Absent/empty model is NOT verified (the old camel-only,
    // non-empty-only check fast-pathed "Already filled" while the
    // Programme tab was blank, so it never filled). Field 77 has
    // no 0 option, so it is only required when females exist.
    {
      const progStateFull = resolveProgramState(vmHead, allVms, headTarget);
      if (!progStateFull.valuesArrays.length) return false;
      const progOvFull = (defs && defs.program_fields) || {};
      const anyDssFull = rows.some(r => r && Number(r.is_dss_training_or_financial_benefit) === 1)
        || targetMemberList.some(m => m && Number(m.is_dss_training_or_financial_benefit) === 1);
      const derivedFull = new Map([
        [75, { number: counts.maleCount }], [77, { number: counts.femaleCount }],
        [142, { number: counts.otherGenderCount || 0 }],
        [96, anyDssFull ? 650 : 651],
        [139, { number: 0 }], [140, { number: 0 }], [141, { number: 0 }],
      ]);
      const wantProg = (typeof eligibilityWantedIds === 'function')
        ? eligibilityWantedIds(defs, counts).prog
        : [75, 142, 96, 139, 140, 141, 77];
      for (const fid of wantProg) {
        const wantId = programFallbackId(fid, derivedFull.get(Number(fid)), progOvFull);
        if (!wantId) continue;
        for (const arr of progStateFull.valuesArrays) {
          const e = arr.find(x => x && allowanceFieldId(x) === Number(fid));
          const cur = e
            ? (e.allowance_program_additional_field_values_id ?? e.allow_addi_field_values_id)
            : undefined;
          if (Number(cur) !== Number(wantId)) return false;
        }
      }
    }
    // Branch pick (v82, mirroring syncSingleBranch): not complete
    // while the branch model is empty/stale but a panel or single
    // option could fill it, or while the model holds a valid branch
    // the select is not showing.
    const bc = findBranchControl();
    if (bc && Array.isArray(bc.vInst.items)) {
      const validItems = branchValidItems(bc.vInst);
      const ids = validItems.map(it => String(optionItemId(bc.vInst, it)));
      const desired = targetMemberList[0] ? targetMemberList[0].branch_name_id : undefined;
      if (!ids.includes(String(headTarget.branch_name ?? ''))) {
        if (validItems.length === 1 || ids.includes(String(desired ?? ''))) return false;
        // (v119) Bank account + blank required branch is never
        // "already filled": the click must load/match options.
        if (Number(headTarget.account_type) === 1
            && (isEmptyModelVal(headTarget.branch_name)
              || String(headTarget.branch_name).trim() === '0')) return false;
      }
    }
    return true;
  }

  // True when a member row already holds exactly this payload
  // member's identity data (id, DOB, names, relation, gender,
  // religion, disability flag). The refill guard uses it so a
  // second click leaves filled rows alone instead of re-driving
  // them. Deliberately strict: any difference means "fill it",
  // so panel edits keep flowing through.
  function rowHoldsMember(row, m, ctx) {
    if (!row) return false;
    const s = (v) => String(v ?? '').trim();
    const n = (v) => { const x = Number(v); return Number.isNaN(x) ? null : x; };
    const rowId = s(row.verification_number || row.nid || row.brn_id).replace(/\s+/g, '');
    if (!rowId || rowId !== ctx.cleanId) return false;
    if (n(row.verification_type) !== (ctx.isNID ? 1 : 2)) return false;
    // A difference in a site-locked field (Fi) is NOT a mismatch — the
    // site's official value wins and the panel must not overwrite it
    // (v26). The NID/BRN above stays the anchor: a different id is a
    // different person, locked or not.
    const locked = lockedFieldSet(row);
    if (!locked.has('dob') && s(row.dob || row.date_of_birth) !== ctx.memModelDob) return false;
    if ((!locked.has('name_bn') || isDigitsOnlyName(row.name_bn)) && s(row.name_bn) !== s(m.name_bn)) return false;
    if ((!locked.has('name_en') || isDigitsOnlyName(row.name_en)) && s(row.name_en) !== s(m.name_en)) return false;
    if ((!locked.has('father_name_bn') || isDigitsOnlyName(row.father_name_bn)) && s(row.father_name_bn) !== s(m.father_name_bn)) return false;
    if ((!locked.has('mother_name_bn') || isDigitsOnlyName(row.mother_name_bn)) && s(row.mother_name_bn) !== s(m.mother_name_bn)) return false;
    if (n(row.relationship_id) !== ctx.relId || s(row.relation) !== ctx.relName) return false;
    if (!locked.has('gender_id') && n(row.gender_id ?? row.gender ?? row.sex) !== ctx.genderId) return false;
    if (!locked.has('religion_id') && n(row.religion_id ?? row.religion) !== ctx.memReligionId) return false;
    // Mobile (v4.9.49): a panel phone that differs from the row's means
    // the row needs re-driving — but only when the panel HAS a phone; a
    // member without one must not break the fast path.
    // (No member mobile check: the form never renders a mobile input
    // on a member row — the only mobile on the form is data.mobile on
    // the head form. v4.9.50.)
    if (n(row.is_member_disabled ?? 0) !== (Number(m.is_disabled) === 1 ? 1 : 0)) return false;
    // Income (v48): a row with an empty income does not fully hold the
    // member — the site validates the field as required on one form
    // variant, so an empty income glows red and blocks the form.
    // Returning false here lets the row loop re-drive the row and the
    // income 0 land, instead of the refill skipping it forever. (The
    // income writes are empty-only, so a hand-typed income is never
    // overwritten.)
    if (isEmptyModelVal(row.estimate_annual_income)) return false;
    if ((panelIncomeValue(m) > 0 || abroadCountryIncomeMid(m) > 0) && !(Number(row.estimate_annual_income) > 0)) return false; // (v86) country income
    return true;
  }

  // Head change (v27): when the panel swaps the head, the target list
  // order no longer matches the rows already on the form (the old head
  // sits in row 0, the new head in a member row). Every pass pairs
  // target[i] with row[i], so writing by index would overwrite the
  // wrong people — and a locked row would keep the old NID while
  // taking the new head's other fields. Instead, reorder the live
  // familyMembers array (same reference, Vue tracks splice) so each
  // row holds the target member with its NID. Moving the row objects
  // preserves their locked fields; the passes then only update the
  // relationship and the head form. A fresh form (blank rows) is
  // already in order, so this is a no-op there.
  function reorderMemberRowsToTarget(vmMembers, targetMemberList) {
    if (!vmMembers || !Array.isArray(vmMembers.familyMembers) || !Array.isArray(targetMemberList) || !targetMemberList.length) return false;
    const rows = vmMembers.familyMembers;
    const clean = (v) => String(v ?? '').replace(/\s+/g, '');
    const byId = new Map();
    rows.forEach((r) => {
      if (!r) return;
      const id = clean(r.verification_number || r.nid || r.brn_id);
      if (id && !byId.has(id)) byId.set(id, r);
    });
    const used = new Set();
    const desired = [];
    for (const m of targetMemberList) {
      const id = clean(m.nid_or_brn || m.nid || m.brn_id || m.verification_number);
      let row = (id && byId.get(id)) || null;
      if (row && used.has(row)) row = null;
      if (!row) row = rows.find((r) => r && !used.has(r)) || null;
      if (row) { desired.push(row); used.add(row); }
    }
    rows.forEach((r) => { if (r && !used.has(r)) desired.push(r); });
    let same = desired.length === rows.length;
    if (same) for (let i = 0; i < rows.length; i++) { if (desired[i] !== rows[i]) { same = false; break; } }
    if (same) return false;
    rows.splice(0, rows.length, ...desired);
    return true;
  }

  // (v98) Capped member-row creation. The old while loop called
  // addFamilyMember() until the row count reached the target with
  // no cap or progress check: a gated/no-op site method spun the
  // main thread forever (touch + refresh frozen). Now each attempt
  // must make progress; a no-op method falls back to pushing the
  // empty-row shape once per missing row, and a frozen array
  // breaks out with a reason instead of spinning.
  function ensureMemberRows(vmMembers, targetLength) {
    const rows = vmMembers && Array.isArray(vmMembers.familyMembers)
      ? vmMembers.familyMembers : null;
    if (!rows) return { ok: false, added: 0, attempts: 0, reason: 'member rows not available' };
    const target = Math.max(0, Number(targetLength) || 0);
    const startLength = rows.length;
    let attempts = 0;
    const maxAttempts = Math.max(0, target - startLength) * 2 + 5;
    while (rows.length < target && attempts < maxAttempts) {
      attempts++;
      const before = rows.length;
      if (typeof vmMembers.addFamilyMember === 'function') {
        try { vmMembers.addFamilyMember(); } catch (_) {}
      }
      if (rows.length === before) {
        try { rows.push(halnagadEmptyMemberRow(vmMembers)); } catch (_) {}
      }
      if (rows.length === before) break;
    }
    const ok = rows.length >= target;
    return {
      ok,
      added: rows.length - startLength,
      attempts,
      reason: ok ? '' : 'could not add member rows (' + rows.length + '/' + target + ')'
    };
  }

  function isTrimmableEmptyMemberRow(row) {
    if (!row || typeof row !== 'object' || row.is_self) return false;
    if (Number(row.relationship_id) === 260 || Number(row.relation_id) === 260) return false;
    if (Array.isArray(row._lockedFields) && row._lockedFields.length) return false;
    for (const [k, v] of Object.entries(row)) {
      if (v === '' || v === null || v === undefined || v === false) continue;
      if (Array.isArray(v) && v.length === 0) continue;
      if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0) continue;
      if (k === 'verification_type' && Number(v) === 1) continue;
      if (k === 'estimate_annual_income' && Number(v) === 0) continue;
      if (/^is_/.test(k) && Number(v) === 0) continue;
      return false;
    }
    return true;
  }
  function trimExcessMemberRows(vmMembers, targetLength) {
    const rows = vmMembers && Array.isArray(vmMembers.familyMembers) ? vmMembers.familyMembers : null;
    const target = Math.max(0, Number(targetLength) || 0);
    if (!rows || !target) return { trimmed: 0, excess: rows ? rows.length : 0, blocked: false };
    let trimmed = 0;
    try {
      while (rows.length > target && isTrimmableEmptyMemberRow(rows[rows.length - 1])) {
        rows.splice(rows.length - 1, 1);
        trimmed++;
      }
    } catch (_) {}
    return { trimmed, excess: Math.max(0, rows.length - target), blocked: rows.length > target };
  }
  function reconcileHouseholdCount(vmHead, vmMembers, allVms, headTarget, targetMemberList, syncOpts) {
    if (!vmMembers || !Array.isArray(vmMembers.familyMembers)
        || !Array.isArray(targetMemberList) || !targetMemberList.length) return false;
    const target = targetMemberList.length;
    trimExcessMemberRows(vmMembers, target);
    if (vmMembers.familyMembers.length < target) ensureMemberRows(vmMembers, target);
    if (vmMembers.familyMembers.length !== target) return false;
    let changed = applyHouseSizeScalar(vmHead, allVms, headTarget, target, syncOpts);
    changed = applyHouseSizePmtEntry(vmHead, allVms, target, syncOpts) || changed;
    return changed;
  }

  let autofillInFlight = false;
  let autofillGeneration = 0;
  function fcStalePhotoQueueOwner() {
    try {
      const active = photoWatchState.queueActive;
      const watchdogMs = fcTimeoutMs('__FC_PHOTO_QUEUE_WATCHDOG_MS__', 45000, 100);
      return !!(active && active.startedAt
        && Date.now() - active.startedAt >= watchdogMs);
    } catch (_) { return false; }
  }

  // (v128) Fill core extracted so the halnagad sequential machine
  // can run it once per tab (inner runs suppress result/watchers/
  // consent-tick; the wrapper owns those). Normal form: one run,
  // unchanged behaviour.
  async function runAutofill(payload, seqOpts) {
    seqOpts = seqOpts || {};
    normalizePayloadScripts(payload); // v32: Bangla-digit NID -> English, wrong-script name letters stripped

    if (!seqOpts.inner && autofillInFlight) {
      window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
        detail: { version: FC_INJECT_VERSION, success: true, message: 'Autofill is already running — please wait, one click is enough.' }
      }));
      return;
    }

    let { vmHead, vmMembers, allVms } = getVueNodes();
    if (!vmHead && !vmMembers && (!allVms || !allVms.length)) {
      const noForm = { version: FC_INJECT_VERSION, success: false, message: 'Vue application form not detected on this page.' };
      if (!seqOpts.inner) window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail: noForm }));
      return noForm;
    }

    autofillInFlight = true;
    const fillGeneration = seqOpts.inner ? autofillGeneration : ++autofillGeneration;
    const fillEpoch = fcWatcherEpoch;
    const fillExpectHalnagad = !!seqOpts.inner;
    fcPanelAddressSame = panelAddressSame(payload);
    if (!seqOpts.inner) sameAsPermanentClickedThisRun = false;
    // A new click cancels the previous run's watchers: without
    // this, each click adds another watcher set and the form
    // keeps refilling.
    clearActiveWatchTimers();
    try { const pp = photoWatchState.pendingVerification; if (pp) { if (!fcIdsMatch(pp.headId || pp.headNid, fcPayloadHeadId(payload))) fcClearPendingPhotosForFamily(); else { photoWatchState.pendingVerificationTimer = null; armPendingVerificationPhotos(pp.payload, pp.vmHead, pp.allVms, { at: pp.at }); } } } catch (_) {}
    if (!seqOpts.inner) window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
      detail: { version: FC_INJECT_VERSION, success: true, message: 'Filling the form — please wait, one click is enough…' }
    }));

    try {
      if (vmHead && 'panel' in vmHead && !sameModelValue(vmHead.panel, [0, 1, 2, 3, 4, 5, 6, 7])) vmHead.panel = [0, 1, 2, 3, 4, 5, 6, 7];
      if (vmMembers && 'panel' in vmMembers && !sameModelValue(vmMembers.panel, [0, 1, 2, 3, 4, 5, 6, 7])) vmMembers.panel = [0, 1, 2, 3, 4, 5, 6, 7];

      // Wait for the site's panels to mount and its lookup/PMT data to
      // arrive (see waitForFormReady) — this is what used to force a
      // second click. Then re-read the Vue nodes: components may have
      // re-mounted while loading. Scoped halnagad image/personal/
      // consent tabs skip this wait (no PMT/lookup need).
      const seqTabEarly = typeof fcNormalizeHalnagadTabKey === 'function'
        ? fcNormalizeHalnagadTabKey(seqOpts.tabKey) : String(seqOpts.tabKey || '');
      if (!(seqOpts.inner && ['image', 'personal_info', 'consent'].includes(seqTabEarly))) {
        await waitForFormReady(vmHead, vmMembers);
      }
      if (!fcInjectorAlive()) { if (!seqOpts.inner) autofillInFlight = false; return null; }
      const fresh = getVueNodes();
      if (fresh.vmHead) vmHead = fresh.vmHead;
      if (fresh.vmMembers) vmMembers = fresh.vmMembers;
      if (fresh.allVms && fresh.allVms.length) allVms = fresh.allVms;
      if (vmHead && 'panel' in vmHead && !sameModelValue(vmHead.panel, [0, 1, 2, 3, 4, 5, 6, 7])) vmHead.panel = [0, 1, 2, 3, 4, 5, 6, 7];
      if (vmMembers && 'panel' in vmMembers && !sameModelValue(vmMembers.panel, [0, 1, 2, 3, 4, 5, 6, 7])) vmMembers.panel = [0, 1, 2, 3, 4, 5, 6, 7];
      const fcHalForm = fcOnHalnagadForm(allVms);
      if (!seqOpts.inner && fcHalForm) {
        const detail = { version: FC_INJECT_VERSION, success: false,
          routeAborted: true, consent: 'manual', consentMissing: [],
          message: 'Form changed to halnagad during fill — normal fill aborted.' };
        window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail }));
        return detail;
      }
      fcActiveWatcherBinding = fcFormBinding(payload,
        fcHalForm ? 'halnagad' : 'normal', allVms);
      const fcRouteAbort = () => {
        if (seqOpts.inner) return null;
        const nodesNow = getVueNodes();
        if (fillEpoch !== fcWatcherEpoch || fcOnHalnagadForm(nodesNow.allVms)) {
          return { version: FC_INJECT_VERSION, success: false,
            routeAborted: true, consent: 'manual', consentMissing: [],
            message: 'Form changed to halnagad during fill — normal fill aborted.' };
        }
        return null;
      };
      const fcHalVm = fcHalForm ? ((allVms||[]).find(isHalnagadUpdateVm)||vmHead||vmMembers) : null;
      const fcHalTabKey = fcHalVm && typeof halnagadTabInfo==='function'
        ? halnagadTabInfo(fcHalVm).key : (seqOpts.tabKey||'');
      if (fcHalForm && (seqOpts.tabKey==='personal_info' || fcHalTabKey==='personal_info')) {
        // Halnagad Personal Info: only phone/mobile, then the
        // sequence saves/Next. No other field, photo, watcher or
        // consent handling in this tab run.
        const mobileRes = fcApplyHalnagadMobileOnly(payload, fcHalVm, allVms, {explicit:true});
        const detail = { version: FC_INJECT_VERSION, success: true,
          personalMobileOnly: true, mobileChanged: mobileRes.changed,
          spouseChanged: mobileRes.spouseChanged, hasHusband: mobileRes.hasHusband,
          consent: 'manual', consentMissing: [],
          spouseBlocked: !!mobileRes.spouseBlocked,
          marriedSelected: !!mobileRes.marriedSelected,
          correctionsLanded: mobileRes.mobile ? ['head:mobile_number'] : [],
          correctionsPending: [], correctionsStale: [],
          message: mobileRes.spouseBlocked
            ? 'Halnagad Personal Info: mobile updated; spouse name not saved by website unless marital status is Married (not changed).'
            : (mobileRes.hasHusband
              ? 'Halnagad Personal Info: mobile number and spouse name only updated.'
              : 'Halnagad Personal Info: mobile number only updated.') };
        if (!seqOpts.inner) window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail }));
        return detail;
      }

      const halTabKey = seqOpts.inner
        ? (fcNormalizeHalnagadTabKey(seqOpts.tabKey) || fcHalTabKey) : '';
      const halScoped = !!(seqOpts.inner && fcHalForm && halTabKey);
      const halNeedsDynamic = !halScoped
        || ['family_card_info', 'eligibility'].includes(halTabKey);
      const halNeedsBranch = !halScoped || halTabKey === 'bank_mfs_info';
      const halNeedsCash = !halScoped || halTabKey === 'cash_usage';
      const halNeedsAddress = !halScoped || halTabKey === 'address';
      const halNeedsOptionSync = !halScoped
        || !['cash_usage', 'consent'].includes(halTabKey);
      const seqStoppedDetail = (message) => ({
        version: FC_INJECT_VERSION, success: false, stopped: true,
        consent: 'manual', consentMissing: [],
        message: message || 'Halnagad fill stopped by user — press Auto-Fill to resume.'
      });
      if (fcHalForm && seqOpts.inner && halTabKey === 'consent') {
        return { version: FC_INJECT_VERSION, success: true, consent: 'manual',
          consentMissing: [], message: 'Halnagad consent is manual.' };
      }
      if (fcHalForm && seqOpts.inner && halTabKey === 'image') {
        // (v136) Image tab: identity + photos ONLY. Member/PMT/
        // Programme/bank-branch/address passes before photos were
        // the filling-image hang (bare website promises, Stop
        // unchecked). Those passes run on their own tabs.
        const phase = (ph, field, label) => {
          try {
            if (typeof seqOpts.onPhase === 'function') seqOpts.onPhase(ph, field, label);
            else if (typeof seqStatusPill === 'function') {
              seqStatusPill('Halnagad: ' + ph + ' ' + label + ' photo…');
            }
          } catch (_) {}
        };
        const requiredFields = ['image', 'signature', 'house_image'];
        const labelOf = (f) => f === 'image' ? 'applicant'
          : f === 'signature' ? 'signature' : 'house';
        phase('checking', 'image', 'applicant');
        if (fcSeqStopped(seqOpts)) return seqStoppedDetail();
        const headId = fcPayloadHeadId(payload);
        if (headId) {
          const live = fcLiveIdentityState(allVms, headId);
          if (!live.matched) {
            return { version: FC_INJECT_VERSION, success: false, deferred: true,
              consent: 'manual', consentMissing: [],
              photos: { attempted: 0, staged: 0, failed: [], slots: [],
                requiredMissing: requiredFields.slice() },
              message: 'Halnagad image: live identity does not match the panel — photos not staged. Press Auto-Fill to resume.' };
          }
        }
        const mediaVm = findUploadMediaVm(vmHead, allVms);
        const missingNow = () => requiredFields.filter((f) => {
          if (!mediaVm) return true;
          try {
            return !storedMediaPath(mediaVm, f) && !mediaSlotHasPhoto(mediaVm, f);
          } catch (_) { return true; }
        });
        const images = payload && Array.isArray(payload.images) ? payload.images : [];
        if (!images.length) {
          const missing = missingNow();
          if (missing.length) {
            return { version: FC_INJECT_VERSION, success: false,
              consent: 'manual', consentMissing: [],
              optionUnfilled: missing.map((f) => 'Required photo missing: ' + labelOf(f)),
              photos: { attempted: 0, staged: 0, skipped: 0, failed: missing.map((f) => ({
                  slot: f, message: 'Required photo missing in panel' })),
                slots: missing.map((f) => ({ slot: f, status: 'failed',
                  message: 'Required photo missing in panel' })),
                requiredMissing: missing },
              message: 'Required photo missing: ' + missing.map(labelOf).join(', ')
                + ' — add the photo(s) in the panel and press Auto-Fill to resume.' };
          }
          return { version: FC_INJECT_VERSION, success: true,
            consent: 'manual', consentMissing: [],
            photos: { attempted: 0, staged: 0, skipped: 3, failed: [], slots: [],
              requiredMissing: [] },
            message: 'Halnagad image: existing applicant, signature and house photos kept.' };
        }
        const imageCapMs = fcTimeoutMs('__FC_HALNAGAD_IMAGE_TIMEOUT_MS__', 60000, 500);
        const deadline = seqOpts.deadline || (Date.now() + imageCapMs);
        const photoOpTimeoutMs = fcTimeoutMs('__FC_PHOTO_OP_TIMEOUT_MS__', 15000, 100);
        let photoResults = null;
        try {
          photoResults = await uploadPulledPhotos(payload, vmHead, allVms, {
            priority: 'halnagad-image',
            onPhase: phase,
            stopToken: seqOpts.stopToken,
            stopCheck: () => fcSeqStopped(seqOpts),
            deadline,
            timeoutMs: photoOpTimeoutMs
          });
        } catch (e) {
          photoResults = { attempted: 0, staged: 0, failed: [{ slot: 'image',
            message: (e && e.message) || 'Photo staging failed' }], slots: [] };
        }
        if (fcSeqStopped(seqOpts) || (photoResults && photoResults.stopped)) {
          return { ...seqStoppedDetail('Halnagad image staging stopped by user — press Auto-Fill to resume.'),
            photos: photoResults };
        }
        const requiredMissing = (photoResults && Array.isArray(photoResults.requiredMissing)
            && photoResults.requiredMissing.length)
          ? photoResults.requiredMissing : missingNow();
        const failedRequired = requiredFields.filter((f) => requiredMissing.includes(f)
          || ((photoResults && photoResults.failed) || []).some((x) => x && x.slot === f));
        const success = failedRequired.length === 0;
        const imageTimedOut = !success && (!!(photoResults && photoResults.timedOut)
          || Date.now() >= deadline);
        return { version: FC_INJECT_VERSION, success,
          consent: 'manual', consentMissing: [],
          optionUnfilled: failedRequired.map((f) => 'Required photo missing: ' + labelOf(f)),
          photos: { ...(photoResults || {}), requiredMissing },
          timedOut: imageTimedOut,
          message: success
            ? 'Halnagad image: applicant, signature and house photos staged.'
            : imageTimedOut
              ? 'Halnagad image fill timed out during photo staging ('
                + failedRequired.map(labelOf).join(', ')
                + ') — nothing saved on this tab; press Auto-Fill to resume.'
              : 'Halnagad image: photo staging incomplete ('
              + failedRequired.map(labelOf).join(', ')
              + ') — fix the photo(s) and press Auto-Fill to resume.' };
      }

      // (v53) Refill detection, hoisted before the head fill: the head
      // text fills below overwrite on a re-fill (the panel is the
      // source of truth), so they need to know whether this form
      // already holds this payload's people. Same check as the member
      // block's snapshot (recomputed there after rows are added and
      // reordered — same result).
      let isRefill = false;
      if (vmMembers && Array.isArray(vmMembers.familyMembers)) {
        const payloadIds = new Set();
        if (payload.head) {
          const hid = String(payload.head.nid || payload.head.nid_or_brn || payload.head.brn_id || payload.head.verification_number || '').replace(/\s+/g, '');
          if (hid) payloadIds.add(hid);
        }
        if (Array.isArray(payload.family_members)) {
          for (const mm of payload.family_members) {
            const pid = String(mm.nid_or_brn || mm.nid || mm.brn_id || mm.verification_number || '').replace(/\s+/g, '');
            if (pid) payloadIds.add(pid);
          }
        }
        isRefill = vmMembers.familyMembers.some((r) => {
          const rid = String((r && (r.verification_number || r.nid || r.brn_id)) || '').replace(/\s+/g, '');
          return rid && payloadIds.has(rid);
        });
      }

      const headTarget = getHeadTargetObj(vmHead);
      const familyReligionId = detectFamilyReligionId(payload);
      let memberRowNote = '';

      if (payload.full_form_dump) {
        const dump = payload.full_form_dump;
        // (v76) A stale dump name never overwrites a locked name or
        // the panel record's name — only a recorded correction may
        // move a locked name (applyNameCorrections, later).
        const dumpNameKeys = ['name_bn', 'name_en', 'father_name_bn', 'father_name_en', 'mother_name_bn', 'mother_name_en'];
        const dumpHeadRow = (vmMembers && Array.isArray(vmMembers.familyMembers))
          ? (vmMembers.familyMembers.find(r => r && r.is_self) || vmMembers.familyMembers[0] || null) : null;
        const dumpHeadLocked = lockedFieldSet(dumpHeadRow);
        const dumpCorrHead = (payload.corrections && payload.corrections.head) || {};
        const dumpCorrMembers = (payload.corrections && payload.corrections.members) || {};
        const panelDiffers = (panelRec, k, v) => panelRec
          && panelRec[k] !== undefined && panelRec[k] !== null
          && String(panelRec[k]).trim() !== '' && String(panelRec[k]).trim() !== String(v).trim();
        const dumpBenefitKey = (k) => k === 'facilities_ids' || k === 'is_ssnp_covered'
          || k === 'is_dss_training_or_financial_benefit' || k === 'dss_benefit_details' || k==='is_declaration_consented' || k==='isDeclarationConsented'
          || k.indexOf('benefit_') === 0 || k.indexOf('facilities_card_') === 0
          || k === 'ssnp_explicit' || k === 'dss_explicit'
          || k === 'profession_alias';
        if (dump.head_data && headTarget) {
          Object.entries(dump.head_data).forEach(([k, v]) => {
            // (v115) Dump never seeds benefit/panel-owned fields.
            if (dumpBenefitKey(k)) return;
            if (fcHalForm && (fcIsHalnagadPersonalKey(k)||k==='mobile'||k==='mobile_number')) return;
            // Dump seeding both-fill: never skip one address side
            // merely because panel says same; tick comes later.
            if (dumpNameKeys.includes(k) && (isDigitsOnlyName(v) || dumpHeadLocked.has(k)
              || panelDiffers(payload.head, k, v))) return;
            if ((k === 'mobile' || k === 'mobile_number') && payload.head && hasTextVal(payload.head.mobile_number)
              && toEnDigits(String(v)).replace(/\D+/g, '') !== toEnDigits(String(payload.head.mobile_number)).replace(/\D+/g, '')) return;
            if (['house_size', 'total_member', 'total_members', 'family_member_count',
              'total_family_member', 'member_count', 'household_size', 'khana_member'].includes(k)) return;
            // (v106) Stale dump never overwrites a changed panel value.
            if (dumpCorrHead[k] !== undefined || panelDiffers(payload.head, k, v)) return;
            if (v !== undefined && typeof v !== 'function' && hasTextVal(v)) {
              setReactive(vmHead, headTarget, k, v);
            }
          });
        }
        if (Array.isArray(dump.family_members_raw) && vmMembers && Array.isArray(vmMembers.familyMembers)) {
          const dumpCap = (payload.head ? 1 : 0) + (Array.isArray(payload.family_members) ? payload.family_members.length : 0);
          const dumpRows = ensureMemberRows(vmMembers, Math.min(dump.family_members_raw.length, dumpCap || dump.family_members_raw.length));
          if (!dumpRows.ok) memberRowNote = ' Member rows: ' + dumpRows.reason + '.';
          await new Promise((r) => setTimeout(r, 150));
          const isSelfRaw = (r) => r && (r.is_self === true
            || Number(r.relationship_id) === 260 || Number(r.relationship_id) === 185
            || Number(r.relation_id) === 260 || Number(r.relation_id) === 185
            || r.relation === 'Head/Self' || r.relation === 'Self');
          const formSelfIdx = vmMembers.familyMembers.findIndex(isSelfRaw);
          let memberCursor = 0;
          dump.family_members_raw.slice(0, dumpCap || dump.family_members_raw.length).forEach((rawRow) => {
            if (!rawRow) return;
            let targetRow; let panelRec; let corrRec = null;
            if (isSelfRaw(rawRow)) {
              targetRow = vmMembers.familyMembers[formSelfIdx >= 0 ? formSelfIdx : 0];
              panelRec = payload.head;
              corrRec = dumpCorrHead;
            } else {
              const formIdxs = vmMembers.familyMembers.map((_, i) => i).filter((i) => i !== formSelfIdx);
              targetRow = vmMembers.familyMembers[formIdxs[memberCursor]];
              panelRec = Array.isArray(payload.family_members) ? payload.family_members[memberCursor] : null;
              const pid = panelRec && canonicalCorrectionIdKey(
                panelRec.nid_or_brn || panelRec.nid || panelRec.brn_id || '', panelRec.dob, panelRec.doc_type);
              corrRec = (pid && dumpCorrMembers[pid]) || dumpCorrMembers['idx:' + memberCursor] || null;
              memberCursor++;
            }
            if (!targetRow) return;
            Object.entries(rawRow).forEach(([k, v]) => {
              if (dumpBenefitKey(k)) return;
              if (fcHalForm && isSelfRaw(rawRow) && fcIsHalnagadPersonalKey(k)) return;
              if (dumpNameKeys.includes(k)) {
                if (isDigitsOnlyName(v)) return;
                if (lockedFieldSet(targetRow).has(k) || panelDiffers(panelRec, k, v)) return;
              }
              if (corrRec && corrRec[k] !== undefined) return;
              if (panelDiffers(panelRec, k, v)) return;
              if (v !== undefined && typeof v !== 'function' && hasTextVal(v)) {
                setReactive(vmMembers, targetRow, k, v);
              }
            });
          });
        }
      }

      const isVerificationPage = Boolean(
        document.querySelector('input[placeholder*="ক্যাপচা"], input[placeholder*="উত্তর"], input[id*="captcha"], .captcha-container') ||
        Array.from(document.querySelectorAll('label, span, p')).some(el => el.textContent.includes('ক্যাপচা সম্পূর্ণ করুন'))
      );

      let cleanHeadId = '';
      let headGenderId = GENDER_FEMALE;
      if (payload.head) {
        const h = payload.head;
        cleanHeadId = String(h.nid || '').replace(/\s+/g, '');
        const headIsNID = determineIsNID(h.doc_type, cleanHeadId);
        headGenderId = resolveGenderId({ ...h, relation: 'Head/Self' });
        const headReligionId = resolveReligionId(h, familyReligionId);
        const headDobParts = parseDobParts(h.dob);
        const headModelDob = headDobParts ? headDobParts.iso : String(h.dob || '').replace(/\[.*?\]/g, '').replace(/-/g, '/');

        if (headTarget) {
          // The head form is the same person as the self/head member row
          // — its locked fields (verification/migration) are never
          // overwritten; the site's official value wins (v26).
          const headRowForLock = (vmMembers && Array.isArray(vmMembers.familyMembers))
            ? (vmMembers.familyMembers.find(r => r && r.is_self) || vmMembers.familyMembers[0] || null)
            : null;
          const headLocked = lockedFieldSet(headRowForLock);
          if (!fcHalForm && !headLocked.has('verification_type')) setReactive(vmHead, headTarget, 'verification_type', headIsNID ? 1 : 2);
          // (v47) Never write a blank ID / DOB / name over a filled
          // one: the panel sends '' when it has no value for a
          // person, and that '' used to wipe a name the site (NID
          // verification / draft hydration) or the user had put on
          // the form — the draft then saved empty. A non-blank panel
          // value still overwrites, as before: the panel is the
          // source of truth and a name fixed there must still land.
          if (!fcHalForm && !headLocked.has('nid') && !headLocked.has('brn_id') && hasTextVal(cleanHeadId)) {
            setReactive(vmHead, headTarget, 'verification_number', cleanHeadId);
            setReactive(vmHead, headTarget, 'nid', headIsNID ? cleanHeadId : '');
            setReactive(vmHead, headTarget, 'brn_id', !headIsNID ? cleanHeadId : '');
          }
          if (!fcHalForm && !headLocked.has('dob') && hasTextVal(headModelDob)) {
            setReactive(vmHead, headTarget, 'date_of_birth', headModelDob);
            setReactive(vmHead, headTarget, 'dob', headModelDob);
          }

          if (!fcHalForm && (!headLocked.has('name_bn') || isDigitsOnlyName(headTarget.name_bn)) && hasTextVal(h.name_bn)) setReactive(vmHead, headTarget, 'name_bn', h.name_bn);
          if (!fcHalForm && (!headLocked.has('name_en') || isDigitsOnlyName(headTarget.name_en)) && hasTextVal(h.name_en)) setReactive(vmHead, headTarget, 'name_en', h.name_en);
          if (!fcHalForm && (!headLocked.has('father_name_bn') || isDigitsOnlyName(headTarget.father_name_bn))) {
            if (hasTextVal(h.father_name_bn)) setReactive(vmHead, headTarget, 'father_name_bn', h.father_name_bn);
            if (hasTextVal(h.father_name_en)) setReactive(vmHead, headTarget, 'father_name_en', h.father_name_en);
          }
          if (!fcHalForm && (!headLocked.has('mother_name_bn') || isDigitsOnlyName(headTarget.mother_name_bn))) {
            if (hasTextVal(h.mother_name_bn)) setReactive(vmHead, headTarget, 'mother_name_bn', h.mother_name_bn);
            if (hasTextVal(h.mother_name_en)) setReactive(vmHead, headTarget, 'mother_name_en', h.mother_name_en);
          }

          // Phone (v4.9.50): the head's mobile — the form asks for it in
          // ONE place only, data.mobile on the head form (required,
          // checkNumberMobile: English digits, 11, starting 01).
          // Member rows never render a mobile input, so only the head
          // gets one. (v53) A mobile corrected in the panel overwrites
          // the site's number on a re-fill — the panel is the source
          // of truth. First fill stays empty-only, and a blank panel
          // value never overwrites (v47).
          if ((fcHalForm || !headLocked.has('mobile_number')) && (h.mobile_number || fcPanelMobile(payload))) {
            const mob = fcPanelMobile(payload) || toEnDigits(String(h.mobile_number)).replace(/\D+/g, '');
            if (mob && (fcHalForm || isEmptyModelVal(headTarget.mobile) || (isRefill && String(headTarget.mobile || '') !== mob))) {
              setReactive(vmHead, headTarget, 'mobile', mob);
            }
          }

          // (v38) General + bank text fields the pull now brings: the
          // head form's own text inputs, empty-only. None of these is
          // in the site's locked set, so no lock check is needed. The
          // address text / post code go to both d and the address
          // tab's addressForm (the tab's live model) when it exists.
          const headTextFields = [
            ['spouse_name_bn', h.spouse_name_bn], ['spouse_name_en', h.spouse_name_en],
            ['identification_mark', h.identification_mark], ['nationality', h.nationality],
            ['email', h.email], ['account_name', h.account_name], ['account_number', h.account_number]
          ];
          for (const [key, val] of headTextFields) {
            if (fcHalForm && fcIsHalnagadPersonalKey(key)) continue; // personal only form.mobile/spouse on personal tab
            if (val === undefined || val === null || String(val).trim() === '' || !(key in headTarget)) continue;
            const v = String(val).trim();
            // (v53) Refill correction: a panel value corrected after
            // the first fill overwrites the site's value on a re-fill
            // — the panel is the source of truth. First fill stays
            // empty-only, and a blank panel value never overwrites
            // (v47). Nationality stays empty-only: it has exactly one
            // option (105) and is not a correction target.
            if (isEmptyModelVal(headTarget[key]) || (isRefill && key !== 'nationality' && String(headTarget[key] ?? '') !== v)) {
              setReactive(vmHead, headTarget, key, v);
            }
          }
          // (v46) Nationality: the server's applications.nationality
          // column is NOT NULL, but the pulled record carries ""
          // (the pull stores strOrUndef(d.nationality) -> null, and
          // the loop above skips it) — and the site's draft save
          // (buildDraftFormData) does NOT do the final submit's
          // `data.nationality = this.nationality?.[0]?.id`
          // assignment, so a draft save fails with "Column
          // 'nationality' cannot be null" (the user's Dalimon draft,
          // 2026-11-21 — the uploaded export has
          // head.nationality: null). The nationality lookup has
          // exactly one option (type 33, id 105 Bangladeshi), so
          // fill it from the form's own list when present, else the
          // payload's value when it is a real id, else 105.
          // Empty-only: never overwrites a value already on the form.
          if (!fcHalForm && 'nationality' in headTarget && isEmptyModelVal(headTarget.nationality)) {
            const natList = (vmHead && Array.isArray(vmHead.nationality)) ? vmHead.nationality : null;
            let natId = null;
            if (natList && natList[0] && natList[0].id !== undefined && natList[0].id !== null && String(natList[0].id).trim() !== '') natId = natList[0].id;
            else if (h.nationality !== undefined && h.nationality !== null && String(h.nationality).trim() !== '') natId = h.nationality;
            else natId = 105;
            setReactive(vmHead, headTarget, 'nationality', natId);
          }
          if (h.mfs_number !== undefined && h.mfs_number !== null && String(h.mfs_number).trim() !== '' && 'mfs_number' in headTarget && (isEmptyModelVal(headTarget.mfs_number) || (isRefill && String(headTarget.mfs_number ?? '') !== String(h.mfs_number).trim()))) {
            setReactive(vmHead, headTarget, 'mfs_number', String(h.mfs_number).trim());
          }
          const afOwnerW = (allVms || []).find((v) => v && v.addressForm);
          const afW = afOwnerW ? afOwnerW.addressForm : null;
          const addrTextPairs = [
            ['address', h.address_text || h.permanent_address_text], ['post_code', h.address_post_code || h.permanent_address_post_code],
            ['permanent_address', h.permanent_address_text || h.address_text], ['permanent_post_code', h.permanent_address_post_code || h.address_post_code]
          ];
          for (const [key, val] of addrTextPairs) {
              if (val === undefined || val === null || String(val).trim() === '') continue;
            const v = String(val).trim();
            // (v53) Refill correction, as the head text fields above.
            if (key in headTarget && (isEmptyModelVal(headTarget[key]) || (isRefill && String(headTarget[key] ?? '') !== v))) setReactive(vmHead, headTarget, key, v);
            if (afW && key in afW && (isEmptyModelVal(afW[key]) || (isRefill && String(afW[key] ?? '') !== v))) setReactive(afOwnerW, afW, key, v);
          }

          if (!fcHalForm && !isVerificationPage) {
            if (!headLocked.has('gender_id')) {
              setReactive(vmHead, headTarget, 'gender', headGenderId);
              setReactive(vmHead, headTarget, 'gender_id', headGenderId);
              setReactive(vmHead, headTarget, 'sex', headGenderId);
            }
            if (!headLocked.has('religion_id')) {
              setReactive(vmHead, headTarget, 'religion', headReligionId);
              setReactive(vmHead, headTarget, 'religion_id', headReligionId);
            }
          }
        }

        if (isVerificationPage && cleanHeadId) {
          const nidInp = document.querySelector('input[name*="nid" i], input[name*="verification" i], input[placeholder*="জাতীয় পরিচয়পত্র"], input[placeholder*="এনআইডি"], input[type="text"]:not([placeholder*="ক্যাপচা"]):not([placeholder*="উত্তর"])');
          if (nidInp && !nidInp.readOnly && !nidInp.disabled) {
            setNativeInputValue(nidInp, cleanHeadId);
          }
        }

        if (!fcHalForm) await selectDateViaVuetifyCalendar(h.dob, 0);
      }

      const allPeopleForCount = [];
      if (payload.head) allPeopleForCount.push({ ...payload.head, gender_id: headGenderId });
      if (Array.isArray(payload.family_members)) {
        payload.family_members.forEach(m => {
          allPeopleForCount.push({ ...m, gender_id: resolveGenderId(m) });
        });
      }

      const calcMaleCount = allPeopleForCount.filter(p => Number(p.gender_id) === GENDER_MALE || Number(p.gender_id) === 1).length;
      const calcFemaleCount = allPeopleForCount.filter(p => isFemaleGenderId(p.gender_id)).length;
      const calcOtherGenderCount = allPeopleForCount.filter(p=>Number(p.gender_id)===95||String(p.gender||'').toLowerCase()==='other').length;
      const calcBideshCount = allPeopleForCount.filter(p=>Number(p.is_abroad)===1).length;
      const calcChildrenCount = allPeopleForCount.filter(m => {
        const age = calculateAgeYears(m.dob);
        return age !== null && age >= 0 && age < 18;
      }).length;

      const defs = payload.form_defaults || {};
      if (defs.pmt) { delete defs.pmt[1]; delete defs.pmt['1']; }
      // Head profession (v80): resolve both ids once so every pass
      // (head form, head row, watchers, halnagad) sees valid values.
      if (payload.head) {
        const resolvedHeadProf = resolveHeadProfession(payload.head, defs);
        payload.head.profession = resolvedHeadProf.profession;
        payload.head.livelihood_profession_id = resolvedHeadProf.livelihood_profession_id;
        payload.head.is_gov_job_holder = govtJobFlagForMember(payload.head);
      }

      // (v42) Pulled PMT answers: the panel's Pull brings the draft's
      // saved PMT answers, and Auto-Fill left every non-derivable
      // question to manual selection even though the panel already
      // knew the answer — the live report listed Q36, Q33, Q393, Q30,
      // Q579, Q25, Q22, Q595, Q500. Feed them in as the LAST source
      // (override > derivation > pulled) so a re-fill of the same
      // family completes them. They ride on defs so the late watcher
      // passes see them too. Empty-only, never overwriting a filled
      // answer or a live derivation (when the household changed, the
      // derivation is the fresh truth).
      // (v43) THEY LIVE ON HEAD, not at the top level: the pulled
      // record (and the exported JSON) carries pmt_answers under
      // payload.head — v42 read payload.pmt_answers, which the panel
      // never sends, so the fallback was dead code on the real
      // payload even though its test passed (the test had put them
      // top-level). Read head first, top level as a fallback.
      const pulledPmtAnswers = (payload.head && Array.isArray(payload.head.pmt_answers) && payload.head.pmt_answers.length)
        ? payload.head.pmt_answers
        : payload.pmt_answers;
      if (Array.isArray(pulledPmtAnswers) && pulledPmtAnswers.length) {
        const pulledPmt = new Map();
        for (const a of pulledPmtAnswers) {
          if (!a) continue;
          const qid = Number(a.variable_id);
          const ids = Array.isArray(a.answers)
            ? a.answers.map((x) => Number(x && x.id)).filter((n) => Number.isFinite(n))
            : [];
          if (Number.isFinite(qid) && qid > 1 && ids.length && !pulledPmt.has(qid)) pulledPmt.set(qid, ids);
        }
        if (pulledPmt.size) defs.pulledPmt = pulledPmt;
      }

      const counts = {
        // Real people count wins; a stale defs total (0/blank/wrong)
        // must not shrink Household Size below the member forms.
        totalMembers: allPeopleForCount.length,
        maleCount: defs.male_count !== undefined ? Number(defs.male_count) : calcMaleCount,
        femaleCount: defs.female_count !== undefined ? Number(defs.female_count) : calcFemaleCount,
        otherGenderCount: defs.other_gender_count!==undefined?Number(defs.other_gender_count):calcOtherGenderCount,
        bideshCount: defs.bidesh_count!==undefined?Number(defs.bidesh_count):calcBideshCount,
        childrenUnder18: defs.children_under_18 !== undefined ? Number(defs.children_under_18) : calcChildrenCount,
        religionId: defs.religion_id !== undefined ? normalizeReligionId(defs.religion_id) : familyReligionId,
        isEthnic: defs.is_ethnic !== undefined ? Number(defs.is_ethnic) : 0,
        areaTypeId: defs.area_type_id !== undefined ? Number(defs.area_type_id) : 1
      };

      let row0IsHead = false;
      let targetMemberList = [];
      // isRefill is declared above (hoisted before the head fill, v53)
      // and recomputed below after rows are added/reordered.
      let allRowsMatched = false;
      // Benefit (v26): resolved inside the member block below; declared
      // here so the fast path and the result (outside that block) can
      // read it too.
      let benefits = null;
      let benefitDiffers = false;
      // MFS (v4.9.49): resolved inside the member block below; declared
      // here so the fast path (outside that block) can read it too.
      let mfsDiffers = false;
      // Head change (v27): whether the live rows were reordered to the
      // target order — reported in the result so the panel can say so.
      let rowsReordered = false;
      // Cash usage (v27): how many categories were filled + the total.
      let cashUsage = { filled: 0, total: 0 };

      if (vmMembers && Array.isArray(vmMembers.familyMembers)) {
        const row0 = vmMembers.familyMembers[0];
        const r0Id = row0 ? String(row0.verification_number || row0.nid || row0.brn_id || '').trim() : '';
        const hasLockedFirstRowDom = Boolean(document.querySelector('.bg-gray-cursor-not-allowed'));
        // Fresh form: row 0 exists but is completely blank (no relation,
        // no NID/name) — the site expects the head in row 0, so the head
        // must be inserted there. Without this, the head was skipped as a
        // member and the first family member landed in row 0 instead,
        // leaving a blank "সদস্য - 2" behind (seen on the real page).
        // NOTE: this only affects the member-list construction below.
        // row0IsHead keeps its original meaning for the DOB-calendar
        // offset and gender-select indexing, which depend on how the
        // site renders a locked head row vs a fresh one.
        const row0IsBlank = !row0 ||
          (!row0.relationship_id && !row0.relation_id && !isRowPopulated(row0));
        row0IsHead = Boolean(
          row0 && (
            Number(row0.relationship_id) === 260 ||
            Number(row0.relation_id) === 260 ||
            Number(row0.relationship_id) === 185 || // legacy: old injector wrote 185
            Number(row0.relation_id) === 185 ||
            (cleanHeadId && r0Id && r0Id === cleanHeadId) ||
            hasLockedFirstRowDom
          )
        );
        const headGoesFirst = row0IsHead || row0IsBlank;

        if (headGoesFirst && payload.head) {
          targetMemberList.push({
            ...payload.head,
            relation: 'Head/Self',
            gender: payload.head.gender || 'Female',
            gender_id: headGenderId,
            religion_id: familyReligionId,
            doc_type: payload.head.doc_type || 'NID',
            nid_or_brn: payload.head.nid,
            relationship_id: 260
          });
        }
        if (Array.isArray(payload.family_members)) {
          targetMemberList.push(...payload.family_members);
        }

        counts.totalMembers = targetMemberList.length;
        const ensuredRows = ensureMemberRows(vmMembers, targetMemberList.length);
        if (!ensuredRows.ok) memberRowNote = ' Member rows: ' + ensuredRows.reason + '.';

        await new Promise((r) => setTimeout(r, 200));

        // Head change (v27): if the panel swapped the head, the rows
        // already on the form are in the old order. Reorder them (by
        // NID) to the target order now, so every index-paired pass
        // below writes each person to the row that already holds them.
        // A fresh form is already in order, so this is a no-op there.
        rowsReordered = reorderMemberRowsToTarget(vmMembers, targetMemberList);
        const trimResult = trimExcessMemberRows(vmMembers, targetMemberList.length);
        if (trimResult.blocked) {
          memberRowNote = ' Warning: ' + trimResult.excess
            + ' extra populated member row(s) on the form were not removed; Household Size was not written ahead of the rows.';
        }

        // Refill detection: if the form already holds this payload's
        // people (second click on a slow network), later passes must
        // only fill gaps — never re-drive fields the user may have
        // fixed by hand. Snapshot BEFORE the row loop writes.
        const payloadIds = new Set();
        for (const mm of targetMemberList) {
          const pid = String(mm.nid_or_brn || mm.nid || mm.brn_id || mm.verification_number || '').replace(/\s+/g, '');
          if (pid) payloadIds.add(pid);
        }
        isRefill = vmMembers.familyMembers.some((r) => {
          const rid = String((r && (r.verification_number || r.nid || r.brn_id)) || '').replace(/\s+/g, '');
          return rid && payloadIds.has(rid);
        });
        allRowsMatched = targetMemberList.length > 0;

        // Benefit (v26): resolve each member's SSNP/cards/DSS once for
        // this fill — the row loop writes it to the model, the radio
        // sync forces it, and the fast path below skips only when it
        // already matches the form.
        benefits = resolveMemberBenefits(vmMembers, targetMemberList, defs);
        benefitDiffers = false;
        benefits.byIdx.forEach((ben, bi) => {
          const r = vmMembers.familyMembers[bi];
          if (!r) return;
          const cur = (k) => { const x = Number(r[k]); return Number.isNaN(x) ? null : x; };
          if (ben.ssnpProvided && cur('is_ssnp_covered') !== ben.ssnp) benefitDiffers = true;
          if (ben.dssProvided && cur('is_dss_training_or_financial_benefit') !== ben.dss) benefitDiffers = true;
          if (ben.facilitiesProvided && JSON.stringify(normalizeFacilityIds(r.facilities_ids !== undefined ? r.facilities_ids : r.facilities)) !== JSON.stringify(ben.facilities.map(Number))) benefitDiffers = true;
        });

        // MFS (v4.9.49): a panel MFS pick (program_fields['138']) that
        // differs from the form's field 138 must skip the fast path —
        // the program-fields pass that fills 138 runs behind it, so a
        // new or changed pick would otherwise never reach the form.
        // No pick means no opinion: the fast path is untouched.
        mfsDiffers = false;
        const mfsPick = defs && defs.program_fields && defs.program_fields['138'];
        if (mfsPick !== undefined && mfsPick !== null && String(mfsPick).trim() !== '') {
          const progState0 = resolveProgramState(vmHead, allVms, headTarget);
          if (!progState0.valuesArrays.length) mfsDiffers = true;
          for (const arr138 of progState0.valuesArrays) {
            const e138 = arr138.find(x => x && allowanceFieldId(x) === 138);
            if (!e138 || Number(e138.allowance_program_additional_field_values_id ?? e138.allow_addi_field_values_id) !== Number(mfsPick)) mfsDiffers = true;
          }
        }

        for (let idx = 0; idx < targetMemberList.length; idx++) {
          const m = targetMemberList[idx];
          const row = vmMembers.familyMembers[idx];
          if (!row) { allRowsMatched = false; continue; }

          const cleanId = String(m.nid_or_brn || '').replace(/\s+/g, '');
          const isNID = determineIsNID(m.doc_type, cleanId, m.dob);
          const genderId = resolveGenderId(m);
          const memReligionId = resolveReligionId(m, familyReligionId);
          let relName = canonicalRelationName(m.relation || m.relationship || m.relation_name || m.relation_bn || m.relation_en);
          if (!relName || relName === 'Auto' || !RELATION_ID_MAP[relName]) {
            relName = isFemaleGenderId(genderId) ? 'Daughter' : 'Son';
          }
          const relId = relName === 'Daughter-in-law' ? 182 : Number(m.relationship_id || RELATION_ID_MAP[relName] || (isFemaleGenderId(genderId) ? 161 : 160));
          const memAge = calculateAgeYears(m.dob);
          const memDobParts = parseDobParts(m.dob);
          const memModelDob = memDobParts ? memDobParts.iso : String(m.dob || '').replace(/\[.*?\]/g, '').replace(/-/g, '/');

          // Refill guard: this row already holds this member — leave
          // it (and any hand tweaks) alone instead of re-driving it.
          // (v53) But a value the panel corrected after the first
          // fill must still land: the non-identity writes below run
          // for a matched row too, each gated so a hand tweak ON THE
          // FORM is never clobbered — income only when the panel
          // value is present and differs (a blank never overwrites,
          // v47; a 0 only when it is a real value for this person),
          // benefits only when the panel provided them, and the
          // disability type only when the panel carries one. Option
          // fields (education / profession / marital / health /
          // literacy) are forced by the member-corrections path in
          // the option sync below, not here.
          const rowMatched = rowHoldsMember(row, m, { cleanId, isNID, memModelDob, relId, relName, genderId, memReligionId });
          if (rowMatched) {
            // Panel doc type wins even on a matched row (v71).
            if (!lockedFieldSet(row).has('verification_type') && Number(row.verification_type) !== (isNID ? 1 : 2)) {
              setReactive(vmMembers, row, 'verification_type', isNID ? 1 : 2);
            }
            const isHeadRowM = relId === 260 || relName === 'Head/Self';
            const isStudentRowM = memAge !== null && memAge >= 6 && memAge <= 24 && (memAge < 18 || (isHeadRowM ? Number(m.profession) === 106 : (m.livelihood_profession_id === undefined || m.livelihood_profession_id === null || String(m.livelihood_profession_id).trim() === '' || Number(m.livelihood_profession_id) === 220))); // (v81) explicit earning profession at student age earns
            const abroadAdultM = abroadCountryIncomeMid(m) > 0; // (v86) abroad adult earns by country, never student 0
            const benM = (benefits && benefits.byIdx[idx]) || null;
            if (benM && benM.ssnpProvided && Number(row.is_ssnp_covered) !== benM.ssnp) setReactive(vmMembers, row, 'is_ssnp_covered', benM.ssnp);
            if (benM && benM.dssProvided && Number(row.is_dss_training_or_financial_benefit) !== benM.dss) setReactive(vmMembers, row, 'is_dss_training_or_financial_benefit', benM.dss); if(benM&&benM.dssDetailsProvided&&(typeof row.dss_benefit_details!=='string'||!row.dss_benefit_details.trim()))setReactive(vmMembers,row,'dss_benefit_details',benM.dssDetails);
            if (benM && benM.facilitiesProvided
                && JSON.stringify(normalizeFacilityIds(row.facilities_ids !== undefined ? row.facilities_ids : row.facilities)) !== JSON.stringify(benM.facilities.map(Number))) {
              setReactive(vmMembers, row, 'facilities_ids', benM.facilities.slice());
            }
            if (m.disability_type_id !== undefined && m.disability_type_id !== null && m.disability_type_id !== '' && Number(row.disability_type_id) !== Number(m.disability_type_id)) {
              setReactive(vmMembers, row, 'disability_type_id', Number(m.disability_type_id));
            }
            const panelInc = panelIncomeValue(m);
            if (panelInc !== undefined && panelInc !== null && String(panelInc).trim() !== '') {
              const panelIncNum = panelInc;
              if (Number.isFinite(panelIncNum) && Number(row.estimate_annual_income) !== panelIncNum) {
                // A 0 only overwrites when it is a real value for
                // this person — a student row is always 0, and a
                // 0-value profession earns 0 — so a stale 0 from an
                // old export never wipes a real income.
                const zeroValueProf = isHeadRowM
                  ? (m.profession !== undefined && m.profession !== null && String(m.profession).trim() !== '' && HEAD_PROFESSION_INCOME[Number(m.profession)] === 0)
                  : (m.livelihood_profession_id !== undefined && m.livelihood_profession_id !== null && String(m.livelihood_profession_id).trim() !== '' && PROFESSION_INCOME[Number(m.livelihood_profession_id)] === 0);
                if (panelIncNum !== 0 || (isStudentRowM && !abroadAdultM) || (zeroValueProf && !abroadAdultM)) {
                  setReactive(vmMembers, row, 'estimate_annual_income', panelIncNum);
                } else if (abroadAdultM && !(Number(row.estimate_annual_income) > 0)) {
                  setReactive(vmMembers, row, 'estimate_annual_income', rollIncome(abroadCountryIncomeMid(m)));
                }
              }
            }
            continue;
          }
          allRowsMatched = false;

          // A site-locked personal field (Fi) is never overwritten — the
          // site's official value (verification/migration) wins (v26).
          const locked = lockedFieldSet(row);
          if (!locked.has('verification_type')) setReactive(vmMembers, row, 'verification_type', isNID ? 1 : 2);
          if (!locked.has('nid') && !locked.has('brn_id') && hasTextVal(cleanId)) {
            if (isNID) {
              setReactive(vmMembers, row, 'nid', cleanId);
              setReactive(vmMembers, row, 'brn_id', '');
              setReactive(vmMembers, row, 'verification_number', cleanId);
            } else {
              setReactive(vmMembers, row, 'brn_id', cleanId);
              setReactive(vmMembers, row, 'nid', '');
              setReactive(vmMembers, row, 'verification_number', cleanId);
            }
          }

          if (!locked.has('dob') && hasTextVal(memModelDob)) {
            setReactive(vmMembers, row, 'dob', memModelDob);
            setReactive(vmMembers, row, 'date_of_birth', memModelDob);
            if (memAge !== null && 'age' in row) {
              setReactive(vmMembers, row, 'age', memAge);
            }
          }

          if ((!locked.has('name_bn') || isDigitsOnlyName(row.name_bn)) && hasTextVal(m.name_bn)) setReactive(vmMembers, row, 'name_bn', m.name_bn);
          if ((!locked.has('name_en') || isDigitsOnlyName(row.name_en)) && hasTextVal(m.name_en)) setReactive(vmMembers, row, 'name_en', m.name_en);
          if ((!locked.has('father_name_bn') || isDigitsOnlyName(row.father_name_bn)) && hasTextVal(m.father_name_bn)) setReactive(vmMembers, row, 'father_name_bn', m.father_name_bn);
          if ((!locked.has('mother_name_bn') || isDigitsOnlyName(row.mother_name_bn)) && hasTextVal(m.mother_name_bn)) setReactive(vmMembers, row, 'mother_name_bn', m.mother_name_bn);

          // Relationship is locked for the self/head row — but an empty
          // one still gets filled (filling is not overwriting).
          if (!row.is_self || isEmptyModelVal(row.relationship_id)) {
            setReactive(vmMembers, row, 'relationship_id', relId);
            setReactive(vmMembers, row, 'relation_id', relId);
            setReactive(vmMembers, row, 'relation', relName);
          }

          if (!locked.has('gender_id')) {
            setReactive(vmMembers, row, 'gender', genderId);
            setReactive(vmMembers, row, 'gender_id', genderId);
            setReactive(vmMembers, row, 'sex', genderId);
          }

          if (!locked.has('religion_id')) {
            setReactive(vmMembers, row, 'religion', memReligionId);
            setReactive(vmMembers, row, 'religion_id', memReligionId);
          }

          // (No member mobile: the form never renders a mobile input on
          // a member row — the only mobile on the form is data.mobile
          // on the head form, filled above. v4.9.50.)

          // (v61) A type in the payload implies disabled — a member
          // carrying a disability_type_id but no is_disabled flag must
          // still fill the type; the syncOptionSelects guard would
          // otherwise skip it.
          const memberHasDisabilityType = m.disability_type_id !== undefined && m.disability_type_id !== null && String(m.disability_type_id).trim() !== '';
          setReactive(vmMembers, row, 'is_member_disabled', (Number(m.is_disabled) === 1 || memberHasDisabilityType) ? 1 : 0);
          // (v63) Govt job holder: the profession drives it — Govt Job
          // (213) => Yes, anything else => No. This used to be a
          // hardcoded 0, which would have swallowed a panel Yes before
          // the radio pass ran (and forever on the fast path, where
          // the radio pass is skipped). Like the student flag below,
          // the model carries the derived value; the radio pass then
          // clicks the matching radio.
          setReactive(vmMembers, row, 'is_gov_job_holder', govtJobFlagForMember(m));

          // Yes/No radios whose values are known (0/1). The option sync pass
          // below also clicks the matching radio so change handlers fire.
          // Student? (v54) The profession drives it — Student (106/220)
          // => Yes at any age; a panel value wins over the age rule.
          setReactive(vmMembers, row, 'is_currently_student', studentFlagForMember(m));
          // Benefit (v26): the resolved per-member benefit (Halnad /
          // panel / override) wins over the old always-0 default. The
          // radio sync below clicks the matching radio.
          const ben = (benefits && benefits.byIdx[idx]) || null;
          if (!ben || ben.ssnpProvided || isEmptyModelVal(row.is_ssnp_covered)) {
            setReactive(vmMembers, row, 'is_ssnp_covered', ben ? ben.ssnp : 0);
          }
          if (!ben || ben.dssProvided || isEmptyModelVal(row.is_dss_training_or_financial_benefit)) {
            setReactive(vmMembers, row, 'is_dss_training_or_financial_benefit', ben ? ben.dss : 0);
          }
          if (ben && ben.facilitiesProvided) setReactive(vmMembers, row, 'facilities_ids', ben.facilities.slice()); if(ben&&ben.dssDetailsProvided&&(typeof row.dss_benefit_details!=='string'||!row.dss_benefit_details.trim()))setReactive(vmMembers,row,'dss_benefit_details',ben.dssDetails);
          if (m.disability_type_id !== undefined && m.disability_type_id !== null && m.disability_type_id !== '') {
            setReactive(vmMembers, row, 'disability_type_id', Number(m.disability_type_id));
          }

          // Income (v38): the pull now brings the form's own annual
          // income (e.g. 150000 for the husband) — write it back when
          // the row is empty, instead of the guess below. (v52) The
          // head row is included now: the panel carries the head's
          // income (real or rolled guess). A blank site row starts at
          // 0 (createEmptyFamilyMember), so 0 counts as empty here —
          // otherwise the panel's value would never land on a fresh
          // form. The student 0-rule still applies after it.
          const isHeadRow = relId === 260 || relName === 'Head/Self';
          const isStudentRow = memAge !== null && memAge >= 6 && memAge <= 24 && (memAge < 18 || (isHeadRow ? Number(m.profession) === 106 : (m.livelihood_profession_id === undefined || m.livelihood_profession_id === null || String(m.livelihood_profession_id).trim() === '' || Number(m.livelihood_profession_id) === 220))); // (v81) explicit earning profession at student age earns
          const abroadAdult = abroadCountryIncomeMid(m) > 0; // (v86) country income beats student 0
          if ((!isStudentRow || abroadAdult) && panelIncomeValue(m) !== null && (isEmptyModelVal(row.estimate_annual_income) || Number(row.estimate_annual_income) === 0)) {
            setReactive(vmMembers, row, 'estimate_annual_income', panelIncomeValue(m));
          }

          // Income: students earn nothing — keep it 0. (v52) The head
          // row guesses from her profession table instead of always
          // 0: a 0 only stands for a 0-value head profession — an old
          // panel always sent 0, so a 0 with an earning profession is
          // guessed (incomeGuessForHeadProfession above); the panel's
          // own value was already written by the branch above when
          // the row was empty. Otherwise guess from the profession
          // (the panel's resolved livelihood, incomeGuessForMember
          // above): a husband with no profession on file keeps the
          // old 60000 (rolled since v52), everyone else with nothing
          // known gets 0. (v48) An empty income glows red and blocks
          // the form on one variant, so a guess of 0 still lands
          // instead of empty: the site's own blank row defaults to 0
          // (createEmptyFamilyMember) and 0 passes (Number >= 0);
          // income is never summed or scored. (v52) A 0 row counts as
          // empty for the guess too — on a fresh form every row starts
          // at 0, so without this the guess would never land except
          // for a husband.
          if (isHeadRow) {
            if (isEmptyModelVal(row.estimate_annual_income) || (Number(row.estimate_annual_income) === 0 && incomeMidForHeadRecord(m) !== 0)) {
              setReactive(vmMembers, row, 'estimate_annual_income', incomeGuessForHeadRecord(m));
            }
          } else if (isStudentRow && !abroadAdult) {
            setReactive(vmMembers, row, 'estimate_annual_income', 0);
          } else if (relName === 'Husband' && !row.estimate_annual_income) {
            setReactive(vmMembers, row, 'estimate_annual_income', incomeGuessForMember(m, relName));
          } else if (isEmptyModelVal(row.estimate_annual_income) || Number(row.estimate_annual_income) === 0) {
            setReactive(vmMembers, row, 'estimate_annual_income', incomeGuessForMember(m, relName));
          }

          const dobOffset = row0IsHead ? idx : idx + 1;
          await selectDateViaVuetifyCalendar(m.dob, dobOffset);
        }
      }

      defs.branch_name_id=payload.head&&payload.head.branch_name_id; defs.branch_name=payload.head&&payload.head.branch_name; applySmartFormDefaults(vmHead, vmMembers, counts, defs, targetMemberList.length);
      syncAllGenderAndReligionSelects(headGenderId, targetMemberList, row0IsHead, familyReligionId, isVerificationPage, vmMembers && vmMembers.familyMembers, headTarget);

      // NEW: fill the dropdowns/radios the old injector skipped (livelihood,
      // literacy, education, marital, health, disability type, SSNP/DSS
      // radios, head education/profession/marital, address cascade).
      // First pass now (empty-only on a refill, so hand corrections
      // survive a second click); a second empty-only pass after a
      // short delay catches selects that render late (disability
      // type, cascaded union/ward lists).
      // Head corrections (v25): the panel records the head fields the
      // user changed on the card after a fill. They must overwrite the
      // form's current values, so the fast path is skipped and the
      // sync passes get a force set for exactly those fields. The
      // corrected values are also merged into head_options so the
      // head block reads them as overrides even if the panel's copy
      // is stale. Everything else stays empty-only.
      const correctionsHeadRaw = (payload.corrections && payload.corrections.head) || null;
      const correctionsHead = fcHalForm ? fcFilterHalnagadHeadCorrections(correctionsHeadRaw,payload) : correctionsHeadRaw;
      const correctionSets = headCorrectionSets(correctionsHead);
      // (v53) Member corrections: the panel records the member option
      // fields the user changed on the cards, keyed by NID/BRN. They
      // force the option sync for exactly those rows and fields, and
      // they skip the fast path — like head corrections, a correction
      // always runs the passes.
      const memberSets = memberCorrectionSets((payload.corrections && payload.corrections.members) || null, targetMemberList);
      correctionSets.memberByIdx = memberSets.byIdx;
      correctionSets.memberNameByIdx = memberSets.nameByIdx;
      correctionSets.count += memberSets.count;
      const forcePmt = {
        qids: correctionSets.pmtQids,
        headEduId: (correctionsHead && correctionsHead.education_status_id !== undefined && correctionsHead.education_status_id !== null)
          ? Number(correctionsHead.education_status_id) : null,
      };
      // Program field 96 (DSS) is derived from the members' DSS radios
      // (v26) — it always wins over a stale value, so it is always forced.
      forcePmt.qids.add(96);
      // MFS (v4.9.49): a panel MFS pick (program_fields['138']) always
      // wins over a stale value, like program 96 — a changed pick
      // applies on a re-fill instead of staying stuck on the old one.
      if (defs && defs.program_fields && defs.program_fields['138'] !== undefined && defs.program_fields['138'] !== null) forcePmt.qids.add(138);
      // (v53) correctionSets.count now also counts member corrections,
      // so it no longer implies a head correction exists — guard the
      // head merge, or a member-only correction crashes here.
      if (correctionSets.count && correctionsHead) {
        defs.head_options = defs.head_options || {};
        if (correctionsHead.education_status_id !== undefined && correctionsHead.education_status_id !== null) defs.head_options.education_status = Number(correctionsHead.education_status_id);
        if (correctionsHead.profession !== undefined && correctionsHead.profession !== null) defs.head_options.profession = Number(correctionsHead.profession);
        if (correctionsHead.marital_status !== undefined && correctionsHead.marital_status !== null) defs.head_options.marital_status = Number(correctionsHead.marital_status);
      }
      // (v62) Name corrections: write the recorded corrected names
      // onto the form now — the model fill above skips locked names,
      // so without this a corrected name never lands. Runs on every
      // fill that carries one, fast path or not (the count already
      // skips the fast path, so the passes below run too).
      applyNameCorrections(correctionSets.name, memberSets.nameByIdx, vmHead, vmMembers, headTarget, targetMemberList,
        { halnagadPersonalMobileOnly: fcHalForm });
      // Fast path: if the form already holds this payload
      // completely, skip the passes and their waits — a re-click
      // returns in under a second instead of re-driving every
      // filled field. Watchers still start below, so a late site
      // rebuild that wipes a value is still covered. A correction
      // always runs the passes: the fast path would skip the
      // overwrite the user just asked for.
      // (v106) Changed panel data never fast-path skips: corrections
      // count, and a payload that differs from the form (cash, head
      // text, member income/flags) also runs the passes.
      let payloadDiffers = false;
      try {
        const cashRows = (allVms || []).find((v) => v && Array.isArray(v.cashUsageRows));
        if (cashRows && Array.isArray(payload.cash_usages)) {
          for (const u of payload.cash_usages) {
            const row = cashRows.cashUsageRows.find((r) => Number(r.lookup_id) === Number(u.lookup_id));
            if (row && Number(row.amount || 0) !== Number(u.amount || 0)) payloadDiffers = true;
          }
        }
        if (headTarget && payload.head) {
          for (const k of ['email', 'account_name', 'account_number', 'spouse_name_bn', 'spouse_name_en', 'identification_mark']) {
            if (payload.head[k] && String(headTarget[k] ?? '') !== String(payload.head[k]).trim()) payloadDiffers = true;
          }
        }
      } catch (_) {}
      const alreadyFilled = isRefill && allRowsMatched && isFormFullyFilled(vmHead, vmMembers, allVms, headTarget, targetMemberList, counts, defs) && correctionSets.count === 0 && !benefitDiffers && !mfsDiffers && !payloadDiffers;
      let optionUnfilled = [];
      const gridCheckNotes = [];
      const routeAbort1 = fcRouteAbort();
      if (routeAbort1) {
        window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail: routeAbort1 }));
        return routeAbort1;
      }
      if (alreadyFilled && halNeedsAddress) { try {
        syncSameAsPermanent(allVms, payload, { explicit: true });
        if (panelAddressSame(payload)) await fcWaitAddressCascadeSettle(getVueNodes().allVms, payload);
      } catch (_) {} }
      if (!alreadyFilled) try {
        await new Promise(r => setTimeout(r, isRefill ? 50 : 250));
        if (fcSeqStopped(seqOpts)) return seqStoppedDetail();
        const memberRows = (vmMembers && Array.isArray(vmMembers.familyMembers)) ? vmMembers.familyMembers : [];
        optionUnfilled = halNeedsOptionSync
          ? await syncOptionSelects(vmHead, vmMembers, memberRows, targetMemberList, headTarget, payload.head || null, defs, isRefill, correctionSets)
          : [];
        { const ra = fcRouteAbort(); if (ra) { window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail: ra })); return ra; } }
        if (fcSeqStopped(seqOpts)) return seqStoppedDetail();
        await new Promise(r => setTimeout(r, isRefill ? 150 : 900));
        const lateUnfilled = halNeedsOptionSync
          ? await syncOptionSelects(vmHead, vmMembers, memberRows, targetMemberList, headTarget, payload.head || null, defs, true, correctionSets, null, { background: true })
          : [];
        { const ra = fcRouteAbort(); if (ra) { window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail: ra })); return ra; } }
        optionUnfilled = [...new Set([...optionUnfilled, ...lateUnfilled])];
        // PMT + program additional fields (counts, location, age/education
        // bands). Runs after the option sync so head/spouse education ids
        // are already in the models for the PMT band mapping. A third
        // late pass covers PMT/program data that loads after the form.
        // (v118) One-click completion INSIDE the click (no normal
        // watcher): explicit passes (never background, so forced
        // DSS 96 / MFS 138 keep their force) repeat with fresh Vue
        // scans until the Programme tab verifies exact in every
        // snake+camel array and PMT/options report nothing missing,
        // two clean programme verifies ~500ms apart, or a bounded
        // deadline. A late site rebuild that wipes programme picks
        // is re-filled here instead of needing a second click.
        // Unchanged missing fingerprint three passes running stops
        // early (e.g. Q22 ambiguous manual pick) with honest notes.
        let dynRes = halNeedsDynamic
          ? await syncDynamicSections(vmHead, allVms, headTarget, memberRows, targetMemberList, payload.head || null, counts, defs, false, forcePmt)
          : { unfilled: [], gridNotes: [], progMissing: [] };
        { const ra = fcRouteAbort(); if (ra) { window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail: ra })); return ra; } }
        let dynUnfilledAll = [...(dynRes.unfilled || [])];
        gridCheckNotes.push(...(dynRes.gridNotes || []));
        {
          const dynDeadline = Date.now() + 9000;
          const dynDelays = [500, 700, 1200, 2000, 2500];
          let cleanStreak = (dynRes.progMissing && dynRes.progMissing.length) ? 0 : 1;
          let lastFingerprint = '';
          let sameFingerprint = 0;
          for (let pass = 0; halNeedsDynamic && pass < dynDelays.length; pass++) {
            const progMissingNow = dynRes.progMissing || [];
            const needMore = progMissingNow.length > 0
              || (dynRes.unfilled && dynRes.unfilled.length > 0)
              || cleanStreak < 2;
            if (!needMore) break;
            if (Date.now() >= dynDeadline) break;
            await new Promise(r => setTimeout(r, dynDelays[pass]));
            let vh2 = vmHead, vms2 = allVms, ht2 = headTarget, rows2 = memberRows;
            try {
              const fresh2 = getVueNodes();
              if (fresh2.vmHead) vh2 = fresh2.vmHead;
              if (fresh2.allVms && fresh2.allVms.length) vms2 = fresh2.allVms;
              ht2 = getHeadTargetObj(vh2) || headTarget;
              const vmM2 = fresh2.vmMembers || vmMembers;
              if (vmM2 && Array.isArray(vmM2.familyMembers) && vmM2.familyMembers.length) rows2 = vmM2.familyMembers;
            } catch (_) {}
            dynRes = await syncDynamicSections(vh2, vms2, ht2, rows2, targetMemberList, payload.head || null, counts, defs, true, forcePmt, { waitMs: 400 });
            { const ra = fcRouteAbort(); if (ra) { window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail: ra })); return ra; } }
            dynUnfilledAll.push(...(dynRes.unfilled || []));
            gridCheckNotes.push(...(dynRes.gridNotes || []));
            try { syncSingleBranch(vh2, ht2, branchDesiredFromPayload(payload.head)); } catch (_) {}
            const fingerprint = JSON.stringify([dynRes.progMissing || [], dynRes.unfilled || []]);
            if (fingerprint === lastFingerprint) sameFingerprint++;
            else { lastFingerprint = fingerprint; sameFingerprint = 0; }
            cleanStreak = (dynRes.progMissing && dynRes.progMissing.length) ? 0 : cleanStreak + 1;
            if (sameFingerprint >= 2 && cleanStreak < 2) break;
          }
          if (dynRes.progMissing && dynRes.progMissing.length) {
            optionUnfilled.push('Programme tab not ready: fields '
              + dynRes.progMissing.join(', ') + ' could not be verified');
          }
        }
        optionUnfilled = [...new Set([...optionUnfilled, ...(dynRes.unfilled || [])])];
        // Cash usage (2500 Tk distribution, v27): fill the amounts the
        // panel sent, after the PMT/program passes.
        if (halNeedsCash) { try { cashUsage = syncCashUsage(vmHead, allVms, payload); } catch (_) {} }
        // Bank branch: re-apply the single-option pick late, after the
        // site's payment-processors reload has had a chance to null it.
        if (halNeedsBranch) try {
          const branchRes = await ensureBranchInClick(vmHead, allVms, headTarget, payload.head,
            { stopToken: seqOpts.stopToken, stopCheck: () => fcSeqStopped(seqOpts) });
          { const ra = fcRouteAbort(); if (ra) { window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail: ra })); return ra; } }
          if (branchRes.needed && !branchRes.filled) {
            optionUnfilled.push('Bank branch (no unique branch matched panel/address data)');
          }
        } catch (_) {}
        // Same-address checkbox: copy the permanent address into the
        // collection address once the permanent fields are filled.
        if (halNeedsAddress) try {
          syncSameAsPermanent(allVms, payload, { explicit: true });
          if (panelAddressSame(payload)) {
            let cascadeOk = await fcWaitAddressCascadeSettle(getVueNodes().allVms, payload);
            if (!cascadeOk || syncSameAsPermanent.needsRetry) {
              await new Promise(r => setTimeout(r, 600));
              const freshSame = getVueNodes();
              syncSameAsPermanent(freshSame.allVms && freshSame.allVms.length ? freshSame.allVms : allVms, payload, { explicit: true });
              cascadeOk = await fcWaitAddressCascadeSettle(getVueNodes().allVms, payload);
            }
            if (!cascadeOk) optionUnfilled.push('Same-address tick could not be verified');
          }
        } catch (_) {}
      } catch (e) {
        optionUnfilled.push('option sync error: ' + e.message);
      }

      // (v121) Normal form: bounded scoped watchers for bank
      // branch + Programme info only (photo guard arms inside
      // uploadPulledPhotos below). Manual non-blank different
      // values stand; no other normal background watcher.
      // Halnagad: Next/Save reloads from the server and wipes
      // unsaved tabs, so its safer blank-only watcher remains.
      const routeAbort2 = fcRouteAbort();
      if (routeAbort2) {
        window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail: routeAbort2 }));
        return routeAbort2;
      }
      const finalMemberRows = (vmMembers && Array.isArray(vmMembers.familyMembers)) ? vmMembers.familyMembers : [];
      const isHalnagadForm = isHalnagadUpdatePath()
        || (allVms || []).some((v) => isHalnagadUpdateVm(v));
      // (v132) A normal fill that raced SPA navigation into
      // halnagad arms NOTHING here; only the explicit halnagad
      // sequence (inner runs) arms halnagad watchers.
      if (!isHalnagadForm && !seqOpts.inner) {
        try { watchNormalBankProgramme(vmHead, allVms, vmMembers, headTarget, finalMemberRows, targetMemberList, payload.head || null, counts, defs, payload.head || null); } catch (_) {}
      }
      if (isHalnagadForm && seqOpts.inner && seqOpts.armWatchers) {
        try { watchSingleBranch(branchDesiredFromPayload(payload.head), vmHead, allVms, vmMembers); } catch (_) {}
        try { watchDynamicSections(vmHead, allVms, headTarget, finalMemberRows, targetMemberList, payload.head || null, counts, defs, forcePmt); } catch (_) {}
        try { watchOptionSelects(vmHead, vmMembers, finalMemberRows, targetMemberList, headTarget, payload.head || null, defs, correctionSets); } catch (_) {}
        try { watchHalnagadUpdate(payload, targetMemberList, defs, correctionSets, counts, forcePmt); } catch (_) {}
      }

      // Spouse name (shows only when head marital status = Married): fill
      // from the Husband/Wife member when one is in the household.
      try {
        const spouse = fcHalForm ? fcHalnagadHusband(payload)
          : (payload.family_members || []).find(mm => mm.relation === 'Husband' || mm.relation === 'Wife');
        const maritalVal = headTarget ? (headTarget.marital_status ?? headTarget.maritalStatus) : undefined;
        if (spouse && headTarget && maritalVal !== undefined && maritalVal !== null && maritalVal !== ''
            && (!fcHalForm || (fcIsMarriedSelected(vmHead, allVms)
              && vmHead && headTarget === vmHead.form))) {
          if ('spouse_name_bn' in headTarget || 'spouse_name_en' in headTarget) {
            // (v47) Same blank guard: a blank spouse name must not
            // wipe the one on the form.
            if (hasTextVal(spouse.name_bn)) setReactive(vmHead, headTarget, 'spouse_name_bn', spouse.name_bn);
            if (hasTextVal(spouse.name_en)) setReactive(vmHead, headTarget, 'spouse_name_en', spouse.name_en);
          }
          document.querySelectorAll('.v-input, .form-group').forEach(wrap => {
            if (wrap.closest('#fc-floating-root')) return;
            const lbl = getControlLabel(wrap);
            if (!/স্বামী|স্ত্রীর নাম|spouse/i.test(lbl)) return;
            const inp = wrap.querySelector('input[type="text"], input:not([type])');
            if (!inp || inp.disabled || inp.readOnly) return;
            const isBn = /বাংলা|bangla|_bn|\(bn\)/i.test(lbl);
            const spouseVal = isBn ? spouse.name_bn : spouse.name_en;
            if (!hasTextVal(spouseVal)) return;
            setNativeInputValue(inp, spouseVal, wrap.__vue__, isBn ? headTarget.spouse_name_bn : headTarget.spouse_name_en);
          });
        }
      } catch (_) {}

      if (vmHead && typeof vmHead.$forceUpdate === 'function') vmHead.$forceUpdate();
      if (vmMembers && typeof vmMembers.$forceUpdate === 'function') vmMembers.$forceUpdate();

      // (v41) Upload the panel's pulled draft photos (from a Pull or
      // an imported JSON export) to the form, through the site's own
      // upload — after the field passes, so the photo tab's component
      // is mounted. Runs on the already-filled fast path too: the
      // skip logic then sees the stored paths and uploads nothing.
      // A photo failure never fails the fill itself.
      let photoResults = null;
      if (!seqOpts.inner && fcOnHalnagadForm(allVms)) {
        photoResults = { attempted: 0, uploaded: 0, skipped: 0, failed: [], slots: [], deferred: true,
          note: 'Form changed to halnagad — photos wait for halnagad Auto-Fill.' };
      } else if (seqOpts.inner && fcHalForm
          && fcNormalizeHalnagadTabKey(seqOpts.tabKey) !== 'image') {
        // Halnagad photo writes ONLY on the image tab. Staging a
        // preview on another tab is wiped by that tab's save+/show
        // (payload excludes photos) and falsely looked uploaded.
        photoResults = { attempted: 0, uploaded: 0, staged: 0, skipped: 0,
          failed: [], slots: [], deferred: true,
          note: 'Photos wait for the halnagad image tab.' };
      } else if (seqOpts.requestModelOnly) {
        photoResults = { attempted: 0, uploaded: 0, skipped: 0, failed: [], slots: [], deferred: true,
          note: 'Request mode: photos upload by request after module save starts.' };
      } else {
        try { photoResults = await uploadPulledPhotos(payload, vmHead, allVms); } catch (_) { photoResults = null; }
      }
      const photoNote = autofillPhotoNote(photoResults);

      const unfilledNote = optionUnfilled.length
        ? ` Needs manual selection: ${optionUnfilled.join('; ')}.`
        : '';
      const gridNote = gridCheckNotes.length
        ? ` Grid check: ${[...new Set(gridCheckNotes)].join('; ')}.`
        : '';
      const halnagadNote = (benefits && benefits.halnagad && benefits.halnagad.program)
        ? (benefits.halnagad.isBeneficiary
            ? ((benefits.byIdx[benefits.headIdx ?? 0] && benefits.byIdx[benefits.headIdx ?? 0].ssnpProvided && benefits.byIdx[benefits.headIdx ?? 0].ssnp === 0)
              ? ` Other programme: ${benefits.halnagad.program} (receiving${benefits.halnagad.statusLabel ? ' — ' + benefits.halnagad.statusLabel : ''}) — SSNP hand-set No kept.`
              : ` Other programme: ${benefits.halnagad.program} (receiving${benefits.halnagad.statusLabel ? ' — ' + benefits.halnagad.statusLabel : ''}) — SSNP Yes${benefits.halnagad.cardId ? `, card ${benefits.halnagad.cardId}` : ''}.`)
            : ` Other programme: ${benefits.halnagad.program}${benefits.halnagad.statusLabel ? ' — ' + benefits.halnagad.statusLabel : ''} (not receiving) — SSNP No, DSS No.`)
        : '';
      const reorderNote = rowsReordered ? ' Head changed — member rows reordered to match.' : '';
      if (cashUsage.effectiveTotal === undefined) {
        try {
          const eff = effectiveCashUsage(vmHead, allVms, payload);
          cashUsage = { ...cashUsage, effectiveTotal: eff.effectiveTotal, cashVerified: eff.cashVerified };
        } catch (_) { cashUsage = { ...cashUsage, effectiveTotal: null, cashVerified: false }; }
      }
      const landing0=correctionLanding(correctionsHead, memberSets, headTarget, finalMemberRows, targetMemberList);
      const consentExtras={optionUnfilled,landingPending:landing0.pending,photoResults,cashUsage};
      // (v132) No consent evaluation/removal/status on halnagad
      // until the explicit sequence's final tab; inner non-final
      // tabs do not touch consent at all.
      const routeFlipped = !seqOpts.inner && fcOnHalnagadForm(allVms);
      // Halnagad consent manual only: never evaluate/tick/untick.
      const consentEvaluate = !seqOpts.inner && !fcHalForm && !routeFlipped;
      const consentMissing = consentEvaluate
        ? consentMissingFields(vmHead,vmMembers,allVms,headTarget,targetMemberList,counts,defs,consentExtras) : [];
      // (v141) Partial normal flow: consent is never
      // ticked/removed before Verify. Keep the context so
      // post-Verify photo proof re-evaluates and ticks then.
      const preVerifyConsent = consentEvaluate
        && !fcStrictVerified(fcPayloadHeadId(payload), allVms);
      if (preVerifyConsent
          && !consentMissing.some((x) => /pending NID verification/i.test(x))) {
        consentMissing.push('NID verification pending');
      }
      const consentWant = consentEvaluate && !preVerifyConsent
        && consentMissing.length === 0;
      if (consentEvaluate) {
        const pendingPhoto = !!(photoResults && (photoResults.pendingVerification || photoResults.deferred));
        consentContext = { targetMemberList, counts, defs, extras: consentExtras, at: Date.now(),
          expiresAt: Date.now() + ((pendingPhoto || preVerifyConsent) ? 1800000 : 600000),
          headId: fcPayloadHeadId(payload),
          binding: fcFormBinding(payload,'normal',allVms),
          skippedTabs: [],
          kind: 'normal' };
        fcActiveWatcherBinding = consentContext.binding;
        if (!preVerifyConsent) {
          applyConsentValue(vmHead,allVms,headTarget,consentWant);
          if (consentWant) consentManualUntick = false;
        }
      }
      const consentNote=(fcHalForm||seqOpts.inner)?' Consent: manual only on halnagad.':(preVerifyConsent?' Consent: pending NID verification — will evaluate after Verify and photo upload.':(consentWant?' Consent tick: auto-ticked (form complete).':(' Consent tick removed — missing: '+consentMissing.join('; ')+'.'))); const cashNote = (cashUsage.filled ? ` Cash usage: ${cashUsage.total} Tk across ${cashUsage.filled} categor${cashUsage.filled === 1 ? 'y' : 'ies'}.` : '')+((cashUsage.warnings&&cashUsage.warnings.length)?' '+cashUsage.warnings.join('; ')+'.':'');
      // (v60) Correction landing: a correction counts as applied only
      // when the form actually holds the corrected value afterwards
      // (head form AND head/member row). The panel clears only the
      // landed ones; a pending correction survives for the next
      // Auto-Fill instead of being consumed by a fill that merely ran.
      const landing = landing0;
      const pendingNote = landing.pending.length
        ? ` Corrections pending (not landed yet — they will be retried on the next Auto-Fill): ${landing.pending.join('; ')}.`
        : '';
      const resultDetail = {
          version: FC_INJECT_VERSION,
          success: true,
          correctionsApplied: landing.landed.length,
          correctionsLanded: landing.landed,
          correctionsPending: landing.pending,
          correctionsStale: landing.stale,
          halnagad: benefits ? benefits.halnagad : null,
          optionUnfilled,
          rowsReordered,
          cashUsage,
          photos: photoResults,
          consent: (fcHalForm||seqOpts.inner)?'manual':(preVerifyConsent?'pending-verification':(consentWant?'ticked':'blocked')),
          consentMissing,
          message: alreadyFilled
            ? `Already filled — nothing needed. ${counts.totalMembers} member(s) [Male: ${counts.maleCount}, Female: ${counts.femaleCount}, Child: ${counts.childrenUnder18}].${memberRowNote}${halnagadNote}${photoNote}${consentNote}`
            : `Auto-filled ${counts.totalMembers} member(s) [Male: ${counts.maleCount}, Female: ${counts.femaleCount}, Child: ${counts.childrenUnder18}] + Islam & Post Code.${memberRowNote}${unfilledNote}${gridNote}${halnagadNote}${reorderNote}${cashNote}${photoNote}${pendingNote}${consentNote}`
      };
      if (!seqOpts.inner && fillGeneration === autofillGeneration) window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail: resultDetail }));
      return resultDetail;
    } catch (err) {
      const errDetail = { version: FC_INJECT_VERSION, success: false, message: `Autofill error: ${err.message}` };
      if (!seqOpts.inner && fillGeneration === autofillGeneration) window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail: errDetail }));
      return errDetail;
    } finally {
      if (!seqOpts.inner && fillGeneration === autofillGeneration) autofillInFlight = false;
    }
  }


  // (v128) Halnagad sequential machine + popup Yes auto-click.
  // Save posts ONLY the current tab, then /show rebuilds the whole
  // form from the server draft — filling all tabs first loses the
  // unsaved ones. So: fill -> website Next/save -> wait save+show
  // hydration -> verify tab advanced -> refill next tab. Real-time
  // visible tab movement; never auto-submit.
  let halnagadSeqActive = false;
  let halnagadSeqStop = false;
  let seqStopExplicit = false;
  let suppressFallbackRefill = false;
  const halnagadVerifiedSavedTabs = new Set();
  // (v137) Persistent resume. Verified-saved tabs survive
  // reload / injector replacement / draft reopen, bound to
  // identity + draft/token. A different identity or draft
  // never inherits another draft's saved tabs.
  let fcHalnagadResumeBinding = null;
  function fcHalnagadDraftTabKeys(vm) {
    const out = [];
    const add = (k) => {
      const key = fcNormalizeHalnagadTabKey(k);
      if (key && !out.includes(key)) out.push(key);
    };
    const walk = (v, depth) => {
      if (!v || depth > 3) return;
      if (typeof v === 'string') {
        v.split(/[,\s|]+/).forEach(add); return;
      }
      if (Array.isArray(v)) {
        for (const e of v) {
          if (typeof e === 'string') add(e);
          else if (e && typeof e === 'object') {
            add(e.key || e.save_tab || e.tab || e.name || e.id);
            if (e.saved || e.completed || e.done) add(e.key || e.save_tab);
          }
        }
        return;
      }
      if (typeof v === 'object') {
        for (const [k, val] of Object.entries(v)) {
          if (val === false || val === null || val === undefined) continue;
          add(k);
        }
      }
    };
    walk(vm && vm.draftTabs, 0);
    walk(vm && vm.draft_tabs, 0);
    walk(vm && vm.savedTabs, 0);
    walk(vm && vm.completedTabs, 0);
    if (vm && (vm.lastSavedTab || vm.last_saved_tab)) {
      add(vm.lastSavedTab || vm.last_saved_tab);
    }
    return out;
  }
  function fcHalnagadResumeBindingFor(vm, expectedId) {
    const route = fcRouteDraftToken();
    let draftId = route.draftId || '';
    if (!draftId && vm) {
      draftId = String(vm.editingDraftId || vm.draftApplicationBusinessId
        || vm.draft_id || vm.application_id
        || (vm.beneficiary && (vm.beneficiary.draft_id
          || vm.beneficiary.application_id)) || '');
    }
    return { id: String(expectedId || '').replace(/\D+/g, ''),
      tokenHash: route.tokenHash || '', draftId: String(draftId || '') };
  }
  function fcHalnagadResumeStore() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
    } catch (_) {}
    try {
      if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    } catch (_) {}
    return null;
  }
  function fcHalnagadResumeLoad(binding) {
    const records = [];
    try {
      if (typeof window !== 'undefined' && window.__FC_HALNAGAD_RESUME__) {
        records.push(window.__FC_HALNAGAD_RESUME__);
      }
    } catch (_) {}
    try {
      const store = fcHalnagadResumeStore();
      const raw = store && store.getItem('fc_halnagad_resume_v1');
      if (raw) records.push(JSON.parse(raw));
    } catch (_) {}
    for (const rec of records) {
      if (!rec || !Array.isArray(rec.tabs)) continue;
      if (!binding.id || !fcIdsMatch(binding.id, rec.id)) continue;
      const tokenOk = !!(binding.tokenHash && rec.tokenHash
        && binding.tokenHash === rec.tokenHash);
      const draftOk = !!(binding.draftId && rec.draftId
        && String(binding.draftId) === String(rec.draftId));
      const tokenConflict = !!(binding.tokenHash && rec.tokenHash
        && binding.tokenHash !== rec.tokenHash);
      const draftConflict = !!(binding.draftId && rec.draftId
        && String(binding.draftId) !== String(rec.draftId));
      if (tokenConflict || draftConflict) continue;
      if (!tokenOk && !draftOk) continue;
      if (Date.now() - Number(rec.at || 0) > 7 * 24 * 3600 * 1000) continue;
      return rec.tabs.map(fcNormalizeHalnagadTabKey).filter(Boolean);
    }
    return [];
  }
  function fcHalnagadResumePersist() {
    const binding = fcHalnagadResumeBinding;
    if (!binding || !binding.id) return;
    if (!binding.tokenHash && !binding.draftId) return;
    const rec = { id: binding.id, tokenHash: binding.tokenHash,
      draftId: binding.draftId, tabs: [...halnagadVerifiedSavedTabs],
      at: Date.now() };
    try { window.__FC_HALNAGAD_RESUME__ = rec; } catch (_) {}
    try {
      const store = fcHalnagadResumeStore();
      if (store) store.setItem('fc_halnagad_resume_v1', JSON.stringify(rec));
    } catch (_) {}
  }
  function fcHalnagadMarkSaved(key) {
    if (!key) return;
    halnagadVerifiedSavedTabs.add(fcNormalizeHalnagadTabKey(key));
    fcHalnagadResumePersist();
  }
  function fcHalnagadDerivedCompleted(vm, keys) {
    // Server draftTabs + reliably hydrated values. Consent is
    // never derived complete (manual only).
    const done = new Set(fcHalnagadDraftTabKeys(vm));
    const form = (vm && vm.form) || {};
    const data = (vm && vm.data) || {};
    const val = (k) => form[k] ?? data[k] ?? (vm && vm[k]);
    const has = (k) => {
      const v = val(k);
      return v !== null && v !== undefined && v !== '' && Number(v) !== 0;
    };
    const mobile = toEnDigits(String(form.mobile || data.mobile || ''))
      .replace(/\D+/g, '');
    if (/^01\d{9}$/.test(mobile)) done.add('personal_info');
    const addrKeys = ['permanent_division_id', 'permanent_district_id',
      'permanent_thana_id', 'permanent_union_id'];
    const addrKeys2 = ['division_id', 'district_id', 'thana_id', 'union_id'];
    const addrForm = (vm && vm.addressForm) || {};
    const addrHas = (ks) => ks.every((k) => {
      const v = addrForm[k] ?? form[k] ?? data[k];
      return v !== null && v !== undefined && v !== '' && Number(v) !== 0;
    });
    if (addrHas(addrKeys) && addrHas(addrKeys2)) done.add('address');
    const photoOk = (a, b) => {
      const v = (vm && (vm[a] || vm[b])) || '';
      return !!v && !isPlaceholderPhotoValue(v);
    };
    if (photoOk('imageUrl', 'imageDataUrl')
        && photoOk('signUrl', 'signatureDataUrl')
        && photoOk('houseImageUrl', 'houseDataUrl')) done.add('image');
    const required = [75, 77, 142, 96, 138, 139, 140, 141];
    for (const arr of fcHalnagadAllowanceArrays(vm)) {
      const byId = new Map(arr.map((e) => [Number(e
        && (e.allowance_program_additional_field_id ?? e.field_id ?? e.id)), e]));
      if (required.every((id) => {
        const e = byId.get(id);
        return e && e.value !== null && e.value !== undefined && e.value !== '';
      })) { done.add('family_card_info'); break; }
    }
    if (has('account_type')
        && ((has('bank_name') && has('branch_name')
            && String(val('account_number') || '').trim())
          || (has('mfs_name') && String(val('mfs_number') || '').trim()))) {
      done.add('bank_mfs_info');
    }
    const pmtArrs = [form.application_pmt, data.application_pmt,
      vm && vm.applicationPmt];
    for (const arr of pmtArrs) {
      if (Array.isArray(arr) && arr.length >= 10 && arr.every((e) => {
        const v = e && (e.sub_variables ?? e.sub_variable_ids);
        return Array.isArray(v) ? v.length > 0
          : (v !== null && v !== undefined && v !== '');
      })) { done.add('eligibility'); break; }
    }
    if (Array.isArray(vm && vm.cashUsageRows)
        && vm.cashUsageRows.some((r) => Number(r && r.amount) > 0)) {
      done.add('cash_usage');
    }
    done.delete('consent');
    // Clearly-incomplete hydrated values override a stale
    // saved marker for the tabs we can judge reliably.
    if (keys && keys.includes('image')
        && !(photoOk('imageUrl', 'imageDataUrl')
          && photoOk('signUrl', 'signatureDataUrl')
          && photoOk('houseImageUrl', 'houseDataUrl'))) {
      // Only override when draftTabs does not prove image saved
      // AND previews are placeholder/null (not yet hydrated is
      // indistinguishable, so require a draftTabs record that
      // lists other tabs — server state was actually read).
      const draftKeys = fcHalnagadDraftTabKeys(vm);
      if (draftKeys.length && !draftKeys.includes('image')) done.delete('image');
    }
    return [...done].filter((k) => !keys || keys.includes(k));
  }
  function fcHalnagadClearlyIncomplete(vm, info) {
    // Only judge when server state was read (draftTabs present)
    // or the visible tab is already past the tab in question —
    // a not-yet-hydrated blank form is not proof of incomplete.
    const keys = (info && info.keys) || [];
    const idx = info ? info.idx : -1;
    const draftKeys = fcHalnagadDraftTabKeys(vm);
    const out = [];
    const judgeable = (key) => draftKeys.length > 0
      || (keys.indexOf(key) >= 0 && idx > keys.indexOf(key));
    const photoOk = (a, b) => {
      const v = (vm && (vm[a] || vm[b])) || '';
      return !!v && !isPlaceholderPhotoValue(v);
    };
    if (keys.includes('image') && judgeable('image')
        && !draftKeys.includes('image')
        && !(photoOk('imageUrl', 'imageDataUrl')
          && photoOk('signUrl', 'signatureDataUrl')
          && photoOk('houseImageUrl', 'houseDataUrl'))) {
      out.push('image');
    }
    if (keys.includes('family_card_info') && judgeable('family_card_info')
        && !draftKeys.includes('family_card_info')) {
      const required = [75, 77, 142, 96, 138, 139, 140, 141];
      const complete = fcHalnagadAllowanceArrays(vm).some((arr) => {
        const byId = new Map(arr.map((e) => [Number(e
          && (e.allowance_program_additional_field_id ?? e.field_id ?? e.id)), e]));
        return required.every((id) => {
          const e = byId.get(id);
          return e && e.value !== null && e.value !== undefined && e.value !== '';
        });
      });
      if (!complete) out.push('family_card_info');
    }
    return out;
  }
  function halnagadVmFromNodes(n) {
    if (!n) return null;
    return (n.allVms || []).find(isHalnagadUpdateVm)
      || (isHalnagadUpdateVm(n.vmMembers) ? n.vmMembers : null)
      || (isHalnagadUpdateVm(n.vmHead) ? n.vmHead : null);
  }
  function halnagadVmNow(cachedVm, nodes) {
    try {
      // (v137) Settle polling reuses the cached VM/nodes: one
      // DOM scan at most per poll, never several full scans.
      if (cachedVm && isHalnagadUpdateVm(cachedVm)
          && (!cachedVm.$el || cachedVm.$el.isConnected !== false)) {
        return cachedVm;
      }
      const n = nodes || getCachedVueNodes();
      return halnagadVmFromNodes(n);
    } catch (_) { return null; }
  }
  function fcNormalizeHalnagadTabKey(key) {
    const k = String(key || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (['personal_info','personal','personal_information','personal_details'].includes(k)) return 'personal_info';
    if (['family_card_info','family_card','program','programme','allowance'].includes(k)) return 'family_card_info';
    if (['bank_mfs_info','bank','bank_mfs','payment'].includes(k)) return 'bank_mfs_info';
    if (['family_members','members','family'].includes(k)) return 'family_members';
    if (['cash_usage','cash'].includes(k)) return 'cash_usage';
    if (['eligibility','pmt'].includes(k)) return 'eligibility';
    return k;
  }
  function fcMirrorPmtSubVariableIds(vm) {
    try {
      const arrays = [vm && vm.form && vm.form.application_pmt,
        vm && vm.applicationPmt, vm && vm.data && vm.data.application_pmt];
      for (const arr of arrays) if (Array.isArray(arr)) for (const e of arr) {
        if (!e || !('sub_variable_ids' in e)) continue;
        const v = e.sub_variables;
        e.sub_variable_ids = Array.isArray(v) ? v.slice()
          : (v == null || v === '' ? [] : [v]);
      }
    } catch (_) {}
  }
  function halnagadTabInfo(vm) {
    const defs = (vm && Array.isArray(vm.visibleTabDefs)) ? vm.visibleTabDefs : [];
    const rawKeys = defs.map((d) => (d && (d.key || d.id || d.name)) != null ? String(d.key || d.id || d.name) : '').filter(Boolean);
    const keys = rawKeys.map(fcNormalizeHalnagadTabKey);
    let idx = -1;
    const at = vm ? vm.activeTab : null;
    if (typeof at === 'number' && keys[at] !== undefined && String(at) !== rawKeys[at]) idx = at;
    if (idx < 0 && at != null) idx = keys.indexOf(fcNormalizeHalnagadTabKey(at));
    if (idx < 0 && at != null) idx = rawKeys.indexOf(String(at));
    if (idx < 0 && vm && typeof vm.activeTabId === 'number') idx = vm.activeTabId;
    if (idx < 0) idx = 0;
    return { keys, rawKeys, idx, key: keys[idx] || ('tab ' + (idx + 1)),
      isLast: keys.length ? idx >= keys.length - 1 : /consent/i.test(String(at || '')) };
  }
  const HALNAGAD_BUSY_KEYS = ['saving', 'loading', 'processing',
    'isSaving', 'isLoading', 'imageProcessing', 'signProcessing',
    'houseProcessing', 'contactLocationLoading',
    'permanentLocationLoading', 'addressLoading', 'locationLoading',
    'suppressLocationUiHandlers'];
  function halnagadBusyFlags(vm) {
    if (!vm) return [];
    return HALNAGAD_BUSY_KEYS.filter((k) => !!vm[k]);
  }
  function halnagadBusy(vm) {
    return halnagadBusyFlags(vm).length > 0;
  }
  function fcHalnagadSaveTimeoutMs() {
    // Hard cap is 60s. A lower window value is a test-only seam
    // so the permanently-busy path can be regression-tested
    // without a real 60s wait; it can never raise the cap.
    try {
      const v = Number(window.__FC_HALNAGAD_SAVE_TIMEOUT_MS__);
      if (Number.isFinite(v) && v >= 1000 && v < 60000) return v;
    } catch (_) {}
    return 60000;
  }
  function fcHalnagadAllowanceArrays(vm) {
    const out = [];
    const seen = new Set();
    for (const arr of [vm && vm.applicationAllowanceValues,
      vm && vm.application_allowance_values,
      vm && vm.form && vm.form.application_allowance_values,
      vm && vm.data && vm.data.application_allowance_values]) {
      if (Array.isArray(arr) && !seen.has(arr)) { seen.add(arr); out.push(arr); }
    }
    return out;
  }
  function fcHalnagadProgrammeHydrated(vm, beforeRefs) {
    // Programme definitions/values merged after /show: allowance
    // array carries the family-card field ids, and either it is
    // a fresh array since the save started, draftTabs names the
    // image/family tab, or every required field already has a
    // value (0 is a real value).
    const required = [75, 77, 142, 96, 138, 139, 140, 141];
    const arrays = fcHalnagadAllowanceArrays(vm);
    let best = null;
    for (const arr of arrays) {
      const ids = new Set(arr.map((e) => Number(e
        && (e.allowance_program_additional_field_id ?? e.field_id ?? e.id))));
      const hits = required.filter((id) => ids.has(id)).length;
      if (!best || hits > best.hits) best = { arr, ids, hits };
    }
    if (!best || best.hits < 6) return false;
    const fresh = !beforeRefs || !beforeRefs.length
      || arrays.some((arr) => !beforeRefs.includes(arr));
    const draftKeys = fcHalnagadDraftTabKeys(vm);
    const draftMerged = draftKeys.includes('family_card_info');
    const allValued = required.every((id) => {
      const e = best.arr.find((x) => Number(x
        && (x.allowance_program_additional_field_id ?? x.field_id ?? x.id)) === id);
      return e && e.value !== null && e.value !== undefined && e.value !== '';
    });
    return fresh || draftMerged || allValued;
  }

  // (v138) Tab-specific hydration proof for the saving-only
  // settle grace. The website `saving` flag can stay true on
  // EVERY destination tab after postTabSave advanced the tab
  // and load()/show merged the server state (bank screenshot:
  // Sonali bank + branch filled, busy:saving, identity match,
  // keys ok, signature stable — hung because the v137 grace
  // only knew family_card_info). Proof = this tab's merged
  // values are present/stable, so remaining load() hydration
  // will not reset them again. `before` carries pre-save array
  // refs/draft keys: a fresh merged array or a newly-listed
  // saved tab also proves /show landed. Returns {ok,label,sig}
  // where sig is a compact stability signature of the proof
  // values (never the raw values).
  function fcHalnagadBeforeSnapshot(vm) {
    const pmtArrays = [];
    for (const arr of [vm && vm.form && vm.form.application_pmt,
      vm && vm.data && vm.data.application_pmt,
      vm && vm.applicationPmt]) {
      if (Array.isArray(arr) && !pmtArrays.includes(arr)) pmtArrays.push(arr);
    }
    return {
      allowanceRefs: fcHalnagadAllowanceArrays(vm),
      pmtRefs: pmtArrays,
      familyMembersRef: (vm && vm.familyMembers) || null,
      cashRowsRef: (vm && vm.cashUsageRows) || null,
      draftKeys: fcHalnagadDraftTabKeys(vm),
    };
  }
  function fcHalnagadTabHydrationProof(vm, key, before, beforeKey) {
    const form = (vm && vm.form) || {};
    const data = (vm && vm.data) || {};
    const addr = (vm && vm.addressForm) || {};
    const val = (k) => form[k] ?? data[k] ?? addr[k] ?? (vm && vm[k]);
    const has = (k) => {
      const v = val(k);
      return v !== null && v !== undefined && v !== '' && Number(v) !== 0;
    };
    const sigVal = (v) => {
      if (v === null || v === undefined || v === '') return '';
      const str = String(v);
      return str.length > 48
        ? str.length + ':' + str.slice(0, 16) + ':' + str.slice(-16)
        : str;
    };
    const draftKeys = fcHalnagadDraftTabKeys(vm);
    const beforeDraft = (before && before.draftKeys) || [];
    // Destination tab newly listed by draftTabs after the
    // save proves the /show merge landed. The previous tab
    // newly listed only proves its own POST, not that this
    // tab's values hydrated, so it is not proof here.
    const draftMerged = draftKeys.some((k) => !beforeDraft.includes(k)
      && k === key);
    let ok = false, sig = '';
    if (key === 'personal_info') {
      const mobile = toEnDigits(String(val('mobile') || ''))
        .replace(/\D+/g, '');
      ok = /^01\d{9}$/.test(mobile);
      sig = mobile;
    } else if (key === 'address') {
      // Stricter: both sides' location ids present. Location
      // cascade flags are excluded by saving-only itself.
      const sideA = ['permanent_division_id', 'permanent_district_id',
        'permanent_thana_id', 'permanent_union_id'];
      const sideB = ['division_id', 'district_id', 'thana_id', 'union_id'];
      ok = sideA.every(has) && sideB.every(has);
      sig = [...sideA, ...sideB].map((k) => sigVal(val(k))).join(',')
        + '|' + sigVal(val('permanent_ward_no')) + ','
        + sigVal(val('ward_no')) + '|' + sigVal(val('permanent_village'))
        + ',' + sigVal(val('village'));
    } else if (key === 'image') {
      // Stricter: all three server previews/paths present and
      // non-placeholder. Photo-processing flags are excluded
      // by saving-only itself.
      const slot = (preview, dataUrl, paths) => {
        for (const v of [vm && vm[preview], vm && vm[dataUrl],
          ...(paths || []).map((k) => vm && vm[k])]) {
          if (v && !isPlaceholderPhotoValue(v)) return sigVal(v);
        }
        return '';
      };
      const parts = [
        slot('imageUrl', 'imageDataUrl',
          ['draftStoredImagePath', 'storedImagePath']),
        slot('signUrl', 'signatureDataUrl',
          ['draftStoredSignaturePath', 'storedSignaturePath']),
        slot('houseImageUrl', 'houseDataUrl',
          ['draftStoredHouseImagePath', 'storedHouseImagePath']),
      ];
      ok = parts.every(Boolean);
      sig = parts.join('|');
    } else if (key === 'family_card_info') {
      ok = fcHalnagadProgrammeHydrated(vm,
        (before && before.allowanceRefs) || []);
      const required = [75, 77, 142, 96, 138, 139, 140, 141];
      sig = fcHalnagadAllowanceArrays(vm).map((arr) => required.map((id) => {
        const e = arr.find((x) => Number(x
          && (x.allowance_program_additional_field_id ?? x.field_id ?? x.id)) === id);
        return e ? sigVal(e.value) : '';
      }).join(',')).join('|');
    } else if (key === 'bank_mfs_info') {
      const type = Number(val('account_type'));
      const bankOk = has('bank_name') && has('branch_name');
      const mfsOk = has('mfs_name');
      ok = type === 2 ? mfsOk : (type === 1 ? bankOk : (bankOk || mfsOk));
      sig = [sigVal(val('account_type')), sigVal(val('bank_name')),
        sigVal(val('branch_name')), sigVal(val('mfs_name')),
        sigVal(val('account_number')) ? 'acct' : '',
        sigVal(val('mfs_number')) ? 'mfsnum' : ''].join(',');
    } else if (key === 'eligibility') {
      const arrays = [];
      for (const arr of [form.application_pmt, data.application_pmt,
        vm && vm.applicationPmt]) {
        if (Array.isArray(arr) && !arrays.includes(arr)) arrays.push(arr);
      }
      const beforeRefs = (before && before.pmtRefs) || [];
      for (const arr of arrays) {
        if (arr.length < 10) continue;
        const answered = arr.filter((e) => {
          const v = e && (e.sub_variables ?? e.sub_variable_ids);
          return Array.isArray(v) ? v.length > 0
            : (v !== null && v !== undefined && v !== '');
        }).length;
        const fresh = beforeRefs.length > 0 && !beforeRefs.includes(arr);
        if (fresh || answered > 0) ok = true;
        sig += arr.length + ':' + answered + ';';
      }
    } else if (key === 'family_members') {
      const rows = Array.isArray(vm && vm.familyMembers)
        ? vm.familyMembers : [];
      const head = rows[0] || {};
      const headKnown = !!(head.verification_number || head.nid
        || head.brn_id || head.name_en || head.name_bn);
      const fresh = !!(before && before.familyMembersRef
        && rows !== before.familyMembersRef);
      ok = rows.length > 0 && headKnown && (fresh || draftMerged
        || rows.some((r) => r && (r.name_en || r.name_bn)
          && (r.relationship_id || r.relation_id)));
      sig = rows.length + ':' + rows.map((r) => sigVal(r
        && (r.verification_number || r.nid || r.brn_id || r.name_en)))
        .join(',');
    } else if (key === 'cash_usage') {
      const rows = Array.isArray(vm && vm.cashUsageRows)
        ? vm.cashUsageRows : [];
      const fresh = !!(before && before.cashRowsRef
        && rows !== before.cashRowsRef);
      ok = rows.length > 0 && (fresh || draftMerged
        || rows.some((r) => Number(r && r.amount) > 0));
      sig = rows.map((r) => sigVal(r && r.lookup_id) + '='
        + sigVal(r && r.amount)).join(',');
    } else if (key === 'nominee') {
      const keys = ['nominee_bn', 'nominee_en', 'nominee_name_bn',
        'nominee_name_en', 'nominee_verification_number',
        'nominee_date_of_birth', 'nominee_address',
        'nominee_relation_with_beneficiary', 'nominee_nationality',
        'is_nominnee_optional', 'is_nominee_optional'];
      const present = keys.filter((k) => k in form || k in data
        || (vm && k in vm));
      ok = present.length > 0 && (draftMerged
        || present.some((k) => {
          const v = val(k);
          return v !== null && v !== undefined && v !== '';
        }));
      sig = present.map((k) => k + '=' + sigVal(val(k))).join(',');
    } else if (key === 'consent') {
      // Hydration proof only — consent itself stays manual.
      ok = (vm && 'isDeclarationConsented' in vm)
        || 'is_declaration_consented' in data
        || 'is_declaration_consented' in form;
      sig = sigVal(vm && vm.isDeclarationConsented) + ','
        + sigVal(data.is_declaration_consented);
    }
    if (!ok && draftMerged && key !== 'image' && key !== 'address') {
      ok = true;
    }
    return { ok, label: ok ? key : 'pending', sig: key + ':' + sig };
  }
  function fcHalnagadKeysState(beforeKeys, info) {
    const before = (beforeKeys || []).filter(Boolean);
    const now = (info && info.keys) || [];
    if (!before.length) return { ok: true, label: 'ok' };
    const strip = (ks) => ks.filter((k) => k !== 'nominee').join(',');
    if (strip(before) === strip(now)) {
      return { ok: true,
        label: before.join(',') === now.join(',') ? 'ok' : 'conditional-ok' };
    }
    // Conditional tabs other than nominee may appear/disappear
    // during hydration; accept once the current tab itself is a
    // known tab and the key list is stable (caller checks).
    return { ok: false, label: 'changed' };
  }
  function fcHalnagadCoreSignature(vm, info, live) {
    const prog = vm && (vm.halnagadCurrentProgram || vm.currentProgram);
    const photo = (v) => (v && !isPlaceholderPhotoValue(v)) ? '1' : '0';
    return [
      (live && live.status) || '', (live && live.ids || []).join(','),
      (info && info.key) || '', ((info && info.keys) || []).join(','),
      prog ? String(prog.id || prog.name_en || prog.name_bn || prog.name || '') : '',
      String((vm && (vm.halnagadMigrateSource || vm.migrateSource)) || ''),
      Array.isArray(vm && vm.familyMembers) ? vm.familyMembers.length : 0,
      photo(vm && (vm.imageUrl || vm.imageDataUrl)),
      photo(vm && (vm.signUrl || vm.signatureDataUrl)),
      photo(vm && (vm.houseImageUrl || vm.houseDataUrl)),
      fcHalnagadAllowanceArrays(vm).map((a) => a.length).join(','),
    ].join('|');
  }
  function halnagadSettleSignature(vm, expectedId, nodes, info, live) {
    const liveState = live || fcLiveIdentityState(
      (nodes || getCachedVueNodes()).allVms, expectedId);
    return fcHalnagadCoreSignature(vm, info || halnagadTabInfo(vm), liveState);
  }
  async function waitHalnagadSettle(beforeKey, timeoutMs, opts) {
    const o = opts || {};
    const t0 = Date.now();
    let stable = 0, sawBusy = false, quietSince = 0, missingSince = 0;
    let lastSig = '', lastCore = '', coreStable = 0, churnSince = 0;
    let mismatchPolls = 0, lastVm = null, lastDiag = '';
    let lastProofSig = '', proofStable = 0, proofStableSince = 0;
    let coreStableSince = 0;
    const graceMs = fcTimeoutMs('__FC_HALNAGAD_SETTLE_GRACE_MS__', 2500, 300);
    const longStableMs = fcTimeoutMs(
      '__FC_HALNAGAD_SETTLE_LONG_STABLE_MS__', 5000, 300);
    while (Date.now() - t0 < (timeoutMs || 60000)) {
      if (seqStopExplicit || halnagadSeqStop) return { ok: false, reason: 'stopped by user' };
      if (!fcInjectorAlive()) return { ok: false, reason: 'injector replaced' };
      const nodes = getCachedVueNodes();
      const vm = halnagadVmNow(lastVm, nodes);
      if (!isHalnagadUpdatePath() && !vm) {
        if (!missingSince) missingSince = Date.now();
        if (Date.now() - missingSince > 3000) return { ok: false, reason: 'left halnagad form during save' };
      }
      if (vm) {
        missingSince = 0; lastVm = vm;
        const info = halnagadTabInfo(vm);
        const live = fcLiveIdentityState(nodes.allVms, o.expectedId);
        const identityOk = !o.expectedId || live.matched;
        if (o.expectedId && live.status === 'mismatch') {
          if (++mismatchPolls >= 2) {
            return { ok: false, vm, info,
              reason: 'identity mismatch: live halnagad form is a different person' };
          }
        } else mismatchPolls = 0;
        const busy = halnagadBusyFlags(vm);
        const keys = fcHalnagadKeysState(o.beforeKeys, info);
        const core = fcHalnagadCoreSignature(vm, info, live);
        if (core === lastCore) coreStable++;
        else { coreStable = 1; coreStableSince = Date.now(); }
        lastCore = core;
        const proof = fcHalnagadTabHydrationProof(vm, info.key, null, beforeKey);
        if (proof.sig === lastProofSig) proofStable++;
        else {
          proofStable = 1; proofStableSince = Date.now();
          lastProofSig = proof.sig;
        }
        const sig = core + '|' + busy.join(',');
        if (Date.now() - t0 > 2500) {
          const diag = 'Halnagad: reloading ' + info.key
            + ' — busy:' + (busy.join(',') || 'none')
            + '; identity:' + (o.expectedId ? live.status : 'n/a')
            + '; keys:' + keys.label
            + '; signature:' + (coreStable >= 2 ? 'stable' : 'churning')
            + '; proof:' + proof.label + '…';
          if (diag !== lastDiag) { lastDiag = diag; seqStatusPill(diag); }
        }
        // (v138) Same saving-only grace for the final/consent
        // settle wait: only saving/isSaving busy, identity/keys
        // ok, core+proof stable, bounded grace (proof) or
        // long-stable (no proof). Consent stays manual.
        const savingOnly = busy.length > 0
          && busy.every((k) => k === 'saving' || k === 'isSaving');
        const tabOkGrace = o.allowSameTab ? true : info.key !== beforeKey;
        if (savingOnly && tabOkGrace && identityOk
            && (keys.ok || coreStable >= 2)
            && coreStable >= 2 && proofStable >= 2) {
          const stableMs = Date.now()
            - Math.max(coreStableSince, proofStableSince);
          if ((proof.ok && Date.now() - t0 > graceMs)
              || (!proof.ok && stableMs > longStableMs)) {
            return { ok: true, vm, info, signature: sig,
              savingOnlyGrace: true, graceTab: info.key,
              hydrationProof: proof.ok ? proof.label : 'long-stable' };
          }
        }
        if (busy.length) { sawBusy = true; stable = 0; quietSince = 0; lastSig = ''; }
        else {
          const tabOk = o.allowSameTab ? true : info.key !== beforeKey;
          const keysOk = keys.ok || coreStable >= 2;
          if (identityOk && tabOk && keysOk && sig === lastSig) stable++;
          else stable = (identityOk && tabOk && keysOk) ? 1 : 0;
          if (identityOk && tabOk && keysOk && sig !== lastSig) {
            if (!churnSince) churnSince = Date.now();
          } else if (!(identityOk && tabOk && keysOk)) churnSince = 0;
          lastSig = sig;
          // Bounded signature churn: core identity/tab/keys are
          // stable and busy is clear, so volatile filled-count
          // churn cannot block forever.
          const churnBounded = identityOk && tabOk && keysOk
            && churnSince && Date.now() - churnSince > 3000;
          if ((stable >= 2 || churnBounded)
              && (o.allowSameTab ? (sawBusy || Date.now() - t0 > 1200) : true)) {
            return { ok: true, vm, info, signature: sig };
          }
          if (!tabOk) {
            if (!quietSince) quietSince = Date.now();
            if (sawBusy && Date.now() - quietSince > 2500) {
              const err = window.__FC_LAST_WEBSITE_ERROR__;
              return { ok: false, reason: (err && err.at > t0 - 1000 && err.text)
                ? err.text : 'tab did not advance after save (validation?)' };
            }
            if (!sawBusy && Date.now() - t0 > 8000) {
              const err = window.__FC_LAST_WEBSITE_ERROR__;
              return { ok: false, reason: (err && err.at > t0 - 1000 && err.text)
                ? err.text : 'Next/save did not start' };
            }
          }
        }
      }
      await new Promise((r) => setTimeout(r, 300));
    }
    return { ok: false, reason: 'timed out waiting for save + reload' };
  }
  // (v135) Save/settle race. The website goNextTab() is:
  // postTabSave(current) -> advance tab -> await load()/show ->
  // address location cascades. That promise can hang AFTER the
  // POST succeeded and the tab advanced (screenshot: status
  // "saving address", image tab visible), so bare-awaiting it
  // made settle/Stop unreachable. Start it, handle late
  // resolve/reject, and poll instead: proceed only when the
  // tab advanced (or same-tab save), identity matches, tab
  // keys are stable, hydration signature is stable, and every
  // busy flag is false — so a pending load() can never land
  // later and wipe the next tab (photos included). If busy
  // clears but the promise never resolves, proceed. Stop is
  // honoured during the pending promise; hard cap 60s.
  async function halnagadSaveAndSettle(opts) {
    const o = opts || {};
    const before = o.info || { key: o.beforeKey || '', keys: o.beforeKeys || [], idx: -1 };
    const beforeKey = before.key;
    const timeoutMs = o.timeoutMs || fcHalnagadSaveTimeoutMs();
    const graceMs = fcTimeoutMs('__FC_HALNAGAD_SETTLE_GRACE_MS__', 2500, 300);
    const longStableMs = fcTimeoutMs(
      '__FC_HALNAGAD_SETTLE_LONG_STABLE_MS__', 5000, 300);
    const t0 = Date.now();
    const state = { pending: true, resolved: false, rejected: false,
      error: null, settledAt: 0, tabAdvanced: false, savedProven: false,
      phase: o.phaseLabel || ('saving ' + beforeKey), busyFlags: [],
      identity: '', keysLabel: '', signatureLabel: '', proofLabel: '' };
    // Pre-save refs/draft keys: a fresh merged array or newly
    // listed saved tab after /show proves hydration landed.
    let beforeSnapshot = null;
    try { beforeSnapshot = fcHalnagadBeforeSnapshot(halnagadVmNow()); }
    catch (_) {}
    let actionResult;
    try { actionResult = o.action(); }
    catch (e) {
      state.pending = false; state.rejected = true;
      state.error = e; state.settledAt = Date.now();
    }
    if (state.pending) {
      Promise.resolve(actionResult).then(() => {
        state.pending = false; state.resolved = true;
        state.settledAt = Date.now();
        if (o.proveOnResolve && !o.navigationOnly) state.savedProven = true;
      }, (e) => {
        state.pending = false; state.rejected = true;
        state.error = e; state.settledAt = Date.now();
      });
    }
    let stable = 0, sawBusy = false, quietSince = 0, missingSince = 0;
    let lastSig = '', lastCore = '', coreStable = 0, churnSince = 0;
    let lastPhase = '', lastInfo = before, lastVm = null;
    let advancedAt = 0, mismatchPolls = 0, blankSince = 0, lastDiagAt = 0;
    let destinationAt = 0, coreStableSince = 0, lastProofSig = '';
    let proofStable = 0, proofStableSince = 0;
    const finish = (ok, reason, extra) => ({ ok, reason: reason || null,
      ...(extra || {}),
      vm: lastVm, info: lastInfo, signature: lastSig,
      savedProven: state.savedProven, tabAdvanced: state.tabAdvanced,
      savePending: state.pending, saveResolved: state.resolved,
      saveRejected: state.rejected, phase: state.phase,
      busyFlags: state.busyFlags.slice(),
      identity: state.identity, keysLabel: state.keysLabel,
      signatureLabel: state.signatureLabel,
      proofLabel: state.proofLabel });
    while (Date.now() - t0 < timeoutMs) {
      if (seqStopExplicit || halnagadSeqStop) {
        return finish(false, 'stopped by user');
      }
      if (!fcInjectorAlive()) return finish(false, 'injector replaced');
      // (v137) Cached VM + one shared scan per 300ms poll.
      const nodes = getCachedVueNodes();
      const vm = halnagadVmNow(lastVm, nodes);
      if (!isHalnagadUpdatePath() && !vm) {
        if (!missingSince) missingSince = Date.now();
        if (Date.now() - missingSince > 3000) {
          return finish(false, 'left halnagad form during save');
        }
      }
      if (vm) {
        missingSince = 0;
        lastVm = vm;
        const info = halnagadTabInfo(vm);
        lastInfo = info;
        const targetOk = !o.expectedKey || info.key === o.expectedKey;
        state.tabAdvanced = targetOk && (info.key !== beforeKey
          || (typeof before.idx === 'number' && before.idx >= 0 && info.idx > before.idx));
        if (state.tabAdvanced && !advancedAt) advancedAt = Date.now();
        if (state.tabAdvanced && !o.navigationOnly) state.savedProven = true;
        state.busyFlags = halnagadBusyFlags(vm);
        const live = fcLiveIdentityState(nodes.allVms, o.expectedId);
        state.identity = o.expectedId ? live.status : 'n/a';
        const identityOk = !o.expectedId || live.matched;
        if (o.expectedId && live.status === 'mismatch') {
          if (++mismatchPolls >= 2) {
            return finish(false,
              'identity mismatch: live halnagad form is a different person');
          }
        } else mismatchPolls = 0;
        if (o.expectedId && live.status === 'blank') {
          if (!blankSince) blankSince = Date.now();
          else if (Date.now() - blankSince > 8000 && state.tabAdvanced) {
            return finish(false,
              'identity blank: live halnagad form identity did not hydrate');
          }
        } else blankSince = 0;
        const keys = fcHalnagadKeysState(before.keys, info);
        state.keysLabel = keys.label;
        const core = fcHalnagadCoreSignature(vm, info, live);
        if (core === lastCore) coreStable++;
        else { coreStable = 1; coreStableSince = Date.now(); }
        lastCore = core;
        state.signatureLabel = coreStable >= 2 ? 'stable' : 'churning';
        const proof = fcHalnagadTabHydrationProof(
          vm, info.key, beforeSnapshot, beforeKey);
        state.proofLabel = proof.label;
        if (proof.sig === lastProofSig) proofStable++;
        else {
          proofStable = 1; proofStableSince = Date.now();
          lastProofSig = proof.sig;
        }
        const locationBusy = state.busyFlags.some((k) =>
          /LocationLoading|addressLoading|locationLoading|suppressLocationUiHandlers/.test(k));
        state.phase = locationBusy
          ? 'loading address locations'
          : (state.tabAdvanced
            ? 'reloading ' + info.key
            : (o.phaseLabel || ('saving ' + beforeKey)));
        // Diagnostic status after a short grace: which gate is
        // actually holding the settle, instead of a silent pill.
        const diagDue = Date.now() - t0 > Math.min(1000, graceMs)
          && Date.now() - lastDiagAt > 1800;
        const statusText = diagDue
          ? 'Halnagad: ' + state.phase
            + ' — busy:' + (state.busyFlags.join(',') || 'none')
            + '; identity:' + state.identity
            + '; keys:' + state.keysLabel
            + '; signature:' + state.signatureLabel
            + '; proof:' + state.proofLabel + '…'
          : 'Halnagad: ' + state.phase + '…';
        if (statusText !== lastPhase) {
          lastPhase = statusText;
          if (diagDue) lastDiagAt = Date.now();
          seqStatusPill(statusText);
        }
        const tabOk = o.allowSameTab ? targetOk : state.tabAdvanced;
        const keysOk = keys.ok || coreStable >= 2;
        // (v138) Saving-only grace, every destination tab. The
        // website `saving` flag stays true after postTabSave
        // advanced the tab and load()/show merged server state
        // (family v137, then bank screenshot: branch filled,
        // busy:saving, identity/keys/signature ok). Only
        // saving/isSaving may be busy — location cascade,
        // photo-processing and loading flags are never
        // bypassed. Destination must be proven reached (tab
        // advanced, resume navigation target, or same-tab save
        // resolved), identity/keys ok, core + tab proof values
        // stable. With tab-specific hydration proof, a bounded
        // grace suffices; without proof, a longer stable
        // signature proceeds to fill the current tab only
        // (tab-scoped fill; post-fill missing-field/photo-proof
        // verification and resume protect against a late
        // hydration wipe). Image/address proof is stricter
        // (all photo previews/paths, both address sides).
        const savingOnly = state.busyFlags.length > 0
          && state.busyFlags.every((k) => k === 'saving' || k === 'isSaving');
        const destinationProven = state.tabAdvanced
          || (o.navigationOnly && targetOk)
          || (o.allowSameTab && state.resolved);
        if (destinationProven && !destinationAt) {
          destinationAt = advancedAt || Date.now();
        }
        if (savingOnly && destinationProven && identityOk && keysOk
            && coreStable >= 2 && proofStable >= 2 && destinationAt) {
          const atDestinationMs = Date.now() - destinationAt;
          const stableMs = Date.now()
            - Math.max(coreStableSince, proofStableSince);
          if (proof.ok && atDestinationMs > graceMs) {
            return finish(true, null, { savingOnlyGrace: true,
              graceTab: info.key, hydrationProof: proof.label });
          }
          if (!proof.ok && atDestinationMs > longStableMs
              && stableMs > longStableMs) {
            return finish(true, null, { savingOnlyGrace: true,
              graceTab: info.key, hydrationProof: 'long-stable' });
          }
        }
        if (state.busyFlags.length) {
          sawBusy = true; stable = 0; quietSince = 0; lastSig = '';
          churnSince = 0;
        } else {
          if (!quietSince) quietSince = Date.now();
          const sig = core;
          if (identityOk && tabOk && keysOk && sig === lastSig) stable++;
          else stable = (identityOk && tabOk && keysOk) ? 1 : 0;
          if (identityOk && tabOk && keysOk && sig !== lastSig) {
            if (!churnSince) churnSince = Date.now();
          } else if (!(identityOk && tabOk && keysOk)) churnSince = 0;
          lastSig = sig;
          const churnBounded = identityOk && tabOk && keysOk
            && churnSince && Date.now() - churnSince > 3000;
          if ((stable >= 2 || churnBounded)
              && (o.allowSameTab
                ? (sawBusy || state.resolved || Date.now() - t0 > 1200)
                : true)) {
            return finish(true);
          }
          if (state.rejected && !state.tabAdvanced
              && Date.now() - state.settledAt > 500) {
            const err = window.__FC_LAST_WEBSITE_ERROR__;
            return finish(false, (err && err.at > t0 - 1000 && err.text)
              ? err.text
              : ((o.actionLabel || 'save/next') + ' failed: '
                + ((state.error && state.error.message) || state.error || 'website error')));
          }
          if (!o.allowSameTab && !state.tabAdvanced && state.resolved
              && Date.now() - quietSince > 2500) {
            const err = window.__FC_LAST_WEBSITE_ERROR__;
            return finish(false, (err && err.at > t0 - 1000 && err.text)
              ? err.text : 'tab did not advance after save (validation?)');
          }
        }
      }
      await new Promise((r) => setTimeout(r, 300));
    }
    const secs = Math.round(timeoutMs / 1000);
    return finish(false, 'timed out after ' + secs
      + 's waiting for save + reload (' + state.phase
      + '; busy:' + (state.busyFlags.join(',') || 'none')
      + '; identity:' + (state.identity || 'unknown')
      + '; keys:' + (state.keysLabel || 'unknown')
      + '; signature:' + (state.signatureLabel || 'unknown')
      + '; proof:' + (state.proofLabel || 'unknown')
      + (state.pending ? '; website save promise still pending' : '')
      + ') — press Auto-Fill to resume', { timedOut: true });
  }
  function seqStatusPill(text) {
    try {
      if (typeof document === 'undefined' || !document.body) return;
      let el = document.getElementById('fc-seq-status');
      if (!text) { if (el) el.remove(); return; }
      if (!el) {
        el = document.createElement('div');
        el.id = 'fc-seq-status';
        el.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483000;background:#0f2a43;color:#fff;'
          + 'font:600 13px system-ui;padding:8px 10px;border-radius:10px;display:flex;gap:10px;align-items:center;'
          + 'box-shadow:0 4px 18px rgba(0,0,0,.35);max-width:80vw';
        const span = document.createElement('span'); span.id = 'fc-seq-status-text';
        const btn = document.createElement('button');
        btn.textContent = 'Stop';
        btn.style.cssText = 'background:#dc2626;color:#fff;border:0;border-radius:8px;padding:4px 10px;font-weight:700';
        btn.addEventListener('click', () => {
          if (!halnagadSeqActive && typeof fcPreVerifyRecord === 'function'
              && fcPreVerifyRecord()) {
            fcCancelPreVerify('stopped by user', { dispatch: true });
            return;
          }
          halnagadSeqStop = true;
          seqStopExplicit = true;
          suppressFallbackRefill = true;
          const sp = document.getElementById('fc-seq-status-text');
          if (sp) sp.textContent = 'Halnagad: stopping now — press Auto-Fill to resume…';
        });
        el.appendChild(span); el.appendChild(btn);
        document.body.appendChild(el);
      }
      const span = el.querySelector('#fc-seq-status-text');
      if (span) span.textContent = text;
    } catch (_) {}
  }
  function perTabMissingFields(detail, info, vm, payload) {
    const out = [];
    const add = (x) => { if (x && !out.includes(x)) out.push(x); };
    const key = fcNormalizeHalnagadTabKey(info && info.key);
    if (key === 'personal_info') {
      const mob = fcPanelMobile(payload);
      const liveMob = toEnDigits(String((vm && vm.form && vm.form.mobile) || '')).replace(/\D+/g, '');
      if (!/^01\d{9}$/.test(mob)) add('Mobile number');
      else if (liveMob !== mob) add('Mobile number not landed');
      const husband=fcHalnagadHusband(payload);
      if(husband&&!fcIsMarriedSelected(vm,[vm])
        &&String(((payload.head||{}).spouse_name_bn)||husband.name_bn||'').trim())
        add('Spouse name cannot save: website marital status is not Married (not changed) — set Married on website or clear spouse name, then resume');
      if(husband&&fcIsMarriedSelected(vm,[vm])){
        const head=(payload&&payload.head)||{};
        const wantBn=String(head.spouse_name_bn||husband.name_bn||'').trim();
        const wantEn=String(head.spouse_name_en||husband.name_en||'').trim();
        const form=(vm&&vm.form)||{};
        if(wantBn&&'spouse_name_bn' in form&&String(form.spouse_name_bn||'').trim()!==wantBn)add('Spouse name not landed');
        if(wantEn&&'spouse_name_en' in form&&String(form.spouse_name_en||'').trim()!==wantEn)add('Spouse name not landed');
      }
      return out;
    }
    const all = [...((detail && detail.optionUnfilled) || []),
      ...((detail && detail.correctionsPending) || [])];
    const tabPatterns = {
      address: /address|division|district|upazila|union|ward|village|post/i,
      bank_mfs_info: /bank|branch|account|mfs|mobile banking/i,
      family_card_info: /programme|program|allowance|mfs/i,
      eligibility: /pmt|eligibility|house|room|asset/i,
      family_members: /member|education|profession|marital|health|ssnp|dss|facility/i,
      cash_usage: /cash/i,
      image: /photo|image|signature|house/i,
      nominee: /nominee/i,
    };
    const pat = tabPatterns[key];
    if (pat) all.filter((x) => pat.test(String(x))).forEach(add);
    if (key === 'image') {
      const photos = (detail && detail.photos) || {};
      for (const f of (photos.failed || [])) {
        add('Photo failed: ' + (f.slot || 'photo')
          + (f.message ? ' (' + f.message + ')' : ''));
      }
      for (const slot of (photos.requiredMissing || [])) {
        add('Required photo missing: ' + slot);
      }
      for (const sl of (photos.slots || [])) {
        if (['failed', 'deferred', 'pending-verification'].includes(sl.status)) {
          add('Photo not staged: ' + sl.slot + ' (' + sl.status + ')');
        }
      }
      if (photos.deferred) add('Photos deferred — image tab staging did not run');
      const payloadSlots = new Set(((payload && payload.images) || [])
        .map((im) => im && im.slot).filter(Boolean));
      for (const slot of ['image', 'signature', 'house_image']) {
        if (payloadSlots.has(slot)) continue;
        const hk = (typeof HALNAGAD_PHOTO_KEYS !== 'undefined')
          ? HALNAGAD_PHOTO_KEYS[slot] : null;
        const cur = hk && vm ? (vm[hk.preview] || vm[hk.dataUrl]) : null;
        let stored = null;
        try { stored = (typeof storedMediaPath === 'function') ? storedMediaPath(vm, slot) : null; } catch (_) {}
        if (isPlaceholderPhotoValue(cur) && !stored) {
          add('Required photo missing: ' + slot);
        }
      }
    }
    return out;
  }
  function fcHalPhotoState(vm, payload) {
    const out = {};
    const slots = new Set(['image', 'signature', 'house_image']);
    for (const im of ((payload && payload.images) || [])) {
      if (im && im.slot) slots.add(im.slot);
    }
    for (const slot of slots) {
      const hk = (typeof HALNAGAD_PHOTO_KEYS !== 'undefined')
        ? HALNAGAD_PHOTO_KEYS[slot] : null;
      let path = null;
      try { path = (typeof storedMediaPath === 'function') ? storedMediaPath(vm, slot) : null; } catch (_) {}
      out[slot] = {
        preview: hk && vm ? (vm[hk.preview] || null) : null,
        dataUrl: hk && vm ? (vm[hk.dataUrl] || null) : null,
        file: !!(hk && vm && vm[hk.file]),
        path: path || null,
      };
    }
    return out;
  }
  function fcHalPhotoProof(vm, payload, oldState, stagedState, detail) {
    const cur = fcHalPhotoState(vm, payload);
    const expected = (detail && detail.photos && detail.photos.expected) || {};
    const entries = {};
    for (const im of ((payload && payload.images) || [])) {
      if (im && im.slot) entries[im.slot] = im;
    }
    const failed = [];
    for (const slot of Object.keys(cur)) {
      const c = cur[slot];
      const old = (oldState && oldState[slot]) || {};
      const staged = (stagedState && stagedState[slot]) || {};
      const curVal = !isPlaceholderPhotoValue(c.preview) ? c.preview
        : (!isPlaceholderPhotoValue(c.dataUrl) ? c.dataUrl : null);
      if (!curVal && !c.path) { failed.push(slot); continue; }
      const exp = expected[slot] || staged.dataUrl || staged.preview || null;
      if (exp && (c.preview === exp || c.dataUrl === exp)) continue;
      const oldVal = !isPlaceholderPhotoValue(old.preview) ? old.preview
        : (!isPlaceholderPhotoValue(old.dataUrl) ? old.dataUrl : null);
      const changed = (curVal && curVal !== oldVal) || (c.path && c.path !== old.path);
      if (changed) continue;
      // Existing website photo kept (no panel entry, or no-replace
      // entry skipped over it) is proof enough. A deliberate
      // replace that read back as the old photo is not saved.
      if (!entries[slot] || !entries[slot].replace) continue;
      failed.push(slot);
    }
    return { ok: failed.length === 0, failed, current: cur };
  }
  async function halnagadRecoverSkippedTabs(vm, info, expectedId) {
    const skippedTabs = info.keys.slice(0, info.idx);
    if (!skippedTabs.length) return { ok: true, skippedTabs, skippedVerified: true };
    if (!vm || typeof vm.goToTab !== 'function') {
      return { ok: false, skippedTabs, skippedVerified: false,
        reason: 'earlier tabs not verified saved and goToTab(0) unavailable' };
    }
    const settled = await halnagadSaveAndSettle({
      info, expectedId, timeoutMs: 30000,
      phaseLabel: 'returning to first tab',
      actionLabel: 'could not return to first tab',
      action: () => vm.goToTab(0),
    });
    if (!settled.ok || settled.info.idx !== 0) {
      return { ok: false, skippedTabs, skippedVerified: false,
        reason: settled.reason || 'first tab did not load' };
    }
    return { ok: true, skippedTabs, skippedVerified: false, recovered: true };
  }
  async function runHalnagadSequential(payload) {
    if (autofillInFlight) {
      // (v136) Take over only when the prior run is stuck in the
      // photo queue past its watchdog (stale owner). A fresh
      // running fill still blocks a second click.
      const staleQueue = fcStalePhotoQueueOwner();
      if (!staleQueue || halnagadSeqActive) {
        window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
          detail: { version: FC_INJECT_VERSION, success: true, message: 'Autofill is already running — please wait, one click is enough.' }
        }));
        return;
      }
      autofillGeneration++; // prior run may no longer dispatch/clear
    }
    autofillInFlight = true;
    halnagadSeqActive = true;
    halnagadSeqStop = false;
    seqStopExplicit = false;
    suppressFallbackRefill = false;
    // (v137) Do NOT clear verified-saved tabs: resume state is
    // re-bound to identity+draft/token below and merged with
    // server draftTabs/hydrated derivation.
    fcWatcherEpoch++;
    sameAsPermanentClickedThisRun = false;
    const nodes0 = getVueNodes();
    fcArmHalnagadExplicit(payload, 'autofill', nodes0.allVms);
    fcActiveWatcherBinding = fcFormBinding(payload, 'halnagad', nodes0.allVms);
    clearActiveWatchTimers();
    try {
      for (const [pk, rec] of [...photoWatchState.pending]) {
        if (rec && rec.normal) photoWatchState.pending.delete(pk);
      }
    } catch (_) {}
    try { consentContext = null; } catch (_) {}
    const expectedId = fcPayloadHeadId(payload);
    const doneTabs = [];
    let lastDetail = null, stopTab = '', stopReason = '';
    let skippedTabs = [], skippedVerified = true;
    let resumeQueue = null; // planned tab keys, consent last
    const runHalnagadInnerFill = async (info, extra) => {
      // (v136) Stop polling + hard cap around every inner fill.
      // Image cap 60s; other tabs 90s. Timeout/Stop returns an
      // honest resume detail and the sequence does not save.
      const tabKey = (info && info.key) || '';
      const token = { stopped: false, phase: tabKey === 'image'
        ? 'checking applicant photo' : 'filling ' + tabKey };
      const capMs = tabKey === 'image'
        ? fcTimeoutMs('__FC_HALNAGAD_IMAGE_TIMEOUT_MS__', 60000, 500)
        : fcTimeoutMs('__FC_HALNAGAD_INNER_TIMEOUT_MS__', 90000, 500);
      const deadline = Date.now() + capMs;
      const onPhase = (ph, field, label) => {
        token.phase = ph + ' ' + label + ' photo';
        seqStatusPill('Halnagad: ' + ph + ' ' + label + ' photo…');
      };
      let innerPromise;
      try {
        innerPromise = Promise.resolve(runAutofill(payload, {
          inner: true, finalTab: !!(info && info.isLast),
          armWatchers: !!(info && info.isLast), tabKey,
          skippedTabs, skippedVerified, ...(extra || {}),
          stopToken: token,
          stopCheck: () => token.stopped || seqStopExplicit || halnagadSeqStop,
          deadline, onPhase
        }));
      } catch (e) {
        return { version: FC_INJECT_VERSION, success: false,
          consent: 'manual', consentMissing: [],
          message: 'Halnagad fill failed on ' + tabKey + ': '
            + ((e && e.message) || e) };
      }
      innerPromise.catch(() => {});
      let timer = null, poll = null;
      const raced = await Promise.race([
        innerPromise.then((detail) => ({ kind: 'done', detail }),
          (e) => ({ kind: 'error', error: e })),
        new Promise((resolve) => {
          timer = setTimeout(() => resolve({ kind: 'timeout' }), capMs);
          poll = setInterval(() => {
            if (seqStopExplicit || halnagadSeqStop) resolve({ kind: 'stopped' });
          }, 50);
          try { if (timer.unref) timer.unref(); if (poll.unref) poll.unref(); } catch (_) {}
        })
      ]);
      if (timer) clearTimeout(timer);
      if (poll) clearInterval(poll);
      if (raced.kind === 'done') return raced.detail;
      token.stopped = true;
      if (raced.kind === 'error') {
        return { version: FC_INJECT_VERSION, success: false,
          consent: 'manual', consentMissing: [],
          message: 'Halnagad fill failed on ' + tabKey + ': '
            + ((raced.error && raced.error.message) || raced.error) };
      }
      if (raced.kind === 'stopped') {
        return { version: FC_INJECT_VERSION, success: false, stopped: true,
          consent: 'manual', consentMissing: [],
          message: 'Halnagad fill stopped by user during ' + token.phase
            + ' — nothing saved on this tab; press Auto-Fill to resume.' };
      }
      return { version: FC_INJECT_VERSION, success: false, timedOut: true,
        consent: 'manual', consentMissing: [],
        photos: tabKey === 'image' ? { attempted: 0, staged: 0, failed: [],
          slots: [], requiredMissing: ['image', 'signature', 'house_image'] } : undefined,
        message: 'Halnagad ' + tabKey + ' fill timed out during ' + token.phase
          + ' after ' + Math.round(capMs / 1000)
          + 's — nothing saved on this tab; press Auto-Fill to resume.' };
    };
    const validateHalnagadTab = async (vm, info) => {
      // Website validateTab is raced with Stop + a hard cap too.
      const capMs = fcTimeoutMs('__FC_HALNAGAD_VALIDATE_TIMEOUT_MS__', 30000, 500);
      let timer = null, poll = null;
      try {
        const raced = await Promise.race([
          Promise.resolve(vm.validateTab(info.idx)).then(
            (v) => ({ kind: 'done', value: v }),
            (e) => ({ kind: 'error', error: e })),
          new Promise((resolve) => {
            timer = setTimeout(() => resolve({ kind: 'timeout' }), capMs);
            poll = setInterval(() => {
              if (seqStopExplicit || halnagadSeqStop) resolve({ kind: 'stopped' });
            }, 50);
            try { if (timer.unref) timer.unref(); if (poll.unref) poll.unref(); } catch (_) {}
          })
        ]);
        if (raced.kind === 'done') return { valid: raced.value !== false, error: '' };
        if (raced.kind === 'error') {
          return { valid: false, error: String((raced.error && raced.error.message) || raced.error) };
        }
        if (raced.kind === 'stopped') return { valid: false, stopped: true, error: 'stopped by user' };
        return { valid: false, timedOut: true,
          error: 'website validation timed out — nothing saved; press Auto-Fill to resume' };
      } finally {
        if (timer) clearTimeout(timer);
        if (poll) clearInterval(poll);
      }
    };
    const halImageProofRetry = async (info, oldPhotoState) => {
      // One bounded refill/resave after /show read-back proof fails.
      let vmR = halnagadVmNow();
      if (!vmR) return { ok: false, reason: 'halnagad form not found on image retry' };
      let infoR = halnagadTabInfo(vmR);
      if (infoR.key !== 'image') {
        if (typeof vmR.goToTab !== 'function') {
          return { ok: false, reason: 'image photo proof failed and goToTab unavailable for retry' };
        }
        seqStatusPill('Halnagad: photo proof failed — returning to image tab once…');
        const settledBack = await halnagadSaveAndSettle({
          info: infoR, expectedId, timeoutMs: 30000,
          phaseLabel: 'returning to image tab',
          actionLabel: 'could not return to image tab',
          action: () => vmR.goToTab(info.idx),
        });
        if (!settledBack.ok) return { ok: false, reason: settledBack.reason };
        vmR = halnagadVmNow() || vmR;
        infoR = halnagadTabInfo(vmR);
        if (infoR.key !== 'image') return { ok: false, reason: 'image tab did not load for photo retry' };
      }
      const detailR = await runHalnagadInnerFill({ ...info, key: 'image' });
      lastDetail = detailR;
      if (!detailR || detailR.success === false) {
        return { ok: false, detail: detailR,
          reason: (detailR && detailR.message) || 'image refill failed' };
      }
      const vmR2 = halnagadVmNow() || vmR;
      const stagedR = fcHalPhotoState(vmR2, payload);
      const missingR = perTabMissingFields(detailR, info, vmR2, payload);
      if (missingR.length) {
        return { ok: false, detail: detailR,
          reason: 'incomplete on image retry: ' + missingR.join('; ') };
      }
      if (typeof vmR2.validateTab !== 'function') {
        return { ok: false, detail: detailR, reason: 'validateTab method missing on image retry' };
      }
      const validateR = await validateHalnagadTab(vmR2, info);
      const validR = validateR.valid, validateErrR = validateR.error;
      if (validR === false) {
        return { ok: false, detail: detailR,
          reason: 'incomplete on image retry: ' + (validateErrR || 'required fields missing') };
      }
      if (seqStopExplicit || halnagadSeqStop) return { ok: false, detail: detailR, reason: 'stopped by user' };
      seqStatusPill('Halnagad: re-saving image…');
      const useSaveCurrentR = info.isLast || typeof vmR2.goNextTab !== 'function';
      if (useSaveCurrentR && typeof vmR2.saveCurrentTab !== 'function') {
        return { ok: false, detail: detailR, reason: 'goNextTab/saveCurrentTab missing on image retry' };
      }
      const settledR = await halnagadSaveAndSettle({
        info, expectedId, allowSameTab: !!info.isLast || useSaveCurrentR,
        proveOnResolve: useSaveCurrentR, actionLabel: 'image re-save',
        action: () => useSaveCurrentR ? vmR2.saveCurrentTab() : vmR2.goNextTab(),
      });
      if (!settledR.ok) {
        return { ok: false, detail: detailR, reason: settledR.reason,
          savedProven: settledR.savedProven, timedOut: !!settledR.timedOut,
          resumeTab: (settledR.info && settledR.info.key) || 'image' };
      }
      const proofR = fcHalPhotoProof(halnagadVmNow() || vmR2, payload,
        oldPhotoState, stagedR, detailR);
      if (!proofR.ok) {
        return { ok: false, detail: detailR, proof: proofR,
          reason: 'image photo proof failed after retry: ' + proofR.failed.join(', ')
            + ' read back old/placeholder after /show' };
      }
      return { ok: true, detail: detailR, proof: proofR };
    };
    try {
      const vmS = halnagadVmNow();
      if (!vmS) stopReason = 'halnagad form not found';
      else {
        const live0 = fcLiveIdentityState(getCachedVueNodes().allVms, expectedId);
        if (!live0.matched) {
          stopReason = live0.status === 'mismatch'
            ? 'identity mismatch: live halnagad form is a different person'
            : 'halnagad live identity mismatch/blank';
        } else {
          const infoS = halnagadTabInfo(vmS);
          if (!infoS.keys.length) {
            stopReason = 'halnagad tab definitions missing (visibleTabDefs empty)';
          } else {
            // (v137) Resume plan. Completed = persistent
            // identity+draft/token record ∪ server draftTabs /
            // hydrated derivation, minus clearly-incomplete.
            fcHalnagadResumeBinding =
              fcHalnagadResumeBindingFor(vmS, expectedId);
            const persisted = fcHalnagadResumeLoad(fcHalnagadResumeBinding);
            const derived = fcHalnagadDerivedCompleted(vmS, infoS.keys);
            const incomplete = fcHalnagadClearlyIncomplete(vmS, infoS);
            halnagadVerifiedSavedTabs.clear();
            for (const k of [...persisted, ...derived]) {
              if (infoS.keys.includes(k) && k !== 'consent'
                  && !incomplete.includes(k)) {
                halnagadVerifiedSavedTabs.add(k);
              }
            }
            fcHalnagadResumePersist();
            const isDone = (k) => halnagadVerifiedSavedTabs.has(k);
            const nonConsent = infoS.keys.filter((k) => k !== 'consent');
            const earlier = nonConsent.slice(0, Math.max(0,
              nonConsent.indexOf(infoS.key) >= 0
                ? nonConsent.indexOf(infoS.key) : infoS.idx));
            const earlierIncomplete = earlier.filter((k) => !isDone(k));
            skippedTabs = earlier.filter((k) => isDone(k));
            skippedVerified = earlierIncomplete.length === 0;
            // Start at current visible tab if incomplete, else
            // first incomplete after it; continue forward, then
            // revisit earlier incomplete before consent. Saved
            // personal/address/image are never restarted.
            const startIdx = Math.max(0, infoS.idx);
            const forward = infoS.keys.slice(startIdx)
              .filter((k) => k !== 'consent' && !isDone(k));
            resumeQueue = [...forward, ...earlierIncomplete];
            if (infoS.keys.includes('consent')) resumeQueue.push('consent');
            if (!resumeQueue.length) resumeQueue = [infoS.key];
            seqStatusPill('Halnagad: resuming at ' + resumeQueue[0]
              + (skippedTabs.length
                ? ' (saved: ' + skippedTabs.join(', ') + ')' : '') + '…');
          }
        }
      }
      for (let guard = 0; !stopReason && guard < 24; guard++) {
        if (seqStopExplicit || halnagadSeqStop) { stopReason = 'stopped by user'; break; }
        const vm0 = halnagadVmNow();
        if (!vm0) { stopReason = 'halnagad form not found'; break; }
        const live = fcLiveIdentityState(getVueNodes().allVms, expectedId);
        if (!live.matched) { stopReason = 'halnagad live identity mismatch/blank'; break; }
        const info = halnagadTabInfo(vm0);
        if (!info.keys.length) { stopReason = 'halnagad tab definitions missing (visibleTabDefs empty)'; break; }
        // (v137) Resume queue: skip verified-saved, navigate to
        // the planned tab when the visible tab differs.
        if (resumeQueue) {
          while (resumeQueue.length && resumeQueue[0] !== 'consent'
              && halnagadVerifiedSavedTabs.has(resumeQueue[0])) {
            resumeQueue.shift();
          }
          if (!resumeQueue.length) { stopReason = ''; break; }
          const planned = resumeQueue[0];
          if (info.key !== planned) {
            stopTab = planned;
            if (typeof vm0.goToTab !== 'function'
                || !info.keys.includes(planned)) {
              stopReason = 'resume tab ' + planned
                + ' cannot be opened (goToTab unavailable)';
              break;
            }
            seqStatusPill('Halnagad: resuming at ' + planned + '…');
            const nav = await halnagadSaveAndSettle({
              info, expectedId, expectedKey: planned,
              navigationOnly: true, timeoutMs: 30000,
              phaseLabel: 'opening ' + planned,
              actionLabel: 'could not open resume tab ' + planned,
              action: () => vm0.goToTab(info.keys.indexOf(planned)),
            });
            if (!nav.ok) {
              if (nav.timedOut) suppressFallbackRefill = true;
              stopReason = nav.reason; break;
            }
            continue;
          }
          resumeQueue.shift();
        }
        stopTab = info.key;
        seqStatusPill('Halnagad: filling ' + info.key + '…');
        const oldPhotoState = info.key === 'image'
          ? fcHalPhotoState(vm0, payload) : null;
        const detail = await runHalnagadInnerFill(info);
        lastDetail = detail;
        fcMirrorPmtSubVariableIds(halnagadVmNow());
        if (seqStopExplicit || halnagadSeqStop) { stopReason = 'stopped by user'; break; }
        if (!detail || detail.success === false) {
          if (detail && (detail.timedOut || detail.stopped)) suppressFallbackRefill = true;
          stopReason = (detail && detail.message) || 'fill failed';
          break;
        }
        if (info.key === 'address') {
          const cascadeOk = await fcWaitAddressCascadeSettle(getVueNodes().allVms, payload);
          if (!cascadeOk) {
            stopReason = 'incomplete on address: address cascade did not settle';
            break;
          }
        }
        if (seqStopExplicit || halnagadSeqStop) { stopReason = 'stopped by user'; break; }
        const vm = halnagadVmNow() || vm0;
        const stagedPhotoState = info.key === 'image'
          ? fcHalPhotoState(vm, payload) : null;
        const missing = perTabMissingFields(detail, info, vm, payload);
        if (missing.length) {
          stopReason = 'incomplete on ' + info.key + ': ' + missing.join('; ');
          break;
        }
        if (info.isLast) {
          // Final tab: verify settle/reload state without consent
          // handling. Consent tab is never saved/ticked by us;
          // another final tab may save+reload once.
          let finalSaveReload = 'verified';
          if (info.key === 'consent' && payload && payload._fcRequestMode
              && payload._fcRequestTest) {
            // Request Test: previous tabs already saved finalize=false
            // and read back via /show. Stop before consent/finalize=true;
            // one last /show read-back proves the draft state.
            seqStatusPill('Request Test: reading back halnagad draft…');
            if (typeof vm.load === 'function') {
              const settledTest = await halnagadSaveAndSettle({
                info, expectedId, allowSameTab: true, proveOnResolve: true,
                actionLabel: 'halnagad draft read-back',
                action: () => vm.load({ keepTab: true, silent: true }),
              });
              if (!settledTest.ok) {
                stopTab = info.key; stopReason = settledTest.reason; break;
              }
            }
            finalSaveReload = 'request-test-draft';
          } else if (info.key === 'consent' && payload && payload._fcRequestMode
              && typeof vm.postTabSave === 'function') {
            // All previous tabs saved+read back by sequence:
            // consent=1 only now, then finalize=true once.
            try { vm.isDeclarationConsented = 1; } catch (_) {}
            seqStatusPill('Request: submitting halnagad (finalize=true)…');
            const settledFin = await halnagadSaveAndSettle({
              info, expectedId, allowSameTab: true, proveOnResolve: true,
              actionLabel: 'halnagad finalize',
              action: async () => {
                try { await vm.postTabSave('consent', true); }
                catch (e) {
                  // Uncertain: read back /show, never blind-retry.
                  if (typeof vm.load === 'function') {
                    await vm.load({ keepTab: true, silent: true });
                  }
                  throw e;
                }
              },
            });
            if (!settledFin.ok) {
              stopTab = info.key; stopReason = settledFin.reason; break;
            }
            finalSaveReload = 'finalized';
          } else if (info.key !== 'consent' && typeof vm.saveCurrentTab === 'function') {
            if (typeof vm.validateTab !== 'function') {
              stopReason = 'validateTab method missing on ' + info.key;
              break;
            }
            const validateFinal = await validateHalnagadTab(vm, info);
            const valid = validateFinal.valid, validateErr = validateFinal.error;
            if (valid === false) {
              stopReason = 'incomplete on ' + info.key + ': '
                + (validateErr || 'required fields missing on this tab');
              break;
            }
            if (seqStopExplicit || halnagadSeqStop) { stopReason = 'stopped by user'; break; }
            seqStatusPill('Halnagad: saving ' + info.key + '…');
            const settledFinal = await halnagadSaveAndSettle({
              info, expectedId, allowSameTab: true, proveOnResolve: true,
              actionLabel: 'save', action: () => (payload && payload._fcRequestMode
                && typeof vm.postTabSave === 'function' && typeof vm.load === 'function')
                ? (async () => { seqStatusPill('Request: saving ' + info.key + ' (finalize=false)…');
                    await vm.postTabSave(info.key, false);
                    seqStatusPill('Request: reading back ' + info.key + '…');
                    await vm.load({ keepTab: true, silent: true }); })()
                : vm.saveCurrentTab(),
            });
            if (!settledFinal.ok) {
              if (settledFinal.savedProven && !doneTabs.includes(info.key)) {
                doneTabs.push(info.key);
                if (info.key !== 'image') fcHalnagadMarkSaved(info.key);
              }
              if (settledFinal.timedOut) suppressFallbackRefill = true;
              stopTab = (settledFinal.info && settledFinal.info.key) || info.key;
              stopReason = settledFinal.reason; break;
            }
            finalSaveReload = 'saved-reloaded';
          } else {
            const settledFinal = await waitHalnagadSettle(info.key, 8000,
              { expectedId, beforeKeys: info.keys, allowSameTab: true });
            if (!settledFinal.ok && !seqStopExplicit) {
              // Consent tab manual: a settle timeout does not make
              // us touch consent; report sequence complete only if
              // identity still matches.
              const liveFinal = fcLiveIdentityState(getVueNodes().allVms, expectedId);
              if (!liveFinal.matched) { stopReason = settledFinal.reason; break; }
            }
          }
          if (info.key === 'image') {
            const proofF = fcHalPhotoProof(halnagadVmNow() || vm, payload,
              oldPhotoState, stagedPhotoState, detail);
            if (!proofF.ok) {
              const retryF = await halImageProofRetry(info, oldPhotoState);
              if (!retryF.ok) {
                suppressFallbackRefill = true;
                if (retryF.savedProven && !doneTabs.includes(info.key)) {
                  doneTabs.push(info.key);
                }
                stopTab = retryF.resumeTab || info.key;
                stopReason = retryF.reason
                  || ('image photo proof failed: ' + proofF.failed.join(', '));
                break;
              }
            }
          }
          if (lastDetail) lastDetail.finalSaveReload = finalSaveReload;
          doneTabs.push(info.key);
          if (info.key !== 'consent') fcHalnagadMarkSaved(info.key);
          if (skippedTabs.length && skippedTabs.every((k) => halnagadVerifiedSavedTabs.has(k))) {
            skippedVerified = true;
          }
          // Earlier incomplete tabs are revisited before consent
          // even when the visible final tab was reached first.
          if (resumeQueue && resumeQueue.length) continue;
          stopReason = '';
          break;
        }
        if (typeof vm.goNextTab !== 'function' && typeof vm.saveCurrentTab !== 'function') {
          stopReason = 'goNextTab/saveCurrentTab method missing on ' + info.key; break;
        }
        if (typeof vm.validateTab !== 'function') {
          stopReason = 'validateTab method missing on ' + info.key;
          break;
        }
        const validateRes = await validateHalnagadTab(vm, info);
        const valid = validateRes.valid, validateErr = validateRes.error;
        if (seqStopExplicit || halnagadSeqStop) { stopReason = 'stopped by user'; break; }
        if (valid === false) {
          stopReason = 'incomplete on ' + info.key + ': ' + (validateErr
            || missing.join('; ') || 'required fields missing on this tab');
          break;
        }
        seqStatusPill('Halnagad: saving ' + info.key + '…');
        const useSaveCurrent = typeof vm.goNextTab !== 'function'
          && typeof vm.saveCurrentTab === 'function';
        let nextBtn = null;
        if (typeof vm.goNextTab !== 'function' && !useSaveCurrent) {
          nextBtn = [...document.querySelectorAll('button')].find((b) =>
            !b.closest('#fc-floating-root,#fc-helper-root,#fc-seq-status')
            && /পরবর্তী|next/i.test(b.textContent || ''));
          if (!nextBtn) { stopReason = 'Next button/method not found'; break; }
        }
        const settled = await halnagadSaveAndSettle({
          info, expectedId,
          // saveCurrentTab fallback does not advance by itself;
          // its resolve proves the POST, then we still require
          // busy-clear/stable before filling anything else. The
          // loop then re-reads the current tab.
          allowSameTab: useSaveCurrent, proveOnResolve: useSaveCurrent,
          actionLabel: 'save/next after our validation passed (website re-validation)',
          action: () => {
            if (payload && payload._fcRequestMode
                && typeof vm.postTabSave === 'function'
                && typeof vm.load === 'function') {
              seqStatusPill('Request: saving ' + info.key + ' (finalize=false)…');
              return (async () => {
                await vm.postTabSave(info.key, false);
                if (typeof vm.setActiveTabSilently === 'function') {
                  vm.setActiveTabSilently(Math.min(info.idx + 1, info.keys.length - 1));
                } else if ('activeTab' in vm) vm.activeTab = Math.min(info.idx + 1, info.keys.length - 1);
                seqStatusPill('Request: reading back ' + info.key + '…');
                await vm.load({ keepTab: true, silent: true });
              })();
            }
            if (typeof vm.goNextTab === 'function') return vm.goNextTab();
            if (useSaveCurrent) return vm.saveCurrentTab();
            nextBtn.click(); return null;
          },
        });
        if (!settled.ok) {
          if (settled.savedProven && !doneTabs.includes(info.key)) {
            doneTabs.push(info.key);
            if (info.key !== 'image') fcHalnagadMarkSaved(info.key);
          }
          if (settled.timedOut) suppressFallbackRefill = true;
          stopTab = (settled.info && settled.info.key) || info.key;
          stopReason = settled.reason; break;
        }
        if (useSaveCurrent && !settled.tabAdvanced) {
          // Saved in place; move on only if website advanced,
          // otherwise stop honestly instead of looping.
          if (settled.savedProven && !doneTabs.includes(info.key)) {
            doneTabs.push(info.key);
            if (info.key !== 'image') fcHalnagadMarkSaved(info.key);
          }
          stopTab = info.key;
          stopReason = 'tab saved in place but did not advance (saveCurrentTab fallback)';
          break;
        }
        if (info.key === 'image') {
          const proof = fcHalPhotoProof(halnagadVmNow() || vm, payload,
            oldPhotoState, stagedPhotoState, detail);
          if (!proof.ok) {
            const retry = await halImageProofRetry(info, oldPhotoState);
            if (!retry.ok) {
              suppressFallbackRefill = true;
              if (retry.savedProven && !doneTabs.includes(info.key)) {
                doneTabs.push(info.key);
              }
              stopTab = retry.resumeTab || info.key;
              stopReason = retry.reason
                || ('image photo proof failed: ' + proof.failed.join(', '));
              break;
            }
          }
        }
        doneTabs.push(info.key);
        fcHalnagadMarkSaved(info.key);
      }
    } finally {
      halnagadSeqActive = false;
      seqStatusPill('');
      autofillInFlight = false;
    }
    if (stopReason && !suppressFallbackRefill && !seqStopExplicit
        && lastDetail && lastDetail.success !== false
        && fcLiveIdentityState(getVueNodes().allVms, expectedId).matched) {
      try {
        autofillInFlight = true;
        const vmNow = halnagadVmNow();
        const infoNow = vmNow ? halnagadTabInfo(vmNow) : { key: stopTab };
        lastDetail = await runAutofill(payload, { inner: true, finalTab: false,
          armWatchers: true, tabKey: infoNow.key }) || lastDetail;
        if (lastDetail && lastDetail.personalMobileOnly) {
          const targetList = [{ ...(payload.head || {}), relation: 'Head/Self', relationship_id: 260 },
            ...(payload.family_members || [])];
          const defsFb = payload.form_defaults || {};
          const forceFb = headCorrectionSets(fcFilterHalnagadHeadCorrections(
            (payload.corrections && payload.corrections.head) || null, payload));
          const countsFb = {
            totalMembers: targetList.length,
            maleCount: Number(defsFb.male_count || 0),
            femaleCount: Number(defsFb.female_count || 0),
            otherGenderCount: Number(defsFb.other_gender_count || 0),
            bideshCount: Number(defsFb.bidesh_count || 0),
            childrenUnder18: Number(defsFb.children_under_18 || 0),
            religionId: defsFb.religion_id !== undefined ? normalizeReligionId(defsFb.religion_id) : 96,
            isEthnic: Number(defsFb.is_ethnic || 0),
            areaTypeId: Number(defsFb.area_type_id || 1),
          };
          const forcePmtFb = { qids: new Set([96, 138]), headEduId: null };
          const nodesFb = getVueNodes();
          const vmFb = halnagadVmNow() || nodesFb.vmHead;
          try { watchSingleBranch(branchDesiredFromPayload(payload.head), vmFb, nodesFb.allVms, vmFb); } catch (_) {}
          try { watchDynamicSections(vmFb, nodesFb.allVms, getHeadTargetObj(vmFb),
            vmFb && Array.isArray(vmFb.familyMembers) ? vmFb.familyMembers : [],
            targetList, payload.head || null, countsFb, defsFb, forcePmtFb); } catch (_) {}
          try { watchOptionSelects(vmFb, vmFb,
            vmFb && Array.isArray(vmFb.familyMembers) ? vmFb.familyMembers : [],
            targetList, getHeadTargetObj(vmFb), payload.head || null, defsFb, forceFb); } catch (_) {}
          watchHalnagadUpdate(payload, targetList, defsFb, forceFb, countsFb, forcePmtFb);
        }
      } catch (_) {} finally { autofillInFlight = false; }
    }
    const base = lastDetail || { version: FC_INJECT_VERSION, success: false };
    const requestTestDone = !stopReason && payload && payload._fcRequestMode
      && payload._fcRequestTest;
    const requestFinalDone = !stopReason && payload && payload._fcRequestMode
      && !payload._fcRequestTest
      && lastDetail && lastDetail.finalSaveReload === 'finalized';
    const seqNote = stopReason
      ? ' Halnagad sequence stopped at ' + (stopTab || 'tab') + ': ' + stopReason
        + (doneTabs.length ? ' (saved: ' + doneTabs.join(', ') + ')' : '')
        + '. Fix and press Auto-Fill to resume. Consent and Submit are manual.'
      : requestTestDone
        ? ' Request Test complete: halnagad draft saved and read back — not submitted.'
        : requestFinalDone
          ? ' Request Submit complete: halnagad finalized.'
          : ' Halnagad sequence complete: ' + doneTabs.join(' → ')
            + (skippedTabs.length ? ' (earlier tabs recovered and verified: ' + skippedTabs.join(', ') + ')' : '')
            + '. Consent and Submit are manual.';
    window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
      detail: { ...base, version: FC_INJECT_VERSION,
        success: stopReason ? false : base.success !== false,
        consent: requestFinalDone ? 'ticked' : 'manual', consentMissing: [],
        requestMode: !!(payload && payload._fcRequestMode),
        requestTest: !!requestTestDone, finalized: !!requestFinalDone,
        draftReady: !!requestTestDone,
        halnagadSequence: { doneTabs, skippedTabs, skippedVerified,
          verifiedSavedTabs: [...halnagadVerifiedSavedTabs],
          stoppedAt: stopReason ? stopTab : null, reason: stopReason || null },
        message: String(base.message || '') + seqNote }
    }));
  }

  // (v129) Popup Yes auto-click. Panel benefit verdict for the
  // head (benefit / not_receiving incl. Waiting / application)
  // arms it directly. Checker off (no verdict): the live dialog
  // itself — server can_offer_migrate already true, programme +
  // source on the VM, form identity present — arms Yes once.
  // A same-id stored none/unverifiable verdict contradicted by
  // the live popup is stale: live dialog wins, announced. A gate
  // id for a DIFFERENT person still blocks. Once per dialog;
  // user No/close wins.
  let halnagadGate = null; // {id, verdict, program, at}
  const halnagadYesClicked = new Set();
  let halnagadUserSaidNo = '';
  function fcGateExpired() {
    return !halnagadGate || Date.now() - (halnagadGate.at || 0) >= 1800000;
  }

  let fcArmOnlyGeneration = 0;
  let fcArmOnlyInFlightKey = '';
  function fcVerificationVm() {
    try {
      const nodes = getVueNodes();
      const candidates = [];
      const seen = new Set();
      for (const vm of [nodes.vmHead, ...(nodes.allVms || [])]) {
        if (!vm || seen.has(vm)) continue;
        seen.add(vm);
        if (vm.$el && vm.$el.isConnected === false) continue;
        const d = vm.data;
        if (!d || typeof d !== 'object') continue;
        const hasVerification = 'verification_number' in d
          || 'verification_type' in d || 'date_of_birth' in d;
        if (!hasVerification) continue;
        let score = 0;
        if (typeof vm.verifyCard === 'function') score += 8;
        if ('nidCaptchaValue' in vm || 'nidCaptchaToken' in vm) score += 6;
        if ('halnagadDialog' in vm) score += 4;
        if ('program_id' in d) score += 3;
        if ('name_bn' in d && 'name_en' in d) score += 2;
        if (vm === nodes.vmHead) score += 1;
        candidates.push({ vm, score });
      }
      candidates.sort((a, b) => b.score - a.score);
      return candidates.length ? candidates[0].vm : null;
    } catch (_) { return null; }
  }
  async function fcFillVerificationOnly(verification, expectedId) {
    const v = verification && typeof verification === 'object' ? verification : {};
    const person = {
      relation: 'Head/Self',
      doc_type: v.doc_type || (Number(v.verification_type) === 2 ? 'BRN' : 'NID'),
      nid: String(v.verification_number || expectedId || ''),
      verification_number: String(v.verification_number || expectedId || ''),
      name_bn: v.name_bn || '', name_en: v.name_en || '',
      dob: v.dob || v.date_of_birth || '',
    };
    normalizePayloadScripts({ head: person, family_members: [] });
    const panelId = String(person.verification_number || person.nid || expectedId || '')
      .replace(/\D+/g, '');
    const panelType = Number(v.verification_type) === 2
      || String(person.doc_type || '').toUpperCase() === 'BRN' ? 2 : 1;
    const dobParts = parseDobParts(person.dob);
    const panelDob = dobParts ? dobParts.iso : '';
    const corr = (v.corrections && typeof v.corrections === 'object') ? v.corrections : {};
    const vm = fcVerificationVm();
    if (!vm || !vm.data || typeof vm.data !== 'object') {
      return { ok: false, formFound: false, missing: ['verification form'],
        captchaNeeded: false, changed: [] };
    }
    const data = vm.data;
    const currentId = String(data.verification_number || data.nid || data.brn_id || '')
      .replace(/\D+/g, '');
    const identityMatch = !!(currentId && panelId && fcIdsMatch(currentId, panelId));
    const identityMismatch = !!(currentId && panelId && !identityMatch);
    const verified = vm.nidVerified === true || Number(vm.status_code) === 200
      || data.nidVerified === true || Number(data.status_code) === 200;
    if (verified && identityMismatch) {
      return { ok: false, formFound: true, verifiedMismatch: true,
        missing: [], captchaNeeded: false, changed: [] };
    }
    if (verified && identityMatch) {
      return { ok: true, formFound: true, alreadyVerified: true,
        missing: [], captchaNeeded: false, changed: [] };
    }
    if (verified && !currentId) {
      // Identity may live in the member row/beneficiary while
      // verification data is blank (verified draft reopen).
      try {
        const live = fcLiveIdentityState(getVueNodes().allVms, panelId);
        if (live.matched) {
          return { ok: true, formFound: true, alreadyVerified: true,
            missing: [], captchaNeeded: false, changed: [],
            identityMatch: true };
        }
        if (live.status === 'mismatch') {
          return { ok: false, formFound: true, verifiedMismatch: true,
            missing: [], captchaNeeded: false, changed: [] };
        }
      } catch (_) {}
      return { ok: false, formFound: true, verifiedBlank: true,
        missing: ['verification identity'], captchaNeeded: false, changed: [] };
    }
    const changed = [];
    const write = (key, value) => {
      if (value === undefined || value === null || String(value).trim() === '') return;
      if (setReactive(vm, data, key, value)) changed.push(key);
    };
    const blank = (value) => value === undefined || value === null
      || String(value).trim() === '';
    const nameBlank = (value) => blank(value) || isDigitsOnlyName(value);

    // Identity tuple: a different current ID is replaced as one
    // verification identity. Same ID: fill blanks only and preserve
    // manual non-blank edits, except recorded panel corrections.
    if (blank(data.verification_type) || identityMismatch || !currentId
        || corr.verification_type
        || Number(data.verification_type) !== panelType) {
      write('verification_type', panelType);
    }
    if (nameBlank(data.name_bn) || identityMismatch || corr.name_bn) {
      write('name_bn', person.name_bn);
    }
    if (nameBlank(data.name_en) || identityMismatch || corr.name_en) {
      write('name_en', person.name_en);
    }
    if (!currentId || identityMismatch) write('verification_number', panelId);
    const currentDobParts = parseDobParts(data.date_of_birth || data.dob);
    if (blank(data.date_of_birth) || identityMismatch || corr.dob) {
      write('date_of_birth', panelDob);
    }
    // Captcha is preserved exactly as shown/typed. There is no
    // existing website-captcha OCR path to reuse; never refresh it
    // here, because that would discard a manual answer.
    const missing = [];
    if (blank(data.program_id)) missing.push('programme');
    if (Array.isArray(vm.sub_programs) && vm.sub_programs.length
        && blank(data.sub_program_id)) missing.push('sub-programme');
    if (blank(data.verification_type)) missing.push('verification type');
    if (nameBlank(data.name_bn)) missing.push('name (Bangla)');
    if (nameBlank(data.name_en)) missing.push('name (English)');
    if (blank(data.verification_number)) missing.push(panelType === 2 ? 'BRN' : 'NID');
    if (blank(data.date_of_birth) && !currentDobParts) missing.push('date of birth');
    const captchaNeeded = panelType === 1
      && blank(vm.nidCaptchaValue);
    return { ok: missing.length === 0, formFound: true, missing,
      captchaNeeded, changed, identityMatch, identityMismatch };
  }

  // (v134) Unified pre-Verify partial + continuation. Normal
  // unverified Auto-Fill writes ONLY verification type/name BN/
  // name EN/NID-BRN/DOB (captcha preserved, gender untouched),
  // stores the full payload identity-bound in window (survives
  // injector replacement/pageshow), and after Verify success
  // claims exactly once and runs full normal Auto-Fill. A live
  // halnagad dialog suspends normal continuation; halnagad route
  // cancels it (sequence takes over). User No/close after dialog
  // resumes normal continuation. Stop/route/person/expiry cancel.
  function fcPreVerifyRecord() {
    try {
      const rec = window.__FC_PREVERIFY_CONTINUATION__;
      return (rec && rec.id && rec.payload) ? rec : null;
    } catch (_) { return null; }
  }
  function fcSetPreVerifyRecord(rec) {
    try { window.__FC_PREVERIFY_CONTINUATION__ = rec || null; } catch (_) {}
  }
  function fcRouteKey() {
    try {
      const loc = (typeof location !== 'undefined' && location) || {};
      return String(loc.pathname || '') + String(loc.hash || '');
    } catch (_) { return ''; }
  }
  function fcVerificationFromPayload(payload) {
    const meta = (payload && payload._fcPreVerify) || {};
    if (meta.verification && typeof meta.verification === 'object') return meta.verification;
    const head = (payload && payload.head) || {};
    const corr = (payload && payload.corrections && payload.corrections.head) || {};
    const docRaw = corr.doc_type || corr.verification_type || head.doc_type
      || head.verification_type || '';
    const docType = (String(docRaw).toUpperCase().trim() === 'BRN'
      || Number(docRaw) === 2) ? 'BRN' : 'NID';
    return {
      verification_type: docType === 'BRN' ? 2 : 1,
      doc_type: docType,
      verification_number: fcPayloadHeadId(payload),
      name_bn: corr.name_bn || head.name_bn || '',
      name_en: corr.name_en || head.name_en || '',
      dob: corr.dob || corr.date_of_birth || head.dob || head.date_of_birth || '',
      corrections: {
        ...(corr.name_bn ? { name_bn: corr.name_bn } : {}),
        ...(corr.name_en ? { name_en: corr.name_en } : {}),
        ...(corr.dob || corr.date_of_birth ? { dob: corr.dob || corr.date_of_birth } : {}),
        ...(corr.doc_type || corr.verification_type
          ? { verification_type: docType === 'BRN' ? 2 : 1 } : {}),
      },
    };
  }
  function fcVerificationState(expectedId) {
    const vm = fcVerificationVm();
    const dialogVm = (typeof halnagadDialogVm === 'function') ? halnagadDialogVm() : null;
    const dvm = dialogVm || vm;
    const data = (vm && vm.data) || {};
    let formId = String(data.verification_number || data.nid || data.brn_id || '')
      .replace(/\D+/g, '');
    if (!formId && expectedId) {
      try {
        const live = fcLiveIdentityState(getVueNodes().allVms, expectedId);
        if (live.matched) formId = String(expectedId).replace(/\D+/g, '');
      } catch (_) {}
    }
    let verified = !!(vm && (vm.nidVerified === true || Number(vm.status_code) === 200
      || data.nidVerified === true || Number(data.status_code) === 200));
    if (!verified && vm) {
      try {
        verified = (getVueNodes().allVms || []).some((v) => {
          if (!v || v === vm) return false;
          const vd = v.data || {};
          const vid = String(vd.verification_number || vd.nid || vd.brn_id || '')
            .replace(/\D+/g, '');
          if (vid && expectedId && !fcIdsMatch(vid, expectedId)) return false;
          return v.nidVerified === true || Number(v.status_code) === 200
            || vd.nidVerified === true || Number(vd.status_code) === 200;
        });
      } catch (_) {}
    }
    const gateCode = String((dvm && (dvm.halnagadGateCode || dvm.gateCode
      || dvm.eligibilityErrorCode)) || '');
    const dialogExpected = !!(dvm && (dvm.canOfferMigrate === true
      || dvm.can_offer_migrate === true
      || ['already_family_card', 'application_already_family_card'].includes(gateCode)));
    const dialogId = dvm && dvm.data
      ? String(dvm.data.verification_number || dvm.data.nid || dvm.data.brn_id || '')
        .replace(/\D+/g, '') : '';
    return { vm, data, formId, verified,
      identityMatch: !!(formId && expectedId && fcIdsMatch(formId, expectedId)),
      identityMismatch: !!(formId && expectedId && !fcIdsMatch(formId, expectedId)),
      dialogOpen: !!(dialogVm && dialogVm.halnagadDialog),
      dialogId,
      dialogKey: dialogVm ? String(dialogVm.halnagadDialogAnimKey || '') + '|' + dialogId : '',
      dialogLoading: !!(dvm && dvm.halnagadLoading),
      gateCode, dialogExpected };
  }
  function fcCancelPreVerify(reason, opts) {
    const o = opts || {};
    const rec = fcPreVerifyRecord();
    if (!rec && !o.force) return false;
    fcSetPreVerifyRecord(null);
    if (!halnagadSeqActive) { try { seqStatusPill(''); } catch (_) {} }
    if (o.clearAutoStart) fcClearAutoStart();
    if (o.dispatch) {
      try {
        window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
          detail: { version: FC_INJECT_VERSION, success: false,
            verificationOnly: true, preVerify: true,
            continuationCancelled: true,
            message: 'Verification continuation cancelled (' + (reason || 'cancelled')
              + ') — press Auto-Fill again when ready.' }
        }));
      } catch (_) {}
    }
    return true;
  }
  function fcArmPreVerifyContinuation(payload, fill) {
    let stored = payload;
    try { stored = JSON.parse(JSON.stringify(payload)); } catch (_) {}
    const meta = (payload && payload._fcPreVerify) || {};
    const flag = (payload && payload._fcHalnagadAutoStart) || {};
    const rec = {
      id: fcPayloadHeadId(payload),
      fingerprint: String(flag.fingerprint || fcPayloadFingerprint(payload)),
      verdict: String(meta.verdict || ''),
      checkerOn: !!meta.checkerOn,
      payload: stored,
      route: fcRouteKey(),
      at: Date.now(),
      expiresAt: Date.now() + 1800000,
      claimed: false,
      verifiedSince: 0,
      dialogSeenAt: 0,
      dialogKey: '',
      yesAt: 0,
      noVmSince: 0,
      gateExpectedSince: 0,
      fillMissing: (fill && fill.missing) || [],
    };
    fcSetPreVerifyRecord(rec);
    try {
      seqStatusPill('Verification filled — press Verify. Full Auto-Fill will continue automatically.');
    } catch (_) {}
    return rec;
  }

  function fcPhotoCommonFailure(summary, images) {
    const failed = Array.isArray(summary && summary.failed)
      ? summary.failed : [];
    if (!failed.length) return false;
    const msgs = failed.map((f) => String((f && f.message) || '')
      .replace(/\s*\(tried \d+ times?\)\s*$/i, '').trim().toLowerCase())
      .filter(Boolean);
    if (msgs.some((m) => /draft|media|token|not available|superseded|timed out|identity|no form file|upload did not land/.test(m))) return true;
    const total = Array.isArray(images) ? images.length : failed.length;
    return failed.length >= Math.max(1, total)
      && new Set(msgs).size <= 1;
  }
  async function fcWaitContinuationPhotoReadiness(payload, expectedId) {
    const images = payload && Array.isArray(payload.images)
      ? payload.images : [];
    if (!images.length) return true;
    let waitMs = 12000;
    try {
      const seam = Number(window.__FC_CONTINUATION_PHOTO_READY_MS__);
      if (Number.isFinite(seam) && seam >= 100 && seam < waitMs) waitMs = seam;
    } catch (_) {}
    const deadline = Date.now() + waitMs;
    while (Date.now() < deadline) {
      try {
        if (isHalnagadUpdatePath() || halnagadVmNow()) return false;
        const nodes = getVueNodes();
        const live = expectedId
          ? fcLiveIdentityState(nodes.allVms, expectedId) : { matched: true };
        if (live.matched) {
          const mv = findUploadMediaVm(nodes.vmHead, nodes.allVms);
          if (mv && typeof mv.uploadMediaField === 'function'
              && !(mv.$el && mv.$el.isConnected === false)) {
            const kind = mediaVmKind(mv);
            if (kind === 'online') {
              if (!('mediaToken' in mv) || mv.mediaToken) return true;
            } else if (kind === 'draft') {
              const pool = [mv, nodes.vmHead, ...(nodes.allVms || [])];
              if (pool.some((v) => v && mediaConfirmedDraftId(v))
                  || mediaRouteDraftId(mv)
                  || pool.some((v) => v
                    && typeof v.saveDraftModule === 'function')) return true;
            } else return true;
          }
        }
      } catch (_) {}
      await new Promise((r) => setTimeout(r, 250));
    }
    return false; // bounded: proceed, pending retry is the backstop
  }
  async function fcRunPreVerifyContinuation(rec) {
    if (!rec || rec.claimed || autofillInFlight || halnagadSeqActive) return false;
    rec.claimed = true;
    rec.claimedAt = Date.now();
    fcSetPreVerifyRecord(rec); // claimed record blocks duplicate on replacement/pageshow
    try { seqStatusPill(''); } catch (_) {}
    fcClearAutoStart();
    fcWatcherEpoch++;
    fcClearHalnagadCarry();
    try { consentContext = null; } catch (_) {}
    try {
      for (const [pk, r] of [...photoWatchState.pending]) {
        if (r && !r.normal) photoWatchState.pending.delete(pk);
      }
    } catch (_) {}
    const payload = rec.payload;
    // (v139) Continuation owns the photo run: cancel a
    // same-identity pendingVerification record so its timer
    // cannot race the full fill. An already-claimed pending
    // upload is joined/coalesced, never duplicated.
    try {
      const pp = photoWatchState.pendingVerification;
      if (pp && fcIdsMatch(pp.headId || pp.headNid, rec.id)) {
        fcClearPendingPhotosForFamily();
      } else {
        const handed = window.__FC_PENDING_PHOTOS__;
        if (handed && fcIdsMatch(handed.headId || handed.headNid, rec.id)) {
          window.__FC_PENDING_PHOTOS__ = null;
        }
      }
      const claim = photoWatchState.pendingClaim;
      if (claim && claim.promise && fcIdsMatch(claim.headId, rec.id)) {
        await Promise.race([
          Promise.resolve(claim.promise).catch(() => null),
          new Promise((r) => setTimeout(r, 20000)),
        ]);
      }
    } catch (_) {}
    try { delete payload._fcPreVerify; delete payload._fcHalnagadAutoStart; } catch (_) {}
    // Verify already succeeded for this identity: photo draft
    // creation is allowed in the automatic full fill even if
    // the verified flag lives only on the verification VM and
    // not on the media/head VMs the photo path scans.
    payload._fcAllowDraftCreate = true;
    await fcWaitContinuationPhotoReadiness(payload, rec.id);
    const detail = payload._fcRequestMode ? await fcRunRequestMode(payload) : await runAutofill(payload);
    try {
      const photos = detail && detail.photos;
      if (photos && fcPhotoCommonFailure(photos, payload.images)
          && !isHalnagadUpdatePath() && !halnagadVmNow()) {
        const nodes = getVueNodes();
        if (fcLiveIdentityState(nodes.allVms, rec.id).matched) {
          armPendingVerificationPhotos(payload, nodes.vmHead,
            nodes.allVms, { retry: true, at: Date.now(), retryCount: 0 });
        }
      }
    } catch (_) {}
    return true;
  }
  function fcTickPreVerifyContinuation() {
    const rec = fcPreVerifyRecord();
    if (!rec || rec.claimed) return;
    const now = Date.now();
    if (now > (rec.expiresAt || 0)) {
      fcCancelPreVerify('expired', { dispatch: true, clearAutoStart: true });
      return;
    }
    if (isHalnagadUpdatePath() || halnagadVmNow()) {
      fcCancelPreVerify('halnagad form opened', { dispatch: false });
      return;
    }
    if (rec.route && fcRouteKey() && fcRouteKey() !== rec.route) {
      fcCancelPreVerify('route changed', { dispatch: true, clearAutoStart: true });
      return;
    }
    const st = fcVerificationState(rec.id);
    if (!st.vm) {
      if (!rec.noVmSince) rec.noVmSince = now;
      else if (now - rec.noVmSince > 10000) {
        fcCancelPreVerify('verification form left', { dispatch: true, clearAutoStart: true });
      }
      fcSetPreVerifyRecord(rec);
      return;
    }
    rec.noVmSince = 0;
    if (st.dialogOpen && st.dialogId && !fcIdsMatch(rec.id, st.dialogId)) {
      fcCancelPreVerify('person changed', { dispatch: true, clearAutoStart: true });
      return;
    }
    if (st.identityMismatch) {
      fcCancelPreVerify('person changed', { dispatch: true, clearAutoStart: true });
      return;
    }
    if (st.dialogOpen) {
      // Live popup decides: suspend normal full fill. Auto-Yes /
      // manual Yes -> halnagad route cancels above. User No/close
      // -> dialog closes and normal continuation resumes below.
      rec.dialogSeenAt = rec.dialogSeenAt || now;
      rec.dialogKey = st.dialogKey;
      rec.verifiedSince = 0;
      fcSetPreVerifyRecord(rec);
      try { seqStatusPill('Halnagad offer open — normal fill is paused.'); } catch (_) {}
      return;
    }
    if (halnagadUserSaidNo && rec.dialogKey
        && halnagadUserSaidNo === rec.dialogKey && !rec.dialogSeenAt) {
      rec.dialogSeenAt = now;
    }
    const yesClicked = !!(rec.yesAt
      || (rec.dialogKey && halnagadYesClicked.has(rec.dialogKey)));
    if (yesClicked) {
      // Yes was clicked: wait for halnagad route/vm (cancels above);
      // never race a normal full fill in between.
      if (now - (rec.yesAt || rec.dialogSeenAt || now) > 15000) {
        fcCancelPreVerify('halnagad form did not open after Yes',
          { dispatch: true, clearAutoStart: true });
      } else fcSetPreVerifyRecord(rec);
      return;
    }
    if (!st.verified) {
      // Verify not done / captcha or identity failed: remain
      // partial, no full push, retry stays possible.
      rec.verifiedSince = 0;
      rec.gateExpectedSince = 0;
      fcSetPreVerifyRecord(rec);
      return;
    }
    if (!st.formId) {
      if (!rec.noVmSince) rec.noVmSince = now;
      else if (now - rec.noVmSince > 30000) {
        fcCancelPreVerify('verified identity did not appear',
          { dispatch: true, clearAutoStart: true });
        return;
      }
      fcSetPreVerifyRecord(rec);
      return;
    }
    if (!st.identityMatch) return; // mismatch handled above
    if (st.dialogLoading || st.dialogExpected) {
      if (!rec.gateExpectedSince) rec.gateExpectedSince = now;
      rec.verifiedSince = 0;
      if (now - rec.gateExpectedSince > 15000 && !st.dialogLoading) {
        fcCancelPreVerify('halnagad offer expected but did not open',
          { dispatch: true, clearAutoStart: true });
        return;
      }
      fcSetPreVerifyRecord(rec);
      return;
    }
    rec.gateExpectedSince = 0;
    if (!rec.verifiedSince) {
      rec.verifiedSince = now;
      fcSetPreVerifyRecord(rec);
      return;
    }
    // Grace lets eligibility/dialog appear after Verify. Benefit
    // none is known, so shorter; checker-off/no verdict waits for
    // the live popup decision. Dialog-seen (No/close) also waits
    // for a possible Yes route change.
    const isBrn = Number(((rec.payload && rec.payload._fcPreVerify
      && rec.payload._fcPreVerify.verification
      && rec.payload._fcPreVerify.verification.verification_type)) || 0) === 2;
    const grace = rec.dialogSeenAt ? 3000
      : ((rec.verdict === 'none' || isBrn) ? 1000 : 3000);
    if (now - rec.verifiedSince < grace) { fcSetPreVerifyRecord(rec); return; }
    void fcRunPreVerifyContinuation(rec);
  }

  fcOnWindow(fcEvent('HALNAGAD_GATE'), (event) => {
    const d = event && event.detail;
    if (!d) return;
    if (d.clear) {
      fcArmOnlyGeneration++;
      fcArmOnlyInFlightKey = '';
      fcCancelPreVerify('cleared', { dispatch: false });
      halnagadGate = null; fcClearAutoStart(); fcClearHalnagadCarry();
      try { fcClearPendingPhotosForFamily(); } catch (_) {}
      return;
    }
    halnagadGate = { id: String(d.id || '').replace(/\D+/g, ''),
      verdict: String(d.verdict || ''), program: String(d.program || ''), at: Date.now() };
    {
      const cont = fcPreVerifyRecord();
      if (cont && halnagadGate.id && !fcIdsMatch(cont.id, halnagadGate.id)) {
        fcCancelPreVerify('person changed', { dispatch: true, clearAutoStart: true });
      } else if (cont && d.armOnly) {
        // Known-benefit halnagad path takes over; no normal full.
        fcCancelPreVerify('benefit-known halnagad armed', { dispatch: false });
      }
    }
    if (d.armOnly && d.autoStart) {
      const armKey = halnagadGate.id + '|' + String(d.autoStart.fingerprint || '');
      if (fcArmOnlyInFlightKey === armKey) return;
      fcArmOnlyInFlightKey = armKey;
      const generation = ++fcArmOnlyGeneration;
      void (async () => {
        let fill = null;
        try {
          const alreadyHalnagad = isHalnagadUpdatePath() || !!halnagadVmNow();
          const dialogVm0 = halnagadDialogVm();
          const dialogId0 = dialogVm0 && dialogVm0.data
            && (dialogVm0.data.verification_number || dialogVm0.data.nid
              || dialogVm0.data.brn_id);
          const dialogOpenMatch = !!(dialogVm0 && dialogVm0.halnagadDialog
            && fcIdsMatch(halnagadGate.id, dialogId0));
          if (!alreadyHalnagad && !dialogOpenMatch) {
            // Known benefit: fill ONLY verification identity, then
            // arm. No normal-form/personal/address/bank/PMT/
            // programme-info/member/cash/photo/consent push and
            // no draft creation on this path.
            fill = await fcFillVerificationOnly(d.verification, halnagadGate.id);
          }
          if (generation !== fcArmOnlyGeneration) return;
          if (fill && fill.verifiedMismatch) {
            halnagadGate = null; fcClearAutoStart(); fcClearHalnagadCarry();
            window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
              detail: { version: FC_INJECT_VERSION, success: false,
                verificationOnly: true, armOnlyFailed: true,
                message: 'Benefit known, but the form is already verified for a different person — halnagad was not armed. Open a fresh form and press Auto-Fill.' }
            }));
            return;
          }
          const tok = fcArmAutoStart({ head: { nid: halnagadGate.id } },
            { flag: d.autoStart, armOnly: true });
          if (!tok) {
            window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
              detail: { version: FC_INJECT_VERSION, success: false,
                verificationOnly: true, armOnlyFailed: true,
                message: 'Benefit known, but halnagad could not be armed — tap the bookmarklet again.' }
            }));
            return;
          }
          const dialogVm = halnagadDialogVm();
          if (dialogVm && dialogVm.halnagadDialog) {
            const fid = dialogVm.data && (dialogVm.data.verification_number
              || dialogVm.data.nid || dialogVm.data.brn_id);
            if (fcIdsMatch(tok.id, fid)) {
              tok.dialogKey = String(dialogVm.halnagadDialogAnimKey || '') + '|' + String(fid || '');
              tok.dialogAt = Date.now();
            }
          }
          const nowHalnagad = isHalnagadUpdatePath() || !!halnagadVmNow();
          if (nowHalnagad) {
            // Already halnagad: dispatch sequence directly via ask,
            // do not tell user to press Verify.
            tok.dialogKey = tok.dialogKey || ('arm-only|' + tok.id);
            tok.dialogAt = tok.dialogAt || Date.now();
            tok.leaveRouteAt = Date.now();
            tok.seenHalnagad = true;
          }
          try { window.__FC_HALNAGAD_AUTOSTART__ = tok; } catch (_) {}
          let message;
          let success = true;
          if (nowHalnagad) {
            message = 'Benefit known — halnagad already open; auto-starting fill.';
          } else if (dialogOpenMatch || (fill && fill.alreadyVerified)) {
            message = 'Benefit known — verification already done; halnagad will auto-start.';
          } else if (!fill || !fill.formFound) {
            success = false;
            message = 'Benefit known and halnagad is armed, but the verification form was not found — open it and press Auto-Fill again.';
          } else if (!fill.ok) {
            success = false;
            message = 'Benefit known — verification partly filled; missing '
              + fill.missing.join(', ')
              + '. Fill it manually, then press Verify. Halnagad is armed.';
          } else if (fill.captchaNeeded) {
            message = 'Benefit known — verification filled; enter captcha, then press Verify. Halnagad will auto-start.';
          } else {
            message = 'Benefit known — verification filled; press Verify, halnagad will auto-start.';
          }
          window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
            detail: { version: FC_INJECT_VERSION, success,
              verificationOnly: true, armOnly: true,
              verificationChanged: fill ? fill.changed : [],
              verificationMissing: fill ? fill.missing : [],
              captchaNeeded: !!(fill && fill.captchaNeeded), message }
          }));
          if (d.requestMode && fill && fill.captchaNeeded) {
            try { fcCaptchaOcrArm({ head: { nid: halnagadGate.id } }, 0); } catch (_) {}
          }
        } catch (err) {
          if (generation === fcArmOnlyGeneration) {
            window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
              detail: { version: FC_INJECT_VERSION, success: false,
                verificationOnly: true,
                message: 'Benefit known, but verification fill failed — press Auto-Fill again.' }
            }));
          }
        } finally {
          if (fcArmOnlyInFlightKey === armKey) fcArmOnlyInFlightKey = '';
        }
      })();
    }
  });
  function gateIdMatches(gateId, formId) {
    const a = String(gateId || '').replace(/\D+/g, '');
    const b = String(formId || '').replace(/\D+/g, '');
    if (!a || !b) return false;
    if (a === b) return true;
    const pair = a.length < b.length ? [a, b] : [b, a];
    return pair[0].length === 13 && pair[1].length === 17
      && /^(19|20)/.test(pair[1]) && pair[1].slice(-13) === pair[0];
  }
  function halnagadDialogVm() {
    try {
      const n = getVueNodes();
      return (n.allVms || []).find((v) => v && 'halnagadDialog' in v) || null;
    } catch (_) { return null; }
  }
  function installHalnagadYesAutoClick() {
    // User No/close always wins for that dialog instance.
    try {
      const noHandler = (event) => {
        const t = event && event.target;
        const btn = t && t.closest ? t.closest('button') : null;
        if (!btn || btn.closest('#fc-floating-root,#fc-helper-root')) return;
        const txt = String(btn.textContent || '').trim();
        if (/^(হ্যাঁ|yes\b)/i.test(txt)) {
          const vmY = halnagadDialogVm();
          if (vmY && vmY.halnagadDialog) {
            try { const t0 = fcAutoStartToken();
              const fid = vmY.data && (vmY.data.verification_number || vmY.data.nid || vmY.data.brn_id);
              if (t0 && fcIdsMatch(t0.id, fid)) {
                t0.dialogKey = String(vmY.halnagadDialogAnimKey || '') + '|' + String(fid || '');
                t0.dialogAt = Date.now(); t0.leaveRouteAt = Date.now();
              } else if (t0) fcClearAutoStart();
            } catch (_) {}
            try {
              const cont = fcPreVerifyRecord();
              const fidY = vmY.data && (vmY.data.verification_number || vmY.data.nid || vmY.data.brn_id);
              if (cont && fcIdsMatch(cont.id, fidY)) {
                cont.yesAt = Date.now();
                cont.dialogSeenAt = cont.dialogSeenAt || Date.now();
                cont.dialogKey = String(vmY.halnagadDialogAnimKey || '') + '|' + String(fidY || '');
                fcSetPreVerifyRecord(cont);
              }
            } catch (_) {}
            fcWatcherEpoch++;
            clearActiveWatchTimers();
            try {
              for (const [pk, rec] of [...photoWatchState.pending]) {
                if (rec && rec.normal) photoWatchState.pending.delete(pk);
              }
            } catch (_) {}
            try { consentContext = null; } catch (_) {}
            fcClearHalnagadCarry();
          }
          return;
        }
        if (/^(না|no\b)/i.test(txt)) {
          fcClearAutoStart(); // user No wins: no halnagad auto-start later
          const vm = halnagadDialogVm();
          if (vm && vm.halnagadDialog) {
            halnagadUserSaidNo = String(vm.halnagadDialogAnimKey || '')
              + '|' + String((vm.data && vm.data.verification_number) || '');
            try {
              const cont = fcPreVerifyRecord();
              const fidN = vm.data && (vm.data.verification_number || vm.data.nid || vm.data.brn_id);
              if (cont && fcIdsMatch(cont.id, fidN)) {
                cont.dialogSeenAt = cont.dialogSeenAt || Date.now();
                cont.dialogKey = halnagadUserSaidNo;
                cont.verifiedSince = 0;
                fcSetPreVerifyRecord(cont);
              }
            } catch (_) {}
          }
        }
      };
      document.addEventListener('click', noHandler, true);
      fcInjectorListeners.push(['__document_click__', noHandler, true]);
    } catch (_) {}
    const tick = () => {
      try {
        if (!fcInjectorAlive() || halnagadSeqActive || autofillInFlight) return;
        try { fcTickPreVerifyContinuation(); } catch (_) {}
        if (halnagadGate && fcGateExpired()) halnagadGate = null;
        const tokRoute = fcAutoStartToken();
        if (tokRoute && tokRoute.seenHalnagad && !isHalnagadUpdatePath()
            && !halnagadVmNow()) { fcClearAutoStart(); return; }
        if (isHalnagadUpdatePath()) {
          // One-press: token + hydrated halnagad form + identity
          // match -> ask panel once to dispatch sequential fill.
          const tok = fcAutoStartToken();
          if (!tok || tok.used) return;
          tok.seenHalnagad = true;
          if (!tok.dialogKey) return; // manual navigation: no auto-start
          const vm = halnagadVmNow();
          if (!vm || halnagadBusy(vm)) { tok.stable = 0; return; }
          if (!Array.isArray(vm.visibleTabDefs) || !vm.visibleTabDefs.length) return;
          if (!vm.form && !vm.beneficiary) return;
          const liveState = fcLiveIdentityState(getVueNodes().allVms, tok.id);
          if (liveState.status === 'blank') return; // hydration not finished
          if (!liveState.matched) { fcClearAutoStart(); return; }
          const sig = fcHydrationSignature(vm, liveState.ids.join(','));
          tok.stable = (tok.stableSig === sig) ? (tok.stable || 0) + 1 : 1;
          tok.stableSig = sig;
          if (tok.stable < 2) return; // hydration signature stable two ticks
          if (tok.lastAskAt && Date.now() - tok.lastAskAt < 5000) return;
          if ((tok.ackTries || 0) >= 3) {
            seqStatusPill('Halnagad: auto-start not acknowledged — press Auto-Fill.');
            setTimeout(() => seqStatusPill(''), 6000);
            fcClearAutoStart(); return;
          }
          if (!tok.ackNonce) {
            tok.ackNonce = 'ack-' + Date.now().toString(36) + '-'
              + Math.random().toString(36).slice(2, 10);
          }
          tok.ackTries = (tok.ackTries || 0) + 1;
          tok.lastAskAt = Date.now();
          try { window.__FC_HALNAGAD_AUTOSTART__ = tok; } catch (_) {}
          seqStatusPill('Halnagad: auto-starting fill…');
          setTimeout(() => seqStatusPill(''), 4000);
          try {
            window.dispatchEvent(new CustomEvent(fcEvent('WEBSITE_TOAST'), {
              detail: { kind: 'warning', text: 'Halnagad: auto-starting sequential fill (one-press)' } }));
            window.dispatchEvent(new CustomEvent(fcEvent('HALNAGAD_AUTO_START'), {
              detail: { id: tok.id, fingerprint: tok.fingerprint,
                dialogKey: tok.dialogKey, ackNonce: tok.ackNonce,
                dialogAt: tok.dialogAt || 0, leaveRouteAt: tok.leaveRouteAt || 0 } }));
          } catch (_) {}
          return;
        }
        const vm = halnagadDialogVm();
        // Benefit arm-only fallback: Verify succeeded (or BRN local
        // verify), no dialog/gate path appeared within grace ->
        // panel clears token and normal-fills honestly. Gate codes
        // that still expect a dialog retain the token.
        const tokArm = fcAutoStartToken();
        if (tokArm && tokArm.armOnly && !tokArm.dialogKey && vm && !vm.halnagadDialog) {
          const verified = vm.nidVerified === true || Number(vm.status_code) === 200
            || (vm.data && (vm.data.nidVerified === true || Number(vm.data.status_code) === 200));
          const gateCode = String(vm.halnagadGateCode || vm.gateCode || vm.eligibilityErrorCode || '');
          const dialogExpected = vm.canOfferMigrate === true || vm.can_offer_migrate === true
            || ['already_family_card','application_already_family_card'].includes(gateCode);
          const formIdA = vm.data && (vm.data.verification_number || vm.data.nid || vm.data.brn_id);
          if (verified && !dialogExpected && formIdA && fcIdsMatch(tokArm.id, formIdA)) {
            if (!tokArm.verifiedSince) tokArm.verifiedSince = Date.now();
            else if (Date.now() - tokArm.verifiedSince > 3000 && !tokArm.fallbackSent) {
              tokArm.fallbackSent = true;
              window.dispatchEvent(new CustomEvent(fcEvent('HALNAGAD_ARM_ONLY_FALLBACK'), {
                detail: { id: tokArm.id, fingerprint: tokArm.fingerprint } }));
            }
          }
        }
        if (!vm || !vm.halnagadDialog || vm.halnagadLoading) return;
        const formId = vm.data && (vm.data.verification_number || vm.data.nid || vm.data.brn_id);
        if (String(formId || '').replace(/\D+/g, '').length < 10) return;
        // Live-dialog evidence: dialog open means the server
        // already returned can_offer_migrate; require programme
        // + a beneficiary/application source (site defaults a
        // missing source to beneficiary) before trusting it.
        const progRaw = vm.halnagadCurrentProgram || vm.current_program
          || vm.currentProgram || null;
        const prog = (typeof progRaw === 'string') ? { name_en: progRaw } : progRaw;
        const progName = prog && (prog.name_en || prog.name_bn || prog.name
          || prog.program_name || prog.programName || prog.title || '');
        const sourceRaw = vm.halnagadMigrateSource || vm.migrate_source
          || vm.migrateSource || (prog && (prog.source || prog.migrate_source)) || (progName ? 'beneficiary' : '');
        const source = String(sourceRaw).trim().toLowerCase();
        const liveDialog = (source === 'beneficiary' || source === 'application'); // programme optional: open dialog+identity+source
        let reason = '';
        if (halnagadGate && halnagadGate.id) {
          if (!gateIdMatches(halnagadGate.id, formId)) return; // different person
          if (['benefit', 'not_receiving', 'application'].includes(halnagadGate.verdict)) {
            reason = 'benefit record: ' + (halnagadGate.program || progName || halnagadGate.verdict);
          } else if (liveDialog && (halnagadGate.verdict === 'none' || halnagadGate.verdict === 'unverifiable')) {
            reason = 'stale checker verdict (' + halnagadGate.verdict
              + ') overridden by live dialog: ' + (progName || source);
          } else if (liveDialog) {
            // Imported JSON / checker off: identity published,
            // no verdict — live dialog is the evidence.
            reason = 'checker off / no benefit verdict — live dialog: ' + (progName || source);
          } else return;
        } else if (liveDialog) {
          reason = 'checker off / no benefit verdict — live dialog: ' + (progName || source);
        } else return;
        const key = String(vm.halnagadDialogAnimKey || '') + '|' + String(formId || '');
        if (halnagadYesClicked.has(key) || halnagadUserSaidNo === key) return;
        if (typeof vm.confirmHalnagadYes !== 'function') return;
        halnagadYesClicked.add(key);
        try { const t0 = fcAutoStartToken();
          if (t0 && fcIdsMatch(t0.id, formId)) {
            t0.dialogKey = key; t0.dialogAt = Date.now(); t0.leaveRouteAt = Date.now();
          } else if (t0) fcClearAutoStart();
        } catch (_) {}
        // (v132) Route boundary: normal-form watchers/photos/
        // consent context must not carry into halnagad. Pending
        // verification photos stay pending (gated on halnagad
        // until explicit Auto-Fill); nothing is armed here.
        fcWatcherEpoch++;
        clearActiveWatchTimers();
        try {
          for (const [pk, rec] of [...photoWatchState.pending]) {
            if (rec && rec.normal) photoWatchState.pending.delete(pk);
          }
        } catch (_) {}
        try { consentContext = null; } catch (_) {}
        fcClearHalnagadCarry();
        seqStatusPill('Halnagad: migration record found — opening migration form…');
        setTimeout(() => seqStatusPill(''), 4000);
        try {
          window.dispatchEvent(new CustomEvent(fcEvent('WEBSITE_TOAST'), {
            detail: { kind: 'warning', text: 'Halnagad: auto Yes (' + reason + ')' } }));
        } catch (_) {}
        const p = vm.confirmHalnagadYes();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {}
    };
    // setTimeout chain (not a watcher interval): dialog poll must
    // not count as / be cancelled with Auto-Fill watcher timers.
    let timer = null;
    const loop = () => { tick(); if (fcInjectorAlive()) { timer = setTimeout(loop, 500);
      if (timer && typeof timer.unref === 'function') timer.unref();
      fcInjectorListeners.push(['__timeout__', timer, null]); } };
    timer = setTimeout(loop, 500);
    if (timer && typeof timer.unref === 'function') timer.unref();
    fcInjectorListeners.push(['__timeout__', timer, null]);
  }
  installHalnagadYesAutoClick();
  fcOnWindow(fcEvent('HALNAGAD_AUTO_START_ACK'), (event) => {
    const d = event && event.detail;
    const tok = fcAutoStartToken();
    if (!tok || !d) return;
    // ACK bound to ask nonce/dialog/fingerprint: stale ACK cannot
    // consume or clear the current token.
    if (!d.ackNonce || !tok.ackNonce || d.ackNonce !== tok.ackNonce) return;
    if (!d.dialogKey || !tok.dialogKey || d.dialogKey !== tok.dialogKey) return;
    if (!d.fingerprint || !tok.fingerprint || d.fingerprint !== tok.fingerprint) return;
    if (!d.id || !fcIdsMatch(tok.id, d.id)) return;
    if (d.ok) { tok.used = true; return; }
    if (d.retryable) {
      tok.lastAskAt = 0;
      tok.ackTries = Math.max(0, (tok.ackTries || 1) - 1);
      seqStatusPill('Halnagad: auto-start retrying (' + (d.reason || 'temporary') + ')…');
      setTimeout(() => seqStatusPill(''), 4000);
      return;
    }
    seqStatusPill('Halnagad: auto-start cancelled (' + (d.reason || 'panel data changed') + ') — press Auto-Fill.');
    setTimeout(() => seqStatusPill(''), 6000);
    fcClearAutoStart();
  });
  // (v132) Manual halnagad Next/Save: if a handed payload record
  // exists (e.g. from a predecessor injector) and its head
  // identity matches the live halnagad form, the user's own save
  // is the explicit act that arms blank-only healing. Without a
  // handed record, or on identity mismatch, nothing arms.
  function installHalnagadManualSaveArm() {
    try {
      const handler = (event) => {
        try {
          if (!fcInjectorAlive() || halnagadSeqActive) return;
          if (!isHalnagadUpdatePath()) return;
          const t = event && event.target;
          const btn = t && t.closest ? t.closest('button') : null;
          if (!btn || btn.disabled || btn.closest('#fc-floating-root,#fc-helper-root,#fc-seq-status')) return;
          const label = String(btn.textContent || btn.getAttribute('aria-label') || '').trim();
          const cls = String(btn.className || '');
          if (!/পরবর্তী|সংরক্ষণ|next|save/i.test(label) && !/family-card-form-footer__btn--(next|save)/.test(cls)) return;
          const handed = window.__FC_HALNAGAD_WATCH__;
          const arm = fcHalnagadArmRecord();
          const vm = halnagadVmNow();
          if (!vm) return;
          const expectedId = (arm && arm.id)
            || (handed && (handed.headId || fcPayloadHeadId(handed.payload))) || '';
          const live = fcLiveIdentityState(getVueNodes().allVms, expectedId);
          const verifiedManualSave = !!(expectedId && live.matched);
          if (!verifiedManualSave) return;
          if (arm) { arm.at = Date.now(); return; }
          if (!handed || !handed.payload || Date.now() - (handed.at || 0) >= 1800000) return;
          fcArmHalnagadExplicit(handed.payload, 'manual-save', getVueNodes().allVms);
          watchHalnagadUpdate(handed.payload, handed.targetMemberList || [],
            handed.defs || {}, handed.force, handed.counts, handed.forcePmt);
        } catch (_) {}
      };
      document.addEventListener('click', handler, true);
      fcInjectorListeners.push(['__document_click__', handler, true]);
    } catch (_) {}
  }
  installHalnagadManualSaveArm();

  fcOnWindow(fcEvent('AUTOFILL'), async (event) => {
    if (!fcInjectorAlive()) return;
    const payload = event.detail;
    if (!payload) return;
    let hal = false;
    try {
      hal = isHalnagadUpdatePath()
        || (getVueNodes().allVms || []).some((v) => isHalnagadUpdateVm(v));
    } catch (_) {}
    if (autofillInFlight && !(hal && fcStalePhotoQueueOwner())) {
      window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
        detail: { version: FC_INJECT_VERSION, success: true,
          message: 'Autofill is already running — please wait, one click is enough.' }
      }));
      return;
    }
    if (hal) {
      const acc = payload._fcAutoStartAck;
      const tokAcc = fcAutoStartToken();
      if (acc && tokAcc && acc.ackNonce && acc.ackNonce === tokAcc.ackNonce
          && acc.dialogKey === tokAcc.dialogKey
          && acc.fingerprint === tokAcc.fingerprint
          && fcIdsMatch(tokAcc.id, acc.id)) {
        try { window.dispatchEvent(new CustomEvent(
          fcEvent('HALNAGAD_AUTO_START_ACCEPTED'), { detail: { ...acc } })); } catch (_) {}
      }
      fcCancelPreVerify('halnagad Auto-Fill', { dispatch: false });
      fcClearAutoStart(); await runHalnagadSequential(payload);
    }
    else {
      const fullNormal = async () => {
        fcCancelPreVerify('full fill starting', { dispatch: false });
        fcArmAutoStart(payload);
        // (v132) Normal dispatch invalidates any halnagad carry:
        // handed record, explicit arm, halnagad photo records and
        // consent context from a previous form kind are dropped.
        fcWatcherEpoch++;
        fcClearHalnagadCarry();
        try { consentContext = null; } catch (_) {}
        try {
          for (const [pk, rec] of [...photoWatchState.pending]) {
            if (rec && !rec.normal) photoWatchState.pending.delete(pk);
          }
        } catch (_) {}
        if (payload._fcRequestMode) await fcRunRequestMode(payload); else await runAutofill(payload);
      };
      // (v138) Partial invariant, every unverified normal entry
      // path: benefit none/known/checker-off/imported JSON/
      // manual data/draft-reopen-unverified all write ONLY
      // verification identity pre-Verify. A payload without
      // panel meta gets the same gate (verification subset is
      // derived from the head record); there is no full-fill
      // bypass for a missing _fcPreVerify flag.
      // Unified pre-Verify partial (normal + checker-off + benefit
      // none): unverified form gets ONLY verification identity;
      // full payload stays identity-bound for continuation after
      // Verify. Already verified / draft-edit form full-fills now.
      const verification = fcVerificationFromPayload(payload);
      const expectedId = fcPayloadHeadId(payload)
        || String(verification.verification_number || '').replace(/\D+/g, '');
      const fill = await fcFillVerificationOnly(verification, expectedId);
      if (!fill.formFound) {
        // Verification VM not mounted: full-fill only with
        // verified evidence for this identity elsewhere.
        // Otherwise arm continuation and stop partial — never
        // push personal/member/PMT/bank/address/cash/photos/
        // draft/consent into an unverified form.
        const stMissing = fcVerificationState(expectedId);
        if (stMissing.verified && stMissing.identityMatch) {
          await fullNormal(); return;
        }
        fcArmAutoStart(payload);
        fcWatcherEpoch++;
        clearActiveWatchTimers();
        fcClearHalnagadCarry();
        try { consentContext = null; } catch (_) {}
        try { fcClearPendingPhotosForFamily(); } catch (_) {}
        if (expectedId) fcArmPreVerifyContinuation(payload, fill);
        window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
          detail: { version: FC_INJECT_VERSION, success: false,
            verificationOnly: true, preVerify: true,
            verificationMissing: ['verification form'],
            message: 'Verification form not found — nothing else was filled. Open the verification tab, press Verify, and full Auto-Fill will continue automatically.' }
        }));
        return;
      }
      if (fill.verifiedMismatch) {
        fcCancelPreVerify('already verified for a different person',
          { dispatch: false, clearAutoStart: true });
        window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
          detail: { version: FC_INJECT_VERSION, success: false,
            verificationOnly: true, preVerify: true, armOnlyFailed: true,
            message: 'Form is already verified for a different person — nothing was filled. Open a fresh form and press Auto-Fill.' }
        }));
        return;
      }
      const nodesNow = getVueNodes();
      const draftContext = (nodesNow.allVms || []).some((v) => {
        try {
          return !!(v && (v.editingDraftId || v.draftApplicationId
            || (typeof v.getActiveDraftId === 'function' && v.getActiveDraftId())));
        } catch (_) { return false; }
      }) || /[?&]draft_id=/.test(String((typeof location !== 'undefined'
        && location && location.search) || ''));
      const stNow = fcVerificationState(expectedId);
      const unlocked = !!(stNow.vm && Number(stNow.vm.activeTab) > 0
        && stNow.identityMatch);
      if ((draftContext && fill.identityMismatch)
          || (stNow.dialogOpen && stNow.dialogId
            && !fcIdsMatch(expectedId, stNow.dialogId))) {
        fcCancelPreVerify('form identity mismatch',
          { dispatch: false, clearAutoStart: true });
        window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
          detail: { version: FC_INJECT_VERSION, success: false,
            verificationOnly: true, preVerify: true, armOnlyFailed: true,
            message: 'Form identity does not match the panel person — nothing else was filled. Open the correct form and press Auto-Fill.' }
        }));
        return;
      }
      // (v138) Draft context / unlocked tab alone is NOT
      // verification: a reopened unverified draft and a
      // manually opened later tab still partial-fill only.
      // Full fill requires already-verified evidence.
      if (fill.alreadyVerified
          || (stNow.verified && stNow.identityMatch)) {
        if (stNow.dialogOpen && stNow.dialogId
            && fcIdsMatch(expectedId, stNow.dialogId)) {
          // Migration offer already open: pause normal full fill;
          // dialog decision (auto-Yes/No) drives continuation.
          fcArmAutoStart(payload);
          fcWatcherEpoch++; clearActiveWatchTimers();
          try { consentContext = null; } catch (_) {}
          try { fcClearPendingPhotosForFamily(); } catch (_) {}
          const recD = fcArmPreVerifyContinuation(payload, fill);
          recD.dialogSeenAt = Date.now();
          recD.dialogKey = stNow.dialogKey;
          fcSetPreVerifyRecord(recD);
          window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
            detail: { version: FC_INJECT_VERSION, success: true,
              verificationOnly: true, preVerify: true,
              message: 'Verification already done — halnagad offer is open; normal fill is paused.' }
          }));
          return;
        }
        await fullNormal();
        return;
      }
      // Partial only: stop every background pusher from a prior
      // fill, clear pending photos/consent, arm identity-bound
      // continuation + halnagad token (checker-off dialog path).
      fcArmAutoStart(payload);
      fcWatcherEpoch++;
      clearActiveWatchTimers();
      fcClearHalnagadCarry();
      try { consentContext = null; } catch (_) {}
      try { fcClearPendingPhotosForFamily(); } catch (_) {}
      try {
        for (const [pk, rec] of [...photoWatchState.pending]) {
          if (rec && rec.normal) photoWatchState.pending.delete(pk);
        }
      } catch (_) {}
      fcArmPreVerifyContinuation(payload, fill);
      let message;
      let success = true;
      if (fill.verifiedBlank) {
        success = false;
        message = 'Verification identity is still loading — full Auto-Fill will continue automatically when it appears.';
      } else if (!fill.ok) {
        success = false;
        message = 'Verification partly filled; missing ' + fill.missing.join(', ')
          + '. Fill it manually, then press Verify. Full Auto-Fill will continue automatically.';
      } else if (fill.captchaNeeded) {
        message = 'Verification filled — enter captcha, then press Verify. Full Auto-Fill will continue automatically.';
      } else {
        message = 'Verification filled — press Verify. Full Auto-Fill will continue automatically.';
      }
      window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
        detail: { version: FC_INJECT_VERSION, success,
          verificationOnly: true, preVerify: true,
          verificationChanged: fill.changed || [],
          verificationMissing: fill.missing || [],
          captchaNeeded: !!fill.captchaNeeded, message }
      }));
      if (payload._fcRequestMode && fill.captchaNeeded) {
        try { fcCaptchaOcrArm(payload, 0); } catch (_) {}
      }
    }
  });

  // (v146) Request-based mode (like Helper): direct API requests
  // through the site's own $axios (auth interceptor attaches the
  // session; token is never read/logged/stored here) and the
  // website's own buildDraftFormData payload builder. Request
  // Test stops after draft save/read-back; Test Off finalizes.
  function fcReqApiUrl(vm, path) {
    const clean = String(path || '').replace(/^\/+/, '');
    try {
      const base = vm && vm.$axios && vm.$axios.defaults
        && vm.$axios.defaults.baseURL;
      const host = String((typeof location !== 'undefined'
        && location && location.hostname) || '');
      if (/(^|\.)bhata\.gov\.bd$/i.test(host)
          && !(typeof base === 'string' && /^https?:\/\//i.test(base))) {
        return 'https://familycard-api.bhata.gov.bd/api/v1/' + clean;
      }
    } catch (_) {}
    return clean;
  }
  function fcReqStatus(message, extra) {
    try { seqStatusPill(message); } catch (_) {}
    try {
      window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
        detail: { version: FC_INJECT_VERSION, success: true,
          requestMode: true, requestProgress: true, message, ...(extra || {}) }
      }));
    } catch (_) {}
  }
  function fcReqError(moduleName, err) {
    let msg = '';
    try {
      msg = (err && err.response && err.response.data
        && (err.response.data.message
          || (err.response.data.errors
            && Object.values(err.response.data.errors).flat().join(' '))))
        || (err && err.message) || String(err || 'request failed');
    } catch (_) { msg = 'request failed'; }
    return new Error('Request mode stopped at ' + moduleName + ': '
      + String(msg).slice(0, 300)
      + ' — nothing was finalized. Press Auto-Fill to use the normal fill instead.');
  }
  async function fcReqSaveModule(owner, moduleName, draftId) {
    fcReqStatus('Request: saving ' + moduleName + '…');
    let fd;
    try { fd = owner.buildDraftFormData(moduleName); }
    catch (e) { throw fcReqError(moduleName, e); }
    if (!fd || typeof fd.set !== 'function') {
      throw fcReqError(moduleName, new Error('website payload builder unavailable'));
    }
    try { fd.set('module', moduleName); } catch (_) {}
    if (draftId) { try { fd.set('draft_id', String(draftId)); } catch (_) {} }
    let res;
    try {
      res = await owner.$axios.post(
        fcReqApiUrl(owner, 'family-card/applications/save-draft'), fd,
        { timeout: 120000 });
    } catch (e) { throw fcReqError(moduleName, e); }
    const body = (res && res.data) || {};
    if (body.success === false) throw fcReqError(moduleName, new Error(body.message || 'save rejected'));
    const id = body.draft_id || (body.data && body.data.draft_id) || draftId || null;
    if (id) { try { owner.editingDraftId = id; } catch (_) {} }
    try {
      if (body.sync_hashes) owner.draftSyncHashes = { ...(owner.draftSyncHashes || {}), ...body.sync_hashes };
      if (typeof owner.applyDraftSyncHashesFromResponse === 'function') owner.applyDraftSyncHashesFromResponse(body);
    } catch (_) {}
    return id;
  }
  function fcReqReadbackCheck(readback, payload, owner, mediaVm) {
    const text = JSON.stringify(readback || {});
    const digits = text.replace(/\D+/g, ' ');
    const headId = fcPayloadHeadId(payload);
    const checks = [];
    if (headId) checks.push(['identity', digits.includes(headId)]);
    const photoPaths = ['image', 'signature', 'house_image']
      .map((f) => { try { return storedMediaPath(mediaVm || owner, f); } catch (_) { return ''; } })
      .filter(Boolean);
    if (photoPaths.length) {
      checks.push(['photos', photoPaths.every((pp) =>
        text.includes(String(pp).split('/').pop()))]);
    }
    const memberCount = Array.isArray(payload.family_members)
      ? payload.family_members.length : 0;
    if (memberCount) {
      const rows = readback && (readback.family_members
        || (readback.data && readback.data.family_members)
        || (readback.application && readback.application.family_members));
      checks.push(['family', Array.isArray(rows) ? rows.length >= memberCount
        : /family_members/.test(text)]);
    }
    checks.push(['pmt', /application_pmt|pmt_answers|sub_variable/.test(text)]);
    checks.push(['programme', /allowance|programme|program/.test(text)]);
    checks.push(['bank', /bank|mfs|account/.test(text)]);
    checks.push(['address', /division|district|upazila|union|ward/.test(text)]);
    checks.push(['cash_usage', /cash/.test(text)]);
    return checks.filter((c) => !c[1]).map((c) => c[0]);
  }
  async function fcRunRequestMode(payload) {
    const headId = fcPayloadHeadId(payload);
    try {
      let nodes = getVueNodes();
      if (!fcStrictVerified(headId, nodes.allVms)) {
        const detail = { version: FC_INJECT_VERSION, success: false,
          requestMode: true, verificationOnly: true, preVerify: true,
          message: 'Request mode: solve the captcha and press Verify first — request saves start only after verification.' };
        window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail }));
        return detail;
      }
      fcReqStatus('Request: preparing form data…');
      const modelDetail = await runAutofill(payload,
        { inner: true, requestModelOnly: true });
      if (!modelDetail || modelDetail.success === false) {
        throw fcReqError('prepare', new Error(
          (modelDetail && modelDetail.message) || 'form data preparation failed'));
      }
      nodes = getVueNodes();
      const owner = (nodes.allVms || []).find((v) => v
        && typeof v.buildDraftFormData === 'function'
        && v.$axios && typeof v.$axios.post === 'function');
      if (!owner) {
        throw fcReqError('builder', new Error(
          'website draft payload builder not found on this page'));
      }
      let draftId = null;
      try { draftId = typeof owner.getActiveDraftId === 'function'
        ? owner.getActiveDraftId() : (owner.editingDraftId || null); } catch (_) {}
      draftId = await fcReqSaveModule(owner, 'personal', draftId);
      if (!draftId) throw fcReqError('personal', new Error('draft was not created'));
      fcReqStatus('Request: uploading photos…');
      const mediaVm = findUploadMediaVm(nodes.vmHead, nodes.allVms) || owner;
      const photoResults = await uploadPulledPhotos(payload, nodes.vmHead, nodes.allVms);
      const photoFailed = ((photoResults && photoResults.failed) || [])
        .map((f) => f && f.slot).filter(Boolean);
      if (photoFailed.length) {
        throw fcReqError('photos', new Error(
          'photo upload failed: ' + photoFailed.join(', ')));
      }
      // Live bundle may name the media module 'media'; saved bundle
      // proves 'photos'. Try proven name, then the live alias once.
      try { draftId = await fcReqSaveModule(owner, 'photos', draftId); }
      catch (e) {
        if (/module/i.test(e.message)) draftId = await fcReqSaveModule(owner, 'media', draftId);
        else throw e;
      }
      const modules = ['address', 'program', 'bank'];
      try {
        const d = owner.data || {};
        if (d.nominee_name_bn || d.nominee_name_en || d.nominee_verification_number) modules.push('nominee');
      } catch (_) {}
      modules.push('pmt', 'family', 'cash_usage');
      try { if (owner.external_user_info) modules.push('external'); } catch (_) {}
      for (const m of modules) draftId = await fcReqSaveModule(owner, m, draftId);
      fcReqStatus('Request: reading back draft…');
      let readback;
      try {
        const res = await owner.$axios.get(fcReqApiUrl(owner,
          'family-card/applications/draft/' + encodeURIComponent(String(draftId))),
          { params: { lang: 'bn' }, timeout: 60000 });
        readback = (res && res.data && (res.data.data || res.data)) || {};
      } catch (e) { throw fcReqError('readback', e); }
      const mismatch = fcReqReadbackCheck(readback, payload, owner, mediaVm);
      if (mismatch.length) {
        throw fcReqError('readback', new Error(
          'saved draft does not match: ' + mismatch.join(', ')));
      }
      // Completeness gate before consent/finalize: any unfilled
      // option from model preparation stops before finalize.
      const unfilled = (modelDetail && modelDetail.optionUnfilled) || [];
      if (unfilled.length) {
        throw fcReqError('completeness', new Error(
          'missing: ' + unfilled.join('; ')));
      }
      if (payload._fcRequestTest) {
        // Request Test: draft modules/photos saved + read back.
        // Stop before consent/finalize; open the draft route if
        // the website router allows it, without submitting.
        try { owner.editingDraftId = draftId; } catch (_) {}
        let draftOpened = false;
        try {
          const route = owner.$route || {};
          const query = { ...(route.query || {}), draft_id: String(draftId) };
          if (owner.$router && typeof owner.$router.replace === 'function') {
            await owner.$router.replace({ path: route.path || location.pathname, query });
            draftOpened = true;
          } else if (typeof history !== 'undefined' && history.replaceState) {
            const url = new URL(location.href);
            url.searchParams.set('draft_id', String(draftId));
            history.replaceState(history.state, '', url.toString());
            draftOpened = true;
          }
        } catch (_) {}
        const detail = { version: FC_INJECT_VERSION, success: true,
          requestMode: true, requestTest: true, draftReady: true,
          finalized: false, draftId, draftOpened,
          consent: 'manual', consentMissing: [], photos: photoResults,
          message: 'Request Test complete: Draft ready — not submitted.' };
        window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail }));
        try { seqStatusPill(''); } catch (_) {}
        return detail;
      }
      fcReqStatus('Request: saving consent…');
      try { owner.isDeclarationConsented = 1; } catch (_) {}
      draftId = await fcReqSaveModule(owner, 'consent', draftId);
      fcReqStatus('Request: submitting (finalize)…');
      const fd = new FormData();
      fd.append('lang', owner.language || 'bn');
      if (typeof owner.appendDraftSyncHashesToFormData === 'function') {
        owner.appendDraftSyncHashesToFormData(fd);
      } else if (owner.draftSyncHashes) {
        const map = { pmt: 'pmt_sync_hash', allowance: 'allowance_sync_hash',
          family: 'family_sync_hash', cash_usage: 'cash_usage_sync_hash' };
        for (const k of Object.keys(map)) {
          if (owner.draftSyncHashes[k]) fd.set(map[k], owner.draftSyncHashes[k]);
        }
      }
      if (owner.isAgentRegistrationNNumberVerified === true
          && owner.agentRegistrationNumber) {
        fd.set('agent_registration_number', owner.agentRegistrationNumber);
      }
      let finBody = null;
      try {
        const res = await owner.$axios.post(fcReqApiUrl(owner,
          'family-card/applications/' + encodeURIComponent(String(draftId)) + '/finalize'),
          fd, { timeout: 120000,
            headers: { Application: 'application/json',
              'Content-Type': 'multipart/form-data' } });
        finBody = (res && res.data) || {};
        if (finBody.success === false) {
          throw fcReqError('finalize', new Error(finBody.message || 'finalize rejected'));
        }
      } catch (e) {
        if (e && /Request mode stopped at finalize/.test(e.message)) throw e;
        // Uncertain response: verify status, never blind-retry.
        let submitted = false;
        try {
          const chk = await owner.$axios.get(fcReqApiUrl(owner,
            'family-card/applications/applied/' + encodeURIComponent(String(draftId))),
            { params: { lang: 'bn' }, timeout: 60000 });
          submitted = !!(chk && chk.data && (chk.data.data || chk.data));
        } catch (_) {}
        if (!submitted) throw fcReqError('finalize', e);
        finBody = { success: true, verifiedAfterUncertain: true };
      }
      const detail = { version: FC_INJECT_VERSION, success: true,
        requestMode: true, consent: 'ticked', consentMissing: [],
        photos: photoResults, finalized: true,
        message: 'Request Submit complete: saved, read back OK, consent saved and finalized.' };
      window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail }));
      try { seqStatusPill(''); } catch (_) {}
      return detail;
    } catch (err) {
      const detail = { version: FC_INJECT_VERSION, success: false,
        requestMode: true, consent: 'manual', consentMissing: [],
        message: err && err.message ? err.message : 'Request mode failed — press Auto-Fill instead.' };
      window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), { detail }));
      try { seqStatusPill(''); } catch (_) {}
      return detail;
    }
  }

  // (v146) Request-mode captcha OCR, like BRN check: capture the
  // current website captcha image, panel OCRs it in parallel with
  // the manual box, typed answer always wins, one bounded
  // refresh/retry, then the website's own Verify button runs.
  // Captcha token is never read, stored or logged here.
  let fcCaptchaOcrState = null;
  function fcCaptchaImageSrc() {
    try {
      const img = document.querySelector('.captcha-image img, img.captcha-image, .captcha-container img');
      const src = img && (img.currentSrc || img.src);
      if (src && /^data:image\//i.test(src)) return src;
      const nodes = getVueNodes();
      for (const v of (nodes.allVms || [])) {
        const cands = [v && v.captchaImage, v && v.$refs && v.$refs.nidCaptchaRef && v.$refs.nidCaptchaRef.captchaImage];
        for (const c of cands) if (c && /^data:image\//i.test(String(c))) return String(c);
      }
      return src || '';
    } catch (_) { return ''; }
  }
  function fcCaptchaInput() {
    try {
      return document.querySelector('.captcha-component input, .captcha-container + .v-input input, input[placeholder*="ক্যাপচা"], input[placeholder*="উত্তর"]');
    } catch (_) { return null; }
  }
  function fcCaptchaOcrArm(payload, attempt) {
    const image = fcCaptchaImageSrc();
    fcCaptchaOcrState = { attempt: attempt || 0, headId: fcPayloadHeadId(payload),
      image, at: Date.now(), submitted: false };
    window.dispatchEvent(new CustomEvent(fcEvent('AUTOFILL_RESULT'), {
      detail: { version: FC_INJECT_VERSION, success: true, requestMode: true,
        captchaOcrRequest: true, captchaImage: image, captchaAttempt: attempt || 0,
        message: 'Request: reading captcha… you can type the answer meanwhile.' }
    }));
  }
  fcOnWindow(fcEvent('CAPTCHA_ANSWER'), async (event) => {
    const d = (event && event.detail) || {};
    const st = fcCaptchaOcrState;
    if (!st || st.submitted) return;
    if (Number(d.attempt || 0) !== Number(st.attempt || 0)) return;
    const answer = String(d.answer || '').trim();
    const input = fcCaptchaInput();
    if (!answer || !input) {
      try { seqStatusPill('Request: captcha unreadable — type the answer and press Verify.'); } catch (_) {}
      return;
    }
    if (String(input.value || '').trim()) return; // typed wins
    st.submitted = true;
    try {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype, 'value');
      if (setter && setter.set) setter.set.call(input, answer);
      else input.value = answer;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (_) { input.value = answer; }
    await new Promise((r) => setTimeout(r, 250));
    if (String(input.value || '').trim() !== answer) return; // typed wins
    const btn = document.querySelector('.verify-btn, #verify-button')
      || [...document.querySelectorAll('button')].find((b) =>
        !b.closest('#fc-floating-root,#fc-helper-root,#fc-seq-status')
        && /verify|যাচাই/i.test(b.textContent || ''));
    if (!btn || btn.disabled) return;
    try { seqStatusPill('Request: verifying…'); } catch (_) {}
    btn.click();
    // Bounded one refresh/retry if captcha rejected.
    const t0 = Date.now();
    while (Date.now() - t0 < 20000) {
      await new Promise((r) => setTimeout(r, 500));
      const nodes = getVueNodes();
      if (fcStrictVerified(st.headId, nodes.allVms)
          || isHalnagadUpdatePath() || halnagadVmNow()) return;
      const errText = String(document.body && document.body.textContent || '');
      const rejected = /captcha.*(not correct|incorrect|invalid)|ক্যাপচা.*(সঠিক নয়|ভুল)/i.test(errText);
      const cleared = fcCaptchaInput() && !String(fcCaptchaInput().value || '').trim()
        && Date.now() - t0 > 4000;
      if ((rejected || cleared) && st.attempt < 1) {
        const refresh = document.querySelector('.captcha-container button, .captcha-component button');
        if (refresh) refresh.click();
        await new Promise((r) => setTimeout(r, 900));
        fcCaptchaOcrArm({ head: { nid: st.headId } }, st.attempt + 1);
        return;
      }
      if (rejected || cleared) {
        try { seqStatusPill('Request: captcha not accepted — type the answer and press Verify.'); } catch (_) {}
        return;
      }
    }
  });

  // --- Pull Draft photos (applicant photo / signature / house photo) ---
  // The form keeps its photos in the media component: fresh captures as data
  // URLs (imageDataUrl / signatureDataUrl / houseDataUrl), previews as URLs
  // (imageUrl / signUrl / houseImageUrl), and draft files as server paths
  // (draftStored*Path). Each slot is resolved to a data URL so the panel can
  // show it — same 1500px / JPEG 0.82 cap as the panel's own uploads.
  function pickFirst(obj, names) {
    if (!obj) return null;
    for (const n of names) {
      const v = obj[n];
      if (v !== undefined && v !== null && v !== '') return v;
    }
    return null;
  }

  // (v37) The payment section's MFS dropdown (data.mfs_name) is fed
  // by the server's mfss list — its ids are NOT the PMT 138 ids.
  // Resolve the provider's name from any VM carrying mfss, then map
  // the name to the PMT 138 id the panel's MFS dropdown uses
  // (679 Bkash … 684 No Account — the panel's MFS_PROVIDER_OPTIONS).
  const MFS_NAME_TO_PMT_ID = { bkash: 679, nagad: 680, rocket: 681, upay: 682, mcash: 683 };
  function mfsNameKey(name) {
    const s = String(name || '').toLowerCase();
    if (s.includes('বিকাশ') || s.includes('bkash')) return 'bkash';
    if (s.includes('নগদ') || s.includes('nagad')) return 'nagad';
    if (s.includes('রকেট') || s.includes('rocket')) return 'rocket';
    if (s.includes('উপায়') || s.includes('upay')) return 'upay';
    if (s.includes('এমক্যাশ') || s.includes('mcash') || s.includes('m-cash')) return 'mcash';
    return null;
  }
  function findMfsProviderName(vms, id) {
    for (const vm of (vms || [])) {
      if (!vm) continue;
      // (v40) The list can live on the VM or under its data object.
      const lists = [vm.mfss, vm.data && vm.data.mfss].filter((l) => Array.isArray(l));
      for (const list of lists) {
        const entry = list.find((e) => e && Number(e.id) === Number(id));
        if (entry) {
          const name = entry.value_en || entry.value_bn || entry.name_en || entry.name_bn || entry.name || entry.label || '';
          const key = mfsNameKey(name);
          if (key) return key;
        }
      }
    }
    return null;
  }

  // (v38) Clean display name for one option-list item: Bangla first.
  // Lookup lists render value_bn/value_en, geo lists name_bn/name_en
  // (see the itemToStr note) — unlike itemToStr, which concatenates
  // every label field for pattern matching, this returns ONE name.
  function itemDisplayName(it) {
    if (it === null || it === undefined) return '';
    if (typeof it !== 'object') return String(it).trim();
    return String(it.value_bn || it.name_bn || it.value_en || it.name_en || it.text || it.label_bn || it.label_en || it.label || it.title_bn || it.title_en || it.title || it.name || '').trim();
  }

  // (v38) Resolve one stored id to its display name through the
  // rendered controls: find the control bound to (scope, key) — e.g.
  // ('data', 'bank_name') or ('addressForm', 'division_id') — then
  // the item whose id matches. Returns { id, name } or null when the
  // control is not mounted or the id is not in its items. Takes the
  // controls list so it is unit-testable without a DOM.
  function resolveControlName(controls, scope, key, id) {
    const numId = Number(id);
    if (!Number.isFinite(numId)) return null;
    for (const c of (controls || [])) {
      if (!c || !c.vInst || !Array.isArray(c.vInst.items)) continue;
      const cls = classifyControl(c);
      if (cls.scope !== scope || cls.key !== key) continue;
      const item = c.vInst.items.find((it) => Number(optionItemId(c.vInst, it)) === numId);
      if (item !== undefined) return { id: numId, name: itemDisplayName(item) };
    }
    return null;
  }

  // (v38) Program additional fields (Family Card, program 24) — the
  // field labels from PMT_AND_PROGRAM_FIELDS.md (getApplicationPageData,
  // 2026-11-12). Used when the live displayAdditionalFields are not
  // mounted, so a pulled program value still has a name.
  const PROGRAM_FIELD_NAMES = {
    75: 'পরিবারে পুরুষ সদস্য সংখ্যা (No. of Male)',
    77: 'পরিবারে নারী সদস্য সংখ্যা (No. of Female)',
    142: 'পরিবারে হিজড়া সদস্য সংখ্যা (Hijra member)',
    96: 'সমাজসেবা অধিদপ্তর থেকে প্রশিক্ষণ/আর্থিক সুবিধা (DSS training/benefit)',
    138: 'মোবাইল ব্যাংকিং (MFS Account)',
    139: 'বিদেশে পুরুষ সদস্য (Male member in abroad)',
    140: 'বিদেশে মহিলা সদস্য (Female member in abroad)',
    141: 'বিদেশে হিজড়া সদস্য (Hijra member in abroad)'
  };
  // Value names for the count fields are the number itself (value_en
  // "0".."10"); DSS is 650 Yes / 651 No; MFS is the provider name.
  // The count fields' value ids are consecutive from a base (from
  // PMT_AND_PROGRAM_FIELDS.md): 75 from 716 (0), 77 from 726 (0 —
  // the list starts at 727 = 1, there is no 0), 142 from 709 (0),
  // 139 from 688 (0), 140 from 695 (0), 141 from 702 (0).
  const PROGRAM_COUNT_FIELDS = { 75: 'male', 77: 'female', 142: 'hijra', 139: 'abroad_male', 140: 'abroad_female', 141: 'abroad_hijra' };
  const PROGRAM_COUNT_BASE = { 75: 716, 77: 726, 142: 709, 139: 688, 140: 695, 141: 702 };
  function resolveProgramFieldName(displayFields, fieldId, valueId) {
    const fid = Number(fieldId), vid = Number(valueId);
    let fieldName = PROGRAM_FIELD_NAMES[fid] || `Program field ${fid}`;
    let valueName = '';
    if (Array.isArray(displayFields)) {
      for (const f of displayFields) {
        if (!f || typeof f !== 'object') continue;
        const fId = Number(f.additional_field_id ?? f.id ?? f.field_id ?? NaN);
        if (fId !== fid) continue;
        fieldName = itemDisplayName(f) || fieldName;
        const opts = f.additional_field_values || f.values || f.children || f.items || [];
        const opt = (Array.isArray(opts) ? opts : []).find((o) => o && Number(o.id ?? o.value) === vid);
        if (opt) valueName = itemDisplayName(opt);
        break;
      }
    }
    if (!valueName) {
      if (fid === 96) valueName = vid === 650 ? 'হ্যা (Yes)' : vid === 651 ? 'না (No)' : String(vid);
      else if (fid === 138) valueName = ({ 679: 'বিকাশ (Bkash)', 680: 'নগদ (Nagad)', 681: 'রকেট (Rocket)', 682: 'উপায় (Upay)', 683: 'এমক্যাশ (MCash)', 684: 'কোন হিসাব খোলা নাই (No Account)' })[vid] || String(vid);
      else if (PROGRAM_COUNT_BASE[fid] !== undefined) valueName = String(vid - PROGRAM_COUNT_BASE[fid]);
      else valueName = String(vid);
    }
    return { fieldName, valueName };
  }

  // (v38) Resolve one PMT answer to its question + answer names
  // through the live PMT variables (question + children), falling
  // back to the rendered PMT controls when the variables are not
  // loaded. Returns { question, answers: [{ id, name }] }.
  function resolvePmtAnswer(pmtVariables, controls, variableId, subRaw) {
    const qid = Number(variableId);
    const subIds = (Array.isArray(subRaw) ? subRaw : [subRaw]).map(Number).filter((n) => Number.isFinite(n) && n > 0);
    let question = `প্রশ্ন ${qid}`;
    const byId = new Map();
    if (Array.isArray(pmtVariables)) {
      const q = pmtVariables.find((x) => x && Number(x.id) === qid);
      if (q) {
        question = itemDisplayName(q) || question;
        for (const ch of (Array.isArray(q.children) ? q.children : [])) {
          if (ch) byId.set(Number(ch.id), itemDisplayName(ch));
        }
      }
    }
    if (!byId.size && Array.isArray(controls)) {
      for (const c of controls) {
        if (!c || !c.vInst || !Array.isArray(c.vInst.items)) continue;
        const ident = identifyDynamicControl(c);
        // (v38 fix) identifyDynamicControl returns null for a control
        // that is neither PMT nor program (bank / geo / lookup) — the
        // fill loop guards this, the pull's resolvePmtAnswer did not,
        // so the first non-PMT control on the page threw
        // "Cannot read properties of null (reading 'kind')" and the
        // whole pull died before sending anything.
        if (!ident) continue;
        if (ident.kind !== 'pmt' || Number(ident.id) !== qid) continue;
        for (const it of c.vInst.items) {
          if (it && typeof it === 'object') byId.set(Number(optionItemId(c.vInst, it)), itemDisplayName(it));
        }
        break;
      }
    }
    return { question, answers: subIds.map((id) => ({ id, name: byId.get(id) || String(id) })) };
  }

  function findMediaVm(vmHead, allVms) {
    // (v116) Shared selection with upload: connected, draft-marked
    // form -> draft VM, otherwise head.
    return selectMediaVm(vmHead, allVms, false) || vmHead || null;
  }
  function blobToDataUrl(blob, opts) {
    const o = opts || {};
    const ms = Math.max(1, Math.min(Number(o.timeoutMs) || 8000,
      o.deadline ? Math.max(1, o.deadline - Date.now()) : 8000));
    return new Promise((resolve, reject) => {
      let done = false;
      const finish = (fn, v) => { if (!done) { done = true; clearTimeout(timer); clearInterval(poll); fn(v); } };
      const timer = setTimeout(() => {
        const e = new Error('Photo FileReader timed out'); e.code = 'FC_BOUNDED_TIMEOUT'; e.timedOut = true;
        finish(reject, e);
      }, ms);
      const poll = setInterval(() => {
        let stopped = false;
        try { stopped = !!(o.stopToken && o.stopToken.stopped)
          || (typeof o.stopCheck === 'function' && o.stopCheck()); } catch (_) {}
        if (stopped) {
          const e = new Error('Photo FileReader stopped by user'); e.code = 'FC_STOPPED'; e.stopped = true;
          finish(reject, e);
        }
      }, 50);
      try { if (timer.unref) timer.unref(); if (poll.unref) poll.unref(); } catch (_) {}
      const r = new FileReader();
      r.onerror = () => finish(reject, new Error('Could not read image'));
      r.onload = () => finish(resolve, r.result);
      try { r.readAsDataURL(blob); } catch (e) { finish(reject, e); }
    });
  }

  function downscaleDataUrl(dataUrl, opts) {
    const o = opts || {};
    const ms = Math.max(1, Math.min(Number(o.timeoutMs) || 8000,
      o.deadline ? Math.max(1, o.deadline - Date.now()) : 8000));
    return new Promise((resolve, reject) => {
      let done = false;
      const finish = (fn, v) => { if (!done) { done = true; clearTimeout(timer); clearInterval(poll); fn(v); } };
      const timer = setTimeout(() => {
        const e = new Error('Photo decode timed out'); e.code = 'FC_BOUNDED_TIMEOUT'; e.timedOut = true;
        finish(reject, e);
      }, ms);
      const poll = setInterval(() => {
        let stopped = false;
        try { stopped = !!(o.stopToken && o.stopToken.stopped)
          || (typeof o.stopCheck === 'function' && o.stopCheck()); } catch (_) {}
        if (stopped) {
          const e = new Error('Photo decode stopped by user'); e.code = 'FC_STOPPED'; e.stopped = true;
          finish(reject, e);
        }
      }, 50);
      try { if (timer.unref) timer.unref(); if (poll.unref) poll.unref(); } catch (_) {}
      const img = new Image();
      img.onerror = () => finish(resolve, dataUrl);
      img.onload = () => {
        try {
          const maxDim = 1500;
          const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
          if (scale >= 1) { finish(resolve, dataUrl); return; }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          finish(resolve, canvas.toDataURL('image/jpeg', 0.82));
        } catch (_) { finish(resolve, dataUrl); }
      };
      img.src = dataUrl;
    });
  }

  // Trusted photo URL (v89): same-origin, https bhata/gateway, or
  // localhost dummy. Only trusted URLs may receive the site's
  // authenticated fetchers ($axios / fetchStorageFile) or be linked
  // by storage key; arbitrary https gets a plain omit-credentials
  // fetch, arbitrary http is refused.
  function isTrustedPhotoUrl(value) {
    const v = String(value || '');
    if (/^data:image\//i.test(v)) return true;
    try {
      const u = new URL(v, (typeof location !== 'undefined' && location.href) || undefined);
      if (typeof location !== 'undefined' && u.origin === location.origin) return true;
      if (u.protocol === 'https:' && (u.hostname === 'bhata.gov.bd' || u.hostname.endsWith('.bhata.gov.bd'))) return true;
      if ((u.protocol === 'http:' || u.protocol === 'https:')
        && (u.hostname === 'localhost' || u.hostname === '127.0.0.1')) return true;
      return false;
    } catch (_) { return false; }
  }
  async function urlToDataUrl(url, opts) {
    // (v97) Non-data photo-byte fetch must not hang the pull/queue:
    // abort + timeout (8s default; photoWatchState.fetchTimeoutMs
    // is the test/ops knob). Inlined so this stays self-contained
    // for the photo tests' extraction.
    const o = opts || {};
    let ms = (typeof photoWatchState !== 'undefined' && Number(photoWatchState.fetchTimeoutMs) > 0)
      ? Number(photoWatchState.fetchTimeoutMs) : 8000;
    if (Number(o.timeoutMs) > 0) ms = Math.min(ms, Number(o.timeoutMs));
    if (o.deadline) ms = Math.min(ms, Math.max(1, o.deadline - Date.now()));
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timer = null;
    try {
      const blob = await Promise.race([
        (async () => {
          const res = await fetch(url, {
            credentials: 'omit', referrerPolicy: 'no-referrer',
            ...(controller ? { signal: controller.signal } : {})
          });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.blob();
        })(),
        new Promise((_, reject) => {
          timer = setTimeout(() => {
            try { if (controller) controller.abort(); } catch (_) {}
            reject(new Error('Photo fetch timed out'));
          }, ms);
        })
      ]);
      return downscaleDataUrl(await blobToDataUrl(blob, { ...o, timeoutMs: ms }), { ...o, timeoutMs: ms });
    } finally { if (timer) clearTimeout(timer); }
  }

  // The site's own preview helper (getFamilyCardMediaPreviewUrl /
  // resolveStorageMediaUrl) turns a stored path or a relative URL into
  // a fetchable preview URL. The site's template calls it on imageUrl /
  // signUrl itself — the old resolver only called it on the
  // draftStored*Path fields, so a saved draft whose photo lives in
  // imageUrl (a relative path) never resolved (v27 fix).
  async function previewPathToDataUrl(path, mediaVm, opts) {
    if (typeof path !== 'string' || !path.trim()) return null;
    const p = path.trim();
    // (v37) The site's own preview URL for a stored photo path: its
    // getFamilyCardMediaPreviewUrl / resolveStorageMediaUrl turns a
    // storage key into https://gateway.bhata.gov.bd/cloud/<key>
    // (app.ea9222ad: u() builds `${base}/cloud/${key}` unless the key
    // already starts with cloud/ or storage/; the base is the gateway
    // host). A plain fetch() to that host fails — the gateway does not
    // serve the bytes to a cross-origin fetch (no CORS / no session
    // cookies) — while the site's own <img> loads the same URL fine.
    // So when the byte fetch fails, hand the URL itself back: the
    // panel shows it with a plain <img>, exactly like the site's
    // template does. Only absolute http(s) URLs are ever returned as
    // a display fallback — a relative path would resolve against the
    // panel's own origin and break. (Inlined here so the function
    // stays self-contained for the photo tests' extraction.)
    const gatewayUrl = (u) => {
      if (!u || typeof u !== 'string') return null;
      const s = u.trim();
      if (!s) return null;
      if (s.startsWith('data:')) return s;
      if (/^https?:\/\//i.test(s)) return s;
      const rel = s.replace(/^\/+/, '');
      return (rel.startsWith('cloud/') || rel.startsWith('storage/'))
        ? `https://gateway.bhata.gov.bd/${rel}`
        : `https://gateway.bhata.gov.bd/cloud/${rel}`;
    };
    const helper = mediaVm && (mediaVm.getFamilyCardMediaPreviewUrl || mediaVm.resolveStorageMediaUrl);
    let previewUrl = null;
    if (typeof helper === 'function') {
      try {
        let u = helper.call(mediaVm, p);
        if (u && typeof u.then === 'function') {
          const ms = Math.max(1, Math.min(8000,
            (opts && opts.deadline) ? opts.deadline - Date.now() : 8000));
          u = await Promise.race([u, new Promise((_, reject) => {
            const t = setTimeout(() => reject(new Error('Photo preview helper timed out')), ms);
            try { if (t.unref) t.unref(); } catch (_) {}
          })]);
        }
        if (typeof u === 'string' && u) previewUrl = u;
      } catch (_) {}
    }
    // No helper (or it gave nothing): build the preview URL the way
    // the site's own resolver does.
    if (!previewUrl) previewUrl = gatewayUrl(p);
    if (typeof previewUrl === 'string' && previewUrl) {
      if (previewUrl.startsWith('data:image')) {
        try { return await downscaleDataUrl(previewUrl, opts); } catch (e) { if (e && (e.timedOut || e.stopped)) throw e; return previewUrl; }
      }
      const abs = /^https?:\/\//i.test(previewUrl) ? previewUrl : gatewayUrl(previewUrl);
      if (abs) {
        try { return await urlToDataUrl(abs, opts); } catch (e) { if (e && (e.timedOut || e.stopped)) throw e;
          // (v37) Bytes unreachable, but the preview URL itself is
          // what the site's template puts in an <img> — return it so
          // the panel can still show the photo.
          return isTrustedPhotoUrl(abs) ? abs : null;
        }
      }
    }
    return null;
  }

  // True when the form holds any reference to this slot's photo
  // (file, data URL, preview URL or stored path) — even if loading it
  // fails. Lets the panel tell "no photo on the form" apart from
  // "photo exists but could not be loaded" (v27).
  function hasPhotoReference(slot, mediaVm, d) {
    const any = (obj, names) => names.some((n) => {
      const v = obj && obj[n];
      return v !== undefined && v !== null && v !== '';
    });
    return any(d, slot.files) || any(mediaVm, slot.files)
      || any(d, slot.dataUrls) || any(mediaVm, slot.dataUrls)
      || any(d, slot.urls) || any(mediaVm, slot.urls)
      || any(d, slot.paths) || any(mediaVm, slot.paths);
  }

  async function resolvePulledImage(slot, mediaVm, d) {
    // 1. Fresh File/Blob on the form (uploaded, not saved yet).
    const file = pickFirst(d, slot.files) || pickFirst(mediaVm, slot.files);
    if (typeof Blob !== 'undefined' && file instanceof Blob) {
      return downscaleDataUrl(await blobToDataUrl(file));
    }
    // 2. In-memory data URL (fresh capture / processed image).
    const dataUrl = pickFirst(mediaVm, slot.dataUrls) || pickFirst(d, slot.dataUrls);
    if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image') && !isPlaceholderPhotoValue(dataUrl)) {
      return downscaleDataUrl(dataUrl);
    }
    // 3. Preview URL — a data: URL, an http(s) URL, or a stored path
    // (relative). The site renders imageUrl/signUrl/houseImageUrl
    // straight into <img> src, so a relative value is a real photo
    // that the preview helper (or a plain fetch) can resolve (v27).
    const url = pickFirst(mediaVm, slot.urls) || pickFirst(d, slot.urls);
    if (typeof url === 'string' && url.startsWith('data:image')) {
      return downscaleDataUrl(url);
    }
    if (typeof url === 'string' && url && !isPlaceholderPhotoValue(url)) {
      const got = await previewPathToDataUrl(url, mediaVm);
      if (got) return got;
    }
    // 4. Server path only — ask the site's own helper for a preview URL.
    const path = pickFirst(mediaVm, slot.paths) || pickFirst(d, slot.paths);
    if (typeof path === 'string' && path && !isPlaceholderPhotoValue(path)) {
      const got = await previewPathToDataUrl(path, mediaVm);
      if (got) return got;
    }
    return null;
  }

  const PULLED_IMAGE_SLOTS = [
    { key: 'image', name: 'Applicant Photo', dataUrls: ['imageDataUrl'], urls: ['imageUrl'], files: ['image'], paths: ['draftStoredImagePath', 'storedImagePath'] },
    { key: 'signature', name: 'Signature', dataUrls: ['signatureDataUrl'], urls: ['signUrl'], files: ['signature'], paths: ['draftStoredSignaturePath', 'storedSignaturePath'] },
    { key: 'house_image', name: 'House Photo', dataUrls: ['houseDataUrl'], urls: ['houseImageUrl'], files: ['house_image'], paths: ['draftStoredHouseImagePath', 'storedHouseImagePath'] },
    { key: 'nominee_image', name: 'Nominee Photo', dataUrls: ['nomineeImageDataUrl'], urls: ['nomineeImageUrl'], files: ['nominee_image'], paths: ['draftStoredNomineeImagePath', 'storedNomineeImagePath'] },
    { key: 'nominee_signature', name: 'Nominee Signature', dataUrls: ['nomineeSignatureDataUrl'], urls: ['nomineeSignUrl'], files: ['nominee_signature'], paths: ['draftStoredNomineeSignaturePath', 'storedNomineeSignaturePath'] }
  ];

  async function collectPulledImages(vmHead, allVms, d) {
    const mediaVm = findMediaVm(vmHead, allVms);
    // Slots resolve in parallel, each with its own 10s cap — one slow
    // photo no longer eats the whole pull's time (the old code raced
    // all slots together against a single 8s timer, v27).
    const results = await Promise.all(PULLED_IMAGE_SLOTS.map(async (slot) => {
      try {
        const dataUrl = await Promise.race([
          resolvePulledImage(slot, mediaVm, d),
          new Promise((resolve) => setTimeout(() => resolve(null), 10000))
        ]);
        if (dataUrl) return { ok: true, slot: slot.key, name: slot.name, dataUrl };
        const ref = hasPhotoReference(slot, mediaVm, d);
        return { ok: false, name: slot.name, reason: ref ? 'photo exists but could not be loaded' : 'no photo on the form' };
      } catch (_) {
        return { ok: false, name: slot.name, reason: 'could not be loaded' };
      }
    }));
    const images = results.filter((r) => r.ok).map((r) => ({ slot: r.slot, name: r.name, dataUrl: r.dataUrl }));
    // A slot with no photo on the form is listed by name alone (the
    // normal case — the user never uploaded one). A slot whose photo
    // EXISTS but could not be loaded carries its reason, because that
    // is the case the user needs to act on.
    const missing = results.filter((r) => !r.ok).map((r) => (r.reason === 'no photo on the form' ? r.name : `${r.name} (${r.reason})`));
    return { images, missing };
  }

  // --- Autofill photo upload (v41) ---
  // The panel's pulled draft photos (state.pulledImages — from a Pull
  // or from an imported JSON export) never reached the form: Auto-Fill
  // only wrote text/selects, so a new form stayed photo-less even
  // though the panel showed the photos. The fix drives the SITE's own
  // upload: fetch the photo bytes, build a File, and call the form
  // component's uploadMediaField — the same method the form's own
  // picker uses, so the stored path, the preview URL, the media token
  // and the upload state all land exactly as if the user had picked
  // the file on the form, and submit works. Empty-only like every
  // other fill write: a slot that already has a stored path
  // (draftStored*Path / stored*Path) or a file the user just picked
  // on the form is skipped, never re-uploaded. One failed photo never
  // blocks the others or the text fill.
  const AUTOFILL_PHOTO_FIELDS = ['image', 'signature', 'house_image', 'nominee_image', 'nominee_signature'];

  function findUploadMediaVm(vmHead, allVms) {
    return selectMediaVm(vmHead, allVms, true);
  }
  const HALNAGAD_PHOTO_KEYS = {
    image: { file: 'imageFile', dataUrl: 'imageDataUrl', preview: 'imageUrl' },
    signature: { file: 'signatureFile', dataUrl: 'signatureDataUrl', preview: 'signUrl' },
    house_image: { file: 'houseFile', dataUrl: 'houseDataUrl', preview: 'houseImageUrl' },
    nominee_image: { file: 'nomineeImageFile', dataUrl: 'nomineeImageDataUrl', preview: 'nomineeImageUrl' },
    nominee_signature: { file: 'nomineeSignatureFile', dataUrl: 'nomineeSignatureDataUrl', preview: 'nomineeSignUrl' }
  };
  function isHalnagadMediaVm(mediaVm) {
    // (v116) Tightened: no-upload + dataUrls alone is a normal VM
    // missing its method, never halnagad direct-set. Halnagad
    // needs its route or shape markers too.
    return !!(mediaVm && mediaVmMarkers(mediaVm).halnagad);
  }

  // (v79) Stored path reader for BOTH site components. The normal
  // family-card/draft component (saved bundle) has NO
  // getStoredMediaPath method — only getMediaStoredPathKey +
  // draftStored* keys; getStoredMediaPath exists only on the online
  // mixin. Reading only that method made every normal slot look
  // empty: occupied pulled photos were not skipped, replacements
  // were not cleared/counted/restored, and the recheck + 45s
  // watcher never saw the new/old path, so a late draft load could
  // revert the photo with no heal until a second click.
  function storedMediaPath(mediaVm, field) {
    try {
      if (!mediaVm) return null;
      const spec = (typeof MEDIA_SLOT_KEYS !== 'undefined') ? MEDIA_SLOT_KEYS[field] : null;
      const kind0 = mediaVmKind(mediaVm);
      let siteKey = null;
      if (typeof mediaVm.getMediaStoredPathKey === 'function') {
        try { siteKey = mediaVm.getMediaStoredPathKey(field); } catch (_) {}
      }
      // Site key first when it is the draft key; draft keys before
      // online keys so a stale online path never masks draft state.
      if (kind0==='draft' && siteKey && String(siteKey).startsWith('draftStored') && mediaVm[siteKey]) {
        return mediaVm[siteKey];
      }
      if (spec) {
        for (const k of spec.stored) {
          if (kind0==='draft' && k.startsWith('draftStored') && mediaVm[k]) return mediaVm[k];
        }
      }
      if (siteKey && mediaVm[siteKey]) return mediaVm[siteKey];
      if (spec) {
        for (const k of spec.stored) if ((kind0!=='draft'||k.startsWith('draftStored')) && (kind0!=='online'||!k.startsWith('draftStored')) && mediaVm[k]) return mediaVm[k];
      }
      if (typeof mediaVm.getStoredMediaPath === 'function') {
        const p = mediaVm.getStoredMediaPath(field);
        if (p) return p;
      }
    } catch (_) {}
    return null;
  }
  function mediaSlotHasPhoto(mediaVm, field) {
    try {
      if (storedMediaPath(mediaVm, field)) return true;
      const d = mediaVm && mediaVm.data;
      if (d && d[field] instanceof File) return true;
      // The newer form component keeps picked files in *File fields.
      const fileKey = (HALNAGAD_PHOTO_KEYS[field] && HALNAGAD_PHOTO_KEYS[field].file) || null;
      if (fileKey && mediaVm && mediaVm[fileKey] instanceof File) return true;
      // (v64) Halnagad: an existing beneficiary photo shows as a
      // preview/data URL with no stored-path key — empty-only guard
      // must see it, or Auto-Fill overwrites the site's photo.
      const hk = HALNAGAD_PHOTO_KEYS[field];
      // (v97/v98) A generic placeholder preview (halnagad save/load
      // wipe) is not a photo on the form — restore must not skip.
      if (hk && isHalnagadMediaVm(mediaVm)
        && (!isPlaceholderPhotoValue(mediaVm[hk.dataUrl]) || !isPlaceholderPhotoValue(mediaVm[hk.preview]))) return true;
      // Normal form: a preview with no stored path (draft preview
      // loaded, stored key cleared) is still a photo on the form —
      // a pulled no-replace entry must not overwrite it.
      const spec = (typeof MEDIA_SLOT_KEYS !== 'undefined') ? MEDIA_SLOT_KEYS[field] : null;
      if (spec && !isHalnagadMediaVm(mediaVm)) {
        for (const k of spec.preview) {
          if (!isPlaceholderPhotoValue(mediaVm[k]) || (d && !isPlaceholderPhotoValue(d[k]))) return true;
        }
      }
    } catch (_) {}
    return false;
  }

  // (v114) Normalize every source (capture/pull/import/https) to a
  // site-accepted JPEG within the slot limit. Panel captures were
  // already fitted, but pulled/imported applicant PNG/WebP or a
  // >200KB JPEG reached uploadMediaField unchanged and could be
  // rejected while signature/house landed.
  async function normalizePhotoFile(blob, field, opts) {
    const o = opts || {};
    const deadline = Math.min(o.deadline || Infinity,
      Date.now() + (Number(o.timeoutMs) > 0 ? Math.min(15000, Number(o.timeoutMs)) : 15000));
    const bounded = (factory, label, capMs) => {
      if (typeof setTimeout !== 'function') return Promise.resolve(factory());
      const ms = Math.max(1, Math.min(capMs || 8000, deadline - Date.now()));
      let timer = null, poll = null, done = false;
      return new Promise((resolve, reject) => {
        const finish = (fn, v) => {
          if (done) return; done = true;
          if (timer) clearTimeout(timer); if (poll) clearInterval(poll); fn(v);
        };
        let result;
        try { result = typeof factory === 'function' ? factory() : factory; }
        catch (e) { finish(reject, e); return; }
        Promise.resolve(result).then((v) => finish(resolve, v), (e) => finish(reject, e));
        timer = setTimeout(() => {
          const e = new Error(label + ' timed out'); e.code = 'FC_BOUNDED_TIMEOUT'; e.timedOut = true;
          finish(reject, e);
        }, ms);
        poll = setInterval(() => {
          let stopped = false;
          try { stopped = !!(o.stopToken && o.stopToken.stopped)
            || (typeof o.stopCheck === 'function' && o.stopCheck()); } catch (_) {}
          if (stopped) {
            const e = new Error(label + ' stopped by user'); e.code = 'FC_STOPPED'; e.stopped = true;
            finish(reject, e);
          }
        }, 50);
        try { if (timer.unref) timer.unref(); if (poll.unref) poll.unref(); } catch (_) {}
      });
    };
    const limit = 204800; // halnagad image save: 200KB every slot
    const name = field + '.jpg';
    if (!blob || !blob.size) throw new Error('Empty photo');
    const forceJpeg = !!(opts && opts.forceJpeg);
    if (blob.size <= limit && (forceJpeg
      ? /^image\/(jpeg|jpg)$/i.test(blob.type || '')
      : /^image\/(jpeg|jpg|png|webp)$/i.test(blob.type || ''))) {
      return new File([blob], name, { type: blob.type });
    }
    let bitmap = null;
    let objectUrl = '';
    try {
      if (typeof createImageBitmap === 'function') bitmap = await bounded(() => createImageBitmap(blob), 'Photo bitmap decode', 8000);
      else {
        objectUrl = URL.createObjectURL(blob);
        bitmap = await bounded(() => new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = objectUrl;
        }), 'Photo image decode', 8000);
      }
      let w = bitmap.width || bitmap.naturalWidth;
      let h = bitmap.height || bitmap.naturalHeight;
      if (!w || !h) throw new Error('Photo could not be decoded');
      for (let round = 0; round < 8; round++) {
        for (const q of [0.85, 0.75, 0.65, 0.55, 0.45, 0.35]) {
          const cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(w));
          cv.height = Math.max(1, Math.round(h));
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(bitmap, 0, 0, cv.width, cv.height);
          const out = await bounded(() => new Promise((resolve) => cv.toBlob(resolve, 'image/jpeg', q)), 'Photo canvas encode', 5000);
          if (out && out.size <= limit) return new File([out], name, { type: 'image/jpeg' });
        }
        w *= 0.8; h *= 0.8;
      }
      throw new Error('Photo could not be reduced to the site size limit');
    } finally {
      try { if (bitmap && bitmap.close) bitmap.close(); } catch (_) {}
      try { if (objectUrl) URL.revokeObjectURL(objectUrl); } catch (_) {}
    }
  }

  async function photoFileToDataUrl(file, opts) {
    const o = opts || {};
    const ms = Math.max(1, Math.min(Number(o.timeoutMs) || 8000,
      o.deadline ? o.deadline - Date.now() : 8000));
    const bounded = (factory, label) => {
      if (typeof setTimeout !== 'function') return Promise.resolve(factory());
      let timer = null, poll = null, done = false;
      return new Promise((resolve, reject) => {
        const finish = (fn, v) => {
          if (done) return; done = true;
          if (timer) clearTimeout(timer); if (poll) clearInterval(poll); fn(v);
        };
        let result;
        try { result = factory(); } catch (e) { finish(reject, e); return; }
        Promise.resolve(result).then((v) => finish(resolve, v), (e) => finish(reject, e));
        timer = setTimeout(() => {
          const e = new Error(label + ' timed out'); e.code = 'FC_BOUNDED_TIMEOUT'; e.timedOut = true;
          finish(reject, e);
        }, ms);
        poll = setInterval(() => {
          let stopped = false;
          try { stopped = !!(o.stopToken && o.stopToken.stopped)
            || (typeof o.stopCheck === 'function' && o.stopCheck()); } catch (_) {}
          if (stopped) {
            const e = new Error(label + ' stopped by user'); e.code = 'FC_STOPPED'; e.stopped = true;
            finish(reject, e);
          }
        }, 50);
        try { if (timer.unref) timer.unref(); if (poll.unref) poll.unref(); } catch (_) {}
      });
    };
    if (file && typeof file.arrayBuffer === 'function') {
      const bytes = new Uint8Array(await bounded(() => file.arrayBuffer(), 'Photo arrayBuffer read'));
      let bin = '';
      for (let i = 0; i < bytes.length; i += 32768) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
      }
      return 'data:' + (file.type || 'image/jpeg') + ';base64,' + btoa(bin);
    }
    return bounded(() => new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    }), 'Photo FileReader');
  }
  async function pulledPhotoToFile(mediaVm, dataUrl, field, opts) {
    const name = field + '.jpg';
    const rawPhoto = typeof dataUrl === 'string' ? dataUrl.trim() : dataUrl;
    // (v141) Stripped/placeholder entries have no bytes: name it
    // honestly instead of a fetch failure.
    if (typeof rawPhoto === 'string' && rawPhoto
        && !rawPhoto.startsWith('data:')
        && typeof isPlaceholderPhotoValue === 'function'
        && isPlaceholderPhotoValue(rawPhoto)) {
      throw new Error('Photo bytes missing (stripped/placeholder) — re-add the photo in the panel');
    }
    if (typeof rawPhoto === 'string' && rawPhoto.startsWith('blob:')) {
      // A panel-origin blob: URL is invalid in the form origin.
      // The panel converts blob photos to dataURL before payload;
      // an old payload reaching here cannot be read.
      throw new Error('Photo blob URL cannot be read on the form — re-add the photo in the panel');
    }
    const bareB64 = typeof rawPhoto === 'string'
      && /^[A-Za-z0-9+/=\s]{100,}$/.test(rawPhoto)
      ? 'data:image/jpeg;base64,' + rawPhoto.replace(/\s+/g, '') : null;
    const dataPhoto = bareB64
      || (typeof rawPhoto === 'string' && rawPhoto.startsWith('data:')
        ? rawPhoto : null);
    if (dataPhoto) {
      // (v141) Manual dataURL decode — fetch(data:) is blocked by
      // CSP on some tablets and failed all three live photos.
      const comma = dataPhoto.indexOf(',');
      if (comma < 0) throw new Error('Photo data is incomplete — re-add the photo in the panel');
      const meta = dataPhoto.slice(5, comma);
      const mime = (meta.split(';')[0] || 'image/jpeg').trim() || 'image/jpeg';
      const body = dataPhoto.slice(comma + 1);
      let bytes;
      if (/;base64/i.test(meta)) {
        let bin;
        try { bin = atob(body.replace(/\s+/g, '')); }
        catch (_) { throw new Error('Photo data is corrupt — re-add the photo in the panel'); }
        bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      } else {
        const text = decodeURIComponent(body);
        bytes = new Uint8Array(text.length);
        for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i) & 0xff;
      }
      if (!bytes.length) throw new Error('Photo data is empty — re-add the photo in the panel');
      return normalizePhotoFile(new Blob([bytes], { type: mime }), field, opts);
    }
    // (v141) Relative stored path: resolve through the site's own
    // preview helper, else the gateway cloud URL the site builds.
    if (typeof rawPhoto === 'string' && rawPhoto
        && !/^https?:\/\//i.test(rawPhoto)) {
      let resolved = null;
      const helper = mediaVm && (mediaVm.resolveStorageMediaUrl
        || mediaVm.getFamilyCardMediaPreviewUrl);
      if (typeof helper === 'function') {
        try {
          const u = helper.call(mediaVm, rawPhoto);
          if (typeof u === 'string' && /^https:\/\//i.test(u)) resolved = u;
        } catch (_) {}
      }
      if (!resolved) {
        const rel = rawPhoto.replace(/^\/+/, '');
        resolved = (rel.startsWith('cloud/') || rel.startsWith('storage/'))
          ? 'https://gateway.bhata.gov.bd/' + rel
          : 'https://gateway.bhata.gov.bd/cloud/' + rel;
      }
      dataUrl = resolved;
    } else {
      dataUrl = rawPhoto;
    }
    // An https preview URL (a pulled photo whose bytes the pull could
    // not fetch): the bytes must come from the page, and there are
    // three routes, tried in order — the failure that bit v41 was
    // stopping at the first one. (a) The site's own fetcher rewrites
    // the gateway URL and fetches with credentials:"omit". (b) The
    // site's own $axios GET as a blob — the authenticated call the
    // page's API uses — for the case where the file endpoint wants
    // the session/token rather than failing on CORS. (c) A plain
    // omit-credentials fetch, for a CORS-allowed host. If all three
    // fail the slot is reported (never silently dropped) with a
    // reason the status message shows.
    const toFile = (blob) => {
      if (!blob || !blob.size) return null;
      return new File([blob], name, { type: blob.type || 'image/jpeg' });
    };
    const trustedPhoto = isTrustedPhotoUrl(dataUrl);
    if (!trustedPhoto && !/^https:\/\//i.test(String(dataUrl || ''))) {
      throw new Error('Untrusted photo URL refused');
    }
    // (v97) Every non-data byte route times out (8s default) and
    // aborts where the route supports a signal, so one hung fetch
    // cannot stall the serialized photo queue / halnagad watcher.
    // data: photos above are local and are not timed. Inlined so
    // this stays self-contained for the photo tests' extraction.
    let timeoutMs = (typeof photoWatchState !== 'undefined' && Number(photoWatchState.fetchTimeoutMs) > 0)
      ? Number(photoWatchState.fetchTimeoutMs) : 8000;
    if (opts && Number(opts.timeoutMs) > 0) timeoutMs = Math.min(timeoutMs, Number(opts.timeoutMs));
    if (opts && opts.deadline) timeoutMs = Math.min(timeoutMs, Math.max(1, opts.deadline - Date.now()));
    const withTimeout = async (factory) => {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      let timer = null, poll = null;
      try {
        return await Promise.race([
          factory(controller ? controller.signal : undefined),
          new Promise((_, reject) => {
            timer = setTimeout(() => {
              try { if (controller) controller.abort(); } catch (_) {}
              const e = new Error('Photo fetch timed out'); e.code = 'FC_BOUNDED_TIMEOUT'; e.timedOut = true;
              reject(e);
            }, timeoutMs);
            poll = setInterval(() => {
              let stopped = false;
              try { stopped = !!(opts && opts.stopToken && opts.stopToken.stopped)
                || (opts && typeof opts.stopCheck === 'function' && opts.stopCheck()); } catch (_) {}
              if (stopped) {
                try { if (controller) controller.abort(); } catch (_) {}
                const e = new Error('Photo fetch stopped by user'); e.code = 'FC_STOPPED'; e.stopped = true;
                reject(e);
              }
            }, 50);
            try { if (timer.unref) timer.unref(); if (poll.unref) poll.unref(); } catch (_) {}
          })
        ]);
      } finally { if (timer) clearTimeout(timer); if (poll) clearInterval(poll); }
    };
    if (trustedPhoto && mediaVm && typeof mediaVm.fetchStorageFile === 'function') {
      try {
        const f = await withTimeout(() => mediaVm.fetchStorageFile(dataUrl, name));
        if (f) return normalizePhotoFile(f, field, opts);
      } catch (e) { if (e && (e.timedOut || e.stopped)) throw e; }
    }
    if (trustedPhoto && mediaVm && mediaVm.$axios && typeof mediaVm.$axios.get === 'function') {
      try {
        const r = await withTimeout((signal) => mediaVm.$axios.get(dataUrl, {
          responseType: 'blob', ...(signal ? { signal } : {})
        }));
        const f = toFile(r && r.data);
        if (f) return normalizePhotoFile(f, field, opts);
      } catch (e) { if (e && (e.timedOut || e.stopped)) throw e; }
    }
    try {
      const f = await withTimeout(async (signal) => {
        const res = await fetch(dataUrl, {
          credentials: 'omit', referrerPolicy: 'no-referrer',
          ...(signal ? { signal } : {})
        });
        return res.ok ? toFile(await res.blob()) : null;
      });
      if (f) return normalizePhotoFile(f, field, opts);
    } catch (e) { if (e && (e.timedOut || e.stopped)) throw e; }
    throw new Error('Could not fetch photo bytes');
  }

  // The pulled photo URL itself IS the stored file — the part after
  // /cloud/ (or /storage/) is the storage key the server already
  // holds. The browser can DISPLAY the photo (an <img> or a
  // navigation needs no CORS) while the page still cannot READ its
  // bytes (fetch/<img>+canvas/$axios all need the gateway's CORS
  // headers, which it does not send) — but the bytes are not needed:
  // the site's own draft loader (applyDraftMediaFromStorage +
  // appendDraftMediaToFormData) attaches a draft's photos by
  // REFERENCE — stored key + preview URL, never a download — and the
  // submit then sends that key. So when the byte routes fail, link
  // the already-stored file instead of uploading it again.
  function storageKeyFromPhotoUrl(url) {
    if (typeof url !== 'string') return null;
    const m = url.match(/\/(?:cloud|storage)\/(.+)$/);
    if (!m) return null;
    return m[1].replace(/^\/+/, '').replace(/[?#].*$/, '');
  }

  function linkPulledPhoto(mediaVm, dataUrl, field) {
    if (!isTrustedPhotoUrl(dataUrl)) return false;
    const key = storageKeyFromPhotoUrl(dataUrl);
    if (!key || !mediaVm) return false;
    // (v116) Link only into the selected component's own key set.
    // Draft VM: only a qualifying draft-media key counts — a
    // non-draft stored file must not clear draft-missing or count
    // as landed (byte upload / honest failure instead). Online VM:
    // online stored key only, never draftStored*.
    const kind = mediaVmKind(mediaVm);
    if (kind === 'halnagad') return false;
    const DRAFT_STORED = { image: 'draftStoredImagePath', signature: 'draftStoredSignaturePath', house_image: 'draftStoredHouseImagePath', nominee_image: 'draftStoredNomineeImagePath', nominee_signature: 'draftStoredNomineeSignaturePath' };
    const ONLINE_STORED = { image: 'storedImagePath', signature: 'storedSignaturePath', house_image: 'storedHouseImagePath', nominee_image: 'storedNomineeImagePath', nominee_signature: 'storedNomineeSignaturePath' };
    const PREVIEW = { image: 'imageUrl', signature: 'signUrl', house_image: 'houseImageUrl', nominee_image: 'nomineeImageUrl', nominee_signature: 'nomineeSignUrl' };
    const isDraft = kind === 'draft';
    // (v141) Site stored-path rule is broader than draft-media:
    // an applications/... storage key (except legacy
    // applications/images|signatures|nominees) is a real stored
    // file. Pulled gateway photos carry such keys; refusing the
    // link after CORS byte-fetch failure dead-ended all three
    // slots as 'Could not fetch photo bytes'.
    const draftKeyOk = isStoredDraftMediaPath(key)
      || (/(^|\/)applications\//i.test(key)
        && !/(^|\/)applications\/(images|signatures|nominees)\//i.test(key));
    if (isDraft && !draftKeyOk) return false;
    const storedKey = isDraft ? DRAFT_STORED[field] : ONLINE_STORED[field];
    if (!storedKey) return false;
    let previewKey = PREVIEW[field] || null;
    try {
      if (typeof mediaVm.getMediaPreviewKey === 'function') {
        previewKey = mediaVm.getMediaPreviewKey(field) || previewKey;
      }
    } catch (_) {}
    let linkChanged = false;
    const setKey = (k, v) => {
      if (!k || (k in mediaVm && typeof sameModelValue === 'function' && sameModelValue(mediaVm[k], v))) return false;
      if (!k || (k in mediaVm && mediaVm[k] === v)) return false;
      try { if (typeof mediaVm.$set === 'function') mediaVm.$set(mediaVm, k, v); else mediaVm[k] = v; } catch (_) { try { mediaVm[k] = v; } catch (_) {} }
      linkChanged = true;
      return true;
    };
    if (isDraft) {
      try {
        if (typeof mediaVm.applyDraftMediaFromStorage === 'function' && previewKey
            && !(mediaVm[storedKey] === key && mediaVm[previewKey] === dataUrl)) {
          mediaVm.applyDraftMediaFromStorage({ path: key, url: dataUrl, previewKey, storedKey, dataKey: field });
        }
      } catch (_) {}
    }
    setKey(storedKey, key);
    if (previewKey) setKey(previewKey, dataUrl);
    if (isDraft && field === 'image' && 'draftApplicantImageMissing' in mediaVm) setKey('draftApplicantImageMissing', false);
    if (isDraft && field === 'house_image' && 'draftHouseImageMissing' in mediaVm) setKey('draftHouseImageMissing', false);
    try { if (mediaVm.data && mediaVm.data[field] !== key) { mediaVm.data[field] = key; linkChanged = true; } } catch (_) {}
    try { if (mediaVm.form && mediaVm.form[field] instanceof File) { mediaVm.form[field] = key; linkChanged = true; } } catch (_) {}
    if (linkChanged) {
      try { if (typeof mediaVm.syncMediaUploadStateFromStoredPaths === 'function') mediaVm.syncMediaUploadStateFromStoredPaths(); } catch (_) {}
    }
    try { fcApplyPhotoLabel(mediaVm, field, key, dataUrl, null); } catch (_) {}
    try {
      if (mediaVm.mediaUploadState) {
        const st = { status: 'success', progress: 100, error: null, file: null };
        const same = typeof sameModelValue === 'function'
          ? sameModelValue(mediaVm.mediaUploadState[field], st)
          : mediaVm.mediaUploadState[field] === st;
        if (!same) {
          if (typeof mediaVm.$set === 'function') mediaVm.$set(mediaVm.mediaUploadState, field, st);
          else mediaVm.mediaUploadState[field] = st;
        }
      }
    } catch (_) {}
    try { return mediaVm[storedKey] === key; } catch (_) { return false; }
  }

  // (v57) One photo slot's keys on the form, for replacing a photo
  // the user captured in the panel over the photo already on the
  // form. The site's own clear methods (clearImage/clearSign/
  // clearHouseImage) only null data[field] — they leave the stored-
  // path keys the empty-only guard reads — so the keys are nulled
  // directly too (the same keys linkPulledPhoto sets, both the mixin
  // set and the draft set). house_image has no mixin stored key, only
  // the draft one.
  const MEDIA_SLOT_KEYS = {
    image: { stored: ['draftStoredImagePath', 'storedImagePath'], preview: ['imageUrl'], dataUrl: ['imageDataUrl'], data: ['image', 'imageUrl'], file: ['imageFile'], missing: 'draftApplicantImageMissing' },
    signature: { stored: ['draftStoredSignaturePath', 'storedSignaturePath'], preview: ['signUrl'], dataUrl: ['signatureDataUrl'], data: ['signature', 'signUrl'], file: ['signatureFile'], missing: null },
    house_image: { stored: ['draftStoredHouseImagePath', 'storedHouseImagePath'], preview: ['houseImageUrl'], dataUrl: ['houseDataUrl'], data: ['house_image', 'houseImageUrl'], file: ['houseFile'], missing: 'draftHouseImageMissing' },
    nominee_image: { stored: ['draftStoredNomineeImagePath', 'storedNomineeImagePath'], preview: ['nomineeImageUrl'], dataUrl: ['nomineeImageDataUrl'], data: ['nominee_image', 'nomineeImageUrl'], file: ['nomineeImageFile'], missing: null },
    nominee_signature: { stored: ['draftStoredNomineeSignaturePath', 'storedNomineeSignaturePath'], preview: ['nomineeSignUrl'], dataUrl: ['nomineeSignatureDataUrl'], data: ['nominee_signature', 'nomineeSignUrl'], file: ['nomineeSignatureFile'], missing: null }
  };
  function mediaSetKey(mediaVm, k, v) {
    if (!mediaVm || !k) return false;
    if (k in mediaVm && (typeof sameModelValue === 'function' ? sameModelValue(mediaVm[k], v) : mediaVm[k] === v)) return false;
    try { if (typeof mediaVm.$set === 'function') mediaVm.$set(mediaVm, k, v); else mediaVm[k] = v; } catch (_) { try { mediaVm[k] = v; } catch (_) {} }
    return true;
  }
  function mediaSetState(mediaVm, field, st) {
    if (!mediaVm || !mediaVm.mediaUploadState) return false;
    if ((typeof sameModelValue === 'function' ? sameModelValue(mediaVm.mediaUploadState[field], st) : mediaVm.mediaUploadState[field] === st)) return false;
    try {
      if (typeof mediaVm.$set === 'function') mediaVm.$set(mediaVm.mediaUploadState, field, st);
      else mediaVm.mediaUploadState[field] = st;
      return true;
    } catch (_) { return false; }
  }

  // (v142) Uploaded-photo label: the website template is
  // v-file-input show-size bound to data[field] (normal) /
  // imageFile|signatureFile|houseFile (halnagad). After a
  // successful upload data[field] becomes the stored path string
  // (live JS) and mediaUploadState[field].file is nulled, so
  // Vuetify renders "Upload (0 B)". Leaving the File in
  // data[field] would make ensureMediaUploadsBeforeNext treat
  // the slot as un-uploaded and re-upload on Next/submit, so the
  // stored path stays and only the display label is patched with
  // the actual normalized file name+size. Metadata (never bytes)
  // persists in localStorage keyed by slot+stored path, and the
  // photo watcher reapplies the label after reload/remount when
  // the stored proof still matches.
  const fcPhotoLabelMeta = new Map();
  const fcPhotoLabelPending = new Map();
  function fcPhotoLabelFormatSize(size) {
    const n = Number(size);
    if (!Number.isFinite(n) || n <= 0) return '';
    if (n < 1024) return Math.round(n) + ' B';
    const kb = n / 1024;
    return (kb >= 100 ? Math.round(kb) : Math.round(kb * 10) / 10) + ' KB';
  }
  function fcPhotoLabelStorage() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
    } catch (_) {}
    try {
      if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    } catch (_) {}
    return null;
  }
  function fcPhotoLabelLoad() {
    try {
      const raw = fcPhotoLabelStorage()
        && fcPhotoLabelStorage().getItem('fc_photo_labels_v1');
      const obj = raw ? JSON.parse(raw) : null;
      if (obj && typeof obj === 'object') {
        for (const [k, v] of Object.entries(obj)) {
          if (v && v.field && (Number(v.size) > 0 || v.name)) fcPhotoLabelMeta.set(k, v);
        }
      }
    } catch (_) {}
  }
  function fcPhotoLabelSave() {
    try {
      const store = fcPhotoLabelStorage();
      if (!store) return;
      const obj = {};
      for (const [k, v] of fcPhotoLabelMeta) obj[k] = v;
      store.setItem('fc_photo_labels_v1', JSON.stringify(obj));
    } catch (_) {}
  }
  fcPhotoLabelLoad();
  function fcPhotoLabelRecord(field, file, path, preview) {
    if (!field || !file || !(Number(file.size) > 0)) return null;
    const meta = { field, name: String(file.name || (field + '.jpg')),
      size: Number(file.size), type: String(file.type || 'image/jpeg'),
      path: path || null, preview: preview || null, at: Date.now() };
    fcPhotoLabelPending.set(field, meta);
    if (path) {
      fcPhotoLabelMeta.set(field + '|' + path, meta);
      fcPhotoLabelSave();
    }
    return meta;
  }
  function fcPhotoLabelFor(field, path, preview) {
    if (path && fcPhotoLabelMeta.has(field + '|' + path)) {
      return fcPhotoLabelMeta.get(field + '|' + path);
    }
    for (const meta of fcPhotoLabelMeta.values()) {
      if (meta.field === field && preview && meta.preview === preview) return meta;
    }
    const pending = fcPhotoLabelPending.get(field);
    if (pending && (!path || !pending.path || pending.path === path)) return pending;
    return null;
  }
  function fcPhotoLabelRoots() {
    try {
      if (typeof document === 'undefined' || !document.querySelectorAll) return [];
      return [...document.querySelectorAll('.v-file-input')];
    } catch (_) { return []; }
  }
  function fcPhotoLabelRootFor(field) {
    const allRoots = fcPhotoLabelRoots();
    if (!allRoots.length) return null;
    const visible = (r) => {
      try {
        if (r.hidden) return false;
        const st = r.style || {};
        if (st.display === 'none' || st.visibility === 'hidden') return false;
        if (typeof r.getBoundingClientRect === 'function') {
          const b = r.getBoundingClientRect();
          if (b && (b.width === 0 || b.height === 0)) return false;
        }
      } catch (_) {}
      return true;
    };
    const roots = allRoots.filter(visible);
    const pool = roots.length ? roots : allRoots;
    const inputOf = (root) => {
      try { return root.querySelector && root.querySelector('input[type="file"]'); }
      catch (_) { return null; }
    };
    const idOf = (root) => {
      const input = inputOf(root);
      return String((input && (input.id || input.name
        || (input.getAttribute && (input.getAttribute('name')
          || input.getAttribute('aria-label'))))) || root.id || '');
    };
    const byId = pool.find((r) => idOf(r) === field
      || idOf(r).toLowerCase().includes(field));
    if (byId) return byId;
    // Screenshot structure: the field label (ছবি/স্বাক্ষর/বাড়ির ছবি)
    // sits OUTSIDE .v-file-input, whose own text is only
    // "আপলোড (0 B)". Read ancestor container text too, and prefer
    // the nearest ancestor that names exactly one slot.
    const contextOf = (r) => {
      let out = String((r && r.textContent) || '');
      let node = r;
      for (let i = 0; i < 4 && node; i++) {
        node = node.parentElement || node.parentNode || null;
        if (!node) break;
        const t = String(node.textContent || '');
        if (t && t.length < 600) out += ' ' + t;
      }
      return out;
    };
    const named = pool.map((r) => ({ r, t: contextOf(r) }));
    const isSig = (t) => /signature|স্বাক্ষর/i.test(t);
    const isHouse = (t) => /house|বাড়ির/i.test(t);
    if (field === 'signature' || field === 'nominee_signature') {
      const hit = named.find((x) => isSig(x.t) && !isHouse(x.t));
      if (hit) return hit.r;
    }
    if (field === 'house_image') {
      const hit = named.find((x) => isHouse(x.t));
      if (hit) return hit.r;
    }
    if (field === 'image') {
      const hit = named.find((x) => !isSig(x.t) && !isHouse(x.t)
        && /upload|আপলোড|choose|নির্বাচন|ছবি/i.test(x.t));
      if (hit) return hit.r;
    }
    // Visible order on the normal form is image, signature,
    // house (nominee inputs are hidden/absent there). Hidden
    // extra roots must not defeat the order fallback.
    const order = ['image', 'signature', 'house_image'];
    const idx = order.indexOf(field);
    if (idx >= 0 && pool.length >= 3) return pool[idx];
    return idx >= 0 && pool.length === 1 ? pool[0] : null;
  }
  function fcPhotoLabelPatchDom(field, meta) {
    if (!meta || (!meta.name && !(Number(meta.size) > 0))) return false;
    const root = fcPhotoLabelRootFor(field);
    if (!root) return false;
    const sizeText = fcPhotoLabelFormatSize(meta.size);
    const label = String(meta.name || (field + '.jpg'))
      + (sizeText ? ' (' + sizeText + ')' : '');
    const walk = (el, out) => {
      if (!el) return out;
      out.push(el);
      const kids = el.children ? [...el.children] : [];
      kids.forEach((k) => walk(k, out));
      return out;
    };
    const els = walk(root, []);
    const hasCls = (el, c) => !!(el.classList
      && typeof el.classList.contains === 'function' && el.classList.contains(c));
    let target = els.find((el) => hasCls(el, 'v-file-input__text'))
      || els.find((el) => hasCls(el, 'v-select__selection'))
      || els.find((el) => /\(\s*0\s*B\s*\)/.test(String(el.textContent || ''))
        && !(el.children && el.children.length))
      || null;
    if (!target) {
      try {
        target = root.querySelector
          && root.querySelector('.v-file-input__text');
      } catch (_) {}
    }
    if (!target) return false;
    try {
      const curText = String(target.textContent || '');
      target.textContent = /\(\s*0\s*B\s*\)/.test(curText)
        && !hasCls(target, 'v-file-input__text')
        && !hasCls(target, 'v-select__selection')
        && !/^\s*(upload|আপলোড)?\s*\(\s*0\s*B\s*\)\s*$/i.test(curText)
        ? curText.replace(/\(\s*0\s*B\s*\)/,
            sizeText ? '(' + sizeText + ')' : '')
        : label;
      if (target.dataset) target.dataset.fcPhotoLabel = field;
      if (root.dataset) root.dataset.fcPhotoLabel = field;
      return true;
    } catch (_) { return false; }
  }
  // Apply label only when stored proof matches (path/preview/
  // success state); data[field] is never touched here.
  function fcApplyPhotoLabel(mediaVm, field, path, preview, file) {
    try {
      let meta = null;
      if (file && Number(file.size) > 0) {
        meta = fcPhotoLabelRecord(field, file, path, preview);
      } else {
        meta = fcPhotoLabelFor(field, path, preview);
        if (meta && path && !meta.path) {
          meta = { ...meta, path, preview: preview || meta.preview };
          fcPhotoLabelMeta.set(field + '|' + path, meta);
          fcPhotoLabelSave();
        }
      }
      if (!meta) return false;
      if (mediaVm && mediaVm.mediaUploadState) {
        const st0 = mediaVm.mediaUploadState[field] || {};
        const st = { ...st0, status: 'success', progress: 100, error: null,
          file: null, fileName: meta.name, fileSize: meta.size,
          fileType: meta.type };
        if (typeof mediaSetState === 'function') mediaSetState(mediaVm, field, st);
        else mediaVm.mediaUploadState[field] = st;
      }
      // (v143) No File may remain in form/data/state after
      // landing: website ensureMediaUploadsBeforeNext/draft save
      // treats a remaining File as un-uploaded and uploads the
      // same photo a second time on Next. Stored path stands.
      if (mediaVm && path) {
        try {
          if (mediaVm.form && mediaVm.form[field] instanceof File) {
            mediaVm.form[field] = path;
          }
        } catch (_) {}
        try {
          if (mediaVm.data && mediaVm.data[field] instanceof File) {
            mediaVm.data[field] = path;
          }
        } catch (_) {}
      }
      // Metadata-only keys (never a File): templates that read a
      // display name/size get the truth; submit paths read
      // data[field]/draftStored*, which stay the stored path.
      if (mediaVm) {
        try { mediaVm[field + 'FileName'] = meta.name; } catch (_) {}
        try { mediaVm[field + 'FileSize'] = meta.size; } catch (_) {}
      }
      const patched = fcPhotoLabelPatchDom(field, meta);
      // (v144) Vue rerenders the file input when data[field]
      // becomes the stored path, wiping the patch and showing
      // (0 B) first, name later. Reapply on the next frames so
      // the first landed label already carries name+size.
      try {
        const reapply = () => {
          try {
            if (path && mediaVm
                && storedMediaPath(mediaVm, field)
                && storedMediaPath(mediaVm, field) !== path) return;
            fcPhotoLabelPatchDom(field, meta);
          } catch (_) {}
        };
        if (typeof queueMicrotask === 'function') queueMicrotask(reapply);
        for (const ms of [0, 50, 300]) {
          const t = setTimeout(reapply, ms);
          try { if (t && typeof t.unref === 'function') t.unref(); } catch (_) {}
        }
      } catch (_) {}
      return patched;
    } catch (_) { return false; }
  }
  // (v143) Exactly-once ledger, restoring the v251 single-owner
  // principle inside the partial flow (not its full-first flow).
  // v251 coalesced on the photo set only and had ONE pending
  // owner; v267 split ownership by draft/token/VM identity and
  // left form[field]=File after landing, so continuation +
  // pending timer + recheck + watcher + website Next could each
  // upload the same photo again. One ledger keyed
  // identity|slot|photo-hash now owns every normal upload:
  // landed -> repair/relabel only, uploading -> join, across
  // continuation, pending timer, watcher, recheck, draft save,
  // Next and second Auto-Fill. Persisted (path/preview/name/
  // size only, never bytes) so reload/remount/replacement of
  // the injector cannot re-upload either.
  const fcExactOnce = (() => {
    try {
      if (window.__FC_PHOTO_EXACT_ONCE__
          && window.__FC_PHOTO_EXACT_ONCE__.landed instanceof Map) {
        return window.__FC_PHOTO_EXACT_ONCE__;
      }
    } catch (_) {}
    const state = { landed: new Map(), uploading: new Map() };
    try { window.__FC_PHOTO_EXACT_ONCE__ = state; } catch (_) {}
    return state;
  })();
  let fcExactOnceCurrent = null;
  function fcExactOnceKey(headId, field, im) {
    const id = String(headId || '').replace(/\D+/g, '');
    if (!id || !field || !im) return '';
    return id + '|' + field + '|' + photoFingerprint(im);
  }
  function fcExactOnceLoad() {
    try {
      const store = fcPhotoLabelStorage();
      const raw = store && store.getItem('fc_photo_exact_once_v1');
      const obj = raw ? JSON.parse(raw) : null;
      if (obj && typeof obj === 'object') {
        for (const [k, v] of Object.entries(obj)) {
          if (v && (v.path || v.preview)
              && Date.now() - (Number(v.at) || 0) < 2592000000) {
            fcExactOnce.landed.set(k, v);
          }
        }
      }
    } catch (_) {}
  }
  function fcExactOnceSave() {
    try {
      const store = fcPhotoLabelStorage();
      if (!store) return;
      const entries = [...fcExactOnce.landed.entries()]
        .sort((a, b) => (Number(b[1].at) || 0) - (Number(a[1].at) || 0))
        .slice(0, 200);
      store.setItem('fc_photo_exact_once_v1',
        JSON.stringify(Object.fromEntries(entries)));
    } catch (_) {}
  }
  fcExactOnceLoad();
  function fcExactOnceMarkLanded(key, field, path, preview, file) {
    if (!key || (!path && !preview)) return null;
    const prev = fcExactOnce.landed.get(key) || {};
    const rec = { field: field || prev.field || '',
      path: path || prev.path || null,
      preview: preview || prev.preview || null,
      name: (file && file.name) || prev.name || ((field || 'photo') + '.jpg'),
      size: (file && Number(file.size) > 0) ? Number(file.size)
        : (Number(prev.size) || 0),
      at: Date.now() };
    // (v144) A size-less landed record (skipped/linked path)
    // must not downgrade known label size to name-only
    // (screenshot: image.jpg with no size).
    if (!(rec.size > 0) && rec.path) {
      const known = fcPhotoLabelMeta.get(rec.field + '|' + rec.path)
        || fcPhotoLabelPending.get(rec.field);
      if (known && Number(known.size) > 0) {
        rec.size = Number(known.size);
        if (known.name) rec.name = known.name;
      }
    }
    fcExactOnce.landed.set(key, rec);
    fcExactOnceSave();
    if (rec.size > 0 || rec.name) {
      const meta = { field: rec.field, name: rec.name, size: rec.size,
        type: 'image/jpeg', path: rec.path, preview: rec.preview,
        at: rec.at };
      const pend0 = fcPhotoLabelPending.get(rec.field);
      if (!(pend0 && Number(pend0.size) > 0 && !(meta.size > 0))) {
        fcPhotoLabelPending.set(rec.field, meta);
      }
      if (rec.path) {
        const known0 = fcPhotoLabelMeta.get(rec.field + '|' + rec.path);
        if (!(known0 && Number(known0.size) > 0 && !(meta.size > 0))) {
          fcPhotoLabelMeta.set(rec.field + '|' + rec.path, meta);
          fcPhotoLabelSave();
        }
      }
    }
    return rec;
  }
  // Derive a label for an already-uploaded slot with no v142
  // metadata: normalized panel bytes first (data:/bare base64,
  // local only), then a safe HEAD content-length on the stored
  // preview, else filename only — never "(0 B)" when the panel
  // photo is known.
  async function fcEnsurePhotoLabel(mediaVm, field, im, path, preview) {
    try {
      const existing = fcPhotoLabelFor(field, path, preview);
      if (existing && Number(existing.size) > 0) {
        return fcApplyPhotoLabel(mediaVm, field, path, preview, null);
      }
      let file = null;
      const raw = im && typeof im.dataUrl === 'string' ? im.dataUrl : '';
      if (raw.startsWith('data:')
          || /^[A-Za-z0-9+/=\s]{100,}$/.test(raw)) {
        try {
          file = await pulledPhotoToFile(mediaVm, raw, field,
            { forceJpeg: true, timeoutMs: 8000 });
        } catch (_) { file = null; }
      }
      if (file && Number(file.size) > 0) {
        return fcApplyPhotoLabel(mediaVm, field, path, preview, file);
      }
      let size = 0;
      const headUrl = isHttpsPhotoValue(preview) ? preview
        : (isHttpsPhotoValue(path) ? path : null);
      if (headUrl && typeof fetch === 'function') {
        try {
          const res = await Promise.race([
            fetch(headUrl, { method: 'HEAD', credentials: 'omit',
              referrerPolicy: 'no-referrer' }),
            new Promise((_, reject) => {
              const t = setTimeout(() => reject(new Error('HEAD timeout')), 4000);
              try { if (t.unref) t.unref(); } catch (_) {}
            }),
          ]);
          const len = res && res.headers
            && typeof res.headers.get === 'function'
            ? Number(res.headers.get('content-length')) : 0;
          if (Number.isFinite(len) && len > 0) size = len;
        } catch (_) {}
      }
      const knownMeta = fcPhotoLabelFor(field, path, preview);
      const meta = { field,
        name: (knownMeta && knownMeta.name) || (field + '.jpg'),
        size: size || (knownMeta && Number(knownMeta.size)) || 0,
        type: 'image/jpeg', path: path || null,
        preview: preview || null, at: Date.now() };
      const pend1 = fcPhotoLabelPending.get(field);
      if (!(pend1 && Number(pend1.size) > 0 && !(meta.size > 0))) {
        fcPhotoLabelPending.set(field, meta);
      }
      if (path) {
        const known1 = fcPhotoLabelMeta.get(field + '|' + path);
        if (!(known1 && Number(known1.size) > 0 && !(meta.size > 0))) {
          fcPhotoLabelMeta.set(field + '|' + path, meta);
          fcPhotoLabelSave();
        }
      }
      return fcApplyPhotoLabel(mediaVm, field, path, preview, null);
    } catch (_) { return false; }
  }

  // (v144) One network upload per slot, whoever calls it.
  // Saved/live JS: the file input is v-model data[field] with
  // @change previewImage/previewSign/previewHouseImage, and each
  // preview handler uploads; ensureMediaUploadsBeforeNext uploads
  // any data[field] File without a stored path. Assigning the
  // File to form/data/state before our explicit call therefore
  // risks a website-first upload (label (0 B) once the stored
  // path replaces the File) plus our explicit second upload
  // (label image.jpg). v251 assigned data+state only and had one
  // pending owner. Now: no pre-upload File assignment at all,
  // explicit uploadMediaField(field,file) only, and this gate
  // joins any website-initiated call for the same slot while one
  // is in flight and returns the landed result (no network) for
  // later calls while the stored path still stands. A cleared
  // slot (replace/manual pick clears the stored path first)
  // uploads again as before; a failed upload clears the gate so
  // the bounded retry still works.
  const fcUploadGateByVm = new WeakMap();
  function fcInstallUploadGate(mediaVm) {
    try {
      if (!mediaVm || typeof mediaVm.uploadMediaField !== 'function') return mediaVm;
      if (mediaVm.uploadMediaField.__fcUploadGate) return mediaVm;
      const orig = mediaVm.uploadMediaField.__fcUploadOrig
        || mediaVm.uploadMediaField;
      let gate = fcUploadGateByVm.get(mediaVm);
      if (!gate) {
        gate = { inflight: new Map(), landed: new Map() };
        fcUploadGateByVm.set(mediaVm, gate);
      }
      const wrapped = function (field, file) {
        const vm = this;
        const inFlight = gate.inflight.get(field);
        if (inFlight) return inFlight;
        const landed = gate.landed.get(field);
        if (landed && landed.path) {
          let curPath = null;
          try { curPath = storedMediaPath(vm, field); } catch (_) {}
          const st = vm.mediaUploadState && vm.mediaUploadState[field];
          const fileName = file && file.name ? String(file.name) : '';
          if (curPath === landed.path
              && (!st || st.status === 'success')
              && (!fileName || !landed.name || fileName === landed.name)) {
            return Promise.resolve({ success: true, path: landed.path,
              url: landed.url || null });
          }
          if (curPath !== landed.path) gate.landed.delete(field);
        }
        // Register in-flight BEFORE invoking the original: a
        // website handler reacting synchronously inside the
        // upload must join this promise, not recurse.
        let settle;
        const promise = new Promise((resolve, reject) => {
          settle = { resolve, reject };
        });
        gate.inflight.set(field, promise);
        Promise.resolve()
          .then(() => orig.call(vm, field, file))
          .then(settle.resolve, settle.reject);
        promise.then((res) => {
          if (gate.inflight.get(field) === promise) gate.inflight.delete(field);
          const path = (typeof res === 'string' && res.trim()) ? res.trim()
            : (res && (res.path
              || (res.data && (res.data.path
                || (res.data.data && res.data.data.path))))) || null;
          const ok = !!path || !!(res && res.success);
          if (ok) {
            let stored = path;
            try { stored = storedMediaPath(vm, field) || path; } catch (_) {}
            if (stored) {
              gate.landed.set(field, { path: stored,
                url: (res && res.url) || null,
                name: (file && file.name) || (field + '.jpg'),
                size: (file && Number(file.size)) || 0 });
              try {
                if (file && Number(file.size) > 0) {
                  fcPhotoLabelRecord(field, file, stored,
                    (res && res.url) || null);
                }
              } catch (_) {}
            }
          }
        }, () => {
          if (gate.inflight.get(field) === promise) gate.inflight.delete(field);
        });
        return promise;
      };
      wrapped.__fcUploadGate = true;
      wrapped.__fcUploadOrig = orig;
      mediaVm.uploadMediaField = wrapped;
    } catch (_) {}
    return mediaVm;
  }
  // (v79) Land a successful upload's path/preview ourselves when
  // the site method reported success but left the stored key or
  // preview unset (or set only the other component's key set).
  // Returns the stored path now on the form, or null.
  function applyUploadedMedia(mediaVm, field, res) {
    const spec = MEDIA_SLOT_KEYS[field];
    if (!mediaVm || !spec) return storedMediaPath(mediaVm, field);
    // (v116) Response shapes: path / data.path (+ url twins).
    const respPath = (typeof res === 'string' && res.trim()) ? res.trim()
      : (res && (res.path
      || (res.data && (res.data.path
        || (res.data.data && res.data.data.path))))) || null;
    const respUrl = (res && (res.url
      || (res.data && (res.data.url
        || (res.data.data && res.data.data.url))))) || null;
    const kind = mediaVmKind(mediaVm);
    const isDraft = kind === 'draft';
    // (v142) Capture actual file meta before success nulls it.
    const labelFile = (res && res.file && Number(res.file.size) > 0) ? res.file
      : (mediaVm.mediaUploadState && mediaVm.mediaUploadState[field]
          && mediaVm.mediaUploadState[field].file)
      || (mediaVm.data && mediaVm.data[field] instanceof File
          ? mediaVm.data[field] : null)
      || (mediaVm.form && mediaVm.form[field] instanceof File
          ? mediaVm.form[field] : null);
    const draftKey = spec.stored.find((k) => k.startsWith('draftStored')) || null;
    const onlineKey = spec.stored.find((k) => /^stored[A-Z]/.test(k)) || null;
    let landed = null;
    if (isDraft) {
      // Site-set draftStored (upload method landed it) counts as
      // is; a response path we apply ourselves must qualify as
      // draft-media. An online/non-draft path is never copied into
      // draftStored* and never clears draft-missing.
      const siteDraft = draftKey ? mediaVm[draftKey] : null;
      const d = (mediaVm.data && typeof mediaVm.data === 'object') ? mediaVm.data : {};
      const da = (mediaVm.draftApplicant && typeof mediaVm.draftApplicant === 'object')
        ? mediaVm.draftApplicant : {};
      const dataPath = [d[field], da[field],
        field === 'house_image' ? (da.houseImage || da.house) : null]
        .find((v) => typeof v === 'string' && v.trim()
          && !isPlaceholderPhotoValue(v)) || null;
      if (siteDraft) landed = siteDraft;
      else if (respPath && !isPlaceholderPhotoValue(respPath)) {
        // (v139) Successful draft endpoint path is landing proof
        // regardless of storage prefix; do not reject a real
        // server path merely because it is not draft-media/.
        if (draftKey) mediaSetKey(mediaVm, draftKey, respPath);
        landed = draftKey && mediaVm[draftKey] === respPath ? respPath : null;
      } else if (dataPath) {
        if (draftKey) mediaSetKey(mediaVm, draftKey, dataPath);
        landed = dataPath;
      }
      if (!landed) return null;
    } else {
      const path = respPath || (onlineKey ? mediaVm[onlineKey] : null)
        || storedMediaPath(mediaVm, field);
      if (path && onlineKey) mediaSetKey(mediaVm, onlineKey, path);
      landed = path || null;
      if (!landed) return null;
    }
    let preview = null;
    try { preview = typeof mediaVm.resolveStorageMediaUrl === 'function' ? mediaVm.resolveStorageMediaUrl(landed) : null; } catch (_) {}
    if (!preview) {
      try { preview = typeof mediaVm.rewriteMediaGatewayUrl === 'function' ? mediaVm.rewriteMediaGatewayUrl(respUrl) : null; } catch (_) {}
    }
    if (!preview) preview = respUrl || null;
    if (preview) {
      spec.preview.forEach((k) => {
        mediaSetKey(mediaVm, k, preview);
        if (mediaVm.data && k in mediaVm.data && mediaVm.data[k] !== preview) { try { mediaVm.data[k] = preview; } catch (_) {} }
      });
    }
    // Live success: setStoredMediaPath(draftStored*),
    // data[field]=path, markDraftModuleDirty('media').
    try {
      if (typeof mediaVm.setStoredMediaPath === 'function') {
        mediaVm.setStoredMediaPath(field, landed);
      }
    } catch (_) {}
    try { if (mediaVm.data && typeof mediaVm.data === 'object') {
      mediaVm.data[field] = landed;
    } } catch (_) {}
    // (v143) form[field] must not keep the File (see label note):
    // website Next/draft-save would upload it a second time.
    try {
      if (mediaVm.form && mediaVm.form[field] instanceof File) {
        mediaVm.form[field] = landed;
      }
    } catch (_) {}
    try { if (typeof mediaVm.markDraftModuleDirty === 'function') {
      mediaVm.markDraftModuleDirty('media');
    } } catch (_) {}
    if (typeof mediaSetState === 'function') mediaSetState(mediaVm, field, { status: 'success', progress: 100, error: null, file: null }); else if (mediaVm.mediaUploadState) mediaVm.mediaUploadState[field] = { status: 'success', progress: 100, error: null, file: null };
    if (isDraft && spec.missing && spec.missing in mediaVm) mediaSetKey(mediaVm, spec.missing, false);
    // (v142) Actual name+size label; data[field] stays landed path.
    try { fcApplyPhotoLabel(mediaVm, field, landed, preview, labelFile); } catch (_) {}
    try {
      if (fcExactOnceCurrent && fcExactOnceCurrent.field === field) {
        fcExactOnceMarkLanded(fcExactOnceCurrent.key, field,
          landed, preview, labelFile);
      }
    } catch (_) {}
    return landed;
  }
  // Snapshot one slot's photo state, so a failed replacement can put
  // the old photo back exactly as it was.
  function snapshotMediaSlot(mediaVm, field) {
    const spec = MEDIA_SLOT_KEYS[field];
    if (!spec || !mediaVm) return null;
    const snap = { keys: {}, dataKeys: {}, state: null, missing: undefined };
    spec.stored.concat(spec.preview, spec.dataUrl || []).forEach((k) => { try { snap.keys[k] = mediaVm[k]; } catch (_) {} });
    spec.file.forEach((k) => { try { snap.keys[k] = mediaVm[k]; } catch (_) {} });
    if (mediaVm.data) spec.data.forEach((k) => { try { snap.dataKeys[k] = mediaVm.data[k]; } catch (_) {} });
    try { snap.state = mediaVm.mediaUploadState ? mediaVm.mediaUploadState[field] : null; } catch (_) {}
    if (spec.missing) { try { snap.missing = mediaVm[spec.missing]; } catch (_) {} }
    return snap;
  }
  // Clear one slot on the form (stored paths, preview URLs, picked
  // files, upload state) so a replacement upload can land. Returns
  // the snapshot for restoreMediaSlot, or null when there was
  // nothing to clear.
  function clearMediaSlot(mediaVm, field) {
    const spec = MEDIA_SLOT_KEYS[field];
    if (!spec || !mediaVm) return null;
    const snap = snapshotMediaSlot(mediaVm, field);
    spec.stored.concat(spec.preview, spec.dataUrl || []).forEach((k) => mediaSetKey(mediaVm, k, null));
    spec.file.forEach((k) => mediaSetKey(mediaVm, k, null));
    if (mediaVm.data) spec.data.forEach((k) => { try { if (mediaVm.data[k] !== null) mediaVm.data[k] = null; } catch (_) {} });
    if (typeof mediaSetState === 'function') mediaSetState(mediaVm, field, { status: 'idle', progress: 0, error: null, file: null }); else if (mediaVm.mediaUploadState) mediaVm.mediaUploadState[field] = { status: 'idle', progress: 0, error: null, file: null };
    // (v112) Clear draft-missing before upload (applicant/house);
    // restoreMediaSlot puts the snapshot value back on failure.
    if (spec.missing && spec.missing in mediaVm) mediaSetKey(mediaVm, spec.missing, false);
    return snap;
  }
  // Put a cleared slot back exactly as snapshotMediaSlot found it.
  function restoreMediaSlot(mediaVm, field, snap) {
    if (!snap || !mediaVm) return;
    let restoreChanged = false;
    Object.keys(snap.keys).forEach((k) => { restoreChanged = mediaSetKey(mediaVm, k, snap.keys[k]) || restoreChanged; });
    if (mediaVm.data) Object.keys(snap.dataKeys).forEach((k) => {
      try {
        if (!(typeof sameModelValue === 'function' ? sameModelValue(mediaVm.data[k], snap.dataKeys[k]) : mediaVm.data[k] === snap.dataKeys[k])) { mediaVm.data[k] = snap.dataKeys[k]; restoreChanged = true; }
      } catch (_) {}
    });
    if (snap.state) restoreChanged = (typeof mediaSetState === 'function' ? mediaSetState(mediaVm, field, snap.state) : (mediaVm.mediaUploadState ? (mediaVm.mediaUploadState[field] = snap.state, true) : false)) || restoreChanged;
    const spec = MEDIA_SLOT_KEYS[field];
    if (spec && spec.missing && snap.missing !== undefined) {
      restoreChanged = mediaSetKey(mediaVm, spec.missing, snap.missing) || restoreChanged;
    }
    if (restoreChanged) {
      try { if (typeof mediaVm.syncMediaUploadStateFromStoredPaths === 'function') mediaVm.syncMediaUploadStateFromStoredPaths(); } catch (_) {}
    }
  }

  let photoUploadInFlight = false;
  // (v97) Singleton photo state, declared on the queue line so the
  // photo tests' extraction keeps it with the functions below:
  // pending = one watcher record per slot; coalesced = identical
  // queued/running photo runs by key; landed = per-media-VM record
  // of the photo that already landed in each slot (identical
  // re-runs skip instead of re-uploading, esp. replace captures);
  // vmIds = stable ids for queue keys. fetchTimeoutMs 0 = 8s.
  let photoUploadQueue = Promise.resolve(), photoWatchState = { pending: new Map(), coalesced: new Map(), landed: new WeakMap(), vmIds: new WeakMap(), nextVmId: 1, timer: null, lastTick: 0, tickBusy: false, fetchTimeoutMs: 0, uploadTimeoutMs: 0 };
  // (v78) Background guard for the one-click photo: the site's draft
  // load can land AFTER the 1.5s in-run recheck and re-apply the old
  // stored path/preview over the just-uploaded photo — the form then
  // shows the old photo until a second Auto-Fill click. Watch the
  // uploaded slots for 45s; if a slot reverts to the OLD path/preview
  // (or empties), re-upload it (max twice). A different third photo
  // appearing means the user changed it on the website — stop, never
  // revert their newer choice.
  // (v97) Singleton: ONE interval total and one pending record per
  // slot, however many main/halnagad runs ask. An
  // identical record (same slot + photo key) keeps its original
  // deadline/re-upload budget instead of stacking a new watcher;
  // a different photo for the slot replaces the record.
  function fcPhotoIdentityKey(payload, vms, mediaVm) {
    const binding = fcFormBinding(payload,
      fcOnHalnagadForm(vms) ? 'halnagad' : 'normal', vms || []);
    let vmId = '';
    if (mediaVm && (typeof mediaVm === 'object' || typeof mediaVm === 'function')) {
      let id = photoWatchState.vmIds.get(mediaVm);
      if (!id) { id = photoWatchState.nextVmId++; photoWatchState.vmIds.set(mediaVm, id); }
      vmId = String(id);
    }
    // Remount must not defeat coalesce when identity present;
    // blank identity must not coalesce across forms (vmId only then).
    return [binding.id, binding.kind, binding.draftId, binding.tokenHash,
      binding.id ? '' : vmId].join('|');
  }
  function fcClearPendingPhotosForFamily() {
    try {
      photoWatchState.pendingVerification = null;
      if (photoWatchState.pendingVerificationTimer) {
        clearInterval(photoWatchState.pendingVerificationTimer);
        photoWatchState.pendingVerificationTimer = null;
      }
      window.__FC_PENDING_PHOTOS__ = null;
    } catch (_) {}
  }
  function watchUploadedPhotos(records, mediaVm, reupload, binding) {
    records = Array.isArray(records) ? records : [];
    // (v110) Even with no new records, pending records must re-arm
    // after a later Auto-Fill cleared the singleton timer.
    if (!records.length && !photoWatchState.pending.size) return;
    // (v121) User asked to keep the photo watcher in the normal
    // form. It keeps v106 singleton/queue/identity protection and
    // the safer gated behaviour for BOTH forms: saving/settle gate,
    // heavy mutex, cached-owner model ticks (fresh scan only on
    // disconnect, bounded), 45s expiry, max two re-uploads, and a
    // different real website photo stops the record (manual stands).
    const normalPhotoWatcher = !isHalnagadMediaVm(mediaVm) && !isHalnagadUpdatePath();
    const st = photoWatchState;
    // One record per slot per media VM: a remounted/new form's
    // record must not be swallowed by a previous form's identical
    // photo record (its deadline/budget/VM are different).
    let vmKey = '0';
    if (mediaVm && (typeof mediaVm === 'object' || typeof mediaVm === 'function')) {
      let id = st.vmIds.get(mediaVm);
      if (!id) { id = st.nextVmId++; st.vmIds.set(mediaVm, id); }
      vmKey = String(id);
    }
    for (const r of records) {
      if (!r || !r.field) continue;
      const key = r.key || (r.field + '|' + (r.newPath || '') + '|' + String(r.newPreview || '').slice(0, 64));
      const pendingKey = r.field + '@' + vmKey;
      const existing = st.pending.get(pendingKey);
      if (existing && existing.key === key) {
        existing.mediaVm = mediaVm;
        existing.reupload = reupload;
        existing.im = r.im;
        existing.normal = normalPhotoWatcher;
        existing.epoch = fcWatcherEpoch;
        existing.binding = binding || existing.binding || fcActiveWatcherBinding;
        existing.identityKey = r.identityKey || existing.identityKey || '';
        if (normalPhotoWatcher) {
          // v96 armed a fresh 45s watcher on every upload/click.
          existing.expiresAt = Date.now() + 45000;
          if (r.newPath) existing.newPath = r.newPath;
          if (r.newPreview) existing.newPreview = r.newPreview;
        }
        continue;
      }
      st.pending.set(pendingKey, {
        ...r, key, pendingKey, mediaVm, reupload, normal: normalPhotoWatcher,
        labelMeta: fcPhotoLabelFor(r.field, r.newPath, r.newPreview),
        epoch: fcWatcherEpoch, binding: binding || fcActiveWatcherBinding,
        identityKey: r.identityKey || '', reuploads: 0, expiresAt: Date.now() + 45000
      });
    }
    if (!st.pending.size) return;
    // A new Auto-Fill click clears registered watch timers; if our
    // singleton timer was cleared that way, restart it (pending
    // records survive) instead of leaving the guard dead.
    if (st.timer && typeof activeWatchTimers !== 'undefined' && !activeWatchTimers.has(st.timer)) {
      st.timer = null;
    }
    if (st.timer) return;
    st.lastTick = Date.now();
    const timer = setInterval(async () => {
      const nowTick = Date.now();
      if (typeof document !== 'undefined' && document.hidden) {
        const delta = nowTick - st.lastTick;
        st.lastTick = nowTick;
        for (const rec of st.pending.values()) rec.expiresAt += delta;
        return;
      }
      const cachedOwners = (typeof vueNodesCache !== 'undefined' && vueNodesCache.result) ? vueNodesCache.result : null;
      const gateVms = [cachedOwners && cachedOwners.vmHead, cachedOwners && cachedOwners.vmMembers,
        ...[...st.pending.values()].map((rec) => rec.mediaVm)];
      if (typeof siteSavingGate === 'function' && siteSavingGate(gateVms, nowTick)) {
        const delta = nowTick - st.lastTick;
        st.lastTick = nowTick;
        for (const rec of st.pending.values()) rec.expiresAt += delta;
        return;
      }
      st.lastTick = nowTick;
      for (const [pk, rec] of [...st.pending]) {
        if (nowTick > rec.expiresAt) st.pending.delete(pk);
      }
      if (!st.pending.size) { clearInterval(timer); if (st.timer === timer) st.timer = null; return; }
      if (photoUploadInFlight || st.tickBusy) return;
      st.tickBusy = true;
      try {
        for (const rec of [...st.pending.values()]) {
          if (st.pending.get(rec.pendingKey) !== rec) continue; // replaced mid-tick
          let vm = rec.mediaVm;
          try {
            // (v101) Model-only compare on the cached media VM; no
            // full DOM scan per second. A fresh scan only when the
            // cached VM is disconnected (remount), at most /5s.
            if (typeof getCachedVueNodes === 'function') {
              const cached = getCachedVueNodes();
              vm = findUploadMediaVm(cached.vmHead, cached.allVms) || vm;
            }
            if ((!vm || (vm.$el && vm.$el.isConnected === false))
                && Date.now() - (st.lastScanAt || 0) >= 5000
                && typeof getVueNodes === 'function') {
              st.lastScanAt = Date.now();
              const fresh = getVueNodes();
              vm = findUploadMediaVm(fresh.vmHead, fresh.allVms) || vm;
            }
          } catch (_) {}
          // (v132) Form-kind gate: a normal photo record dies on
          // halnagad navigation; a halnagad record needs the
          // explicit halnagad arm. Never rebind across forms.
          const gateNodes = (typeof getCachedVueNodes === 'function')
            ? getCachedVueNodes() : { allVms: [vm] };
          const gateVms = gateNodes.allVms && gateNodes.allVms.length ? gateNodes.allVms : [vm];
          if (!fcInjectorAlive() || !vm || (vm.$el && vm.$el.isConnected === false)
              || (rec.binding && !fcBindingStillValid(rec.binding, gateVms,
                { ignoreEpoch: !rec.normal }))
              || (rec.normal ? !fcNormalWatcherAllowed(rec.epoch, gateVms, rec.binding)
              : !fcHalnagadWatcherAllowed(null, gateVms, rec.binding))) {
            st.pending.delete(rec.pendingKey); continue;
          }
          let curPath = null;
          try { curPath = storedMediaPath(vm, rec.field); } catch (_) {}
          const spec = MEDIA_SLOT_KEYS[rec.field];
          const previewKey = spec && spec.preview && spec.preview[0];
          const curPreview = previewKey && vm ? (vm[previewKey] || (vm.data && vm.data[previewKey]) || null) : null;
          const hk = HALNAGAD_PHOTO_KEYS[rec.field];
          const curDataUrl = hk && vm ? vm[hk.dataUrl] || null : null;
          // Manual website pick in flight / landed: a picked File
          // with a real preview or uploading state is the user's
          // newer choice — stop, never fight it. (Our own failed
          // upload can leave a File behind with placeholder preview
          // and idle/failed state; that still heals below.)
          const pickedFile = !!(vm && ((vm.data && vm.data[rec.field] instanceof File)
            || (hk && vm[hk.file] instanceof File)));
          const uploadState = vm && vm.mediaUploadState ? vm.mediaUploadState[rec.field] : null;
          if (pickedFile && (!isPlaceholderPhotoValue(curPreview) || !isPlaceholderPhotoValue(curDataUrl)
              || (uploadState && uploadState.status === 'uploading'))) {
            st.pending.delete(rec.pendingKey); continue;
          }
          // (v142) Reload/remount label reapply: stored proof
          // matches the record, so restore actual name+size
          // instead of Vuetify's 0 B. Never touches data[field].
          try {
            if ((rec.newPath && curPath === rec.newPath)
                || (rec.newPreview && (curPreview === rec.newPreview
                  || curDataUrl === rec.newPreview))) {
              fcApplyPhotoLabel(vm, rec.field, curPath || rec.newPath,
                curPreview || curDataUrl || rec.newPreview, null);
            }
          } catch (_) {}
          // (v143) Watcher never re-uploads a landed identity+
          // slot+hash. A placeholder preview / draft-missing flag
          // over the landed path is repaired from the ledger
          // (path/preview/label), with zero network. A different
          // real manual photo still stands (third-photo rule).
          try {
            const ekW = String(rec.headId || '').replace(/\D+/g, '')
              + '|' + rec.key;
            const landedW = rec.normal
              ? fcExactOnce.landed.get(ekW) : null;
            if (landedW && (landedW.path || landedW.preview)) {
              const manualW = curPath && landedW.path
                && curPath !== landedW.path
                && curPath !== rec.oldPath
                && !isPlaceholderPhotoValue(curPreview);
              if (!manualW) {
                if (landedW.path && curPath !== landedW.path) {
                  applyUploadedMedia(vm, rec.field,
                    { path: landedW.path, url: landedW.preview });
                  rec.newPath = landedW.path;
                }
                if (landedW.preview
                    && isPlaceholderPhotoValue(curPreview)
                    && previewKey) {
                  mediaSetKey(vm, previewKey, landedW.preview);
                  rec.newPreview = landedW.preview;
                }
                const specW = MEDIA_SLOT_KEYS[rec.field];
                if (specW && specW.missing && specW.missing in vm) {
                  mediaSetKey(vm, specW.missing, false);
                }
                await fcEnsurePhotoLabel(vm, rec.field, rec.im,
                  landedW.path || curPath,
                  landedW.preview || curPreview);
                continue;
              }
            }
          } catch (_) {}
          let reverted = false;
          let thirdPhoto = false;
          // (v106) Placeholder / draft-missing overrides a stale
          // stored path; identity-aware adoption only for a value
          // changed from the recorded old photo.
          const watchPreview = isHttpsPhotoValue(curPreview) ? curPreview
            : (isHttpsPhotoValue(curDataUrl) ? curDataUrl : (curPreview || curDataUrl || null));
          const regWatch = (typeof photoLandedRegistry !== 'undefined')
            ? photoLandedRegistry.get(rec.key) : null;
          const watchMissing = photoSlotMissingFlag(vm, rec.field);
          const watchPlaceholder = (isExplicitPlaceholderPhotoValue(curPreview) || isExplicitPlaceholderPhotoValue(curDataUrl))
            && isPlaceholderPhotoValue(curPreview) && isPlaceholderPhotoValue(curDataUrl);
          const watchEmptyPreview = isPlaceholderPhotoValue(curPreview)
            && isPlaceholderPhotoValue(curDataUrl);
          if (!watchPlaceholder && !watchMissing && !watchEmptyPreview && photoAdoptionOk(regWatch, {
            path: curPath, preview: watchPreview, missing: watchMissing,
            draftId: photoDraftIdentity(vm)
          }) && (curPath !== rec.newPath || isHttpsPhotoValue(watchPreview))) {
            if (curPath) { regWatch.newPath = curPath; rec.newPath = curPath; }
            if (isHttpsPhotoValue(watchPreview)) { regWatch.newPreview = watchPreview; rec.newPreview = watchPreview; }
            // Normal: keep guarding until 45s expiry (a later draft
            // load can still revert an adopted photo); halnagad
            // adoption ends its record as before.
            if (!rec.normal) st.pending.delete(rec.pendingKey);
            continue;
          }
          if (watchPlaceholder || watchMissing
            || (rec.im && rec.im.replace && watchEmptyPreview)) {
            reverted = true;
          } else if (rec.newPath) {
            if (curPath === rec.newPath) continue;
            if (!curPath || curPath === rec.oldPath) reverted = true; else thirdPhoto = true;
          } else if (rec.newPreview) {
            if (curPreview === rec.newPreview || curDataUrl === rec.newPreview) continue;
            // (v98) Null/placeholder preview+dataUrl is a revert,
            // never a third photo; equality above already handled
            // the landed case (null newPreview takes the path branch).
            if (isPlaceholderPhotoValue(curPreview) && isPlaceholderPhotoValue(curDataUrl)) reverted = true;
            else if (curPreview === rec.oldPreview || curDataUrl === rec.oldPreview) reverted = true;
            else if (!String(curPreview || '').startsWith('data:') && !String(curDataUrl || '').startsWith('data:')
              && rec.im && rec.im.replace && !isHttpsPhotoValue(curPreview) && !isHttpsPhotoValue(curDataUrl)) reverted = true;
            else thirdPhoto = true;
          } else { st.pending.delete(rec.pendingKey); continue; }
          if (thirdPhoto) { st.pending.delete(rec.pendingKey); continue; }
          if (!reverted) continue;
          if (!rec.normal && typeof halnagadTabInfo === 'function'
              && halnagadTabInfo(vm).key !== 'image') {
            // Halnagad preview staging only on image tab; elsewhere
            // it would wipe on save+/show. Honest status, no refill.
            st.pending.delete(rec.pendingKey);
            try {
              window.dispatchEvent(new CustomEvent(fcEvent('PHOTO_STOPPED'), {
                detail: { version: FC_INJECT_VERSION, stopped: [{ slot: rec.field,
                  reason: rec.field + ' photo preview was wiped outside the image tab'
                    + ' — not re-staged; open the image tab and press Auto-Fill/save there' }] }
              }));
            } catch (_) {}
            continue;
          }
          if (rec.reuploads >= 2) { st.pending.delete(rec.pendingKey); continue; }
          if (typeof siteSavingGate === 'function' && siteSavingGate([vm, cachedOwners && cachedOwners.vmHead, cachedOwners && cachedOwners.vmMembers], Date.now())) continue;
          if (typeof tryWatcherHeavy === 'function' && !tryWatcherHeavy('photo')) continue;
          if (!fcInjectorAlive() || st.pending.get(rec.pendingKey) !== rec
              || (rec.binding && !fcBindingStillValid(rec.binding, gateVms,
                { ignoreEpoch: !rec.normal }))
              || (rec.normal ? !fcNormalWatcherAllowed(rec.epoch, gateVms, rec.binding)
              : !fcHalnagadWatcherAllowed(null, gateVms, rec.binding))) {
            st.pending.delete(rec.pendingKey); continue;
          }
          rec.reuploads++;
          // Serialize through the same queue as main/halnagad runs:
          // a watcher re-upload can never race a queued photo run.
          const reuploadFn = rec.reupload;
          const queueGenAtEnqueue = Number(photoWatchState.queueGeneration) || 0;
          const run = async () => {
            if ((Number(photoWatchState.queueGeneration) || 0) !== queueGenAtEnqueue) {
              return { status: 'manual' }; // superseded by priority image staging
            }
            // queued photo re-gate + injector destroyed check
            if (!fcInjectorAlive() || st.pending.get(rec.pendingKey) !== rec
                || !vm || (vm.$el && vm.$el.isConnected === false)) {
              return { status: 'manual' };
            }
            const qNodes = (typeof getVueNodes === 'function') ? getVueNodes() : { allVms: [vm] };
            const qVms = qNodes.allVms && qNodes.allVms.length ? qNodes.allVms : [vm];
            if ((rec.binding && !fcBindingStillValid(rec.binding, qVms,
                  { ignoreEpoch: !rec.normal }))
                || (rec.normal ? !fcNormalWatcherAllowed(rec.epoch, qVms, rec.binding)
                : !fcHalnagadWatcherAllowed(null, qVms, rec.binding))) {
              return { status: 'manual' };
            }
            if (typeof siteSavingGate === 'function' && siteSavingGate([vm], Date.now())) {
              rec.reuploads = Math.max(0, rec.reuploads - 1);
              return { status: 'quiet' };
            }
            // Re-check inside the queued run: a manual photo that
            // landed between detection and here stands.
            try {
              const specR = MEDIA_SLOT_KEYS[rec.field];
              const pkR = specR && specR.preview && specR.preview[0];
              const hkR = HALNAGAD_PHOTO_KEYS[rec.field];
              const prevR = pkR ? (vm[pkR] || (vm.data && vm.data[pkR]) || null) : null;
              const dataR = hkR ? vm[hkR.dataUrl] || null : null;
              const pathR = storedMediaPath(vm, rec.field);
              const manualPath = pathR && pathR !== rec.oldPath && pathR !== rec.newPath;
              const manualPreview = (!isPlaceholderPhotoValue(prevR) && prevR !== rec.oldPreview
                  && prevR !== rec.newPreview && prevR !== (rec.im && rec.im.dataUrl))
                || (!isPlaceholderPhotoValue(dataR) && dataR !== rec.oldPreview
                  && dataR !== rec.newPreview && dataR !== (rec.im && rec.im.dataUrl));
              if (manualPath || manualPreview) return { status: 'manual' };
            } catch (_) {}
            photoUploadInFlight = true;
            // One attempt per watcher re-upload: in-click retries
            // already ran; the watcher cap is two re-uploads total.
            try { return await reuploadFn(rec.im, rec.field, vm, true, { maxAttempts: 1 }); }
            finally { photoUploadInFlight = false; }
          };
          const p = photoUploadQueue.then(run, run);
          photoUploadQueue = p.then(() => {}, () => {});
          try {
            const r = await p;
            if (r && r.status === 'manual') st.pending.delete(rec.pendingKey);
            if (r && (r.status === 'skipped' || r.status === 'quiet')) {
              rec.reuploads = Math.max(0, rec.reuploads - 1);
            }
            if (typeof releaseWatcherHeavy === 'function') releaseWatcherHeavy('photo');
            if (r && (r.status === 'uploaded' || r.status === 'staged')) {
              if (rec.normal && r.status === 'uploaded') {
                try { fcConsentReevaluateAfterHeal('photo-watcher',
                  { uploaded: 1, failed: [], slots: [{ slot: rec.field, status: 'uploaded' }] }); } catch (_) {}
              }
              if (r.newPath) rec.newPath = r.newPath;
              if (r.newPreview) rec.newPreview = r.newPreview;
              // Keep the landed record in step with the re-upload.
              try {
                let bySlot = st.landed.get(vm);
                if (!bySlot) { bySlot = new Map(); st.landed.set(vm, bySlot); }
                bySlot.set(rec.field, { key: rec.key, newPath: rec.newPath || null, newPreview: rec.newPreview || null });
              } catch (_) {}
            }
          } catch (_) {
            if (typeof releaseWatcherHeavy === 'function') releaseWatcherHeavy('photo');
          }
          if (typeof watcherYield === 'function') await watcherYield();
        }
      } finally {
        st.tickBusy = false;
      }
    }, 1000);
    st.timer = timer;
    try { if (timer && typeof timer.unref === 'function') timer.unref(); } catch (_) {}
    try { if (typeof registerWatchTimer === 'function') registerWatchTimer(timer); } catch (_) {}
  }
  function uploadPulledPhotos(payload, vmHead, allVms, opts) {
    // (v79) Serialize instead of deferring. (v97) Identical runs
    // coalesce. (v136) Queue owner/watchdog/priority: a hung or
    // stale-owner prior run can no longer block halnagad image
    // staging forever. Priority image staging abandons the stale
    // owner (its late completion is barred from writing/restoring
    // slots) and runs; ordinary runs keep FIFO order.
    const st = photoWatchState;
    const o = opts || {};
    const images = payload && Array.isArray(payload.images) ? payload.images : [];
    const mediaVm0 = findUploadMediaVm(vmHead, allVms);
    const identityKey = fcPhotoIdentityKey(payload, allVms, mediaVm0);
    const claimPhotoKey = images.map((im) => (im && im.slot) + ':' + photoFingerprint(im)).join('|');
    const priority = o.priority === 'halnagad-image' || o.priority === true;
    let watchdogMs = 45000;
    try {
      const seam = Number(window.__FC_PHOTO_QUEUE_WATCHDOG_MS__);
      if (Number.isFinite(seam) && seam >= 100 && seam < watchdogMs) watchdogMs = seam;
    } catch (_) {}
    if (Number(o.queueWatchdogMs) > 0) watchdogMs = Math.min(watchdogMs, Number(o.queueWatchdogMs));
    if (!st.queueWaiting) st.queueWaiting = new Map();
    if (!st.coalescedMeta) st.coalescedMeta = new Map();
    if (!st.queueSeq) st.queueSeq = 0;
    if (!st.queueGeneration) st.queueGeneration = 0;
    const headId = fcPayloadHeadId(payload);
    const ownerStale = (meta) => {
      if (!meta || meta.abandoned) return true;
      if (meta.headId && headId && !fcIdsMatch(meta.headId, headId)) return true;
      if (meta.mediaVm && meta.mediaVm.$el && meta.mediaVm.$el.isConnected === false) return true;
      if (meta.epoch !== undefined && typeof fcWatcherEpoch !== 'undefined'
          && meta.epoch !== fcWatcherEpoch && !meta.priority) return true;
      return false;
    };
    const ownerExpired = (meta) => !!(meta && meta.startedAt
      && Date.now() - meta.startedAt >= watchdogMs);
    // pending+sequence exactly one: pending + explicit sequence
    // exactly once (pending+sequence race: exactly one promise).
    if (st.pendingClaim && st.pendingClaim.promise
        && fcIdsMatch(st.pendingClaim.headId, headId)
        && st.pendingClaim.photoKey === claimPhotoKey) {
      const claimAge = Date.now() - (Number(st.pendingClaim.at) || Date.now());
      if (!priority || claimAge < watchdogMs) return st.pendingClaim.promise;
      st.pendingClaim = null; // stale claim owner: priority proceeds
    }
    try {
      const pp = st.pendingVerification;
      if (pp && fcIdsMatch(pp.headId || pp.headNid, headId)
          && fcOnHalnagadForm(allVms)) fcClearPendingPhotosForFamily();
    } catch (_) {}
    // (v143) v251 single-owner coalesce principle: key is the
    // identity + photo set ONLY. Draft id/token/VM identity/
    // replace flag/allow-draft flag change between continuation,
    // pending timer and second Auto-Fill and must not split
    // ownership into duplicate runs. Halnagad priority staging
    // keeps its own key so it can still preempt a stale owner.
    const key = (priority ? 'halnagad-image|' : 'normal|')
      + String(headId || '').replace(/\D+/g, '') + '|'
      + images.map((im) => (im && im.slot) + ':'
        + photoFingerprint(im)).join('|');
    const existing = st.coalesced.get(key);
    if (existing) {
      const existingMeta = st.coalescedMeta.get(key);
      if (!priority || (existingMeta && !ownerStale(existingMeta) && !ownerExpired(existingMeta))) {
        return existing;
      }
      st.coalesced.delete(key); st.coalescedMeta.delete(key);
      if (existingMeta) existingMeta.abandoned = true;
    }
    const meta = {
      id: ++st.queueSeq, key, headId, mediaVm: mediaVm0, priority,
      epoch: (typeof fcWatcherEpoch !== 'undefined') ? fcWatcherEpoch : undefined,
      generation: st.queueGeneration, startedAt: 0, abandoned: false,
      route: String((typeof location !== 'undefined'
        && location.pathname) || ''),
      normal: !priority && !fcOnHalnagadForm(allVms)
        && !isHalnagadUpdatePath(),
      requeued: !!(o && o._fcQueueRequeued),
      label: priority ? 'halnagad-image' : 'photo'
    };
    const abandonedSummary = () => ({
      attempted: 0, uploaded: 0, staged: 0, linked: 0, skipped: 0, replaced: 0,
      failed: images.map((im) => ({ slot: im && im.slot,
        message: 'Photo run superseded by halnagad image staging' })),
      slots: images.map((im) => ({ slot: im && im.slot, status: 'failed',
        message: 'Superseded by halnagad image staging' })), expected: {}
    });
    const requeueNormalOnce = async () => {
      // (v139) Abandoned normal run, same identity + same route
      // (epoch remount): requeue once on fresh VMs instead of
      // synthesizing all-failed. Halnagad route/identity change
      // never requeues.
      if (!meta.normal || meta.priority || meta.requeued) return null;
      const until = Date.now() + 5000;
      while (((st.queueActive && st.queueActive.priority)
          || [...st.queueWaiting.values()].some((m) => m && m.priority)
          || [...st.coalescedMeta.values()].some((m) => m && m.priority
            && !m.abandoned && m.startedAt))
          && Date.now() < until) {
        await new Promise((r) => setTimeout(r, 100));
      }
      try {
        const routeNow = String((typeof location !== 'undefined'
          && location.pathname) || '');
        if (meta.route && routeNow && meta.route !== routeNow) return null;
        if (isHalnagadUpdatePath()) return null;
        const fresh = getVueNodes();
        if (fcOnHalnagadForm(fresh.allVms)) return null;
        if (headId && !fcLiveIdentityState(fresh.allVms, headId).matched) {
          return null;
        }
        const meta2 = { ...meta, id: ++st.queueSeq,
          epoch: (typeof fcWatcherEpoch !== 'undefined')
            ? fcWatcherEpoch : undefined,
          generation: st.queueGeneration, startedAt: Date.now(),
          abandoned: false, requeued: true,
          mediaVm: findUploadMediaVm(fresh.vmHead, fresh.allVms) };
        if (!st.queueActive || st.queueActive.abandoned) {
          st.queueActive = meta2;
        }
        st.inFlightCount = (Number(st.inFlightCount) || 0) + 1;
        photoUploadInFlight = true;
        try {
          return await uploadPulledPhotosOnce(payload, fresh.vmHead,
            fresh.allVms, { ...o, _fcQueueRequeued: true,
              queueOwner: meta2, isStale: () => meta2.abandoned });
        } finally {
          st.inFlightCount = Math.max(0,
            (Number(st.inFlightCount) || 1) - 1);
          photoUploadInFlight = st.inFlightCount > 0;
          if (st.queueActive === meta2) st.queueActive = null;
        }
      } catch (_) { return null; }
    };
    const run = async () => {
      st.queueWaiting.delete(meta.id);
      if (meta.abandoned || meta.generation !== st.queueGeneration && !meta.priority) {
        const requeued = await requeueNormalOnce();
        return requeued || abandonedSummary();
      }
      if (!fcInjectorAlive()) {
        return { attempted: 0, uploaded: 0, skipped: 0,
          failed: images.map((im) => ({ slot: im && im.slot, message: 'Injector replaced' })),
          slots: images.map((im) => ({ slot: im && im.slot, status: 'failed', message: 'Injector replaced' })) };
      }
      meta.startedAt = Date.now();
      if (!st.queueActive || st.queueActive.abandoned || meta.priority) st.queueActive = meta;
      st.inFlightCount = (Number(st.inFlightCount) || 0) + 1;
      photoUploadInFlight = true;
      try {
        const summary = await uploadPulledPhotosOnce(payload, vmHead,
          allVms, { ...o, queueOwner: meta,
            isStale: () => meta.abandoned });
        if (meta.abandoned && summary && Array.isArray(summary.failed)
            && summary.failed.some((f) => /superseded/i
              .test(String((f && f.message) || '')))) {
          const requeued = await requeueNormalOnce();
          if (requeued) return requeued;
        }
        return summary;
      } finally {
        st.inFlightCount = Math.max(0, (Number(st.inFlightCount) || 1) - 1);
        photoUploadInFlight = st.inFlightCount > 0;
        if (st.queueActive === meta) st.queueActive = null;
      }
    };
    const abandonPrior = () => {
      st.queueGeneration++;
      meta.generation = st.queueGeneration;
      if (st.queueActive && st.queueActive !== meta) st.queueActive.abandoned = true;
      for (const waiting of st.queueWaiting.values()) {
        if (waiting !== meta && !waiting.priority) waiting.abandoned = true;
      }
      st.queueActive = null;
    };
    let p;
    const active = st.queueActive;
    if (priority && active && (ownerStale(active) || ownerExpired(active))) {
      abandonPrior();
      p = run();
    } else if (priority && active) {
      // Fresh prior owner: give it only the watchdog remainder,
      // polling Stop/deadline, then abandon and stage image.
      const tail = photoUploadQueue;
      const waitMs = Math.max(1, Math.min(
        watchdogMs - (Date.now() - (active.startedAt || Date.now())),
        o.deadline ? o.deadline - Date.now() : watchdogMs));
      p = (async () => {
        let timer = null, poll = null;
        const waited = await Promise.race([
          tail.then(() => 'done', () => 'done'),
          new Promise((resolve) => {
            timer = setTimeout(() => resolve('watchdog'), waitMs);
            poll = setInterval(() => {
              let stopped = false;
              try { stopped = !!(o.stopToken && o.stopToken.stopped)
                || (typeof o.stopCheck === 'function' && o.stopCheck()); } catch (_) {}
              if (stopped) resolve('stopped');
            }, 50);
            try { if (timer.unref) timer.unref(); if (poll.unref) poll.unref(); } catch (_) {}
          })
        ]);
        if (timer) clearTimeout(timer);
        if (poll) clearInterval(poll);
        if (waited === 'stopped') {
          return { attempted: 0, uploaded: 0, staged: 0, linked: 0, skipped: 0,
            failed: images.map((im) => ({ slot: im && im.slot, message: 'Photo staging stopped by user' })),
            slots: images.map((im) => ({ slot: im && im.slot, status: 'failed', message: 'Stopped by user' })),
            expected: {}, stopped: true };
        }
        if (waited === 'watchdog') abandonPrior();
        return run();
      })();
    } else {
      st.queueWaiting.set(meta.id, meta);
      p = photoUploadQueue.then(run, run);
    }
    photoUploadQueue = p.then(() => {}, () => {});
    st.coalesced.set(key, p);
    st.coalescedMeta.set(key, meta);
    const cleanup = () => {
      if (st.coalesced.get(key) === p) st.coalesced.delete(key);
      if (st.coalescedMeta.get(key) === meta) st.coalescedMeta.delete(key);
      st.queueWaiting.delete(meta.id);
    };
    p.then(cleanup, cleanup);
    return p;
  }

  // (v119) Family Card photos need an active draft id. When Auto-
  // Fill runs on a fresh form (editingDraftId null), create/save the
  // draft through the site's own saveDraftModule('all', silent)
  // BEFORE uploading, instead of failing every slot. Returns the
  // (possibly rescanned) media VM and an honest error when saving
  // cannot produce a draft id.
  // (v141) Strict Verify evidence only: status_code 200 /
  // nidVerified for this identity. A draft id + verification
  // number alone is NOT verification — pre-Verify normal photos
  // stay pending (never attempted/failed) and consent is not
  // evaluated/ticked until Verify succeeds.
  function fcStrictVerified(expectedId, vms) {
    try {
      const st = fcVerificationState(expectedId || '');
      if (st.verified && (!expectedId || st.identityMatch)) return true;
    } catch (_) {}
    return (vms || []).some((v) => v
      && (Number(v.status_code) === 200 || v.nidVerified === true
        || (v.data && (Number(v.data.status_code) === 200
          || v.data.nidVerified === true))));
  }
  function applicantVerifiedForPhotos(vms) {
    return (vms || []).some((v) => {
      if (!v) return false;
      if (Number(v.status_code) === 200 || v.nidVerified === true) return true;
      const d = v.data || {};
      // Live preview callers: draft + verification_number also
      // counts as applicant-verified for photo upload.
      return !!mediaDraftIdValue(v)
        && !!(d.verification_number || v.verification_number);
    });
  }
  function armPendingVerificationPhotos(payload, vmHead, allVms, opts) {
    const st = photoWatchState;
    const headId = fcPayloadHeadId(payload);
    const photoKey = (payload && Array.isArray(payload.images) ? payload.images : [])
      .map((im) => (im && im.slot) + ':' + photoFingerprint(im)).join('|');
    const existing = st.pendingVerification;
    const handed = (typeof window !== 'undefined' && window.__FC_PENDING_PHOTOS__) || null;
    const sameExisting = !(opts && opts.retry) && existing
      && fcIdsMatch(existing.headId || existing.headNid, headId)
      && existing.photoKey === photoKey;
    const at = sameExisting ? existing.at
      : ((opts && opts.at) || (!(opts && opts.retry) && handed
        && fcIdsMatch(handed.headId || handed.headNid, headId)
        ? handed.at : Date.now()));
    if (Date.now() - at >= 1800000) { // expired: never rearm
      if (existing) fcClearPendingPhotosForFamily();
      try { window.__FC_PENDING_PHOTOS__ = null; } catch (_) {}
      return;
    }
    const expiresAt = sameExisting ? existing.expiresAt : (at + 1800000);
    if (existing && !sameExisting) fcClearPendingPhotosForFamily();
    st.pendingVerification = { payload, vmHead, allVms, epoch: fcWatcherEpoch,
      at, expiresAt, headId, headNid: headId, photoKey,
      retryCount: Number(opts && opts.retryCount) || 0,
      binding: fcFormBinding(payload, fcOnHalnagadForm(allVms) ? 'halnagad' : 'normal', allVms) };
    try { window.__FC_PENDING_PHOTOS__ = { payload, at, headId, headNid: headId }; } catch (_) {}
    if (st.pendingVerificationTimer && typeof activeWatchTimers !== 'undefined' && !activeWatchTimers.has(st.pendingVerificationTimer)) st.pendingVerificationTimer = null;
    if (st.pendingVerificationTimer) return;
    const timer = setInterval(async () => {
      const rec = st.pendingVerification;
      if (!rec || Date.now() > rec.expiresAt) {
        clearInterval(timer);
        if (st.pendingVerificationTimer === timer) st.pendingVerificationTimer = null;
        if (st.pendingVerification === rec) fcClearPendingPhotosForFamily();
        return;
      }
      if (!fcInjectorAlive() || photoUploadInFlight) return;
      let fresh = null;
      try { fresh = typeof getCachedVueNodes === 'function' ? getCachedVueNodes() : (typeof getVueNodes === 'function' ? getVueNodes() : null); } catch (_) {}
      const head = (fresh && fresh.vmHead) || rec.vmHead;
      const vms = (fresh && fresh.allVms) || rec.allVms || [];
      if (fcOnHalnagadForm(vms) && !fcHalnagadWatcherAllowed(rec.payload, vms)) return;
      if (!fcOnHalnagadForm(vms) && rec.epoch !== undefined && rec.epoch !== fcWatcherEpoch
          && !fcHalnagadWatcherAllowed(rec.payload, vms)) {
        if (st.pendingVerification === rec) fcClearPendingPhotosForFamily();
        return;
      }
      const live = fcLiveIdentityState(vms, rec.headId || rec.headNid);
      if (live.status === 'blank') return; // blank identity waits, never passes
      if (!live.matched) {
        if (st.pendingVerification === rec) fcClearPendingPhotosForFamily();
        return;
      }
      const mediaVm = findUploadMediaVm(head, vms);
      if (!mediaVm || (mediaVm.$el && mediaVm.$el.isConnected === false)) return;
      const verifiedVms = [mediaVm, head, ...vms].filter((v) => v
        && (Number(v.status_code) === 200 || v.nidVerified === true));
      const verifiedIdentityOk = verifiedVms.some((v) => {
        const stt = fcLiveIdentityState([v], rec.headId || rec.headNid);
        return stt.matched || stt.status === 'blank';
      }) && live.matched;
      // (v141) Draft id alone never releases pending photos:
      // strict Verify evidence required. A matching halnagad
      // dialog pauses normal upload so auto-Yes can decide first;
      // user No/close releases it on a later tick.
      try {
        const dst = fcVerificationState(rec.headId || rec.headNid);
        if (dst.dialogOpen && dst.dialogId
            && fcIdsMatch(rec.headId || rec.headNid, dst.dialogId)) return;
      } catch (_) {}
      if (!verifiedIdentityOk) return;
      if (st.pendingVerification !== rec) return;
      st.pendingVerification = null;
      st.pendingClaim = { headId: rec.headId || rec.headNid,
        photoKey: rec.photoKey, promise: null,
        payload: rec.payload, at: rec.at };
      try { window.__FC_PENDING_PHOTOS__ = null; } catch (_) {}
      clearInterval(timer);
      if (st.pendingVerificationTimer === timer) st.pendingVerificationTimer = null;
      let summary = null;
      try {
        const claimPromise = uploadPulledPhotos(
          { ...rec.payload, _fcAllowDraftCreate: true }, head, vms);
        if (st.pendingClaim) st.pendingClaim.promise = claimPromise;
        summary = await claimPromise;
      } catch (e) {
        summary = { attempted: 0, uploaded: 0, skipped: 0,
          failed: (rec.payload.images || []).map((im) => ({
            slot: im && im.slot, message: String((e && e.message) || e || 'Photo upload failed') })),
          slots: (rec.payload.images || []).map((im) => ({
            slot: im && im.slot, status: 'failed',
            message: String((e && e.message) || e || 'Photo upload failed') })) };
      }
      // Consent re-tick after pending upload success; failure stays
      // blocked/removed. Normal form only.
      if (st.pendingClaim && st.pendingClaim.photoKey === rec.photoKey) {
        st.pendingClaim = null;
      }
      if (!fcOnHalnagadForm(vms)) {
        try { fcConsentReevaluateAfterHeal('pending-photo-upload', summary); } catch (_) {}
        // (v139) Claim-once must not be a dead end: a common
        // media/draft/token failure rearms identity-bound,
        // bounded to two pending retries.
        try {
          if (summary && Array.isArray(summary.failed)
              && summary.failed.length
              && Number(rec.retryCount || 0) < 2
              && fcPhotoCommonFailure(summary, rec.payload.images)
              && fcLiveIdentityState(getVueNodes().allVms,
                rec.headId || rec.headNid).matched) {
            const freshR = getVueNodes();
            armPendingVerificationPhotos(rec.payload, freshR.vmHead,
              freshR.allVms, { retry: true, at: Date.now(),
                retryCount: Number(rec.retryCount || 0) + 1 });
          }
        } catch (_) {}
      }
    }, 1000);
    st.pendingVerificationTimer = timer;
    try { if (timer && typeof timer.unref === 'function') timer.unref(); } catch (_) {}
    try { if (typeof registerWatchTimer === 'function') registerWatchTimer(timer); } catch (_) {}
  }
  async function ensureDraftForPhotos(mediaVm, vmHead, allVms, opts) {
    if (!mediaVm || mediaVmKind(mediaVm) !== 'draft') return { mediaVm, error: '' };
    if (!mediaDraftIdValue(mediaVm) && !isHalnagadMediaVm(mediaVm) && !isHalnagadUpdatePath()
        && !applicantVerifiedForPhotos([mediaVm, vmHead, ...(allVms || [])])) {
      return { mediaVm, error: 'Photos pending NID verification' };
    }
    // (v139) Route-only draft id confirm/refresh: a confirmed VM
    // id always wins over a stale route id. Route-only is polled
    // briefly for VM confirmation, then confirmed into
    // editingDraftId only when live identity matches (or is
    // blank); identity mismatch falls through to draft creation.
    {
      const vms0 = [mediaVm, vmHead, ...(allVms || [])].filter(Boolean);
      let confirmed = '';
      for (const v of vms0) { confirmed = mediaConfirmedDraftId(v); if (confirmed) break; }
      const routeId = mediaRouteDraftId(mediaVm);
      if (confirmed) {
        try { mediaVm.editingDraftId = confirmed; } catch (_) {}
        return { mediaVm, error: '' };
      }
      if (routeId) {
        const deadline0 = Date.now() + 3000;
        while (Date.now() < deadline0) {
          await new Promise((r) => setTimeout(r, 250));
          try {
            const fresh0 = getVueNodes();
            const cand0 = findUploadMediaVm(fresh0.vmHead, fresh0.allVms);
            const pool0 = [cand0, mediaVm, fresh0.vmHead,
              ...(fresh0.allVms || [])].filter(Boolean);
            for (const v of pool0) {
              confirmed = mediaConfirmedDraftId(v);
              if (confirmed) break;
            }
            if (confirmed) {
              const mv0 = (cand0 && mediaVmKind(cand0) === 'draft')
                ? cand0 : mediaVm;
              try { mv0.editingDraftId = confirmed; } catch (_) {}
              return { mediaVm: mv0, error: '' };
            }
          } catch (_) {}
          if (opts && opts.stopToken && opts.stopToken.stopped) break;
        }
        let identityOk = true;
        try {
          if (opts && opts.headId) {
            const live0 = fcLiveIdentityState(
              getVueNodes().allVms, opts.headId);
            identityOk = live0.matched || live0.status === 'blank';
          }
        } catch (_) {}
        if (identityOk) {
          try { mediaVm.editingDraftId = routeId; } catch (_) {}
          return { mediaVm, error: '' };
        }
      } else if (mediaDraftIdValue(mediaVm)) {
        return { mediaVm, error: '' };
      }
    }
    const draftBounded = (promise, label) => {
      const ms = Math.max(1, Math.min(65000,
        (opts && opts.deadline) ? opts.deadline - Date.now() : 65000));
      let timer=null, poll=null, done=false;
      return new Promise((resolve,reject)=>{
        const finish=(fn,v)=>{ if(done)return; done=true;
          if(timer)clearTimeout(timer); if(poll)clearInterval(poll); fn(v); };
        Promise.resolve(promise).then(v=>finish(resolve,v),e=>finish(reject,e));
        timer=setTimeout(()=>{ const e=new Error(label+' timed out');
          e.code='FC_BOUNDED_TIMEOUT'; e.timedOut=true; finish(reject,e); },ms);
        poll=setInterval(()=>{ let stopped=false;
          try{ stopped=!!(opts&&opts.stopToken&&opts.stopToken.stopped)
            ||(opts&&typeof opts.stopCheck==='function'&&opts.stopCheck()); }catch(_){}
          if(stopped){ const e=new Error(label+' stopped by user');
            e.code='FC_STOPPED'; e.stopped=true; finish(reject,e); } },50);
        try{ if(timer.unref)timer.unref(); if(poll.unref)poll.unref(); }catch(_){}
      });
    };
    if (photoWatchState.draftCreatePromise) {
      let r;
      try { r=await draftBounded(photoWatchState.draftCreatePromise,'Draft creation wait'); }
      catch(e){ photoWatchState.draftCreatePromise=null;
        return{mediaVm,error:'Draft could not be created for photo upload: '+((e&&e.message)||e)}; }
      if(mediaDraftIdValue(mediaVm))return{mediaVm,error:''};
      if(r&&r.id){try{mediaVm.editingDraftId=r.id;}catch(_){} return{mediaVm,error:''};}
      return{mediaVm,error:(r&&r.error)||'Draft could not be created for photo upload'};
    }
    // Live contract: Verify creates no draft and upload needs
    // no draft_id. Verified applicant uploads directly; draft
    // linking save happens after upload. Never block all
    // photos on draft creation.
    if (applicantVerifiedForPhotos([mediaVm, vmHead, ...(allVms || [])])
        || (opts && opts.allowNoDraft)) {
      return { mediaVm, error: '' };
    }
    const owner=[mediaVm,vmHead,...(allVms||[])].find(v=>v&&typeof v.saveDraftModule==='function');
    if(!owner)return{mediaVm,error:'Draft could not be created for photo upload (save method not found)'};
    // (v138) Same-click draft retry: verification-module save
    // first (minimal, avoids the full-save 500); if it yields
    // no draft id, fall back to saveDraftModule('all') in the
    // same click instead of failing all three photo slots.
    // Rescan the media VM after creation (remount) and
    // propagate the draft id to every VM that carries the key.
    const rescanAndPropagate=(id)=>{
      let mv=mediaVm;
      try{
        const fresh=getVueNodes();
        const cand=findUploadMediaVm(fresh.vmHead,fresh.allVms);
        if(cand&&mediaVmKind(cand)==='draft')mv=cand;
        for(const v of [owner,mediaVm,mv,vmHead,...(fresh.allVms||[]),...(allVms||[])]){
          if(v&&id&&('editingDraftId' in v||v===mv||v===owner)){
            try{v.editingDraftId=id;}catch(_){}
          }
        }
      }catch(_){
        for(const v of [owner,mediaVm])try{if(id)v.editingDraftId=id;}catch(_){}
      }
      return mv;
    };
    const trySaveModule=async(moduleName)=>{
      let res=null,errMsg='',settled=false;
      const savePromise=Promise.resolve(owner.saveDraftModule(moduleName,
        {silent:true,showSuccessToast:false})).then((r)=>{
          settled=true; return r;
        },(e)=>{ settled=true; throw e; });
      // (v139) Slow draft creation: poll for a confirmed draft
      // id while save is pending (site can take >15s); fallback
      // only after a definite failure/no-id result, never merely
      // because 15s elapsed.
      const pollId=async()=>{
        const until=Date.now()+60000;
        while(Date.now()<until){
          const found=mediaConfirmedDraftId(owner)
            ||mediaConfirmedDraftId(mediaVm);
          if(found)return found;
          if(settled)return '';
          if(opts&&opts.stopToken&&opts.stopToken.stopped)return '';
          if(opts&&opts.deadline&&Date.now()>=opts.deadline)return '';
          await new Promise(r=>setTimeout(r,400));
        }
        return '';
      };
      try{
        const raced=await Promise.race([
          draftBounded(savePromise,'Draft creation')
            .then((r)=>({res:r})),
          pollId().then((id)=>({polledId:id}))
        ]);
        if(raced.polledId)return{id:String(raced.polledId),error:''};
        res=raced.res;
      }catch(e){
        const found=mediaConfirmedDraftId(owner)
          ||mediaConfirmedDraftId(mediaVm);
        if(found)return{id:String(found),error:''};
        errMsg=(e&&e.response&&e.response.data&&e.response.data.message)
          ||(e&&e.message)||'Draft save failed';
      }
      let id=res&&(res.draftId??res.draft_id
        ??(res.data&&(res.data.draftId??res.data.draft_id??res.data.id))
        ??(res.application&&(res.application.draft_id??res.application.id)));
      if(!id&&!errMsg&&(!res||res.success!==false)){
        for(let i=0;i<20&&!mediaConfirmedDraftId(owner)
            &&!mediaConfirmedDraftId(mediaVm);i++){
          await new Promise(r=>setTimeout(r,400));
        }
      }
      id=id||mediaConfirmedDraftId(owner)||mediaConfirmedDraftId(mediaVm);
      if(!errMsg&&res&&res.success===false){
        errMsg=String((res.error&&res.error.response&&res.error.response.data
          &&res.error.response.data.message)||res.message
          ||(res.data&&res.data.message)||'Draft save failed');
      }
      return{id:id?String(id):'',error:errMsg};
    };
    photoWatchState.draftCreatePromise=(async()=>{
      // Live saveDraftModule default is personal and requires
      // verification_number; do not assume verification/photos
      // module names exist live.
      try {
        const vn = (opts && opts.headId) || '';
        for (const v of [owner, mediaVm, vmHead]) {
          if (!v) continue;
          if (vn && v.data && !v.data.verification_number) {
            v.data.verification_number = vn;
          }
          if (vn && !v.verification_number) v.verification_number = vn;
        }
      } catch (_) {}
      let attempt=await trySaveModule('personal');
      if(!attempt.id){
        try{
          if(typeof owner.markDraftModuleDirty==='function'){
            for(const m of ['personal','media','address','program',
              'bank','nominee','pmt','family','cash_usage',
              'external','consent']){
              try{owner.markDraftModuleDirty(m);}catch(_){}
            }
          }
        }catch(_){}
        const fallback=await trySaveModule('media');
        if(fallback.id)attempt=fallback;
        else {
          const allFallback=await trySaveModule('all');
          if(allFallback.id)attempt=allFallback;
          else if(allFallback.error)attempt={id:'',error:allFallback.error};
          else if(fallback.error)attempt={id:'',error:fallback.error};
        }
      }
      if(attempt.id){
        const mv=rescanAndPropagate(attempt.id);
        return{id:attempt.id,mediaVm:mv};
      }
      return{error:'Draft could not be created for photo upload: '
        +(attempt.error||'no draft id after save')};
    })();
    let r;
    try { r=await draftBounded(photoWatchState.draftCreatePromise,'Draft creation wait'); }
    catch(e){ r={error:'Draft could not be created for photo upload: '+((e&&e.message)||e)}; }
    photoWatchState.draftCreatePromise=null;
    return r&&r.id?{mediaVm:r.mediaVm||mediaVm,error:''}
      :{mediaVm,error:(r&&r.error)||'Draft could not be created for photo upload'};
  }
  async function uploadPulledPhotosOnce(payload, vmHead, allVms, opts) {
    const photoOpts = opts || {};
    const photoLabel = (field) => field === 'image' ? 'applicant'
      : field === 'signature' ? 'signature'
      : field === 'house_image' ? 'house' : String(field || 'photo');
    const photoPhase = (phase, field) => {
      try { if (typeof photoOpts.onPhase === 'function') photoOpts.onPhase(phase, field, photoLabel(field)); } catch (_) {}
    };
    const photoStopped = () => {
      try { return !!(photoOpts.stopToken && photoOpts.stopToken.stopped)
        || (typeof photoOpts.stopCheck === 'function' && photoOpts.stopCheck()); }
      catch (_) { return false; }
    };
    const photoStale = () => {
      try { return !!(photoOpts.queueOwner && photoOpts.queueOwner.abandoned)
        || (typeof photoOpts.isStale === 'function' && photoOpts.isStale()); }
      catch (_) { return false; }
    };
    const photoDeadlineExceeded = () => !!(photoOpts.deadline && Date.now() >= photoOpts.deadline);
    const photoOpOpts = () => ({
      stopToken: photoOpts.stopToken, stopCheck: photoOpts.stopCheck,
      deadline: photoOpts.deadline,
      timeoutMs: Number(photoOpts.timeoutMs) > 0 ? Number(photoOpts.timeoutMs) : undefined
    });
    const summary = { attempted: 0, uploaded: 0, staged: 0, linked: 0, skipped: 0, replaced: 0, failed: [], slots: [], expected: {} };
    const images = payload && Array.isArray(payload.images) ? payload.images : [];
    if (!images.length) return summary;
    let mediaVm = findUploadMediaVm(vmHead, allVms);
    // (v78) The photo component can mount after the fill passes; a
    // first click used to fail every slot and only the second worked.
    for (let attempt = 0; attempt < 6 && !mediaVm; attempt++) {
      if (photoStopped() || photoStale() || photoDeadlineExceeded()) break;
      await new Promise((r) => setTimeout(r, 500));
      try {
        if (typeof getVueNodes === 'function') {
          const fresh = getVueNodes();
          mediaVm = findUploadMediaVm(fresh.vmHead, fresh.allVms);
        }
      } catch (_) {}
    }
    if (!mediaVm) {
      // (v141) Pre-Verify with media VM not mounted yet: pending
      // only, never failed; timer uploads after Verify+mount.
      if (!payload._fcAllowDraftCreate && !isHalnagadUpdatePath()
          && !fcOnHalnagadForm(allVms)
          && !fcStrictVerified(fcPayloadHeadId(payload),
            [vmHead, ...(allVms || [])])) {
        armPendingVerificationPhotos(payload, vmHead, allVms);
        summary.deferred = true; summary.pendingVerification = true;
        summary.note = 'Photos pending NID verification — they will upload automatically after verification.';
        images.forEach((im) => { if (im && im.slot) summary.slots.push({ slot: im.slot, status: 'pending-verification', message: summary.note }); });
        return summary;
      }
      images.forEach((im) => { if (im && im.slot) { summary.failed.push({ slot: im.slot, message: 'Photo upload not available on this form' }); summary.slots.push({ slot: im.slot, status: 'failed', message: 'Photo upload not available on this form' }); } });
      return summary;
    }
    // (v141) Pre-Verify normal photos are pending ONLY — never
    // attempted, never failed, no draft creation, whatever the
    // media VM kind or existing draft id (live: online/draft-id
    // forms attempted and failed 'Could not fetch photo bytes'
    // before Verify). Strict Verify evidence (or the verified
    // pending-claim/continuation flag) releases the upload;
    // halnagad image staging is exempt.
    if (!payload._fcAllowDraftCreate
        && !isHalnagadMediaVm(mediaVm) && !isHalnagadUpdatePath()
        && !fcOnHalnagadForm(allVms)
        && !fcStrictVerified(fcPayloadHeadId(payload),
          [mediaVm, vmHead, ...(allVms || [])])) {
      armPendingVerificationPhotos(payload, vmHead, allVms);
      summary.deferred = true; summary.pendingVerification = true;
      summary.note = 'Photos pending NID verification — they will upload automatically after verification.';
      images.forEach((im) => { if (im && im.slot) summary.slots.push({ slot: im.slot, status: 'pending-verification', message: summary.note }); });
      return summary;
    }
    fcInstallUploadGate(mediaVm);
    const photoHeadId = fcPayloadHeadId(payload);
    if (photoHeadId) {
      const livePhoto = fcLiveIdentityState(allVms, photoHeadId);
      if (!livePhoto.matched) {
        summary.deferred = true;
        summary.note = livePhoto.status === 'blank'
          ? 'Photo upload waiting for live identity.' : 'Photo upload blocked: live identity mismatch.';
        images.forEach((im) => { if (im && im.slot) summary.slots.push({ slot: im.slot, status: 'deferred', message: summary.note }); });
        return summary;
      }
    }
    // Draft creation deferred until a slot actually uploads.
    // (v59) One slot's upload, with a single retry inside the run:
    // a transient failure (network, timeout, gateway byte-fetch)
    // used to need a second Auto-Fill click. Returns the outcome
    // plus, on a successful upload, the stored path right after the
    // upload (for the re-verification below). A failed replacement
    // still restores the old photo instead of leaving the slot empty.
    const mediaVmRef = mediaVm;
    // (v97) Photo identity for landed/watcher dedupe: slot + byte
    // fingerprint (replace flag excluded — the same photo already
    // landed is the same photo however it arrived).
    const photoKeyOf = (im, field) => field + '|' + photoFingerprint(im);
    const rememberLanded = (vm, field, key, newPath, newPreview, meta) => {
      try {
        const m0 = meta || {};
        photoRegistryMarkLandedByKey(key, newPath, newPreview, {
          ...m0,
          oldKnown: !!(m0.oldPath || (m0.oldPreview && !isPlaceholderPhotoValue(m0.oldPreview))),
          draftId: photoDraftIdentity(vm)
        });
      } catch (_) {}
      try {
        let bySlot = photoWatchState.landed.get(vm);
        if (!bySlot) { bySlot = new Map(); photoWatchState.landed.set(vm, bySlot); }
        bySlot.set(field, { key, newPath: newPath || null, newPreview: newPreview || null });
      } catch (_) {}
    };
    async function uploadOne(im, field, vmOverride, forceWatch, uploadOpts) {
      let mediaVm = vmOverride || mediaVmRef;
      // (v143) Exactly-once owner per identity+slot+hash (normal
      // form). Landed: repair/relabel only, never network.
      // Uploading: join the owner promise. Halnagad staging is
      // exempt (it must re-stage after a /show wipe; no upload
      // network happens there).
      const exactKey = (!isHalnagadMediaVm(mediaVm)
        && !isHalnagadUpdatePath())
        ? fcExactOnceKey(photoHeadId, field, im) : '';
      if (exactKey && !(uploadOpts && uploadOpts._fcExactOnceOwner)) {
        const landedRec = fcExactOnce.landed.get(exactKey);
        if (landedRec && (landedRec.path || landedRec.preview)) {
          const specL = MEDIA_SLOT_KEYS[field];
          const pkL = specL && specL.preview && specL.preview[0];
          const curPathL = storedMediaPath(mediaVm, field);
          const curPrevL = pkL ? (mediaVm[pkL]
            || (mediaVm.data && mediaVm.data[pkL]) || null) : null;
          const manualDifferent = curPathL && landedRec.path
            && curPathL !== landedRec.path
            && !isPlaceholderPhotoValue(curPrevL);
          if (!manualDifferent) {
            if (landedRec.path && curPathL !== landedRec.path) {
              try { applyUploadedMedia(mediaVm, field,
                { path: landedRec.path, url: landedRec.preview }); } catch (_) {}
            } else if (landedRec.preview
                && isPlaceholderPhotoValue(curPrevL) && pkL) {
              try { mediaSetKey(mediaVm, pkL, landedRec.preview); } catch (_) {}
            }
            try {
              if (mediaVm.form && mediaVm.form[field] instanceof File) {
                mediaVm.form[field] = landedRec.path || curPathL;
              }
              if (mediaVm.data && mediaVm.data[field] instanceof File) {
                mediaVm.data[field] = landedRec.path || curPathL;
              }
            } catch (_) {}
            await fcEnsurePhotoLabel(mediaVm, field, im,
              landedRec.path || curPathL,
              landedRec.preview || curPrevL);
          }
          return { status: 'skipped', key: photoKeyOf(im, field),
            oldPath: curPathL, oldPreview: curPrevL,
            curPath: manualDifferent ? curPathL
              : (landedRec.path || curPathL),
            curPreview: manualDifferent ? curPrevL
              : (landedRec.preview || curPrevL) };
        }
        const inFlight = fcExactOnce.uploading.get(exactKey);
        if (inFlight) {
          try { await inFlight; } catch (_) {}
          return uploadOne(im, field, vmOverride, forceWatch, uploadOpts);
        }
        const ownerPromise = (async () => uploadOne(im, field,
          vmOverride, forceWatch,
          { ...(uploadOpts || {}), _fcExactOnceOwner: true }))();
        fcExactOnce.uploading.set(exactKey, ownerPromise);
        try { return await ownerPromise; }
        finally {
          if (fcExactOnce.uploading.get(exactKey) === ownerPromise) {
            fcExactOnce.uploading.delete(exactKey);
          }
        }
      }
      if (exactKey) fcExactOnceCurrent = { key: exactKey, field };
      const maxAttempts = Math.max(1, Math.min(3,
        Number(uploadOpts && uploadOpts.maxAttempts) || 3));
      let oldSlot = null;
      let oldPath = null;
      let oldPreview0 = null;
      try {
        const specPre = MEDIA_SLOT_KEYS[field];
        const pkPre = specPre && specPre.preview && specPre.preview[0];
        const hkPre = HALNAGAD_PHOTO_KEYS[field];
        oldPreview0 = (pkPre ? (mediaVm[pkPre] || (mediaVm.data && mediaVm.data[pkPre]) || null) : null)
          || (hkPre ? mediaVm[hkPre.dataUrl] || mediaVm[hkPre.preview] || null : null);
        oldPath = storedMediaPath(mediaVm, field);
      } catch (_) {}
      if (photoStale()) return { status: 'failed', message: 'Photo run superseded by halnagad image staging' };
      if (photoStopped()) return { status: 'failed', message: 'Photo staging stopped by user', stopped: true };
      if (mediaSlotHasPhoto(mediaVm, field)) {
        // (v97) Identical photo already landed in this slot: skip
        // instead of clearing + re-uploading it on every identical
        // main/halnagad run (replace captures included).
        // A wiped/reverted slot no longer matches the landed
        // path/preview, so halnagad re-apply still re-uploads; a
        // different photo has a different key and replaces as before.
        const key = photoKeyOf(im, field);
        const spec0 = MEDIA_SLOT_KEYS[field];
        const pk0 = spec0 && spec0.preview && spec0.preview[0];
        const hk0 = HALNAGAD_PHOTO_KEYS[field];
        const curPreview0 = pk0 ? (mediaVm[pk0] || (mediaVm.data && mediaVm.data[pk0]) || null) : null;
        const curData0 = hk0 ? mediaVm[hk0.dataUrl] || null : null;
        const curEmptyPreview0 = isPlaceholderPhotoValue(curPreview0)
          && isPlaceholderPhotoValue(curData0);
        const curMissingPre = photoSlotMissingFlag(mediaVm, field);
        const curPlaceholderPre = isExplicitPlaceholderPhotoValue(curPreview0)
          || isExplicitPlaceholderPhotoValue(curData0);
        const pickedFile0 = (mediaVm.data && mediaVm.data[field] instanceof File)
          || (hk0 && mediaVm[hk0.file] instanceof File);
        // (v112) Stale stored path + placeholder/empty preview or
        // draft-missing is visually missing (applicant screenshot:
        // signature/house landed, applicant placeholder skipped).
        // It must upload/heal in this click, replace or not.
        const samePreview0 = typeof im.dataUrl === 'string' && !!im.dataUrl
          && (curPreview0 === im.dataUrl || curData0 === im.dataUrl);
        // (v116) Draft-missing exact overrides a real-looking
        // non-draft preview / stale online stored path too: heal
        // by uploading, unless a picked File or the same panel
        // bytes are already previewing.
        const visuallyMissing0 = !pickedFile0
          && (curMissingPre
            || (isPlaceholderPhotoValue(curPreview0) && isPlaceholderPhotoValue(curData0)
              && (curPlaceholderPre || !!storedMediaPath(mediaVm, field) || curEmptyPreview0)));
        if (visuallyMissing0 && !forceWatch
          && typeof im.dataUrl === 'string' && im.dataUrl.startsWith('data:')
          && (curPreview0 === im.dataUrl || curData0 === im.dataUrl)) {
          // Same photo bytes already there: repair preview/flag, skip.
          if (pk0) mediaSetKey(mediaVm, pk0, im.dataUrl);
          if (spec0.missing && spec0.missing in mediaVm) mediaSetKey(mediaVm, spec0.missing, false);
          return { status: 'skipped', key, oldPath, oldPreview: oldPreview0,
            curPath: storedMediaPath(mediaVm, field), curPreview: im.dataUrl };
        }
        if ((visuallyMissing0 || curEmptyPreview0) && !forceWatch && !curMissingPre) {
          // Same landed photo, preview wiped: repair preview from
          // its stored path instead of re-uploading identical bytes.
          try {
            const reg0 = photoRegistryGet(field, im);
            const stored0 = storedMediaPath(mediaVm, field);
            if (reg0 && stored0 && reg0.newPath === stored0) {
              applyUploadedMedia(mediaVm, field, { path: stored0, url: reg0.newPreview || null });
              const repaired = pk0 ? (mediaVm[pk0] || (mediaVm.data && mediaVm.data[pk0]) || null) : null;
              if (!isPlaceholderPhotoValue(repaired)) {
                return { status: 'skipped', key, oldPath, oldPreview: oldPreview0,
                  curPath: stored0, curPreview: repaired };
              }
            }
          } catch (_) {}
        }
        if (!forceWatch && !visuallyMissing0 && !(im.replace && curEmptyPreview0)
          && typeof im.dataUrl === 'string' && im.dataUrl.startsWith('data:')
          && (curPreview0 === im.dataUrl || curData0 === im.dataUrl)) {
          return { status: 'skipped', key, oldPath, oldPreview: oldPreview0,
            curPath: storedMediaPath(mediaVm, field), curPreview: curPreview0 || curData0 || null };
        }
        // (v106) Identity-aware adoption: a changed panel photo has
        // a different fingerprint and never hits this registry; the
        // same photo skips only when the form holds its recorded
        // landed value or a value changed from the recorded old
        // one. Placeholder / draft-missing never skips.
        const curMissing0 = photoSlotMissingFlag(mediaVm, field);
        const curPlaceholder0 = isExplicitPlaceholderPhotoValue(curPreview0)
          || isExplicitPlaceholderPhotoValue(curData0);
        try {
          const reg = photoRegistryGet(field, im);
          const previewNow = isHttpsPhotoValue(curPreview0) ? curPreview0
            : (isHttpsPhotoValue(curData0) ? curData0 : (curPreview0 || curData0 || null));
          const storedNow = storedMediaPath(mediaVm, field);
          if (!forceWatch && !visuallyMissing0 && !(im.replace && curEmptyPreview0) && photoAdoptionOk(reg, {
            path: storedNow, preview: previewNow, missing: curMissing0,
            draftId: photoDraftIdentity(mediaVm)
          })) {
            if (isHttpsPhotoValue(previewNow)) reg.newPreview = previewNow;
            if (storedNow) reg.newPath = storedNow;
            return { status: 'skipped', key, oldPath, oldPreview: oldPreview0,
              curPath: storedNow, curPreview: previewNow };
          }
        } catch (_) {}
        try {
          const landed = photoWatchState.landed.get(mediaVm);
          const rec = landed && landed.get(field);
          if (!forceWatch && !visuallyMissing0 && !(im.replace && curEmptyPreview0)
            && !curMissing0 && !curPlaceholder0 && rec && rec.key === key
            && (rec.newPath
              ? storedMediaPath(mediaVm, field) === rec.newPath
              : (rec.newPreview && (curPreview0 === rec.newPreview || curData0 === rec.newPreview)))) {
            return { status: 'skipped', key, oldPath, oldPreview: oldPreview0,
              curPath: storedMediaPath(mediaVm, field), curPreview: curPreview0 || curData0 || null };
          }
        } catch (_) {}
        if (!im.replace && !forceWatch && !visuallyMissing0) {
          // (v143) Already-uploaded slot (incl. pre-v142 uploads
          // with no label metadata): derive actual size from
          // panel bytes/HEAD, else filename only — never 0 B.
          const curPathS = storedMediaPath(mediaVm, field);
          try { await fcEnsurePhotoLabel(mediaVm, field, im,
            curPathS, curPreview0 || curData0); } catch (_) {}
          if (exactKey && curPathS) {
            fcExactOnceMarkLanded(exactKey, field, curPathS,
              isHttpsPhotoValue(curPreview0) ? curPreview0 : null, null);
          }
          return { status: 'skipped', key, oldPath,
            oldPreview: oldPreview0, curPath: curPathS,
            curPreview: curPreview0 || curData0 || null };
        }
        // A replace:true entry is the user deliberately replacing the
        // photo already on the form — clear the slot first (the
        // empty-only guard would otherwise skip it), remembering the
        // old photo so a failed upload puts it back.
        try { oldPath = storedMediaPath(mediaVm, field); } catch (_) { oldPath = null; }
        oldSlot = clearMediaSlot(mediaVm, field);
      }
      // (v118) Bounded in-click retry per slot: a server/transient
      // failure (ব্যর্থ) retries up to 3 attempts with backoff and a
      // fresh media-VM/token/draft-id rescan between attempts, all
      // inside this click — no normal-form watcher. Before any
      // re-upload the slot is polled for a late landing, so a photo
      // that actually landed is never uploaded twice; a timeout
      // polls longer and does not blind-retry. Final failure is
      // reported honestly with the attempt count.
      const landedOutcome = () => {
        let landedPath = null;
        try { landedPath = storedMediaPath(mediaVm, field); } catch (_) {}
        const spec3 = MEDIA_SLOT_KEYS[field];
        const pk3 = spec3 && spec3.preview && spec3.preview[0];
        const landedPreview = pk3 ? (mediaVm[pk3] || (mediaVm.data && mediaVm.data[pk3]) || null) : null;
        const draftKey3 = spec3 && spec3.stored.find((k) => k.startsWith('draftStored'));
        const draftLanded = mediaVmKind(mediaVm) !== 'draft'
          || !!(draftKey3 && mediaVm[draftKey3] && mediaVm[draftKey3] !== oldPath)
          || !!(landedPath && landedPath !== oldPath);
        const changedPath = landedPath && landedPath !== oldPath;
        const changedPreview = isHttpsPhotoValue(landedPreview)
          && landedPreview !== oldPreview0;
        if (draftLanded && (changedPath || changedPreview)
          && !isExplicitPlaceholderPhotoValue(landedPreview)
          && (!photoSlotMissingFlag(mediaVm, field) || changedPath)) {
          if (changedPath) {
            const specM = MEDIA_SLOT_KEYS[field];
            if (specM && specM.missing && specM.missing in mediaVm) {
              mediaSetKey(mediaVm, specM.missing, false);
            }
          }
          try { fcApplyPhotoLabel(mediaVm, field, landedPath, landedPreview, attemptFile); } catch (_) {}
          try {
            if (exactKey) fcExactOnceMarkLanded(exactKey, field,
              landedPath, landedPreview, attemptFile);
          } catch (_) {}
          return { status: 'uploaded', replaced: !!oldSlot, newPath: landedPath, oldPath, newPreview: landedPreview, oldPreview: oldPreview0 };
        }
        return null;
      };
      const waitLanded = async (waits) => {
        for (const w of waits) {
          if (w) await new Promise((r) => setTimeout(r, w));
          const hit = landedOutcome();
          if (hit) return hit;
        }
        return null;
      };
      const rescanMediaVm = () => {
        try {
          if (typeof getVueNodes !== 'function') return;
          const fresh = getVueNodes();
          const cand = findUploadMediaVm(fresh.vmHead, fresh.allVms);
          if (cand && (typeof cand.uploadMediaField === 'function' || isHalnagadMediaVm(cand))) mediaVm = cand;
        } catch (_) {}
      };
      let uploadCalled = false;
      let attemptFile = null;
      let lastFailMessage = 'Upload failed';
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        if (photoStale()) return { status: 'failed', message: 'Photo run superseded by halnagad image staging' };
        if (photoStopped()) return { status: 'failed', message: 'Photo staging stopped by user', stopped: true };
        if (photoDeadlineExceeded()) return { status: 'failed', message: 'Photo staging timed out', timedOut: true };
        photoPhase('staging', field);
        if (!fcInjectorAlive()) return { status: 'failed', message: 'Injector replaced' };
        uploadCalled = false;
        if (attempt > 0) {
          await new Promise((r) => setTimeout(r, attempt === 1 ? 700 : 1800));
          rescanMediaVm();
          // A different real photo appeared meanwhile (manual
          // website change): never overwrite it with a retry.
          try {
            const specT = MEDIA_SLOT_KEYS[field];
            const pkT = specT && specT.preview && specT.preview[0];
            const curPrevT = pkT ? (mediaVm[pkT] || (mediaVm.data && mediaVm.data[pkT]) || null) : null;
            const curPathT = storedMediaPath(mediaVm, field);
            if (!isPlaceholderPhotoValue(curPrevT) && curPrevT !== oldPreview0
              && curPrevT !== im.dataUrl && !isHttpsPhotoValue(curPrevT)) {
              return { status: 'failed', message: 'Photo changed on the form — retry stopped' };
            }
            if (curPathT && oldPath && curPathT !== oldPath && landedOutcome()) {
              return landedOutcome();
            }
          } catch (_) {}
        }
        try {
          const file = await pulledPhotoToFile(mediaVm, im.dataUrl, field,
            { ...photoOpOpts(), forceJpeg: true });
          attemptFile = file;
          // (v142) Actual normalized name+size for the label.
          try { fcPhotoLabelRecord(field, file, null, null); } catch (_) {}
          // (v64) Halnagad update: set file + dataUrl + preview
          // directly — ensureMediaReadyForSave/resolveImagePayloadValue
          // read exactly these keys on save.
          if (isHalnagadMediaVm(mediaVm)) {
            const hk = HALNAGAD_PHOTO_KEYS[field];
            if (!hk) throw new Error('Photo slot not available on this form');
            // Normalized JPEG from the file (<=200KB), never the
            // original panel dataURL (house could be 512KB/PNG).
            const dataUrl = await photoFileToDataUrl(file, photoOpOpts());
            if (photoStale()) return { status: 'failed', message: 'Photo run superseded by halnagad image staging' };
            if (photoStopped()) return { status: 'failed', message: 'Photo staging stopped by user', stopped: true };
            mediaSetKey(mediaVm, hk.file, file);
            mediaSetKey(mediaVm, hk.dataUrl, dataUrl);
            mediaSetKey(mediaVm, hk.preview, dataUrl);
            const specH = MEDIA_SLOT_KEYS[field];
            if (specH && specH.missing && specH.missing in mediaVm) mediaSetKey(mediaVm, specH.missing, false);
            if (mediaVm[hk.dataUrl] !== dataUrl && mediaVm[hk.preview] !== dataUrl) throw new Error('Upload did not land on the form');
            try { fcApplyPhotoLabel(mediaVm, field, null, dataUrl, file); } catch (_) {}
            return { status: 'staged', replaced: !!oldSlot, newPath: null, oldPath, newPreview: dataUrl, oldPreview: oldSlot ? (oldSlot.keys[hk.preview] || oldSlot.keys[hk.dataUrl] || oldPreview0) : oldPreview0 };
          }
          // (v98) A hung site upload must not block the serialized
          // photo queue forever.
          if (typeof mediaVm.uploadMediaField !== 'function') {
            if (oldSlot) restoreMediaSlot(mediaVm, field, oldSlot);
            return { status: 'failed', message: 'Photo upload not available on this form' };
          }
          // (v118) Readiness: online mediaToken / draft id may land
          // a tick after mount. Poll bounded with rescan instead of
          // sending an empty token / draft_id and failing the slot.
          if (mediaVmKind(mediaVm) === 'online' && 'mediaToken' in mediaVm && !mediaVm.mediaToken) {
            for (let w = 0; w < 6 && mediaVmKind(mediaVm) === 'online' && !mediaVm.mediaToken; w++) {
              await new Promise((r) => setTimeout(r, 500));
              rescanMediaVm();
            }
          }
          if (mediaVmKind(mediaVm) === 'draft') {
            const ensured = await ensureDraftForPhotos(mediaVm, vmHead, allVms, { ...photoOpOpts(), headId: photoHeadId });
            mediaVm = ensured.mediaVm;
            if (ensured.error) {
              if (oldSlot) restoreMediaSlot(mediaVm, field, oldSlot);
              return { status: 'failed', message: ensured.error };
            }
          }
          // (v139) Site axios upload timeout is 120s; align the
          // bounded race to it instead of failing at 30s while
          // the website upload is still legitimately running.
          let uploadTimeoutMs = Number(photoWatchState.uploadTimeoutMs) > 0
            ? Math.min(120000, Number(photoWatchState.uploadTimeoutMs))
            : 120000;
          try {
            const seam = Number(window.__FC_PHOTO_UPLOAD_TIMEOUT_MS__);
            if (Number.isFinite(seam) && seam >= 100 && seam < uploadTimeoutMs) {
              uploadTimeoutMs = seam;
            }
          } catch (_) {}
          if (photoOpts.deadline) uploadTimeoutMs = Math.min(uploadTimeoutMs,
            Math.max(1, photoOpts.deadline - Date.now()));
          // (v144) NO pre-upload File assignment to form/data/
          // mediaUploadState. Saved/live uploadMediaField(field,
          // file) takes the File as its argument (draft + online;
          // token/draft_id read internally), so the assignments
          // v138 added are not needed to find the File — and a
          // File sitting in data[field]/form[field] is exactly
          // what the website @change preview handlers and
          // ensureMediaUploadsBeforeNext upload on their own,
          // giving a website-first upload ((0 B) label) plus this
          // explicit second upload (image.jpg label). v251 set
          // data+state only with one pending owner; now nothing
          // is assigned and the gate joins any website call.
          fcInstallUploadGate(mediaVm);
          uploadCalled = true;
          const uploadPromise = Promise.resolve(
            mediaVm.uploadMediaField(field, file));
          let uploadRaceTimedOut = false;
          uploadPromise.then((lateRes) => {
            if (!uploadRaceTimedOut) return;
            try {
              if ((typeof lateRes === 'string' && lateRes.trim())
                  || (lateRes && lateRes.success)) {
                applyUploadedMedia(mediaVm, field, lateRes);
              }
              const hitLate = landedOutcome();
              if (hitLate || storedMediaPath(mediaVm, field)) {
                rememberLanded(mediaVm, field, photoKeyOf(im, field),
                  storedMediaPath(mediaVm, field),
                  hitLate && hitLate.newPreview,
                  { oldPath: oldPath ?? null,
                    oldPreview: oldPreview0 ?? null });
                try { fcApplyPhotoLabel(mediaVm, field,
                  storedMediaPath(mediaVm, field),
                  hitLate && hitLate.newPreview, file); } catch (_) {}
                try {
                  if (exactKey) fcExactOnceMarkLanded(exactKey, field,
                    storedMediaPath(mediaVm, field),
                    hitLate && hitLate.newPreview, file);
                } catch (_) {}
                if (!isHalnagadMediaVm(mediaVm)
                    && typeof fcConsentReevaluateAfterHeal === 'function') {
                  fcConsentReevaluateAfterHeal('late-photo-landing', null);
                }
              }
            } catch (_) {}
          }, () => {});
          if (photoStale()) return { status: 'failed', message: 'Photo run superseded by halnagad image staging' };
          if (photoStopped()) return { status: 'failed', message: 'Photo staging stopped by user', stopped: true };
          const res = await Promise.race([
            uploadPromise,
            new Promise((_, reject) => {
              const t = setTimeout(() => {
                uploadRaceTimedOut = true;
                const e = new Error('Photo upload timed out'); e.timedOut = true; reject(e);
              }, uploadTimeoutMs);
              const poll = setInterval(() => {
                if (photoStopped() || photoStale()) {
                  clearTimeout(t); clearInterval(poll);
                  const e = new Error(photoStale()
                    ? 'Photo run superseded by halnagad image staging'
                    : 'Photo staging stopped by user');
                  e.stopped = !photoStale(); reject(e);
                }
              }, 50);
              try { if (t && typeof t.unref === 'function') t.unref();
                if (poll && typeof poll.unref === 'function') poll.unref(); } catch (_) {}
            })
          ]);
          if ((typeof res === 'string' && res.trim()) || (res && res.success)) {
            const spec = MEDIA_SLOT_KEYS[field];
            // (v79) Verify/land stored path + preview + missing flag
            // (the submit gates read the draft-missing flags).
            let newPath = null;
            try { newPath = applyUploadedMedia(mediaVm, field, res); } catch (_) { newPath = storedMediaPath(mediaVm, field); }
            const previewKey = spec && spec.preview && spec.preview[0];
            const newPreview = previewKey ? (mediaVm[previewKey] || (mediaVm.data && mediaVm.data[previewKey]) || null) : null;
            if (newPath && oldPath && newPath === oldPath && isPlaceholderPhotoValue(newPreview)) newPath = null;
            if (!newPath) {
              // (v106) Ambiguous success: adopt only an HTTPS preview
              // changed from the old one. Placeholder + no stored
              // path retries once in the same click; otherwise no
              // blind duplicate upload.
              const oldPreview2 = oldSlot && previewKey
                ? (oldSlot.keys[previewKey] || oldSlot.dataKeys[previewKey] || oldPreview0) : oldPreview0;
              if (mediaVmKind(mediaVm) !== 'draft'
                && isHttpsPhotoValue(newPreview) && newPreview !== oldPreview2
                && !photoSlotMissingFlag(mediaVm, field)) {
                return { status: 'uploaded', replaced: !!oldSlot, newPath: null, oldPath, newPreview, oldPreview: oldPreview2 };
              }
              const lateHit = await waitLanded([300, 700]);
              if (lateHit) return lateHit;
              if (attempt < maxAttempts - 1 && (isPlaceholderPhotoValue(newPreview)
                  || mediaVmKind(mediaVm) === 'draft')
                && !storedMediaPath(mediaVm, field)) {
                lastFailMessage = 'Upload did not land on the form';
                continue;
              }
              if (oldSlot && (isPlaceholderPhotoValue(newPreview)
                  || mediaVmKind(mediaVm) === 'draft')) restoreMediaSlot(mediaVm, field, oldSlot);
              return { status: 'failed', message: 'Upload did not land on the form (tried ' + maxAttempts + ' time' + (maxAttempts === 1 ? '' : 's') + ')' };
            }
            const oldPreview = oldSlot && previewKey ? (oldSlot.keys[previewKey] || oldSlot.dataKeys[previewKey] || null) : null;
            // (v144) Name+size label + ledger from the actual
            // normalized File at first landing, not name-only.
            try { fcApplyPhotoLabel(mediaVm, field, newPath, newPreview, file); } catch (_) {}
            try {
              if (exactKey) fcExactOnceMarkLanded(exactKey, field,
                newPath, newPreview, file);
            } catch (_) {}
            return { status: 'uploaded', replaced: !!oldSlot, newPath, oldPath, newPreview, oldPreview };
          }
          lastFailMessage = (res === null
            ? 'Photo upload returned no path' : null)
            || (res && (res.message
            || (res.data && res.data.message)
            || (res.error && res.error.response && res.error.response.data
              && res.error.response.data.message))) || 'Upload failed';
          const hitAfterFail = await waitLanded([300, 700]);
          if (hitAfterFail) return hitAfterFail;
          if (attempt < maxAttempts - 1) continue;
          if (oldSlot) restoreMediaSlot(mediaVm, field, oldSlot);
          return { status: 'failed', message: lastFailMessage + ' (tried ' + maxAttempts + ' time' + (maxAttempts === 1 ? '' : 's') + ')' };
        } catch (e) {
          if (uploadCalled) {
            // (v118) Server/transient failure (ব্যর্থ): poll for a
            // late landing first (no duplicate upload of a landed
            // photo), then retry in-click with backoff. A timeout
            // may still land server-side: poll longer, no blind
            // re-upload. Definite validation rejections do not retry.
            lastFailMessage = (e && e.response && e.response.data
              && e.response.data.message)
              || (e && e.message) || 'Upload failed';
            const isTimeout = /timed out|timeout/i.test(lastFailMessage);
            const hit = await waitLanded(isTimeout ? [500, 1000, 1500] : [300, 700]);
            if (hit) return hit;
            const definiteReject = /\b422\b|invalid|validation|file type|too large|format not|unsupported/i.test(lastFailMessage);
            if (!isTimeout && !definiteReject && attempt < maxAttempts - 1) continue;
            const spec3 = MEDIA_SLOT_KEYS[field];
            const pk3 = spec3 && spec3.preview && spec3.preview[0];
            const landedPreview = pk3 ? (mediaVm[pk3] || (mediaVm.data && mediaVm.data[pk3]) || null) : null;
            if (oldSlot && isPlaceholderPhotoValue(landedPreview)) restoreMediaSlot(mediaVm, field, oldSlot);
            return { status: 'failed', message: lastFailMessage + ' (tried ' + (attempt + 1) + ' time' + (attempt === 0 ? '' : 's') + ')' };
          }
          if (e && (e.timedOut || e.stopped) || photoStale() || photoStopped()) {
            if (oldSlot && !photoStale()) restoreMediaSlot(mediaVm, field, oldSlot);
            return { status: 'failed',
              message: (e && e.message) || 'Photo staging stopped',
              timedOut: !!(e && e.timedOut), stopped: !!(e && e.stopped) };
          }
          // Bytes unreachable (the gateway blocks cross-origin reads)
          // — link the file that is already stored instead of failing
          // the slot. Only when the link lands does the slot count.
          let linked = false;
          try {
            // Relative stored path: resolve to gateway URL first
            // so the storage key can be extracted for linking.
            let linkUrl = im.dataUrl;
            if (typeof linkUrl === 'string' && linkUrl
                && !/^https?:\/\//i.test(linkUrl)
                && !linkUrl.startsWith('data:') && !linkUrl.startsWith('blob:')) {
              const rel = linkUrl.replace(/^\/+/, '');
              linkUrl = (rel.startsWith('cloud/') || rel.startsWith('storage/'))
                ? 'https://gateway.bhata.gov.bd/' + rel
                : 'https://gateway.bhata.gov.bd/cloud/' + rel;
            }
            linked = linkPulledPhoto(mediaVm, linkUrl, field);
          } catch (_) { linked = false; }
          if (linked) return { status: 'linked', replaced: !!oldSlot };
          lastFailMessage = e && e.message ? e.message : 'Upload failed';
          if (attempt < maxAttempts - 1) continue;
          if (oldSlot) restoreMediaSlot(mediaVm, field, oldSlot);
          return { status: 'failed', message: lastFailMessage };
        }
      }
      return { status: 'failed', message: 'Upload failed' };
    }
    const uploadedSlots = [];
    // (v79) Duplicate slot entries: last wins, upload once.
    // Invalid slot / missing data: reported failed, never silent.
    const deduped = [];
    const seenSlots = new Set();
    for (let i = images.length - 1; i >= 0; i--) {
      const im = images[i];
      const field = im && im.slot;
      if (field && seenSlots.has(field)) continue;
      if (field) seenSlots.add(field);
      deduped.unshift(im);
    }
    for (const im of deduped) {
      photoPhase('checking', im && im.slot);
      if (photoStale() || photoStopped() || photoDeadlineExceeded()) {
        const msg = photoStale() ? 'Photo run superseded by halnagad image staging'
          : photoStopped() ? 'Photo staging stopped by user' : 'Photo staging timed out';
        summary.stopped = photoStopped(); summary.timedOut = photoDeadlineExceeded();
        summary.failed.push({ slot: (im && im.slot) || 'photo', message: msg });
        summary.slots.push({ slot: (im && im.slot) || 'photo', status: 'failed', message: msg });
        continue;
      }
      if (!fcInjectorAlive()) {
        summary.failed.push({ slot: (im && im.slot) || 'photo', message: 'Injector replaced' });
        summary.slots.push({ slot: (im && im.slot) || 'photo', status: 'failed', message: 'Injector replaced' });
        continue;
      }
      if (photoHeadId) {
        const liveMid = fcLiveIdentityState(getVueNodes().allVms, photoHeadId);
        if (!liveMid.matched) {
          summary.deferred = true;
          summary.failed.push({ slot: (im && im.slot) || 'photo', message: 'Photo upload stopped: form/identity changed' });
          summary.slots.push({ slot: (im && im.slot) || 'photo', status: 'deferred', message: 'Form/identity changed' });
          continue;
        }
      }
      const field = im && im.slot;
      if (!field || !AUTOFILL_PHOTO_FIELDS.includes(field)) {
        const slotName = field || 'unknown';
        summary.failed.push({ slot: slotName, message: 'Unknown photo slot' });
        summary.slots.push({ slot: slotName, status: 'failed', message: 'Unknown photo slot' });
        continue;
      }
      if (typeof im.dataUrl !== 'string' || !im.dataUrl) {
        summary.failed.push({ slot: field, message: 'No photo data' });
        summary.slots.push({ slot: field, status: 'failed', message: 'No photo data' });
        continue;
      }
      if(mediaVmKind(mediaVm)==='draft'&&field.startsWith('nominee_')){summary.skipped++;summary.slots.push({slot:field,status:'skipped',message:'Nominee photo not applicable on Family Card draft'});continue;}
      const r = await uploadOne(im, field);
      if (r.status === 'skipped') {
        summary.skipped++;
        summary.slots.push({ slot: field, status: 'skipped' });
        try {
          const curP = r.curPath || storedMediaPath(mediaVm, field);
          if (curP) {
            await fcEnsurePhotoLabel(mediaVm, field, im, curP,
              r.curPreview || null);
            const ek = fcExactOnceKey(photoHeadId, field, im);
            if (ek && !isHalnagadMediaVm(mediaVm)) {
              fcExactOnceMarkLanded(ek, field, curP,
                isHttpsPhotoValue(r.curPreview) ? r.curPreview : null,
                null);
            }
          }
        } catch (_) {}
        // (v110) A skipped deliberate replace still arms the watcher:
        // if the slot later reverts to placeholder, recovery exists.
        if (im.replace || photoSlotMissingFlag(mediaVm, field)
          || isExplicitPlaceholderPhotoValue(mediaVm[(MEDIA_SLOT_KEYS[field] || {}).preview?.[0]])) {
          uploadedSlots.push({ im, field, headId: photoHeadId, key: photoKeyOf(im, field),
            newPath: r.curPath || null, oldPath: r.oldPath || null,
            newPreview: r.curPreview || (typeof im.dataUrl === 'string' && im.dataUrl.startsWith('data:') ? im.dataUrl : null),
            oldPreview: r.oldPreview || null, replaced: true, skippedReplace: true, counted: false });
        }
        continue;
      }
      summary.attempted++;
      if (r.status === 'staged') {
        // Halnagad preview staging only: NOT uploaded/saved until
        // image-tab save + /show read-back proof in the sequence.
        summary.staged++;
        if (r.replaced) summary.replaced++;
        summary.slots.push({ slot: field, status: 'staged', replaced: !!r.replaced });
        summary.expected[field] = r.newPreview || null;
        uploadedSlots.push({ im, field, headId: photoHeadId, key: photoKeyOf(im, field), newPath: null,
          oldPath: r.oldPath, newPreview: r.newPreview, oldPreview: r.oldPreview,
          replaced: r.replaced, counted: true, staged: true });
      } else if (r.status === 'uploaded') {
        summary.uploaded++;
        if (r.replaced) summary.replaced++;
        summary.slots.push({ slot: field, status: 'uploaded', replaced: !!r.replaced });
        rememberLanded(mediaVm, field, photoKeyOf(im, field), r.newPath, r.newPreview, { oldPath: r.oldPath ?? null, oldPreview: r.oldPreview ?? null });
        uploadedSlots.push({ im, field, headId: photoHeadId, key: photoKeyOf(im, field), newPath: r.newPath, oldPath: r.oldPath, newPreview: r.newPreview, oldPreview: r.oldPreview, replaced: r.replaced, counted: true });
      } else if (r.status === 'linked') {
        summary.linked++;
        if (r.replaced) summary.replaced++;
        summary.slots.push({ slot: field, status: 'linked', replaced: !!r.replaced });
        rememberLanded(mediaVm, field, photoKeyOf(im, field), storedMediaPath(mediaVm, field), null, { oldPath: r.oldPath ?? null, oldPreview: r.oldPreview ?? null });
        try { const ekL = fcExactOnceKey(photoHeadId, field, im);
          if (ekL) fcExactOnceMarkLanded(ekL, field,
            storedMediaPath(mediaVm, field), null, null); } catch (_) {}
        uploadedSlots.push({ im, field, headId: photoHeadId, key: photoKeyOf(im, field), newPath: storedMediaPath(mediaVm, field), oldPath: r.oldPath || null, newPreview: null, oldPreview: null, replaced: r.replaced, counted: true });
      } else {
        summary.failed.push({ slot: field, message: r.message || 'Upload failed' });
        summary.slots.push({ slot: field, status: 'failed', message: r.message || 'Upload failed' });
        // (v110) A deliberate replace that did not land (applicant
        // placeholder in the screenshot) must still arm the photo
        // watcher; otherwise one click ends with no recovery path.
        // The watcher retries at most twice and stops on a third
        // different website photo.
        uploadedSlots.push({ im, field, headId: photoHeadId, key: photoKeyOf(im, field),
          newPath: null, oldPath: r.oldPath || null,
          newPreview: typeof im.dataUrl === 'string' && im.dataUrl.startsWith('data:') ? im.dataUrl : null,
          oldPreview: r.oldPreview || null, replaced: !!im.replace, failedReplace: true, counted: false });
      }
    }
    // (v59) The site's draft load can land after the upload and
    // re-apply the server's old stored paths over the new ones — the
    // status then says "uploaded (replaced)" while the form still
    // shows the old photo. Give it a brief window to land, then
    // re-check each uploaded slot: if the stored path no longer
    // matches the one the upload set, upload once more in the same
    // run. A re-upload that fails counts the original upload as
    // lost (the old photo is back) instead of keeping it.
    // (v118) Failed slots are rechecked too (v117 excluded them, so
    // a failed applicant photo got no further attempt in the click).
    const recheck = uploadedSlots.filter((rec) => rec.failedReplace
      || rec.newPath || rec.newPreview);
    const doPhotoRecheck = async (recheckPass) => {
      if ((isHalnagadMediaVm(mediaVm) || isHalnagadUpdatePath())
          && typeof halnagadTabInfo === 'function'
          && halnagadTabInfo(mediaVm).key !== 'image') return;
      // Fresh media VM: the component may have remounted during fill.
      try {
        if (typeof getVueNodes === 'function') {
          const freshR = getVueNodes();
          const candR = findUploadMediaVm(freshR.vmHead, freshR.allVms);
          if (candR) mediaVm = candR;
        }
      } catch (_) {}
      for (const rec of recheck) {
        let cur = null;
        try { cur = storedMediaPath(mediaVm, rec.field); } catch (_) { cur = null; }
        const spec2 = MEDIA_SLOT_KEYS[rec.field];
        const pk = spec2 && spec2.preview && spec2.preview[0];
        const hk2 = HALNAGAD_PHOTO_KEYS[rec.field];
        const curPrev = pk ? (mediaVm[pk] || (mediaVm.data && mediaVm.data[pk]) || null) : null;
        const curData = hk2 ? mediaVm[hk2.dataUrl] || null : null;
        const curPreview = isHttpsPhotoValue(curPrev) ? curPrev
          : (isHttpsPhotoValue(curData) ? curData : (curPrev || curData || null));
        const curMissing = photoSlotMissingFlag(mediaVm, rec.field);
        const curPlaceholder = isExplicitPlaceholderPhotoValue(curPrev)
          || isExplicitPlaceholderPhotoValue(curData);
        if (!curMissing && !curPlaceholder && rec.newPath && cur === rec.newPath
          && (!isPlaceholderPhotoValue(curPrev) || !isPlaceholderPhotoValue(curData))) continue;
        if (!curMissing && !curPlaceholder && rec.newPreview
          && (curPrev === rec.newPreview || curData === rec.newPreview)) continue;
        // (v106) Adopt only a value changed from the recorded old
        // photo; old path/preview returning is a revert to heal.
        const regRec = photoLandedRegistry.get(rec.key);
        if (photoAdoptionOk(regRec, {
          path: cur, preview: curPreview, missing: curMissing,
          draftId: photoDraftIdentity(mediaVm)
        })) {
          if (cur) rec.newPath = cur;
          if (isHttpsPhotoValue(curPreview)) rec.newPreview = curPreview;
          rememberLanded(mediaVm, rec.field, rec.key, rec.newPath, rec.newPreview, { oldPath: rec.oldPath ?? null, oldPreview: rec.oldPreview ?? null });
          continue;
        }
        if (!curPlaceholder && !curMissing
          && (String(curPrev || '').startsWith('data:') || String(curData || '').startsWith('data:'))
          && curPrev !== rec.oldPreview && curData !== rec.oldPreview) continue;
        // Bounded total: a failed slot already used its in-click
        // retries, so the recheck adds exactly one fresh attempt;
        // a reverted counted slot gets up to two. Second pass only
        // re-uploads a counted slot that reverted again.
        if (recheckPass >= 2 && !rec.counted) continue;
        // (v143) Recheck never re-uploads a landed identity+slot+
        // hash: repair path/preview/label from the ledger only.
        try {
          const ekR = String(photoHeadId || '').replace(/\D+/g, '')
            + '|' + rec.key;
          const landedR = fcExactOnce.landed.get(ekR);
          if (landedR && (landedR.path || landedR.preview)
              && !isHalnagadMediaVm(mediaVm)) {
            if (landedR.path && cur !== landedR.path) {
              applyUploadedMedia(mediaVm, rec.field,
                { path: landedR.path, url: landedR.preview });
              rec.newPath = landedR.path;
            }
            if (landedR.preview) rec.newPreview = landedR.preview;
            await fcEnsurePhotoLabel(mediaVm, rec.field, rec.im,
              landedR.path || cur, landedR.preview || curPreview);
            continue;
          }
        } catch (_) {}
        const r2 = await uploadOne(rec.im, rec.field, mediaVm, false,
          { maxAttempts: rec.counted ? 2 : 1 });
        const wasCounted = !!rec.counted;
        if (!rec.counted && (r2.status === 'uploaded' || r2.status === 'staged' || r2.status === 'linked')) {
          const fi = summary.failed.findIndex((x) => x.slot === rec.field);
          if (fi >= 0) summary.failed.splice(fi, 1);
          const sl0 = summary.slots.find((x) => x.slot === rec.field && (x.status === 'failed' || x.status === 'skipped'));
          if (sl0) { sl0.status = r2.status; delete sl0.message; }
          if (r2.status === 'uploaded') summary.uploaded++;
          if (r2.status === 'staged') summary.staged++;
          if (r2.status === 'linked') summary.linked++;
          if (rec.skippedReplace && summary.skipped > 0) summary.skipped--;
          rec.failedReplace = false;
          rec.counted = true;
        }
        if (r2.status === 'uploaded' || r2.status === 'staged') {
          if (r2.newPath) rec.newPath = r2.newPath;
          if (r2.newPreview) rec.newPreview = r2.newPreview;
          if (r2.status === 'staged') summary.expected[rec.field] = r2.newPreview || null;
          rememberLanded(mediaVm, rec.field, rec.key, rec.newPath, rec.newPreview, { oldPath: rec.oldPath ?? null, oldPreview: rec.oldPreview ?? null });
        } else if (r2.status === 'linked') {
          rec.newPath = storedMediaPath(mediaVm, rec.field) || rec.newPath;
          rememberLanded(mediaVm, rec.field, rec.key, rec.newPath, rec.newPreview, { oldPath: rec.oldPath ?? null, oldPreview: rec.oldPreview ?? null });
          if (wasCounted && summary.uploaded > 0) summary.uploaded--;
          if (wasCounted && rec.replaced && summary.replaced > 0) summary.replaced--;
          if (wasCounted) summary.linked++;
          const sl = summary.slots.find((x) => x.slot === rec.field);
          if (sl) sl.status = 'linked';
        } else if (wasCounted) {
          if (rec.staged) summary.staged--; else summary.uploaded--;
          if (rec.replaced) summary.replaced--;
          rec.counted = false;
          rec.failedReplace = true;
          const msg = r2.status === 'skipped' ? 'Photo reverted after upload' : (r2.message || 'Upload failed') + ' (photo reverted after upload)';
          summary.failed.push({ slot: rec.field, message: msg });
          const sl = summary.slots.find((x) => x.slot === rec.field);
          if (sl) { sl.status = 'failed'; sl.message = msg; }
        } else {
          // Failed slot retry exhausted: keep one honest failure
          // entry with the latest server message.
          const msg = r2.message || 'Upload failed';
          const fe = summary.failed.find((x) => x.slot === rec.field);
          if (fe) { if (!/tried \d+ times/.test(fe.message)) fe.message = msg; }
          else summary.failed.push({ slot: rec.field, message: msg });
          const sl = summary.slots.find((x) => x.slot === rec.field);
          if (sl) { sl.status = 'failed'; if (!/tried \d+ times/.test(sl.message || '')) sl.message = msg; }
        }
      }
    };
    if (recheck.length && photoOpts.priority !== 'halnagad-image' && !photoStopped() && !photoStale() && !photoDeadlineExceeded()) {
      if (!isHalnagadMediaVm(mediaVm) && !isHalnagadUpdatePath()) {
        // (v118) Normal form: two in-click recheck passes (1.5s
        // apart), still no background watcher. Pass 1 retries
        // failed slots once more on a fresh VM and heals reverts;
        // pass 2 verifies again so a late draft-load revert is
        // caught inside the same click or reported honestly.
        await new Promise((r) => setTimeout(r, 1500));
        await doPhotoRecheck(1);
        await new Promise((r) => setTimeout(r, 1500));
        await doPhotoRecheck(2);
      } else if (typeof siteSavingGate === 'function' && siteSavingGate([mediaVm], Date.now())) {
        // (v106) Gated recheck is deferred to settle, never dropped.
        let deferredDone = false;
        const runDeferred = () => {
          if (deferredDone) return;
          if (typeof siteSavingGate === 'function' && siteSavingGate([mediaVm], Date.now())) return;
          deferredDone = true;
          const queueGenD = Number(photoWatchState.queueGeneration) || 0;
          const run = async () => {
            if ((Number(photoWatchState.queueGeneration) || 0) !== queueGenD) return;
            if (!fcInjectorAlive()) return;
            const freshD = getVueNodes();
            if (photoHeadId && !fcLiveIdentityState(freshD.allVms, photoHeadId).matched) return;
            if (mediaVm.$el && mediaVm.$el.isConnected === false) return;
            photoUploadInFlight = true;
            try { await doPhotoRecheck(1); } finally { photoUploadInFlight = false; }
          };
          const p = photoUploadQueue.then(run, run);
          photoUploadQueue = p.then(() => {}, () => {});
        };
        if (typeof registerSettleWake === 'function') registerSettleWake(runDeferred);
        let deferTries = 0;
        const deferTimer = setInterval(() => {
          deferTries++;
          runDeferred();
          if (deferredDone || deferTries >= 40) clearInterval(deferTimer);
        }, 500);
        try { if (deferTimer && typeof deferTimer.unref === 'function') deferTimer.unref(); } catch (_) {}
        try { registerWatchTimer(deferTimer); } catch (_) {}
      } else {
        await new Promise((r) => setTimeout(r, 1500));
        if (typeof siteSavingGate === 'function' && siteSavingGate([mediaVm], Date.now())) {
          let deferredDone = false;
          const runDeferred = () => {
            if (deferredDone) return;
            if (!fcInjectorAlive()) { deferredDone = true; return; }
            if (typeof siteSavingGate === 'function' && siteSavingGate([mediaVm], Date.now())) return;
            deferredDone = true;
            const queueGenD2 = Number(photoWatchState.queueGeneration) || 0;
            const run = async () => {
              if ((Number(photoWatchState.queueGeneration) || 0) !== queueGenD2) return;
              if (!fcInjectorAlive()) return;
              const freshD = getVueNodes();
              if (photoHeadId && !fcLiveIdentityState(freshD.allVms, photoHeadId).matched) return;
              const candD = findUploadMediaVm(freshD.vmHead, freshD.allVms);
              if (!candD || (candD.$el && candD.$el.isConnected === false)) return;
              mediaVm = candD;
              photoUploadInFlight = true;
              try { await doPhotoRecheck(1); } finally { photoUploadInFlight = false; }
            };
            const p = photoUploadQueue.then(run, run);
            photoUploadQueue = p.then(() => {}, () => {});
          };
          if (typeof registerSettleWake === 'function') registerSettleWake(runDeferred);
          let deferTries2 = 0;
          const deferTimer2 = setInterval(() => {
            deferTries2++; runDeferred();
            if (deferredDone || deferTries2 >= 40) clearInterval(deferTimer2);
          }, 500);
          try { if (deferTimer2 && typeof deferTimer2.unref === 'function') deferTimer2.unref(); } catch (_) {}
          try { registerWatchTimer(deferTimer2); } catch (_) {}
        } else {
          await doPhotoRecheck(1);
        }
      }
    }
    // (v78) Keep guarding the uploaded slots briefly after the run:
    // a draft load landing later than the recheck above must not
    // leave the old photo on the form until a second click.
    // Live: upload first (no draft required after Verify), then
    // save media/personal draft to link stored paths. Link-save
    // failure never un-counts uploaded photos.
    if (!isHalnagadMediaVm(mediaVm) && !isHalnagadUpdatePath()
        && mediaVmKind(mediaVm) === 'draft'
        && (summary.uploaded > 0 || summary.linked > 0)
        && !photoStopped() && !photoStale()) {
      try {
        const poolL = [mediaVm, vmHead, ...(allVms || [])].filter(Boolean);
        // (v143) Draft save must not re-upload: no File may
        // remain in form/data for a landed slot.
        for (const fL of ['image', 'signature', 'house_image']) {
          const pL = storedMediaPath(mediaVm, fL);
          if (!pL) continue;
          try {
            if (mediaVm.form && mediaVm.form[fL] instanceof File) {
              mediaVm.form[fL] = pL;
            }
            if (mediaVm.data && mediaVm.data[fL] instanceof File) {
              mediaVm.data[fL] = pL;
            }
          } catch (_) {}
        }
        const ownerL = poolL.find((v) =>
          typeof v.saveDraftModule === 'function');
        if (ownerL) {
          for (const v of poolL) {
            try {
              if (photoHeadId && v.data && !v.data.verification_number) {
                v.data.verification_number = photoHeadId;
              }
              if (typeof v.markDraftModuleDirty === 'function') {
                v.markDraftModuleDirty('media');
              }
            } catch (_) {}
          }
          let linkRes = null, linkErr = '';
          for (const moduleName of ['media', 'personal']) {
            try {
              linkRes = await Promise.race([
                Promise.resolve(ownerL.saveDraftModule(moduleName,
                  { silent: true, showSuccessToast: false })),
                new Promise((_, reject) => {
                  const t = setTimeout(() => reject(
                    new Error('Draft link save timed out')), 65000);
                  try { if (t.unref) t.unref(); } catch (_) {}
                }),
              ]);
              const linkId = linkRes && (linkRes.draftId
                ?? linkRes.draft_id
                ?? (linkRes.data && (linkRes.data.draftId
                  ?? linkRes.data.draft_id ?? linkRes.data.id))
                ?? (linkRes.application
                  && (linkRes.application.draft_id
                    ?? linkRes.application.id)));
              const foundId = linkId || mediaConfirmedDraftId(ownerL)
                || mediaConfirmedDraftId(mediaVm) || mediaRouteDraftId(mediaVm);
              if (foundId) {
                summary.draftId = String(foundId);
                for (const v of poolL) {
                  try { v.editingDraftId = String(foundId); } catch (_) {}
                  try { if (v.data) v.data.draft_id = String(foundId); } catch (_) {}
                }
                linkErr = '';
                break;
              }
              if (linkRes && linkRes.success === false) {
                linkErr = String(linkRes.message || 'Draft link save failed');
                continue;
              }
              break; // saved, id may land via route/VM refresh
            } catch (e) {
              linkErr = String((e && e.response && e.response.data
                && e.response.data.message) || (e && e.message)
                || 'Draft link save failed');
            }
          }
          if (linkErr) summary.draftLinkError = linkErr;
        }
      } catch (e) {
        summary.draftLinkError = String((e && e.message) || e);
      }
    }
    if(mediaVmKind(mediaVm)==='draft'){summary.requiredMissing=['image','signature','house_image'].filter(f=>draftMediaMissing(mediaVm,f)&&!storedMediaPath(mediaVm,f)); if(summary.requiredMissing.length)summary.note='Required photo missing: '+summary.requiredMissing.join(', ');}
    // (v143) Final label pass after draft-link save/rerender:
    // derive size for existing slots too, never leave 0 B.
    try {
      for (const r of uploadedSlots) {
        if (r.counted || r.newPath) {
          await fcEnsurePhotoLabel(mediaVm, r.field, r.im,
            r.newPath || storedMediaPath(mediaVm, r.field), r.newPreview);
        }
      }
    } catch (_) {}
    try { uploadedSlots.forEach((r) => { r.identityKey = fcPhotoIdentityKey(payload, allVms, mediaVm); }); watchUploadedPhotos(uploadedSlots, mediaVm, uploadOne, fcFormBinding(payload, fcOnHalnagadForm(allVms) ? 'halnagad' : 'normal', allVms)); } catch (_) {}
    return summary;
  }

  function autofillPhotoNote(photos) {
    if (!photos) return '';
    const failed = Array.isArray(photos.failed) ? photos.failed : [];
    // The reason matters more than the count: v41 only named the
    // failed slots, so a live "3 failed" gave nobody the cause. Show
    // the first failure's message — the slots usually share one cause
    // (e.g. the gateway bytes could not be fetched).
    const firstFailure = fcFirstPhotoFailure(photos);
    const reason = firstFailure ? ` — ${firstFailure}` : '';
    const linked = photos.linked || 0;
    const replaced = photos.replaced || 0;
    // (v79) Per-slot truth: which slot uploaded/failed/skipped.
    const slotDetail = Array.isArray(photos.slots) && photos.slots.length
      ? ' [' + photos.slots.map((x) => `${x.slot}: ${x.status === 'skipped' ? 'already on form' : x.status}`).join(', ') + ']'
      : '';
    if (photos.pendingVerification) return ' Photos: pending NID verification — will upload automatically after verification.';
    if (photos.deferred) return ' Photos: deferred — not uploaded yet.';
    if (photos.staged > 0 && !photos.uploaded && linked === 0 && !failed.length) return ` Photos: ${photos.staged} staged for image-tab save${slotDetail}.`;
    if (photos.uploaded > 0 && linked === 0 && !failed.length) return ` Photos: ${photos.uploaded} uploaded${replaced ? ` (${replaced} replaced)` : ''}${slotDetail}.`;
    if (linked > 0 && photos.uploaded === 0 && !failed.length) return ` Photos: ${linked} linked${slotDetail}.`;
    if (photos.uploaded > 0 || linked > 0 || failed.length) {
      const names = failed.map((f) => f.slot).join(', ');
      const parts = [];
      // With a failure, keep the uploaded count in the message even
      // when it is 0 ("0 uploaded, 1 failed") — the wording the
      // status has used since v42.
      if (photos.uploaded > 0 || failed.length) parts.push(`${photos.uploaded} uploaded`);
      if (replaced > 0) parts.push(`${replaced} replaced`);
      if (linked > 0) parts.push(`${linked} linked`);
      if (failed.length) parts.push(`${failed.length} failed${names ? ` (${names})` : ''}`);
      return ` Photos: ${parts.join(', ')}${slotDetail}${reason}.`;
    }
    if(photos.requiredMissing&&photos.requiredMissing.length)return ` Photos: required missing (${photos.requiredMissing.join(', ')})${slotDetail}.`; if (photos.skipped > 0) return ` Photos: already on form${slotDetail}.`;
    return '';
  }


  // Benefit check bridge (v92): panel asks, injector fetches the
  // halnagad eligibility preview from the bhata page origin (CORS),
  // no token. Preview only — never confirms migration.
  fcOnWindow(fcEvent('BENEFIT_REQUEST'), async (event) => {
    if (!fcInjectorAlive()) return;
    const d = (event && event.detail) || {};
    const reply = (detail) => window.dispatchEvent(new CustomEvent(fcEvent('BENEFIT_RESULT'), { detail: { requestId: d.requestId, ...detail } }));
    try {
      const res = await fetch('https://familycard-api.bhata.gov.bd/api/v1/global/online-application/family-card-halnagad/eligibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ verification_number: String(d.nid || ''), verification_type: Number(d.verification_type) === 2 ? 2 : 1, date_of_birth: String(d.dob || ''), preview: true }),
      });
      const payload = await res.json().catch(() => null);
      reply({ status: res.status, payload });
    } catch (err) {
      reply({ status: 0, payload: null, error: String(err && err.message || err) });
    }
  });

  fcOnWindow(fcEvent('PULL_REQUEST'), async () => {
    if (!fcInjectorAlive()) return;
    let { vmHead, vmMembers, allVms } = getVueNodes();
    if (!vmHead && !vmMembers && (!allVms || !allVms.length)) {
      window.dispatchEvent(new CustomEvent(fcEvent('PULL_RESULT'), {
        detail: { version: FC_INJECT_VERSION, success: false, message: 'No active Vue form instance found on this page.' }
      }));
      return;
    }

    try {
      // (v37) Mount every tab first — the pull used to read only the
      // tabs already open, so anything on an unopened tab (the PMT
      // tab's MFS answer, the photo tab's media component) never
      // reached the panel. Auto-Fill opens them all the same way
      // (panel = [0..7] + waitForFormReady); the pull does it now
      // too, then re-reads the Vue nodes — components re-mount while
      // loading.
      if (vmHead && 'panel' in vmHead && !sameModelValue(vmHead.panel, [0, 1, 2, 3, 4, 5, 6, 7])) vmHead.panel = [0, 1, 2, 3, 4, 5, 6, 7];
      if (vmMembers && 'panel' in vmMembers && !sameModelValue(vmMembers.panel, [0, 1, 2, 3, 4, 5, 6, 7])) vmMembers.panel = [0, 1, 2, 3, 4, 5, 6, 7];
      await waitForFormReady(vmHead, vmMembers);
      const fresh = getVueNodes();
      if (fresh.vmHead) vmHead = fresh.vmHead;
      if (fresh.vmMembers) vmMembers = fresh.vmMembers;
      if (fresh.allVms && fresh.allVms.length) allVms = fresh.allVms;
      if (vmHead && 'panel' in vmHead && !sameModelValue(vmHead.panel, [0, 1, 2, 3, 4, 5, 6, 7])) vmHead.panel = [0, 1, 2, 3, 4, 5, 6, 7];
      if (vmMembers && 'panel' in vmMembers && !sameModelValue(vmMembers.panel, [0, 1, 2, 3, 4, 5, 6, 7])) vmMembers.panel = [0, 1, 2, 3, 4, 5, 6, 7];
      // (v40) Wait for the draft's program values before reading
      // anything — they land async with the draft data, and reading
      // an empty applicationAllowanceValues reports MFS (and the
      // program counts) as unanswered. Returns at once when the
      // values are already there; re-reads the VMs after, in case a
      // late mount replaced them.
      await waitForProgramValues(4000);
      if (!fcInjectorAlive()) return;
      const freshProg = getVueNodes();
      if (freshProg.vmHead) vmHead = freshProg.vmHead;
      if (freshProg.vmMembers) vmMembers = freshProg.vmMembers;
      if (freshProg.allVms && freshProg.allVms.length) allVms = freshProg.allVms;

      const d = getHeadTargetObj(vmHead) || {};
      const rawMembers = (vmMembers && Array.isArray(vmMembers.familyMembers)) ? vmMembers.familyMembers : [];

      // (v106) Scan ALL rows for the self/head row: is_self,
      // relation 260/185, canonical Head/Self, or normalized ID
      // equality (Bangla digits, 13-digit NID -> 17 with DOB year).
      // Row-0-only recognition duplicated the head as Son/Male.
      const pullNormId = (rawId, rawDob) => {
        const digits = toEnDigits(String(rawId || '')).replace(/\D+/g, '');
        if (digits.length === 13) {
          const parts = parseDobParts(rawDob);
          const year = parts && (parts.year || String(parts.iso || '').slice(0, 4));
          if (year && /^(19|20)\d\d$/.test(String(year))) return String(year) + digits;
        }
        return digits;
      };
      const dIdRaw = d.verification_number || d.nid || d.brn_id || '';
      const dId = pullNormId(dIdRaw, d.date_of_birth || d.dob);
      let headRowIdx = rawMembers.findIndex((r) => r && (r.is_self === true
        || Number(r.relationship_id || r.relation_id || 0) === 260
        || Number(r.relationship_id || r.relation_id || 0) === 185
        || ['Head/Self', 'Self'].includes(canonicalRelationName(r.relation || r.relationship || r.relation_name || r.relation_bn || r.relation_en))));
      if (headRowIdx < 0 && dId) {
        headRowIdx = rawMembers.findIndex((r) => r
          && pullNormId(r.verification_number || r.nid || r.brn_id || '', r.date_of_birth || r.dob || d.date_of_birth || d.dob) === dId);
      }
      if (headRowIdx < 0 && !dId && rawMembers.length > 0
        && !(rawMembers[0] && (rawMembers[0].relationship_id || rawMembers[0].relation_id))) headRowIdx = 0;
      const headRowFound = headRowIdx >= 0;
      const headRowPull = headRowFound ? (rawMembers[headRowIdx] || {}) : {};
      const headRowId = String(headRowPull.verification_number || headRowPull.nid || headRowPull.brn_id || '').trim();

      const hSource = headRowFound ? { ...headRowPull, ...d } : d;
      const headVerType = Number(hSource.verification_type || headRowPull.verification_type || 1);
      const headGenVal = normalizeGenderId(hSource.gender_id || hSource.gender || headRowPull.gender_id || headRowPull.gender || GENDER_FEMALE);

      // MFS (v38): the MFS answer lives in the PROGRAM additional
      // fields (applicationAllowanceValues / application_allowance_values,
      // field 138) — a REAL draft (9373308) has 138 -> 679 there and
      // NO 138 entry in application_pmt at all, so v36/v37's
      // PMT-first read found nothing on it. Order now: allowance
      // field 138 first, then PMT 138, then the payment section's
      // data.mfs_name (an mfss-list id, mapped by name).
      const pullPmt = resolvePmtState(vmHead, allVms, d);
      const pullProg = resolveProgramState(vmHead, allVms, d);
      // (v40) Merge every non-empty allowance source, first entry
      // per field id wins: the resolved array, the draft's own
      // snake_case list, and any VM's non-empty array. An empty
      // array must never shadow a populated one again.
      const allowanceLists = [];
      if (Array.isArray(pullProg.values) && pullProg.values.length) allowanceLists.push(pullProg.values);
      if (Array.isArray(d.application_allowance_values) && d.application_allowance_values.length) allowanceLists.push(d.application_allowance_values);
      for (const v of (allVms || [])) {
        if (!v) continue;
        if (Array.isArray(v.applicationAllowanceValues) && v.applicationAllowanceValues.length) allowanceLists.push(v.applicationAllowanceValues);
        if (v.data && Array.isArray(v.data.applicationAllowanceValues) && v.data.applicationAllowanceValues.length) allowanceLists.push(v.data.applicationAllowanceValues);
      }
      const allowanceById = new Map();
      for (const list of allowanceLists) {
        for (const x of list) {
          if (!x) continue;
          const fid = allowanceFieldId(x);
          if (Number.isFinite(fid) && fid > 0 && !allowanceById.has(fid)) allowanceById.set(fid, x);
        }
      }
      const pullAllowance = [...allowanceById.values()];
      const allowanceEntry = (fid) => pullAllowance
        .find((x) => x && allowanceFieldId(x) === Number(fid));
      const allowanceValId = (fid) => {
        const e = allowanceEntry(fid);
        return e ? pullId(e.allowance_program_additional_field_values_id) : undefined;
      };
      let pullMfsId = allowanceValId(138);
      const pullMfsEntry = findPmtEntryIn(pullPmt.pmtArray, 138);
      if (pullMfsId === undefined) {
        const pullMfsRaw = pullMfsEntry ? pullMfsEntry.sub_variables : undefined;
        const subList = Array.isArray(pullMfsRaw) ? pullMfsRaw : [pullMfsRaw];
        for (const s of subList) { const v = pullId(s); if (v !== undefined) { pullMfsId = v; break; } }
      }
      // (v37) Fallback — the payment section's data.mfs_name: it
      // holds an id from the server's mfss list, so resolve its name
      // and map it to the PMT 138 id (679 Bkash … 684 No Account).
      // Only when both the allowance field and PMT 138 are
      // unanswered — the allowance answer wins when both are set.
      if (pullMfsId === undefined) {
        const mfsFormId = pullId(d.mfs_name);
        if (mfsFormId !== undefined) {
          const mfsKey = findMfsProviderName([vmHead, ...(allVms || [])], mfsFormId);
          const mapped = mfsKey ? MFS_NAME_TO_PMT_ID[mfsKey] : undefined;
          if (mapped) pullMfsId = mapped;
        }
      }

      // (v38) All tabs, organised: the pull used to send only the
      // head + members + cash + photos, so everything else on the
      // form (bank, address, program counts, PMT answers, spouse,
      // nominee, ...) was invisible in the panel except inside the
      // Raw JSON dump. Read them all here, with NAMES resolved from
      // the live controls / field definitions — the panel shows them
      // in sections matching the site's tabs.
      const pullControls = collectOptionControls();
      await waitForOptionItems(pullControls, 3000);
      const ctlName = (scope, key, id) => {
        const r = resolveControlName(pullControls, scope, key, id);
        return r ? r.name : undefined;
      };
      const strOrUndef = (v) => { const s = String(v ?? '').trim(); return s ? s : undefined; };
      // Prefix an object's keys (skipping undefined values) — the
      // address blocks are built once and spread as address_* /
      // permanent_address_* on the flat head record.
      const prefixKeys = (prefix, obj) => {
        const out = {};
        for (const [k, v] of Object.entries(obj || {})) {
          if (v !== undefined) out[prefix + k] = v;
        }
        return out;
      };

      // Program additional fields (all 8): male/female/hijra counts,
      // DSS, MFS, abroad male/female/hijra — with field + value names.
      const pullProgramFields = (Array.isArray(pullAllowance) ? pullAllowance : [])
        .filter((x) => x && allowanceFieldId(x) > 0)
        .map((x) => {
          const fid = allowanceFieldId(x);
          const vid = pullId(x.allowance_program_additional_field_values_id);
          const names = resolveProgramFieldName(pullProg.fields, fid, vid);
          return { field_id: fid, value_id: vid, field_name: names.fieldName, value_name: names.valueName };
        });
      // The household counts the program tab holds (its own ground
      // truth, beside the panel's computed form_defaults).
      const pullProgramCounts = {};
      for (const pf of pullProgramFields) {
        const key = PROGRAM_COUNT_FIELDS[pf.field_id];
        if (key && pf.value_id !== undefined) {
          const n = Number(pf.value_name);
          pullProgramCounts[key] = Number.isFinite(n) ? n : undefined;
        }
      }

      // PMT answers (all 24): question + answer names.
      const pullPmtAnswers = (Array.isArray(pullPmt.pmtArray) ? pullPmt.pmtArray : [])
        .filter((e) => e && Number(e.variable_id) > 0)
        .map((e) => {
          const r = resolvePmtAnswer(pullPmt.pmtVariables, pullControls, e.variable_id, e.sub_variables);
          return { variable_id: Number(e.variable_id), question: r.question, answers: r.answers };
        });

      // General extras off the head form (d): spouse, identification
      // mark, nationality, email, mobile operator, disability, and
      // the household size / room counts the form itself stores.
      const pullMobileOpId = pullId(d.mobile_operator);
      const pullMobileOpName = pullMobileOpId !== undefined
        ? ctlName('data', 'mobile_operator', pullMobileOpId)
        : (typeof d.mobile_operator === 'string' ? strOrUndef(d.mobile_operator) : undefined);
      // Nominee (all null on a draft without one — sent only when set).
      const pullNominee = {
        nominee_en: strOrUndef(d.nominee_en),
        nominee_bn: strOrUndef(d.nominee_bn),
        nominee_verification_number: strOrUndef(d.nominee_verification_number),
        nominee_date_of_birth: strOrUndef(d.nominee_date_of_birth),
        nominee_address: strOrUndef(d.nominee_address),
        nominee_relation_with_beneficiary: strOrUndef(d.nominee_relation_with_beneficiary),
        nominee_nationality: strOrUndef(d.nominee_nationality)
      };
      const pullHasNominee = Object.values(pullNominee).some((v) => v !== undefined);

      // Bank / payment (d): account type, bank + branch, bank
      // division/district, account name/owner/number, MFS number.
      const pullAccountType = pullId(d.account_type);
      const pullBankId = pullId(d.bank_name);
      const pullBranchId = pullId(d.branch_name);
      const pullBankDivId = pullId(d.bank_division_id);
      const pullBankDistId = pullId(d.bank_district_id);
      const pullAccountOwnerId = pullId(d.account_owner);

      // Address (addressForm first, d as fallback): present +
      // permanent, every key, names from the live cascade selects.
      const afOwner = (allVms || []).find((v) => v && v.addressForm);
      const af = afOwner ? afOwner.addressForm : null;
      const addrVal = (key) => (af && af[key] !== undefined && af[key] !== null && af[key] !== '' ? af[key] : d[key]);
      const addrName = (key, id) => {
        const n = Number(id);
        if (!Number.isFinite(n)) return undefined;
        return ctlName('addressForm', key, n) || ctlName('data', key, n);
      };
      const buildAddress = (prefix) => {
        const g = (k) => addrVal(prefix + k);
        const divisionId = pullId(g('division_id'));
        const districtId = pullId(g('district_id'));
        const thanaId = pullId(g('thana_id'));
        const unionId = pullId(g('union_id'));
        const pouroId = pullId(g('pouro_id'));
        const cityId = pullId(g('city_id'));
        const cityThanaId = pullId(g('city_thana_id'));
        const distPouroId = pullId(g('district_pouro_id'));
        const wardUnionId = pullId(g('ward_id_union'));
        const wardPouroId = pullId(g('ward_id_pouro'));
        const wardCityId = pullId(g('ward_id_city'));
        const wardDistId = pullId(g('ward_id_dist'));
        const wardId = wardUnionId ?? wardPouroId ?? wardCityId ?? wardDistId;
        const wardKey = wardUnionId !== undefined ? 'ward_id_union'
          : wardPouroId !== undefined ? 'ward_id_pouro'
          : wardCityId !== undefined ? 'ward_id_city' : 'ward_id_dist';
        const locTypeId = pullId(g('location_type'));
        return {
          division_id: divisionId, division_name: divisionId !== undefined ? addrName('division_id', divisionId) : undefined,
          district_id: districtId, district_name: districtId !== undefined ? addrName('district_id', districtId) : undefined,
          thana_id: thanaId, thana_name: thanaId !== undefined ? addrName('thana_id', thanaId) : undefined,
          union_id: unionId, union_name: unionId !== undefined ? addrName('union_id', unionId) : undefined,
          pouro_id: pouroId, pouro_name: pouroId !== undefined ? addrName('pouro_id', pouroId) : undefined,
          city_id: cityId, city_name: cityId !== undefined ? addrName('city_id', cityId) : undefined,
          city_thana_id: cityThanaId, city_thana_name: cityThanaId !== undefined ? addrName('city_thana_id', cityThanaId) : undefined,
          district_pouro_id: distPouroId, district_pouro_name: distPouroId !== undefined ? addrName('district_pouro_id', distPouroId) : undefined,
          ward_id: wardId, ward_name: wardId !== undefined ? addrName(wardKey, wardId) : undefined, ward_key: wardId !== undefined ? wardKey : undefined,
          post_code: strOrUndef(g('post_code')),
          // Named 'text' (not 'address_text') so the 'address_' /
          // 'permanent_address_' prefix lands on address_text /
          // permanent_address_text — the panel's key.
          text: strOrUndef(g('address')),
          location_type_id: locTypeId,
          location_type_name: locTypeId === 1 ? 'পৌরসভা (Pouroshava)' : locTypeId === 2 ? 'ইউনিয়ন (Union)' : undefined,
          sub_location_type_id: pullId(g('sub_location_type'))
        };
      };
      const pullAddress = buildAddress('');
      const pullPermanentAddress = buildAddress('permanent_');

      const head = {
        doc_type: headVerType === 2 ? 'BRN' : 'NID',
        gender: headGenVal === GENDER_MALE ? 'Male' : (headGenVal === GENDER_OTHER ? 'Other' : 'Female'),
        gender_id: headGenVal,
        religion: 'Islam',
        religion_id: normalizeReligionId(hSource.religion_id || hSource.religion || 96),
        nid: String(d.verification_number || d.nid || (headRowFound ? headRowId : '') || '').trim(),
        dob: d.date_of_birth || d.dob || (headRowFound ? (headRowPull.date_of_birth || headRowPull.dob) : '') || '',
        name_bn: cleanPulledName(d.name_bn) || (headRowFound ? cleanPulledName(headRowPull.name_bn) : ''),
        name_en: cleanPulledName(d.name_en) || (headRowFound ? cleanPulledName(headRowPull.name_en) : ''),
        father_name_bn: cleanPulledName(d.father_name_bn) || (headRowFound ? cleanPulledName(headRowPull.father_name_bn) : ''),
        father_name_en: cleanPulledName(d.father_name_en) || (headRowFound ? cleanPulledName(headRowPull.father_name_en) : ''),
        mother_name_bn: cleanPulledName(d.mother_name_bn) || (headRowFound ? cleanPulledName(headRowPull.mother_name_bn) : ''),
        mother_name_en: cleanPulledName(d.mother_name_en) || (headRowFound ? cleanPulledName(headRowPull.mother_name_en) : ''),
        // Education / profession / marital (v36): the head form's own
        // dropdowns (data.education_status / profession /
        // marital_status) — the pull never read them, so the panel
        // showed the DOB guess (or blank for 27.5+) instead of what
        // the form holds. Row 0 is the fallback for education/marital.
        education_status_id: pullId(d.education_status || d.education_status_id || (headRowFound ? headRowPull.education_status_id : undefined)),
        profession: pullId(d.profession),
        livelihood_profession_id: headRowFound ? pullId(headRowPull.livelihood_profession_id) : undefined,
        marital_status: pullId(d.marital_status || d.maritial_status_id || (headRowFound ? headRowPull.maritial_status_id : undefined)),
        // Disability / health / benefit (v36): the head's ride on the
        // head member row (row 0) — the head form has no such fields.
        ...(headRowFound ? {
          is_disabled: Number(headRowPull.is_member_disabled) === 1 ? 1 : 0,
          disability_type_id: pullId(headRowPull.disability_type_id),
          health_condition_id: pullId(headRowPull.health_condition_id),
          is_ssnp_covered: (headRowPull.is_ssnp_covered === 0 || headRowPull.is_ssnp_covered === 1) ? Number(headRowPull.is_ssnp_covered) : undefined,
          ssnp_explicit: Number(headRowPull.is_ssnp_covered) === 1
            || normalizeFacilityIds(headRowPull.facilities_ids !== undefined ? headRowPull.facilities_ids : headRowPull.facilities).length > 0
            || !!benefitProgramTextOf(headRowPull),
          facilities_ids: normalizeFacilityIds(headRowPull.facilities_ids !== undefined ? headRowPull.facilities_ids : headRowPull.facilities),
          benefit_program: benefitProgramTextOf(headRowPull) || undefined,
          benefit_card_id: Number(headRowPull.benefit_card_id || headRowPull.benefit_auto_card_id || 0)
            || halnagadCardId(benefitProgramTextOf(headRowPull)) || undefined,
          is_dss_training_or_financial_benefit: (headRowPull.is_dss_training_or_financial_benefit === 0 || headRowPull.is_dss_training_or_financial_benefit === 1) ? Number(headRowPull.is_dss_training_or_financial_benefit) : undefined,
          dss_explicit: Number(headRowPull.is_dss_training_or_financial_benefit) === 1, dss_benefit_details: (typeof headRowPull.dss_benefit_details==='string'?headRowPull.dss_benefit_details.trim().slice(0,255):'')
        } : {}),
        // MFS provider (v36): PMT 138's answer id (679 Bkash … 684 No
        // Account), or undefined when the question is unanswered.
        mfs_provider_id: pullMfsId,
        // Phone (v4.9.50): the head's mobile number, pulled back to the
        // panel card — the form's only mobile field is data.mobile on
        // the head form (the head row's mobile_number is the fallback).
        mobile_number: toEnDigits(String(d.mobile || (headRowFound ? headRowPull.mobile_number : '') || '')).replace(/\D+/g, ''),
        // General extras (v38): spouse, identification mark,
        // nationality, email, mobile operator, disability, household
        // size / room counts — the head form's own fields the pull
        // never sent, so the panel never showed them.
        spouse_name_bn: strOrUndef(d.spouse_name_bn),
        spouse_name_en: strOrUndef(d.spouse_name_en),
        identification_mark: strOrUndef(d.identification_mark),
        nationality: strOrUndef(d.nationality),
        email: strOrUndef(d.email),
        mobile_operator: pullMobileOpName,
        mobile_operator_id: pullMobileOpId,
        disability_id: pullId(d.disability_id),
        house_size: strOrUndef(d.house_size),
        // no_of_room is the PMT Q500 answer id (503 = 3 rooms), not a
        // room count — resolve it to the answer name for the panel.
        no_of_room: pullId(d.no_of_room),
        no_of_room_name: (() => {
          const rid = pullId(d.no_of_room);
          if (rid === undefined) return undefined;
          const r = resolvePmtAnswer(pullPmt.pmtVariables, pullControls, 500, rid);
          return r.answers[0] ? r.answers[0].name : undefined;
        })(),
        // Nominee (v38): only when the draft has one.
        ...(pullHasNominee ? pullNominee : {}),
        // Bank / payment (v38): account type, bank + branch, bank
        // division/district, account name/owner/number, MFS number.
        // The *_name keys hold the resolved display name; the *_id
        // keys hold the form's stored id (the fill writes those back).
        account_type: pullAccountType,
        account_type_label: pullAccountType === 1 ? 'ব্যাংক অ্যাকাউন্ট (Bank Account)' : pullAccountType === 2 ? 'মোবাইল ব্যাংকিং (MFS)' : undefined,
        bank_name: pullBankId !== undefined ? ctlName('data', 'bank_name', pullBankId) : undefined,
        bank_name_id: pullBankId,
        branch_name: pullBranchId !== undefined ? ctlName('data', 'branch_name', pullBranchId) : undefined,
        branch_name_id: pullBranchId,
        bank_division_name: pullBankDivId !== undefined ? ctlName('data', 'bank_division_id', pullBankDivId) : undefined,
        bank_division_id: pullBankDivId,
        bank_district_name: pullBankDistId !== undefined ? ctlName('data', 'bank_district_id', pullBankDistId) : undefined,
        bank_district_id: pullBankDistId,
        account_name: strOrUndef(d.account_name),
        account_owner: pullAccountOwnerId !== undefined ? ctlName('data', 'account_owner', pullAccountOwnerId) : undefined,
        account_owner_id: pullAccountOwnerId,
        account_number: strOrUndef(d.account_number),
        mfs_number: strOrUndef(d.mfs_number),
        // Address (v38): present + permanent, every key, names from
        // the live cascade selects. The *_name keys are display; the
        // *_id keys are what the fill writes back.
        ...prefixKeys('address_', pullAddress),
        ...prefixKeys('permanent_address_', pullPermanentAddress),
        // Program additional fields + household counts (v38): the
        // program tab's own answers, with names — including the
        // Socio-Economic counts (male/female/hijra, abroad).
        program_fields: pullProgramFields,
        program_male: pullProgramCounts.male,
        program_female: pullProgramCounts.female,
        program_hijra: pullProgramCounts.hijra,
        program_abroad_male: pullProgramCounts.abroad_male,
        program_abroad_female: pullProgramCounts.abroad_female,
        program_abroad_hijra: pullProgramCounts.abroad_hijra,
        // PMT answers (v38): every answered question with its
        // question + answer names.
        pmt_answers: pullPmtAnswers
      };

      const memberSlice = headRowFound ? rawMembers.filter((_, i) => i !== headRowIdx) : rawMembers;
      const family_members = memberSlice.filter(isRowPopulated).map(parseMemberRow);

      const safeClone = (obj) => {
        const seen = new WeakSet();
        try {
          return JSON.parse(JSON.stringify(obj || {}, (k, v) => {
            if (k.startsWith('_') || k.startsWith('$') || k === 'vm') return undefined;
            if (typeof v === 'object' && v !== null) {
              if (seen.has(v)) return undefined;
              seen.add(v);
            }
            return v;
          }));
        } catch (e) { return {}; }
      };

      const full_form_dump = {
        pulled_at: new Date().toISOString(),
        page_url: location.href,
        head_data: safeClone(d),
        family_members_raw: safeClone(rawMembers),
        vue_options: {},
        dom_tabs: []
      };

      const pulled = await collectPulledImages(vmHead, allVms, d);

      // Cash usage (v27): amounts already on the form, so the panel
      // can show (and correct) them instead of starting from zero.
      const pullCash = readCashUsages(vmHead, allVms);

      // Halnagad / other-programme state (v26): the programme the site
      // found for the head, and whether they only applied or already
      // receive it. The panel shows it and uses it for SSNP.
      const pullHalnagad = halnagadBenefitState(vmMembers);
      // (v116) Merge beneficiary programme/card into head benefit
      // fields in the pull payload itself: programme-only yields
      // exactly [162] for widow/disability/old-age/maternity.
      head.benefit_status_code = pullHalnagad.statusCode ?? null;
      head.benefit_status_label = pullHalnagad.statusLabel || '';
      head.benefit_status_source = pullHalnagad.source || '';
      head.benefit_status_program = pullHalnagad.program || '';
      if (pullHalnagad.isBeneficiary) {
        head.benefit_program = pullHalnagad.program;
        head.benefit_card_id = pullHalnagad.cardId;
        head.is_ssnp_covered = 1;
        head.ssnp_explicit = true;
        head.benefit_ssnp_auto = true;
        sanitizeBenefitCards(head, {
          autoCardId: pullHalnagad.cardId, benefitEvidence: true,
        });
      } else if (pullHalnagad.isNonReceiving) {
        clearAutoBenefitRecord(head);
      } else if (benefitProgramTextOf(head)) {
        sanitizeBenefitCards(head);
      }

      window.dispatchEvent(new CustomEvent(fcEvent('PULL_RESULT'), {
        detail: { version: FC_INJECT_VERSION, success: true, payload: { head, family_members, full_form_dump, images: pulled.images, imagesMissing: pulled.missing, halnagad: pullHalnagad, cash_usages: pullCash.usages, cash_usage_cap: pullCash.cap } }
      }));
    } catch (err) {
      window.dispatchEvent(new CustomEvent(fcEvent('PULL_RESULT'), {
        detail: { version: FC_INJECT_VERSION, success: false, message: err.message }
      }));
    }
  });

  // Read the education already on the live form, so the panel's popup
  // only asks for people whose education is still empty on the form.
  // A hand-filled value (or one from an earlier fill) must not be
  // asked again. Reads the Vue MODEL, not the DOM selects, so it works
  // even when the head/member tab is not the one showing.
  fcOnWindow(fcEvent('LIVE_EDUCATION_REQUEST'), async () => {
    if (!fcInjectorAlive()) return;
    const reply = (detail) => {
      try { window.dispatchEvent(new CustomEvent(fcEvent('LIVE_EDUCATION_RESULT'), { detail })); } catch (_) {}
    };
    try {
      const { vmHead, vmMembers } = getVueNodes();
      if (!vmHead && !vmMembers) {
        reply({ version: FC_INJECT_VERSION, success: false, message: 'No active Vue form instance found on this page.' });
        return;
      }
      const d = getHeadTargetObj(vmHead) || {};
      const rows = (vmMembers && Array.isArray(vmMembers.familyMembers)) ? vmMembers.familyMembers : [];
      const dId = String(d.verification_number || d.nid || '').trim();
      // The head row: relationship Head/Self (260), or the row holding
      // the head's NID (same rule Pull Draft uses).
      const headRow = rows.find((r) => r && (Number(r.relationship_id) === 260 ||
        (dId && String(r.verification_number || r.nid || r.brn_id || '').trim() === dId)));
      const headEdu = Number(d.education_status || (headRow && headRow.education_status_id) || 0) || null;
      // The spouse row: Husband (159) or Wife (186).
      const spouseRow = rows.find((r) => r && (Number(r.relationship_id) === 159 || Number(r.relationship_id) === 186));
      const spouseEdu = spouseRow ? (Number(spouseRow.education_status_id || 0) || null) : null;
      // Every row's education, keyed by NID/BRN (v4.9.47): the popup
      // now asks all 27.5+ members, not just the head and spouse, so
      // the panel needs each member's live value to skip the ones
      // already filled on the form.
      const membersEdu = rows.map((r) => ({
        nid: String(r.verification_number || r.nid || r.brn_id || '').trim(),
        education: Number(r.education_status_id || 0) || null
      })).filter((e) => e.nid);
      reply({ version: FC_INJECT_VERSION, success: true, head: headEdu, spouse: spouseEdu, members: membersEdu });
    } catch (err) {
      reply({ version: FC_INJECT_VERSION, success: false, message: String(err && err.message || err) });
    }
  });

  // (v123) Destroy registry: the next bookmarklet run replaces
  // this injector in place. Remove every listener this closure
  // added, stop watcher/photo/settle timers and observers, and
  // mark the closure dead so in-flight async work stops writing.
  window.__FC_INJECTOR_STATE__ = {
    version: FC_INJECT_VERSION,
    actualVersion: FC_INJECT_ACTUAL_VERSION,
    protocol: FC_PROTOCOL,
    destroy() {
      if (fcInjectorDestroyed) return;
      fcInjectorDestroyed = true;
      fcInjectorListeners.forEach(([type, fn, options]) => {
        try { if(type==='__document_click__')document.removeEventListener('click',fn,options); else if(type==='__interval__')clearInterval(fn); else if(type==='__timeout__')clearTimeout(fn); else window.removeEventListener(type, fn, options); } catch (_) {}
      });
      fcInjectorListeners.length = 0;
      try { clearActiveWatchTimers(); } catch (_) {}
      try {
        if (photoWatchState.timer) { clearInterval(photoWatchState.timer); photoWatchState.timer = null; }
        if (photoWatchState.pendingVerificationTimer) {
          clearInterval(photoWatchState.pendingVerificationTimer);
          photoWatchState.pendingVerificationTimer = null;
        }
        // Pending-verification record handed to successor via
        // window.__FC_PENDING_PHOTOS__ with original expiry.
        if (photoWatchState.pendingClaim && photoWatchState.pendingClaim.payload) {
          try { window.__FC_PENDING_PHOTOS__ = {
            payload: photoWatchState.pendingClaim.payload,
            at: photoWatchState.pendingClaim.at || Date.now(),
            headId: photoWatchState.pendingClaim.headId,
            headNid: photoWatchState.pendingClaim.headId }; } catch (_) {}
        }
        photoWatchState.pendingClaim = null;
        photoWatchState.pending.clear();
        photoWatchState.coalesced.clear();
        fcWatcherEpoch++;
      } catch (_) {}
      try { stopSettleWatch(); } catch (_) {}
      try {
        siteSavingGateState.wakeCallbacks.clear();
        if (siteSavingGateState.clickHandler && typeof document !== 'undefined') {
          document.removeEventListener('click', siteSavingGateState.clickHandler, true);
          siteSavingGateState.clickHandler = null;
          siteSavingGateState.clickInstalled = false;
        }
      } catch (_) {}
      try {
        if (toastAutoCloseState.observer) {
          toastAutoCloseState.observer.disconnect();
          toastAutoCloseState.observer = null;
        }
        toastAutoCloseState.installed = false;
        toastAutoCloseState.queue = [];
        toastAutoCloseState.head = 0;
        toastAutoCloseState.queued.clear();
        toastAutoCloseState.processing = false;
      } catch (_) {}
      try {
        if (window.__FC_INJECTOR_STATE__ && window.__FC_INJECTOR_STATE__.protocol === FC_PROTOCOL) {
          window.__FC_INJECTOR_STATE__ = null;
        }
      } catch (_) {}
    },
  };

  // (v124) Re-arm the halnagad watcher handed over by a destroyed
  // predecessor (bookmarklet rerun / injector update on the same
  // page). Blank-only healing, manual non-blank edits stand, and
  // the record expires after 30 minutes. An explicit Auto-Fill
  // clears these timers and re-arms with fresh data as before.
  try {
    const handed = window.__FC_HALNAGAD_WATCH__;
    if (handed && handed.payload && handed.explicitArm
        && Date.now() - (handed.at || 0) < 1800000
        && fcHalnagadWatcherAllowed(handed.payload, getVueNodes().allVms)) {
      watchHalnagadUpdate(handed.payload, handed.targetMemberList || [],
        handed.defs || {}, handed.force, handed.counts, handed.forcePmt);
    }
  } catch (_) {}
  try {
    const pp = window.__FC_PENDING_PHOTOS__;
    if (pp && pp.payload && Date.now() - (pp.at || 0) < 1800000 && !isHalnagadUpdatePath()) { const n = getVueNodes(); armPendingVerificationPhotos(pp.payload, n.vmHead, n.allVms, { at: pp.at }); }
  } catch (_) {}

})();
