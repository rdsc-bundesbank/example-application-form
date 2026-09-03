import React from 'react';
import {DatasetSection as CoreDatasetSection} from '@rdsc/research-form-core';
import {exampleContentPack} from '../content/exampleContentPack';
import {
  additionalFields,
  additionalSchema,
  additionalDefault,
  type AdditionalDataSource,
} from '../content/entryForms';
import {
  resolveDatasetExtraRenderer,
  validateDatasetExtraForModal,
} from '../content/datasetExtraSchemas';

interface DatasetSectionProps {
  hasBlockingError: boolean;
  mode: 'internal' | 'external';
}

export const DatasetSection: React.FC<DatasetSectionProps> = ({ hasBlockingError, mode }) => (
  <CoreDatasetSection<AdditionalDataSource>
    mode={mode}
    contentPack={exampleContentPack}
    disabled={hasBlockingError}
    intro={(
      <p className="text-muted">
        Tick the datasets you need. Use the filters (including the year range)
        to narrow the list. Multi-part datasets (e.g. CREDIT) open a dialog to
        pick their parts.
      </p>
    )}
    additionalDataConfig={{
      fields: additionalFields,
      defaultItem: additionalDefault,
      schema: additionalSchema,
      addLabel: 'Add external data source',
      modalTitle: 'Additional data source',
      emptyText: 'No external sources added yet.',
      enableFieldName: 'use_additional_data',
      enableLabel: 'I want to link the datasets above with my own external data',
      renderItem: (source) => (
        <>
          <strong>{source.source_name || 'Unnamed source'}</strong>{' '}
          <span className="text-muted">
            {(source.identifier_variables ?? []).join(', ')}
          </span>
        </>
      ),
    }}
    resolveDatasetExtraRenderer={resolveDatasetExtraRenderer}
    validateDatasetExtra={validateDatasetExtraForModal}
  />
);
