#!/usr/bin/env python3
"""Screen and find TikTok app accounts through Apify, with no browser.

Two commands:

  screen    Fetch each handle's latest videos and apply rules 1-4 in code
            (active, viral lately, not a fluke, not boosted). Also prints bio, link,
            followers, app hints and captions, so rules 5-7 can be judged from the file.
  discover  Search TikTok videos by keyword and/or hashtag, group them by account,
            and write a lead list of accounts with several matching videos.

Usage:
  python3 apify_tiktok.py screen   --from LEADS.tsv [--from MORE.tsv] [--handles a,b] [--max 60] [--go] [VAULT]
      --per N videos per account (17)  --fresh D skip handles screened in the last D days (14)
      --recheck ignore that  --include-known also screen vault accounts (for testing)
      --more N videos to re-fetch for accounts posting several times a day (80)
  python3 apify_tiktok.py discover --queries "cal ai,tolan app" [--hashtags calai,tolan] [--per 40] [--go] [VAULT]

Without --go nothing is bought: the script prints what it would fetch and the most it
could cost, then stops. With --go every Apify run carries a hard spending cap
(maxTotalChargeUsd) equal to that estimate.

Key: the Apify API token is read from $APIFY_TOKEN or ~/.config/rossark/apify_token.
It is sent only in the Authorization header to api.apify.com and is never printed.

Actors (pay per result, no subscription needed):
  clockworks~tiktok-profile-scraper  screen    $0.003 per video on the free plan
  clockworks~tiktok-scraper          discover  $0.0037 per video on the free plan
Prices checked 2026-12-09; the Starter plan is a little cheaper.

Writes in VAULT/_work/data/:
  apify/<date>-<run id>.json      raw items, so nothing is paid for twice
  apify-screened.jsonl            one line per screened handle (skipped for --fresh days)
  apify-screen-<date>.tsv         results, passes (OK) first
  log-apify-<date>.md             | handle | source | result | reason | for record_checked.py
  apify-discover-<date>.tsv       discover leads, best first
"""
import datetime, json, os, re, subprocess, sys, time, urllib.error, urllib.request

API = 'https://api.apify.com/v2'
PROFILE_ACTOR = 'clockworks~tiktok-profile-scraper'
SEARCH_ACTOR = 'clockworks~tiktok-scraper'
PRICE = {PROFILE_ACTOR: 0.003, SEARCH_ACTOR: 0.0037}   # per result, free plan (the highest tier price)
START_FEE = 0.001
APP_HINT = re.compile(r"\bapp\b|apps\b|app ?store|download|link in (my )?bio|play ?store|waitlist|\bai\b|#\w*app\b|\btool\b", re.I)
HANDLE_RE = re.compile(r'^[a-z0-9._]{2,24}$')
EMOJI = re.compile("[\U0001F000-\U0001FAFF\U00002600-\U000027BF\U00002B00-\U00002BFF\U0000FE0F\U0000200D]+")

# ------------------------------------------------------------------ arguments
argv = sys.argv[1:]
if not argv or argv[0] not in ('screen', 'discover'):
    print(__doc__); sys.exit(1)
cmd = argv.pop(0)
def opt(name, default=None, multi=False):
    vals = []
    while name in argv:
        i = argv.index(name); vals.append(argv[i + 1]); del argv[i:i + 2]
    return vals if multi else (vals[-1] if vals else default)
def flag(name):
    if name in argv:
        argv.remove(name); return True
    return False
froms = opt('--from', multi=True)
handles_arg = opt('--handles', '')
max_n = int(opt('--max', 60))
per = int(opt('--per', 17 if cmd == 'screen' else 40))
fresh = int(opt('--fresh', 14))
days = int(opt('--days', 30))
queries = [q.strip() for q in (opt('--queries', '') or '').split(',') if q.strip()]
hashtags = [h.strip().lstrip('#') for h in (opt('--hashtags', '') or '').split(',') if h.strip()]
batch = int(opt('--batch', 25)); more = int(opt('--more', 80))
go = flag('--go'); recheck = flag('--recheck'); include_known = flag('--include-known')
vault = os.path.expanduser(argv[0] if argv else '~/Documents/App Formats Vault')
here = os.path.dirname(os.path.abspath(__file__))
data = os.path.join(vault, '_work', 'data'); raw_dir = os.path.join(data, 'apify')
os.makedirs(raw_dir, exist_ok=True)
today = datetime.date.today().isoformat()

