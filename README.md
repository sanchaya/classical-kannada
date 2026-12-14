# ಅಭಿಜಾತ ಕನ್ನಡ ಸಂಚಯ (Classical Kannada Sanchaya)

A static portal that lists classical Kannada works in one place, with one search box that understands
Kannada script and English letters (for example `ಕುಮಾರವ್ಯಾಸ`, `kumaravyasa`, `kumaravyas`), and
filters by period and genre. It uses the Sanchaya portal design and logo. For now the cards don't link
out to other sites, and source details are kept for admins only, outside this site.

## Files

- `index.html`: the page.
- `js/data.js`: the catalogue, labels, map places and map outlines, built into the site so no separate
  data file is served. Don't edit it by hand; rebuild it as below.
- `js/search.js`: the Kannada-aware search (transliteration, loose spelling, small typos).
- `js/app.js`: the three tabs (home with search, timeline, map) and the detail view.
- `tools/build_data.py`: builds `js/data.js` from the data folder.
- `css/portal.css`: the Sanchaya portal stylesheet. `css/site.css`: additions for this portal.
- `fonts/`: Noto Sans Kannada, served locally (SIL Open Font License 1.1).

## Updating the catalogue

The data folder is kept outside this repository. It holds:

- `catalogue.csv`: one row per work, corpus, inscription or reference (UTF-8).
- `sanchaya.json`: the Kannada labels for periods and record types.
- `places.json`: places for the map, with approximate coordinates, and which works link to which place
  (seen there today, composed there, or the poet's home town).
- `map.json`: simplified outlines of Karnataka and its neighbours, from India state boundaries by
  DataMeet India community (CC BY 4.0).

After editing, rebuild and commit `js/data.js`:

```
python3 tools/build_data.py /path/to/data js/data.js
```

Catalogue columns:
`id, period, record_type, title_kannada, title_roman, alternate_titles, author_or_attribution,
composition_date, language, genre, survival_status, notes`

- A new `period` or `record_type` value needs a Kannada label in `sanchaya.json` to get a filter button.
- `survival_status` values starting with "survives" (and fragmentary, partly preserved, unfinished) count as
  "text survives"; the rest, apart from "reference", count as "attested only".
- Source columns (source type, repository, URLs, edition details, Internet Archive status) stay in the
  admin copy only.

## Running locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000/.

## GitHub Pages

Push this folder to a repository and turn on Pages for the default branch, root folder. The `.nojekyll`
file keeps Pages from processing the site.

## License

CC BY-SA 4.0, apart from the fonts (SIL Open Font License 1.1) and the map outlines (CC BY 4.0). See `LICENSE`.

## Work pages, texts and the sitemap

Every work has its own page at `/works/<id-lowercase>/` (for example `/works/kn-0046/`), and `/works/` lists them all by period.
To add a work's text, save it as `texts/<ID>.txt` (see `texts/README.md`).
After changing the catalogue or a text, run:

```
python3 tools/build_data.py /path/to/data js/data.js   # only when the catalogue changed
python3 tools/build_pages.py
```

`build_pages.py` writes the work pages, `sitemap.xml` and the offline service worker `sw.js`.
When CSS or JS changes, bump the `?v=` number in `index.html` first, then run it.

The site is an installable app (`manifest.webmanifest`, `sw.js`, `js/pwa.js`).

## Kannada and English

The site reads in Kannada or English. `js/i18n.js` picks the language (from `?lang=kn` or `?lang=en`, then the reader's saved choice, then the browser's languages) and draws the language switch in the top bar. Page text is written in both languages, as `<span data-l="kn">` and `<span data-l="en">`, and the stylesheet shows the reader's one. Kannada forms of the poets' names, dates, genres and status come from `i18n.json` in the data folder; `tools/build_data.py` adds them to `js/data.js`.

Each work has two pages, one per language, so search engines see plain HTML in one language: Kannada at `/works/<id>/` and English at `/en/works/<id>/` (the works list too, at `/works/` and `/en/works/`). `tools/build_pages.py` writes both, each with its own title and description, a canonical link, hreflang links to the other language, Open Graph and Twitter tags, and schema.org data (the work as a Book or CreativeWork, the page, and its breadcrumbs). On these pages the language switch opens the other page. `sitemap.xml` lists both pages with hreflang alternates; its `lastmod` is the day a page's content last changed, kept in `tools/lastmod.json`, so commit that file with the pages.

## Automatic rebuild

On every push to `main`, the workflow in `.github/workflows/build.yml` runs
`tools/build_pages.py` and commits the regenerated pages, `sitemap.xml`,
link-preview images and `sw.js` if anything changed. It can also be run by
hand from the Actions tab ("Build pages and sitemap", Run workflow).
