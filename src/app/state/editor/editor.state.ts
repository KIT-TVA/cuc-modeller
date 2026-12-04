import { DeltaChange } from "src/app/interfaces/delta-model";
import { ModelContainer, VarContainer } from "src/app/interfaces/model";

export interface EditorState {}

export class NoModelState implements EditorState {}

export class ModelEditState implements EditorState {
  // Model State
  modelContainer: ModelContainer;
  deltaHistory: DeltaChange[];
  // Editor State
  unsaved: boolean;
  selectedSequenceElement: string;
  selectedView: string;
  currentVarContainer: VarContainer;

  constructor({
    modelContainer,
    unsaved = false,
    selectedSequenceElement = "",
    selectedView = "",
    deltaHistory = [],
    currentVarContainer,
  }: {
    modelContainer: ModelContainer;
    unsaved?: boolean;
    selectedSequenceElement?: string;
    selectedView?: string;
    deltaHistory?: DeltaChange[];
    currentVarContainer: VarContainer;
  }) {
    this.modelContainer = modelContainer;
    this.unsaved = unsaved;
    this.selectedSequenceElement = selectedSequenceElement;
    this.selectedView = selectedView;
    this.deltaHistory = deltaHistory;
    this.currentVarContainer = currentVarContainer;
  }

  copyWith({
    modelContainer,
    unsaved,
    selectedSequenceElement,
    selectedView,
    deltaHistory,
    currentVarContainer,
  }: {
    modelContainer?: ModelContainer;
    unsaved?: boolean;
    selectedSequenceElement?: string;
    selectedView?: string;
    deltaHistory?: DeltaChange[];
    currentVarContainer?: VarContainer;
  }) {
    return new ModelEditState({
      modelContainer: modelContainer || this.modelContainer,
      unsaved: unsaved || this.unsaved,
      selectedSequenceElement:
        selectedSequenceElement || this.selectedSequenceElement,
      selectedView: selectedView || this.selectedView,
      deltaHistory: deltaHistory || this.deltaHistory,
      currentVarContainer: currentVarContainer || this.currentVarContainer,
    });
  }
}