def known_handles():
    out = subprocess.run([sys.executable, os.path.join(here, 'known_handles.py'), vault], capture_output=True, text=True).stdout
    lines = out.strip().split('\n')
    return set(lines[1].split()) if len(lines) > 1 else set()

def token():
    t = os.environ.get('APIFY_TOKEN')
    p = os.path.expanduser('~/.config/rossark/apify_token')
    if not t and os.path.exists(p):
        t = open(p).read().strip()
    if not t:
        sys.exit('No Apify token. Save it in ~/.config/rossark/apify_token (or set APIFY_TOKEN).')
    return t

def call(method, path, body=None, params=''):
    req = urllib.request.Request(API + path + params, method=method,
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Authorization': 'Bearer ' + token(), 'Content-Type': 'application/json'})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')[:300]
            if e.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(int(e.headers.get('Retry-After') or 20)); continue
            sys.exit(f'Apify said {e.code}: {msg}')
        except urllib.error.URLError:
            if attempt < 3:
                time.sleep(10); continue
            raise

def run_actor(actor, inp, n_results):
    """Start a run with a hard spending cap, wait for it, return its items (also saved raw)."""
    cap = round(n_results * PRICE[actor] + START_FEE + 0.01, 2)
    r = call('POST', f'/acts/{actor}/runs', inp, f'?maxTotalChargeUsd={cap}&maxItems={n_results}')['data']
    rid = r['id']; t0 = time.time()
    print(f'  run {rid} started, cap ${cap}', flush=True)
    while True:
        time.sleep(10)
        r = call('GET', f'/actor-runs/{rid}')['data']
        if r['status'] in ('SUCCEEDED', 'FAILED', 'ABORTED', 'TIMED-OUT'):
            break
        if time.time() - t0 > 1800:
            print('  still running after 30 min; reading what is there'); break
    items = call('GET', f"/datasets/{r['defaultDatasetId']}/items", None, '?clean=true&format=json')
    cost = (r.get('usageTotalUsd') or 0)
    print(f"  run {rid}: {r['status']}, {len(items)} items, charged about ${cost:.3f}", flush=True)
    json.dump({'actor': actor, 'input': inp, 'run': rid, 'status': r['status'], 'items': items},
              open(os.path.join(raw_dir, f'{today}-{rid}.json'), 'w'))
    return items

def g(d, *ks):
    for k in ks:
        d = d.get(k) if isinstance(d, dict) else None
    return d

def clean(s, n=None):
    s = EMOJI.sub('', str(s or '')).replace('\t', ' ').replace('\n', ' / ').strip()
    return s[:n] if n else s

def created_est(uid):
    """TikTok user ids carry their creation time in the top 32 bits, like video ids.
    Checked Dec 9, 2026 on 4 vault accounts (2021 and 2026): 3 exact, 1 eight days early.
    Empty when the result is not a plausible date."""
    try:
        ts = int(uid) >> 32
        d = datetime.datetime.fromtimestamp(ts, datetime.timezone.utc).date()
        return d.isoformat() if datetime.date(2016, 1, 1) <= d <= datetime.date.today() else ''
    except Exception:
        return ''

# ------------------------------------------------------------------ lead files
def read_leads(path):
    """Return [(handle, source)] from a TSV with a 'handle' header, or guess the handle column."""
    rows = [l.rstrip('\n').split('\t') for l in open(os.path.expanduser(path)) if l.strip()]
    if not rows:
        return []
    name = os.path.basename(path)
    head = [c.strip().lower() for c in rows[0]]
    if 'handle' in head:
        hi = head.index('handle'); bi = head.index('brand') if 'brand' in head else None; rows = rows[1:]
    else:
        width = max(len(r) for r in rows)
        def score(i):
            vals = [r[i].strip().lstrip('@') for r in rows if len(r) > i]
            return sum(1 for v in vals if HANDLE_RE.match(v) and not v.isdigit()) / max(1, len(vals))
        hi = max(range(width), key=score); bi = None
    out = []
    for r in rows:
        if len(r) <= hi:
            continue
        h = r[hi].strip().lstrip('@').lower()
        if HANDLE_RE.match(h) and not h.isdigit():
            out.append((h, name + (f' {r[bi].strip()}' if bi is not None and len(r) > bi else '')))
    return out

