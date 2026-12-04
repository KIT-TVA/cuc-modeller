import { Routes } from "@angular/router";
import { HomeComponent } from "./app/core/modules/pages/components/home/home.component";
import { EditModelComponent } from "./app/core/modules/editor/edit-model/edit-model.component";

export const routes: Routes = [
  { path: "", component: HomeComponent },
  { path: "home", component: HomeComponent },
  { path: "edit/:id", component: EditModelComponent },
];
