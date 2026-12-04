import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { Store } from "@ngrx/store";
import { NodeDelta } from "src/app/interfaces/delta-model";
import { Category } from "src/app/interfaces/model";
import { AppState } from "src/app/state/app.state";
import { changeModel } from "src/app/state/editor/editor.actions";
import { FormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { MatButtonModule } from "@angular/material/button";

@Component({
  selector: "app-select-category",
  templateUrl: "./select-category.component.html",
  styleUrls: ["./select-category.component.scss"],
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule],
})
export class SelectCategoryComponent {
  constructor(
    public dialogRef: MatDialogRef<SelectCategoryComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: {
      store: Store<AppState>;
      categories: Category[];
      elementCategory: { [key: string]: string };
      id: string;
    },
  ) {}

  addToCategory(category: string, item: string) {
    if (this.data.elementCategory[category] === item) {
      this.data.elementCategory = Object.keys(this.data.elementCategory)
        .filter((key) => key !== category)
        .reduce((obj: { [key: string]: string }, key) => {
          obj[key] = this.data.elementCategory[key];
          return obj;
        }, {});
      console.log(this.data.elementCategory);
      const nodeDelta = new NodeDelta({
        nodeID: this.data.id,
        key: "categories",
        value: this.data.elementCategory,
      });

      this.data.store.dispatch(changeModel({ change: nodeDelta }));
    } else {
      this.data.elementCategory[category] = item;
      const nodeDelta = new NodeDelta({
        nodeID: this.data.id,
        key: "categories",
        value: this.data.elementCategory,
      });

      this.data.store.dispatch(changeModel({ change: nodeDelta }));
    }
  }

  isInCategory(category: string, item: string) {
    return this.data.elementCategory[category] == item;
  }

  onNoClick(): void {
    this.dialogRef.close();
  }
}
