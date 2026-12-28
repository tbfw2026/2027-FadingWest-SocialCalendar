# Fading West 2027 Social Calendar

The 2027 social media calendar for Fading West: one interactive page where the team sees what's
posting when, previews each post as it will look on Instagram, Facebook and LinkedIn, copies
captions, downloads final files and sends feedback in Teams.

There is no SharePoint calendar or Excel workbook behind it. This repo is the calendar.

## What's here

| Path | What it is |
| --- | --- |
| `index.html`, `assets/` | The page itself (plain HTML, CSS and JavaScript; no build step) |
| `data/posts.json` | Every post: date, time, status, captions, notes and files |
| `media/YYYY-MM/` | Final graphics and videos, with previews in `pv/` |
| `tools/add_media.py` | Copies new files into `media/` and makes their previews |
| `tools/check.py` | Checks `posts.json` before a push |
| `UPDATING.md` | How to add, change or remove a post |
| `SETUP.md` | How the site is hosted behind a Fading West sign-in |

## Views

- **Month:** a Monday-to-Sunday calendar. Each post shows its time, platforms and status.
- **List:** posts grouped by week (the default on phones).
- **Status:** the month's posts in columns from Not Started to Posted.
- **Search and filters:** by text, status, platform and campaign.
- **Post view:** platform previews, captions with character counts, downloads, a zip of all files,
  "Before posting" notes, **Feedback in Teams** and **Copy link** (opens straight to that post).

Links: add `#jan` … `#dec` to open a month, or `#post-id` to open a post.
