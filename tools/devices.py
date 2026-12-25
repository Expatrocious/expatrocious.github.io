#!/usr/bin/env python3
"""devices.py : reads the public device lists of Orchard Linux (iPads, iPhones) and LineageOS (Android) and writes content/devices.json for the page old-device/.
Facts only: name, what works, link to the source. b = what starts it besides a computer and a cable (OrchardLinux/orchard, methods.toml, read 12/24/2026): A7 to A11 nothing (checkm8), A12 and newer an RP2350 board (usbliter8), A5 and A6 a Raspberry Pi Pico or an existing jailbreak. Run it before a post, then build.py.   python3 -I tools/devices.py"""
import collections, datetime, html, json, re, sys, time, urllib.request
from pathlib import Path
OUT = Path(__file__).resolve().parents[1] / 'content/devices.json'
def get(u):
    for i in range(4):
        try:
            b = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 device-list/1.0'}), timeout=40).read().decode('utf-8', 'replace')
            if b[:40].lstrip().startswith('<?xml'): raise OSError('busy')
            return b
        except Exception as e: err = e; time.sleep(4 * (i + 1))
    sys.exit(f'{u}: {err}')
D = []; page = get('https://orchardlinux.org/devices/')
for r in re.findall(r'<div class="tr" role="row"(.*?)(?=<div class="tr" role="row"|</main>|\Z)', page, re.S):
    n = re.search(r'<strong[^>]*>([^<]+)</strong>(?:<small[^>]*>([^<]*)</small>)?', r); u = re.search(r'href="(/devices/[^"]+)"', r); f = dict(x.split(': ') for x in re.findall(r'data-tip="([^"]+)"', r)); t = re.search(r'data-tags="([^"]*)"', r); c = re.search(r'class="c-chip"[^>]*>([^<]*)<', r)
    if not (n and u and f): continue
    name = html.unescape(n.group(1)); more = html.unescape(n.group(2) or ''); s = {'works': 2, 'should work': 1}.get(f.pop('Installs', ''), 0)
    if name.startswith(('Apple TV', 'Galaxy', 'Fire')): continue
    q = more.split(', '); chip = html.unescape(c.group(1)).strip() if c else ''; m_ = re.match(r'A(\d+)', chip); a = int(m_.group(1)) if m_ else 0
    if not a: sys.exit(f'{name} {more}: no chip in the list, so it is unknown what starts it')
    if name == 'iPad' and len(q) > 1: name, more = f'iPad {q[-1]}', ', '.join(q[:-1])
    if name == 'iPad Pro' and len(q) > 1: name, more = f'iPad Pro {q[0]}', ', '.join(q[1:])
    D.append(dict(n=name, v=more, k=(t.group(1) if t else ''), s=s, a='o', b=1 if a >= 12 else 2 if a <= 6 else 0, u='https://orchardlinux.org' + u.group(1), y=[k for k, v in f.items() if v == 'works'], m=[k for k, v in f.items() if v == 'should work'], x=[k for k, v in f.items() if v not in ('works', 'should work')]))
built = {l.split()[0]: l.split()[2].replace('lineage-', '') for l in get('https://raw.githubusercontent.com/LineageOS/hudson/main/lineage-build-targets').splitlines() if l.strip() and not l.startswith('#')}
for d in json.loads(get('https://raw.githubusercontent.com/LineageOS/hudson/main/updater/devices.json')):
    if re.search(r'Banana Pi|Jetson|ODROID|Radxa|Khadas|Jamboard|Dragonboard|Raspberry|Set-Top|Android TV', d['name'] + d['oem']): continue
    if d['model'] in built: D.append(dict(n=(d['oem'] + ' ' + d['name'].replace(' [Tablet]', '')).replace('Google Google', 'Google'), v='', k=d['model'], s=2, a='l', u=f"https://wiki.lineageos.org/devices/{d['model']}/", r=built[d['model']].split('.')[0]))
D.sort(key=lambda d: (d['a'] != 'o', d['n'], d['v'])); OUT.write_text(json.dumps(dict(read=datetime.date.today().isoformat(), devices=D), ensure_ascii=False, separators=(',', ':')) + '\n')
o = [d for d in D if d['a'] == 'o']; print(len(o), 'iPads, iPhones and iPods:', dict(collections.Counter({2: 'installs', 1: 'should', 0: 'not yet'}[d['s']] for d in o)), '|', len(D) - len(o), 'with Android |', round(OUT.stat().st_size / 1024), 'KB')
