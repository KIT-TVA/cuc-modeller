import { ModelSelectionState } from "./selection/selection.state";
import { EditorState } from "./editor/editor.state";

export interface AppState {
  selection: ModelSelectionState;
  editor: EditorState;
}
