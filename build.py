#!/usr/bin/env python3
"""Makes the pages of expatrocious.github.io out of content/guides.json (python3 build.py). No other tools needed.
Every guide has a page of its own (guides/<id>/). The front page lists them. Old links like /#old-tablet keep working."""
import html, json, re, sys
from pathlib import Path
R = Path(__file__).resolve().parent; URL = 'https://expatrocious.github.io/'
D = json.loads((R / 'content/guides.json').read_text()); G = D['guides']; K = {k['id']: k for k in D['kinds']}
e = html.escape; plain = lambda s: html.unescape(re.sub(r'<[^>]+>', '', s))
PROMISE = 'I give AI one everyday problem at a time. You get the fix for free.'
SOCIAL = [('Instagram', 'https://www.instagram.com/expatrocious'), ('YouTube', 'https://www.youtube.com/@expatrociousai'), ('TikTok', 'https://www.tiktok.com/@expatrocious'), ('Facebook', 'https://www.facebook.com/expatrocious'), ('X', 'https://x.com/Expatrocious'), ('Threads', 'https://www.threads.com/@expatrocious'), ('Reddit', 'https://www.reddit.com/user/Expatrociousai/'), ('GitHub', 'https://github.com/Expatrocious')]
SHOWN = [g for g in G if not g.get('hold')]                 # "hold": true = the page is online and every link to it works, but nothing points to it yet (video not out)
old = {}
for g in G:
    for i in [g['id'], *g.get('also', [])]: old[i] = f"guides/{g['id']}/"
old['stack'] = 'stack/'; IDS = [g['id'] for g in G]; assert len(IDS) == len(set(IDS))

