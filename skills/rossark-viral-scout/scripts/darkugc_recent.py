#!/usr/bin/env python3
"""Leads from darkugc brand pages, filtered on each creator's RECENT videos.

Usage: python3 darkugc_recent.py [--days 30] [--min-views 10000] [--brands "Equals,Thea"] [--tag -low] [VAULT]

Each brand page lists its videos as <a href="/video/tt-<id>">@handle</a> <span>152.5K views</span>.
A TikTok video id holds its post time (id >> 32 = unix seconds), so every listed video has
a date without opening TikTok. For each TikTok handle this keeps:
  recent10k = listed videos posted in the last --days with --min-views or more
  latest    = days since the newest listed video
and writes leads that have at least one recent10k video, best first (most recent10k, then
newest), dropping handles the vault already knows and brands with 3 vault accounts.

Writes VAULT/_work/data/darkugc-recent-<date>.tsv:
  brand, handle, recent10k, recent_max_views, latest_days, listed_videos
About 1 request a second; roughly 10 minutes for all brands.
"""
import datetime, os, re, subprocess, sys, time, urllib.parse, urllib.request

args = sys.argv[1:]
def opt(name, default=None):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
days = int(opt('--days', 30)); min_views = float(opt('--min-views', 10000)); only = opt('--brands'); tag = opt('--tag', '')
vault = os.path.expanduser(args[0] if args else '~/Documents/App Formats Vault')
here = os.path.dirname(os.path.abspath(__file__))
UA = {'User-Agent': 'Mozilla/5.0'}


def get(url):
    for attempt in range(2):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=25) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:
            if attempt == 0:
                print('  retry in 60 s:', url, e, file=sys.stderr, flush=True); time.sleep(60)
    return ''


def num(s):
    m = re.match(r'([\d.,]+)\s*([KMB]?)', s.strip(), re.I)
    if not m: return 0
    return float(m.group(1).replace(',', '')) * {'': 1, 'K': 1e3, 'M': 1e6, 'B': 1e9}[m.group(2).upper()]


def app_key(name):  # same rule as rebuild_vault.py
    k = re.sub(r'[^a-z0-9 ]', '', name.split(' (')[0].split(':')[0].lower())
    k = re.sub(r'\b(ai|app|the)\b', '', k)
    return re.sub(r'\s+', '', k)


known = set(subprocess.run([sys.executable, os.path.join(here, 'known_handles.py'), vault],
                           capture_output=True, text=True).stdout.split('\n', 1)[-1].split())
in_vault = {}
acc = os.path.join(vault, 'Accounts')
for fn in (os.listdir(acc) if os.path.isdir(acc) else []):
    t = open(os.path.join(acc, fn)).read(4000)
    if re.search(r'^status: active', t, re.M):
        m = re.search(r'^app: "?([^"\n]+)', t, re.M)
        if m: in_vault[app_key(m.group(1))] = in_vault.get(app_key(m.group(1)), 0) + 1

if only:
    brands = [urllib.parse.quote(b.strip()) for b in only.split(',')]
else:
    brands = sorted(set(re.findall(r'href="/brands/([^"/]+)"', get('https://darkugc.com/brands'))))
now = time.time()
rows = []
for i, b in enumerate(brands):
    if i and i % 25 == 0:
        print(f'  {i}/{len(brands)} brands read, {len(rows)} leads so far', file=sys.stderr, flush=True)
    name = urllib.parse.unquote(b)
    if in_vault.get(app_key(name), 0) >= 3:
        continue
    h = get('https://darkugc.com/brands/' + b)
    time.sleep(1)
    per = {}
    for vid, handle, views in re.findall(r'href="/video/tt-(\d+)">@([\w.\-]+)</a>\s*<span>([\d.,]+\s*[KMB]?) views', h, re.I):
        age = (now - (int(vid) >> 32)) / 86400
        d = per.setdefault(handle.lower(), {'n': 0, 'r': 0, 'mx': 0, 'lat': 9999})
        d['n'] += 1; d['lat'] = min(d['lat'], age)
        if age <= days and num(views) >= min_views:
            d['r'] += 1; d['mx'] = max(d['mx'], num(views))
    for handle, d in per.items():
        if d['r'] and handle not in known:
            rows.append((name, handle, d['r'], int(d['mx']), round(d['lat']), d['n']))

seen = set(); out = []
for r in sorted(rows, key=lambda r: (-r[2], r[4], -r[3])):
    if r[1] in seen: continue
    seen.add(r[1]); out.append(r)
path = os.path.join(vault, '_work', 'data', f'darkugc-recent-{datetime.date.today()}{tag}.tsv')
with open(path, 'w') as f:
    f.write('brand\thandle\trecent10k\trecent_max_views\tlatest_days\tlisted_videos\n')
    for r in out: f.write('\t'.join(map(str, r)) + '\n')
print(f'{len(out)} leads from {len(brands)} brands -> {path}')
