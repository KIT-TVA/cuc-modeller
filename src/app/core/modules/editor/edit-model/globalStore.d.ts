import { Store } from "@ngrx/store";
import { AppState } from "src/app/state/app.state";

declare global {
  var store: Store<AppState> | undefined;
  var backgroundTransparancy: number;
}

export {};
