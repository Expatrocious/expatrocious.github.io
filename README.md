# expatrocious.github.io

I give AI one everyday problem at a time. You get the fix for free.

Every guide has its own page with the message to copy, the steps, and what can go wrong. Plain HTML and CSS, no trackers, nothing loaded from other companies.

## How it is made
- `content/guides.json` holds every guide, `content/stack.json` my setup. `python3 build.py` makes all pages out of them (`index.html`, `guides/<id>/`, `stack/`, `vault/`, `thanks.html`, `404.html`, `sitemap.xml`). Don't edit those by hand.
- **A new video:** add one guide to `content/guides.json` (kind: `build`, `fix`, `cancel`, `protect`, `automate` or `learn`; a title of nine words at most; one line; time, cost, what you need; the message; the steps), put its picture into `assets/covers/<id>.webp` (480 x 640) and the preview for shared links into `assets/share/<id>.jpg` (1200 x 630, cut out of the title cover with `~/Projects/expatrocious/episodes/common/share.py`), run `python3 build.py`, look at it, push. The front page stays the same length for the reader: one line per guide.
- **`"hold": true`**: the page is online and links to it work, but the front page, the lists and search engines don’t show it yet. For videos that are planned but not out. Take it away on the day of the video.
- **Two videos about the same thing** share one guide. The older id goes into `also`.
- Links in old posts look like `/#old-tablet`. They open the guide's page (`assets/site.js`), so ids never change.
- `map/` and `card/` are pages of their own. `tools/` holds small free scripts. `vault/` is what people get by email and is not in search engines.

Code for the builds: [github.com/Expatrocious](https://github.com/Expatrocious).

## So people find what they saw in a video
In `content/guides.json` every guide has `seen` (the titles of its videos) and `words` (what people type or comment, for example `ipod`). Both are only for the search. With `out` (day of the newest post), `name` (short name) and a cover in `assets/covers/`, the guide stands in the row "Which video did you see?" at the top: newest first, then the one with `top` (the most watched). `also` makes short addresses: `/ipod`, `/tablet`.
