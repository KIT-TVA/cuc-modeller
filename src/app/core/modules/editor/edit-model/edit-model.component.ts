import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from "@angular/core";
import { JointJsGraph } from "./joint-js.graph";
import { Observable, Subscription, takeWhile } from "rxjs";
import { MatTabGroup } from "@angular/material/tabs";
import {
  Model,
  SequenceElement,
  ViewDTO,
  Category,
} from "src/app/interfaces/model";
import { Store } from "@ngrx/store";
import { AppState } from "src/app/state/app.state";
import { TopbarComponent } from "../components/topbar/topbar.component";
import {
  selectModelState,
  selectSelectedModel,
  selectView,
  sequences,
  sequenceViews,
} from "../../../../state/editor/editor.selectors";
import { ToolService } from "../../../../services/tool.service";
import {
  EditorState,
  ModelEditState,
} from "../../../../state/editor/editor.state";
import { dia } from "@joint/core";
import { SelectionService } from "../../../../services/selectedElement.service";
import {
  changeModel,
  changeSequenceSelection,
  changeViewSelection,
  exportPDF,
  saveModel,
} from "../../../../state/editor/editor.actions";
import * as joint from "@joint/core";
import { ZoomService } from "src/app/services/currentZoom.service";
import { ModelService } from "../../../../services/model.service";
import html2canvas from "html2canvas";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RightBarComponent } from "../components/right-bar/right-bar.component";
import { ToolbarComponent } from "../components/toolbar/toolbar.component";
import { PickListModule } from "primeng/picklist";
import { filesystem } from "../../../../../api";
import { ItemContainerAttributeDelta } from "../../../../interfaces/delta-model";
import { FilterService } from "../../../../services/filter.service";
import { CdkDropList } from "@angular/cdk/drag-drop";

