<<<<<<< HEAD
/* Show the currently selected city and area as a clear Housing-style heading
   above the city selector, e.g. "ગાંધીનગર – સેક્ટર 21". The label follows the
   real filter values, so it updates when the visitor picks a city/area from the
   one-button browser, the dropdowns, or the admin-managed "all Gujarat" reset. */
(function () {
  'use strict';

  var ALL_GUJARAT = { gu: 'આખું ગુજરાત', hi: 'पूरा गुजरात', en: 'All Gujarat' };

  function lang() {
    try { return localStorage.getItem('mg_language') || 'gu'; } catch (_) { return 'gu'; }
  }
  function tr(key) { return (ALL_GUJARAT[key] || ALL_GUJARAT.gu); }
  function label() {
    var city = document.getElementById('cityFilter');
    var area = document.getElementById('areaFilter');
    var cityValue = city && city.value && city.value !== 'all' ? city.value : '';
    var areaValue = area && area.value && area.value !== 'all' ? area.value : '';
    if (!cityValue) return tr(lang());
    return areaValue ? cityValue + ' – ' + areaValue : cityValue;
  }

  function render(node) {
    var next = label();
    if (node.textContent !== next) node.textContent = next;
    node.setAttribute('aria-live', 'polite');
    return next;
  }

  function init() {
    var city = document.getElementById('cityFilter');
    if (!city) return;

    var node = document.getElementById('mgCityHeading');
    if (!node) {
      node = document.createElement('div');
      node.id = 'mgCityHeading';
      node.className = 'mg-city-heading';
      // Sit directly above the city/area controls without touching their markup.
      var row = city.parentElement;
      var anchor = document.getElementById('mgCityBrowserOpen');
      if (anchor && anchor.parentElement === row) row.insertBefore(node, anchor);
      else if (row) row.insertBefore(node, row.firstChild);
      else return;
    }
    render(node);

    // The city browser writes the selects programmatically, so listen to the
    // change events it dispatches plus the dropdowns' own native changes.
    ['cityFilter', 'areaFilter'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', function () { render(node); });
      el.addEventListener('mg-filter-changed', function () { render(node); });
    });
    document.addEventListener('mg-filter-changed', function () { render(node); });
    window.addEventListener('mg-language-changed', function () { render(node); });

    // Re-check after the city browser finishes an async listing query, which can
    // reset the selects a moment later.
    var pending = null;
    var schedule = function () {
      if (pending) return;
      pending = setTimeout(function () { pending = null; render(node); }, 120);
    };
    if (typeof MutationObserver === 'function') {
      var mo = new MutationObserver(schedule);
      mo.observe(city, { attributes: true, attributeFilter: ['value'] });
      var area = document.getElementById('areaFilter');
      if (area) mo.observe(area, { attributes: true, attributeFilter: ['value'] });
    }
    setInterval(function () { if (document.getElementById('mgCityHeading')) render(node); }, 1500);
    window.mgUpdateCityHeading = function () { return render(node); };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
=======
/* Show the currently selected city as a clear Housing-style heading above the city selector. */
(function(){
 function init(){const city=document.getElementById('cityFilter');if(!city||document.getElementById('mgCityHeading'))return;const label=document.createElement('div');label.id='mgCityHeading';label.className='mg-city-heading';label.textContent=city.value==='all'?'શહેર':city.value;city.parentElement.insertBefore(label,city);const sync=()=>{label.textContent=city.value==='all'?'શહેર':city.value;};city.addEventListener('change',sync);window.addEventListener('mg-language-changed',sync);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
>>>>>>> origin/main
})();
