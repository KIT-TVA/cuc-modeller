import {
  Component,
  EventEmitter,
  inject,
  Input,
  Output,
  OnDestroy,
  OnChanges,
} from "@angular/core";
import { ToolService, ToolType } from "../../../../../services/tool.service";
import { Subscription } from "rxjs";
import { ZoomService } from "src/app/services/currentZoom.service";
import { MatDialog, MatDialogModule } from "@angular/material/dialog";
import { CategoryViewComponent } from "../category-view/category-view.component";
import { Store } from "@ngrx/store";
import { AppState } from "src/app/state/app.state";
import { Category } from "src/app/interfaces/model";
import { unselectModel } from "../../../../../state/editor/editor.actions";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from "@angular/material/button";
import { RouterLinkWithHref } from "@angular/router";

@Component({
  selector: "app-topbar",
  templateUrl: "./topbar.component.html",
  styleUrls: ["./topbar.component.scss"],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    RouterLinkWithHref,
    MatDialogModule,
  ],
})
export class TopbarComponent implements OnDestroy, OnChanges {
  @Output() saveModel = new EventEmitter<null>();
  @Output() createPdf = new EventEmitter<null>();
  @Output() changeZoom = new EventEmitter<number>();

  @Input() categories!: Category[];

  protected zoomLevel: number = 1;
  private subscriptionPool: Subscription[] = [];
  readonly dialog = inject(MatDialog);
  private dialogIsOpen = false;

  constructor(
    public toolService: ToolService,
    private zoomService: ZoomService,
    protected store: Store<AppState>,
  ) {
    this.subscriptionPool.push(
      zoomService.zoom$.subscribe((zoom) => {
        this.zoomLevel = zoom;
      }),
    );
  }

  ngOnChanges() {
    if (this.dialogIsOpen) {
      const dialogRef = this.dialog.getDialogById("category-dialog");
      if (dialogRef) {
        dialogRef.componentInstance.data = {
          store: this.store,
          categories: this.categories,
        };
        console.log(this.categories);
      }
    }
  }

  selectTool(tool: string): void {
    this.toolService.setTool(tool);
  }

  goToHome() {
    this.save();
    setTimeout(() => {
      this.store.dispatch(unselectModel());
    }, 200);
  }

  save() {
    this.saveModel.emit();
  }

  create() {
    this.createPdf.emit();
  }

  openCategory() {
    const dialogRef = this.dialog.open(CategoryViewComponent, {
      id: "category-dialog",
      data: { store: this.store, categories: this.categories },
      height: "600px",
      width: "800px",
    });

    this.dialogIsOpen = true;

    this.subscriptionPool.push(
      dialogRef.afterClosed().subscribe(() => {
        this.dialogIsOpen = false;
      }),
    );
  }

  onZoomChange(): void {
    this.changeZoom.emit(this.zoomLevel);
    this.zoomService.setZoom(this.zoomLevel);
  }

  resetTool(): void {
    this.toolService.setTool(ToolType.CURSOR);
  }

  protected readonly ToolType = ToolType;

  ngOnDestroy() {
    for (var sub of this.subscriptionPool) {
      sub.unsubscribe();
    }
  }
}
