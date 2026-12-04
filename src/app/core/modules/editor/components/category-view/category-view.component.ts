import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { Store } from "@ngrx/store";
import { Category } from "src/app/interfaces/model";
import { AppState } from "src/app/state/app.state";
import {
  addCategory,
  deleteCategory,
} from "src/app/state/editor/editor.actions";
import { CommonModule, NgClass, NgForOf } from "@angular/common";
import { MatButtonModule } from "@angular/material/button";
import { MatInputModule } from "@angular/material/input";
import { MatIconModule } from "@angular/material/icon";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "app-category-view",
  templateUrl: "./category-view.component.html",
  styleUrls: ["./category-view.component.scss"],
  standalone: true,
  imports: [
    CommonModule,
    NgForOf,
    NgClass,
    MatButtonModule,
    MatInputModule,
    MatIconModule,
    FormsModule,
  ],
})
export class CategoryViewComponent {
  protected categoryName = "";
  protected categoryItems: string[] = [""];

  protected selectedCategoryId = "";

  constructor(
    public dialogRef: MatDialogRef<CategoryViewComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: { store: Store<AppState>; categories: Category[] },
  ) {}

  addCategory() {
    let newItems = this.categoryItems.filter((item) => item !== "");
    if (this.categoryName !== "" || newItems.length > 0) {
      this.data.store.dispatch(
        addCategory({
          category: new Category({
            name: this.categoryName,
            items: newItems,
          }),
        }),
      );
      this.categoryName = "";
      this.categoryItems = [""];
    }
  }

  addItem() {
    this.categoryItems.push("");
  }

  deleteCategory() {
    if (this.selectedCategoryId !== "") {
      this.data.store.dispatch(
        deleteCategory({ categoryID: this.selectedCategoryId }),
      );
      this.selectedCategoryId = "";
    }
  }

  selectCategory(categoryId: string) {
    this.selectedCategoryId = categoryId;
  }

  trackByFn(index: number, item: any) {
    return index;
  }

  isNotLast(index: number, items: string[]) {
    return index < items.length - 1;
  }

  onNoClick(): void {
    this.categoryName = "";
    this.categoryItems = [];
    this.selectedCategoryId = "";
    this.dialogRef.close();
  }
}
