#!/usr/bin/env python3
"""Leads from ugcformats.com: single-app creators of every app brand.

Usage: python3 ugcformats_creators.py [--days 20] [--sorts posts,views,perPost,reach] [VAULT]

For each app brand (category facet, checked with /api/brands/<slug>: kind must be App), reads
/api/creators?brand=<slug>&sort=posts (first 24, signed out) and keeps TikTok
creators whose last post is within --days and whose posts are mostly (70%+) for that
one brand: those are app accounts, not general creators with a sponsor.
One request every 1.2 s (limit is 60 a minute). Never signs in.

Writes VAULT/_work/data/ugcformats-creators-<date>.tsv:
  brand, handle, brand_posts, share, last_post_days, followers
"""
import datetime, json, os, re, subprocess, sys, time, urllib.parse, urllib.request

args = sys.argv[1:]
days = 20; sorts = ['posts']
if '--sorts' in args:
    i = args.index('--sorts'); sorts = args[i + 1].split(','); del args[i:i + 2]
if '--days' in args:
    i = args.index('--days'); days = int(args[i + 1]); del args[i:i + 2]
vault = os.path.expanduser(args[0] if args else '~/Documents/App Formats Vault')
here = os.path.dirname(os.path.abspath(__file__))
API = 'https://www.ugcformats.com/api/'


def get(path, params):
    url = API + path + '?' + urllib.parse.urlencode(params)
    for attempt in range(3):
        try:
            time.sleep(2.1)
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=25) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 429:
                time.sleep(int(e.headers.get('Retry-After') or 60)); continue
            return {}
        except Exception:
            time.sleep(10)
    return {}


def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')


known = set(subprocess.run([sys.executable, os.path.join(here, 'known_handles.py'), vault],
                           capture_output=True, text=True).stdout.split('\n', 1)[-1].split())
cats = get('formats', {'kind': 'app', 'platform': 'TikTok', 'limit': '1'}).get('facets', {}).get('category', [])
print(len(cats), 'app brands', file=sys.stderr, flush=True)
today = datetime.date.today(); rows = []
for n, c in enumerate(cats):
    if n and n % 25 == 0:
        print(f'  {n}/{len(cats)} brands, {len(rows)} leads', file=sys.stderr, flush=True)
    s = slug(c['value'])
    info = get('brands/' + s, {})  # the category facet also lists product brands: keep apps only
    if str((info.get('brand') or info).get('kind', '')).lower() != 'app':
        continue
    crs = [cr for so in sorts for cr in get('creators', {'brand': s, 'sort': so}).get('creators', [])]
    for cr in crs:
        if cr.get('platform') != 'TikTok':
            continue
        h = cr['handle'].lower().lstrip('@')
        tot = (cr.get('totals') or {}).get('posts') or 0
        mine = sum(b.get('posts', 0) for b in cr.get('brands', []) if b.get('slug') == s)
        try:
            age = (today - datetime.date.fromisoformat(str(cr.get('lastPost'))[:10])).days
        except Exception:
            continue
        if h in known or not tot or mine / tot < 0.7 or age > days:
            continue
        rows.append((c['value'], h, mine, round(mine / tot, 2), age, cr.get('followers') or 0))
seen = set(); out = []
for r in sorted(rows, key=lambda r: (-r[2], r[4])):
    if r[1] not in seen:
        seen.add(r[1]); out.append(r)
path = os.path.join(vault, '_work', 'data', f'ugcformats-creators-{today}' + ('' if sorts == ['posts'] else '-' + '-'.join(sorts)) + '.tsv')
with open(path, 'w') as f:
    f.write('brand\thandle\tbrand_posts\tshare\tlast_post_days\tfollowers\n')
    for r in out:
        f.write('\t'.join(map(str, r)) + '\n')
print(f'{len(out)} single-app creators -> {path}')