# ------------------------------------------------------------------ screen
def judge(h, vids, now):
    vids = [v for v in vids if not v.get('isPinned')]
    vids.sort(key=lambda v: v.get('createTime') or 0, reverse=True)
    if not vids:
        return {'handle': h, 'result': 'GONE', 'reason': 'no videos returned (private, gone or empty)'}
    a = vids[0].get('authorMeta') or {}
    for v in vids:
        v['_h'] = (now - (v.get('createTime') or 0)) / 3600
        v['_v'] = v.get('playCount') or 0
    # Rule 3 window: the last 15 videos at least 16 h old, or every such video from the
    # last 14 days when that is more (accounts posting several times a day; Dec 9, 2026).
    last15 = [v for v in vids if v['_h'] >= 16][:15]
    last14d = [v for v in vids if 16 <= v['_h'] <= 336]
    wide = len(last14d) > len(last15)
    if wide:
        last15 = last14d
    n10 = sum(1 for v in last15 if v['_v'] >= 1e4)
    p3 = sum(1 for v in last15 if v['_v'] >= 3e3) / len(last15) if last15 else 0
    recent = [v for v in vids if v['_h'] <= 720]
    top = max(recent, key=lambda v: v['_v']) if recent else None
    latest_d = vids[0]['_h'] / 24
    likes = top.get('diggCount') if top else None
    like_pct = (likes / top['_v'] * 100) if top and likes is not None and top['_v'] else None
    hints = sum(1 for v in last15 if APP_HINT.search(v.get('text') or ''))
    reasons = []
    if latest_d > 15: reasons.append(f'inactive, latest {latest_d:.0f}d')
    if not top or top['_v'] < 1e4: reasons.append('no 10K+ video in 30d')
    if n10 < 2 or p3 < 0.5: reasons.append(f'n10={n10} p3={round(p3 * 100)}')
    if like_pct is not None and like_pct < 1: reasons.append(f'boosted? likes {like_pct:.2f}% of views')
    if top and top.get('isAd'): reasons.append('top video is a paid ad')
    if len(last15) < 15: reasons.append(f'only {len(last15)} videos old enough' if not reasons else '')
    if wide: reasons.append(f'14-day window ({len(last15)} videos)')
    reasons = [r for r in reasons if r]
    ok = not any(r for r in reasons if not r.startswith(('only ', '14-day')))
    return {
        'handle': h, 'result': 'OK' if ok else 'no', 'span_days': round(vids[-1]['_h'] / 24, 1), 'n_videos': len(vids), 'reason': '; '.join(reasons) or 'rules 1-4 pass',
        'n10': n10, 'p3': round(p3 * 100), 'app_hints': f'{hints}/{len(last15)}', 'latest_days': round(latest_d, 1),
        'top_views': top['_v'] if top else 0, 'top_likes_pct': round(like_pct, 2) if like_pct is not None else 'hidden',
        'top_url': (top.get('webVideoUrl') or '') if top else '', 'top_cover': g(top or {}, 'videoMeta', 'coverUrl') or '',
        'followers': a.get('fans'), 'videos': a.get('video'), 'created_est': created_est(a.get('id')),
        'bio': clean(a.get('signature'), 200), 'link': clean(g(a, 'bioLink', 'link') if isinstance(a.get('bioLink'), dict) else a.get('bioLink')),
        'views': ' '.join(f"{v['_v'] / 1000:.0f}K@{v['_h'] / 24:.0f}d" for v in vids[:16]),
        'captions': ' || '.join(clean(v.get('text'), 90) for v in vids[:8]),
    }

COLS = ['result', 'handle', 'source', 'reason', 'n10', 'p3', 'app_hints', 'latest_days', 'top_views', 'top_likes_pct',
        'top_url', 'followers', 'videos', 'created_est', 'link', 'bio', 'views', 'captions', 'top_cover']

