# Rules, in detail

Use the non-pinned videos from `grid.js`. "Last 15" means the first 15 non-pinned
videos at least 16 hours old (younger ones are still gaining views). Grid values
like "12.3K" mean 12,300. Exact numbers for the top video come from `video.js`.

## 1. Active
The newest non-pinned video is 15 days old or less (`h <= 360`).

## 2. Viral lately
At least one video with 10K+ views in the last 30 days (`h <= 720`). Confirm it
with the exact play count from `video.js`.

## 3. Not a fluke
Of the last 15: at least 2 videos at 10K+ and at least 50% at 3K+. One huge video
over a row of 300-view videos is a fluke, not a format that works. This is meant
to be strict: an account with two 200K hits and a weak tail (p3 under 50%) fails.
Mention such near misses in the run list's cut table so the user can see them.

Accounts that post several times a day: when the last 15 videos cover less than 14
days, judge rule 3 on every video (at least 16 h old) from the last 14 days instead,
same thresholds (2+ at 10K+, half at 3K+). Otherwise a heavy poster's hits fall
outside a 3-day window. (User's call, Dec 9, 2026: @angellingojourney posts about 5
videos a day; its last 15 covered 3 days with one 10K+ video, but its last 14 days
had 12 videos at 10K+ up to 326.7K, a validated format being repeated. Keep such
accounts.) `apify_tiktok.py` applies this and re-fetches more videos for them; on the
browser path, scroll the grid until it covers 14 days.

## 4. Not boosted (check last)
Fail if the top video's likes are under 1% of its views. Paid boosts bring views
without likes. Example: 53 likes on 30.8K views (0.17%) failed. If the creator
hides likes, write "likes hidden" and let this rule pass. Photo posts have no
video data: use the most-viewed `/video/` post instead.

## 5. Real app
The bio, bio link, captions or on-screen text name an app, web app, SaaS, tool or
waitlist, or there is a store link. Any size counts.

## 6. App focus
At least half of the recent videos promote the app: in the caption, on screen,
or inside the video (shown, named or demoed). Many app accounts post content
(tips, skits) with no app in the caption and push the app on screen or at the
end, so never fail this rule on captions alone. If captions are silent, read `onscreen` from `video.js`
on the top video and two other recent ones, and look at their covers, before deciding.
An account whose bio pushes one app and whose videos stay on that app's topic
passes.
(Precedent, Dec 9, 2026: the user kept @maybellyyaps and @rc.yaps, Teleparty
named only in the bio, videos about long-distance couples.)

Lesson: @ascend_girl was first failed on captions, but its videos promote Depuff
on screen.

## 7. App account
Fail general creators who rotate several sponsors (for example Notewise,
TipsyChat and Walter Writes AI on one page), personal accounts with one sponsored
post, meme or sports pages with a stray app post, and accounts that stopped
promoting (latest posts all personal). An account that names one app in its bio
and handle ("riley | Flo App", "tpp_love8") is the typical pass.

## 8. Per-app limit
At most 3 passing accounts per app, each with a different format. "Different"
means a viewer would see a different video: who is on screen, what they do, how
the hook is delivered.

- Same: two girls doing everyday tasks with a boyfriend line on screen
  (@avagirltalk and @lily.girltea, both FollowOtter).
- Different: a dorm-room POV meme, faceless night b-roll of a girl's back with a
  quote, and a chest-down street clip of a guy with an "imagine..." line
  (three Equals accounts).
- Different (user's call, Dec 9, 2026): a guy's silent car selfie under a
  stacked life-goals list (@wytooreal) vs a girl's selfie under a confession
  paragraph (@victoria.blessed70), both Creed. Same silent-selfie-plus-text
  shell, but who is on screen and how the text reads differ.

When two accounts of one app share a format, keep one:
1. the one created on or after June 1, 2026, if only one of them is;
2. otherwise the one with more top-video views.
Record the other as a cut ("per-app limit: same format as @x"). If it has more
views than the one kept, list it as a possible swap.

Accounts already in the vault are never cut by a run: if a new find shares a
format with a vault account and would win the rule above, list it as a possible
swap in the run list and ask the user. (Precedent: the user kept
@makennadoescardio, newer, over @runwith.mia, which had more views.)

Check existing vault accounts for the app (`rebuild_vault.py` prints apps with 2+
accounts; grep `Accounts/` for the app name). An app at 3 vault accounts is full:
skip its creators (`darkugc_leads.py` already does).

## Ranking
Accounts created on or after June 1, 2026 rank first. Older accounts still pass.
Always record the creation date (`video.js` "created" or `profile.js` "created").

## Never include
Handles in `VAULT/_work/data/exclude.txt`, and anything already in the vault (`known_handles.py`).

## Numbers
Every number must come from a page read in this run. No estimates, no rounding up.
If a value could not be read, write "not read".
