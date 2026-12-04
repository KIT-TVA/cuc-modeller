import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  Category,
  Connector,
  ContactPairing,
  FunctionSeparation,
  LeadSupportStructure,
  NodeModel,
  SequenceElement,
  View,
  ViewDTO,
} from "../../../../../interfaces/model";

import {
  EditorState,
  ModelEditState,
} from "../../../../../state/editor/editor.state";
import { dia } from "@joint/core";
import { SelectionService } from "../../../../../services/selectedElement.service";
import { Store } from "@ngrx/store";
import { AppState } from "../../../../../state/app.state";
import {
  ElementView,
  LinkView,
  ViewModel,
} from "../../../../../interfaces/view-model";
import {
  changeModel,
  changeSequenceSelection,
  changeViewSelection,
} from "../../../../../state/editor/editor.actions";
import {
  DeltaOperation,
  NodeDelta,
  ModelItemDelta,
  SequenceItemDelta,
  SingularViewNodeDelta,
  ItemContainerAttributeDelta,
} from "../../../../../interfaces/delta-model";
import { MatMenuModule, MatMenuTrigger } from "@angular/material/menu";
import { selectAllFilteredSingleElements } from "src/app/state/editor/editor.selectors";
import { MatDialog } from "@angular/material/dialog";
import { FormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from "@angular/material/button";

@Component({
  selector: "app-toolbar",
  templateUrl: "./toolbar.component.html",
  styleUrls: ["./toolbar.component.scss"],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
  ],
})
export class ToolbarComponent implements OnInit {
  @Output() selectElementFromSidebar = new EventEmitter<
    ElementView<NodeModel> | LinkView<any>
  >();
  @Output() filter = new EventEmitter<{
    [category: string]: string;
  } | null>();
  @Input() views: ViewDTO[] | null = null;
  @Input() sequences: SequenceElement[] | null = null;
  @Input() modelState: EditorState | null | undefined = null;
  @Input() categories!: Category[];
  @Input() selectedElement: dia.CellView | dia.LinkView | null | undefined =
    null;
  @ViewChild("menuTrigger", { read: MatMenuTrigger })
  contextMenuTrigger!: MatMenuTrigger;
  @ViewChild("filterDialog") filterDialog!: TemplateRef<any>;
  menuTopLeftPosition = { x: "0", y: "0" };
  editingElement: any = null;
  private clickTimeout: any = null;
  private filterActivated = false;
  protected filterElements: { [category: string]: string } | null = null;

  constructor(
    private selectionService: SelectionService,
    private store: Store<AppState>,
    public dialog: MatDialog,
  ) {}

  ngOnInit() {
    this.selectionService.selectedElement$.subscribe((element) => {
      this.selectedElement = element;
    });
  }

  showSnackbar(message: string) {
    /* this.snackBar.open(message, 'Close', {
       duration: 3000,
       verticalPosition: 'top',
       horizontalPosition: 'center',
     });*/
  }

  protected selectedElementID() {
    if (this.selectedElement && this.selectedElement.model) {
      return this.selectedElement.model.id;
    }
    return null;
  }

  protected getSelectedSequence() {
    if (this.modelState instanceof ModelEditState) {
      return this.modelState!.selectedSequenceElement;
    }
    return null;
  }

  protected selectSequence(sequence: SequenceElement) {
    this.store.dispatch(changeSequenceSelection({ id: sequence.id }));
    this.store.dispatch(changeViewSelection({ id: sequence.views[0].id }));
  }

  protected selectView(view: ViewDTO) {
    if (this.clickTimeout) {
      clearTimeout(this.clickTimeout);
      this.clickTimeout = null;
      return;
    }

    this.clickTimeout = setTimeout(() => {
      this.clickTimeout = null;
      this.store.dispatch(changeViewSelection({ id: view.id }));
    }, 250);
  }

  protected selectElement(element: ElementView<NodeModel> | LinkView<any>) {
    this.selectElementFromSidebar.emit(element);
  }

  protected addView() {
    const view = new View({});

    this.store.dispatch(
      changeModel({
        change: new SequenceItemDelta({
          sequenceElementID: this.getSelectedSequence() || "",
          view: view,
          deltaOperation: DeltaOperation.ADD,
        }),
      }),
    );
    this.store.dispatch(changeViewSelection({ id: view.id }));
  }

  openContextMenu(event: MouseEvent, element: any) {
    event.preventDefault();
    this.menuTopLeftPosition.x = event.clientX + "px";
    this.menuTopLeftPosition.y = event.clientY + "px";
    this.contextMenuTrigger.menuData = { element };
    this.contextMenuTrigger.openMenu();
  }

  deleteSequence() {
    if (this.contextMenuTrigger.menuData.element instanceof SequenceElement) {
      if (this.sequences!.length <= 1) {
        this.showSnackbar("Cannot delete the last sequence");
        return;
      }
      this.store.dispatch(
        changeModel({
          change: new ModelItemDelta({
            sequenceElement: this.contextMenuTrigger.menuData.element,
            deltaOperation: DeltaOperation.DELETE,
          }),
        }),
      );
      return;
    }

    if (this.views!.length <= 1) {
      this.showSnackbar("Cannot delete the last view");
      return;
    }
    this.store.dispatch(
      changeModel({
        change: new SequenceItemDelta({
          sequenceElementID: this.getSelectedSequence() || "",
          view: this.contextMenuTrigger.menuData.element,
          deltaOperation: DeltaOperation.DELETE,
        }),
      }),
    );
    //this.selectView(0);
  }

