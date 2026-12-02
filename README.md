# BoardPositions.com

Advisory boards for startups and small businesses. Static site served by GitHub Pages from `main`.

## Editing

Page content lives in `src/*.html`. Shared header, footer and `<head>` are in `build.py`.

```bash
python3 build.py
```

This writes the finished pages to the repo root. Commit both `src/` and the built pages; pushing to `main` deploys.

- Styles: `assets/site.css`. Scripts: `assets/site.js` (menu, forms), `builder.js`, `equity.js`, `seats.js`.
- Bump `ASSET_VERSION` in `build.py` after changing CSS or JS so browsers fetch the new files.
- Sign-up forms are not connected yet. Set `FORM_ENDPOINT` in `assets/site.js` to start receiving them.
- Open seats in `assets/seats.js` are example listings.
