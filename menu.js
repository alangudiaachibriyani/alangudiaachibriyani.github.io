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
  function html(list) {
    return group(list).map(function (m) {
      return '<section><h2>' + esc(m.name) + '</h2>' + m.subs.map(function (s) {
        return (s.name ? '<h3>' + esc(s.name) + '</h3>' : '') + '<ul>' + s.items.map(function (i) {
          var here = samePage(i.link);
          return '<li><a href="' + esc(i.link) + '"' + (i.newTab ? ' target="_blank" rel="noopener"' : '') +
            (here ? ' aria-current="page"' : '') + '><span>' + esc(i.name) + '</span>' +
            (i.newTab ? '<small>New tab</small>' : '') + '</a></li>';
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
    if (shadow) shadow.querySelector('nav').innerHTML = html(items);
  }

  var CSS =
    ':host{all:initial;display:block}*{box-sizing:border-box;margin:0;padding:0}' +
    '.bar,dialog{font:15px/1.4 "Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif;color:#fff}' +
    '.bar{display:flex;align-items:center;gap:4px;height:44px;padding:0 8px;background:#25205c}' +
    '.bar a,.bar button{display:flex;align-items:center;gap:8px;height:44px;padding:0 10px;border:0;background:none;color:#fff;font:inherit;font-weight:600;text-decoration:none;cursor:pointer}' +
    '.bar a:hover,.bar button:hover{background:#3a3480}.bar button{margin-left:auto}' +
    '.bar img{width:28px;height:28px;border-radius:50%;background:#fff}' +
    ':focus-visible{outline:3px solid #f2c200;outline-offset:-3px}' +
    'dialog{position:fixed;inset:0 0 0 auto;width:min(330px,88vw);height:100%;max-height:none;max-width:none;border:0;background:#fff;color:#1b1a22;overflow-y:auto;overscroll-behavior:contain}' +
    'dialog::backdrop{background:rgba(20,16,50,.55)}' +
    '.top{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;height:52px;padding-left:18px;background:#25205c;color:#fff;font-weight:700}' +
    '.top button{width:52px;height:52px;border:0;background:none;color:#fff;font-size:26px;cursor:pointer}' +
    'nav{padding:6px 0 28px}.home{display:block;padding:14px 18px 4px;font-weight:600;color:#25205c}' +
    'h2{font-size:17px;color:#b81d2e;padding:16px 18px 4px}h3{font-size:13px;font-weight:600;color:#6a6676;padding:8px 18px 2px}' +
    'ul{list-style:none}li a{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:8px 18px;color:#1b1a22;text-decoration:none}' +
    'li a:hover{background:#f1eef8}li a[aria-current]{background:#25205c;color:#fff;font-weight:600}' +
    'small{font-size:13px;color:#6a6676;white-space:nowrap}';

  function buildBar() {
    var host = document.createElement('div');
    host.id = 'aab-menu-bar';
    shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = '<style>' + CSS + '</style>' +
      '<div class="bar"><a href="' + esc(cfg.HOME_URL) + '"><img src="' + esc(BASE + 'logo-small.png') + '" alt="">AAB Home</a>' +
      '<button type="button" id="open" aria-haspopup="dialog"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" stroke-width="2.2"/></svg>Menu</button></div>' +
      '<dialog aria-label="AAB menu"><div class="top">Menu<button type="button" id="close" aria-label="Close menu">&times;</button></div>' +
      '<a class="home" href="' + esc(cfg.HOME_URL) + '">AAB Home</a><nav></nav></dialog>';
    // placed above <body>, so the padding and layout of the app are not touched
    document.documentElement.insertBefore(host, document.body);
    var noPrint = document.createElement('style');
    noPrint.textContent = '@media print{#aab-menu-bar{display:none!important}}';
    document.head.appendChild(noPrint);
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
