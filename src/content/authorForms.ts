/**
 * Author roles for the example: internal vs external researchers get different
 * fields. Fed to the engine's AuthorsField.
 */
import { COUNTRIES, type AuthorRoleConfig, type FieldDef } from '@rdsc/research-form-core';

export type AuthorFormMode = 'external' | 'internal';
export type AuthorRole = 'internal' | 'external';

const nameFields: FieldDef[] = [
  { name: 'first_name', type: 'text', label: 'First name', col: 6, row: 'name' },
  { name: 'surname', type: 'text', label: 'Surname', col: 6, row: 'name' },
];

export const externalAuthorFields: FieldDef[] = [
  ...nameFields,
  { name: 'email', type: 'text', label: 'Email', col: 6, row: 'contact' },
  { name: 'orcid', type: 'text', label: 'ORCID (optional)', placeholder: '0000-0002-1825-0097', col: 6, row: 'contact' },
  { name: 'institution_name', type: 'text', label: 'Institution', col: 6, row: 'inst' },
  {
    name: 'country',
    type: 'select',
    label: 'Country',
    col: 6,
    row: 'inst',
    options: [{ label: 'Select country…', value: '' }, ...COUNTRIES.map((c) => ({ label: c, value: c }))],
  },
  { name: 'requires_data_access', type: 'checkbox', checkboxLabel: 'Needs data access', col: 12 },
];

export const internalAuthorFields: FieldDef[] = [
  ...nameFields,
  { name: 'email', type: 'text', label: 'Internal email', col: 6, row: 'contact' },
  { name: 'orcid', type: 'text', label: 'ORCID (optional)', placeholder: '0000-0002-1825-0097', col: 6, row: 'contact' },
  { name: 'department', type: 'text', label: 'Department', col: 6, row: 'dept' },
  { name: 'requires_data_access', type: 'checkbox', checkboxLabel: 'Needs data access', col: 12 },
];

export const externalAuthorDefault = {
  role: 'external' as const,
  first_name: '',
  surname: '',
  email: '',
  orcid: '',
  institution_name: '',
  country: '',
  requires_data_access: true,
};

export const internalAuthorDefault = {
  role: 'internal' as const,
  first_name: '',
  surname: '',
  email: '',
  orcid: '',
  department: '',
  requires_data_access: true,
};

export const buildAuthorRoleConfigs = (_mode: AuthorFormMode): AuthorRoleConfig[] => [
  {
    role: 'external',
    label: 'External researcher',
    fields: (index) => externalAuthorFields.map((field) => ({...field, name: `authors.${index}.${field.name}`})),
    defaultItem: externalAuthorDefault,
  },
  {
    role: 'internal',
    label: 'Internal researcher',
    fields: (index) => internalAuthorFields.map((field) => ({...field, name: `authors.${index}.${field.name}`})),
    defaultItem: internalAuthorDefault,
  },
];

export const createDefaultAuthor = (role: AuthorRole) =>
  ({...(role === 'internal' ? internalAuthorDefault : externalAuthorDefault)});

export const createInitialAuthorForMode = (mode: AuthorFormMode) => createDefaultAuthor(mode);
