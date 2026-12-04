import { ComponentFixture, TestBed } from "@angular/core/testing";

import { EditModelComponent } from "./edit-model.component";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { ToastrModule } from "ngx-toastr";
import { ToolbarComponent } from "../components/toolbar/toolbar.component";
import { MatIconTestingModule } from "@angular/material/icon/testing";
import { MatIconModule } from "@angular/material/icon";
import { MatDialogModule } from "@angular/material/dialog";
import { TabulatorTableComponent } from "../../../../shared/components/tabulator-table/tabulator-table.component";
import { MatTableModule } from "@angular/material/table";
import { MatSlideToggleModule } from "@angular/material/slide-toggle";
import { MatPaginatorModule } from "@angular/material/paginator";
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import { MatExpansionModule } from "@angular/material/expansion";
import { MatSliderModule } from "@angular/material/slider";
import { MatListModule } from "@angular/material/list";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatSelectModule } from "@angular/material/select";
import { provideMockStore } from "@ngrx/store/testing";
import { MatMenuModule } from "@angular/material/menu";

describe("EditModelComponent", () => {
  let component: EditModelComponent;
  let fixture: ComponentFixture<EditModelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        EditModelComponent,
        ToolbarComponent,
        TabulatorTableComponent,
      ],
      imports: [
        HttpClientTestingModule,
        ToastrModule.forRoot(),
        RouterTestingModule,
        MatIconModule,
        MatIconTestingModule,
        MatDialogModule,
        MatTableModule,
        MatSlideToggleModule,
        MatPaginatorModule,
        BrowserAnimationsModule,
        MatExpansionModule,
        MatSliderModule,
        MatListModule,
        MatCheckboxModule,
        MatSelectModule,
        MatMenuModule,
      ],
      providers: [provideMockStore()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditModelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
