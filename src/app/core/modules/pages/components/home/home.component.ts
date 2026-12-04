import { Component, OnInit } from "@angular/core";
import { MatDialog, MatDialogModule } from "@angular/material/dialog";
import { Observable, of } from "rxjs";
import { AddModelDialogComponent } from "../../dialogs/add-model-dialog/add-model-dialog.component";
import { AppState } from "src/app/state/app.state";
import { Store } from "@ngrx/store";
import { Model } from "src/app/interfaces/model";
import { selectLoadedModels } from "../../../../../state/selection/selection.selectors";
import {
  importModel,
  loadModels,
} from "src/app/state/selection/selection.actions";
import { dialog } from "src/api";
import { CommonModule } from "@angular/common";
import { MatCardModule } from "@angular/material/card";
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from "@angular/material/button";
import { CACModellistComponent } from "../../../../../shared/components/cac-modellist/c-a-c-modellist.component";

@Component({
  selector: "app-home",
  templateUrl: "./home.component.html",
  styleUrls: ["./home.component.scss"],
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    CACModellistComponent,
    MatDialogModule,
  ],
})
export class HomeComponent implements OnInit {
  public models: Observable<Model[] | null> = of(null);

  constructor(
    private store: Store<AppState>,
    private addModelDialog: MatDialog,
  ) {}

  ngOnInit() {
    this.store.dispatch(loadModels());
    this.models = this.store.select(selectLoadedModels);
    this.store.select(selectLoadedModels).subscribe((models) => {
      console.log("List of models:", models);
    });
  }

  openAddModelDialog() {
    this.addModelDialog.open(AddModelDialogComponent);
  }

  async openImportModelDialog() {
    const filename: string = await dialog.showOpenDialog();
    if (!filename) {
      return;
    }

    console.log("Importing model: ", filename);
    this.store.dispatch(importModel({ path: filename }));
  }
}
