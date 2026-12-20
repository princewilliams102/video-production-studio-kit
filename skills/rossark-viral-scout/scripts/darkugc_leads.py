#!/usr/bin/env python3
"""Build a lead list from darkugc.com brand pages: brands still posting, and their creators.

Usage: python3 darkugc_leads.py [--days 14] [--max-brands N] [--brands "Equals,Thea"] [VAULT]

What it does (about 1 request a second, roughly 5 minutes for all brands):
1. Reads https://darkugc.com/brands for every brand link.
2. For each brand page reads "recorded post dates from <start> to <end>" and the
   "Top creators" (in data-handle="..." attributes, with "N videos, P% of views").
3. Keeps brands whose end date is within --days of today. Top creators are ranked by
   all-time views, so brands that stopped posting are mostly dead accounts.
4. Drops handles already known to the vault (Accounts/ notes and _work/data/known.txt).

Writes VAULT/_work/data/darkugc-leads-<date>.tsv (brand, end date, handle, videos, share)
and prints a summary. Screen the leads from the top: newest brands first, and within a
brand the creators with the most videos.
"""
import datetime, json, os, re, subprocess, sys, time, urllib.parse, urllib.request

args = sys.argv[1:]
def opt(name, default=None):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
days = int(opt('--days', 14)); max_brands = int(opt('--max-brands', 0)); only = opt('--brands')
vault = os.path.expanduser(args[0] if args else '~/Documents/App Formats Vault')
here = os.path.dirname(os.path.abspath(__file__))
UA = {'User-Agent': 'Mozilla/5.0'}


def get(url):
    for attempt in range(2):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=25) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:  # one polite retry after a minute, then skip
            if attempt == 0:
                print('  retry in 60 s:', url, e, file=sys.stderr); time.sleep(60)
    return ''


known = set(subprocess.run([sys.executable, os.path.join(here, 'known_handles.py'), vault],
                           capture_output=True, text=True).stdout.split('\n', 1)[-1].split())
if only:
    brands = [urllib.parse.quote(b.strip()) for b in only.split(',')]
else:
    idx = get('https://darkugc.com/brands')
    brands = sorted({m for m in re.findall(r'href="/brands/([^"/]+)"', idx)})
if max_brands:
    brands = brands[:max_brands]
def app_key(name):  # same rule as rebuild_vault.py
    k = re.sub(r'[^a-z0-9 ]', '', name.split(' (')[0].split(':')[0].lower())
    k = re.sub(r'\b(ai|app|the)\b', '', k)
    return re.sub(r'\s+', '', k)


in_vault = {}
acc = os.path.join(vault, 'Accounts')
for fn in (os.listdir(acc) if os.path.isdir(acc) else []):
    t = open(os.path.join(acc, fn)).read(4000)
    if '\nstatus: active' in t:
        m = re.search(r'^app: "?([^"\n]+)', t, re.M)
        if m:
            k = app_key(m.group(1)); in_vault[k] = in_vault.get(k, 0) + 1
today = datetime.date.today()
rows, live, full = [], 0, []
for i, b in enumerate(brands):
    if i and i % 25 == 0:  # before any continue, so it prints every 25 brands
        print(f'  {i}/{len(brands)} brands read, {live} still posting', file=sys.stderr, flush=True)
    h = get('https://darkugc.com/brands/' + b)
    time.sleep(1)
    m = re.search(r'recorded post dates from (\d{4}-\d\d-\d\d) to (\d{4}-\d\d-\d\d)', h)
    if not m:
        continue
    end = datetime.date.fromisoformat(m.group(2))
    if (today - end).days > days:
        continue
    live += 1
    name = urllib.parse.unquote(b)
    if in_vault.get(app_key(name), 0) >= 3:  # per-app limit already reached in the vault
        full.append(name); continue
    for hd, vids, share in re.findall(r'data-handle="([^"]+)"\s+title="(\d+) videos?, (\d+)% of views"', h):
        if hd.lower() not in known:
            rows.append((name, m.group(2), hd.lower(), int(vids), int(share), in_vault.get(app_key(name), 0)))

rows.sort(key=lambda r: (r[1], r[3]), reverse=True)
out = os.path.join(vault, '_work', 'data', f'darkugc-leads-{today.isoformat()}.tsv')
os.makedirs(os.path.dirname(out), exist_ok=True)
with open(out, 'w') as f:
    f.write('brand\tlast_post\thandle\tvideos\tshare_of_views\tvault_accounts_for_brand\n')
    for r in rows:
        f.write('\t'.join(map(str, r)) + '\n')
print(f'{len(brands)} brands read, {live} posted in the last {days} days, {len(rows)} new handles')
if full:
    print('skipped, already 3 accounts in the vault:', ', '.join(full))
print('wrote', out)