def screen():
    leads = []
    for f in froms:
        leads += read_leads(f)
    leads += [(h.strip().lstrip('@').lower(), 'manual') for h in handles_arg.split(',') if h.strip()]
    known = known_handles()
    seen_log = os.path.join(data, 'apify-screened.jsonl'); recent = set()
    if os.path.exists(seen_log) and not recheck:
        cut = (datetime.date.today() - datetime.timedelta(days=fresh)).isoformat()
        for line in open(seen_log):
            j = json.loads(line)
            if j.get('date', '') >= cut:
                recent.add(j['handle'])
    todo, src, skipped = [], {}, {'known': 0, 'recent': 0}
    for h, s in leads:
        if h in src:
            continue
        if h in known and not include_known: skipped['known'] += 1; continue
        if h in recent: skipped['recent'] += 1; continue
        src[h] = s; todo.append(h)
    todo = todo[:max_n]
    est = len(todo) * per * PRICE[PROFILE_ACTOR] + START_FEE * (len(todo) // batch + 1)
    est_heavy = 0.1 * len(todo) * more * PRICE[PROFILE_ACTOR]  # if about 1 in 10 posts several times a day
    print(f'{len(leads)} leads read; skipped {skipped["known"]} already in the vault or failed before, '
          f'{skipped["recent"]} screened in the last {fresh} days.')
    print(f'To screen: {len(todo)} accounts x {per} videos, at most ${est:.2f}, '
          f'plus about ${est_heavy:.2f} for re-fetching accounts that post several times a day.')
    if not todo or not go:
        print('Nothing bought. Add --go to run.' if todo else 'Nothing to do.'); return
    now = time.time(); results = []
    for i in range(0, len(todo), batch):
        part = todo[i:i + batch]
        print(f'batch {i // batch + 1}: {len(part)} accounts', flush=True)
        items = run_actor(PROFILE_ACTOR, {
            'profiles': part, 'resultsPerPage': per, 'profileScrapeSections': ['videos'], 'profileSorting': 'latest',
            'excludePinnedPosts': True, 'shouldDownloadVideos': False, 'shouldDownloadCovers': False,
            'shouldDownloadSlideshowImages': False, 'shouldDownloadAvatars': False,
            'downloadSubtitlesOptions': 'NEVER_DOWNLOAD_SUBTITLES'}, len(part) * per)
        by = {}
        for it in items:
            h = (g(it, 'authorMeta', 'name') or '').lower()
            by.setdefault(h, []).append(it)
        first = {h: judge(h, by.get(h, []), now) for h in part}
        # Heavy posters: 17 videos cover under 14 days, so the 14-day window is cut short.
        # Fetch more for those that are active but fail, then judge again.
        heavy = [h for h, r in first.items() if r['result'] == 'no' and r.get('span_days', 99) < 14
                 and not r['reason'].startswith('inactive')]
        if heavy:
            print(f'  {len(heavy)} heavy posters: fetching {more} videos each', flush=True)
            items2 = run_actor(PROFILE_ACTOR, {
                'profiles': heavy, 'resultsPerPage': more, 'profileScrapeSections': ['videos'], 'profileSorting': 'latest',
                'excludePinnedPosts': True, 'shouldDownloadVideos': False, 'shouldDownloadCovers': False,
                'shouldDownloadSlideshowImages': False, 'shouldDownloadAvatars': False,
                'downloadSubtitlesOptions': 'NEVER_DOWNLOAD_SUBTITLES'}, len(heavy) * more)
            by2 = {}
            for it in items2:
                by2.setdefault((g(it, 'authorMeta', 'name') or '').lower(), []).append(it)
            for h in heavy:
                if by2.get(h):
                    first[h] = judge(h, by2[h], now)
        for h in part:
            r = first[h]; r['source'] = src[h]; results.append(r)
            with open(seen_log, 'a') as f:
                f.write(json.dumps({'handle': h, 'date': today, 'result': r['result']}) + '\n')
    results.sort(key=lambda r: ({'OK': 0, 'no': 1, 'GONE': 2}[r['result']], -(r.get('top_views') or 0)))
    out = os.path.join(data, f'apify-screen-{today}.tsv')
    new = not os.path.exists(out)
    with open(out, 'a') as f:
        if new: f.write('\t'.join(COLS) + '\n')
        for r in results:
            f.write('\t'.join(str(r.get(c, '')) for c in COLS) + '\n')
    log = os.path.join(data, f'log-apify-{today}.md')
    new = not os.path.exists(log)
    with open(log, 'a') as f:
        if new: f.write('| handle | source | result | reason |\n|---|---|---|---|\n')
        for r in results:
            if r['result'] != 'OK':
                f.write(f"| {r['handle']} | {r['source']} | fail | {r['reason']} |\n")
    oks = [r for r in results if r['result'] == 'OK']
    print(f'\n{len(oks)} of {len(results)} pass rules 1-4. Results: {out}')
    for r in oks:
        print(f"  OK {r['handle']:<28} top {r['top_views']:>10,} n10={r['n10']} p3={r['p3']} hints={r['app_hints']} "
              f"created~{r['created_est'] or '?'} :: {r['bio'][:80]}")
    print(f'Failed handles are in {log} (run record_checked.py --from on it after reviewing the passes).')

# ------------------------------------------------------------------ discover
def discover():
    if not queries and not hashtags:
        sys.exit('Give --queries and/or --hashtags.')
    n = (len(queries) + len(hashtags)) * per
    est = n * PRICE[SEARCH_ACTOR] + START_FEE
    print(f'Search: {len(queries)} keywords + {len(hashtags)} hashtags x {per} videos = {n} results, at most ${est:.2f}.')
    if not go:
        print('Nothing bought. Add --go to run.'); return
    inp = {'resultsPerPage': per, 'shouldDownloadVideos': False, 'shouldDownloadCovers': False,
           'shouldDownloadSlideshowImages': False, 'shouldDownloadAvatars': False, 'shouldDownloadMusicCovers': False,
           'downloadSubtitlesOptions': 'NEVER_DOWNLOAD_SUBTITLES', 'proxyCountryCode': 'None'}
    if queries: inp.update({'searchQueries': queries, 'searchSection': '/video'})
    if hashtags: inp['hashtags'] = hashtags
    items = run_actor(SEARCH_ACTOR, inp, n)
    now = time.time(); known = known_handles(); acc = {}
    for it in items:
        h = (g(it, 'authorMeta', 'name') or '').lower()
        if not h or h in known: continue
        age_d = (now - (it.get('createTime') or 0)) / 86400
        low = (it.get('text') or '').lower()
        q = ','.join([t for t in hashtags if '#' + t.lower() in low] + [t for t in queries if t.lower() in low]) \
            or str(it.get('searchHashtag', {}).get('name') if isinstance(it.get('searchHashtag'), dict) else '') \
            or it.get('searchQuery') or it.get('input') or '?'
        a = acc.setdefault(h, {'handle': h, 'query': set(), 'hits': 0, 'recent': 0, 'max_views': 0, 'latest_days': 9999,
                               'followers': g(it, 'authorMeta', 'fans'), 'bio': clean(g(it, 'authorMeta', 'signature'), 150),
                               'created_est': created_est(g(it, 'authorMeta', 'id'))})
        a['query'].add(str(q)); a['hits'] += 1
        if age_d <= days:
            a['recent'] += 1; a['max_views'] = max(a['max_views'], it.get('playCount') or 0)
        a['latest_days'] = min(a['latest_days'], round(age_d, 1))
    # Drop dead leads before paying to screen them: a recent tagged video is needed, and either
    # a 3K+ view tagged video or 5K+ followers. On Dec 9, 2026 the user checked all 10 accounts
    # this removed (new partner accounts posting daily to a few hundred views): all worthless.
    leads = [a for a in acc.values() if a['recent'] and (a['hits'] >= 2 or a['max_views'] >= 1e4)
             and (a['max_views'] >= 3000 or (a['followers'] or 0) >= 5000)]
    dropped = sum(1 for a in acc.values() if a['recent'] and (a['hits'] >= 2 or a['max_views'] >= 1e4)) - len(leads)
    leads.sort(key=lambda a: (-a['hits'], -a['max_views']))
    out = os.path.join(data, f'apify-discover-{today}.tsv')
    with open(out, 'w') as f:
        f.write('brand\thandle\thits\trecent\tmax_views\tlatest_days\tfollowers\tcreated_est\tbio\n')
        for a in leads:
            f.write(f"{'/'.join(sorted(a['query']))}\t{a['handle']}\t{a['hits']}\t{a['recent']}\t{a['max_views']}\t"
                    f"{a['latest_days']}\t{a['followers']}\t{a['created_est']}\t{a['bio']}\n")
    print(f'{len(items)} videos, {len(acc)} new accounts, {len(leads)} leads ({dropped} dead ones dropped) -> {out}')
    print(f'Next: python3 {os.path.join(here, "apify_tiktok.py")} screen --from "{out}" --go')

screen() if cmd == 'screen' else discover()
