import React from 'react';
import {ProjectSection as CoreProjectSection} from '@rdsc/research-form-core';
import {projectFields} from '../content/formFields';

/** Project description. */
export const ProjectSection: React.FC<{hasBlockingError?: boolean}> = ({hasBlockingError}) => (
  <CoreProjectSection fields={projectFields} disabled={hasBlockingError} />
);