@Component({
  selector: "app-edit-model",
  templateUrl: "./edit-model.component.html",
  styleUrls: ["./edit-model.component.scss"],
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    RightBarComponent,
    TopbarComponent,
    ToolbarComponent,
    PickListModule,
    CdkDropList,
  ],
})
export class EditModelComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild("paper") editModel!: ElementRef<HTMLDivElement>;
  @ViewChild("wrapper") wrapper!: ElementRef<HTMLDivElement>;
  @ViewChild("viewSelector") viewSelector!: MatTabGroup;
  @ViewChild(TopbarComponent) topbar!: TopbarComponent;

  public loadingModel: boolean = false;
  public model!: Observable<Model | null>;
  public selectedView!: Observable<ViewDTO | null>;
  public sequences!: Observable<SequenceElement[] | null>;
  public views!: Observable<ViewDTO[] | null>;
  public viewsData: ViewDTO[] | null = null;
  public sequencesData: SequenceElement[] | null = null;
  public modelData: Model | null | undefined;
  public selectedElement: dia.CellView | null | undefined;
  public categories: Category[] = [];

  protected graph: JointJsGraph | null | undefined;
  private modelState: Observable<EditorState> | undefined;
  protected modelStateData: EditorState | null | undefined;
  protected subscriptionPool: Subscription[] = [];

  constructor(
    protected store: Store<AppState>,
    public toolService: ToolService,
    private selectionService: SelectionService,
    private zoomService: ZoomService,
    private filterService: FilterService,
  ) {}

  ngOnInit() {
    window.store = this.store;

    this.model = this.store.select(selectSelectedModel);
    this.selectedView = this.store.select(selectView);
    this.sequences = this.store.select(sequences);
    this.views = this.store.select(sequenceViews);

    this.filterService.clearFilter();

    this.subscriptionPool.push(
      this.model.subscribe((model: Model | null) => {
        console.log("GOT NEW MODEL DATA");
        console.log(model);
        this.modelData = model;
        /*  if (this.modelStateData instanceof ModelEditState) {
            console.log('select ', this.modelStateData.selectedSequenceElement);
            this.store.dispatch(changeSequenceSelection({id: this.modelStateData.selectedSequenceElement}));
            this.store.dispatch(changeViewSelection({id: this.modelStateData.selectedView}));
          }
          console.log('MODEL STATE', this.sequencesData);*/
      }),
    );

    this.modelState = this.store.select(selectModelState);
    this.subscriptionPool.push(
      this.modelState.subscribe((modelState: EditorState | null) => {
        this.modelStateData = modelState;
      }),
    );

    this.subscriptionPool.push(
      this.views.subscribe((views: ViewDTO[] | null) => {
        console.log("Views changed:", views);
        this.viewsData = views;

        this.categories = this.modelData
          ? [...this.modelData.categories]
          : this.categories;
      }),
    );

    this.sequences = this.store.select(sequences);
    this.subscriptionPool.push(
      this.sequences.subscribe((sequences: SequenceElement[] | null) => {
        console.log("Sequences changed:", sequences);
        this.sequencesData = sequences;
      }),
    );

    this.subscriptionPool.push(
      this.selectedView.subscribe(async (view: ViewDTO | null) => {
        if (view == null || this.graph == null) {
          return;
        }

        const currentView = this.getSelectedView();
        let imageName = "";
        if (currentView && currentView.imageData) {
          imageName = currentView.imageData.name;
        }
        if (this.graph.backgroundImage?.attributes!.name !== imageName) {
          this.graph.setBackgroundImage(
            await this.getImage(this.getSelectedView()),
          );
        }
        this.graph.resetCells([
          ...view!.connectors,
          ...view!.contactPairings,
          ...view!.functionSeparations,
          ...view!.leadSupportStructures,
        ]);
      }),
    );

    // Clear functions
    Object.keys({ ...localStorage })
      .filter((key) => key.startsWith("function_"))
      .forEach((key) => localStorage.removeItem(key));
  }

  async ngAfterViewInit(): Promise<void> {
    const view = this.getSelectedView();
    this.graph = new JointJsGraph(
      this.store,
      this.editModel.nativeElement,
      this.toolService,
      this.selectionService,
      this.zoomService,
      await this.getImage(view),
      this.filterService,
    );
    this.graph.newElementCreated.subscribe(() => {
      this.topbar.resetTool();
    });

    this.modelState
      ?.pipe(
        takeWhile(
          (modelState) => !(modelState instanceof ModelEditState),
          true,
        ),
      )
      .subscribe((modelState) => {
        console.log("MODEL STATE", this.sequencesData);
      });

    this.sequences
      .pipe(takeWhile((sequences) => sequences === null, true))
      .subscribe((sequences) => {
        console.log("SEQUENCES", sequences);
        if (sequences === null || sequences[0].views === null) {
          return;
        }
        this.store.dispatch(changeSequenceSelection({ id: sequences[0].id }));
        this.store.dispatch(
          changeViewSelection({ id: sequences[0].views[0].id }),
        );
      });

    if (view == null) {
      return;
    }

    this.graph.resetCells([
      ...view!.connectors,
      ...view!.contactPairings,
      ...view!.functionSeparations,
      ...view!.leadSupportStructures,
    ]);
  }

  protected getSelectedView() {
    if (this.viewsData == null) {
      return null;
    }
    return this.viewsData!.filter(
      (view) => view.id === this.getSelectedViewId()!,
    )[0];
  }

  private getSelectedViewId() {
    if (this.modelStateData instanceof ModelEditState) {
      return this.modelStateData!.selectedView;
    }
    return null;
  }

  selectElementFromSidebar(event: any) {
    this.selectionService.setSelectedElement(
      this.graph?.getElementFromView(event),
    );
  }

  protected saveModel() {
    if (this.modelData) {
      this.store.dispatch(saveModel({ model: this.modelData! }));
    } else {
      console.error("No model found");
    }
  }

  protected changeZoom(zoomLevel: number) {
    if (this.graph) {
      this.graph.changeZoom(zoomLevel);
    }
  }

  protected async setBackgroundImageTransparancy() {
    const currentView = this.getSelectedView();
    if (currentView && currentView.image) {
      const newImage = await this.adjustImageTransparency(
        currentView.image,
        window.backgroundTransparancy,
      );
      var selectedView = this.getSelectedViewId();
      if (selectedView) {
        const delta = new ItemContainerAttributeDelta({
          containerID: selectedView,
          key: "image",
          value: newImage,
        });
        this.store.dispatch(changeModel({ change: delta }));

        var src = URL.createObjectURL(newImage);

        var backgroundImage = new joint.shapes.standard.Image({
          position: {
            x: 0,
            y: 0,
          },
          size: {
            width: 1920,
            height: 1080,
          },
          name: currentView.image.name,
          background: true,
          attrs: {
            image: {
              "xlink:href": src,
              width: 1920,
              height: 1080,
            },
          },
        });

        backgroundImage.attr("root", { pointerEvents: "none" });
        backgroundImage.set("selectable", false); // Prevents selection
        backgroundImage.set("movable", false);

        this.graph?.setBackgroundImage(backgroundImage);
      }
    }
  }

  protected setFilter(categories: { [category: string]: string } | null) {
    this.graph!.setFilter(categories);
    const view = this.getSelectedView();
    this.graph!.resetCells([
      ...view!.connectors,
      ...view!.contactPairings,
      ...view!.functionSeparations,
      ...view!.leadSupportStructures,
    ]);
  }

  private async renderViews() {
    const hiddenDiv = document.createElement("div");
    hiddenDiv.style.position = "absolute";
    hiddenDiv.style.top = "-99999px";
    hiddenDiv.style.left = "-99999px";
    hiddenDiv.style.width = "1920px";
    hiddenDiv.style.height = "1080px";
    document.body.appendChild(hiddenDiv);

    const screenShotGraph = new JointJsGraph(
      this.store,
      hiddenDiv,
      this.toolService,
      this.selectionService,
      this.zoomService,
      await this.getImage(this.getSelectedView()),
      this.filterService,
      { width: "1920px", height: "1080px" },
    );

    let result = [];

    for (const sequence of this.sequencesData!) {
      const views =
        sequence?.views?.map((view) =>
          ModelService.convertViewToViewDTO(
            view,
            (this.modelStateData! as ModelEditState).modelContainer,
          ),
        ) || [];
      for (const view of views) {
        screenShotGraph.setBackgroundImage(await this.getImage(view));
        screenShotGraph.resetCells([
          ...view.connectors,
          ...view.contactPairings,
          ...view.functionSeparations,
          ...view.leadSupportStructures,
        ]);
        const canvas = await html2canvas(hiddenDiv, {
          scale: 3,
          useCORS: true,
          allowTaint: false,
        });
        result.push({ viewId: view.id, fileBuffer: canvas });
      }
    }
    document.body.removeChild(hiddenDiv);
    return result;
  }

  protected async createPdf() {
    const renderedViews = await this.renderViews();
    this.store.dispatch(exportPDF({ renderedViews: renderedViews }));
  }

  private convertFileToBase64(file: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  }

  private async getImage(currentView: ViewDTO | null) {
    let src = "https://cdn-icons-png.flaticon.com/512/4440/4440466.png";
    let name = "";
    if (currentView) {
      src = currentView.image ? URL.createObjectURL(currentView.image) : src;

      if (currentView.image) {
        name = currentView.image.name;
        await this.convertFileToBase64(currentView.image!).then((base64) => {
          src = base64;
        });
      }
    }

    const backgroundImage = new joint.shapes.standard.Image({
      position: {
        x: 0,
        y: 0,
      },
      size: {
        width: 1920,
        height: 1080,
      },
      name: name,
      background: true,
      attrs: {
        image: {
          "xlink:href": src,
          width: 1920,
          height: 1080,
        },
      },
    });

    backgroundImage.attr("root", { pointerEvents: "none" });
    backgroundImage.set("selectable", false); // Prevents selection
    backgroundImage.set("movable", false);

    return backgroundImage;
  }

  private async adjustImageTransparency(
    file: File,
    transparancy: number,
  ): Promise<File> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const img = new Image();
        img.src = reader.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas context not supported"));
            return;
          }
          canvas.width = img.width;
          canvas.height = img.height;

          // Draw the image with new transparancy
          ctx.globalAlpha = transparancy;
          ctx.drawImage(img, 0, 0);

          canvas.toBlob((blob) => {
            if (blob) {
              const transparentFile = new File([blob], file.name, {
                type: "image/png",
              });
              resolve(transparentFile);
            } else {
              reject(new Error("Failed to create transparent image"));
            }
          }, "image/png");
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  }

  ngOnDestroy() {
    if (this.graph) {
      this.graph = undefined;
    }
    for (const sub of this.subscriptionPool) {
      sub.unsubscribe();
    }
    window.backgroundTransparancy = 1;
    this.selectionService.setSelectedElement(null);
  }
}
