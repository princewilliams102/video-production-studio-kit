#!/usr/bin/env python3
"""Write one passing account into the vault: the note, its tags and its cover.

Usage: python3 add_account.py account.json [VAULT]
VAULT defaults to ~/Documents/App Formats Vault.

account.json (all numbers exactly as read from the pages, never estimated):
{
  "handle": "lily.girltea",
  "app": "FollowOtter",
  "bio": "Click the link for the tea FollowOtter",
  "link": "followotter.com/lily",            # bioLink, "" if none
  "created": "2026-07-04",                   # account creation date (video.js "created")
  "followers": 27500, "videos": 307,
  "niche": "dating-relationships",           # a key from taxonomy.json "niches"
  "format_type": "selfie-text-hook",         # a key from taxonomy.json "formats"
  "format": "UGC storytime: everyday task with a relatable breakup text hook",  # one line, specific
  "what": "2-3 sentences on what the videos look like and where the app shows up",
  "latest_days": 0,                          # age in days of the newest non-pinned video
  "n10": 11, "p3": 80,                       # from grid.js
  "top": {"url": "https://www.tiktok.com/@.../video/...", "play": 2500000, "likes": 179900,
          "saves": 12685, "date": "2026-11-30", "hook": "on-screen text of the top video",
          "caption": "the caption", "cover": "cover URL from video.js"},
  "round": 4,                                # the run number (see Index.md for the last one)
  "source": "darkugc FollowOtter brand page" # where the candidate came from
}

The cover is downloaded to Covers/<handle>.jpg and converted to JPEG with sips (macOS).
Then run rebuild_vault.py to refresh the format notes and indexes.
"""
import json, os, subprocess, sys, datetime, re

spec = json.load(open(sys.argv[1]))
vault = os.path.expanduser(sys.argv[2] if len(sys.argv) > 2 else '~/Documents/App Formats Vault')
here = os.path.dirname(os.path.abspath(__file__))
tax = json.load(open(os.path.join(here, 'taxonomy.json')))
h = spec['handle'].lower().lstrip('@')
assert spec['format_type'] in tax['formats'], 'format_type must be one of ' + ', '.join(tax['formats'])
assert spec['niche'] in tax['niches'], 'niche must be one of ' + ', '.join(tax['niches'])
EMOJI = re.compile('[\U0001F000-\U0001FAFF☀-➿️⭐❤‍]')
clean = lambda s: re.sub(r' {2,}', ' ', EMOJI.sub('', str(s or ''))).strip()
q = lambda s: '"' + clean(s).replace('"', "'") + '"'

top = spec['top']
today = datetime.date.today().isoformat()
new = spec['created'] >= '2026-06-01'
fmt_label = tax['formats'][spec['format_type']]['label']
fmt_file = fmt_label.replace(' / ', ' - ').replace('/', '-')
niche_label = tax['niches'][spec['niche']]

os.makedirs(os.path.join(vault, 'Covers'), exist_ok=True)
cover = os.path.join(vault, 'Covers', h + '.jpg')
if top.get('cover') and not os.path.exists(cover):
    tmp = cover + '.download'
    subprocess.run(['curl', '-sL', '-o', tmp, top['cover']], check=False)
    if os.path.exists(tmp) and os.path.getsize(tmp) > 1000:
        subprocess.run(['sips', '-s', 'format', 'jpeg', tmp, '--out', cover], capture_output=True)
    if os.path.exists(tmp):
        os.remove(tmp)

tags = ['app-account', 'tiktok', 'status/active', f"round/{spec['round']}",
        f"format/{spec['format_type']}", f"niche/{spec['niche']}", 'age/new' if new else 'age/older']
fm = ['---', f'handle: "@{h}"', 'platform: tiktok', f'url: https://www.tiktok.com/@{h}',
      f"app: {q(spec['app'])}",
      f"app_store: {q('bio: ' + clean(spec.get('bio')) + (' · link ' + spec['link'] if spec.get('link') else ''))}",
      f'niche: {niche_label}', f"followers: {spec['followers']}", f"videos: {spec['videos']}",
      f"format: {q(spec['format'])}", f'checked: {today}', f"created: {spec['created']}",
      f'format_type: "[[{fmt_file}]]"', f"niche_group: {spec['niche']}", 'status: active',
      f"round: {spec['round']}", f"new_account: {'true' if new else 'false'}",
      f"top_views: {int(top['play'])}", f"top_url: {top['url']}",
      f"source: {q(spec.get('source', ''))}",
      'tags: [' + ', '.join(tags) + ']', '---']
pct = 100 * top['likes'] / top['play'] if top['play'] else 0
body = f"""# @{h}

{clean(spec['format'])} · {niche_label}

**App:** {clean(spec['app'])}
**Bio:** {clean(spec.get('bio'))}{(' · ' + spec['link']) if spec.get('link') else ''}
**Profile:** [https://www.tiktok.com/@{h}](https://www.tiktok.com/@{h})
**Format type:** [[{fmt_file}]] · **Niche:** {niche_label}

## What the videos look like
{clean(spec['what'])}

## Numbers (checked {today})
- {int(spec['followers']):,} followers · {spec['videos']} videos · account created {spec['created']}{' (new account)' if new else ''}
- Latest video: {spec['latest_days']}d ago
- Last 15 videos: {spec['n10']} at 10K+, {spec['p3']}% at 3K+

## Top video
- {int(top['play']):,} views · {int(top['likes']):,} likes ({pct:.1f}%) · {int(top.get('saves') or 0):,} saves · {top['date']} · [open]({top['url']})
- Hook (on screen): "{clean(top.get('hook'))}"
- Caption: "{clean(top.get('caption'))}"
- Cover: {'![[' + h + '.jpg|240]]' if os.path.exists(cover) else 'not saved'}
"""
os.makedirs(os.path.join(vault, 'Accounts'), exist_ok=True)
path = os.path.join(vault, 'Accounts', h + '.md')
existed = os.path.exists(path)
open(path, 'w').write('\n'.join(fm) + '\n' + body)
print(('updated ' if existed else 'wrote ') + path + ('' if os.path.exists(cover) else '  (no cover saved)'))
