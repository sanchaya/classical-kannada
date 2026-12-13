# Texts

Put a work's text here as `<ID>.txt`, using the record ID from the catalogue (for example `KN-0046.txt`).
UTF-8 plain text. Separate stanzas or paragraphs with a blank line; line breaks inside a stanza are kept.
Then run `python3 tools/build_pages.py`, and the text shows on that work's page at `/works/<id-lowercase>/` (for example `/works/kn-0046/`).
A paragraph that starts with `## ` shows as a heading (for example a chapter name).
After adding or changing a text, also run `node tools/build_text_index.js`, so the home page search finds words inside the text.
