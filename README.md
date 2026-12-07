# horizon2100.com

Repository: athalass/horizon2100. Served by GitHub Pages at https://horizon2100.com once the custom domain is set (until then https://athalass.github.io/horizon2100/).

Website of Horizon 2100 LLC. Plain HTML, CSS and JavaScript served by GitHub Pages (no build step).

- `index.html`: home page (reports with starting prices, how a report is made, how we work, request form)
- `pricing.html`: price guide (list prices, year one with annual renewal, buying terms)
- `legal.html` and the legal pages: `terms.html`, `privacy.html`, `engagement.html`, `independence.html`, `accessibility.html` (adapted from the workforce2100.ai versions of Nov 2026)
- `tools/forms/Code.gs`: the Google Apps Script that stores form requests in the Sheet "Horizon 2100: report requests" and emails them (setup steps at the top of the file)
- `styles.css`, `site.js`: styles and the request form (`FORM_URL` in site.js is empty until the Apps Script web app exists; the form then falls back to an email to info@horizon2100.com)

Before launch: remove `<meta name="robots" content="noindex, nofollow">` from every page; when the request form is connected to a Google Sheet, update section 2 of privacy.html.
