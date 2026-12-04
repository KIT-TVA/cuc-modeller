import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { Model } from "src/app/interfaces/model";
import { AppState } from "src/app/state/app.state";
import { Store } from "@ngrx/store";
import {
  deleteModel,
  exportModel,
  selectModel,
} from "src/app/state/selection/selection.actions";
import { dialog } from "src/api";
import { MatDialog } from "@angular/material/dialog";
import { MatTableModule } from "@angular/material/table";
import { MatIconModule } from "@angular/material/icon";
import { RouterLinkWithHref } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";

@Component({
  selector: "app-cac-modellist",
  templateUrl: "./c-a-c-modellist.component.html",
  styleUrls: ["./c-a-c-modellist.component.scss"],
  standalone: true,
  imports: [MatTableModule, MatIconModule, RouterLinkWithHref, MatButtonModule],
})
export class CACModellistComponent implements OnChanges {
  @Input() models!: Model[] | null;
  displayedColumns: string[] = [
    "name",
    "description",
    "background_img",
    "actions",
  ];

  imageSrc: string[] = [];
  @ViewChild("confirmDialog") confirmDialog!: TemplateRef<any>;
  private modelToDelete = "";

  constructor(
    private store: Store<AppState>,
    public dialog: MatDialog,
  ) {}

  ngOnChanges(changes: SimpleChanges) {
    if (this.models) {
      this.imageSrc = new Array(this.models.length);
      for (let i = 0; i < this.models.length; i++) {
        const newImage = this.models[i].image;
        if (newImage) {
          this.setImages(newImage, i).then((r) => {});
        }
      }
    }
  }

  selectModel(model: Model) {
    console.log("selecting model", model);
    this.store.dispatch(selectModel({ model }));
  }

  deleteModel(id: string) {
    const dialogRef = this.dialog.open(this.confirmDialog);
    this.modelToDelete = id;
  }

  onCancel(): void {
    this.dialog.closeAll();
  }

  onConfirm(): void {
    this.dialog.closeAll();
    this.store.dispatch(deleteModel({ id: this.modelToDelete }));
  }

  async exportModel(id: string) {
    const filepath: string = await dialog.showSaveDialog();
    if (!filepath) {
      return;
    }
    console.log("Exporting model", id, "to", filepath);

    this.store.dispatch(exportModel({ id, path: filepath }));
  }

  getImageSrc(file: File) {
    return file ? URL.createObjectURL(file) : "";
  }

  createPDF(model: Model) {
    this.store.dispatch(selectModel({ model }));
    //this.store.dispatch(exportPDF())
  }

  async setImages(file: File, i: number) {
    this.convertFileToBase64(file).then((base64) => {
      this.imageSrc[i] = base64;
    });
  }

  private convertFileToBase64(file: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  }
}
