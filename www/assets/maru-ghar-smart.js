/* MARU GHAR — Smart property intelligence (similar properties + locality price insight).
   Additive module: it never replaces or re-implements the existing listing renderer,
   favourites, compare, recently-viewed or EMI calculator. It only reads the listings the
   app already rendered (via the existing window.mgGetPropertyById bridge) and appends
   optional insight blocks. Every public helper is pure and safe to call headless. */
(function () {
  'use strict';

  var MAX_SIMILAR = 4;

  function num(v) {
    var n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, ''));
    return isFinite(n) && n > 0 ? n : 0;
  }

  /* Price strings in this app can be plain numbers, "₹25,00,000", "25 લાખ" or "1.2 કરોડ". */
  function parsePrice(v) {
    if (typeof v === 'number') return v > 0 ? Math.round(v) : 0;
    var s = String(v == null ? '' : v).replace(/[,\s₹]/g, '');
    if (!s) return 0;
    var m = s.match(/(\d+(?:\.\d+)?)/);
    if (!m) return 0;
    var n = parseFloat(m[1]);
    if (!isFinite(n) || n <= 0) return 0;
    if (/કરોડ|crore|cr/i.test(s)) n *= 10000000;
    else if (/લાખ|lakh|lac/i.test(s)) n *= 100000;
    else if (/હજાર|thousand|(^|\d)k$/i.test(s)) n *= 1000;
    return Math.round(n);
  }

  function parseArea(p) {
    var direct = num(p && (p.areaSqft || p.area || p.sqft));
    if (direct) return direct;
    var sqm = num(p && (p.areaSqm || p.sqm));
    return sqm ? Math.round(sqm * 10.7639) : 0;
  }

  function pricePerSqft(p) {
    var price = parsePrice(p && p.price);
    var area = parseArea(p);
    if (!price || !area) return 0;
    var v = price / area;
    return isFinite(v) && v > 0 ? Math.round(v) : 0;
  }

  function money(n) {
    var v = num(n);
    if (!v) return '—';
    if (v >= 10000000) return '₹' + (v / 10000000).toFixed(2).replace(/\.00$/, '') + ' કરોડ';
    if (v >= 100000) return '₹' + (v / 100000).toFixed(2).replace(/\.00$/, '') + ' લાખ';
    return '₹' + v.toLocaleString('en-IN');
  }

  function key(p) {
    return String((p && (p.city || '')) + '|' + (p && (p.location || ''))).toLowerCase().trim();
  }

  /* Similarity is a transparent score so the ordering is explainable in the UI. */
  function similarProperties(base, list, limit) {
    if (!base || !Array.isArray(list)) return [];
    var max = num(limit) || MAX_SIMILAR;
    var basePrice = parsePrice(base.price);
    var baseArea = parseArea(base);
    var baseKey = key(base);
    var scored = [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!p || p.id == null) continue;
      if (String(p.id) === String(base.id)) continue;
      if (p.closed) continue;
      var score = 0;
      if (base.type && p.type && String(p.type) === String(base.type)) score += 3;
      if (base.purpose && p.purpose && String(p.purpose) === String(base.purpose)) score += 2;
      if (baseKey && key(p) === baseKey) score += 3;
      else if (base.city && p.city && String(p.city) === String(base.city)) score += 2;
      var pPrice = parsePrice(p.price);
      if (basePrice && pPrice) {
        var dp = Math.abs(pPrice - basePrice) / basePrice;
        if (dp <= 0.15) score += 4;
        else if (dp <= 0.35) score += 2;
        else if (dp <= 0.6) score += 1;
      }
      var pArea = parseArea(p);
      if (baseArea && pArea) {
        var da = Math.abs(pArea - baseArea) / baseArea;
        if (da <= 0.15) score += 2;
        else if (da <= 0.35) score += 1;
      }
      if (p.bhk && base.bhk && String(p.bhk) === String(base.bhk)) score += 1;
      if (score > 0) scored.push({ property: p, score: score });
    }
    scored.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return (num(b.property.createdMs) || 0) - (num(a.property.createdMs) || 0);
    });
    return scored.slice(0, max).map(function (x) { return x.property; });
  }

  /* Average ₹ per sqft per city+area, computed only from listings that actually carry
     both a price and an area. Nothing is estimated or invented. */
  function localityInsights(list, limit) {
    if (!Array.isArray(list)) return [];
    var groups = {};
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!p || p.closed) continue;
      var pp = pricePerSqft(p);
      if (!pp) continue;
      var k = key(p);
      if (!k || k === '|') continue;
      if (!groups[k]) groups[k] = { area: String(p.location || p.city || '').trim(), city: String(p.city || '').trim(), rates: [], count: 0 };
      groups[k].rates.push(pp);
      groups[k].count++;
    }
    var out = [];
    for (var g in groups) {
      if (!Object.prototype.hasOwnProperty.call(groups, g)) continue;
      var rec = groups[g];
      var sum = rec.rates.reduce(function (a, b) { return a + b; }, 0);
      var avg = Math.round(sum / rec.rates.length);
      var sorted = rec.rates.slice().sort(function (a, b) { return a - b; });
      out.push({
        area: rec.area,
        city: rec.city,
        listings: rec.count,
        avgRate: avg,
        minRate: sorted[0],
        maxRate: sorted[sorted.length - 1],
        medianRate: sorted[Math.floor(sorted.length / 2)]
      });
    }
    out.sort(function (a, b) {
      if (b.listings !== a.listings) return b.listings - a.listings;
      return a.avgRate - b.avgRate;
    });
    return out.slice(0, num(limit) || 6);
  }

  function priceIndex(list) {
    var rates = [];
    if (Array.isArray(list)) {
      for (var i = 0; i < list.length; i++) {
        var pp = pricePerSqft(list[i]);
        if (pp) rates.push(pp);
      }
    }
    if (!rates.length) return { samples: 0, avgRate: 0, minRate: 0, maxRate: 0, medianRate: 0 };
    var sorted = rates.slice().sort(function (a, b) { return a - b; });
    var sum = rates.reduce(function (a, b) { return a + b; }, 0);
    return {
      samples: rates.length,
      avgRate: Math.round(sum / rates.length),
      minRate: sorted[0],
      maxRate: sorted[sorted.length - 1],
      medianRate: sorted[Math.floor(sorted.length / 2)]
    };
  }

  /* ---- DOM integration (browser only, fully guarded) ---- */
  var cache = [];

  function setProperties(list) {
    cache = Array.isArray(list) ? list.slice() : [];
    return cache.length;
  }

  function collectProperties() {
    var out = [];
    var seen = {};
    try {
      var nodes = document.querySelectorAll('#grid [data-id], .property[data-id], #mgRecentlyViewedList [data-id]');
      for (var i = 0; i < nodes.length; i++) {
        var id = nodes[i].getAttribute('data-id');
        if (!id || seen[id]) continue;
        seen[id] = 1;
        var p = null;
        try { p = window.mgGetPropertyById ? window.mgGetPropertyById(id) : null; } catch (_) { p = null; }
        if (p && p.id != null) out.push(p);
      }
    } catch (_) { /* headless / partial DOM */ }
    if (!out.length && cache.length) out = cache.slice();
    return out;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function ensureStyle() {
    if (document.getElementById('mg-smart-style')) return;
    var st = document.createElement('style');
    st.id = 'mg-smart-style';
    st.textContent = [
      '.mg-smart{margin:22px 0;padding:16px;border:1px solid #d6bd7b;border-radius:18px;background:linear-gradient(145deg,#fffdf8,#f4ead4);box-shadow:0 6px 18px rgba(50,40,15,.08)}',
      '.mg-smart h3{margin:0 0 4px;font-size:17px;color:#123c32}',
      '.mg-smart .mg-smart-sub{margin:0 0 12px;font-size:12.5px;color:#6b7280}',
      '.mg-smart-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}',
      '.mg-smart-item{display:flex;flex-direction:column;gap:5px;text-align:left;padding:11px;border:1px solid #c6a65d;border-radius:12px;background:linear-gradient(145deg,#fff,#eee3c7);color:#263b37;cursor:pointer;box-shadow:0 3px 7px rgba(35,30,10,.1)}',
      '.mg-smart-item strong{font-size:14px}.mg-smart-item span{font-size:12px;line-height:1.45}',
      '.mg-smart-item b{font-size:14px;color:#123c32}',
      '.mg-smart-rate{display:flex;justify-content:space-between;gap:8px;font-size:13px;padding:7px 0;border-bottom:1px dashed #dcc79a}',
      '.mg-smart-rate:last-child{border-bottom:0}',
      '.mg-smart-pill{font-size:11px;font-weight:800;color:#123c32;background:#e7d9ae;border-radius:999px;padding:2px 8px}',
      '@media (max-width:520px){.mg-smart-list{grid-template-columns:1fr 1fr}}'
    ].join('\n');
    (document.head || document.body).appendChild(st);
  }

  function marketPanel() {
    if (document.getElementById('mgSmartMarket')) return;
    var host = document.getElementById('mgRecentlyViewed') || document.getElementById('listings');
    if (!host || !host.parentNode) return;
    ensureStyle();
    var sec = document.createElement('section');
    sec.id = 'mgSmartMarket';
    sec.className = 'mg-smart';
    sec.setAttribute('aria-label', 'વિસ્તાર પ્રમાણે સરેરાશ ભાવ');
    host.parentNode.insertBefore(sec, host);
    renderMarket(sec);
  }

  function renderMarket(sec) {
    var props = collectProperties();
    var rows = localityInsights(props, 6);
    var idx = priceIndex(props);
    if (!rows.length) {
      sec.innerHTML = '<h3>📊 વિસ્તાર પ્રમાણે ભાવ</h3>' +
        '<p class="mg-smart-sub">હજી પૂરતી માહિતી નથી. પ્રોપર્ટીમાં કિંમત અને ચો.ફૂટ બંને હોય તો અહીં સરેરાશ દર દેખાશે.</p>';
      return;
    }
    var html = '<h3>📊 વિસ્તાર પ્રમાણે સરેરાશ ભાવ</h3>' +
      '<p class="mg-smart-sub">' + esc(idx.samples) + ' પ્રોપર્ટીના કિંમત અને ક્ષેત્રફળ પરથી ગણેલો દર · સરેરાશ ' + esc(money(idx.avgRate)) + ' / ચો.ફૂટ</p>';
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      html += '<div class="mg-smart-rate"><span>' + esc(r.area || r.city || 'અન્ય') +
        ' <span class="mg-smart-pill">' + esc(r.listings) + '</span></span>' +
        '<b>' + esc(money(r.avgRate)) + ' / ચો.ફૂટ</b></div>';
    }
    sec.innerHTML = html;
  }

  function similarBlock(baseId) {
    var base = null;
    try { base = window.mgGetPropertyById ? window.mgGetPropertyById(baseId) : null; } catch (_) { base = null; }
    if (!base) return;
    var props = collectProperties();
    var list = similarProperties(base, props, MAX_SIMILAR);
    if (!list.length) return;
    var box = document.querySelector('.mgm .mgm-box');
    if (!box || box.querySelector('#mgSimilarBlock')) return;
    ensureStyle();
    var sec = document.createElement('section');
    sec.id = 'mgSimilarBlock';
    sec.className = 'mg-smart';
    sec.setAttribute('aria-label', 'સરખી પ્રોપર્ટી');
    var html = '<h3>🏘️ સરખી પ્રોપર્ટી</h3><p class="mg-smart-sub">એ જ પ્રકાર, વિસ્તાર અને બજેટની નજીકની પસંદગી</p><div class="mg-smart-list">';
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      html += '<button type="button" class="mg-smart-item" data-mg-similar="' + esc(p.id) + '">' +
        '<strong>' + esc([p.type, p.bhk].filter(Boolean).join(' · ') || 'પ્રોપર્ટી') + '</strong>' +
        '<span>📍 ' + esc([p.city, p.location].filter(Boolean).join(', ') || 'ગાંધીનગર') + '</span>' +
        '<b>' + esc(money(parsePrice(p.price))) + '</b></button>';
    }
    html += '</div>';
    sec.innerHTML = html;
    box.appendChild(sec);
    sec.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-mg-similar]');
      if (!btn) return;
      focusProperty(btn.getAttribute('data-mg-similar'));
    });
  }

  /* Similar cards cannot open the module-scoped detail renderer, so they take the user to
     the real listing card in the grid and pulse it. No navigation is faked. */
  function focusProperty(id) {
    if (!id) return false;
    var target = document.querySelector('[data-id="' + String(id).replace(/"/g, '') + '"]');
    if (!target) return false;
    try {
      var x = document.querySelector('.mgm .mgm-x');
      if (x) x.click();
    } catch (_) {}
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.style.transition = 'box-shadow .35s ease';
    target.style.boxShadow = '0 0 0 3px #e7bd63';
    setTimeout(function () { target.style.boxShadow = ''; }, 1600);
    return true;
  }

  function init() {
    try { ensureStyle(); } catch (_) { return; }
    try { marketPanel(); } catch (_) {}
    try {
      document.addEventListener('click', function (e) {
        var el = e.target && e.target.closest ? e.target.closest('[data-act="details"]') : null;
        if (!el) return;
        var card = el.closest('[data-id]');
        if (!card) return;
        var id = card.getAttribute('data-id');
        setTimeout(function () { try { similarBlock(id); } catch (_) {} }, 120);
      }, true);
    } catch (_) {}
    try {
      var host = document.getElementById('mgRecentlyViewed');
      if (host && typeof MutationObserver === 'function') {
        var pending = null;
        var mo = new MutationObserver(function () {
          if (pending) return;
          pending = setTimeout(function () {
            pending = null;
            var sec = document.getElementById('mgSmartMarket');
            if (sec) renderMarket(sec);
          }, 400);
        });
        mo.observe(host, { childList: true });
      }
    } catch (_) {}
  }

  window.mgSmartApi = {
    parsePrice: parsePrice,
    parseArea: parseArea,
    pricePerSqft: pricePerSqft,
    money: money,
    similarProperties: similarProperties,
    localityInsights: localityInsights,
    priceIndex: priceIndex,
    setProperties: setProperties,
    focusProperty: focusProperty
  };
  window.mgOpenSimilar = focusProperty;

  if (typeof document !== 'undefined' && document.addEventListener) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else setTimeout(init, 0);
  }
})();
