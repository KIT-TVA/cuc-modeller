import { ComponentFixture, TestBed } from "@angular/core/testing";
import { HomeComponent } from "./home.component";
import { CACModellistComponent } from "../../../../../shared/components/cac-modellist/c-a-c-modellist.component";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { MatTableModule } from "@angular/material/table";
import { MatDialogModule } from "@angular/material/dialog";
import { MatCardModule } from "@angular/material/card";
import { MatIconTestingModule } from "@angular/material/icon/testing";
import { MatIconModule } from "@angular/material/icon";
import { provideMockStore } from "@ngrx/store/testing";
import { ToastrModule } from "ngx-toastr";

describe("HomeComponent", () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeComponent, CACModellistComponent],
      imports: [
        HttpClientTestingModule,
        ToastrModule.forRoot(),
        MatTableModule,
        MatDialogModule,
        MatCardModule,
        MatIconTestingModule,
        MatIconModule,
      ],
      providers: [provideMockStore()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
