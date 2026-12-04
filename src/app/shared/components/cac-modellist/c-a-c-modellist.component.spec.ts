import { ComponentFixture, TestBed } from "@angular/core/testing";

import { CACModellistComponent } from "./c-a-c-modellist.component";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { MatTableModule } from "@angular/material/table";
import { RouterTestingModule } from "@angular/router/testing";
import { ToastrModule } from "ngx-toastr";
import { provideMockStore } from "@ngrx/store/testing";
import { MatDialog } from "@angular/material/dialog";

describe("CACModellistComponent", () => {
  let component: CACModellistComponent;
  let fixture: ComponentFixture<CACModellistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CACModellistComponent],
      imports: [
        HttpClientTestingModule,
        MatTableModule,
        RouterTestingModule,
        ToastrModule.forRoot(),
      ],
      providers: [
        {
          provide: MatDialog,
          useValue: {},
        },
        provideMockStore(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CACModellistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
