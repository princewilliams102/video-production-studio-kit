# Choosing a format type and a niche

Keys and labels live in `scripts/taxonomy.json`. Pick by what the **top video
and most recent videos look like**, judged from covers and first seconds, not from
the caption.

## Format types

| key | label | pick it when |
|---|---|---|
| talking-head | UGC talking head | a person talks to camera; the app is named or shown while they talk |
| selfie-text-hook | UGC selfie with text hook | a silent or music-only selfie or lifestyle clip where on-screen text carries it |
| skit-pov | UGC skit / POV meme | an acted skit, POV, reaction or emotional moment; the app is the punchline or the reason |
| app-talks-back | UGC app talks back | the creator talks with an AI tutor or voice on a phone or tablet, subtitled |
| reaction-demo | UGC reaction + screen demo | the creator reacts while the app screen is shown (held up, split screen, cut-in) |
| screen-recording | Screen recording | faceless recording of the app or game screen, or a hands-only device POV |
| text-story | Text story (chat screen) | an iMessage or DM conversation plays out on screen |
| photo-carousel | Photo carousel | a swipeable photo post: meme, ranking, before/after, listicle |
| aesthetic-broll-text | Faceless b-roll with text | stock or aesthetic footage, no face and no talking, with a quote or tip on top |
| animated | Animated / illustrated | 2D or 3D animation, mascots, pixel art |
| ai-generated | AI-generated video | made with AI video tools (characters, form demos) |
| widget-demo | Widget / lock-screen demo | the app working on a lock screen or home-screen widget |
| explainer | Faceless explainer | editorial or 3D explainer: face-analysis overlays, anatomy, clean headlines |

Close calls:
- Selfie with a line of text and no acting: `selfie-text-hook`. The same selfie
  acted out (crying, celebrating, a punchline): `skit-pov`.
- A person filmed without their face (back, chest down) over footage: `aesthetic-broll-text`.
- Hands on an iPad or phone, no face: `screen-recording`.

The type is a coarse group. The one-line `format` field is where the real format
is described, and it decides rule 8 (same format or not).

## Niches

language-learning, study, beauty-skincare, fitness, food-nutrition,
womens-health, mental-health, dating-relationships, faith, quit-habits,
sleep-alarms, music, games, pets, ai-creative, ai-companion, productivity,
money, motivation, astrology (horoscopes, tarot, zodiac love forecasts).

Pick the niche of the app, not of a single video. If none fits, the closest one
is better than a new key. Add a new key to `taxonomy.json` only when several
accounts would share it, and tell the user.
