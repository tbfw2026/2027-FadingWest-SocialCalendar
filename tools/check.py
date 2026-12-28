#!/usr/bin/env python3
"""Check data/posts.json before pushing. Exits non-zero if anything is wrong.

Usage: python3 tools/check.py
"""
import json, os, re, sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATUSES = {'Not Started', 'In Progress', 'Needs Review', 'Approved', 'Scheduled', 'Posted'}
KINDS = {'image', 'carousel', 'igfb', 'igfbcarousel', 'igcarousel', 'fbimage', 'liimage', 'story', 'reel'}
PLATFORMS = {'ig', 'fb', 'li', 'story'}
MONTHS = {'jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'}


def main():
    path = os.path.join(ROOT, 'data', 'posts.json')
    try:
        d = json.load(open(path, encoding='utf-8'))
    except Exception as ex:
        sys.exit(f'posts.json does not parse: {ex}')
    errs, year = [], int(d.get('year', 2027))
    posts = d.get('posts', [])
    ids = Counter(p.get('id') for p in posts)
    for i, p in enumerate(posts):
        tag = p.get('id') or f'post #{i + 1}'
        if not p.get('id') or not re.fullmatch(r'[a-z0-9-]+', p['id']) or p['id'] in MONTHS:
            errs.append(f'{tag}: id must be lowercase letters, digits and hyphens, and not a month key')
        if ids[p.get('id')] > 1:
            errs.append(f'{tag}: id is used more than once')
        if not re.fullmatch(rf'{year}-\d\d-\d\d', p.get('date', '')):
            errs.append(f'{tag}: date must be YYYY-MM-DD in {year}')
        if p.get('status') not in STATUSES:
            errs.append(f'{tag}: status "{p.get("status")}" is not one of {sorted(STATUSES)}')
        if not p.get('title'):
            errs.append(f'{tag}: missing title')
        for x in p.get('platforms', []):
            if x not in PLATFORMS:
                errs.append(f'{tag}: unknown platform "{x}"')
        for v in p.get('variants', []):
            if v.get('kind') not in KINDS:
                errs.append(f'{tag}: unknown variant kind "{v.get("kind")}"')
            for f in v.get('files', []) + ([v['liFile']] if v.get('liFile') else []):
                for k in ('file', 'preview', 'thumb', 'poster'):
                    if f.get(k) and not os.path.exists(os.path.join(ROOT, f[k])):
                        errs.append(f'{tag}: {k} not found: {f[k]}')
    if errs:
        print('\n'.join(errs))
        sys.exit(1)
    print(f'OK: {len(posts)} posts')


if __name__ == '__main__':
    main()
