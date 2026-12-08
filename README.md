# example-application-form

[![Test and deploy](https://github.com/rdsc-bundesbank/example-application-form/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/rdsc-bundesbank/example-application-form/actions/workflows/deploy-pages.yml)
[![Live demo](https://img.shields.io/badge/live%20demo-GitHub%20Pages-2ea44f?logo=github)](https://rdsc-bundesbank.github.io/example-application-form/)
[![Test report](https://img.shields.io/badge/test%20report-Playwright-2ead33?logo=playwright)](https://rdsc-bundesbank.github.io/example-application-form/test-report/)

A **boilerplate** research-data application built on
[`@rdsc/research-form-core`](https://www.npmjs.com/package/@rdsc/research-form-core)
with entirely made-up datasets. Copy this repository as a starting point for a new research data
centre: replace the example configuration with your own and keep the engine.

**[Open the live demo](https://rdsc-bundesbank.github.io/example-application-form/)**

The engine contains no institution-specific logic. Before deploying a fork, replace:

- `src/content/` for form fields, documents, rules, and feature flags.
- `src/data/` for the dataset catalogue, identifier metadata, and linkages.
- `src/content/exampleContentPack.ts` for the application ID, branding, modes, and dataset options.
- `src/style/custom.css` for local styling.
- `index.html` for the browser title and document metadata.

## Develop

```bash
npm install
npm run dev:external  # external form at http://localhost:5173
npm run dev:internal  # internal form at http://localhost:5173
npm test
npm run build         # -> dist/external.html and dist/internal.html
```

`npm run dev` is an alias for the external form. The `external.html` and
`internal.html` files are production build artifacts, not dev-server entry points.

## Engine dependency

`@rdsc/research-form-core` is installed from npm. This repository does not
depend on a sibling checkout of the engine.

## GitHub Pages

`.github/workflows/deploy-pages.yml` installs dependencies, runs Playwright
tests, builds the site, and deploys `dist/` to GitHub Pages on every push to
`main`. One-time setup: **Settings -> Pages -> Source: GitHub Actions**.

The Playwright HTML report is published with the site at
[`/test-report/`](https://rdsc-bundesbank.github.io/example-application-form/test-report/),
including full-page screenshots of the main form states from
`tests/visual-overview.spec.ts`. Pull requests run the tests and build without
deploying. When tests fail nothing is deployed, and the report is attached to
the workflow run as the `playwright-report` artifact instead.
