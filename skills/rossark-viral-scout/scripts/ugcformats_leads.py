#!/usr/bin/env python3
"""Leads from ugcformats.com: creators of app posts on TikTok from the last 30 days.

Usage: python3 ugcformats_leads.py [--posted 30] [--views 10k] [VAULT]

Signed out, every list returns only its first 24 results, so this slices the same
filter (kind=app, platform=TikTok, posted=<days>, views=<min>) by every topic, hook
type, style and creator size, with two sorts each, and unions the posts. Stays under
the 60 requests a minute limit (one request every 1.2 s). Never signs in.

Writes VAULT/_work/data/ugcformats-leads-<date>.tsv:
  brand, handle, posts, max_views, latest_days
dropping handles the vault already knows. Best first: most posts, then most views.
"""
import datetime, json, os, subprocess, sys, time, urllib.parse, urllib.request

args = sys.argv[1:]
def opt(name, default=None):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
posted = opt('--posted', '30'); views = opt('--views', '10k')
vault = os.path.expanduser(args[0] if args else '~/Documents/App Formats Vault')
here = os.path.dirname(os.path.abspath(__file__))
BASE = 'https://www.ugcformats.com/api/formats'
base = {'kind': 'app', 'platform': 'TikTok', 'posted': posted, 'views': views, 'limit': '24'}


def get(params):
    url = BASE + '?' + urllib.parse.urlencode(params)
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


known = set(subprocess.run([sys.executable, os.path.join(here, 'known_handles.py'), vault],
                           capture_output=True, text=True).stdout.split('\n', 1)[-1].split())
first = get({**base, 'sort': 'newest'})
print('matching posts:', first.get('count'), file=sys.stderr, flush=True)
posts = {f['id']: f for f in first.get('formats', [])}
for facet in ('topic', 'hookType', 'style', 'creator', 'industry'):
    for v in first.get('facets', {}).get(facet, []):
        for sort in ('newest', 'views'):
            d = get({**base, facet: v['value'], 'sort': sort})
            for f in d.get('formats', []):
                posts[f['id']] = f
            if v['count'] <= 24:
                break  # one page already holds every match
    print(f'  after {facet}: {len(posts)} posts', file=sys.stderr, flush=True)

now = datetime.datetime.now(datetime.timezone.utc)
per = {}
for f in posts.values():
    s = f.get('source') or {}
    h = (s.get('creatorHandle') or '').lower().lstrip('@')
    if not h:
        continue
    try:
        age = (now.date() - datetime.date.fromisoformat(str(f['publishedAt'])[:10])).days
    except Exception:
        age = 999
    d = per.setdefault(h, {'b': f.get('category') or s.get('brand') or '', 'n': 0, 'mx': 0, 'lat': 999})
    d['n'] += 1; d['mx'] = max(d['mx'], f.get('views') or 0); d['lat'] = min(d['lat'], age)

rows = sorted(((d['b'], h, d['n'], d['mx'], d['lat']) for h, d in per.items() if h not in known),
              key=lambda r: (-r[2], -r[3]))
path = os.path.join(vault, '_work', 'data', f'ugcformats-leads-{datetime.date.today()}.tsv')
with open(path, 'w') as fh:
    fh.write('brand\thandle\tposts\tmax_views\tlatest_days\n')
    for r in rows:
        fh.write('\t'.join(map(str, r)) + '\n')
print(f'{len(posts)} posts, {len(per)} creators, {len(rows)} new leads -> {path}')
