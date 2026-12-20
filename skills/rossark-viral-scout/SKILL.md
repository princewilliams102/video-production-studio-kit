---
name: rossark-viral-scout
description: Finds TikTok accounts that promote one app and are going viral right now, checks each one against strict quality rules (active, viral, not a fluke, not boosted, real app, one app per account), names the video format each uses, and files them in an Obsidian vault with covers, format notes and niche indexes. Use whenever someone wants app accounts or UGC accounts that are blowing up, viral app marketing examples, winning TikTok formats for apps, "find me more accounts", a new grab list, or to add, re-check or retag accounts in the App Formats Vault, even if they don't say TikTok or name this skill.
---

# rossark-viral-scout

Find app accounts on TikTok that are working right now, prove it with numbers read
from the pages, and file each one so its format can be copied.

An "app account" is a TikTok account whose videos exist to promote one app: a
brand persona ("study with mia"), an app's own page, or a UGC creator hired for a
single app. The useful output is not the account itself but its **format**: what
the video looks like, the hook on screen, and where the app shows up.

## What a run delivers

1. New passing accounts, each as a note in `Accounts/<handle>.md` with its cover in
   `Covers/<handle>.jpg` (written by `scripts/add_account.py`).
2. Refreshed `Formats/`, `Formats.md` and `Niches.md` (`scripts/rebuild_vault.py`).
   Plus the format-first view: `Viral Formats.md` and `Viral Formats/` (specific
   formats with recipe, hook, effort and proof, built by `scripts/build_viral_formats.py`).
3. A run list, `Research/<date>-round<N>-new-accounts.md`: passes (new accounts
   first), hooks, apps with several accounts, swaps to consider, cuts with reasons,
   and leads not yet checked. Link it at the top of `Index.md` under "Start here".
4. A short chat report: each pass with app, format, created date and top video;
   anything the user must decide (swaps); what was not checked.

The vault lives at `~/Documents/App Formats Vault` unless the user names another
folder. If it does not exist, create `Accounts/`, `Covers/`, `Formats/`, `Research/`
and an `Index.md` with a "Start here" list. Every script takes the vault path as an
optional last argument.

If the user asks for N accounts, keep going until N pass. If they say "find all"
or more turn up, add them all: there is no cap.

## Ground rules

These protect the user's accounts and their trust. They hold even when a rule
seems to slow the run down.

- **Browser:** use only the Claude built-in browser (`mcp__Claude_Browser__*`) and
  whatever TikTok session is already signed in there. Never sign in, sign out or
  open X (x.com) or any personal account.
- **Read only.** Never like, follow, comment, save, share, DM or click anything
  tied to the signed-in account. Reading pages and running the read scripts is all.
- **Sound off.** Right after every `navigate`, before any wait, run
  `scripts/mute.js`. Every script also mutes on its own. The user hears the
  browser; one unmuted page is one too many.
- **Pages only.** Read the HTML pages and the profile grid. Do not call TikTok's
  internal APIs, and do not fetch video pages with `fetch` (it returns empty
  data): navigate to them.
- **Blocks are normal.** On a 403, "Something went wrong" or `NODATA`, wait about
  60 s and load the page once more. If it still fails, move to the next account
  and come back later. Never try to get around a block, a login wall or a captcha:
  captchas are for the user to solve, so ask them.
- **Pace.** One page load at a time per tab, a few seconds apart, at most two tabs
  working TikTok at once.
- **Never include** the handles in `VAULT/_work/data/exclude.txt` (one per line, for
  accounts the user wants kept out). `known_handles.py` adds them to the known list.
- **No emojis** in notes, files or replies. `add_account.py` strips them from
  quoted bios and captions.

## The rules an account must pass

Read `references/rules.md` before the first account of a run: it has the exact
definitions, the judgment calls and past mistakes. In short:

1. **Active:** newest non-pinned video within 15 days.
2. **Viral lately:** a 10K+ video in the last 30 days.
3. **Not a fluke:** of the last 15 videos (no pinned, none under 16 h old), at
   least 2 at 10K+ and at least half at 3K+.
4. **Not boosted:** the top video's likes are at least 1% of its views.
5. **Real app:** an app, web app, SaaS, tool or waitlist is named.
6. **App focus:** at least half the recent videos promote that app, in the
   caption, on screen or in the video. Never fail this on captions alone.
