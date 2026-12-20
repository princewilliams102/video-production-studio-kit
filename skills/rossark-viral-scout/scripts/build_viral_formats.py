#!/usr/bin/env python3
"""Build the format-first part of the vault: Viral Formats.md and the Viral Formats/ folder.

Usage: python3 build_viral_formats.py [VAULT]   (default ~/Documents/App Formats Vault)

Source of truth: VAULT/_work/data/viral_formats.json (one entry per specific, copyable
format, with its recipe, hook, production needs and the accounts that prove it).
Account numbers (app, niche, top views, created) are read from Accounts/*.md, so rerun
after any re-check. Active and reference accounts count; cut accounts are ignored.
Prints active accounts that are not in any format yet, so new finds get assigned.
Everything in Viral Formats/ is regenerated: do not hand-edit it, edit the JSON.
"""
import collections, json, os, re, shutil, sys

vault = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else '~/Documents/App Formats Vault')
here = os.path.dirname(os.path.abspath(__file__))
NI = json.load(open(os.path.join(here, 'taxonomy.json')))['niches']
cfg = json.load(open(os.path.join(vault, '_work', 'data', 'viral_formats.json')))
OUT = os.path.join(vault, 'Viral Formats')
NEW_SINCE = '2026-06-01'

HOOKS = {
    'Question to the audience': ['sad-selfie-question', 'ask-the-natives', 'dm-what-would-you-say', 'money-confession'],
    'Relatable confession line': ['girl-tea-chore', 'learner-struggle-face', 'skincare-relatable-hook', 'couple-diary-line', 'app-slipped-in-text',
                                  'meme-reaction-line', 'dreamy-quote-broll', 'ai-chat-confession', 'gym-pov-skit'],
    'POV skit': ['alarm-torture', 'student-pov-skit', 'ai-helper-caught', 'bad-vs-good-bf', 'cat-meme-explains'],
    'Storytime or cliffhanger': ['storytime-app-payoff', 'text-story', 'drama-to-song', 'new-obsession-game', 'language-partner-chat'],
    'Bold claim or warning': ['warning-from-god', 'tips-to-camera', 'hot-take-host', 'food-expose', 'motivational-edit', 'glow-up-tips-faceless', 'game-fan-guide'],
    'Quiz or challenge': ['who-said-it-quiz', 'guess-the-song', 'viewer-challenge', 'how-do-you-say-x'],
    'Before/after or wrong vs right': ['wrong-vs-right', 'transformation-showcase', 'creative-app-tutorial', 'budget-meal-challenge'],
    'List or ranking': ['ranking-carousel', 'ranking-user-bars', 'food-closeup-list', 'rizz-carousel'],
    'The app as the show': ['ai-tutor-crashes-out', 'shocked-face-device', 'device-pov-line', 'widget-demo', 'split-screen-reaction',
                            'satisfying-visual', 'screen-for-pets', 'app-toggle-template', 'face-analysis'],
    'Character or mascot': ['mascot-explainer', 'pixel-pet', 'cartoon-vs-extreme', 'ai-character-meme', 'mannequin-3d', 'count-along'],
    'Progress or journey': ['learner-progress', 'milestone-carousel', 'song-tutorial-selfie'],
}
HOOK_OF = {i: h for h, ids in HOOKS.items() for i in ids}
EFFORT = {'low': 'Low: one person and a phone', 'med': 'Medium: editing, props, two people or a device setup', 'high': 'High: animation, 3D or AI video'}
FACE = {'yes': 'Face on camera', 'no': 'No face needed', 'optional': 'Face optional'}


def views(n):
    n = float(n or 0)
    return f'{n/1e6:.1f}M' if n >= 1e6 else f'{n/1e3:.1f}K' if n >= 1e3 else str(int(n))


ALIAS = {'Tenmin AI': 'Tenmin', 'Claude tips; sponsored Higgsfield': 'No own app (AI tool tips)',
         'Hairu + LookAwake AI + Trimr': 'Hairu, LookAwake AI, Trimr'}


