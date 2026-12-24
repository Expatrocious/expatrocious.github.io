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
<meta property="og:type" content="website"><meta property="og:url" content="{url}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{URL}{image}"><meta name="twitter:card" content="summary">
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
def item(g, up=''): return f'''<a class="item" id="{g['id']}" href="{up}guides/{g['id']}/" data-find="{e((g['title'] + ' ' + g['line'] + ' ' + plain(g['lead']) + ' ' + g['need'] + ' ' + K[g['kind']]['name'] + ' ' + ' '.join(n for n, _ in g['links'])).lower())}"><div><b>{e(g['title'])}</b><span>{e(g['line'])}</span></div></a>'''

urls = []
# ---- front page
new = max(G, key=lambda g: g['ep'] if g['kind'] != 'learn' else 0)
front = f'''<main>
<h1>I give AI one everyday problem at a time. <em>You get the fix for free.</em></h1>
<p class="lead">I try it on my own things first. Every guide has the message to copy and the steps, in plain English.</p>
<form class="find" role="search" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg><input id="q" type="search" placeholder="What do you want to fix?" aria-label="Search the guides" autocomplete="off"></form>
<nav class="kinds" aria-label="Topics">{''.join(f'<a href="#{k["id"]}">{k["name"]}</a>' for k in D['kinds'])}</nav>
<a class="newest" href="guides/{new['id']}/"><img src="assets/covers/{new['id']}.webp" alt="" width="132" height="176"><div><span class="tag">Newest</span><b>{e(new['title'])}</b><span class="dim">{e(new['line'])}</span></div></a>
<div id="guides">
{''.join(f"""<section class="group"><h2 id="{k['id']}">{k['name']}</h2><p class="dim">{k['line']}</p><div class="list">{''.join(item(g) for g in sorted((g for g in G if g['kind'] == k['id']), key=lambda g: -g['ep']))}</div></section>
""" for k in D['kinds'])}</div>
<p class="none dim" hidden>Nothing yet. Write it under the newest video, it could be the next one.</p>
{letter()}
</main>'''
extra = f"\n<script>window.OLD_LINKS = {json.dumps(old)};</script>"
urls.append(page('index.html', 'Expatrocious: everyday problems, fixed with AI', PROMISE + ' Old tablets, monthly bills, private photos, fake calls: every guide has the message to copy and the steps.', front, script=extra, data={'@context': 'https://schema.org', '@type': 'WebSite', 'name': 'Expatrocious', 'url': URL, 'description': PROMISE}))
# ---- one page per guide
for g in G:
    up = '../../'; k = K[g['kind']]; more = [x for x in G if x['kind'] == g['kind'] and x is not g]; more = sorted(more, key=lambda x: -x['ep'])[:2] or [x for x in G if x is not g][:2]
    bubble = lambda m: (f"<p class=\"label\">{e(m['label'])}</p>" if m['label'] else '') + f"<div class=\"msg\"><p>{e(m['text'])}</p><button class=\"btn\" type=\"button\" data-copy hidden>Copy</button></div>"
    msgs = ''.join(bubble(m) for m in g['messages'] if not m.get('step'))
    b = f'''<main><article>
<a class="up" href="{up}#guides"><i>‹</i>All guides</a>
<p class="tag" style="margin:14px 0 0">{k['name']}</p>
<h1>{e(g['title'])}</h1>
<p class="lead">{g['lead']}</p>
<dl class="facts"><div><dt>Time</dt><dd>{e(g['time'])}</dd></div><div><dt>Cost</dt><dd>{e(g['cost'])}</dd></div><div><dt>You need</dt><dd>{e(g['need'])}</dd></div></dl>
{msgs}{'<p class="small dim">Paste it into Claude or ChatGPT and fill in what stands in [brackets].</p>' if any('[' in m['text'] for m in g['messages']) else ''}
<h2>The steps</h2>
<ol class="steps">{''.join(f"<li>{s}{''.join(bubble(m) for m in g['messages'] if m.get('step') == i + 1)}</li>" for i, s in enumerate(g['steps']))}</ol>
{'<h2>Good to know</h2><div class="good">' + ''.join(f'<p>{x}</p>' for x in g['good']) + '</div>' if g['good'] else ''}
<a class="watch" href="{yt(g)}">{f'<img src="{up}assets/covers/{g["id"]}.webp" alt="" width="84" height="112" loading="lazy">' if has(g) else '<svg class="play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>'}<div><b>Watch how it went</b><span class="dim">The video on YouTube, about a minute</span></div></a>
{'<h2>Links</h2><p>' + ' · '.join(f'<a href="{u}">{e(n)}</a>' for n, u in g['links']) + '</p>' if g['links'] else ''}
<h2>{'More to ' + k['name'].lower().replace(' it', '') if g['kind'] != 'learn' else 'More to understand'}</h2><div class="list">{''.join(item(x, up).replace(f'id="{x["id"]}" ', '') for x in more)}</div>
</article>
{letter()}
</main>'''
    urls.append(page(f"guides/{g['id']}/index.html", f"{g['title']} | Expatrocious", plain(g['line'] + ' ' + g['lead'])[:300], b, up=up, image=f"assets/covers/{g['id']}.webp" if has(g) else 'assets/tiger.png', data={'@context': 'https://schema.org', '@type': 'HowTo', 'name': g['title'], 'description': plain(g['lead']), 'step': [{'@type': 'HowToStep', 'position': i + 1, 'text': plain(s)} for i, s in enumerate(g['steps'])]}))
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
page('404.html', 'Not here | Expatrocious', 'This page does not exist.', '''<main><h1>This page is not here.</h1><p class="lead">The guide you want probably is.</p><p><a class="btn" href="/">All guides</a></p></main>''', up='/', robots='noindex')
(R / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{u}</loc></url>\n' for u in [*urls, URL + 'map/', URL + 'card/']) + '</urlset>\n')
(R / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {URL}sitemap.xml\n')
assert has(new), 'The newest guide needs a cover: assets/covers/' + new['id'] + '.webp (480 x 640)'
print(len(urls), 'pages')
