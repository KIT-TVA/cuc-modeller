import {
  Component,
  EventEmitter,
  HostBinding,
  HostListener,
  inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from "@angular/core";
import { changeModel } from "src/app/state/editor/editor.actions";
import {
  ItemContainerAttributeDelta,
  NodeDelta,
} from "src/app/interfaces/delta-model";
import { SelectionService } from "src/app/services/selectedElement.service";
import { dia } from "@joint/core";
import { Store } from "@ngrx/store";
import { AppState } from "src/app/state/app.state";
import { ElementView, LinkView } from "src/app/interfaces/view-model";
import {
  Category,
  FunctionSeparation,
  LeadSupportStructure,
  NodeModel,
  ViewDTO,
} from "src/app/interfaces/model";
import { Subscription } from "rxjs";
import { EditorState, ModelEditState } from "src/app/state/editor/editor.state";
import { MatDialog, MatDialogModule } from "@angular/material/dialog";
import { SelectCategoryComponent } from "./select-category/select-category.component";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";

@Component({
  selector: "app-right-bar",
  templateUrl: "./right-bar.component.html",
  styleUrls: ["./right-bar.component.scss"],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatInputModule,
    MatDialogModule,
    MatButtonModule,
  ],
})
export class RightBarComponent implements OnInit, OnDestroy {
  @Output() selectElementFromSidebar = new EventEmitter<
    ElementView<NodeModel> | LinkView<any>
  >();
  @Output() setBackgroundImageTransparency = new EventEmitter<null>();

  @Input() store!: Store<AppState>;
  @Input() modelState: EditorState | null | undefined = null;
  @Input() views: ViewDTO[] | null = null;
  @Input() categories!: Category[];

  protected selectedElement: dia.CellView | null | undefined = null;

  protected disabled: boolean = true;

  protected id = "";

  protected descriptionInput = "";
  protected nameInput = "";

  protected widthInput = 0;
  protected heightInput = 0;
  protected angleInput = 0;
  protected lineWidthInput: number = 3;
  protected xInput = 0;
  protected yInput = 0;

  protected transparencyInput = 1;
  protected currentTransparency = 1;

  protected editingWidth = false;
  protected editingHeight = false;
  protected editingAngle = false;
  protected editingLineWidth = false;
  protected editingX = false;
  protected editingY = false;
  protected editingDescription = false;
  protected editingName = false;

  protected editingTransparency = false;

  readonly sideBarMinWidth = 350;
  readonly sideBarMaxWidth = window.innerWidth / 2;
  protected sidebarWidth = 400;

  protected resizingEvent = {
    isResizing: false,
    startingCursorX: 0,
    startingWidth: 0,
  };

  protected currentElement:
    | ElementView<FunctionSeparation>
    | LinkView<LeadSupportStructure>
    | null = null;

  readonly dialog = inject(MatDialog);

  private subscriptionPool: Subscription[] = [];

  constructor(protected selectionService: SelectionService) {}

  ngOnInit() {
    this.subscriptionPool.push(
      this.selectionService.selectedElement$.subscribe((element) => {
        this.selectedElement = element;
        if (this.selectedElement && this.selectedElement.model) {
          this.id = this.selectedElement.model.id as string;
          this.widthInput = this.selectedElement.model.attributes.size.width;
          this.heightInput = this.selectedElement.model.attributes.size.height;
          this.angleInput = this.selectedElement.model.attributes.angle;
          this.xInput = this.selectedElement.model.attributes.position.x;
          this.yInput = this.selectedElement.model.attributes.position.y;

          this.setElement();

          if (this.currentElement) {
            this.descriptionInput = this.currentElement.model.description;
            this.nameInput = this.currentElement.model.name;
          }

          this.disabled = false;
        } else {
          this.id = "";
          this.angleInput = 0;
          this.xInput = 0;
          this.yInput = 0;
          this.widthInput = 0;
          this.heightInput = 0;
          this.descriptionInput = "";
          this.nameInput = "";
          this.disabled = true;
        }
      }),
    );
  }

  updateWidth(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.widthInput = Number((event.target as HTMLInputElement)?.value);
    }
    this.editingWidth = false;
    const newPortSize = Math.max(
      Math.min(this.heightInput, this.widthInput) * 0.05,
      10,
    );