def short_app(a):
    a = a.strip().strip('"')
    if a.startswith('—'):
        a = a.lstrip('— ').strip('( )')
    else:
        a = re.split(r' \(| - |: | \| | — ', a)[0].strip()
    return ALIAS.get(a, a) or 'unknown'


def fname(s):
    s = s.replace('/', '-').replace(':', ' -')
    return re.sub(r'[\[\]#|^?]', '', s).strip()


acc = {}
for fn in sorted(os.listdir(os.path.join(vault, 'Accounts'))):
    if not fn.endswith('.md'):
        continue
    t = open(os.path.join(vault, 'Accounts', fn)).read()
    m = re.match(r'---\n(.*?)\n---', t, re.S)
    if not m:
        continue
    d = {}
    for line in m.group(1).split('\n'):
        if ':' in line and not line.startswith(' '):
            k, v = line.split(':', 1)
            v = v.strip()
            d[k.strip()] = v[1:-1] if len(v) > 1 and v[0] == v[-1] == '"' else v
    if d.get('status') not in ('active', 'reference'):
        continue
    h = fn[:-3]
    d.update(cfg.get('reference_extra', {}).get(h, {}))
    created = (d.get('created') or '')[:10]
    acc[h] = {
        'h': h, 'status': d['status'], 'app': short_app(d.get('app', '')), 'app_full': d.get('app', ''),
        'niche': d.get('niche_group', ''), 'views': float(d.get('top_views') or 0), 'url': d.get('top_url', ''),
        'created': created, 'new': created >= NEW_SINCE, 'fmt': d.get('format', ''),
        'cover': os.path.exists(os.path.join(vault, 'Covers', h + '.jpg')),
    }

F = cfg['formats']
byid = {f['id']: f for f in F}
for f in F:
    rows = sorted((acc[h] for h in f['accounts'] if h in acc), key=lambda a: -a['views'])
    f['rows'] = rows
    f['apps'] = sorted({a['app'] for a in rows})
    f['niches'] = sorted({a['niche'] for a in rows if a['niche']})
    f['peak'] = rows[0]['views'] if rows else 0
    f['new_hits'] = [a for a in rows if a['new'] and a['views'] >= 1e5]
    n_apps, n_acc = len(f['apps']), len(rows)
    f['proof_rank'] = 3 if n_apps >= 3 else 2 if n_apps == 2 else 1 if n_acc >= 2 else 0
    f['proof'] = ['One account', 'One app, several accounts', 'Two apps', f'{n_apps} apps'][f['proof_rank']]
    f['file'] = fname(f['name'])
    f['hookfam'] = HOOK_OF.get(f['id'], 'Other')
F.sort(key=lambda f: (-f['proof_rank'], -len(f['apps']), -f['peak']))
def L(f, sep='|'):
    alias = re.sub(r'[\[\]|]', '', f['name'])
    return f"[[{f['file']}]]" if alias == f['file'] else f"[[{f['file']}{sep}{alias}]]"


LT = lambda f: L(f, '\\|')  # inside a markdown table the pipe must be escaped
nl = lambda k: NI.get(k, k or 'other')

if os.path.isdir(OUT):
    shutil.rmtree(OUT)
os.makedirs(OUT)

