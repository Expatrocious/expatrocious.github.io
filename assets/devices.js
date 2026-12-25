// "What runs on my old device?" Everything happens on this page: what you type is not sent anywhere.
(function () {
  var q = document.getElementById('dev'), out = document.getElementById('found'), other = document.getElementById('other'), ask = document.getElementById('ask'), hint = document.getElementById('hint'), D = window.DEVICES || [], open = -1;
  var norm = function (s) { return s.toLowerCase().replace(/\(|\)|,|"|”|″/g, ' ').replace(/(\d)(st|nd|rd|th)\b/g, '$1').replace(/generation|gen\b/g, ' ').replace(/\+/g, ' plus ').replace(/\s+/g, ' ').trim(); };
  D.forEach(function (d) { d.q = norm(d.n); d.w = ' ' + norm(d.n + ' ' + d.v) + ' '; d.t = d.w + norm(d.k) + ' '; });
  var FILL = /^(my|the|old|original|first|apple|tablet|phone|device|model|1)$/, FIRST = /^(original|first|1)$/;      // words people add that say nothing about the model
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  var SAY = { 2: ['yes', 'A new system runs on it'], 1: ['maybe', 'It should work, nobody has confirmed it yet'], 0: ['no', 'Not yet'] };
  function list(a) { return a.map(function (x, i) { return i ? x.toLowerCase().replace('wi-fi', 'Wi-Fi').replace('bluetooth', 'Bluetooth').replace('gpu', 'the graphics chip') : x.replace('GPU', 'The graphics chip'); }).join(', '); }
  function card(d, i, only) {
    var c = el('div', 'dev'), b = el('button', 'head'), s = SAY[d.s]; b.type = 'button'; b.setAttribute('aria-expanded', String(only || open === i)); b.append(el('i', 'dot ' + s[0]), (function () { var x = el('span'); x.append(el('b', '', d.n), el('small', '', [d.v, s[1]].filter(Boolean).join(' · '))); return x; })()); c.append(b);
    if (only || open === i) {
      var m = el('div', 'more');
      if (d.a === 'o') { m.append(el('p', '', d.s ? 'Orchard Linux, a free Linux system made for old iPads and iPhones. Apple’s system stays next to it.' : 'Orchard Linux knows this one, but it can’t be installed yet.')); [['Works', d.y], ['Should work', d.m], ['Not yet', d.x]].forEach(function (r) { if (r[1].length) { var p = el('p', 'small'); p.append(el('b', '', r[0] + ': '), list(r[1])); m.append(p); } }); if (d.s) { var n = el('p', 'small'); n.append(el('b', '', 'You need: '), 'a Mac or a Linux computer and a cable, every time it restarts' + ['.', ', and a small extra board with the RP2350 chip.', ', and a Raspberry Pi Pico, unless the device is jailbroken already.'][d.b || 0]); m.append(n); } }
      else m.append(el('p', '', 'LineageOS, a free and light Android without the extras, still builds a new version for it' + (d.r ? ' (LineageOS ' + d.r + ')' : '') + '. It keeps your device useful after the maker has stopped the updates.'));
      var l = el('a', 'btn soft', 'See the steps at ' + (d.a === 'o' ? 'Orchard Linux' : 'LineageOS')); l.href = d.u; m.append(l); c.append(m);
    }
    b.addEventListener('click', function () { open = open === i ? -1 : i; show(); }); return c;
  }
  function show() {
    var raw = norm(q.value).replace(/^an? /, '').split(' ').filter(Boolean), w = raw.filter(function (x) { return !FILL.test(x); }); if (!w.length) w = raw; out.replaceChildren(); hint.hidden = raw.length > 0; ask.textContent = 'My device is a ' + (q.value.trim() || '[model]') + '. Which systems run on it today? Show me your sources, tell me what would not work, and what I could lose.';
    if (!raw.length) { other.hidden = true; return; }
    var want = w.join(' '), hits = [], early = raw.some(function (x) { return FIRST.test(x); }) && !/ \d+$/.test(want);
    D.forEach(function (d, i) {      // a short number has to stand in the name itself: the 2 in "iPad mini 2" is not the 2 in "iPad5,2"
      for (var j = 0; j < w.length; j++) if ((/^\d{1,2}$/.test(w[j]) ? d.w.indexOf(' ' + w[j] + ' ') : d.t.indexOf(' ' + w[j])) < 0) return;
      hits.push([(d.q === want ? 300 : (' ' + d.q + ' ').indexOf(' ' + want + ' ') >= 0 ? 200 : (' ' + d.q).indexOf(' ' + want) >= 0 ? 100 : 0) + d.s * 10 - d.q.length / 10 - (early && / \d+$/.test(d.q) ? 60 : 0), i]);
    });
    hits.sort(function (a, b) { return b[0] - a[0] || D[a[1]].n.localeCompare(D[b[1]].n) || D[a[1]].v.localeCompare(D[b[1]].v); });
    hits.slice(0, 10).forEach(function (h) { out.append(card(D[h[1]], h[1], hits.length === 1)); });
    if (hits.length > 10) out.append(el('p', 'small dim', (hits.length - 10) + ' more. Type a little more of the name.')); other.hidden = hits.length > 0 || q.value.trim().length < 3;
  }
  q.addEventListener('input', function () { open = -1; show(); }); q.closest('form').addEventListener('submit', function (e) { e.preventDefault(); q.blur(); });
  var p = new URLSearchParams(location.search).get('q'); if (p) { q.value = p; show(); }
})();
