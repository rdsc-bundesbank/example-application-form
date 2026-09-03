/**
 * Which supporting documents an applicant must upload depends on the form
 * state, exactly as in the real app:
 *   - a CV is required for every EXTERNAL researcher (per-researcher document);
 *   - some datasets require their own document (per-dataset document).
 *
 * Both the form (to render the upload slots) and the schema (to validate that
 * they were provided) derive the list from the same function, so they can never
 * drift apart. Institution content lives here; the upload UI is core
 * (DocumentUploadCard).
 */
import type {
  DatasetSelection,
  DocumentSpec,
} from '@rdsc/research-form-core';

export interface ExampleFormValues {
  authors?: any[];
  dataset_selection?: (DatasetSelection & { authorAccess?: boolean[][] })[];
}

const authorName = (a: any, i: number): string =>
  [a?.first_name, a?.surname].filter(Boolean).join(' ').trim() || `Researcher ${i + 1}`;

/** Per-dataset required documents, keyed by dataset abbreviation. */
const DATASET_DOCUMENTS: Record<string, { label: string; description: string }> = {
  HELM: {
    label: 'Data protection impact assessment (DPIA)',
    description:
      'HELM contains personal information, so a signed DPIA is required specifically for this dataset.',
  },
};

export function deriveExampleDocuments(values: ExampleFormValues): DocumentSpec[] {
  const docs: DocumentSpec[] = [
    {
      id: 'proposal',
      label: 'Research proposal (PDF)',
      description: 'A description of the project, methods and expected output.',
      expectedExtensions: ['pdf'],
    },
  ];

  // Per-researcher: a CV for each external researcher on the project.
  (values.authors ?? []).forEach((author, index) => {
    if (author?.role === 'external') {
      docs.push({
        id: `cv-author-${index}`,
        label: `Curriculum vitae (CV) for ${authorName(author, index)}`,
        description: 'Required for every external researcher on the project.',
        expectedExtensions: ['pdf'],
        certifications: [{ message: 'I certify that this CV is complete and up to date.' }],
      });
    }
  });

  // Per-dataset: some datasets require their own supporting document.
  (values.dataset_selection ?? []).forEach((selection) => {
    const dataset = selection?.dataset;
    const spec = dataset && DATASET_DOCUMENTS[dataset.abbreviation];
    if (spec) {
      docs.push({
        id: `dataset-${dataset.abbreviation}-doc`,
        label: `${spec.label} (for ${dataset.name})`,
        description: spec.description,
        expectedExtensions: ['pdf'],
      });
    }
  });

  return docs;
}

/** The ids of the documents required for the current form state. */
export function requiredDocumentIds(values: ExampleFormValues): string[] {
  return deriveExampleDocuments(values).map((doc) => doc.id);
}
