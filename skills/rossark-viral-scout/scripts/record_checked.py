#!/usr/bin/env python3
"""Remember handles that were checked and failed, so the next run skips them.

Usage: python3 record_checked.py VAULT handle1 handle2 ...
   or: python3 record_checked.py VAULT --from log.md   (every handle in the log's first table column)

Appends one JSON list line to VAULT/_work/data/known.txt (known_handles.py reads every
such line). Passing accounts need no entry: their notes in Accounts/ already count.
Re-check a failed handle on purpose only after a few weeks: accounts change.
"""
import json, os, re, sys

vault = os.path.expanduser(sys.argv[1])
rest = sys.argv[2:]
if rest[:1] == ['--from']:
    text = open(rest[1]).read()
    hs = re.findall(r'^\|\s*@?([A-Za-z0-9._]+)\s*\|', text, re.M)
    hs = [h for h in hs if h.lower() not in {'handle', 'account'}]
else:
    hs = rest
hs = sorted({h.lower().lstrip('@') for h in hs if h.strip()})
acc = os.path.join(vault, 'Accounts')
hs = [h for h in hs if not os.path.exists(os.path.join(acc, h + '.md'))]
path = os.path.join(vault, '_work', 'data', 'known.txt')
os.makedirs(os.path.dirname(path), exist_ok=True)
with open(path, 'a') as f:
    f.write(json.dumps(hs) + '\n')
print(f'recorded {len(hs)} checked handles in {path}')
