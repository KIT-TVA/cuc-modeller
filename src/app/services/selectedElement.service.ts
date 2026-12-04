import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import { dia } from "@joint/core";

@Injectable({
  providedIn: "root", // Makes it a singleton
})
export class SelectionService {
  private selectedElementSubject = new BehaviorSubject<
    dia.CellView | dia.LinkView | null | undefined
  >(null);
  selectedElement$ = this.selectedElementSubject.asObservable();

  setSelectedElement(element: dia.CellView | dia.LinkView | null | undefined) {
    this.selectedElementSubject.next(element);
  }
}
