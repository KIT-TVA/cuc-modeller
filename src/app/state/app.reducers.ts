import { ActionReducerMap } from "@ngrx/store";
import { AppState } from "./app.state";
import { editorReducer } from "./editor/editor.reducer";
import { selectionReducer } from "./selection/selection.reducer";

export const reducers: ActionReducerMap<AppState> = {
  selection: selectionReducer,
  editor: editorReducer,
};

export default reducers;
