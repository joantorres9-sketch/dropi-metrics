/* ═══════════════════════════════════════════════════════
   DROPI METRICS — Shared JavaScript Utilities
   ═══════════════════════════════════════════════════════ */

// ── GLOBAL STATE ────────────────────────────────────────
window.DM = {
  country: localStorage.getItem('dm_country') || 'COL',
  trm:     parseFloat(localStorage.getItem('dm_trm')) || 4317,
};

// ── SIDEBAR ─────────────────────────────────────────────
function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  const ov = document.getElementById('overlay');
  if (!sb) return;
  sb.classList.toggle('open');
  ov.classList.toggle('open');
}

// ── COUNTRY ─────────────────────────────────────────────
function setGlobalCountry(c) {
  window.DM.country = c;
  localStorage.setItem('dm_country', c);
  const btnCol = document.getElementById('btn-col');
  const btnEcu = document.getElementById('btn-ecu');
  const lbl    = document.getElementById('mobile-country-label');
  if (btnCol) btnCol.classList.toggle('active', c === 'COL');
  if (btnEcu) btnEcu.classList.toggle('active', c === 'ECU');
  if (lbl)    lbl.textContent = c === 'COL' ? '🇨🇴 COL' : '🇪🇨 ECU';
  if (typeof recalc === 'function') recalc();
}

// ── TRM ─────────────────────────────────────────────────
function getGlobalTrm() {
  const inp = document.getElementById('global-trm');
  if (inp) {
    const v = parseFloat(inp.value);
    if (!isNaN(v) && v > 0) {
      window.DM.trm = v;
      localStorage.setItem('dm_trm', v);
      return v;
    }
  }
  return window.DM.trm;
}

// ── TAB SWITCHER ─────────────────────────────────────────
function showModTab(idx, tabClass, panelClass) {
  const tabs   = document.querySelectorAll('.' + (tabClass   || 'mod-tab'));
  const panels = document.querySelectorAll('.' + (panelClass || 'mod-panel'));
  tabs.forEach((t, i)   => t.classList.toggle('active', i === idx));
  panels.forEach((p, i) => p.classList.toggle('active', i === idx));
}

// ── FORMAT HELPERS ───────────────────────────────────────
function fmt(val, dec) {
  dec = dec || 0;
  const num = window.DM.country === 'ECU' ? val / getGlobalTrm() : val;
  const abs  = Math.abs(num || 0);
  const sym  = window.DM.country === 'ECU' ? '$ ' : '$ ';
  const sign = num < 0 ? '-' : '';
  if (dec > 0) return sign + sym + abs.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  return sign + sym + Math.round(abs).toLocaleString('es-CO');
}

function fmtCOP(val) {
  const abs  = Math.abs(val || 0);
  const sign = val < 0 ? '-' : '';
  return sign + '$ ' + Math.round(abs).toLocaleString('es-CO');
}

function fmtN(x, d) { return (x || 0).toFixed(d !== undefined ? d : 1); }

function fmtK(n) {
  const abs = Math.abs(n || 0);
  if (abs >= 1000000) return fmtN(n / 1000000, 1) + 'M';
  if (abs >= 1000)    return fmtN(n / 1000, 1) + 'K';
  return Math.round(n || 0).toLocaleString('es-CO');
}

function currencyLabel() {
  return window.DM.country === 'ECU' ? 'USD' : 'COP';
}

// ── NUMBER INPUT HELPER ──────────────────────────────────
function v(id) {
  const el = document.getElementById(id);
  if (!el) return 0;
  return parseFloat(el.value) || 0;
}

function pct(id) { return v(id) / 100; }

// ── RENDER HELPERS ───────────────────────────────────────
function kpiHTML(label, value, sub, cls) {
  return `<div class="kpi ${cls||'neu'}">
    <div class="kpi-l">${label}</div>
    <div class="kpi-v ${cls||'neu'}">${value}</div>
    ${sub ? `<div class="kpi-sub">${sub}</div>` : ''}
  </div>`;
}

function rrHTML(label, value, cls) {
  return `<div class="rr"><span class="rrl">${label}</span><span class="rrv ${cls||''}">${value}</span></div>`;
}

function barHTML(label, pctVal, color, valLabel) {
  const w = Math.min(100, Math.max(2, pctVal));
  return `<div class="bar-row">
    <div class="bar-lbl">${label}</div>
    <div class="bar-track"><div class="bar-fill" style="width:${w}%;background:${color}"></div></div>
    <div class="bar-val">${valLabel}</div>
  </div>`;
}

function wfHTML(label, val, total, color, bold) {
  const pctW = total > 0 ? Math.min(100, Math.max(2, Math.abs(val) / total * 100)) : 2;
  const showIn = pctW > 18;
  return `<div class="wf-row">
    <div class="wf-lbl" style="${bold ? 'font-weight:700;color:var(--text)' : ''}">${label}</div>
    <div class="wf-track"><div class="wf-fill" style="width:${pctW}%;background:${color}">${showIn ? fmt(Math.abs(val)) : ''}</div></div>
    <div class="wf-val" style="color:${val >= 0 ? 'var(--ok)' : 'var(--del)'}">${val >= 0 ? '+' : ''}${fmt(val)}</div>
  </div>`;
}

function pctTag(val, good, warn2) {
  const cls = val >= good ? 'tag-g' : val >= warn2 ? 'tag-o' : 'tag-r';
  return `<span class="tag ${cls}">${fmtN(val, 1)}%</span>`;
}

// ── INITIALIZE ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  // Restore country from localStorage
  const c = window.DM.country;
  const btnCol = document.getElementById('btn-col');
  const btnEcu = document.getElementById('btn-ecu');
  const lbl    = document.getElementById('mobile-country-label');
  if (btnCol) btnCol.classList.toggle('active', c === 'COL');
  if (btnEcu) btnEcu.classList.toggle('active', c === 'ECU');
  if (lbl)    lbl.textContent = c === 'COL' ? '🇨🇴 COL' : '🇪🇨 ECU';

  // Restore TRM
  const trmInp = document.getElementById('global-trm');
  if (trmInp) trmInp.value = window.DM.trm;

  // TRM change listener
  if (trmInp) {
    trmInp.addEventListener('input', function () {
      const v2 = parseFloat(this.value);
      if (!isNaN(v2) && v2 > 0) {
        window.DM.trm = v2;
        localStorage.setItem('dm_trm', v2);
        if (typeof recalc === 'function') recalc();
      }
    });
  }

  // Mark active nav item
  const path = window.location.pathname.split('/').pop();
  document.querySelectorAll('.nav-item').forEach(function (a) {
    const href = a.getAttribute('href').split('/').pop();
    a.classList.toggle('active', href === path || (path === '' && href === 'index.html'));
  });

  // Run initial recalc if module defines it
  if (typeof recalc === 'function') recalc();
});
