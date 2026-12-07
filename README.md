# klemenahmetovic.com

Plain HTML, served by GitHub Pages from the `main` branch. There's no framework and nothing to install. Push to `main` and the site updates in about a minute.

Preview locally:

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765.

## Files

| Path | What it is |
|---|---|
| `index.html` | Home |
| `consulting/` | Consulting page |
| `projects/` | Projects |
| `notes/` | Notes index. `notes/_template.html` is the template for a new note |
| `_drafts/` | Unpublished notes. Never built or linked |
| `work-with-me/` | Old URL. Sends visitors to `/consulting/` |
| `site.css` | All styles |
| `flip.js` | Sets which way the page turns between pages |
| `clock.js` | The Ljubljana clock in the footer |
| `mini.js` | The little drawing of Klemen on the home page. He climbs down from the name, walks to "Book a call" and holds up a sign, once per visit. The sign text is `SIGN_TEXT` at the top of the file |
| `og.png` | Share image, 1200×630 |
| `robots.txt`, `sitemap.xml` | For search engines. Update the sitemap when a page is added |
| `404.html`, `lander/` | Not found page, and a redirect for an old GoDaddy URL |
| `_config.yml` | Tells GitHub Pages which files to keep off the live site |

The header, navigation and footer are repeated in every page. If you change one, change them all.

GitHub Pages skips anything whose name starts with an underscore, which is how `_drafts/` and `notes/_template.html` stay off the live site. **The repository is public**, though, so anything committed to `_drafts/` can still be read on GitHub.

## Still to fill in

Search the code for `TODO` to find each of these.

| What | Where | How |
|---|---|---|
| CV PDF | Links marked `data-cv` | Export a CV without the phone number and save it as `cv.pdf` in the root. `.gitignore` ignores PDFs on purpose, so add it with `git add -f cv.pdf` after checking it. Point the `data-cv` links at `/cv.pdf`, and on the home page change "CV, on request" to "CV, PDF" |
| Side project status and links | `projects/index.html` | See below |
| Selected side projects | `projects/index.html`, `TODO(SELECTED)` | Two or three side projects, each with one line on what it does and what you learned. Then uncomment the section |
| Testimonials | `consulting/index.html`, `TODO(TESTIMONIALS)` | One or two real quotes with name and role. Then uncomment the section |
| Notes | `_drafts/` | See "Adding a note" |

## Booking link

"Book a call" links are marked `data-booking` and go to https://calendly.com/klemena. To change it, update every link with that attribute (home, consulting, the note template and the drafts).

## Projects

The Projects page leads with products shipped at work (Shipped), then side projects in one list.

Each side project row has `data-status` and `data-url`.

1. Set `data-status` to `Live`, `Beta` or `In progress`. For Live and Beta, add it to the visible platform text, for example `iOS · Live`. In progress shows nothing.
2. If the project has a link, set `data-url` and wrap the name in a link: `<a href="URL" target="_blank" rel="noopener"><span class="n">OK Notes</span></a>`. With no link, leave the name as plain text.

## Adding a note

1. Start from the draft in `_drafts/`, or copy `notes/_template.html`.
2. Fill in every placeholder: title, description, slug, the two dates and the body. Delete the instructions comment at the top.
3. Save it as `notes/<slug>/index.html` and delete the draft.
4. Add a line for it at the top of the list in `notes/index.html` (look for `NOTES-LIST`).
5. Add it to the Notes section on the home page (`NOTES-HOME`). Keep only the three newest.
6. Add its URL to `sitemap.xml`.
7. For the first note only:
   * Show the Notes link in the navigation. In `index.html`, `consulting/index.html`, `projects/index.html` and `notes/index.html`, replace the `NOTES-NAV` comment with the link it contains.
   * Uncomment the `NOTES-HOME` section on the home page.
   * In `notes/index.html`, delete the `NOTES-NOINDEX` and `NOTES-EMPTY` lines.
   * Add `https://klemenahmetovic.com/notes/` to `sitemap.xml`.
8. Preview locally, then commit and push.

### Rules for notes

* 300 to 500 words, one idea per note.
* No company metrics, and nothing confidential about a past employer. That includes credit policy details, scorecard thresholds, risk appetite and internal processes. Describe how you think about the problem, not what a specific employer did.
* The same copy rules as the rest of the site, below.

## Copy rules

* UK English.
* No em dashes, en dashes or hyphens as punctuation. Use full stops, commas or colons. Date ranges keep their current format.
* Sentence case for labels and headings.
* Avoid "passionate", "excited", "leverage", "seamless", "cutting edge" and similar words.
* No aphorisms, no punchy one line closers, and no lists of three just for rhythm.
* No company metrics anywhere on the site: no portfolio sizes, revenue, volumes, conversion rates or percentages. Describe what was owned and built, never how much.
