import React from 'react';
import {FundingSection as CoreFundingSection} from '@rdsc/research-form-core';
import {
  fundingFields,
  fundingSchema,
  fundingDefault,
  type FundingOrganisation,
} from '../content/entryForms';

/** Project funding. */
export const FundingSection: React.FC<{hasBlockingError?: boolean}> = ({hasBlockingError}) => (
  <CoreFundingSection<FundingOrganisation>
    fields={fundingFields}
    defaultItem={fundingDefault}
    schema={fundingSchema}
    disabled={hasBlockingError}
    renderItem={(o) => (
      <>
        <strong>{o.name || 'Unnamed organisation'}</strong>
        {o.country && <span className="text-muted"> — {o.country}</span>}
        {o.grant_number && <span className="text-muted"> · {o.grant_number}</span>}
      </>
    )}
  />
);
