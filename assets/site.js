// Search, copy buttons, the letter, and the old links. No tracking: nothing you type leaves this page, except your address if you send the form.
(function () {
  var $ = function (s) { return document.querySelector(s); }, all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  // links from older posts (…/#old-tablet) open the guide's own page
  var old = window.OLD_LINKS || {};
  function follow() { var id = decodeURIComponent(location.hash.slice(1)).toLowerCase(); if (old[id]) location.replace(old[id]); } follow(); addEventListener('hashchange', follow);
  // the page "not here": /iPod, /TABLET and the like go where they belong
  var gone = $('[data-gone]'); if (gone) { var a = location.pathname.toLowerCase().split('/').filter(Boolean).pop() || '', to = old[a.replace(/[^a-z0-9-]/g, '')]; if (to) location.replace('/' + to); }
  all('[data-copy]').forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { var t = b.parentNode.querySelector('p').textContent; navigator.clipboard.writeText(t).then(function () { var o = b.textContent; b.textContent = 'Copied'; setTimeout(function () { b.textContent = o; }, 1600); }, function () { var r = document.createRange(); r.selectNodeContents(b.parentNode.querySelector('p')); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }); }); });
  // paths per brand: tap yours and see only that one. Tap again: all of them
  var pick = $('.pick'); if (pick) { pick.hidden = false; var P = all('.pick button'); P.forEach(function (b) { b.addEventListener('click', function () {
    var on = b.getAttribute('aria-pressed') !== 'true', name = b.textContent; P.forEach(function (x) { x.setAttribute('aria-pressed', String(on && x === b)); });
    all('.by').forEach(function (g) { var hit = false, S = Array.prototype.slice.call(g.children).filter(function (x) { return x.className !== 'ask'; }), n = function (x) { return x.querySelector('b').textContent; }; S.forEach(function (x) { x.hidden = on && n(x) !== name; if (!x.hidden) hit = true; });
      if (!hit) S.forEach(function (x) { if (n(x) === 'Others') { x.hidden = false; hit = true; } }); var t = g.querySelector('.ask'); if (!t) { t = document.createElement('span'); t.className = 'ask'; g.appendChild(t); } t.hidden = hit; t.textContent = 'The maker’s help pages gave me no path for ' + name + '. Send the message above to AI, it can tell you.'; }); }); }); }
  var q = $('#q'); if (q) { q.closest('form').hidden = false; q.addEventListener('input', function () {
    var typed = q.value.toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9.]+/).filter(Boolean), w = typed.filter(function (x) { return !/^(a|an|the|to|for|my|your|i|how|get|of|on|in|it|is|link|links|guide|guides|steps|app|please|find|where|want|need|download|website|page|video)$/.test(x); }); if (!w.length) w = typed;
    var I = all('.item'), T = I.map(function (i) { return i.getAttribute('data-find').replace(/[’']/g, ''); }), show = function (test) { var n = 0; I.forEach(function (i, k) { var hit = test(T[k]); i.hidden = !hit; if (hit) n++; }); return n; };
    // every word, else any word (the little ones don't count), else all guides with a line above them: nobody stands in front of an empty page
    var n = show(function (t) { return w.every(function (x) { return t.indexOf(x) >= 0; }); }), some = n || show(function (t) { return w.some(function (x) { return x.length > 2 && t.indexOf(x) >= 0; }); }); if (!some) show(function () { return true; });
    all('.group').forEach(function (g) { g.hidden = !g.querySelector('.item:not([hidden])'); }); $('.from').hidden = $('.kinds').hidden = typed.length > 0; $('.none').hidden = some > 0 || !typed.length; }); q.closest('form').addEventListener('submit', function (e) { e.preventDefault(); var f = $('.item:not([hidden])'); if (q.value.trim() && f && $('.none').hidden) location.href = f.href; }); }
  var f = $('#letter-form'), m = $('meta[name="kit-form-id"]'); if (f && m && m.content) { f.action = 'https://app.kit.com/forms/' + encodeURIComponent(m.content) + '/subscriptions'; f.hidden = false; }
})();
