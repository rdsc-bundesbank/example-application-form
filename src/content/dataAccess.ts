import type {DataAccessGateMessage} from '@rdsc/research-form-core';

export interface DataAccessReason {
  value: string;
  label: string;
  eligible: boolean;
  /** Shown when this reason is chosen. */
  note?: string;
}

// Data may only be provided when the research benefits the public or the
// scientific community. `eligible: false` reasons are a knock-out.
export const DATA_ACCESS_REASONS: DataAccessReason[] = [
  {value: '', label: 'Select...', eligible: true},
  {
    value: 'academic',
    label: 'Academic research intended for publication',
    eligible: true,
    note: 'You must make your results available to the scientific community.',
  },
  {value: 'phd', label: 'PhD thesis', eligible: true},
  {value: 'masters', label: "Master's thesis", eligible: true},
  {
    value: 'internal',
    label: 'Internal or operational reporting',
    eligible: false,
    note: 'Data access cannot be granted for internal or operational purposes.',
  },
  {
    value: 'commercial',
    label: 'Commercial product development',
    eligible: false,
    note: 'Data access cannot be granted for commercial use.',
  },
];

export const PUBLICATION_RESEARCH_REASONS = new Set(['academic', 'phd']);

export const PUBLICATION_BLOCKING_MESSAGE =
  'You must make your research results available to the scientific community, e.g. by publishing in a journal or presenting at a conference.';

export const deriveDataAccessMessages = (
  reasonValue: string | undefined,
  intendToPublish: boolean | undefined,
): DataAccessGateMessage[] => {
  const reason = DATA_ACCESS_REASONS.find((item) => item.value === reasonValue);
  const messages: DataAccessGateMessage[] = [];

  if (!reasonValue || !reason) return messages;

  if (!reason.eligible) {
    messages.push({
      severity: 'error',
      text: reason.note ?? 'Data access cannot be granted for this purpose.',
    });
  } else if (reason.note) {
    messages.push({severity: 'info', text: reason.note});
  }

  if (PUBLICATION_RESEARCH_REASONS.has(reasonValue) && intendToPublish === false) {
    messages.push({severity: 'error', text: PUBLICATION_BLOCKING_MESSAGE});
  }

  return messages;
};

export const blockingDataAccessMessages = (messages: DataAccessGateMessage[]): string[] =>
  messages
    .filter((message) => message.severity === 'error' || message.severity === 'danger')
    .map((message) => String(message.text));
