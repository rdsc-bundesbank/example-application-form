import type {FieldDef} from '@rdsc/research-form-core';
import {DATA_ACCESS_REASONS, PUBLICATION_RESEARCH_REASONS} from './dataAccess';

export const dataAccessFields: FieldDef[] = [
  {
    name: 'data_access_reason',
    type: 'select',
    label: 'What is the reason for accessing the data?',
    col: 12,
    options: DATA_ACCESS_REASONS.map((reason) => ({label: reason.label, value: reason.value})),
  },
  {
    name: 'intend_to_publish',
    type: 'radio',
    label: 'Do you intend to make the research results available to the scientific community?',
    col: 12,
    inline: true,
    visibleWhen: (values) => PUBLICATION_RESEARCH_REASONS.has(values.data_access_reason),
    options: [
      {label: 'Yes', value: true},
      {label: 'No', value: false},
    ],
  },
];

export const projectFields: FieldDef[] = [
  {name: 'project_title', type: 'text', label: 'Project title', col: 12},
  {name: 'project_goal', type: 'textarea', label: 'Goal of the project', col: 12, rows: 2},
  {
    name: 'research_questions',
    type: 'textarea',
    label: 'Research questions (one per line)',
    col: 12,
    rows: 3,
  },
];
