import React from 'react';
import {Alert} from 'react-bootstrap';
import {
  ResearchApplicationShell,
  validateContentPack,
} from '@rdsc/research-form-core';
import { exampleContentPack } from './content/exampleContentPack';
import {
  ApplicationSchemaV1,
  type ApplicationV1,
  migrateApplication,
  validationLabels,
  SECTION_IDS,
} from './content/applicationSchema';
import { deriveExampleDocuments } from './content/documents';
import {sanitizeApplicationForExport} from './util/sanitizeExport';
import {blockingDataAccessMessages, deriveDataAccessMessages} from './content/dataAccess';
import { DataAccessSection } from './sections/dataAccessSection';
import { ProjectSection } from './sections/projectSection';
import { AuthorsSection } from './sections/authorsSection';
import { FundingSection } from './sections/fundingSection';
import { DatasetSection } from './sections/datasetSection';
import {createDefaultApplication} from './content/defaults';

// Validate the content pack once at load — surfaces a centre's config typos.
validateContentPack(exampleContentPack).forEach((issue) =>
  console[issue.severity === 'error' ? 'error' : 'warn'](`[ContentPack] ${issue.message}`),
);

export type FormMode = 'external' | 'internal';

export const App: React.FC<{ mode: FormMode }> = ({ mode }) => {
  const defaultValues = React.useMemo(() => createDefaultApplication(mode), [mode]);

  return (
    <ResearchApplicationShell<ApplicationV1>
      mode={mode}
      contentPack={exampleContentPack}
      schema={ApplicationSchemaV1}
      defaultValues={defaultValues}
      persistenceKey={`rdsc-example-application-${mode}`}
      validationLabels={validationLabels}
      sectionIds={SECTION_IDS}
      deriveDocuments={(values) => deriveExampleDocuments(values)}
      blockingErrorMessages={({ values }) =>
        blockingDataAccessMessages(
          deriveDataAccessMessages(values.data_access_reason, values.intend_to_publish),
        ).map((text, idx) => ({ card: 'data-access', idx, text }))
      }
      documentFieldName="attachmentFiles"
      sanitizeForExport={sanitizeApplicationForExport}
      resolveImport={(raw) => {
        const strict = ApplicationSchemaV1.safeParse(raw);
        if (strict.success) return {application: strict.data, warning: null};
        return {
          application: migrateApplication(raw),
          warning:
            'The imported application was created with an older version of the form. Some fields may have been reset to default values. Please double-check all sections before submitting.',
        };
      }}
      setFrontendValidityField="is_frontend_valid"
      downloadFilename="research-application.zip"
      invalidDownloadConfirmation="The form contains validation errors. Do you still want to download the current application data?"
      renderImportError={(error) => <Alert variant="danger">Import error: {error}</Alert>}
      renderImportWarning={(warning) => <Alert variant="warning">{warning}</Alert>}
      renderIntro={(
        <p className="text-muted small">
          Your entries are saved in this browser session and restored on reload.
          Nothing leaves your browser until you download the application.
        </p>
      )}
      sections={{
        dataAccess: () => <DataAccessSection hasBlockingError={false} mode={mode} />,
        project: ({hasBlockingError}) => <ProjectSection hasBlockingError={hasBlockingError} />,
        authors: () => <AuthorsSection mode={mode} />,
        funding: ({hasBlockingError}) => <FundingSection hasBlockingError={hasBlockingError} />,
        datasets: ({hasBlockingError}) => (
          <DatasetSection hasBlockingError={hasBlockingError} mode={mode} />
        ),
        afterDatasets: () => null,
      }}
    />
  );
};
