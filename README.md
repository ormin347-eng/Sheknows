# SheKnows

A mobile-first, single-page Next.js + Tailwind starter for a plain-language legal-rights and support-resource library.

## Run locally
1. Install Node.js 18.17+.
2. In this folder run `npm install`.
3. Run `npm run dev` and open http://localhost:3000.

## Included
- Five country datasets (Japan, United States, United Kingdom, Republic of Ireland, India), six topic cards each.
- Live country search, quick-select country pills, category filters, expandable cards, source links and clickable `tel:` support numbers.
- Copyable country summary, suggestion/flag form with local confirmation state, disclaimer modal, English/Japanese UI-label toggle.
- Quick Exit button and double-Escape (600ms) navigation to Google using `location.replace`.
- No analytics, account system, cookies, external API calls or server-side submission.

## Important implementation notes
- The suggestion form is intentionally a front-end demo: it does not transmit or persist submissions. Add a secure backend and moderation workflow before publishing community submissions.
- Legal content is a concise educational starting point, not legal advice. The United States and UK are not single-jurisdiction systems; state/nation-level rules may differ. Verify every entry and hotline with local counsel and the linked primary source before public launch.
- Quick Exit navigates away but cannot erase browser history, network logs, device records, downloads, monitoring software or traces on a shared device.
- This project does not guarantee anonymity or safety on a monitored device. Avoid adding analytics, third-party scripts or session replay tools if privacy is a requirement.
