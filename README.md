# horizon2100.com

Website of Horizon 2100 LLC. Plain HTML, CSS and JavaScript served by GitHub Pages at https://horizon2100.com (no build step). Styles are inside each page.

- `index.html`: home page (the three reports, the method in brief, prices, questions, request form)
- `sample-college.html`, `sample-state.html`, `sample-county.html`: sample reports. Each averages several real places; names are withheld and figures rescaled
- `files/`: the sample college executive summary (PDF). The full sample report is sent on request and is not in this repository
- `method.html`: how the model works and the other methods it supports
- `pricing.html`: price list and buying terms
- `legal.html` and the legal pages: `terms.html`, `privacy.html`, `engagement.html`, `independence.html`, `accessibility.html`
- `site.js`: the request form. It posts to the Google Apps Script in `tools/forms/Code.gs`, which stores each request in the Sheet "Horizon 2100: report requests" and emails it. The request starts with "Asked for:", for example a free executive summary report
- `preview/`: redirects the old preview link to the home page
