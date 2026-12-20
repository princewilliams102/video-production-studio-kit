#!/usr/bin/env python3
"""Rebuild the vault's format notes and indexes from the account notes' frontmatter.

Usage: python3 rebuild_vault.py [VAULT]   (default ~/Documents/App Formats Vault)

Reads every Accounts/*.md with `status: active` and writes:
- Formats/<format label>.md  one note per format type, accounts grouped by niche
- Formats.md                 table of format types with counts
- Niches.md                  every active account grouped by niche
Account notes are the source of truth: to move an account, edit its frontmatter
(format_type link + format/<tag>, niche_group + niche/<tag>, or status), then rerun.
Other notes in Formats/ (hand-written style notes) are left alone.
Also prints a per-app count so the 3-accounts-per-app limit is easy to check.
"""
import collections, json, os, re, sys

vault = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else '~/Documents/App Formats Vault')
here = os.path.dirname(os.path.abspath(__file__))
tax = json.load(open(os.path.join(here, 'taxonomy.json')))
FM = tax['formats']; NI = tax['niches']
fmt_file = lambda k: FM[k]['label'].replace(' / ', ' - ').replace('/', '-')


def views(n):
    n = float(n or 0)
    return f'{n/1e6:.1f}M' if n >= 1e6 else f'{n/1e3:.1f}K' if n >= 1e3 else str(int(n))


acc = []
for fn in sorted(os.listdir(os.path.join(vault, 'Accounts'))):
    if not fn.endswith('.md'):
        continue
    t = open(os.path.join(vault, 'Accounts', fn)).read()
    m = re.match(r'---\n(.*?)\n---\n', t, re.S)
    if not m:
        continue
    d = {}
    for line in m.group(1).split('\n'):
        if ':' in line:
            k, v = line.split(':', 1)
            d[k.strip()] = v.strip().strip('"')
    if d.get('status') != 'active':
        continue
    tg = re.search(r'^tags: \[(.*)\]', m.group(1), re.M)
    tg = [x.strip() for x in tg.group(1).split(',')] if tg else []
    ft = next((x.split('/', 1)[1] for x in tg if x.startswith('format/')), None)
    nt = d.get('niche_group') or next((x.split('/', 1)[1] for x in tg if x.startswith('niche/')), None)
    if ft not in FM or nt not in NI:
        print('skipped (format or niche tag missing or unknown):', fn, ft, nt)
        continue
    acc.append(dict(h=fn[:-3], app=d.get('app', ''), c=d.get('created', ''), new=d.get('new_account') == 'true',
                    top=float(d.get('top_views') or 0), ft=ft, nt=nt))

order = lambda a: (not a['new'], -a['top'])
line = lambda a: f"- [[{a['h']}]] · {a['app']} · {views(a['top'])} top · created {a['c']}{' · new' if a['new'] else ''}"
by_fmt = collections.defaultdict(lambda: collections.defaultdict(list))
by_n = collections.defaultdict(list)
for a in acc:
    by_fmt[a['ft']][a['nt']].append(a)
    by_n[a['nt']].append(a)

os.makedirs(os.path.join(vault, 'Formats'), exist_ok=True)
for ft, meta in FM.items():
    groups = by_fmt[ft]
    n = sum(len(v) for v in groups.values())
    out = ['---', f'tags: [format, format-type, format/{ft}]', f'format_tag: {ft}', f'accounts: {n}', '---',
           f"# {meta['label']}", '', meta['desc'], '', f'Tag: `#format/{ft}` · {n} active accounts', '',
           '## Accounts (by niche)', '']
    for nt in sorted(groups, key=lambda k: (-len(groups[k]), k)):
        out += [f'### {NI[nt]}'] + [line(a) for a in sorted(groups[nt], key=order)] + ['']
    open(os.path.join(vault, 'Formats', fmt_file(ft) + '.md'), 'w').write('\n'.join(out))

out = ['---', 'tags: [index, formats]', '---', '# Formats', '',
       'Format types used by the active accounts. Each has its own note listing accounts by niche.', '',
       '| Format type | Tag | Accounts | What it is |', '|---|---|---|---|']
for ft in sorted(FM, key=lambda k: -sum(len(v) for v in by_fmt[k].values())):
    n = sum(len(v) for v in by_fmt[ft].values())
    out.append(f"| [[{fmt_file(ft)}]] | `#format/{ft}` | {n} | {FM[ft]['desc']} |")
extra = sorted(f[:-3] for f in os.listdir(os.path.join(vault, 'Formats'))
               if f.endswith('.md') and f[:-3] not in {fmt_file(k) for k in FM})
if extra:
    out += ['', 'Hand-written style notes: ' + ', '.join(f'[[{e}]]' for e in extra)]
open(os.path.join(vault, 'Formats.md'), 'w').write('\n'.join(out) + '\n')

out = ['---', 'tags: [index, niches]', '---', '# Niches', '',
       f'All {len(acc)} active app accounts by niche. New = created after June 1, 2026.', '']
for nt in sorted(by_n, key=lambda k: (-len(by_n[k]), k)):
    out += [f'## {NI[nt]} ({len(by_n[nt])})', f'Tag: `#niche/{nt}`', '']
    out += [f"- [[{a['h']}]] · {a['app']} · [[{fmt_file(a['ft'])}]] · {views(a['top'])} · {a['c']}{' · new' if a['new'] else ''}"
            for a in sorted(by_n[nt], key=order)] + ['']
open(os.path.join(vault, 'Niches.md'), 'w').write('\n'.join(out))

def app_key(name):
    # "Tenmin AI", "Tenmin" and "tenmin app" count as one app
    k = re.sub(r'[^a-z0-9 ]', '', name.split(' (')[0].split(':')[0].lower())
    k = re.sub(r'\b(ai|app|the)\b', '', k)
    return re.sub(r'\s+', '', k)


apps = collections.Counter(app_key(a['app']) for a in acc
                           if not a['app'].startswith('—'))  # "—" marks multi-app accounts
print(f'{len(acc)} active accounts, {len(by_fmt)} format types, {len(by_n)} niches')
full = [f'{k} ({v})' for k, v in apps.most_common() if v >= 2]
print('apps with 2+ accounts:', ', '.join(full) or 'none')