for f in F:
    hooks = []
    for a in f['rows']:
        for q in re.findall(r"\('([^()]{8,160}?)'\)", a['fmt']):
            hooks.append((q, a['h']))
    tags = ['viral-format', f"vformat/{f['id']}", f"effort/{f['effort']}", f"face/{f['face']}",
            'proof/' + ['single', 'one-app', 'two-apps', 'three-plus-apps'][f['proof_rank']]]
    tags += [f'niche/{n}' for n in f['niches']]
    o = ['---', f"tags: [{', '.join(tags)}]", f"type: \"[[{fname(f['type'])}]]\"", f"proof: \"{f['proof']}\"",
         f"apps: {len(f['apps'])}", f"accounts: {len(f['rows'])}", f"peak_views: {int(f['peak'])}",
         f"effort: {f['effort']}", f"face: {f['face']}", f"hook_family: \"{f['hookfam']}\"", '---',
         f"# {f['name']}", '',
         f"Type: [[{fname(f['type'])}]] · Proven on: **{f['proof']}** ({len(f['rows'])} accounts) · Peak: **{views(f['peak'])}** · "
         f"Effort: {f['effort']} · {FACE[f['face']]}", '']
    covers = [a for a in f['rows'] if a['cover']][:3]
    if covers:
        o += [' '.join(f"![[Covers/{a['h']}.jpg|150]]" for a in covers), '']
    o += ['## The recipe', f['recipe'], '', '## Hook to copy', f['hook'], '']
    if hooks:
        o += ['Real hooks from the accounts:'] + [f"- \"{q}\" ([[{h}]])" for q, h in hooks[:6]] + ['']
    o += ['## Where the app shows', f['app_place'], '', '## Why it works', f['why'], '',
          '## What you need', f"- {FACE[f['face']]}; voice: {f['voice']}", f"- Effort: {EFFORT[f['effort']]}", f"- {f['needs']}", '',
          '## Proof', '| Account | App | Niche | Top video | Created |', '|---|---|---|---|---|']
    for a in f['rows']:
        top = f"[{views(a['views'])}]({a['url']})" if a['url'] else views(a['views'])
        o.append(f"| [[{a['h']}]] | {a['app']} | {nl(a['niche'])} | {top} | {a['created'] or '?'}{' (new)' if a['new'] else ''} |")
    if f['new_hits']:
        o += ['', f"Works for new accounts: {', '.join(f'[[{a['h']}]] ({views(a['views'])})' for a in f['new_hits'])} "
                  f"hit 100K+ on accounts created after {NEW_SINCE}."]
    o += ['', '## Apps using it', ', '.join(f['apps']), '', '## Niches', ', '.join(nl(n) for n in f['niches'])]
    if f['related']:
        o += ['', '## Related formats', ', '.join(L(byid[r]) for r in f['related'] if r in byid)]
    o += ['', f"Hook family: [[By hook#{f['hookfam']}|{f['hookfam']}]] · All formats: [[Viral Formats]]"]
    open(os.path.join(OUT, f['file'] + '.md'), 'w').write('\n'.join(o) + '\n')

# Index
pr = collections.Counter(f['proof_rank'] for f in F)
o = ['---', 'tags: [index, viral-formats]', '---', '# Viral Formats', '',
     f"{len(F)} specific, copyable formats behind {sum(len(f['rows']) for f in F)} checked app accounts. "
     'Each format note has the recipe, a hook to copy, where the app shows, what you need to film it, and the accounts that prove it works.', '',
     f"Proof: {pr[3]} formats work across 3+ apps, {pr[2]} across two apps, {pr[1]} on several accounts of one app, {pr[0]} on one account so far.", '',
     'Other views: [[By niche]] · [[By app]] · [[By hook]] · [[By effort]] · [[By type]]', '',
     '| Format | Proven on | Accounts | Peak | New-account hits | Effort | Face | Niches |', '|---|---|---|---|---|---|---|---|']
for f in F:
    o.append(f"| {LT(f)} | {f['proof']} | {len(f['rows'])} | {views(f['peak'])} | {len(f['new_hits'])} | {f['effort']} | {f['face']} | "
             f"{', '.join(nl(n).split(' /')[0] for n in f['niches'])} |")
o += ['', 'Proven on = how many different apps got views with it (more apps = less luck, more format). '
      f'New-account hits = accounts created after {NEW_SINCE} that reached 100K+ with it.',
      'Source: _work/data/viral_formats.json, built by build_viral_formats.py. Do not edit these notes by hand.']
open(os.path.join(vault, 'Viral Formats.md'), 'w').write('\n'.join(o) + '\n')


def table(fs):
    r = ['| Format | Proven on | Peak | Effort | Face |', '|---|---|---|---|---|']
    return r + [f"| {LT(f)} | {f['proof']} | {views(f['peak'])} | {f['effort']} | {f['face']} |" for f in fs]


