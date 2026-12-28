# Fading West 2027 Social Calendar: notes for Claude

This repo is the 2027 social calendar. There is no SharePoint calendar or Excel workbook; do not
create or update one. The site is static (no build step). Pushing to `main` redeploys it.

## Making changes
- All content lives in `data/posts.json` and `media/YYYY-MM/`. Follow `UPDATING.md`.
- Add files with `python3 tools/add_media.py YYYY-MM <files>`; it copies them, makes previews and prints the entries.
- A replaced graphic gets a new file name (`_r2`, `_r3`…); delete the old file and its `pv/` previews.
- On any change, set the top-level `updated` to today. For a change reviewers should notice, set the
  post's `updated` and a one-line `change`.
- Run `python3 tools/check.py` before every commit. Keep commits small and describe the post that changed.
- Don't commit test or sample posts. Test with a copy of the repo outside it.

## Content rules
- Dates and times in AP style in titles, captions and notes: "Jan. 4", "10:00 a.m." (Mountain Time).
- Statuses: Not Started, In Progress, Needs Review, Approved, Scheduled, Posted.
- Captions are per platform (`ig`, `fb`, `li`); Stories need no caption.
- Never put customer PII, credentials or salaries in posts.json, captions or notes.
- The site is meant to sit behind a Fading West sign-in (see `SETUP.md`). Until the repo is private,
  treat everything here as public: keep internal notes general.

## Page code
- `index.html`, `assets/app.css`, `assets/app.js`. Brand: navy #202A44, gold #F1B434, red #AF272F;
  Saira for headings, Montserrat for text.
- Platform previews pick the most specific variant per platform (`fbimage` beats `igfb`).
- Test changes in a browser (month, list, status views; open a post; mobile width) before pushing.
