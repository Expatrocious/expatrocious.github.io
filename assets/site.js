// Search, copy buttons, the letter, and the old links. No tracking: nothing you type leaves this page, except your address if you send the form.
(function () {
  var $ = function (s) { return document.querySelector(s); }, all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  // links from older posts (…/#old-tablet) open the guide's own page
  var old = window.OLD_LINKS || {};
  function follow() { var id = decodeURIComponent(location.hash.slice(1)); if (old[id]) location.replace(old[id]); } follow(); addEventListener('hashchange', follow);
  all('[data-copy]').forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { var t = b.parentNode.querySelector('p').textContent; navigator.clipboard.writeText(t).then(function () { var o = b.textContent; b.textContent = 'Copied'; setTimeout(function () { b.textContent = o; }, 1600); }, function () { var r = document.createRange(); r.selectNodeContents(b.parentNode.querySelector('p')); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }); }); });
  // paths per brand: tap yours and see only that one. Tap again: all of them
  var pick = $('.pick'); if (pick) { pick.hidden = false; var P = all('.pick button'); P.forEach(function (b) { b.addEventListener('click', function () {
    var on = b.getAttribute('aria-pressed') !== 'true', name = b.textContent; P.forEach(function (x) { x.setAttribute('aria-pressed', String(on && x === b)); });
    all('.by').forEach(function (g) { var hit = false, S = Array.prototype.slice.call(g.children).filter(function (x) { return x.className !== 'ask'; }), n = function (x) { return x.querySelector('b').textContent; }; S.forEach(function (x) { x.hidden = on && n(x) !== name; if (!x.hidden) hit = true; });
      if (!hit) S.forEach(function (x) { if (n(x) === 'Others') { x.hidden = false; hit = true; } }); var t = g.querySelector('.ask'); if (!t) { t = document.createElement('span'); t.className = 'ask'; g.appendChild(t); } t.hidden = hit; t.textContent = 'The maker’s help pages gave me no path for ' + name + '. Send the message above to AI, it can tell you.'; }); }); }); }
  var q = $('#q'); if (q) { q.closest('form').hidden = false; q.addEventListener('input', function () {
    var w = q.value.toLowerCase().split(/\s+/).filter(Boolean), n = 0; all('.item').forEach(function (i) { var t = i.getAttribute('data-find'), hit = w.every(function (x) { return t.indexOf(x) >= 0; }); i.hidden = !hit; if (hit) n++; });
    all('.group').forEach(function (g) { g.hidden = !g.querySelector('.item:not([hidden])'); }); $('.newest').hidden = $('.kinds').hidden = w.length > 0; $('.none').hidden = n > 0; }); q.closest('form').addEventListener('submit', function (e) { e.preventDefault(); var f = $('.item:not([hidden])'); if (q.value.trim() && f) location.href = f.href; }); }
  var f = $('#letter-form'), m = $('meta[name="kit-form-id"]'); if (f && m && m.content) { f.action = 'https://app.kit.com/forms/' + encodeURIComponent(m.content) + '/subscriptions'; f.hidden = false; }
})();
