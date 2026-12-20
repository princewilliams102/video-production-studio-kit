# Viral App Accounts On TikTok

[![30 second demo](assets/demo.gif)](assets/demo.mp4)

For app founders and marketers who want to see which TikTok formats are selling apps right now.

Your agent finds TikTok accounts that exist to promote one app and are going viral right now. It checks each one against 8 strict rules, with every number read from the pages, names the video format the account uses, and files it in an Obsidian vault: one note per account with its cover, top video, on-screen hook and format, plus format notes, niche indexes and a "Viral Formats" view with a recipe for each format. Each run ends with a list of the new accounts, their hooks, what was cut and why, and the leads not yet checked.

## Install

```bash
npx skills add rossark0/rossark-viral-scout
```

It also comes with the rest of my skills: `npx skills add rossark0/skills`.

It needs Python 3 and Claude's built-in browser, where it reads TikTok pages. The vault is a plain folder of Markdown notes, `~/Documents/App Formats Vault` unless you name another, best opened in Obsidian.

Optional: an [Apify](https://apify.com) token in `~/.config/rossark/apify_token` (or `$APIFY_TOKEN`) screens long lead lists in minutes with no browser, at about $0.05 per account. It first shows the most a run could cost and buys nothing, and asks before going over about $5 in one run.

## Why use it?

Ask an agent for viral app accounts and you get names from its memory, half of them dead, with view counts it guessed. Or general creators who did one sponsored post, which tells you nothing you can copy.

This skill only keeps what is working now:

- **Strict rules.** Posted in the last 15 days, a 10K+ video in the last 30, not one lucky hit, likes on the top video at least 1% of its views (so it wasn't just paid reach), a real app named, at least half the recent videos about that app, an app account and not a creator rotating sponsors, and at most 3 accounts per app, each in a different format.
- **The format, not just the handle.** Each account gets one of 13 format types, one of 20 niches and a one-line format you can copy, judged from the cover and the text on screen, not the caption.
- **Good lead sources.** It starts from the sources that gave the most passes in past runs, and remembers every handle it already checked so nothing is checked twice.
- **A list of handles you never want included.** Add them to `_work/data/exclude.txt` in the vault and they're skipped.
- **Safe for your account.** Read only: it never likes, follows, comments or signs in, keeps the sound off, and leaves captchas to you.
- **No guessed numbers.** Every number comes from a page read in that run, or the note says "not read."

## Try it

- "find me 10 app accounts blowing up on TikTok right now"
- "add this account to my vault if it passes: @handle"
- "re-check the accounts in my vault and cut the ones that stopped passing"
- "retag this account, its format is wrong"
- "start a new grab list"

## Reference

- **[SKILL.md](./SKILL.md)**: The skill. The ground rules, the 8 rules, and the workflow from leads to a filed account.
- **[references/rules.md](./references/rules.md)**: Exact rule definitions, judgment calls and past mistakes.
- **[references/sources.md](./references/sources.md)**: Where candidates come from, ranked by how many passes each gave.
- **[references/formats-and-niches.md](./references/formats-and-niches.md)**: How to choose a format type and a niche.
- **[references/run-list-template.md](./references/run-list-template.md)**: Layout of the run list.
- **[scripts/taxonomy.json](./scripts/taxonomy.json)**: The 13 format types and 20 niches.
- **[scripts/mute.js](./scripts/mute.js)**, **[grid.js](./scripts/grid.js)**, **[profile.js](./scripts/profile.js)** and **[video.js](./scripts/video.js)**: Read scripts for the browser: sound off, the profile grid against rules 1 to 3, bio and captions, and one video's exact numbers and on-screen text.
- **[scripts/make_loader.py](./scripts/make_loader.py)**: Stores the read scripts in the TikTok tab so each page needs one short line.
- **[scripts/apify_tiktok.py](./scripts/apify_tiktok.py)**: Screens lead lists and finds new leads through Apify. Dry run unless `--go`.
- **[scripts/darkugc_recent.py](./scripts/darkugc_recent.py)**, **[darkugc_leads.py](./scripts/darkugc_leads.py)**, **[ugcformats_leads.py](./scripts/ugcformats_leads.py)** and **[ugcformats_creators.py](./scripts/ugcformats_creators.py)**: Lead lists from darkugc and ugcformats.
- **[scripts/known_handles.py](./scripts/known_handles.py)** and **[record_checked.py](./scripts/record_checked.py)**: Handles already in the vault or checked before, so no account is checked twice.
- **[scripts/add_account.py](./scripts/add_account.py)**: Writes one account note and saves its cover.
- **[scripts/rebuild_vault.py](./scripts/rebuild_vault.py)** and **[build_viral_formats.py](./scripts/build_viral_formats.py)**: Rebuild the format notes, niche indexes and the Viral Formats view.
