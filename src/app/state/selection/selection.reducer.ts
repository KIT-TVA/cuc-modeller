import { on } from "@ngrx/store";
import { createReducer } from "@ngrx/store";
import {
  ModelSelectionLoading,
  ModelSelectionInitial,
  ModelSelectionLoaded,
  ModelSelectionModelError,
} from "./selection.state";
import {
  addModel,
  deleteModel,
  loadModels,
  modelLoadFailed,
  modelsLoaded,
} from "./selection.actions";
import { ModelContainer } from "../../interfaces/model";
import { EntityStoreManager } from "../../interfaces/entity-store";

const initialState: ModelSelectionInitial = new ModelSelectionInitial();

export const selectionReducer = createReducer(
  initialState,
  on(loadModels, () => {
    return new ModelSelectionLoading();
  }),
  on(modelsLoaded, (_, { modelContainers }) => {
    return new ModelSelectionLoaded(modelContainers);
  }),
  on(modelLoadFailed, (_, { error }) => {
    return new ModelSelectionModelError();
  }),
  on(addModel, (state, { model }) => {
    if (state instanceof ModelSelectionLoaded) {
      return new ModelSelectionLoaded([
        ...state.modelContainers,
        new ModelContainer(model, new EntityStoreManager()),
      ]);
    }
    return state;
  }),
  on(deleteModel, (state, { id }) => {
    if (state instanceof ModelSelectionLoaded) {
      const models = state.modelContainers.filter((m) => m.model.id !== id);
      if (models) {
        return new ModelSelectionLoaded(models);
      }
    }
    return state;
  }),
);

export default selectionReducer;
