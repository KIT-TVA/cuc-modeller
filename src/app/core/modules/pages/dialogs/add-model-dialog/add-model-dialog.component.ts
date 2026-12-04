import { Component, OnInit } from "@angular/core";
import { MatDialogRef } from "@angular/material/dialog";
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { ToastrService } from "ngx-toastr";
import { AppState } from "src/app/state/app.state";
import { Store } from "@ngrx/store";
import { addModel } from "src/app/state/selection/selection.actions";
import { Model, SequenceElement, View } from "src/app/interfaces/model";
import {
  changeSequenceSelection,
  changeViewSelection,
} from "../../../../../state/editor/editor.actions";
import { CommonModule } from "@angular/common";
import { MatInputModule } from "@angular/material/input";
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";

@Component({
  selector: "app-add-model-dialog",
  templateUrl: "./add-model-dialog.component.html",
  styleUrls: ["./add-model-dialog.component.scss"],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
  ],
})
export class AddModelDialogComponent implements OnInit {
  modelForm!: FormGroup;

  constructor(
    public store: Store<AppState>,
    public dialogRef: MatDialogRef<AddModelDialogComponent>,
    private formBuilder: FormBuilder,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.modelForm = this.formBuilder.group({
      name: ["", [Validators.required]],
      description: ["", [Validators.required]],
      image: ["", [Validators.required]],
    });
  }

  onSubmit(): void {
    if (this.modelForm.invalid) {
      this.toastr.error("Bitte füllen Sie alle Felder korrekt aus.");
      return;
    }

    let { name, description, image } = this.modelForm.value;
    const view = new View({});
    const sequence = new SequenceElement({ views: [view] });

    this.store.dispatch(
      addModel({
        model: new Model({
          name,
          description,
          sequenceElements: [sequence],
          image: image,
        }),
      }),
    );
    this.store.dispatch(changeSequenceSelection({ id: sequence.id }));
    this.store.dispatch(changeViewSelection({ id: view.id }));

    this.toastr.success("Modell erfolgreich hinzugefügt.");
    this.dialogRef.close();
  }

  onFileChange($event: Event) {
    const files = ($event.target as HTMLInputElement).files;
    console.log(files);
    if (!files || files.length === 0) return;
    this.modelForm.patchValue({
      image: files[0],
    });
  }
}
