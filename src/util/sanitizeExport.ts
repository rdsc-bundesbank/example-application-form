import {stripHiddenFields} from '@rdsc/research-form-core';
import {additionalFields} from '../content/entryForms';
import {dataAccessFields} from '../content/formFields';

/** Drop values that are currently hidden in the UI before writing application.json. */
export function sanitizeApplicationForExport<T extends Record<string, any>>(application: T): T {
  let result: Record<string, any> = {...application};

  if (result.has_external_funding !== true) {
    result.funding_organisations = [];
  }

  if (result.use_additional_data !== true) {
    result.additional_data = [];
  }

  result = stripHiddenFields(result, dataAccessFields);

  if (Array.isArray(result.additional_data)) {
    result.additional_data = result.additional_data.map((entry: any) =>
      entry && typeof entry === 'object' ? stripHiddenFields(entry, additionalFields) : entry,
    );
  }

  return result as T;
}
