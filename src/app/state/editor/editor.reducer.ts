import { createReducer, on } from "@ngrx/store";
import { EditorState, ModelEditState, NoModelState } from "./editor.state";
import {
  changeModel,
  saveModelFailed,
  saveModelSuccess,
  loadModelSuccess,
  unselectModel,
  changeSequenceSelection,
  changeViewSelection,
  addCategory,
  deleteCategory,
} from "./editor.actions";
import { DeltaChangeProcessor } from "src/app/utils/delta-change-processor";

const initialState: EditorState = new NoModelState();

export const editorReducer = createReducer(
  initialState,

  on(loadModelSuccess, (state, { modelContainer }) => {
    console.log("Model loaded:", modelContainer);
    let selectedView = null;
    let selectedSequenceElement = null;
    if (state instanceof ModelEditState) {
      selectedSequenceElement = state.selectedSequenceElement;
      selectedView = state.selectedView;
    }
    return new ModelEditState({
      modelContainer,
      selectedView:
        selectedView ?? modelContainer.model.sequenceElements[0].views[0].id,
      selectedSequenceElement:
        selectedSequenceElement ?? modelContainer.model.sequenceElements[0].id,
      currentVarContainer: modelContainer.model,
    });
  }),

  on(unselectModel, () => new NoModelState()),

  on(saveModelSuccess, (state) => {
    if (state instanceof ModelEditState) {
      return state.copyWith({ unsaved: false });
    }
    return state;
  }),

  on(saveModelFailed, (state) => {
    if (state instanceof ModelEditState) {
      return state.copyWith({ unsaved: true });
    }
    return state;
  }),

  on(changeModel, (state, { change }) => {
    if (!(state instanceof ModelEditState)) return state;

    const changeProcessor = new DeltaChangeProcessor();
    let newModelContainer;

    try {
      newModelContainer = changeProcessor.applyDeltaChange(
        state.modelContainer,
        change,
      );
    } catch (e) {
      return state.copyWith({ unsaved: true });
    }

    return state.copyWith({
      unsaved: true,
      deltaHistory: [...state.deltaHistory, change],
      modelContainer: newModelContainer || state.modelContainer,
    });
  }),

  on(changeSequenceSelection, (state, { id }) => {
    if (state instanceof ModelEditState) {
      console.log("[DEBUG] Updating selectedSequenceElement to:", id);
      return state.copyWith({
        selectedSequenceElement: id,
        currentVarContainer:
          state.modelContainer.getVarContainerByID(id) ||
          state.currentVarContainer,
      });
    }
    return state;
  }),

  on(changeViewSelection, (state, { id }) => {
    if (state instanceof ModelEditState) {
      console.log("[DEBUG] Updating selectedSequenceElement to:", id);

      return state.copyWith({
        selectedView: id,
        currentVarContainer:
          state.modelContainer.getVarContainerByID(id) ||
          state.currentVarContainer,
      });
    }
    return state;
  }),

  on(addCategory, (state, { category }) => {
    if (state instanceof ModelEditState) {
      state.modelContainer.model.categories.push(category);

      return state.copyWith({
        unsaved: true,
      });
    }
    return state;
  }),

  on(deleteCategory, (state, { categoryID }) => {
    if (state instanceof ModelEditState) {
      const cat = state.modelContainer.model.categories.find(
        (c) => c.id === categoryID,
      );
      if (cat) {
        state.modelContainer.model.categories =
          state.modelContainer.model.categories.filter(
            (c) => c.id !== categoryID,
          );

        state.modelContainer.entityStoreManager.getConnectors().map((con) => {
          delete con.categories[cat.name];
        });
        state.modelContainer.entityStoreManager
          .getLeadSupportStructures()
          .map((con) => {
            delete con.categories[cat.name];
          });
        state.modelContainer.entityStoreManager
          .getFunctionSeparations()
          .map((con) => {
            delete con.categories[cat.name];
          });
        state.modelContainer.entityStoreManager
          .getContactPairings()
          .map((con) => {
            delete con.categories[cat.name];
          });

        return state.copyWith({
          unsaved: true,
        });
      }
      console.error("Error, could not find that category");
    }
    return state;
  }),
);

export default editorReducer;