7. **App account:** not a general creator rotating sponsors, not a personal page.
8. **Per app:** at most 3 accounts, each a different format. When two share a
   format, keep the one created after June 1, 2026; if both or neither are, keep
   the one with more top-video views. Never cut an account already in the vault:
   list the new find as a possible swap and let the user decide.

Ranking: accounts created after June 1, 2026 come first; older ones still pass.

## Workflow

### 1. Prepare

- Find the next round number: the highest `round:` in `Accounts/*.md` plus one.
- Load the known handles so nothing is re-checked:
  `python3 scripts/known_handles.py --js` prints a line to run in a TikTok tab
  (stores them as `localStorage.__known`); without `--js` it prints them.
- Open TikTok in the built-in browser and mute. Then run the line that
  `python3 scripts/make_loader.py` prints, once: it stores the three read scripts
  in the tab, so each page needs only `await eval(localStorage.__grid)` (or
  `__profile`, `__video`) instead of pasting 2-3 KB every time. Remove the keys
  at the end of the run (the command is in make_loader.py).

### 2. Gather candidates

See `references/sources.md` for what works and what does not. Start with
`python3 scripts/darkugc_recent.py` and `python3 scripts/ugcformats_leads.py` (both in the
background); then `python3 scripts/darkugc_leads.py` (about 5 minutes, run it in the background): it
keeps only darkugc brands that posted in the last 14 days, skips brands that
already have 3 accounts in the vault, drops known handles, and writes a lead list
to `_work/data/darkugc-leads-<date>.tsv`, newest brands first. Brands with no
account in the vault yet are the best bet: both passes of the first test run came
from them. Note where each lead came from.

### 3. Screen each candidate (cheapest checks first)

**Fast path: Apify (use it first when the token is saved).** `scripts/apify_tiktok.py`
checks rules 1 to 4 for a whole lead list in minutes, with no browser:

    python3 scripts/apify_tiktok.py screen --from <leads.tsv> [--from <more.tsv>]

Run it once without `--go`: it prints how many accounts it would fetch and the most it
could cost (about $0.05 per account), and buys nothing. Then run it again with `--go`. Every Apify run has a
hard spending cap. Spending is the user's money: tell them the figure before the
first `--go` of a run, and ask before going over about $5 in one run. Results go to
`_work/data/apify-screen-<date>.tsv` with passes (`OK`) first, plus bio, link,
followers, captions, top video URL and cover URL. Failed handles go to
`log-apify-<date>.md` for `record_checked.py`. For each `OK`, judge rules 5 to 7
from that file, then do steps 4 and 5 below only for the top video (exact numbers,
on-screen text, cover), so TikTok is opened only for real candidates.
`apify_tiktok.py discover --queries "app name,campaign phrase" --hashtags tag1,tag2`
finds new leads by searching TikTok and writes `apify-discover-<date>.tsv`, which
feeds straight into `screen`. `created_est` comes from the user id. Tested Dec 9 on 4 vault
accounts: 3 exact, 1 eight days early, so it is good for the June 1, 2026 ranking; for a
note's `created` field on an account near that date, confirm it with `profile.js`.
Accounts that post several times a day: 17 videos may cover only a few days, which
is what the grid shows too, so judge rule 3 the same way.

The token lives in `~/.config/rossark/apify_token` (or `$APIFY_TOKEN`). Never print,
copy or ask for it in chat. If the file is missing, use the browser path below.

**Browser path** (no token, or to confirm a borderline case). On `https://www.tiktok.com/@HANDLE`:

1. Navigate, run `mute.js`, wait about 3 s, take a screenshot at `scale: 0.1`
   (this makes the grid render even when the pane is hidden).
2. Run `scripts/grid.js` (`await eval(localStorage.__grid)`). `RES OK` means rules 1 to 3 pass on
   grid numbers; `RES no` is a fail: record the reason (for example
   "n10=1 p3=40") and move on. `GONE` means the account no longer exists.
3. For an `OK`, run `scripts/profile.js` on the same page: bio, link, creation
   date, followers, and the first 12 captions. Judge rules 5 to 7 from these.
4. Navigate to the top video URL that `grid.js` printed, mute, wait, run
   `scripts/video.js`: exact views, likes (rule 4), saves, date, caption, cover URL,
   and `onscreen`, the text placed on screen. That text is the hook, and it often
   names the app when the caption is only hashtags, so it settles rule 6. For a
   doubtful rule 6, run `video.js` on two more recent videos too.
