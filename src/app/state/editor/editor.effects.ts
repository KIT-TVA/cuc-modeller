import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { Store } from "@ngrx/store";
import {
  saveModel,
  saveModelFailed,
  loadModel,
  loadModelSuccess,
  exportPDF,
} from "./editor.actions";
import { catchError, map, switchMap, withLatestFrom } from "rxjs/operators";
import { of, mergeMap, EMPTY, from } from "rxjs";
import { AppState } from "../app.state";
import { ModelStorageService } from "../../services/storage/model-storage.service";
import { selectSelectedModelContainer } from "./editor.selectors";
import { PdfExportService } from "../../services/printer.service";
@Injectable()
export class EditorEffects {
  constructor(
    private actions$: Actions,
    private store: Store<AppState>,
    private modelService: ModelStorageService,
  ) {}

  loadModel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadModel),
      switchMap(({ id }) =>
        from(this.modelService.loadLocalModel(id)).pipe(
          map((modelContainer) => loadModelSuccess({ modelContainer })),
          catchError((error) => {
            console.error("Error loading model:", error);
            return of(saveModelFailed({ error: error.message }));
          }),
        ),
      ),
    ),
  );

  saveModel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(saveModel),
      withLatestFrom(this.store.select(selectSelectedModelContainer)),
      switchMap(([{ model }, modelContainer]) => {
        if (!modelContainer) {
          console.error("Could not find the correct model container");
          return EMPTY;
        }
        return from(this.modelService.saveModelLocal(modelContainer)).pipe(
          switchMap(() => this.modelService.loadLocalModel(model.id)),
          map((modelContainer) => loadModelSuccess({ modelContainer })),
          catchError((error) => {
            console.error("Error saving model:", error);
            return of(saveModelFailed({ error: error.message }));
          }),
        );
      }),
    ),
  );

  exportPDF$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(exportPDF),
        withLatestFrom(this.store.select(selectSelectedModelContainer)),
        mergeMap(async ([action, modelContainer]) => {
          if (!modelContainer) {
            return EMPTY;
          }
          return new PdfExportService().generatePdf(
            modelContainer,
            action.renderedViews,
          );
        }),
      ),
    { dispatch: false },
  );
}
