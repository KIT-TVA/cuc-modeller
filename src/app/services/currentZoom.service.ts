import { Injectable } from "@angular/core";
import { BehaviorSubject, Observable } from "rxjs";
import { dia } from "@joint/core";

@Injectable({
  providedIn: "root", // Makes it a singleton
})
export class ZoomService {
  private zoom = new BehaviorSubject<number>(1);
  zoom$ = this.zoom.asObservable();

  setZoom(newZoom: number) {
    this.zoom.next(newZoom);
  }
}