# By niche
o = ['---', 'tags: [index, viral-formats]', '---', '# Formats by niche', '',
     'For each niche: the formats that got app accounts views there, strongest first, with the account count in that niche.', '']
nfs = collections.defaultdict(list)
for f in F:
    for n in f['niches']:
        nfs[n].append(f)
for n in sorted(nfs, key=lambda n: -sum(sum(1 for a in f['rows'] if a['niche'] == n) for f in nfs[n])):
    o += [f'## {nl(n)}', '| Format | Accounts here | Best here | Proven on |', '|---|---|---|---|']
    for f in sorted(nfs[n], key=lambda f: -max(a['views'] for a in f['rows'] if a['niche'] == n)):
        here_ = [a for a in f['rows'] if a['niche'] == n]
        o.append(f"| {LT(f)} | {len(here_)} | {views(here_[0]['views'])} ([[{here_[0]['h']}]]) | {f['proof']} |")
    o.append('')
open(os.path.join(OUT, 'By niche.md'), 'w').write('\n'.join(o))

# By app
apps = collections.defaultdict(list)
for f in F:
    for a in f['rows']:
        apps[a['app']].append((f, a))
o = ['---', 'tags: [index, viral-formats]', '---', '# Formats by app', '',
     f"{len(apps)} apps. Apps using more than one format first: they show which formats a brand runs side by side.", '',
     '| App | Niche | Formats | Accounts |', '|---|---|---|---|']
for app in sorted(apps, key=lambda k: (-len({f['id'] for f, _ in apps[k]}), -len(apps[k]), k.lower())):
    fs = {f['id']: f for f, _ in apps[app]}
    o.append(f"| {app} | {nl(apps[app][0][1]['niche']).split(' /')[0]} | {', '.join(LT(f) for f in fs.values())} | "
             f"{', '.join(f'[[{a['h']}]]' for _, a in apps[app])} |")
open(os.path.join(OUT, 'By app.md'), 'w').write('\n'.join(o) + '\n')

# By hook
o = ['---', 'tags: [index, viral-formats]', '---', '# Formats by hook', '',
     'The same hook idea shows up in different video types. Grouped by what makes people stop.', '']
for h in list(HOOKS) + ['Other']:
    fs = [f for f in F if f['hookfam'] == h]
    if fs:
        o += [f'## {h}'] + table(fs) + ['']
open(os.path.join(OUT, 'By hook.md'), 'w').write('\n'.join(o))

# By effort
o = ['---', 'tags: [index, viral-formats]', '---', '# Formats by effort', '',
     'What it takes to make each one. Start with low effort and no face if you need volume fast.', '']
for e in ('low', 'med', 'high'):
    for fc in ('no', 'optional', 'yes'):
        fs = [f for f in F if f['effort'] == e and f['face'] == fc]
        if fs:
            o += [f"## {EFFORT[e].split(':')[0]} effort, {FACE[fc].lower()}"] + table(fs) + ['']
open(os.path.join(OUT, 'By effort.md'), 'w').write('\n'.join(o))

# By type
o = ['---', 'tags: [index, viral-formats]', '---', '# Formats by type', '',
     'The 13 broad types in [[Formats]] split into these specific formats.', '']
for t in sorted({f['type'] for f in F}, key=lambda t: -sum(len(f['rows']) for f in F if f['type'] == t)):
    o += [f'## [[{fname(t)}]]'] + table([f for f in F if f['type'] == t]) + ['']
open(os.path.join(OUT, 'By type.md'), 'w').write('\n'.join(o))

assigned = {h for f in F for h in f['accounts']}
missing = sorted(h for h, a in acc.items() if h not in assigned)
gone = sorted(h for h in assigned if h not in acc)
print(f"{len(F)} formats, {len(assigned & set(acc))} accounts -> {OUT}")
print('proof:', dict(collections.Counter(f['proof'] if f['proof_rank'] < 3 else '3+ apps' for f in F)))
if missing:
    print('NOT IN ANY FORMAT (add to viral_formats.json):', ', '.join(missing))
if gone:
    print('In the JSON but no longer active (cut or missing):', ', '.join(gone))
