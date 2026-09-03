/**
 * Example application schema + labels for the validation helper.
 *
 * The engine's useValidationFlow + StickyValidationBar consume react-hook-form
 * errors; this file provides the zod schema that produces them and the labels
 * that make the error list read nicely. All institution content.
 */
import { z } from 'zod';
import { type ValidationLabels, missingRequiredFields, resolveDatasetExtraFields } from '@rdsc/research-form-core';
import { exampleContentPack } from './exampleContentPack';
import { DATA_ACCESS_REASONS, PUBLICATION_RESEARCH_REASONS } from './dataAccess';
import { addDatasetExtraSchemaIssues } from './datasetExtraSchemas';
import { requiredDocumentIds } from './documents';

const AttachmentFilesSchema = z.record(
  z.string(),
  z.preprocess(
    (value) => (value === '' ? [] : value),
    z.array(z.instanceof(File), {
      invalid_type_error: 'Please upload the missing file.',
    }),
  ),
);

const eligibleValues = new Set(
  DATA_ACCESS_REASONS.filter((r) => r.eligible && r.value).map((r) => r.value),
);

/**
 * Reasons that oblige the applicant to share results with the scientific
 * community. Choosing one reveals a conditional follow-up question, mirroring
 * how the real app asks "Do you intend to publish?" only when it's relevant.
 */
export const PUBLICATION_REASONS = PUBLICATION_RESEARCH_REASONS;

const authorSchema = z
  .object({
    role: z.enum(['internal', 'external']),
    first_name: z.string().min(1, 'First name is required'),
    surname: z.string().min(1, 'Surname is required'),
    email: z.string().email('A valid email is required'),
    orcid: z.string().optional(),
    institution_name: z.string().optional(),
    country: z.string().optional(),
    department: z.string().optional(),
    requires_data_access: z.boolean().optional(),
  })
  .superRefine((a, ctx) => {
    if (a.role === 'external') {
      if (!a.institution_name)
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['institution_name'], message: 'Institution is required' });
      if (!a.country)
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['country'], message: 'Country is required' });
    }
    if (a.role === 'internal' && !a.department) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['department'], message: 'Department is required' });
    }
  });

export const applicationSchema = z
  .object({
    version: z.number().optional(),
    is_frontend_valid: z.boolean().optional(),
    data_access_reason: z
      .string()
      .refine((v) => eligibleValues.has(v), 'Select an eligible data access reason'),
    intend_to_publish: z.boolean().optional(),
    project_title: z.string().min(1, 'Project title is required'),
    project_goal: z.string().optional(),
    research_questions: z.string().optional(),
    authors: z.array(authorSchema).min(1, 'Add at least one researcher'),
    submitting_author_index: z.number().optional(),
    has_external_funding: z.boolean().optional(),
    funding_organisations: z.array(z.record(z.any())).optional(),
    dataset_selection: z.array(z.any()).min(1, 'Select at least one dataset'),
    use_additional_data: z.boolean().optional(),
    additional_data: z.array(z.any()).optional(),
    // Required document files are kept in react-hook-form state so archive import,
    // export and validation all use the same engine-owned attachment flow.
    attachmentFiles: AttachmentFilesSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.has_external_funding && (data.funding_organisations?.length ?? 0) === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['funding_organisations'],
        message: 'Add at least one funding organisation.',
      });
    }
    if (data.use_additional_data && (data.additional_data?.length ?? 0) === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['additional_data'],
        message: 'Add at least one external data source.',
      });
    }

    // Conditional follow-up: publication-research reasons must commit to
    // sharing results with the scientific community.
    if (PUBLICATION_REASONS.has(data.data_access_reason) && data.intend_to_publish !== true) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['intend_to_publish'],
        message: 'You must make your research results available to the scientific community.',
      });
    }

    // Required extra fields for each dataset — the pack's common fields
    // (justification) plus the dataset's own extraFields (respecting visibleWhen).
    (data.dataset_selection ?? []).forEach((selection: any, index: number) => {
      const extra = selection.extra ?? {};
      const extraPath = ['dataset_selection', index, 'extra'];
      const extraFields = resolveDatasetExtraFields(exampleContentPack, selection?.dataset);
      missingRequiredFields(extraFields, extra).forEach((field) => {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'This field is required.',
          path: [...extraPath, field.name],
        });
      });
      addDatasetExtraSchemaIssues(ctx, selection?.dataset, extra, extraPath);
    });

    // Required documents: a CV per external researcher and any per-dataset docs.
    const filesMap = (data as any).attachmentFiles || {};
    for (const id of requiredDocumentIds(data)) {
      const files = filesMap[id];
      if (files && files.length > 0) continue;

        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['attachmentFiles', id],
          message: 'Please upload this document.',
        });
    }
  });

export const ApplicationSchemaV1 = applicationSchema;
export type ApplicationV1 = z.infer<typeof ApplicationSchemaV1>;
export const CURRENT_VERSION = 1;

export function migrateApplication(data: unknown): ApplicationV1 {
  const parsed = ApplicationSchemaV1.safeParse(data);
  if (parsed.success) return parsed.data;

  return {
    version: CURRENT_VERSION,
    data_access_reason: '',
    intend_to_publish: undefined,
    project_title: '',
    project_goal: '',
    research_questions: '',
    authors: [],
    submitting_author_index: 0,
    has_external_funding: false,
    funding_organisations: [],
    dataset_selection: [],
    use_additional_data: false,
    additional_data: [],
    ...(typeof data === 'object' && data !== null ? data : {}),
  } as ApplicationV1;
}

export const SECTION_IDS = {
  dataAccess: 'section-data-access',
  project: 'section-project',
  authors: 'section-authors',
  funding: 'section-funding',
  datasets: 'section-datasets',
  requiredDocuments: 'section-required-documents',
};

export const validationLabels: ValidationLabels = {
  fieldLabels: {
    data_access_reason: 'Data access reason',
    intend_to_publish: 'Publication commitment',
    project_title: 'Project title',
    first_name: 'First name',
    surname: 'Surname',
    email: 'Email',
    institution_name: 'Institution',
    country: 'Country',
    department: 'Department',
    dataset_selection: 'Datasets',
    funding_organisations: 'Funding',
    additional_data: 'External data',
    accuracy: 'Accuracy certification',
    confidentiality: 'Confidentiality certification',
    publish: 'Publication certification',
    cv: 'Curriculum vitae',
    proposal: 'Research proposal',
    confidentiality_form: 'Confidentiality declaration',
  },
  sectionTargets: {
    data_access_reason: SECTION_IDS.dataAccess,
    intend_to_publish: SECTION_IDS.dataAccess,
    project_title: SECTION_IDS.project,
    authors: SECTION_IDS.authors,
    funding_organisations: SECTION_IDS.funding,
    dataset_selection: SECTION_IDS.datasets,
    additional_data: SECTION_IDS.datasets,
    attachmentFiles: SECTION_IDS.requiredDocuments,
  },
  indexedGroups: {
    authors: 'Researcher',
    funding_organisations: 'Funding organisation',
    additional_data: 'External data source',
  },
  attachmentsKey: 'attachmentFiles',
  missingFileMessage: 'Please upload this document.',
};
