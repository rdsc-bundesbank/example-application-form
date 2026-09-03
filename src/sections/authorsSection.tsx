import React from 'react';
import { Card } from 'react-bootstrap';
import { AuthorsField, resolveFormOptions } from '@rdsc/research-form-core';
import { exampleContentPack } from '../content/exampleContentPack';
import { buildAuthorRoleConfigs, type AuthorFormMode } from '../content/authorForms';

/**
 * Authors/researchers. Internal and external researchers get different fields
 * (see authorForms.ts); exactly one is the submitting author. On internal.html,
 * when mixed projects are allowed, each author can be switched between internal
 * and external with a toggle.
 */
const options = resolveFormOptions(exampleContentPack.options);

export const AuthorsSection: React.FC<{ mode: AuthorFormMode }> = ({ mode }) => {
  const roles = React.useMemo(() => buildAuthorRoleConfigs(mode), [mode]);
  const showToggle = mode === 'internal' && !!options.allowMixedProjects;

  return (
    <Card className="mb-3">
      <Card.Header>Researchers</Card.Header>
      <Card.Body>
        <p className="text-muted">
          List everyone working on the project. Exactly one is the submitting
          author (the person completing this form).
          {showToggle
            ? ' Use the switch on each card to mark a researcher as internal or external.'
            : ''}
        </p>
        <AuthorsField
          name="authors"
          roles={roles}
          defaultRole={mode}
          toggleRoles={showToggle ? ['internal', 'external'] : undefined}
          submittingIndexName="submitting_author_index"
          showLeadBadge={options.showProjectLead}
          minAuthors={1}
        />
      </Card.Body>
    </Card>
  );
};
