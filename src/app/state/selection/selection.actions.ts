import { createAction, props } from "@ngrx/store";
import { Model, ModelContainer } from "src/app/interfaces/model";

// UI Actions
export const loadModels = createAction("[Editor] Load Models");

export const selectModel = createAction(
  "[Selection] Select Model",
  props<{ model: Model }>(),
);

export const addModel = createAction(
  "[Selection] Add Model",
  props<{ model: Model }>(),
);

export const deleteModel = createAction(
  "[Selection] Delete Model",
  props<{ id: string }>(),
);

export const exportModel = createAction(
  "[Selection] Export Model",
  props<{ id: string; path: string }>(),
);

export const importModel = createAction(
  "[Selection] Import Model",
  props<{ path: string }>(),
);

// Effect Actions
export const modelsLoaded = createAction(
  "[Selection] Apply Loaded Models",
  props<{ modelContainers: ModelContainer[] }>(),
);

export const modelLoadFailed = createAction(
  "[Selection] Model Load Failed",
  props<{ error: string }>(),
);

export default {
  loadModels,
  modelsLoaded,
  modelLoadFailed,
  selectModel,
};