def page(path, title, desc, body, up='', image='assets/tiger.png', data=None, script='', robots=''):
    url = URL + (path[:-10] if path.endswith('index.html') else path)
    ld = f'\n<script type="application/ld+json">{json.dumps(data, ensure_ascii=False).replace("</", "<\\/")}</script>' if data else ''
    t = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">{f'{chr(10)}<meta name="robots" content="{robots}">' if robots else ''}
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:url" content="{url}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{URL}{image}"><meta name="twitter:card" content="{'summary_large_image' if '/share' in image else 'summary'}">
<meta name="theme-color" content="#0b0b0c"><meta name="kit-form-id" content="10281290">
<link rel="icon" href="{up}assets/tiger.png"><link rel="preload" href="{up}assets/manrope.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="{up}assets/site.css">{ld}
</head>
<body>
<div class="wrap">
<header class="bar"><a class="me" href="{up or './'}"><img src="{up}assets/tiger.png" alt="" width="34" height="34">Expatrocious</a><nav aria-label="Main"><a href="{up or './'}#guides">Guides</a><a href="{up}stack/">My setup</a></nav></header>
{body}
<footer><p class="own">Own your tech. Stop renting it.</p><div class="social">{''.join(f'<a href="{u}">{n}</a>' for n, u in SOCIAL)}</div><p>Everything here runs at my own desk. No ads, no tracking, no links that pay me. If that changes, it will say so here.</p></footer>
</div>{script}
<script src="{up}assets/site.js"></script>
</body>
</html>
'''
    f = R / path; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(t); return url

def letter(): return '''<section class="letter" id="vault"><h2>Get the next fix by email</h2><p class="dim">When something new works, you get the message to copy and the steps. My full setup guides come right away.</p><form id="letter-form" method="post" hidden><input type="email" name="email_address" placeholder="you@example.com" aria-label="Your email address" autocomplete="email" required><button class="btn">Send it to me</button></form><p class="small dim">Your address is only used for this email. One click and you are out.</p></section>'''
has = lambda g: (R / f"assets/covers/{g['id']}.webp").exists()
yt = lambda g: f"https://youtube.com/shorts/{g['video']}"
def watch(g, up): return f'''<a class="watch" href="{yt(g)}">{f'<img src="{up}assets/covers/{g["id"]}.webp" alt="" width="84" height="112" loading="lazy">' if has(g) else '<svg class="play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>'}<div><b>Watch how it went</b><span class="dim">The video on YouTube, about a minute</span></div></a>'''     # only once the video is out
def item(g, up=''): return f'''<a class="item" id="{g['id']}" href="{up}guides/{g['id']}/" data-find="{e((g['title'] + ' ' + g['line'] + ' ' + plain(g['lead']) + ' ' + g['need'] + ' ' + K[g['kind']]['name'] + ' ' + ' '.join(n for n, _ in g['links']) + ' ' + ' '.join(g.get('seen', [])) + ' ' + g.get('words', '')).lower())}"><div><b>{e(g['title'])}</b><span>{e(g['line'])}</span></div></a>'''

urls = []
# ---- front page
for g in SHOWN: assert g['ep'] < 27 or (g.get('seen') and g.get('words') and g.get('out') and g.get('name')), g['id'] + ': people look for what they saw. It needs seen (title of the video), words (what they comment), out (day) and name (guides.json, README)'
# the videos people come from, with the cover they saw: the newest first, then the most watched one ("top"), then by day ("out")
VID = sorted((g for g in SHOWN if g.get('out') and has(g)), key=lambda g: (g['out'], g['ep']), reverse=True); new = max(VID, key=lambda g: (g['out'], g.get('video', '') != '', g['ep'])); VID = ([new] + [g for g in VID if g.get('top') and g is not new] + [g for g in VID if not g.get('top') and g is not new])[:9]
vid = lambda g: f'<a class="vid" href="guides/{g["id"]}/"><img src="assets/covers/{g["id"]}.webp" alt="" width="132" height="176"><b>{e(g["name"])}</b></a>'
front = f'''<main>
<h1>I give AI one everyday problem at a time. <em>You get the fix for free.</em></h1>
<p class="lead">I try it on my own things first. Every guide has the message to copy and the steps, in plain English.</p>
<section class="from" aria-label="From the videos"><h2>Which video did you see?</h2><div class="vids">{''.join(vid(g) for g in VID)}</div></section>
<form class="find" role="search" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg><input id="q" type="search" placeholder="Search: iPod, tablet, storage" aria-label="Search the guides" autocomplete="off"></form>
<nav class="kinds" aria-label="Topics">{''.join(f'<a href="#{k["id"]}">{k["name"]}</a>' for k in D['kinds'] if any(g['kind'] == k['id'] for g in SHOWN))}</nav>
<p class="none dim" hidden>Nothing with that word yet. Write it under the newest video, it could be the next one. These are all the guides:</p>
<div id="guides">
{''.join(f"""<section class="group"><h2 id="{k['id']}">{k['name']}</h2><p class="dim">{k['line']}</p><div class="list">{''.join(item(g) for g in sorted((g for g in SHOWN if g['kind'] == k['id']), key=lambda g: -g['ep']))}</div></section>
""" for k in D['kinds'] if any(g['kind'] == k['id'] for g in SHOWN))}</div>
{letter()}
</main>'''
extra = f"\n<script>window.OLD_LINKS = {json.dumps(old)};</script>"
urls.append(page('index.html', 'Expatrocious: everyday problems, fixed with AI', PROMISE + ' Old tablets, monthly bills, private photos, fake calls: every guide has the message to copy and the steps.', front, script=extra, data={'@context': 'https://schema.org', '@type': 'WebSite', 'name': 'Expatrocious', 'url': URL, 'description': PROMISE}))
# ---- one page per guide
for g in G:
    up = '../../'; k = K[g['kind']]; more = [x for x in SHOWN if x['kind'] == g['kind'] and x is not g]; more = sorted(more, key=lambda x: -x['ep'])[:2] or [x for x in SHOWN if x is not g][:2]
    bubble = lambda m: (f"<p class=\"label\">{e(m['label'])}</p>" if m['label'] else '') + f"<div class=\"msg\"><p>{e(m['text'])}</p><button class=\"btn\" type=\"button\" data-copy hidden>Copy</button></div>"
    msgs = ''.join(bubble(m) for m in g['messages'] if not m.get('step') and not (g.get('own') and m.get('top'))); first = ''.join(bubble(m) for m in g['messages'] if g.get('own') and m.get('top'))      # "top": a message that stays above the steps although the page has an "own" part
    hint = '<p class="small dim">Paste it into Claude or ChatGPT and fill in what stands in [brackets].</p>'
    by = [x for x in dict.fromkeys(re.findall(r'<span><b>([^<]+)</b>', ' '.join(g['steps']))) if x != 'Others']; pick = '<div class="pick" hidden role="group" aria-label="' + ('Your choice' if g.get('pick') else 'Your brand') + '"><p class="label">' + e(g.get('pick', 'Which one do you have?')) + '</p>' + ''.join(f'<button type="button" aria-pressed="false">{e(x)}</button>' for x in by) + '</div>\n' if by else ''      # steps with paths per brand: <span class="by"><span><b>Brand</b> path</span>...</span>
    b = f'''<main><article>
