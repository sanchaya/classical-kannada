# ಅಭಿಜಾತ ಕನ್ನಡ ಸಂಚಯ (Classical Kannada Sanchaya)

A static portal that lists classical Kannada works in one place, with one search box that understands
Kannada script and English letters (for example `ಕುಮಾರವ್ಯಾಸ`, `kumaravyasa`, `kumaravyas`), and
filters by period and genre. It uses the Sanchaya portal design and logo. For now the cards don't link
out to other sites, and source details are kept for admins only, outside this site.

## Files

- `index.html`: the page.
- `data/catalogue.csv`: the catalogue, one row per work, corpus, inscription or reference. Edit it in any
  spreadsheet and save as CSV (UTF-8); nothing needs to be rebuilt.
- `data/sanchaya.json`: the Kannada labels for periods and record types. It also keeps a map of rows to
  Sanchaya platforms, which the page doesn't use for now.
- `data/places.json`: places for the map, with approximate coordinates, and which works link to which place
  (seen there today, composed there, or the poet's home town). Check and correct it here.
- `data/map.json`: simplified outlines of Karnataka and its neighbours, from India state boundaries by
  DataMeet India community (CC BY 4.0).
- `js/search.js`: the Kannada-aware search (transliteration, loose spelling, small typos).
- `js/app.js`: the three tabs (home with search, timeline, map) and the detail view.
- `css/portal.css`: the Sanchaya portal stylesheet. `css/site.css`: additions for this portal.
- `fonts/`: Noto Sans Kannada, served locally (SIL Open Font License 1.1).

## Catalogue columns

The public catalogue leaves out the source columns (source type, repository, URLs, edition details,
Internet Archive status). The full admin copy is kept separately and is not part of this site.


`id, period, record_type, title_kannada, title_roman, alternate_titles, author_or_attribution,
composition_date, language, genre, survival_status, notes`

- A new `period` or `record_type` value needs a Kannada label in `data/sanchaya.json` to get a filter button.
- `survival_status` values starting with "survives" (and fragmentary, partly preserved, unfinished) count as
  "text survives"; the rest, apart from "reference", count as "attested only".

## Running locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000/. Opening `index.html` straight from disk won't load the catalogue.

## GitHub Pages

Push this folder to a repository and turn on Pages for the default branch, root folder. The `.nojekyll`
file keeps Pages from processing the site.