  protected addSequence() {
    const view = new View({});
    const sequence = new SequenceElement({ views: [view] });

    this.store.dispatch(
      changeModel({
        change: new ModelItemDelta({
          sequenceElement: sequence,
          deltaOperation: DeltaOperation.ADD,
        }),
      }),
    );
    this.store.dispatch(changeSequenceSelection({ id: sequence.id }));
    this.store.dispatch(changeViewSelection({ id: view.id }));
  }

  protected getSelectedView() {
    if (this.modelState instanceof ModelEditState) {
      return this.modelState!.selectedView;
    }
    return null;
  }

  enableEditing(element: any) {
    if (this.clickTimeout) {
      clearTimeout(this.clickTimeout);
      this.clickTimeout = null;
    }
    this.editingElement = element;

    setTimeout(() => {
      const input = document.querySelector(".edit-input") as HTMLInputElement;
      if (input) {
        input.focus();
      }
    });
  }

  getCatalogViewElementById(id: string) {
    if (this.modelState instanceof ModelEditState) {
      console.log("This is what i recieve when asking");
      console.error(id);
      console.error(
        this.modelState!.modelContainer.entityStoreManager.getViewModelByElementId(
          id,
        ),
      );
      return this.modelState!.modelContainer.entityStoreManager.getViewModelByElementId(
        id,
      );
    }
    return null;
  }

  addNewElementView(element: NodeModel) {
    const elementView = new ElementView({
      model: element,
      attributes: {
        ...this.getCatalogViewElementById(element.id.toString())?.attributes,
        id: undefined,
      },
    });
    const selectedView = this.getSelectedView();

    if (!selectedView) {
      return;
    }

    this.store.dispatch(
      changeModel({
        change: new SingularViewNodeDelta({
          view: selectedView,
          value: elementView,
        }),
      }),
    );
  }

  disableEditing(element: any) {
    this.editingElement = null;
    if (element instanceof SequenceElement) {
      this.store.dispatch(
        changeModel({
          change: new ItemContainerAttributeDelta({
            containerID: this.getSelectedSequence() || "",
            key: "name",
            value: element.name,
          }),
        }),
      );
    }
    if (element instanceof ViewDTO) {
      console.log(this.getSelectedView());
      this.store.dispatch(
        changeModel({
          change: new ItemContainerAttributeDelta({
            containerID: this.getSelectedView() || "",
            key: "name",
            value: element.name,
          }),
        }),
      );
    }
    if (element instanceof ElementView) {
      this.store.dispatch(
        changeModel({
          change: new NodeDelta({
            id: element.id.toString(),
            nodeID: element.id.toString(),
            deltaOperation: DeltaOperation.MODIFY,
            key: "name",
            value: element.model.name,
          }),
        }),
      );
      const nodeDelta = new NodeDelta({
        nodeID: element.id.toString(),
        key: "label",
        value: {
          text: element.model.name,
          fill: "#404040",
          fontSize: 25,
        },
      });

      this.store.dispatch(changeModel({ change: nodeDelta }));
    }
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

    if (this.filterElements !== null) {
      return [
        ...selectedViewModel.functionSeparations,
        ...selectedViewModel.connectors,
        ...selectedViewModel.leadSupportStructures,
        ...selectedViewModel.contactPairings,
      ].filter((element) => {
        return Object.keys(this.filterElements!).every(
          (categoryKey) =>
            element.model.categories &&
            element.model.categories[categoryKey] ===
              this.filterElements![categoryKey],
        );
      });
    }
    return [
      ...selectedViewModel.functionSeparations,
      ...selectedViewModel.connectors,
      ...selectedViewModel.leadSupportStructures,
      ...selectedViewModel.contactPairings,
    ];
  }

  protected getAllElements() {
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

  protected getCatalogElements() {
    return this.store.select(
      selectAllFilteredSingleElements(
        this.getAllElements().map((element) => element.model.id),
      ),
    );
  }

  getNodeElementIcon(element: any) {
    if (element instanceof FunctionSeparation) {
      return "function";
    } else if (element instanceof Connector) {
      return "connector";
    } else if (element instanceof ContactPairing) {
      return "wfp";
    } else if (element instanceof LeadSupportStructure) {
      return "lss";
    }

    return "cursor";
  }
  protected showFilterDialog() {
    this.dialog.open(this.filterDialog, {
      data: {
        store: this.store,
        categories: this.categories,
        elementCategory: this.filterElements,
      },
    });
    this.filterActivated = !this.filterActivated;
    if (!this.filterActivated) {
      return this.filter.emit(null);
    }
    //this.filter.emit({ Kind: 'Statisch' });
  }

  protected addFilterElement(category: string, item: string) {
    if (
      this.filterElements !== null &&
      this.filterElements[category] === item
    ) {
      this.filterElements = Object.keys(this.filterElements)
        .filter((key) => key !== category)
        .reduce((obj: { [key: string]: string }, key) => {
          obj[key] = this.filterElements![key];
          return obj;
        }, {});
    } else {
      if (this.filterElements == null) {
        this.filterElements = {};
      }
      this.filterElements[category] = item;
    }
    this.filter.emit(this.filterElements);
    console.log("filterlements", this.filterElements);
  }

  isNotInFilter(category: string, item: string) {
    return (
      this.filterElements !== null && this.filterElements[category] === item
    );
  }

  closeDialog() {
    this.dialog.closeAll();
  }

  protected getElementIcon(element: any) {
    if (element.model) {
      if (element.model instanceof FunctionSeparation) {
        return "function";
      } else if (element.model instanceof Connector) {
        return "connector";
      } else if (element.model instanceof ContactPairing) {
        return "wfp";
      } else if (element.model instanceof LeadSupportStructure) {
        return "lss";
      }
    }

    return "cursor";
  }

  protected readonly Object = Object;
}
