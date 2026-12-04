import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, map, of, switchMap, tap } from "rxjs";
import {
  addModel,
  deleteModel,
  exportModel,
  importModel,
  loadModels,
  modelLoadFailed,
  modelsLoaded,
  selectModel,
} from "./selection.actions";
import { ModelStorageService } from "src/app/services/storage/model-storage.service";
import { loadModel } from "../editor/editor.actions";
import { ModelContainer } from "../../interfaces/model";
import { EntityStoreManager } from "../../interfaces/entity-store";
@Injectable()
export class ModelSelectionEffects {
  constructor(
    private actions$: Actions,
    private modelService: ModelStorageService,
  ) {}

  addModel$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(addModel),
      switchMap((action) =>
        this.modelService.saveModelLocal(
          new ModelContainer(action.model, new EntityStoreManager()),
        ),
      ),
      switchMap(() => this.modelService.loadLocalModels()),
      map((models) => {
        return modelsLoaded({ modelContainers: models });
      }),
      catchError((error: string) => of(modelLoadFailed({ error }))),
    );
  });

  exportModel$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(exportModel),
        switchMap((action) =>
          this.modelService.exportModel(action.id, action.path),
        ),
        catchError((error: string) => of(modelLoadFailed({ error }))),
      ),
    { dispatch: false },
  );

  importModel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(importModel),
      switchMap((action) => this.modelService.importModel(action.path)),
      map((_) => loadModels()),
      catchError((error: string) => of(modelLoadFailed({ error }))),
    ),
  );

  deleteModel$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(deleteModel),
        tap((action) => this.modelService.deleteModelLocal(action.id)),
      ),
    { dispatch: false },
  );

  loadModels$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(loadModels),
      switchMap(() => this.modelService.loadLocalModels()),
      map((modelContainers) => {
        return modelsLoaded({ modelContainers });
      }),
      catchError((error: string) => {
        console.error(error);
        return of(modelLoadFailed({ error }));
      }),
    );
  });

  selectModel$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(selectModel),
      map((modelContainer) => {
        console.log("inside select");
        return loadModel({ id: modelContainer.model.id });
      }),
      catchError((error: string) => {
        console.error(error);
        return of(modelLoadFailed({ error }));
      }),
    );
  });
}
