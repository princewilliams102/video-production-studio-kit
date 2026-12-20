#!/usr/bin/env python3
"""Print one JS line that stores grid.js, profile.js and video.js in the TikTok tab.

Usage: python3 make_loader.py
Run the printed line once in a tiktok.com tab (javascript_tool). Then on each page run
    await eval(localStorage.__grid)      (profile grid)
    await eval(localStorage.__profile)   (bio, created date, captions)
    await eval(localStorage.__video)     (exact numbers on a video page)
instead of pasting the files every time. Storage is per site, so it survives page loads.
When the run ends, remove the keys:
    ['__grid','__profile','__video','__known'].forEach(k => localStorage.removeItem(k))
"""
import json, os

here = os.path.dirname(os.path.abspath(__file__))
parts = []
for key, fn in [('__grid', 'grid.js'), ('__profile', 'profile.js'), ('__video', 'video.js')]:
    parts.append(f"localStorage.setItem({json.dumps(key)}, {json.dumps(open(os.path.join(here, fn)).read())});")
print(' '.join(parts) + " 'stored grid, profile, video'")
