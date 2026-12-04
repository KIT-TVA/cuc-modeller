import { createAction, props } from "@ngrx/store";
import { DeltaChange } from "src/app/interfaces/delta-model";
import { Category, Model, ModelContainer } from "src/app/interfaces/model";

export const changeSequenceSelection = createAction(
  "[Editor] Change Sequence Selection",
  props<{ id: string }>(),
);

export const changeViewSelection = createAction(
  "[Editor] Change View Selection",
  props<{ id: string }>(),
);

export const loadModel = createAction(
  "[Editor] Load Model",
  props<{ id: string }>(),
);

export const loadModelSuccess = createAction(
  "[Editor] Load Model Success",
  props<{ modelContainer: ModelContainer }>(),
);

export const unselectModel = createAction("[Editor] Unselect Model");

export const saveModel = createAction(
  "[Editor] Save Model",
  props<{ model: Model }>(),
);

export const changeModel = createAction(
  "[Editor] Change Model",
  props<{ change: DeltaChange }>(),
);

export const updateSelectedSequenceElement = createAction(
  "[Editor] Update Selected Sequence Element",
  props<{ selectedSequenceElement: number }>(),
);

export const updateSelectedViewElement = createAction(
  "[Editor] Update Selected View Element",
  props<{ selectedView: number }>(),
);

export const exportPDF = createAction(
  "[Editor] Export PDF",
  props<{
    renderedViews: { viewId: string; fileBuffer: HTMLCanvasElement }[];
  }>(),
);

export const saveModelSuccess = createAction("[Editor] Save Model Success");

export const saveModelFailed = createAction(
  "[Editor] Save Model Failed",
  props<{ error: string }>(),
);

export const addCategory = createAction(
  "[Editor] Add Category",
  props<{ category: Category }>(),
);

export const deleteCategory = createAction(
  "[Editor] Delete Category",
  props<{ categoryID: string }>(),
);
