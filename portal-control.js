/**
 * =====================================================================
 * ITSC LIVE ADMIN CONTROL BRIDGE (portal-control.js)
 * ৩টি পেইজের (generator, subteacher, presult) লাইভ কন্ট্রোলার
 * =====================================================================
 */
(function() {
  'use strict';

  const CONTROL_API_URL = "https://script.google.com/macros/s/AKfycby9KSjyhSkoLNVwKWfp6aT2J06QPX08Fp-OQJqFC7Utm9jgmdC3IlDLgJN6FDi7b0v6hw/exec";
  const LOGO_URL = "https://wsrv.nl/?url=https://drive.google.com/uc?id=1ZmxR46CCr7Ge5UntTMM_TbTeMJfdiqTD";
  const CACHE_KEY = "itsc_live_site_config_v1";

  const currentScript = document.currentScript;
  const PAGE_ID = (currentScript && currentScript.getAttribute('data-page')) || 'generator';

  let liveConfig = null;
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) liveConfig = JSON.parse(cached);
  } catch (e) {}

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function findKeyCI(obj, target) {
    if (!obj || typeof obj !== 'object' || target === undefined || target === null) return null;
    const want = String(target).trim().toLowerCase();
    return Object.keys(obj).find(k => k.toLowerCase() === want) || null;
  }

  function isRuleAllowed(rulesObj, shift, cls, sec, fallback = true) {
    if (!rulesObj) return fallback;
    const sKey = findKeyCI(rulesObj, shift);
    if (!sKey) return fallback;
    const cKey = findKeyCI(rulesObj[sKey], cls);
    if (!cKey) return fallback;
    const secKey = findKeyCI(rulesObj[sKey][cKey], sec);
    if (!secKey) return fallback;
    return rulesObj[sKey][cKey][secKey] !== false;
  }

  function injectControlStyles() {
    if (document.getElementById('itsc-control-styles')) return;
    const style = document.createElement('style');
    style.id = 'itsc-control-styles';
    style.textContent = `
      #itsc-maint-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: radial-gradient(circle at top left, #172554 0%, #0f172a 55%, #020617 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        font-family: 'Hind Siliguri', sans-serif;
      }
      .itsc-maint-card {
        max-width: 520px;
        width: 100%;
        background: #ffffff;
        color: #0f172a;
        border-radius: 22px;
        padding: 32px 26px;
        text-align: center;
        border: 2px solid #eab308;
        box-shadow: 0 28px 60px rgba(0, 0, 0, 0.55);
      }
      .itsc-maint-logo {
        width: 82px;
        height: 82px;
        border-radius: 50%;
        object-fit: contain;
        border: 3px solid #eab308;
        padding: 4px;
        background: #fff;
        margin-bottom: 12px;
      }
      .itsc-maint-badge {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        background: #fef2f2;
        color: #b91c1c;
        border: 1px solid #fca5a5;
        padding: 5px 14px;
        border-radius: 99px;
        font-size: 13px;
        font-weight: 700;
        margin-bottom: 14px;
      }
      .itsc-maint-card h2 {
        margin: 0 0 10px;
        font-size: 22px;
        font-weight: 700;
        color: #0f2049;
      }
      .itsc-maint-card p {
        margin: 0 0 20px;
        font-size: 15px;
        color: #334155;
        line-height: 1.65;
        font-weight: 500;
      }
      .itsc-maint-btn {
        background: linear-gradient(135deg, #0f2049 0%, #1e40af 100%);
        color: #fff;
        border: 1px solid rgba(250, 204, 21, 0.45);
        padding: 11px 22px;
        border-radius: 10px;
        font-size: 14.5px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }
      .itsc-maint-btn:hover { filter: brightness(1.08); }
      .itsc-maint-foot {
        margin-top: 18px;
        padding-top: 12px;
        border-top: 1px solid #e2e8f0;
        font-size: 12px;
        color: #64748b;
        font-weight: 600;
      }
      #itsc-admin-banner {
        margin-bottom: 14px;
        padding: 11px 16px;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 700;
        display: flex;
        align-items: center;
        gap: 10px;
        line-height: 1.5;
        font-family: 'Hind Siliguri', sans-serif;
      }
      #itsc-admin-banner.type-info { background: #eff6ff; color: #1e3a8a; border: 1.5px solid #93c5fd; }
      #itsc-admin-banner.type-warn { background: #fffbeb; color: #92400e; border: 1.5px solid #fcd34d; }
      #itsc-admin-banner.type-danger { background: #fef2f2; color: #991b1b; border: 1.5px solid #fca5a5; }
    `;
    document.head.appendChild(style);
  }

  function showMaintenanceScreen(title, message) {
    injectControlStyles();
    let overlay = document.getElementById('itsc-maint-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'itsc-maint-overlay';
      document.body.appendChild(overlay);
    }

    // মূল কনটেন্ট হাইড করা
    document.querySelectorAll('body > *:not(#itsc-maint-overlay):not(script):not(style)').forEach(el => {
      el.style.display = 'none';
    });
    document.body.style.overflow = 'hidden';

    overlay.innerHTML = `
      <div class="itsc-maint-card">
        <img src="${LOGO_URL}" class="itsc-maint-logo" alt="ITSC Logo" crossorigin="anonymous">
        <div>
          <span class="itsc-maint-badge"><i class="fa-solid fa-triangle-exclamation"></i> সাময়িকভাবে স্থগিত</span>
        </div>
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(message)}</p>
        <button type="button" class="itsc-maint-btn" onclick="location.reload()">
          <i class="fa-solid fa-rotate"></i> পুনরায় যাচাই করুন
        </button>
        <div class="itsc-maint-foot">ইবনে তাইমিয়া স্কুল এন্ড কলেজ — অনলাইন রেজাল্ট সিস্টেম</div>
      </div>
    `;
  }

  function renderAnnouncement(cfg) {
    const existing = document.getElementById('itsc-admin-banner');
    if (existing) existing.remove();

    if (!cfg || !cfg.announcement || !cfg.announcement.enabled || !cfg.announcement.text) return;
    if (cfg.announcement.target !== 'all' && cfg.announcement.target !== PAGE_ID) return;

    injectControlStyles();
    const container = document.getElementById('mainAppContainer') || document.querySelector('.container');
    if (!container) return;

    const banner = document.createElement('div');
    banner.id = 'itsc-admin-banner';
    banner.className = 'type-' + (cfg.announcement.type || 'info');
    const icon = cfg.announcement.type === 'danger'
      ? 'fa-circle-exclamation'
      : (cfg.announcement.type === 'warn' ? 'fa-bullhorn' : 'fa-circle-info');
    banner.innerHTML = `<i class="fa-solid ${icon}" style="font-size:17px;flex-shrink:0;"></i><span>${escapeHtml(cfg.announcement.text)}</span>`;
    container.insertBefore(banner, container.firstChild);
  }

  function applyGlobalAndPageControls(cfg) {
    if (!cfg) return false;
    if (cfg.globalMaintenance) {
      showMaintenanceScreen(
        cfg.maintenanceTitle || 'সিস্টেম সাময়িকভাবে স্থগিত রয়েছে',
        cfg.maintenanceMessage || 'জরুরি রক্ষণাবেক্ষণের কাজ চলছে। কিছুক্ষণ পর আবার চেষ্টা করুন।'
      );
      return true;
    }
    if (cfg.pages && cfg.pages[PAGE_ID] === false) {
      const pageTitles = {
        generator: 'মাস্টার রেজাল্ট জেনারেটর স্থগিত',
        subteacher: 'নম্বর এন্ট্রি পোর্টাল স্থগিত',
        presult: 'ব্যক্তিগত রেজাল্ট পোর্টাল স্থগিত'
      };
      showMaintenanceScreen(
        pageTitles[PAGE_ID] || 'পেইজটি সাময়িকভাবে স্থগিত রয়েছে',
        (cfg.pageMessages && cfg.pageMessages[PAGE_ID]) || 'এডমিন কর্তৃক এই পেইজটি সাময়িকভাবে স্থগিত রাখা হয়েছে।'
      );
      return true;
    }

    renderAnnouncement(cfg);
    return false;
  }

  // লাইভ কনফিগ সার্ভার থেকে আনা
  const configPromise = (async function fetchLiveConfig() {
    try {
      const res = await fetch(`${CONTROL_API_URL}?action=getSiteConfig&t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (data && data.status === 'ok' && data.config) {
        liveConfig = data.config;
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(liveConfig)); } catch (e) {}
      }
    } catch (err) {
      console.warn('Site config fetch fallback:', err);
    }
    if (liveConfig) {
      applyGlobalAndPageControls(liveConfig);
    }
    return liveConfig;
  })();

  window.__ITSC_SITE_CONFIG_PROMISE__ = configPromise;

  /* =====================================================================
     ২য় কোড (subteacher.html) — শ্রেণি/শাখা/শিফটভিত্তিক নম্বর এন্ট্রি কন্ট্রোল
     ===================================================================== */
  if (PAGE_ID === 'subteacher') {
    const origIsClosed = typeof window.isInputSectionClosed === 'function' ? window.isInputSectionClosed : null;
    const origCheckUI  = typeof window.checkClosedSectionUI === 'function' ? window.checkClosedSectionUI : null;
    const origLoad     = typeof window.loadStudents === 'function' ? window.loadStudents : null;
    const origSave     = typeof window.saveMarks === 'function' ? window.saveMarks : null;

    window.isInputSectionClosed = function(cls, sec, shift) {
      if (liveConfig && liveConfig.entryRules) {
        return !isRuleAllowed(liveConfig.entryRules, shift, cls, sec, true);
      }
      return origIsClosed ? origIsClosed(cls, sec, shift) : false;
    };

    window.checkClosedSectionUI = function(showToastMsg) {
      const closed = origCheckUI ? origCheckUI(showToastMsg) : false;
      if (closed && liveConfig && liveConfig.entryClosedMessage && typeof window.showStatus === 'function') {
        const cls = document.getElementById('tClass')?.value || '';
        const sec = document.getElementById('tSection')?.value || '';
        const shift = document.getElementById('tShift')?.value || '';
        window.showStatus(`${cls} (${sec}) — ${shift}: ${liveConfig.entryClosedMessage}`, 'warn');
      }
      return closed;
    };

    if (origLoad) {
      window.loadStudents = async function() {
        const cfg = await configPromise;
        if (applyGlobalAndPageControls(cfg)) return;
        if (window.checkClosedSectionUI(true)) return;
        return origLoad.apply(this, arguments);
      };
    }

    if (origSave) {
      window.saveMarks = async function() {
        const cfg = await configPromise;
        if (applyGlobalAndPageControls(cfg)) return;
        return origSave.apply(this, arguments);
      };
    }

    configPromise.then(() => {
      if (typeof window.checkClosedSectionUI === 'function') {
        window.checkClosedSectionUI(false);
      }
    });
  }

  /* =====================================================================
     ৩য় কোড (presult.html) — শ্রেণি/শাখা/শিফটভিত্তিক ব্যক্তিগত রেজাল্ট কন্ট্রোল
     ===================================================================== */
  if (PAGE_ID === 'presult') {
    // সার্ভার-সাইড ভেরিফিকেশনের জন্য presult-এর getAll রিকোয়েস্টে source=presult যোগ করা
    const origFetch = window.fetch.bind(window);
    window.fetch = function(resource, init) {
      if (typeof resource === 'string' && resource.indexOf(CONTROL_API_URL) === 0 && resource.indexOf('action=getAll') !== -1 && resource.indexOf('source=presult') === -1) {
        resource += (resource.indexOf('?') === -1 ? '?' : '&') + 'source=presult';
      }
      return origFetch(resource, init);
    };

    function isSelectedResultPublished(cfg) {
      if (!cfg || !cfg.resultRules) return true;
      const cls   = document.getElementById('classSelect')?.value;
      const sec   = document.getElementById('sectionSelect')?.value;
      const shift = document.getElementById('shiftSelect')?.value;
      return isRuleAllowed(cfg.resultRules, shift, cls, sec, true);
    }

    function updateResultAvailabilityUI() {
      if (!liveConfig) return;
      const btn = document.getElementById('portalSearchBtn');
      const published = isSelectedResultPublished(liveConfig);

      if (!published) {
        if (btn) {
          btn.disabled = true;
          btn.innerHTML = '<i class="fa-solid fa-lock"></i> এই শাখার ফলাফল এখনো প্রকাশিত হয়নি';
        }
        const viewSec = document.getElementById('resultViewSection');
        if (viewSec) viewSec.style.display = 'none';
        if (typeof window.showFeedback === 'function') {
          const msg = liveConfig.resultHiddenMessage || 'এই শ্রেণি ও শাখার ফলাফল এখনো প্রকাশিত হয়নি।';
          window.showFeedback(`<i class="fa-solid fa-clock"></i> ${escapeHtml(msg)}`, 'err');
        }
      } else {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> ফলাফল দেখুন';
        }
        if (typeof window.hideFeedback === 'function') window.hideFeedback();
      }
    }

    const origSearch = typeof window.searchResult === 'function' ? window.searchResult : null;
    if (origSearch) {
      window.searchResult = async function(event, skipCelebration) {
        if (event && event.preventDefault) event.preventDefault();
        const cfg = await configPromise;
        if (applyGlobalAndPageControls(cfg)) return;
        if (!isSelectedResultPublished(cfg)) {
          updateResultAvailabilityUI();
          return;
        }
        return origSearch.apply(this, arguments);
      };
    }

    ['classSelect', 'sectionSelect', 'shiftSelect'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', updateResultAvailabilityUI);
    });

    configPromise.then(() => {
      if (liveConfig && !liveConfig.globalMaintenance && liveConfig.pages && liveConfig.pages.presult !== false) {
        updateResultAvailabilityUI();
      }
    });
  }
})();
