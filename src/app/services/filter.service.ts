import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class FilterService {
  private filterSubject = new BehaviorSubject<{ [category: string]: string }>(
    {},
  );
  filter$ = this.filterSubject.asObservable();

  setFilter(filter: { [category: string]: string }) {
    this.filterSubject.next(filter);
  }

  public getFilter(): { [category: string]: string } {
    return this.filterSubject.getValue();
  }

  clearFilter() {
    this.filterSubject.next({});
  }
}
