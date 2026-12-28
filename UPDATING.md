# Updating the calendar

Everything on the page comes from `data/posts.json` plus the files in `media/`.
Push to `main` and the site updates on its own within a minute or two.

## Add a post

1. Put the final files in the repo with previews:
   ```
   python3 tools/add_media.py 2027-03 ~/Downloads/2027_03_Social_SpringOpenHouse_1080x1350.png
   ```
   It prints the file entries to paste into the post (fill in each `alt`).
2. Add the post to `posts` in `data/posts.json` (order doesn't matter; the page sorts by date and time).
3. Set the top-level `updated` to today.
4. Run `python3 tools/check.py`, then commit and push.

A post with no artwork yet is fine: leave `variants` empty and add a `pending` line ("Waiting on
footage from the site."). It shows as "Art TBD" on the calendar.

## Change a post

Edit its fields. For a change reviewers should notice, set the post's `updated` to today and add a
one-line `change` ("New LinkedIn graphic", "Moved from March 3"). The post shows an **Updated** tag
for 7 days.

## Replace a graphic or video

Give the new file a **new name** (add `_r2`, `_r3`…) so browsers don't show the cached old one.
Run `add_media.py` on it, point the post at the new entry, and delete the old file and its
previews from `media/`.

## Remove a post

Delete it from `posts` and delete its files from `media/`.

## Post fields

```json
{
  "id": "spring-open-house",
  "date": "2027-03-08",
  "time": "10:00 a.m.",
  "title": "Spring Open House",
  "type": "Carousel",
  "campaign": "Events",
  "status": "Needs Review",
  "platforms": ["ig", "fb", "li", "story"],
  "captions": { "ig": "…", "fb": "…", "li": "…" },
  "notes": ["Confirm the RSVP link before posting."],
  "updated": "2027-02-20",
  "change": "New cover slide",
  "pending": "",
  "variants": [
    { "kind": "igfbcarousel", "label": "Carousel", "size": "1080 × 1350", "files": [ … ] },
    { "kind": "fbimage", "label": "Facebook", "size": "1080 × 1350", "files": [ … ] },
    { "kind": "liimage", "label": "LinkedIn", "size": "1200 × 627", "files": [ … ] }
  ]
}
```

- `id`: lowercase letters, digits and hyphens. It's the post's link (`#spring-open-house`). Not `jan` … `dec`.
- `date`: `YYYY-MM-DD`, 2027 only. `time`: like `10:00 a.m.` (Mountain Time).
- `status`: `Not Started`, `In Progress`, `Needs Review`, `Approved`, `Scheduled` or `Posted`.
- `platforms`: any of `ig`, `fb`, `li`, `story`.
- `captions`: per platform. A missing one falls back to `ig`. Identical captions show as one box.
- `notes`: shown as "Before posting" in the post view.
- `variants[].kind` says where a set of files goes:

| kind | Instagram | Facebook | LinkedIn | Stories |
| --- | :-: | :-: | :-: | :-: |
| `image`, `carousel` | ✓ | ✓ | ✓ | |
| `igfb`, `igfbcarousel` | ✓ | ✓ | | |
| `igcarousel` | ✓ | | | |
| `fbimage` | | ✓ | | |
| `liimage` | | | ✓ | |
| `story` | | | | ✓ |
| `reel` | ✓ (Reels) | ✓ (Reels) | ✓ (video) | |

  For each platform, the page previews the most specific set: an `fbimage` beats an `igfb`.
  A `reel` can add `liFile` for a separate LinkedIn cut.
- File entries: `file`, `bytes`, `preview`, `thumb`, `type`, `aspect` (`"1080/1350"`), `alt`;
  videos add `poster` and `note` (`"16 sec"`). `add_media.py` writes all of these.

Facebook previews follow Facebook's grid: when a multi-photo post starts with a landscape image,
Facebook crops it to about 3:2. Keep text on a landscape first slide well inside the edges, or give
Facebook its own `fbimage`.

## Feedback button

`feedback` in `posts.json` sets where **Feedback in Teams** goes:

```json
"feedback": { "label": "Marketing › 2027 social content in Teams", "url": "https://teams.cloud.microsoft/l/channel/…" }
```

The button copies the post's title, date and link, then opens that channel so the reviewer can paste
it and add their feedback. To use a different channel, copy its link in Teams (… › Get link to
channel) and replace `url` and `label`.
