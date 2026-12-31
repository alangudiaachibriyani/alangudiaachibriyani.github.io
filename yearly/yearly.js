// Shared by index.html (portal) and reveal.html (meeting dashboard).
(function () {
  var url = (window.AAB_YEARLY || {}).API_URL || '';
  window.Y = {
    connected: /^https:\/\/script\.google\.com\/.+\/exec$/.test(url),
    // Reads use JSONP, the same as the other AAB tools.
    get: function (params) {
      return new Promise(function (ok, bad) {
        var cb = 'aabY_' + Math.random().toString(36).slice(2), s = document.createElement('script');
        var timer = setTimeout(function () { end(); bad(new Error('timeout')); }, 25000);
        function end() { clearTimeout(timer); s.remove(); window[cb] = function () {}; }
        window[cb] = function (r) { end(); ok(r); };
        s.onerror = function () { end(); bad(new Error('network')); };
        s.src = url + '?' + new URLSearchParams(Object.assign({ callback: cb, t: Date.now() }, params));
        document.head.appendChild(s);
      });
    },
    // Writes use POST. If the browser hides the reply, ask the sheet whether this id was saved.
    send: async function (body) {
      try {
        var r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
        return await r.json();
      } catch (e) {
        for (var i = 0; i < 3; i++) {
          await new Promise(function (r) { setTimeout(r, 1500); });
          try { var c = await Y.get({ action: 'check', id: body.id }); if (c.ok && c.saved) return { ok: true }; } catch (x) {}
        }
        throw e;
      }
    },
    el: function (tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    },
    TYPES: { achievement: 'Achievement', sacrifice: 'Sacrifice', hardwork: 'Hard work', other: 'Other' },
    TEAM: '*TEAM*'
  };
})();