<a class="up" href="{up}#guides"><i>‹</i>All guides</a>
<p class="tag" style="margin:14px 0 0">{k['name']}</p>
<h1>{e(g['title'])}</h1>
<p class="lead">{g['lead']}</p>
{f'<p><a class="btn wide" href="{g["open"][1]}">{e(g["open"][0])}</a></p>' if g.get('open') else ''}
<dl class="facts"><div><dt>Time</dt><dd>{e(g['time'])}</dd></div><div><dt>Cost</dt><dd>{e(g['cost'])}</dd></div><div><dt>You need</dt><dd>{e(g['need'])}</dd></div></dl>
{msgs if not g.get('own') else first}{hint if '[' in (first if g.get('own') else msgs) else ''}
<h2>{e(g.get('steps_title', 'The steps'))}</h2>
{pick}<ol class="steps">{''.join(f"<li>{s}{''.join(bubble(m) for m in g['messages'] if m.get('step') == i + 1)}</li>" for i, s in enumerate(g['steps']))}</ol>
{f'<h2>{e(g.get("shots_title", "How it looks"))}</h2><div class="shots">' + ''.join(f'<figure><img src="{up}assets/real/{n}.webp" alt="{e(alt)}" width="1100" height="654" loading="lazy"><figcaption class="small dim">{e(t)}</figcaption></figure>' for n, alt, t in g["shots"]) + '</div>' if g.get('shots') else ''}
{f'<h2>{e(g.get("own_title", "Build your own version"))}</h2><p>{g["own"]}</p>{msgs}{hint if "[" in msgs else ""}' if g.get('own') else ''}
{'<h2>Good to know</h2><div class="good">' + ''.join(f'<p>{x}</p>' for x in g['good']) + '</div>' if g['good'] else ''}
{watch(g, up) if g.get('video') else ''}
{'<h2>Links</h2><p>' + ' · '.join(f'<a href="{u}">{e(n)}</a>' for n, u in g['links']) + '</p>' if g['links'] else ''}
<h2>{'More to ' + k['name'].lower().replace(' it', '') if g['kind'] != 'learn' else 'More to understand'}</h2><div class="list">{''.join(item(x, up).replace(f'id="{x["id"]}" ', '') for x in more)}</div>
</article>
{letter()}
</main>'''
    urls.append(page(f"guides/{g['id']}/index.html", f"{g['title']} | Expatrocious", plain(g['line'] + ' ' + g['lead'])[:300], b, up=up, image=f"assets/share/{g['id']}.jpg" if (R / f"assets/share/{g['id']}.jpg").exists() else f"assets/covers/{g['id']}.webp" if has(g) else 'assets/tiger.png', data={'@context': 'https://schema.org', '@type': 'HowTo', 'name': g['title'], 'description': plain(g['lead']), 'step': [{'@type': 'HowToStep', 'position': i + 1, 'text': plain(s)} for i, s in enumerate(g['steps'])]}, robots='noindex' if g.get('hold') else ''))
    if g.get('hold'): urls.pop()
# ---- what runs on my old device? (data: tools/devices.py)
V = json.loads((R / 'content/devices.json').read_text()); DV = V['devices']; day = __import__('datetime').date.fromisoformat(V['read']).strftime('%B %-d, %Y'); ap = [d for d in DV if d['a'] == 'o']
hid = any(g['id'] == 'old-ipad' and g.get('hold') for g in G)
urls.append(page('old-device/index.html', 'What runs on my old device? | Expatrocious', 'Type in your old iPad, iPhone, tablet or phone and see whether it can get a new system today, and what does not work yet.', f'''<main><article>
<a class="up" href="../"><i>‹</i>Start</a>
<h1>What runs on my <em>old device?</em></h1>
<p class="lead">Type in its name. You see whether it can get a new system today, and what doesn’t work yet.</p>
<form class="find" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg><input id="dev" type="search" placeholder="iPad mini 2, Galaxy S9, Pixel 3" aria-label="Your device" autocomplete="off" autocapitalize="off" spellcheck="false"></form>
<p class="small dim" id="hint">You can also type the model number from the back, for example A1489.</p>
<div id="found" class="devs" aria-live="polite"></div>
<section id="other" hidden><h2>Not on these lists</h2><p>That doesn’t mean it is useless. Many devices have a system made by people at home, and AI can find it for you. Send this to Claude, ChatGPT or Gemini, the free versions are enough:</p><div class="msg"><p id="ask">My device is a [model]. Which systems run on it today? Show me your sources, tell me what would not work, and what I could lose.</p><button class="btn" type="button" data-copy hidden>Copy</button></div></section>
<h2>Without erasing anything</h2><p>There is always the safe way: ask AI for one web page with a big clock, the weather and your to-do list, and open it full screen in the browser of the old device. <a href="../guides/old-tablet/">Here is how I did mine</a>.</p>
<h2>Good to know</h2><div class="good"><p><b>iPad and iPhone:</b> Apple’s system stays, it only gets less room. You need a Mac or a Linux computer and a cable, and after every restart you start the new system from that computer again.</p><p><b>Android:</b> the new system takes the place of the old one, and everything on the device is erased.</p><p>Make a backup first either way, and read the page of the project before you start. A mistake can leave a device unusable.</p><p>Where this comes from: {len(ap)} iPads, iPhones and iPods from <a href="https://orchardlinux.org/devices/">Orchard Linux</a> ({sum(d['s'] == 2 for d in ap)} confirmed, {sum(d['s'] == 1 for d in ap)} that should work), and {len(DV) - len(ap)} Android devices that <a href="https://wiki.lineageos.org/devices/">LineageOS</a> builds a current Android for. Read on {day}. I didn’t test them all myself.</p></div>
</article>{letter()}</main>''', up='../', script=f'\n<script>window.DEVICES = {json.dumps(DV, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")};</script>\n<script src="../assets/devices.js" defer></script>', robots='noindex' if hid else ''))
if hid: urls.pop()
# ---- my setup
S = json.loads((R / 'content/stack.json').read_text())
urls.append(page('stack/index.html', 'My setup | Expatrocious', 'What really runs at my desk: the computer, the drive, the AI and the free programs.', f'''<main><a class="up" href="../"><i>‹</i>Start</a><h1>My setup</h1><p class="lead">What really runs at my desk, all day. Nobody pays me for these links.</p><table>{''.join(f'<tr><td>{e(a)}</td><td>{b}</td></tr>' for a, b in S)}</table>{letter()}</main>''', up='../'))
# ---- the vault: what people get by email (not in search engines)
def long(name, title, desc, watch=''): page(f'vault/{name}.html', f'{title} | Expatrocious', desc, f'<main><article class="long"><a class="up" href="./"><i>‹</i>All setup guides</a>\n' + (R / f'content/{name}.html').read_text() + (f'<p class="btns"><a class="btn soft" href="{watch}">Watch how it went</a></p>' if watch else '') + '</article></main>', up='../', robots='noindex')
long('immich', 'Self-host Google Photos with Immich: my exact setup', 'The drive, the changes, private access from the phone, and the import of 13,500 photos.', 'https://youtube.com/shorts/4BgQgGmcMMo')
long('handoff-kit', 'Two AIs, one memory: the handoff kit', 'Three files that let a second AI pick up when the first one hits its limit.')
V = [('immich.html', 'Your photos at home', 'My exact setup with Immich: the drive, the changes, private access from the phone, and the one problem I had.'), ('handoff-kit.html', 'Two AIs, one memory', 'Three files that let a second AI continue when the first one hits its limit. With templates to copy.'), ('https://github.com/Expatrocious/browser-remote-desktop#readme', 'Your computer in your phone’s browser', 'A Linux computer on the iPhone, with sound and the whole keyboard.'), ('https://github.com/Expatrocious/libreduck#install', 'A private browser for Linux', 'LibreDuck, built on LibreWolf. One command installs it.')]
page('vault/index.html', 'My full setup guides | Expatrocious', 'The long versions, for people who subscribed.', '<main><h1>Thank you. Here are my <em>full setup guides.</em></h1><p class="lead">The long versions, with every setting that really runs at my desk. New ones arrive in your inbox.</p><div class="list">' + ''.join(f'<a class="item" href="{u}"><div><b>{e(t)}</b><span>{e(d)}</span></div></a>' for u, t, d in V) + '</div><p class="dim small" style="margin-top:26px">Stuck on a step? Write it under the video. The setups people ask for most become the next guides.</p></main>', up='../', robots='noindex')
page('thanks.html', 'Check your inbox | Expatrocious', 'One more step.', '<main><h1>Check your inbox and tap <em>Confirm.</em></h1><p class="lead">An email from Expatrocious is on its way, with the subject “Confirm to get your Stack &amp; Config Vault”. Tap the button in it, and my setup guides open right away.</p><h2>Not there?</h2><p class="dim">Give it a minute, then look under Promotions or Spam.</p><p class="btns" style="margin-top:22px"><a class="btn soft" href="./">Back to the guides</a></p></main>', robots='noindex')
page('numbers/index.html', 'Expatrocious Numbers | Expatrocious', 'A private tool that reads the numbers of my own TikTok account. Terms and privacy.', '''<main><article class="long"><h1>Expatrocious Numbers</h1><p class="lead">A small private tool. It reads the numbers of my own TikTok account, so I can see them next to my other platforms. Nobody else can sign in.</p>
<h2 id="terms">Terms of service</h2><p>This tool is only for the owner of the account @expatrocious. It only reads: it never posts, changes or deletes anything on TikTok. It comes without a guarantee, and it can be switched off at any time.</p>
<h2 id="privacy">Privacy policy</h2><p>The tool reads the account’s public profile, its number of followers, likes and videos, and for each public video the title, the day and the number of views, likes, comments and shares.</p><p>All of it is stored on one computer at my desk. It is not sold, not shared and not used for ads. The tool reads nothing about people who watch, comment or follow.</p><p>Access ends at once when it is removed in the TikTok app under “Security &amp; permissions”. The stored numbers can be deleted at any time. Questions: write to <a href="https://www.instagram.com/expatrocious">@expatrocious on Instagram</a>.</p><p class="small dim">December 29, 2026</p></article></main>''', up='../', robots='noindex')
page('404.html', 'Not here | Expatrocious', 'This page does not exist.', '''<main data-gone><h1>This page is not here.</h1><p class="lead">The guide you want probably is.</p><p><a class="btn" href="/">All guides</a></p></main>''', up='/', robots='noindex', script=extra)
# ---- short addresses to say and to type: /ipod, /tablet ("also" in guides.json)
for g in G:
    for a in g.get('also', []): f = R / a / 'index.html'; assert a not in ('assets', 'content', 'guides', 'job', 'map', 'old-device', 'stack', 'tools', 'vault', 'wheel') and (a != 'card' or not f.exists() or 'http-equiv' in f.read_text()), a; f.parent.mkdir(exist_ok=True); f.write_text(f'<!doctype html><meta charset="utf-8"><title>{e(g["title"])} | Expatrocious</title><meta name="robots" content="noindex"><link rel="canonical" href="{URL}guides/{g["id"]}/"><meta http-equiv="refresh" content="0; url=../guides/{g["id"]}/"><a href="../guides/{g["id"]}/">{e(g["title"])}</a>\n')
(R / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{u}</loc></url>\n' for u in [*urls, URL + 'map/', URL + 'card/']) + '</urlset>\n')
(R / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {URL}sitemap.xml\n')
assert has(new), 'The newest guide needs a cover: assets/covers/' + new['id'] + '.webp (480 x 640)'
print(len(urls), 'pages')
