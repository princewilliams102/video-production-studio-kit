# Where candidates come from

Ranked by how many passes each gave in past runs (Dec 2026).

## Apify TikTok search (added Dec 9)
`python3 scripts/apify_tiktok.py discover --queries "..." --hashtags ...` searches TikTok
videos by app name, campaign phrase or hashtag (about $0.0037 per video returned), groups
them by account and keeps accounts with 2+ matches or a 10K+ match in the last 30 days.
It drops accounts whose tagged videos all stay under 3K views and that have under 5K
followers: brand-new partner accounts posting daily with no hit (user checked 10 on Dec 9: all worthless).
Feed the file to `apify_tiktok.py screen`. Brand-first, like ugcformats builds its
library, but filtered to accounts that post about one app again and again.

## 0. darkugc recent videos (best since Dec 9)
Run `python3 scripts/darkugc_recent.py` (about 15 minutes, in the background). Each
darkugc brand page lists its videos as `<a href="/video/tt-<id>">@handle</a> <span>N views</span>`,
and a TikTok video id holds its post time (`id >> 32` = unix seconds), so every listed
video has a date without opening TikTok. The script keeps creators with a 10K+ video
in the last 30 days (`--days`, `--min-views`; `--tag -low` writes a second file, for
example `--days 15 --min-views 3000`). Far better than the all-time "Top creators":
on Dec 9 the first 5 recent leads gave 3 grid passes, while 9 top-creator leftovers
gave 0 (dead, gone or inactive).

## 0b. ugcformats.com, sliced
Run `python3 scripts/ugcformats_leads.py`: signed out every list stops at 24 results,
so it slices `kind=app, platform=TikTok, posted=30, views=10k` by every topic, hook
type, style, creator size and industry (two sorts each) and unions them (418 of 429
posts on Dec 9). Most creators there are general creators doing one post for a big
brand (ChatGPT, Canva, Spotify), which fail rule 7; handles with 2+ posts for one brand
are the better bet.

## 1. darkugc.com brands that are still posting (top creators)
Run `python3 scripts/darkugc_leads.py [--days 14] [VAULT]`. What it relies on, in
case the site changes:
- The brand index is `https://darkugc.com/brands`; each brand page is
  `https://darkugc.com/brands/<name>` with the name URL-encoded (`Pingo%20AI`).
  Take names from the index links: a URL built from the app's name often shows an
  empty page (tested: "Avella Skin", "Viceless", "Scribbly AI", "Immersive
  Workouts" have no brand page under those names).
- Each brand page says "recorded post dates from <start> to <end>". The end date
  tells whether the campaign is still running. Top creators are ranked by
  all-time share of views, so on a brand that stopped posting they are mostly
  dead accounts (one test: 5 of 7 picks had not posted in 52 to 278 days).
- Creator handles sit in `data-handle="..."` attributes with a title like
  "30 videos, 5% of views", not as "@handle" text.
Plain `curl` or `urllib` reads these pages; no browser needed. Do not sign up:
logged out, the brand pages still list creators.

Best yield: brands with no account in the vault yet and a recent end date (Creed
and Starcrossed in the Dec 8 test). Brands whose creators mostly failed on views:
Swerve, Yope, Flo, Hily, Gauth, most Bible apps, Airlearn, Pingo AI.

## 2. Siblings of passing accounts
Campaigns run many personas with the same naming pattern (`clearskincam`,
`clearskinthea`, `clearskinerika`; `lily.girltea`, `cat.girltea`). After a pass,
look for its siblings in the brand's darkugc creators or on its tag page. Check
rule 8 first: siblings often share the format.

## 3. TikTok tag pages
`https://www.tiktok.com/tag/<word>`. Brand campaign hashtags (`#theapartner`,
`#love8`, `#astraai`, `#equalsapp`) work better than generic ones (`#studyapp`).
They list fresh videos and their authors but no view counts, so the pass rate is
low.

## 4. ugcformats.com
A library of brand UGC posts with views, hook types and styles
(`https://www.ugcformats.com/llms.txt` documents its public API). Signed out,
lists show only the first 24 results; that is enough to find a few app brands
and creators. Do not sign in or create an account.

## 5. Leads left by earlier runs
Each run list ends with "Not yet screened". Check them, but they age fast: the
Dec 8 leftovers gave 0 passes.

## What does not work
- TikTok discover pages (`tiktok.com/discover/...`): the server HTML has no data
  and they block quickly.
- Fetching TikTok video pages with `fetch`: returns status 200 with empty data.
  Navigate to them.
- X (x.com): do not open it.
