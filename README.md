# research-form-example

A **boilerplate** research-data application built on
[`@rdsc/research-form-core`](https://www.npmjs.com/package/@rdsc/research-form-core)
with entirely made-up datasets. Copy this repository as a starting point for a new research data
centre: replace the content in `src/content` with your own and keep the engine.

Everything a centre customises lives in `src/content` (datasets, identifiers,
certifications, required documents, feature flags, branding). The engine renders
from that content and contains no institution-specific logic of its own.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173  (external.html = external, internal.html = internal)
npm test
npm run build    # -> dist/
```

## Engine dependency

`@rdsc/research-form-core` is installed from npm. This repository does not
depend on a sibling checkout of the engine.

## GitHub Pages

`.github/workflows/deploy-pages.yml` installs dependencies, runs Playwright
tests, builds the site, and deploys `dist/` to GitHub Pages on every push to
`main`. One-time setup: **Settings -> Pages -> Source: GitHub Actions**.
