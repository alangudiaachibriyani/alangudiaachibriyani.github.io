// ===== AAB shared menu =====
// Landing page: fills <div id="aab-menu"> with all links.
// Any other app: add this one line before </body> to get the Home + Menu bar:
//   <script src="https://alangudiaachibriyani.github.io/menu.js" defer></script>
(function () {
  if (window.__aabMenu) return;
  window.__aabMenu = true;

  var BASE = document.currentScript ? document.currentScript.src.replace(/[^\/]*$/, '') : '';
  var KEY = 'aab_menu_saved';
  var cfg, items = [], source = '', board = null, shadow = null;

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function loadScript(src, done) {
    var s = document.createElement('script');
    s.src = src;
    s.onload = function () { done(true); };
    s.onerror = function () { done(false); };
    document.head.appendChild(s);
    return s;
  }
  function samePage(link) {
    try {
      var u = new URL(link);
      var clean = function (p) { return p.replace(/index\.html$/, '').replace(/\/$/, '').toLowerCase(); };
      return u.host === location.host && clean(u.pathname) === clean(location.pathname);
    } catch (e) { return false; }
  }
  function usable(list) {
    return (Array.isArray(list) ? list : []).filter(function (i) {
      return i && i.menu && i.name && /^https?:\/\//i.test(i.link || '');
    });
  }

  // ---------- grouping: order follows the rows of the sheet ----------
  function group(list) {
    var menus = [], byMenu = {};
    list.forEach(function (i) {
      var k = '$' + i.menu.toLowerCase();
      var m = byMenu[k];
      if (!m) { m = byMenu[k] = { name: i.menu, subs: [], bySub: {} }; menus.push(m); }
      var sk = '$' + (i.sub || '').toLowerCase();
      var s = m.bySub[sk];
      if (!s) { s = m.bySub[sk] = { name: i.sub || '', items: [] }; m.subs.push(s); }
      s.items.push(i);
    });
    // links without a sub menu come first, so they do not look like part of the sub menu above
    menus.forEach(function (m) { m.subs.sort(function (a, b) { return (a.name ? 1 : 0) - (b.name ? 1 : 0); }); });
    return menus;
  }
  // ---------- icons (Lucide, ISC licence) ----------
  var ICONS = {
    'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
    'landmark': '<path d="M10 18v-7"/><path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>',
    'user-check': '<path d="m16 11 2 2 4-4"/><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>',
    'receipt-text': '<path d="M13 16H8"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z"/>',
    'file-chart-column': '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M8 18v-1"/><path d="M12 18v-6"/><path d="M16 18v-3"/>',
    'wallet': '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    'trending-up': '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
    'file-text': '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    'chart-column': '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    'indian-rupee': '<path d="m14 20-8-8h4c5.333 0 5.333-8 0-8"/><path d="M6 4h12"/><path d="M6 8h12"/>',
    'cooking-pot': '<path d="M2 12h20"/><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="m4 8 16-4"/><path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"/>',
    'list-checks': '<path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/>',
    'ticket': '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    'megaphone': '<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14"/><path d="M8 6v8"/>',
    'circle-play': '<path d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z"/><circle cx="12" cy="12" r="10"/>',
    'briefcase-business': '<path d="M12 12h.01"/><path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M22 13a18.15 18.15 0 0 1-20 0"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    'scale': '<path d="M12 3v18"/><path d="m19 8 3 8a5 5 0 0 1-6 0zV7"/><path d="M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1"/><path d="m5 8 3 8a5 5 0 0 1-6 0zV7"/><path d="M7 21h10"/>',
    'layout-grid': '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    'package': '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/>',
    'house': '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    'menu': '<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>'
  };
  function svg(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }
  // The icon is chosen from words in the name, so new rows in the sheet get one automatically.
  var ITEM_ICONS = [
    [/attend|salary|payroll|leave/, 'user-check'], [/profit|loss|ledger/, 'scale'], [/cash|bank|payment/, 'wallet'],
    [/demand|forecast|growth/, 'trending-up'], [/expense.*(report|dive|dash)|report.*expense/, 'file-chart-column'],
    [/expense|bill|receipt|purchase/, 'receipt-text'], [/income|revenue|price/, 'indian-rupee'],
    [/estimate|quot|order|invoice/, 'file-text'], [/ticket/, 'ticket'], [/time|shift|schedule/, 'clock'],
    [/task|work|check/, 'list-checks'], [/video|insta|youtube|reel/, 'circle-play'], [/stock|inventory|vendor/, 'package'],
    [/kitchen|production|menu|recipe|food/, 'cooking-pot'], [/staff|team|employee|customer/, 'users'], [/sales|report|dash|score/, 'chart-column']
  ];
  var MENU_ICONS = [
    [/^hr|staff|people|human/, 'users'], [/account|finance|expense/, 'landmark'], [/sales|order/, 'chart-column'],
    [/task|time|work/, 'list-checks'], [/market|social|brand/, 'megaphone'], [/manage|owner|admin/, 'briefcase-business'],
    [/kitchen|production|food/, 'cooking-pot'], [/stock|inventory|purchase/, 'package']
  ];
  function pick(list, text) {
    text = String(text).toLowerCase();
    for (var i = 0; i < list.length; i++) if (list[i][0].test(text)) return list[i][1];
    return 'layout-grid';
  }
  var COLORS = ['#25205c', '#b81d2e', '#7a2358', '#9a5b00', '#1d5f7a', '#4a3a9a'];

  function html(list) {
    return group(list).map(function (m, n) {
      return '<section style="--c:' + COLORS[n % COLORS.length] + '"><h2><i>' + svg(pick(MENU_ICONS, m.name)) + '</i>' + esc(m.name) + '</h2>' + m.subs.map(function (s) {
        return (s.name ? '<h3>' + esc(s.name) + '</h3>' : '') + '<ul>' + s.items.map(function (i) {
          return '<li><a href="' + esc(i.link) + '"' + (i.newTab ? ' target="_blank" rel="noopener"' : '') +
            (samePage(i.link) ? ' aria-current="page"' : '') + '><i>' + svg(pick(ITEM_ICONS, i.name)) + '</i><span>' + esc(i.name) + '</span>' +
            (i.newTab ? '<b title="Opens in a new tab">' + svg('arrow-up-right') + '<em>Opens in a new tab</em></b>' : '<b>' + svg('chevron-right') + '</b>') + '</a></li>';
        }).join('') + '</ul>';
      }).join('') + '</section>';
    }).join('');
  }

  // ---------- data: saved copy first, then the sheet ----------
  function readSaved() {
    try { return usable(JSON.parse(localStorage.getItem(KEY)).items); } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify({ items: list })); } catch (e) {}
  }
  function fetchSheet() {
    if (!/^https:\/\/script\.google\.com\//.test(cfg.API_URL || '')) {
      return status('The menu sheet is not connected yet. Showing the built-in menu.', true);
    }
    var cb = 'aabMenu_' + Date.now(), finished = false;
    var fail = function () {
      if (finished) return;
      finished = true;
      status('Could not reach the menu sheet. Showing the ' + source + ' menu.', true);
    };
    var timer = setTimeout(fail, 25000);
    window[cb] = function (res) {
      clearTimeout(timer);
      if (!res || !res.ok) return fail();
      finished = true;                       // a late answer is still used
      var list = usable(res.items);
      if (!list.length) return status('The menu sheet has no links to show. Showing the ' + source + ' menu.', true);
      save(list);
      if (JSON.stringify(list) !== JSON.stringify(items)) { items = list; paint(); }
      status('Menu is up to date.');
    };
    loadScript(cfg.API_URL + '?callback=' + cb + '&t=' + Date.now(), function (ok) {
      if (!ok) { clearTimeout(timer); fail(); }
    });
  }

  // ---------- drawing ----------
  function status(text, bad) {
    var el = document.getElementById('aab-menu-status');
    if (el) { el.textContent = text; el.className = bad ? 'bad' : ''; }
    else if (bad && window.console) console.warn('AAB menu: ' + text);
  }
  function paint() {
    if (board) board.innerHTML = html(items);
    if (shadow) {
      shadow.querySelector('nav').innerHTML = html(items);
      var here = items.filter(function (i) { return samePage(i.link); })[0];
      shadow.querySelector('.here').textContent = here ? here.name : '';
    }
  }

  var CSS =
    '*{box-sizing:border-box;margin:0;padding:0}i,em{font-style:normal}svg{display:block;width:20px;height:20px}' +
    '.bar,dialog{font:400 16px/1.35 "AAB Text","Segoe UI",system-ui,sans-serif;color:#fff}' +
    '.bar{display:flex;align-items:center;gap:12px;height:52px;padding:0 12px;background:linear-gradient(100deg,#25205c 25%,#6d2358 70%,#b81d2e)}' +
    '.bar a{display:flex;align-items:center;gap:10px;height:52px;color:#fff;font-weight:600;text-decoration:none;white-space:nowrap}' +
    '.bar img{width:36px;height:36px;border-radius:50%;background:#fff}' +
    '.here{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#e3def5}.here:not(:empty)::before{content:"";display:inline-block;width:1px;height:18px;margin-right:12px;background:#ffffff66;vertical-align:-4px}' +
    'button{font:inherit;color:inherit;border:0;cursor:pointer}' +
    '#open{display:flex;align-items:center;gap:8px;height:38px;padding:0 14px;border-radius:19px;background:#fff;color:#25205c;font-weight:600}#open:hover{background:#fff3c4}' +
    ':focus-visible{outline:3px solid #f2c200;outline-offset:2px}' +
    'dialog{position:fixed;inset:0 0 0 auto;width:min(360px,90vw);height:100%;max-height:none;max-width:none;border:0;background:#fff;color:#1b1a22;overflow-y:auto;overscroll-behavior:contain;box-shadow:-12px 0 40px #14103266}' +
    'dialog[open]{animation:in .22s cubic-bezier(.2,.8,.3,1)}@keyframes in{from{transform:translateX(60px);opacity:0}}' +
    'dialog::backdrop{background:#141032a6}' +
    '.top{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:12px;padding:14px 14px 14px 18px;background:linear-gradient(110deg,#25205c 20%,#b81d2e 130%);color:#fff}' +
    '.top img{width:44px;height:44px;border-radius:50%;background:#fff}.top strong{flex:1;font:800 18px/1.15 "AAB Head","Segoe UI",sans-serif}' +
    '#close{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#ffffff22}#close:hover{background:#ffffff44}' +
    'nav{padding:4px 10px 28px}h2{display:flex;align-items:center;gap:8px;padding:20px 8px 6px;color:var(--c);font:800 17px/1.2 "AAB Head","Segoe UI",sans-serif}h2 i svg{width:18px;height:18px}' +
    'h3{padding:8px 8px 2px;font-size:14px;font-weight:600;color:#6a6676}ul{list-style:none}' +
    'li a,.home{display:flex;align-items:center;gap:12px;min-height:46px;padding:6px 8px;border-radius:10px;color:#1b1a22;text-decoration:none}' +
    '.home{margin:12px 10px 0;font-weight:600}.home i,li i{display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:9px;background:#f0edf6;color:var(--c,#25205c)}li i svg,.home svg{width:18px;height:18px}' +
    'li span{flex:1;min-width:0}li b{color:#9a95a8}li b svg{width:16px;height:16px}li em{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}' +
    'li a:hover,.home:hover{background:#f6f3fa}li a[aria-current]{background:#25205c;color:#fff;font-weight:600}li a[aria-current] i{background:#f2c200;color:#25205c}' +
    '@media print{.bar,dialog{display:none!important}}@media(max-width:360px){.here{visibility:hidden}}@media(prefers-reduced-motion:reduce){dialog[open]{animation:none}}';

  function fonts() {
    var f = document.createElement('style');
    f.textContent = [['AAB Head', 800, 'catamaran-latin-800'], ['AAB Text', 400, 'mukta-latin-400'], ['AAB Text', 600, 'mukta-latin-600']].map(function (x) {
      return '@font-face{font-family:"' + x[0] + '";font-weight:' + x[1] + ';font-display:swap;src:url("' + BASE + 'fonts/' + x[2] + '-normal.woff2") format("woff2")}';
    }).join('');
    document.head.appendChild(f);
  }

  function buildBar() {
    fonts();
    var host = document.createElement('div'), logo = '<img src="' + esc(BASE + 'logo-small.png') + '" alt="">', home = esc(cfg.HOME_URL);
    host.id = 'aab-menu-bar';
    host.style.cssText = 'all:initial!important;display:block!important';   // the styling of the app cannot reach the bar
    shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = '<style>' + CSS + '</style>' +
      '<div class="bar"><a href="' + home + '">' + logo + 'AAB Home</a><span class="here"></span>' +
      '<button type="button" id="open" aria-haspopup="dialog">' + svg('menu') + 'Menu</button></div>' +
      '<dialog aria-label="AAB menu"><div class="top">' + logo + '<strong>Alangudi Aachi Biriyani</strong><button type="button" id="close" aria-label="Close menu">' + svg('x') + '</button></div>' +
      '<a class="home" href="' + home + '"><i>' + svg('house') + '</i>AAB Home</a><nav></nav></dialog>';
    // placed above <body>, so the padding and layout of the app are not touched
    document.documentElement.insertBefore(host, document.body);
    var d = shadow.querySelector('dialog');
    shadow.getElementById('open').onclick = function () { d.showModal(); };
    shadow.getElementById('close').onclick = function () { d.close(); };
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  }

  // ---------- start ----------
  function start() {
    cfg = window.AAB_MENU_CONFIG || { API_URL: '', HOME_URL: BASE, BACKUP: [] };
    board = document.getElementById('aab-menu');
    if (!board) buildBar();
    items = readSaved();
    source = items.length ? 'last saved' : 'built-in';
    if (!items.length) items = usable(cfg.BACKUP);
    paint();
    fetchSheet();
  }
  function boot() {
    if (window.AAB_MENU_CONFIG) start(); else loadScript(BASE + 'menu_config.js', start);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
