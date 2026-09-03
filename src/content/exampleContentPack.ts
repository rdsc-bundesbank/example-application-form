/**
 * Example ContentPack — BOILERPLATE for a research centre.
 *
 * Everything a centre needs to customise lives in this file (plus mapping.json
 * for the identifier linkages — data kept separate from code). None of it is
 * real; replace it with your own. The engine (@rdsc/research-form-core) renders
 * from this pack and contains no institution-specific content of its own.
 *
 */
import type { ContentPack, Dataset, FieldDef } from '@rdsc/research-form-core';
import { DATA_ACCESS_REASONS } from './dataAccess';
// All dataset information is data, kept out of the code in src/data/*.json.
// @ts-ignore
import datasetsData from '../data/datasets.json';
// @ts-ignore
import identifierMetadata from '../data/identifierMetadata.json';
// @ts-ignore
import identifierLinkages from '../data/mapping.json';

// --- Branding -------------------------------------------------------------
const instituteLogo =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="48"><rect width="150" height="48" rx="6" fill="%232b6cb0"/><text x="75" y="30" font-family="sans-serif" font-size="18" fill="white" text-anchor="middle">Institution</text></svg>';
const centreLogo =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="48"><rect width="150" height="48" rx="6" fill="%232b6cb0"/><text x="75" y="30" font-family="sans-serif" font-size="18" fill="white" text-anchor="middle">Centre</text></svg>';

// --- Identifiers ----------------------------------------------------------
export const IDENTIFIER_METADATA = identifierMetadata as Record<string, string>;

export const IDENTIFIER_LINKAGES = identifierLinkages as [string, string][];

export { DATA_ACCESS_REASONS };

// Required documents are derived from the form state (a CV per external
// researcher, plus any per-dataset documents) — see content/documents.ts.

// --- Datasets -------------------------------------------------------------
// The dataset catalogue is pure data (src/data/datasets.json). One field on
// CREDIT needs a `visibleWhen` predicate (a function, which JSON can't hold), so
// it is re-attached here — the only piece of dataset config that must be code.
const DATASETS: Dataset[] = (datasetsData as Dataset[]).map((dataset) => {
  if (dataset.abbreviation !== 'CREDIT') return dataset;
  return {
    ...dataset,
    extraFields: dataset.extraFields?.map((field) =>
      field.name === 'total_breakdown'
        ? { ...field, visibleWhen: (values: Record<string, any>) => values.lending_scope === 'total' }
        : field,
    ),
  };
});

export { DATASETS };

// Extra fields required for EVERY selected dataset (behave like a dataset's own
// extraFields, but common to all). Demonstrates ContentPack.datasetExtraFields.
const datasetExtraFields: FieldDef[] = [
  {
    name: 'justification',
    type: 'textarea',
    label: 'Why do you need this dataset for your research?',
    helpText: 'A short justification (a sentence or two).',
    col: 12,
    rows: 2,
    required: true,
  },
];

// --- The pack -------------------------------------------------------------
export const exampleContentPack: ContentPack = {
  appId: 'research-form-example',
  datasetExtraFields,
  branding: {
    title: 'Research Data Application',
    logos: [
      { src: instituteLogo, alt: 'Institution' },
      { src: centreLogo, alt: 'Secure Data Centre' },
    ],
  },
  datasets: DATASETS,
  identifierMetadata: IDENTIFIER_METADATA,
  identifierLinkages: IDENTIFIER_LINKAGES,
  modes: [
    { id: 'internal', label: 'Internal researcher' },
    {
      id: 'external',
      label: 'External researcher',
      includeDataset: (d) => d.availableTo === 'All',
      transformDataset: (d) =>
        d.accessType === 'Onsite' ? { ...d, accessType: 'Secure onsite' } : d,
    },
  ],
  // Feature flags a centre can toggle; the engine supplies the defaults.
  options: {
    allowAdditionalData: true,
    allowLinkage: true,
    maxDatasets: 3,
    allowExternalFunding: true,
    allowDatasetParts: true,
    allowMixedProjects: true,
    requireDownloadBeforeFinalize: true,
  },
};
