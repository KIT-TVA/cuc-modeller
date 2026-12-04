import { createSelector } from "@ngrx/store";
import { AppState } from "../app.state";
import { ModelSelectionState, ModelSelectionLoaded } from "./selection.state";

export const selectEditor = (state: AppState) => state.selection;

export const selectEditorState = createSelector(
  selectEditor,
  (state: ModelSelectionState) => state,
);

export const selectLoadedModels = createSelector(
  selectEditor,
  (state: ModelSelectionState) => {
    console.log(state);
    if (state instanceof ModelSelectionLoaded) {
      return [...state.modelContainers.map((m) => m.model)];
    }
    return null;
  },
);

export default {
  selectEditor,
  selectEditorState,
  selectLoadedModels,
};
