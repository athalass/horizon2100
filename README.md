# horizon2100.com

Website of Horizon 2100 LLC. Plain HTML, CSS and JavaScript served by GitHub Pages (no build step).

- `index.html`: home page (reports, how a report is made, how we work, request form)
- `privacy.html`: privacy notice
- `styles.css`, `site.js`: styles and the request form (`FORM_URL` in site.js is empty until the Apps Script web app exists; the form then falls back to an email to info@horizon2100.com)

Before launch: remove `<meta name="robots" content="noindex, nofollow">` from both pages and fill in the bracketed parts of privacy.html.
