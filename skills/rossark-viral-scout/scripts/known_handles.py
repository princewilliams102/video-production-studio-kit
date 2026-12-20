#!/usr/bin/env python3
"""Print every handle already in the vault, so a run never re-checks or re-adds one.

Usage: python3 known_handles.py [VAULT] [--js]
  VAULT defaults to ~/Documents/App Formats Vault
  --js prints a JS line that stores the list in the TikTok tab (localStorage __known),
       handy for filtering candidate lists in the browser.

Sources: Accounts/*.md file names (active, cut and reference notes) plus
_work/data/known.txt (a JSON list of handles that were checked and failed) if present.
"""
import json, os, sys

args = [a for a in sys.argv[1:] if not a.startswith('--')]
vault = os.path.expanduser(args[0] if args else '~/Documents/App Formats Vault')
known = set()
acc = os.path.join(vault, 'Accounts')
if os.path.isdir(acc):
    known |= {f[:-3].lower() for f in os.listdir(acc) if f.endswith('.md')}
kt = os.path.join(vault, '_work', 'data', 'known.txt')
if os.path.exists(kt):
    for line in open(kt):
        line = line.strip()
        if line.startswith('['):
            known |= {h.lower().lstrip('@') for h in json.loads(line)}
        elif line and not line.startswith('#'):
            known.add(line.lower().lstrip('@'))
ex = os.path.join(vault, '_work', 'data', 'exclude.txt')  # handles never to include
if os.path.exists(ex):
    known |= {l.strip().lower().lstrip('@') for l in open(ex) if l.strip() and not l.startswith('#')}
out = sorted(known)
if '--js' in sys.argv:
    print("localStorage.setItem('__known', JSON.stringify(" + json.dumps(out) + ")); 'known " + str(len(out)) + "'")
else:
    print(len(out), 'known handles')
    print(' '.join(out))