5. Download the cover (`curl` to a scratch folder) and look at it with Read. The
   format and the on-screen hook come from the picture, not the caption. If the
   app's account has other passes, compare their covers before deciding rule 8.

Keep a log as you go, so the run list can be written at the end and a stopped
run can resume: a Markdown table `| handle | source | result | reason |` in
`_work/data/log-round<N>.md`, one row per account checked. `latest_days` for the
note is the first `@Nd` value on the grid line.

### 4. Name the format

Pick one `format_type` and one `niche` from `scripts/taxonomy.json` (definitions
and how to choose: `references/formats-and-niches.md`). Then write a specific
one-line `format`: who is on screen, what they do, what text sits on top, for
example "faceless chest-down street clip of a guy with a dreamy 'imagine...' line
naming music taste". The type groups accounts; the one-liner is what someone
copies.

### 5. Save each pass right away

Write a small JSON (fields listed at the top of `scripts/add_account.py`) and run
`python3 scripts/add_account.py account.json`. It writes the note with frontmatter
and tags, and saves the cover to `Covers/`. Every number must come from a page read
in this run; write "not read" rather than estimate.

### 6. Finish

- `python3 scripts/rebuild_vault.py` refreshes `Formats/`, `Formats.md` and
  `Niches.md`, and prints apps with 2+ accounts: check none has more than 3.
- Put each new account in a specific format: add its handle to the `accounts` list of
  the matching entry in `VAULT/_work/data/viral_formats.json`, or add a new entry
  (id, name, type, recipe, hook, app_place, face, voice, effort, needs, why, related)
  when no recipe fits. Formats are about what is copied, not the app: same recipe,
  same entry, whatever the app. Then `python3 scripts/build_viral_formats.py`; it
  lists active accounts not in any format, and the list must be empty.
- Record every failed handle so the next run skips it:
  `python3 scripts/record_checked.py VAULT --from _work/data/log-round<N>.md`.
- Write the run list (`references/run-list-template.md` shows the layout) and add
  it to the top of the "Start here" list in `Index.md`.
- Report in chat. Put decisions for the user (swaps, borderline calls) at the end
  as one question.

## Tags and properties (for the user's searches)

Each account note carries `status` (active, cut, reference), `round`,
`format_type` (a link to its format note), `niche_group`, `new_account`,
`created`, `top_views`, `top_url`, and tags `#status/...`, `#round/N`,
`#format/<type>`, `#niche/<niche>`, `#age/new` or `#age/older`. To move an
account, edit its frontmatter and rerun `rebuild_vault.py`. When an account stops
passing on a re-check, set `status: cut`, add `cut_reason: "..."`, and swap the
tags to `status/cut` (keep the note).

## Files

- `scripts/apify_tiktok.py`: screens lead lists on rules 1-4 (`screen`) and finds leads
  by TikTok search (`discover`) through Apify; dry run unless `--go`.
- `scripts/mute.js`, `grid.js`, `profile.js`, `video.js`: browser read scripts; paste
  the whole file into `javascript_tool`.
- `scripts/make_loader.py`: stores the three read scripts in the TikTok tab.
- `scripts/darkugc_recent.py`: leads whose darkugc-listed videos are recent and 10K+ (best source).
- `scripts/ugcformats_leads.py`: creators of app posts on ugcformats from the last 30 days.
- `scripts/darkugc_leads.py`: top creators of darkugc brands still posting (weaker: many are dead).
- `scripts/known_handles.py`: handles already in the vault or checked before.
- `scripts/record_checked.py`: remembers failed handles for the next run.
- `scripts/add_account.py`: writes one account note and saves its cover.
- `scripts/rebuild_vault.py`: rebuilds format notes and indexes from the notes.
- `scripts/build_viral_formats.py`: builds `Viral Formats/` from `_work/data/viral_formats.json`.
- `scripts/taxonomy.json`: the 13 format types and 20 niches.
- `references/rules.md`: exact rules, judgment calls, lessons learned.
- `references/sources.md`: where candidates come from.
- `references/formats-and-niches.md`: how to choose a format type and a niche.
- `references/run-list-template.md`: layout of the run list.