    if (this.currentElement != null) {
      const nodeDeltaWidth = new NodeDelta({
        nodeID: this.id,
        key: "size",
        value: { width: this.widthInput, height: this.heightInput },
      });
      const portBodyDelta = new NodeDelta({
        nodeID: this.id,
        key: "portBody",
        value: {
          cursor: "pointer",
          fill: "#C7515B",
          magnet: true,
          r: newPortSize,
          stroke: "#C7515B",
        },
      });

      this.store.dispatch(changeModel({ change: nodeDeltaWidth }));
      this.store.dispatch(changeModel({ change: portBodyDelta }));
      this.selectElementFromSidebar.emit(this.currentElement);
    }
  }

  focusWidth(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.widthInput = Number((event.target as HTMLInputElement)?.value);
    }
    if (this.selectedElement && this.selectedElement.model) {
      this.heightInput = this.selectedElement.model.attributes.size.height;
    }
    this.editingWidth = true;
  }

  updateHeight(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.heightInput = Number((event.target as HTMLInputElement)?.value);
    }
    this.editingHeight = false;

    const newPortSize = Math.max(
      Math.min(this.heightInput, this.widthInput) * 0.05,
      10,
    );

    if (this.currentElement != null) {
      const nodeDeltaHeight = new NodeDelta({
        nodeID: this.id,
        key: "size",
        value: { width: this.widthInput, height: this.heightInput },
      });

      const portBodyDelta = new NodeDelta({
        nodeID: this.id,
        key: "portBody",
        value: {
          cursor: "pointer",
          fill: "#C7515B",
          magnet: true,
          r: newPortSize,
          stroke: "#C7515B",
        },
      });

      this.store.dispatch(changeModel({ change: nodeDeltaHeight }));
      this.store.dispatch(changeModel({ change: portBodyDelta }));

      this.selectElementFromSidebar.emit(this.currentElement);
    }
  }

  focusHeight(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.heightInput = Number((event.target as HTMLInputElement)?.value);
    }
    if (this.selectedElement && this.selectedElement.model) {
      this.widthInput = this.selectedElement.model.attributes.size.width;
    }
    this.editingHeight = true;
  }

  updateAngle(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.angleInput = Number((event.target as HTMLInputElement)?.value);
    }
    this.editingAngle = false;

    if (this.currentElement != null) {
      const nodeDeltaAngle = new NodeDelta({
        nodeID: this.id,
        key: "angle",
        value: this.angleInput,
      });

      this.store.dispatch(changeModel({ change: nodeDeltaAngle }));
      this.selectElementFromSidebar.emit(this.currentElement);
    }
  }

  focusAngle(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.angleInput = Number((event.target as HTMLInputElement)?.value);
    }
    this.editingAngle = true;
  }

  updateLineWidth(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.lineWidthInput = Number((event.target as HTMLInputElement)?.value);
    }
    this.editingLineWidth = false;
    console.log("update width", this.lineWidthInput);

    if (this.currentElement != null) {
      const nodeDeltaAngle = new NodeDelta({
        nodeID: this.id,
        key: "strokeWidth",
        value: this.lineWidthInput,
      });

      this.store.dispatch(changeModel({ change: nodeDeltaAngle }));
      this.selectElementFromSidebar.emit(this.currentElement);
    }
  }

  focusLineWidth(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.lineWidthInput = Number((event.target as HTMLInputElement)?.value);
    }
    this.editingLineWidth = true;
  }

  updateX(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.xInput = Number((event.target as HTMLInputElement)?.value);
    }
    this.editingX = false;

    if (this.currentElement != null) {
      const nodeDelta = new NodeDelta({
        nodeID: this.id,
        key: "position",
        value: { x: this.xInput, y: this.yInput },
      });

      this.store.dispatch(changeModel({ change: nodeDelta }));
      this.selectElementFromSidebar.emit(this.currentElement);
    }
  }

  focusX(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.xInput = Number((event.target as HTMLInputElement)?.value);
    }
    if (this.selectedElement && this.selectedElement.model) {
      this.yInput = this.selectedElement.model.attributes.position.y;
    }
    this.editingX = true;
  }

  updateY(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.yInput = Number((event.target as HTMLInputElement)?.value);
    }
    this.editingY = false;

    if (this.currentElement != null) {
      const nodeDelta = new NodeDelta({
        nodeID: this.id,
        key: "position",
        value: { x: this.xInput, y: this.yInput },
      });

      this.store.dispatch(changeModel({ change: nodeDelta }));
      this.selectElementFromSidebar.emit(this.currentElement);
    }
  }

  focusY(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.yInput = Number((event.target as HTMLInputElement)?.value);
    }
    if (this.selectedElement && this.selectedElement.model) {
      this.xInput = this.selectedElement.model.attributes.position.x;
    }
    this.editingY = true;
  }

  updateDescription(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.descriptionInput = (event.target as HTMLInputElement)?.value;
    }
    this.editingDescription = false;

    if (this.currentElement != null) {
      const nodeDelta = new NodeDelta({
        nodeID: this.id,
        key: "description",
        value: this.descriptionInput,
      });

      this.store.dispatch(changeModel({ change: nodeDelta }));
      this.selectElementFromSidebar.emit(this.currentElement);
    }
  }

  updateName(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.nameInput = (event.target as HTMLInputElement)?.value;
    }
    this.editingName = false;

    if (this.currentElement != null) {
      const nodeDelta = new NodeDelta({
        nodeID: this.id,
        key: "name",
        value: this.nameInput,
      });

      this.store.dispatch(changeModel({ change: nodeDelta }));
      const labelDelta = new NodeDelta({
        nodeID: this.id.toString(),
        key: "label",
        value: {
          text: this.nameInput,
          fill: "#404040",
          fontSize: 25,
        },
      });

      this.store.dispatch(changeModel({ change: labelDelta }));
      this.selectElementFromSidebar.emit(this.currentElement);
    }
  }

  updateBackground(image: File) {
    const selectedView = this.getSelectedView();
    if (selectedView) {
      const delta = new ItemContainerAttributeDelta({
        containerID: selectedView,
        key: "image",
        value: image,
      });
      this.store.dispatch(changeModel({ change: delta }));
    }
  }

  onFileChange($event: Event) {
    const files = ($event.target as HTMLInputElement).files;
    if (!files || files.length === 0) return;
    this.updateBackground(files[0]);
  }

  focusTransparency(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.transparencyInput = Number(
        (event.target as HTMLInputElement)?.value,
      );
    }
    this.editingTransparency = true;
  }

  updateTransparency(event: any) {
    if ((event.target as HTMLInputElement)?.value) {
      this.transparencyInput = Number(
        (event.target as HTMLInputElement)?.value,
      );
    }
    this.editingTransparency = false;

    window.backgroundTransparancy = this.transparencyInput;
    this.currentTransparency = this.transparencyInput;
    this.setBackgroundImageTransparency.emit();
  }

  openDialog() {
    if (this.currentElement) {
      console.log(this.currentElement.model.categories);

      const dialogRef = this.dialog.open(SelectCategoryComponent, {
        id: "select-category-dialog",
        data: {
          store: this.store,
          categories: this.categories,
          elementCategory: this.currentElement.model.categories,
          id: this.id,
        },
        height: "600px",
        width: "400px",
      });

      this.subscriptionPool.push(
        dialogRef.afterClosed().subscribe(() => {
          if (this.currentElement) {
            this.selectElementFromSidebar.emit(this.currentElement);
          }
        }),
      );
    }
  }

  protected setElement() {
    for (let element of this.getElements()) {
      if (element.id === this.id) {
        this.currentElement = element;
        return;
      }
    }
    this.currentElement = null;
  }

  protected getSelectedView() {
    if (this.modelState instanceof ModelEditState) {
      return this.modelState!.selectedView;
    }
    return null;
  }

  protected getElements() {
    if (this.views == null) {
      return [];
    }
    const selectedViewModel = this.views!.filter(
      (view) => view.id === this.getSelectedView()!,
    )[0];
    if (selectedViewModel == null) {
      return [];
    }
    return [
      ...selectedViewModel.functionSeparations,
      ...selectedViewModel.connectors,
      ...selectedViewModel.leadSupportStructures,
      ...selectedViewModel.contactPairings,
    ];
  }

  startResizing(event: MouseEvent): void {
    this.resizingEvent = {
      isResizing: true,
      startingCursorX: event.clientX,
      startingWidth: this.sidebarWidth,
    };
  }

  @HostBinding("class.resizing")
  get isResizing(): boolean {
    return this.resizingEvent.isResizing;
  }

  /*
   * This method runs when the mouse is moved anywhere in the browser
   */
  @HostListener("window:mousemove", ["$event"])
  updateSideBarWidth(event: MouseEvent) {
    // No need to even continue if we're not resizing
    if (!this.resizingEvent.isResizing) {
      return;
    }

    // 1. Calculate how much mouse has moved on the x-axis
    const cursorDeltaX = event.clientX - this.resizingEvent.startingCursorX;

    // 2. Calculate the new width according to initial width and mouse movement
    const newWidth = this.resizingEvent.startingWidth - cursorDeltaX;

    // 3. Set the new width
    this.setSideBarWidth(newWidth);
  }

  @HostListener("window:mouseup")
  stopResizing() {
    this.resizingEvent.isResizing = false;
  }

  /**
   * Sets the width of the sidenav to given number (clamped between a min and a max) as pixels.
   */
  setSideBarWidth(width: number) {
    this.sidebarWidth = Math.min(
      Math.max(width, this.sideBarMinWidth),
      this.sideBarMaxWidth,
    );
  }

  ngOnDestroy() {
    for (const sub of this.subscriptionPool) {
      sub.unsubscribe();
    }
  }

  protected readonly LinkView = LinkView;
  protected readonly dia = dia;
}
