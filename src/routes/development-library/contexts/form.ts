import { createFormContext } from 'features/form';
import { DATETIME_LIBRARY_STATE, type DateTimeLibraryState } from 'routes/development-library/sections/DateTime';
import { HASH_PARAMS_LIBRARY_STATE, type HashParamsLibraryState } from 'routes/development-library/sections/HashParams';
import { INPUTS_LIBRARY_STATE, type InputsLibraryState } from 'routes/development-library/sections/Inputs';
import { LAYOUT_LIBRARY_STATE, type LayoutLibraryState } from 'routes/development-library/sections/Layout';
import { LIST_LIBRARY_STATE, type ListLibraryState } from 'routes/development-library/sections/List';
import { LIST_INPUTS_LIBRARY_STATE, type ListInputsLibraryState } from 'routes/development-library/sections/ListInputs';
import { PATH_PARAMS_LIBRARY_STATE, type PathParamsLibraryState } from 'routes/development-library/sections/PathParams';
import {
  SEARCH_PARAMS_LIBRARY_STATE,
  type SearchParamsLibraryState
} from 'routes/development-library/sections/search-params/SearchParams';

type LibraryComponents = DateTimeLibraryState &
  HashParamsLibraryState &
  InputsLibraryState &
  LayoutLibraryState &
  ListInputsLibraryState &
  ListLibraryState &
  PathParamsLibraryState &
  SearchParamsLibraryState;

export type LibraryFormStore = {
  state: {
    tab: keyof LibraryComponents;
  };
  components: LibraryComponents;
};

const LIBRARY_FORM_STORE: LibraryFormStore = Object.freeze({
  state: {
    tab: null
  },
  components: {
    ...DATETIME_LIBRARY_STATE,
    ...HASH_PARAMS_LIBRARY_STATE,
    ...INPUTS_LIBRARY_STATE,
    ...LAYOUT_LIBRARY_STATE,
    ...LIST_INPUTS_LIBRARY_STATE,
    ...LIST_LIBRARY_STATE,
    ...PATH_PARAMS_LIBRARY_STATE,
    ...SEARCH_PARAMS_LIBRARY_STATE
  }
});

type LibraryTab = LibraryFormStore['state']['tab'];

export const LIBRARY_TAB_VALUES = Object.keys(LIBRARY_FORM_STORE.components) as [LibraryTab, ...LibraryTab[]];

export const { FormProvider, useForm } = createFormContext<LibraryFormStore>({
  defaultValues: structuredClone(LIBRARY_FORM_STORE)
});
