import {Injectable} from "@angular/core";
import {ModelContainer} from "../../interfaces/model";
import {filesystem} from "src/api";
import {
    catchError,
    forkJoin,
    from,
    mergeMap,
    Observable,
    of,
    switchMap,
    tap,
    throwError,
} from "rxjs";
import {map} from "rxjs/operators";

@Injectable({
    providedIn: "root",
})
export class ModelStorageService {
    readonly modelPath = "cnc2Data/models/";

    saveFileLocal = (
        modelContainer: ModelContainer,
        varContainerID: string,
        file: File,
    ): Observable<void> => {
        return from(file.arrayBuffer()).pipe(
            switchMap((buffer) =>
                from(
                    filesystem.saveFile(
                        `${this.modelPath}${modelContainer.model.id}/files/${varContainerID}`,
                        buffer,
                    ),
                ).pipe(
                    map(() => undefined),
                    catchError((err) => {
                        console.error("Error in saveFileLocal (inner):", err);
                        return throwError(() => err);
                    }),
                ),
            ),
            catchError((err) => {
                console.error("Error in saveFileLocal (outer):", err);
                return throwError(() => err);
            }),
        );
    };

    loadFileLocal = (
        modelContainer: ModelContainer,
        varContainerID: string,
        name: string,
    ): Observable<File> => {
        return from(
            filesystem.loadFile(
                `${this.modelPath}${modelContainer.model.id}/files/${varContainerID}`,
            ),
        ).pipe(
            map((fileBuffer) => new File([fileBuffer], name)),
            catchError((err) => {
                console.error("Error in loadFileLocal:", err);
                return throwError(() => err);
            }),
        );
    };

    async exportModel(modelId: string, path: string): Promise<boolean> {
        return await filesystem.exportModel(modelId, path);
    }

    async importModel(path: string): Promise<ModelContainer> {
        return await filesystem.importModel(path);
    }

    saveModelLocal = (modelContainer: ModelContainer): Observable<void> => {
        let chain$: Observable<void> = of(undefined);
        if (modelContainer.model.image) {
            const fileToSave = modelContainer.model.image!;
            chain$ = chain$.pipe(
                switchMap(() =>
                    this.saveFileLocal(
                        modelContainer,
                        modelContainer.model.id,
                        fileToSave,
                    ),
                ),
            );
        }
        modelContainer.model.image = undefined;

        modelContainer.model.sequenceElements.forEach((seq) => {
            if (seq.image) {
                const fileToSave = seq.image!;
                chain$ = chain$.pipe(
                    switchMap(() =>
                        this.saveFileLocal(modelContainer, seq.id, fileToSave),
                    ),
                );
            }
            seq.image = undefined;
            seq.views.forEach((view) => {
                const fileToSave = view.image!;

                if (view.image) {
                    chain$ = chain$.pipe(
                        switchMap(() =>
                            this.saveFileLocal(modelContainer, view.id, fileToSave),
                        ),
                    );
                }
                view.image = undefined;
            });
        });

        chain$ = chain$.pipe(
            switchMap(() =>
                from(
                    filesystem.saveFile(
                        `${this.modelPath}${modelContainer.model.id}MODEL`,
                        JSON.parse(JSON.stringify(modelContainer)),
                        "json",
                    ),
                ).pipe(map(() => undefined)),
            ),
            catchError((err) => {
                console.error("Error in saveModelLocal:", err);
                return throwError(() => err);
            }),
        );

        return chain$;
    };

    deleteModelLocal = (id: string): Observable<void> => {
        return from(filesystem.deleteFile(`${this.modelPath}${id}MODEL`)).pipe(
            mergeMap(() => from(filesystem.deleteDir(`${this.modelPath}${id}`))),
            map(() => undefined),
            catchError((err) => {
                console.error("Error in deleteModelLocal:", err);
                return throwError(() => err);
            }),
        );
    };

    private loadImages(
        modelContainer: ModelContainer,
    ): Observable<ModelContainer> {
        let chain$: Observable<File | undefined> = of(undefined);

        if (modelContainer.model.hasImage) {
            chain$ = chain$.pipe(
                mergeMap(() =>
                    this.loadFileLocal(
                        modelContainer,
                        modelContainer.model.id,
                        modelContainer.model.imageData?.name || "Default",
                    ).pipe(
                        tap((file) => (modelContainer.model.image = file)),
                        catchError((err) => {
                            console.error("Error loading model image:", err);
                            return of(undefined);
                        }),
                    ),
                ),
            );
        }

        modelContainer.model.sequenceElements.forEach((seq) => {
            if (seq.hasImage) {
                chain$ = chain$.pipe(
                    mergeMap(() =>
                        this.loadFileLocal(
                            modelContainer,
                            seq.id,
                            seq.imageData?.name || "Default",
                        ).pipe(
                            tap((file) => (seq.image = file)),
                            catchError((err) => {
                                console.error(
                                    `Error loading image for sequence ${seq.id}:`,
                                    err,
                                );
                                return of(undefined);
                            }),
                        ),
                    ),
                );
            }
            seq.views.forEach((view) => {
                if (view.hasImage) {
                    chain$ = chain$.pipe(
                        switchMap(() =>
                            this.loadFileLocal(
                                modelContainer,
                                view.id,
                                view.imageData?.name || "Default",
                            ).pipe(
                                tap((file) => (view.image = file)),
                                catchError((err) => {
                                    console.error(
                                        `Error loading image for view ${view.id}:`,
                                        err,
                                    );
                                    return of(undefined);
                                }),
                            ),
                        ),
                    );
                }
            });
        });

        return chain$.pipe(
            map(() => modelContainer),
            catchError((err) => {
                console.error("Error in loadImages:", err);
                return throwError(() => err);
            }),
        );
    }

    loadLocalModel = (id: string): Observable<ModelContainer> => {
        return from(
            filesystem.loadFile(`${this.modelPath}${id}MODEL`, "utf8"),
        ).pipe(
            map((modelStr) => ModelContainer.fromJSON(JSON.parse(modelStr))),
            mergeMap((modelContainer) =>
                this.loadImages(modelContainer).pipe(map(() => modelContainer)),
            ),
            catchError((err) => {
                console.error("Error in loadLocalModel:", err);
                return throwError(() => err);
            }),
        );
    };

    loadLocalModels = (): Observable<ModelContainer[]> => {
        return from(filesystem.loadDirectoryData(this.modelPath, "utf8")).pipe(
            switchMap((modelsPersisted: string[]) => {
                const observables = modelsPersisted.map((modelStr, index) => {
                    return of(modelStr).pipe(
                        map((str) => {
                            try {
                                return ModelContainer.fromJSON(JSON.parse(str));
                            } catch (err) {
                                console.warn(`Failed to parse model at index ${index}:`, err);
                                return null;
                            }
                        }),
                        mergeMap((modelContainer) => {
                            if (!modelContainer) return of(null);
                            return this.loadImages(modelContainer).pipe(
                                map(() => modelContainer),
                                catchError((err) => {
                                    console.warn(`Failed to load images for model at index ${index}:`, err);
                                    return of(null);
                                }),
                            );
                        }),
                        catchError((err) => {
                            console.warn(`Unexpected error at index ${index}:`, err);
                            return of(null);
                        })
                    );
                });

                return forkJoin(observables).pipe(
                    map((results) =>
                        results.filter((model): model is ModelContainer => model !== null),
                    )
                );
            }),
            catchError((err) => {
                console.error("Error in loadLocalModels:", err);
                return throwError(() => err);
            }),
        );
    };

}
