import {type ApplicationV1, CURRENT_VERSION} from './applicationSchema';
import {createInitialAuthorForMode, type AuthorFormMode} from './authorForms';

export function createDefaultApplication(mode: AuthorFormMode, version = CURRENT_VERSION): ApplicationV1 {
  return {
    version,
    data_access_reason: '',
    intend_to_publish: undefined,
    project_title: '',
    project_goal: '',
    research_questions: '',
    authors: [createInitialAuthorForMode(mode)],
    submitting_author_index: 0,
    has_external_funding: false,
    funding_organisations: [],
    dataset_selection: [],
    use_additional_data: false,
    additional_data: [],
  };
}
