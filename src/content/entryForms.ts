/**
 * Modal-edited entry forms (funding organisations, additional data sources).
 * Each is just a FieldDef[] + a zod schema + a blank default — fed to the
 * engine's ModalListField. Institution content lives here; the modal UI is core.
 */
import { z } from 'zod';
import { COUNTRIES, type FieldDef } from '@rdsc/research-form-core';
import { IDENTIFIER_METADATA } from './exampleContentPack';

// --- Funding organisation -------------------------------------------------
export interface FundingOrganisation {
  name: string;
  country: string;
  grant_number?: string;
  url?: string;
}

export const fundingFields: FieldDef[] = [
  { name: 'name', type: 'text', label: 'Name of the funding organisation', col: 12 },
  {
    name: 'country',
    type: 'select',
    label: 'Country',
    col: 12,
    options: [{ label: 'Select country…', value: '' }, ...COUNTRIES.map((c) => ({ label: c, value: c }))],
  },
  {
    name: 'grant_number',
    type: 'text',
    label: 'Grant / project number',
    helpText: 'For example your grant number with the funder (optional).',
    col: 12,
  },
  { name: 'url', type: 'text', label: 'Website (optional)', col: 12 },
];

export const fundingSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  country: z.string().min(1, 'Country is required'),
  grant_number: z.string().optional(),
  url: z.string().optional(),
});

export const fundingDefault: FundingOrganisation = { name: '', country: '', grant_number: '', url: '' };

// --- Additional (external) data source ------------------------------------
export interface AdditionalDataSource {
  source_name: string;
  identifier_variables: string[];
  description?: string;
}

const identifierOptions = Object.keys(IDENTIFIER_METADATA).map((code) => ({
  label: `${code} — ${IDENTIFIER_METADATA[code]}`,
  value: code,
}));

export const additionalFields: FieldDef[] = [
  { name: 'source_name', type: 'text', label: 'Name of the data source', col: 12 },
  {
    name: 'identifier_variables',
    type: 'select',
    label: 'Identifiers this source contains',
    helpText:
      'Pick from the known identifiers, or type your own to add one that is not in the list.',
    col: 12,
    props: { isMulti: true },
    allowCustomOptions: true,
    options: identifierOptions,
  },
  { name: 'description', type: 'textarea', label: 'Description (optional)', col: 12, rows: 2 },
];

export const additionalSchema = z.object({
  source_name: z.string().min(1, 'A name is required'),
  identifier_variables: z.array(z.string()).min(1, 'Select at least one identifier'),
  description: z.string().optional(),
});

export const additionalDefault: AdditionalDataSource = {
  source_name: '',
  identifier_variables: [],
  description: '',
};
