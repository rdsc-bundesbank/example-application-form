import React from 'react';
import {useWatch} from 'react-hook-form';
import {DataAccessSection as CoreDataAccessSection} from '@rdsc/research-form-core';
import {deriveDataAccessMessages} from '../content/dataAccess';
import {dataAccessFields} from '../content/formFields';

interface DataAccessCardProps {
  hasBlockingError: boolean;
  mode: 'external' | 'internal';
}

/** Data-access reason. */
export const DataAccessSection: React.FC<DataAccessCardProps> = ({hasBlockingError}) => {
  const reasonValue = useWatch({name: 'data_access_reason'});
  const intendToPublish = useWatch({name: 'intend_to_publish'});
  const messages = deriveDataAccessMessages(reasonValue, intendToPublish)
    .filter((message) => message.severity !== 'error' && message.severity !== 'danger');

  return (
    <CoreDataAccessSection
      header="Data access"
      fields={dataAccessFields}
      disabled={hasBlockingError}
      intro={(
        <p className="text-muted">
          Data may only be provided when the research benefits the public or the
          scientific community. Please tell us the purpose first.
        </p>
      )}
      messages={messages}
    />
  );
};
