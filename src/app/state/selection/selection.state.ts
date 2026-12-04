import { ModelContainer } from "src/app/interfaces/model";

export interface ModelSelectionState {}

export class ModelSelectionInitial implements ModelSelectionState {}

export class ModelSelectionModelError implements ModelSelectionState {}

export class ModelSelectionLoading implements ModelSelectionState {}

export class ModelSelectionLoaded implements ModelSelectionState {
  constructor(public modelContainers: ModelContainer[]) {}
}
