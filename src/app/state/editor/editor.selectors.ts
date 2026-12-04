import { createSelector } from "@ngrx/store";
import { AppState } from "../app.state";
import { EditorState, ModelEditState } from "./editor.state";
import { ModelService } from "../../services/model.service"; // Adjust import path

export const editorSelector = (state: AppState) => state.editor;

export const selectModelState = createSelector(
  editorSelector,
  (state: EditorState) => state,
);

export const selectSelectedModelContainer = createSelector(
  editorSelector,
  (state: EditorState) =>
    state instanceof ModelEditState ? state.modelContainer : null,
);

export const selectSelectedModel = createSelector(
  editorSelector,
  (state: EditorState) =>
    state instanceof ModelEditState ? state.modelContainer.model : null,
);

export const selectAllSingleElements = createSelector(
  editorSelector,
  (state: EditorState) =>
    state instanceof ModelEditState
      ? state.modelContainer.entityStoreManager.getAllSingleNodes()
      : [],
);

export const selectAllFilteredSingleElements = (ignore: string[]) =>
  createSelector(editorSelector, (state: EditorState) =>
    state instanceof ModelEditState
      ? state.modelContainer.entityStoreManager
          .getAllSingleNodes()
          .filter((node) => !ignore.includes(node.id))
      : [],
  );

export const selectView = createSelector(
  editorSelector,
  (state: EditorState) => {
    if (!(state instanceof ModelEditState)) return null;

    const { selectedSequenceElement, selectedView, modelContainer } = state;
    const sequence = modelContainer?.model?.sequenceElements?.find(
      (sequenceViews) => sequenceViews.id == selectedSequenceElement,
    );

    if (!sequence || !sequence.views) return null;
    const view = sequence.views.find((view) => view.id === selectedView);
    if (!view) return null;
    return ModelService.convertViewToViewDTO(view, modelContainer);
  },
);

export const sequenceViews = createSelector(
  editorSelector,
  (state: EditorState) => {
    if (!(state instanceof ModelEditState)) return null;

    const sequence = state.modelContainer?.model?.sequenceElements?.find(
      (sequenceViews) => sequenceViews.id == state.selectedSequenceElement,
    );
    return (
      sequence?.views?.map((view) =>
        ModelService.convertViewToViewDTO(view, state.modelContainer),
      ) || []
    );
  },
);

export const sequences = createSelector(editorSelector, (state: EditorState) =>
  state instanceof ModelEditState
    ? state.modelContainer.model.sequenceElements
    : null,
);

export default {
  selectModelState,
  selectSelectedModelContainer,
  selectSelectedModel,
  selectView,
  sequenceViews,
  sequences,
};
