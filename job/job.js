/* A job for an old iPad. Written in the JavaScript of 2011 on purpose: no arrow functions, no fetch, no let. Works in Safari from iOS 10 on (weather from iOS 12 on). */
(function () {
'use strict';
var D = document, W = window, NS = 'http://www.w3.org/2000/svg', now = function () { return W.__now ? W.__now() : new Date(); };
function $(s) { return D.querySelector(s); }
function el(t, c, x, p) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (p) p.appendChild(e); return e; }
function on(e, k, f) { e.addEventListener(k, f, false); }
function cls(e, c, v) { if (v) e.classList.add(c); else e.classList.remove(c); }
function load(k, d) { try { var v = localStorage.getItem('job.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
function save(k, v) { try { localStorage.setItem('job.' + k, JSON.stringify(v)); } catch (e) {} }
function two(n) { return (n < 10 ? '0' : '') + n; }
var US = /-US|^en$/i.test(navigator.language || 'en-US'), h12 = load('h12', US), DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function hour(d) { var h = d.getHours(); return h12 ? (h % 12 || 12) + (h < 12 ? ' AM' : ' PM') : two(h) + ':00'; }
function about(d) { var h = d.getHours(); return h === 12 ? 'noon' : h === 0 ? 'midnight' : 'about ' + hour(d); }
function clock(d) { return (h12 ? d.getHours() % 12 || 12 : two(d.getHours())) + ':' + two(d.getMinutes()); }
var toastT; function toast(t) { var e = $('#toast'); e.textContent = t; cls(e, 'on', 1); clearTimeout(toastT); toastT = setTimeout(function () { cls(e, 'on', 0); }, 2600); }

/* ---- sound: only after a touch, like every phone wants it */
var AC; function sound() { try { AC = AC || new (W.AudioContext || W.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }
function beep(f, at, len, g) { if (!AC) return; try { var o = AC.createOscillator(), a = AC.createGain(), t = AC.currentTime + at; o.type = 'sine'; o.frequency.value = f; a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + 0.012); a.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(a); a.connect(AC.destination); o.start(t); o.stop(t + len + 0.02); } catch (e) {} }
function chime() { beep(880, 0, .5, .5); beep(1318, .16, .7, .4); beep(1760, .32, .9, .25); }
on(D, 'touchend', sound); on(D, 'click', sound);

/* ---- keep the screen on where the browser can do it (newer devices); old iPads: Auto-Lock, Never */
var lock = null; function awake() { if (!navigator.wakeLock || !job) return; try { navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () {}); } catch (e) {} }

/* ---- pages and the bar */
var JOBS = {}, job = null, barT;
function bar(show) {
  var b = $('#bar'); clearTimeout(barT); if (!show || !job) { cls(b, 'on', 0); return; }
  b.innerHTML = ''; var m = el('button', 'main', 'Change job', b); on(m, 'click', function () { go(null); });
  var o = JOBS[job].options(); for (var i = 0; i < o.length; i++) (function (q) { var e = el('button', '', q[0], b); on(e, 'click', function (ev) { ev.stopPropagation(); q[1](); bar(q[2] !== false); }); })(o[i]);
  if (JOBS[job].note) el('small', '', JOBS[job].note, b); cls(b, 'on', 1); barT = setTimeout(function () { bar(false); }, 6500);
}
function go(k) {
  if (job && JOBS[job].stop) JOBS[job].stop(); var a = D.querySelectorAll('.job'); for (var i = 0; i < a.length; i++) cls(a[i], 'on', 0);
  bar(false); job = k; save('job', k); $('#start').style.display = k ? 'none' : 'block'; $('#dots').style.display = k ? 'block' : 'none'; if (!k) { if (lock) { try { lock.release(); } catch (e) {} lock = null; } mini(); return; }
  cls($('#' + k), 'on', 1); $('#dots').style.color = k === 'kitchen' && W.innerWidth > W.innerHeight ? '#3a2f22' : '#fff'; JOBS[k].start(); awake(); if (!load('hint', 0)) { save('hint', 1); if (!navigator.wakeLock) setTimeout(function () { how(true); }, 1600); }
}
on($('#dots'), 'click', function (e) { e.stopPropagation(); bar(!$('#bar').classList.contains('on')); });
function tapBar(id) { on($(id), 'click', function () { bar(!$('#bar').classList.contains('on')); }); }
(function () { var t = D.querySelectorAll('.tile'); for (var i = 0; i < t.length; i++) on(t[i], 'click', function () { sound(); go(this.getAttribute('data-job')); }); })();
function mini() { var d = now(), h = d.getHours(); $('#mh').textContent = h12 ? h % 12 || 12 : two(h); $('#mm').textContent = two(d.getMinutes()); }

/* ---- how to put it up */
function how(v) {
  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1), o = $('#hsteps'), i; o.innerHTML = '';
  var s = ios ? ['Put it on the home screen: tap Share, then “Add to Home Screen”. Open it from there, and it fills the whole screen.', 'Keep the screen on: Settings, Display & Brightness, Auto-Lock, Never.', 'Give it power, and lean it against something or use a stand.', 'If nobody should leave this page: Settings, search for “Guided Access”.'] : ['Put it on the home screen: open the browser menu, then “Add to Home screen”. Open it from there, and it fills the whole screen.', 'Keep the screen on: Settings, Display, Screen timeout, the longest time.', 'Give it power, and lean it against something or use a stand.'];
  for (i = 0; i < s.length; i++) el('li', '', s[i], o); cls($('#how'), 'on', v);
}
on($('#howb'), 'click', function () { how(true); }); on($('#hok'), 'click', function () { how(false); });

/* ---- clock */
JOBS.clock = (function () {
  var last = ['', ''], tick, night = load('night', true);
  function half(p, c, t) { var h = el('div', 'half ' + c, null, p), s = el('span', '', t, h); s.style.lineHeight = p.offsetHeight + 'px'; return h; }
  function put(i, v, flip) {
    var c = $('#c' + i), old = last[i]; if (old === v && c.firstChild) return; last[i] = v; c.innerHTML = ''; half(c, 'up', v); half(c, 'dn', flip ? old : v); if (flip) { half(c, 'up leaf', old); var l = half(c, 'dn leaf', v); setTimeout(function () { if (last[i] === v) { c.innerHTML = ''; half(c, 'up', v); half(c, 'dn', v); ap(); } }, 640); l.offsetWidth; } ap();
  }
  function ap() { var c = $('#c0'), a = c.querySelector('.ap'); if (a) c.removeChild(a); if (h12) el('div', 'ap', now().getHours() < 12 ? 'AM' : 'PM', c); }
  function draw(flip) { var d = now(), h = d.getHours(); put(0, h12 ? '' + (h % 12 || 12) : two(h), flip); put(1, two(d.getMinutes()), flip); $('#cdate').textContent = DAY[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate(); $('#cline').style.width = ((d.getSeconds() + d.getMilliseconds() / 1000) / 60 * 100).toFixed(2) + '%'; cls($('#clock'), 'night', night && (h >= 22 || h < 7)); }
  function again() { last = ['', '']; draw(false); }
  on(W, 'resize', function () { if (job === 'clock') again(); });
  return { start: function () { again(); clearInterval(tick); tick = setInterval(function () { draw(true); }, 250); }, stop: function () { clearInterval(tick); }, draw: draw, again: again, options: function () { return [[h12 ? '24 hours' : 'AM and PM', function () { h12 = !h12; save('h12', h12); again(); }], [night ? 'Always bright' : 'Dark at night', function () { night = !night; save('night', night); draw(false); toast(night ? 'It goes dark from 10 PM to 7 AM' : 'It stays bright all night'); }]]; } };
})(); tapBar('#clock');

/* ---- picture frame: your photos stay in this browser */
var ART = [['wave', 'The Great Wave', 'Katsushika Hokusai, about 1831'], ['rain', 'Paris Street; Rainy Day', 'Gustave Caillebotte, 1877'], ['lilies', 'Water Lilies', 'Claude Monet, 1906'], ['bedroom', 'The Bedroom', 'Vincent van Gogh, 1889'], ['net', 'The Herring Net', 'Winslow Homer, 1885'], ['wheat', 'Stacks of Wheat', 'Claude Monet, 1891'], ['beach', 'The Beach at Sainte-Adresse', 'Claude Monet, 1867'], ['island', 'A Sunday on La Grande Jatte', 'Georges Seurat, 1884']];
var DB = { db: null, open: function (cb) { if (DB.db) return cb(DB.db); var r; try { r = indexedDB.open('job', 1); } catch (e) { return cb(null); } r.onupgradeneeded = function () { r.result.createObjectStore('photos', { autoIncrement: true }); }; r.onsuccess = function () { DB.db = r.result; cb(DB.db); }; r.onerror = function () { cb(null); }; },
  all: function (cb) { DB.open(function (db) { var a = []; if (!db) return cb(a); var c = db.transaction('photos').objectStore('photos').openCursor(); c.onsuccess = function () { var q = c.result; if (q) { a.push(q.value); q['continue'](); } else cb(a); }; c.onerror = function () { cb(a); }; }); },
  add: function (v) { DB.open(function (db) { if (db) try { db.transaction('photos', 'readwrite').objectStore('photos').add(v); } catch (e) {} }); }, clear: function (cb) { DB.open(function (db) { if (!db) return cb(); var t = db.transaction('photos', 'readwrite'); t.objectStore('photos').clear(); t.oncomplete = cb; }); } };
function turnOf(buf) { /* which way round is the photo? old iPads don't turn it themselves */
  var v = new DataView(buf), p = 2, n = v.byteLength, m, i; if (n < 12 || v.getUint16(0) !== 0xFFD8) return 1;
  while (p + 4 < n) { m = v.getUint16(p); if (m === 0xFFE1) { if (v.getUint32(p + 4) !== 0x45786966) return 1; var t = p + 10, le = v.getUint16(t) === 0x4949, o = t + v.getUint32(t + 4, le), k = v.getUint16(o, le); for (i = 0; i < k; i++) if (o + 2 + i * 12 + 10 < n && v.getUint16(o + 2 + i * 12, le) === 0x0112) return v.getUint16(o + 2 + i * 12 + 8, le); return 1; } if ((m & 0xFF00) !== 0xFF00) return 1; p += 2 + v.getUint16(p + 2); } return 1;
}
var selfTurn = null; function turns(cb) { if (selfTurn !== null) return cb(selfTurn); var i = new Image(); i.onload = function () { selfTurn = i.width === 1; cb(selfTurn); }; i.onerror = function () { cb(true); }; i.src = 'data:image/jpeg;base64,/9j/4QAiRXhpZgAATU0AKgAAAAgAAQESAAMAAAABAAYAAAAAAAD/2wCEAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAf/AABEIAAEAAgMBEQACEQEDEQH/xABKAAEAAAAAAAAAAAAAAAAAAAALEAEAAAAAAAAAAAAAAAAAAAAAAQEAAAAAAAAAAAAAAAAAAAAAEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/8H//2Q=='; }
JOBS.frame = (function () {
  var L = [], k = -1, side = 0, T, mine = false, C, tw;
  function list(cb) { DB.all(function (a) { mine = a.length > 0; L = mine ? a : ART; cb && cb(); }); }
  function src(q) { return typeof q === 'string' ? q : q[0].length < 20 ? 'art/' + q[0] + '.jpg' : q; }
  function next(step) {
    clearTimeout(T); if (!L.length) return; k = (k + (step || 1) + L.length) % L.length; var q = L[k], u = src(q), im = new Image(), my = k;
    im.onload = function () { if (job !== 'frame' || my !== k) return; var p = D.querySelectorAll('.ph'), a = p[side], b = p[1 - side]; side = 1 - side; cls(b, 'z', 0); b.style.backgroundImage = 'url(' + u + ')'; b.offsetWidth; cls(b, 'z', 1); cls(b, 'on', 1); cls(a, 'on', 0); var c = $('#fcap'); c.innerHTML = ''; if (typeof q !== 'string') { el('b', '', q[1], c); el('span', '', q[2], c); } T = setTimeout(function () { next(1); }, 20000); };
    im.onerror = function () { T = setTimeout(function () { next(1); }, 4000); }; im.src = u;
  }
  function time() { $('#ftime').textContent = clock(now()); }
  function shrink(f, cb) {
    var r = new FileReader(); r.onerror = function () { cb(null); }; r.onload = function () { var t = 1; try { t = turnOf(r.result); } catch (e) {} turns(function (self) { if (self) t = 1; var u = (W.URL || W.webkitURL).createObjectURL(f), i = new Image(); i.onerror = function () { cb(null); }; i.onload = function () {
      var m = Math.min(1, 2048 / Math.max(i.width, i.height)), w = Math.round(i.width * m), h = Math.round(i.height * m), c = D.createElement('canvas'), x, s = t > 4; c.width = s ? h : w; c.height = s ? w : h; x = c.getContext('2d'); if (t === 3) { x.translate(w, h); x.rotate(Math.PI); } else if (t === 6) { x.translate(h, 0); x.rotate(Math.PI / 2); } else if (t === 8) { x.translate(0, w); x.rotate(-Math.PI / 2); } x.drawImage(i, 0, 0, w, h); var o = null; try { o = c.toDataURL('image/jpeg', .84); } catch (e) {} (W.URL || W.webkitURL).revokeObjectURL(u); c.width = c.height = 1; cb(o); }; i.src = u; }); }; r.readAsArrayBuffer(f);
  }
  on($('#files'), 'change', function () { var f = [].slice.call(this.files), n = 0, all = f.length, me = this; if (!all) return; toast('Adding ' + all + (all === 1 ? ' photo' : ' photos')); (function one() { if (!f.length) { me.value = ''; list(function () { k = L.length - n - 1; next(1); toast(n + (n === 1 ? ' photo is' : ' photos are') + ' in the frame'); }); return; } shrink(f.shift(), function (d) { if (d) { n++; DB.add(d); } setTimeout(one, 30); }); })(); });
  return { start: function () { time(); clearInterval(C); C = setInterval(time, 5000); list(function () { k = -1; next(1); }); }, stop: function () { clearTimeout(T); clearInterval(C); }, next: next, options: function () { var o = [['Add photos', function () { $('#files').click(); }], ['Next', function () { next(1); }]]; if (mine) o.push(['Remove my photos', function () { if (!tw) { tw = 1; toast('Tap again to remove them from this frame'); setTimeout(function () { tw = 0; }, 4000); return; } tw = 0; DB.clear(function () { list(function () { k = -1; next(1); }); }); }]); return o; }, note: 'Your photos stay on this device. Paintings: The Art Institute of Chicago, public domain.' };
})(); tapBar('#frame');

/* ---- weather: MET Norway, one short sentence instead of a chart */
JOBS.weather = (function () {
  var P = load('place', null), F = load('F', null), R = load('wx', null), T, A, sky = $('#sky'), S = null, drops = [], raf;
  function isF() { return F === null ? (P ? P.f : US) : F; } function deg(c) { return Math.round(isF() ? c * 9 / 5 + 32 : c) + '°'; }
  function kind(s) { s = s || ''; return /thunder/.test(s) ? 'storm' : /snow|sleet/.test(s) ? 'snow' : /rain/.test(s) ? 'rain' : /fog/.test(s) ? 'fog' : /partly|fair/.test(s) ? (/night/.test(s) ? 'partn' : 'part') : /clear/.test(s) ? (/night/.test(s) ? 'moon' : 'sun') : 'cloud'; }
  function icon(k) { return '<svg viewBox="0 0 48 48"><use xlink:href="#w-' + k + '" href="#w-' + k + '"></use></svg>'; }
  function hours() { var a = [], t0 = now().getTime() - 3600000, i, q, n; if (!R) return a; for (i = 0; i < R.h.length; i++) { q = R.h[i]; if (q[0] >= t0) a.push({ d: new Date(q[0]), c: q[1], w: q[2], k: kind(q[3]), mm: q[4], night: /night/.test(q[3]) }); } return a; }
  function wet(q) { return (q.k === 'rain' || q.k === 'snow' || q.k === 'storm') && q.mm >= .1; }
  function say(a) {                                                      /* the whole point: what do I do now? */
    var n = Math.min(a.length, 13), i, j, late = now().getHours() >= 19, when = late ? 'tonight' : 'today', x, y = [], lo = 99, hi = -99, wind = 0; if (!n) return ['No weather right now.', ''];
    for (i = 0; i < n; i++) { lo = Math.min(lo, a[i].c); hi = Math.max(hi, a[i].c); wind = Math.max(wind, a[i].w); }
    if (wet(a[0])) { for (i = 1; i < n; i++) if (!wet(a[i]) && (i + 1 >= n || !wet(a[i + 1]))) break; x = a[0].k === 'snow' ? 'It’s snowing' : 'Take an umbrella. It’s raining'; x += i < n ? ' until ' + about(a[i].d) + '.' : late ? ' all night.' : ' all day.'; }
    else { for (i = 1; i < n; i++) if (wet(a[i])) break; if (i < n) { x = a[i].k === 'snow' ? 'Snow from ' + about(a[i].d) + '. Leave early.' : a[i].k === 'storm' ? 'Take an umbrella. A storm comes at ' + about(a[i].d) + '.' : 'Take an umbrella. Rain from ' + about(a[i].d) + '.'; } else x = 'No umbrella ' + when + '.'; }
    if (a[0].c < 5 || lo < 2) y.push('Wear a warm coat.'); else if (hi > 30) y.push('It gets hot. Drink enough water.'); if (wind > 11) y.push('It’s windy. Hold on to your hat.'); y.push('From ' + deg(lo) + ' to ' + deg(hi) + ' in the next 12 hours.'); return [x, y.join(' ')];
  }
  function show() {
    var a = hours(), q = a[0], s, b, i, h = $('#whours'); $('#wplace').textContent = P ? P.n : ''; cls($('#wask'), 'on', !P); if (!P) return; if (!q) { $('#wdeg').textContent = ''; $('#wsay').textContent = R ? 'No connection right now.' : 'One moment…'; $('#walso').textContent = ''; h.style.display = 'none'; paint('cloud', false); return; }
    h.style.display = 'flex'; $('#wdeg').textContent = deg(q.c); s = say(a); $('#wsay').textContent = s[0]; $('#walso').textContent = s[1]; b = ''; for (i = 0; i < 8 && a[i * 2]; i++) { s = a[i * 2]; b += '<div>' + (i ? hour(s.d) : 'Now') + icon(s.k) + '<b>' + deg(s.c) + '</b></div>'; } h.innerHTML = b; paint(q.k, q.night || q.k === 'moon' || q.k === 'partn');
  }
  function get(force) {
    if (!P) return; if (!force && R && R.p === P.n && now().getTime() < R.x) return; var r = new XMLHttpRequest(), u = 'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=' + (+P.a).toFixed(2) + '&lon=' + (+P.o).toFixed(2);
    r.open('GET', u); r.timeout = 20000; r.onload = function () { if (r.status !== 200 && r.status !== 203) return fail(); var j, o = [], i, t, z, e; try { j = JSON.parse(r.responseText).properties.timeseries; } catch (e1) { return fail(); } for (i = 0; i < j.length && o.length < 60; i++) { t = j[i].data; z = t.next_1_hours; if (!z) continue; o.push([new Date(j[i].time).getTime(), t.instant.details.air_temperature, t.instant.details.wind_speed || 0, z.summary.symbol_code, z.details ? z.details.precipitation_amount || 0 : 0]); } e = new Date(r.getResponseHeader('Expires') || 0).getTime(); R = { p: P.n, h: o, x: Math.max(e || 0, now().getTime() + 1800000) }; save('wx', R); if (job === 'weather') show(); }; r.onerror = r.ontimeout = fail; r.send();
    function fail() { if (!R || R.p !== P.n) { $('#wsay').textContent = /OS (9|10|11)_/.test(navigator.userAgent) ? 'This iPad is too old for the weather service. The other four jobs work.' : 'No connection right now.'; } }
  }
  /* the sky behind it */
  function paint(k, night) {
    S = { k: k, n: night }; var w = sky.width = Math.round(W.innerWidth), h = sky.height = Math.round(W.innerHeight), i; drops = []; if (k === 'rain' || k === 'storm') for (i = 0; i < 110; i++) drops.push([Math.random() * w * 1.2, Math.random() * h, .6 + Math.random() * .7]); if (k === 'snow') for (i = 0; i < 90; i++) drops.push([Math.random() * w, Math.random() * h, .5 + Math.random()]); if (night && /moon|partn/.test(k)) for (i = 0; i < 90; i++) drops.push([Math.random() * w, Math.random() * h * .7, Math.random()]); still = back(w, h); frame(0);
  }
  var still; function puff(x, X, Y, s, top, low, al) {               /* one cloud: drawn solid on its own sheet, shaded, then laid on the sky */
    var c = D.createElement('canvas'), q, g, i, b = [[0, 0, 1], [-1, .22, .74], [1, .20, .80], [-1.85, .50, .46], [1.92, .48, .50], [.42, -.40, .74]]; c.width = Math.ceil(5.2 * s); c.height = Math.ceil(2.8 * s); q = c.getContext('2d'); q.translate(2.6 * s, 1.5 * s); q.fillStyle = '#fff'; for (i = 0; i < b.length; i++) { q.beginPath(); q.arc(b[i][0] * s, b[i][1] * s, b[i][2] * s, 0, 7); q.fill(); } q.fillRect(-1.85 * s, .30 * s, 3.77 * s, .68 * s); q.clearRect(-2.6 * s, .97 * s, 5.2 * s, s); q.globalCompositeOperation = 'source-atop'; g = q.createLinearGradient(0, -1.1 * s, 0, s); g.addColorStop(0, top); g.addColorStop(1, low); q.fillStyle = g; q.fillRect(-2.6 * s, -1.5 * s, 5.2 * s, 2.8 * s); x.save(); x.globalAlpha = al; x.shadowColor = 'rgba(8,24,56,.20)'; x.shadowBlur = s * .5; x.shadowOffsetY = s * .16; x.drawImage(c, X - 2.6 * s, Y - 1.5 * s); x.restore(); }
  function back(w, h) {
    var c = D.createElement('canvas'), x, g, k = S.k, n = S.n, C = n ? (k === 'moon' || k === 'partn' ? ['#070b24', '#27356e'] : ['#0c1426', '#2c3a55']) : k === 'sun' || k === 'part' ? ['#1f6fdc', '#8fcaff'] : k === 'rain' || k === 'storm' ? ['#30435f', '#7288a5'] : k === 'snow' ? ['#6d85a8', '#c9d6e6'] : ['#5b7699', '#a9bdd4'], m = Math.max(w, h); c.width = w; c.height = h; x = c.getContext('2d'); g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    var tall = h > w, X = w * (tall ? .76 : .80), Y = h * (tall ? .13 : .19), r = m * (tall ? .060 : .072); if (k === 'sun' || k === 'part') { g = x.createRadialGradient(X, Y, r * .5, X, Y, r * 5.5); g.addColorStop(0, 'rgba(255,226,120,.85)'); g.addColorStop(.25, 'rgba(255,214,110,.32)'); g.addColorStop(1, 'rgba(255,214,110,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffdf6b'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); } if (k === 'moon' || k === 'partn') { x.fillStyle = '#f1ecd8'; x.beginPath(); x.arc(X, Y, r * .8, 0, 7); x.fill(); x.fillStyle = 'rgba(120,120,150,.22)'; x.beginPath(); x.arc(X - r * .2, Y - r * .1, r * .18, 0, 7); x.arc(X + r * .25, Y + r * .28, r * .12, 0, 7); x.fill(); }
    if (k !== 'sun' && k !== 'moon') { var d = n ? ['#6d7ea6', '#3c4a6e'] : k === 'rain' || k === 'storm' ? ['#a9b8cc', '#6a7d98'] : ['#ffffff', '#d5e2f1'], u = m * (tall ? .046 : .054); if (k === 'part' || k === 'partn') puff(x, X + u * .9, Y + r * .95, u, d[0], d[1], .97); else { puff(x, w * (tall ? .36 : .56), h * (tall ? .045 : .075), u * .82, d[0], d[1], .62); puff(x, w * (tall ? .92 : .93), h * (tall ? .065 : .10), u * .95, d[0], d[1], .75); puff(x, X - u * .2, Y + u * .3, u * 1.15, d[0], d[1], .96); } } if (k === 'fog') { x.fillStyle = 'rgba(235,240,248,.24)'; for (var i = 0; i < 7; i++) x.fillRect(0, h * (.2 + i * .11), w, h * .05); } return c;
  }
  function frame(dt) {
    var x = sky.getContext('2d'), w = sky.width, h = sky.height, i, q, k = S.k; x.drawImage(still, 0, 0); if (k === 'rain' || k === 'storm') { x.strokeStyle = 'rgba(210,230,255,.50)'; x.lineWidth = Math.max(1.5, w / 700); x.beginPath(); for (i = 0; i < drops.length; i++) { q = drops[i]; q[1] += dt * h * 1.5 * q[2]; q[0] -= dt * h * .22 * q[2]; if (q[1] > h) { q[1] = -30; q[0] = Math.random() * w * 1.25; } x.moveTo(q[0], q[1]); x.lineTo(q[0] + h * .006 * q[2], q[1] - h * .040 * q[2]); } x.stroke(); }
    else if (k === 'snow') { x.fillStyle = 'rgba(255,255,255,.9)'; for (i = 0; i < drops.length; i++) { q = drops[i]; q[1] += dt * h * .11 * q[2]; q[0] += Math.sin(q[1] / 40 + i) * .35; if (q[1] > h) { q[1] = -8; q[0] = Math.random() * w; } x.beginPath(); x.arc(q[0], q[1], h * .0052 * q[2] + 1, 0, 7); x.fill(); } } else if (S.n && drops.length) { x.fillStyle = '#fff'; for (i = 0; i < drops.length; i++) { q = drops[i]; x.globalAlpha = .25 + .6 * q[2] * (.6 + .4 * Math.sin((W.__st || Date.now()) / 900 + i * 7)); x.fillRect(q[0], q[1], 2, 2); } x.globalAlpha = 1; }
  }
  function anim() { clearInterval(A); A = setInterval(function () { if (drops.length && S) frame(.040); }, 40); }
  /* where */
  var Q = $('#wq'), wt; function plain(s) { s = s.toLowerCase(); try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) {} return s.replace(/[^a-z0-9 ]/g, ''); }
  function find() { var l = $('#wlist'), v = plain(Q.value), i, n = 0, C = W.CITIES, x, y; l.innerHTML = ''; if (v.length < 2) return; if (!C) { if (!D.getElementById('cj')) { var s = D.createElement('script'); s.id = 'cj'; s.src = 'cities.js'; s.onload = function () { W.CITIES = W.CITIES.split('\n'); find(); }; D.body.appendChild(s); } return; } if (typeof C === 'string') return; for (i = 0; i < C.length && n < 6; i++) { x = C[i]; if (plain(x.slice(0, 24)).indexOf(v) !== 0) continue; y = x.split('|'); n++; (function (y) { var r = y[1].length === 2 ? y[1] + ', USA' : y[1], b = el('button', '', y[0], l); el('span', '', '  ' + r, b); on(b, 'click', function () { set({ n: y[0], a: +y[2], o: +y[3], f: y[1].length === 2 }); }); })(y); } if (!n) el('p', '', 'I don’t know that place. Try the next bigger city.', l); }
  function set(p) { P = p; save('place', p); R = null; save('wx', null); Q.blur(); show(); get(true); } on(Q, 'input', function () { clearTimeout(wt); wt = setTimeout(find, 120); });
  on($('#wgps'), 'click', function () { if (!navigator.geolocation) return toast('This browser can’t do that. Type your city.'); toast('Looking…'); navigator.geolocation.getCurrentPosition(function (g) { set({ n: 'Here', a: g.coords.latitude, o: g.coords.longitude, f: US }); }, function () { toast('No location. Type your city.'); }, { timeout: 15000, maximumAge: 3600000 }); }); on($('#wask'), 'click', function (e) { e.stopPropagation(); }); on(W, 'resize', function () { if (job === 'weather' && S && !$('#wask').classList.contains('on')) show(); });
  return { start: function () { if (R && P && R.p !== P.n) R = null; show(); get(); anim(); clearInterval(T); T = setInterval(function () { show(); get(); }, 60000); }, stop: function () { clearInterval(T); clearInterval(A); }, say: say, kind: kind, show: show, frame: frame, put: function (p, r) { P = p; R = r; show(); }, options: function () { return P ? [[isF() ? 'Show °C' : 'Show °F', function () { F = !isF(); save('F', F); show(); }], ['Other place', function () { P = null; show(); Q.value = ''; $('#wlist').innerHTML = ''; }, false]] : []; }, note: 'Weather: MET Norway (CC BY 4.0). Cities: GeoNames.' };
})(); tapBar('#weather');

/* ---- kitchen: three timers and a list */
JOBS.kitchen = (function () {
  var N = ['Pasta', 'Oven', 'Eggs'], COL = ['#ff5a1f', '#ffc53d', '#4fd08a'], T = load('timers', null) || [{ s: 540 }, { s: 1500 }, { s: 420 }], I = load('items', []), tick, ringing; if (T.length !== 3) T = [{ s: 540 }, { s: 1500 }, { s: 420 }];
  var C = 2 * Math.PI * 44, B = []; function left(q) { return q.end ? Math.max(0, (q.end - now().getTime()) / 1000) : q.left != null ? q.left : q.s; } function txt(s) { s = Math.ceil(s); return s >= 3600 ? Math.floor(s / 3600) + ':' + two(Math.floor(s % 3600 / 60)) + ':' + two(s % 60) : Math.floor(s / 60) + ':' + two(s % 60); } function keep() { save('timers', T); }
  (function () { for (var i = 0; i < 3; i++) (function (i) {
    var d = el('div', 'timer', null, $('#timers')), nm = el('button', 'nm', T[i].n || N[i], d), r = el('button', 'ring', null, d); nm.style.color = COL[i]; r.innerHTML = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="rgba(255,255,255,.035)" stroke="rgba(255,255,255,.12)" stroke-width="7"/><circle class="go" cx="50" cy="50" r="44" fill="none" stroke="' + COL[i] + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + C + '" transform="rotate(-90 50 50)"/></svg><span></span><em></em>'; var k = el('div', 'keys', null, d), a = [['−1', -60], ['+1', 60], ['+5', 300]];
    for (var j = 0; j < 3; j++) (function (q) { on(el('button', '', q[0], k), 'click', function () { add(i, q[1]); }); })(a[j]); B[i] = { d: d, t: r.querySelector('span'), e: r.querySelector('em'), c: r.querySelector('.go'), nm: nm }; on(r, 'click', function () { tap(i); }); on(nm, 'click', function () { var v = W.prompt('What is it for?', T[i].n || N[i]); if (v) { T[i].n = v.slice(0, 14); nm.textContent = T[i].n; keep(); } });
  })(i); })();
  function add(i, s) { var q = T[i]; if (q.done) return tap(i); if (q.end) { q.end = Math.max(now().getTime() + 1000, q.end + s * 1000); q.s = Math.max(60, q.s + s); } else if (q.left != null) { q.left = Math.max(1, q.left + s); q.s = Math.max(q.left, q.s + s); } else q.s = Math.max(60, Math.min(36000, q.s + s)); keep(); draw(); }
  function tap(i) { var q = T[i]; if (q.done) { q.done = false; q.end = null; q.left = null; } else if (q.end) { q.left = left(q); q.end = null; } else { q.end = now().getTime() + left(q) * 1000; q.left = null; beep(660, 0, .12, .25); } keep(); draw(); }
  function draw() { var any = false; for (var i = 0; i < 3; i++) { var q = T[i], l = left(q), b = B[i]; if (q.end && l <= 0) { q.end = null; q.done = true; keep(); } any = any || q.done; b.t.textContent = q.done ? 'Done!' : txt(l); b.e.textContent = q.done ? 'tap to stop' : q.end ? 'tap to pause' : q.left != null ? 'tap to go on' : 'tap to start'; b.c.style.strokeDashoffset = q.done ? 0 : C * (1 - Math.min(1, l / q.s)); cls(b.d, 'run', q.end); cls(b.d, 'done', q.done); } if (any && now().getTime() - (ringing || 0) > 1600) { ringing = now().getTime(); chime(); } }
  function list() { var u = $('#litems'), i, x = 0; u.innerHTML = ''; for (i = 0; i < I.length; i++) (function (i) { var l = el('li', I[i].x ? 'x' : '', I[i].t, u); if (I[i].x) x++; on(l, 'click', function () { I[i].x = !I[i].x; save('items', I); list(); }); })(i); $('#lclear').style.display = x ? 'block' : 'none'; }
  on($('#lform'), 'submit', function (e) { e.preventDefault(); var q = $('#lq'), v = q.value.replace(/^\s+|\s+$/g, ''); if (!v) return q.blur(); I.unshift({ t: v }); save('items', I); q.value = ''; list(); }); on($('#lclear'), 'click', function () { I = I.filter(function (q) { return !q.x; }); save('items', I); list(); });
  return { start: function () { draw(); list(); clearInterval(tick); tick = setInterval(draw, 200); }, stop: function () { }, draw: draw, put: function (t, i) { T = t; I = i; draw(); list(); for (var j = 0; j < 3; j++) B[j].nm.textContent = T[j].n || N[j]; }, options: function () { return [['Reset timers', function () { for (var i = 0; i < 3; i++) { T[i].end = null; T[i].left = null; T[i].done = false; } keep(); draw(); }]]; }, note: 'Tap a name to change it. Turn the sound of the iPad up.' };
})();
setInterval(function () { if (job && job !== 'kitchen') JOBS.kitchen.draw(); }, 1000);

/* ---- door sign: tap for the next one */
JOBS.door = (function () {
  var IC = { door: '<path fill="#fff" d="M28 88V16a6 6 0 0 1 6-6h32a6 6 0 0 1 6 6v72z"/><circle cx="62" cy="51" r="4" fill="#1f9d57"/><path stroke="#fff" stroke-width="7" stroke-linecap="round" d="M16 88h68"/>', call: '<path fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" d="M20 58V48a30 30 0 0 1 60 0v10"/><rect x="12" y="52" width="17" height="28" rx="8" fill="#fff"/><rect x="71" y="52" width="17" height="28" rx="8" fill="#fff"/><path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" d="M79 80c0 8-8 11-20 11"/>', rec: '<circle cx="50" cy="50" r="38" fill="none" stroke="#fff" stroke-width="7"/><circle cx="50" cy="50" r="22" fill="#fff"/>', zzz: '<path fill="#fff" d="M66 14a38 38 0 1 0 22 54A32 32 0 0 1 66 14z"/>', stop: '<circle cx="50" cy="50" r="40" fill="#fff"/><rect x="24" y="43" width="52" height="14" rx="4" fill="#6b3fd6"/>', own: '<rect x="10" y="20" width="80" height="52" rx="12" fill="#fff"/><path fill="#fff" d="M30 70l-4 18 20-18z"/>' };
  var L = [['Come in', '#1f9d57', 'door', 'The door is open'], ['On a call', '#d8322b', 'call', 'Please don’t knock'], ['Recording', '#b3122a', 'rec', 'Quiet, please'], ['Do not disturb', '#6b3fd6', 'stop', 'Unless it’s on fire'], ['Sleeping', '#1c2f63', 'zzz', 'Shhh']], own = load('own', null), k = load('sign', 0); if (own) L.push([own, '#d95b00', 'own', '']);
  function show() { k = (k + L.length) % L.length; var q = L[k], t = $('#dtxt'); $('#door').style.backgroundColor = q[1]; $('#dicon').innerHTML = IC[q[2]]; t.textContent = q[0]; cls(t, 'long', q[0].length > 11); $('#dsub').textContent = q[3]; save('sign', k); }
  on($('#door'), 'click', function () { if ($('#bar').classList.contains('on')) return bar(false); k++; show(); });
  function mine() { cls($('#own'), 'on', 1); $('#oq').value = own || ''; $('#oq').focus(); } function set(e) { if (e) e.preventDefault(); var v = $('#oq').value.replace(/^\s+|\s+$/g, ''); $('#oq').blur(); cls($('#own'), 'on', 0); if (!v) return; if (L.length > 5) L.pop(); own = v; save('own', v); L.push([v, '#d95b00', 'own', '']); k = L.length - 1; show(); } on($('#ook'), 'click', set); on($('#oform'), 'submit', set); on($('#own'), 'click', function (e) { if (e.target === this) cls(this, 'on', 0); });
  return { start: show, put: function (n) { k = n; show(); }, options: function () { return [['Your own sign', mine, false]]; }, note: 'Tap the sign to change it.' };
})();

/* ---- go */
W.JOB = { go: go, jobs: JOBS, bar: bar }; mini(); setInterval(mini, 5000); on(D, 'visibilitychange', function () { if (!D.hidden && job) { awake(); JOBS[job].start(); } });
on(D, 'gesturestart', function (e) { e.preventDefault(); }); var first = load('job', null), hash = location.hash.slice(1); if (JOBS[hash]) first = hash; if (first && JOBS[first]) go(first);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
