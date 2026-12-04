import { dia } from "@joint/core";
import { BehaviorSubject, Subscription } from "rxjs";
import { ZoomService } from "src/app/services/currentZoom.service";

interface ZoomOptions {
  MIN_SCALE: number;
  MAX_SCALE: number;
  ZOOM_FACTOR_MOUSE_WHEEL: number;
  ZOOM_FACTOR_TRACKPAD: number;
}

interface Point {
  x: number;
  y: number;
}

const zoomOptions: ZoomOptions = {
  MIN_SCALE: 0.2,
  MAX_SCALE: 5,
  ZOOM_FACTOR_TRACKPAD: 1.02,
  ZOOM_FACTOR_MOUSE_WHEEL: 1.3,
};

export function setupPaperZoom(
  paper: dia.Paper,
  zoomService: ZoomService,
): void {
  let currentScale = 1;
  zoomService.zoom$.subscribe((zoom) => {
    currentScale = zoom;
  });

  paper.el.addEventListener(
    "wheel",
    function (evt: WheelEvent): void {
      if (evt.ctrlKey || evt.metaKey) {
        evt.preventDefault();

        const delta = evt.deltaY;

        let zoomFactor = zoomOptions.ZOOM_FACTOR_TRACKPAD;

        if (Math.abs(evt.deltaY) > 50 && evt.deltaX == 0) {
          zoomFactor = zoomOptions.ZOOM_FACTOR_MOUSE_WHEEL;
        }

        const isZoomIn = delta < 0;
        const scaleMultiplier = isZoomIn ? zoomFactor : 1 / zoomFactor;
        const newScale = currentScale * scaleMultiplier;

        if (
          newScale < zoomOptions.MIN_SCALE ||
          newScale > zoomOptions.MAX_SCALE
        ) {
          return;
        }

        const beforeZoom = paper.clientToLocalPoint({
          x: evt.clientX,
          y: evt.clientY,
        });

        paper.scale(newScale, newScale);

        const afterZoom = paper.clientToLocalPoint({
          x: evt.clientX,
          y: evt.clientY,
        });

        const currentTranslation = paper.translate();

        const tx =
          currentTranslation.tx + (afterZoom.x - beforeZoom.x) * newScale;
        const ty =
          currentTranslation.ty + (afterZoom.y - beforeZoom.y) * newScale;

        paper.translate(tx, ty);

        zoomService.setZoom(newScale);
      }
    },
    { passive: false },
  );

  let initialPinchDistance = 0;

  paper.el.addEventListener("touchstart", function (evt: TouchEvent): void {
    if (evt.touches.length === 2) {
      initialPinchDistance = Math.hypot(
        evt.touches[0].pageX - evt.touches[1].pageX,
        evt.touches[0].pageY - evt.touches[1].pageY,
      );
    }
  });

  paper.el.addEventListener("touchmove", function (evt: TouchEvent): void {
    if (evt.touches.length === 2) {
      const currentPinchDistance = Math.hypot(
        evt.touches[0].pageX - evt.touches[1].pageX,
        evt.touches[0].pageY - evt.touches[1].pageY,
      );

      const pinchDelta = currentPinchDistance - initialPinchDistance;
      const scaleMultiplier = 1 + pinchDelta / 100;
      const newScale = currentScale * scaleMultiplier;

      if (
        newScale >= zoomOptions.MIN_SCALE &&
        newScale <= zoomOptions.MAX_SCALE
      ) {
        paper.scale(newScale, newScale);
        currentScale = newScale;
      }

      initialPinchDistance = currentPinchDistance;
    }
  });
}

export function setupPaperPan(
  paper: dia.Paper,
  width: number,
  height: number,
): void {
  paper.el.addEventListener(
    "wheel",
    function (evt: WheelEvent): void {
      evt.preventDefault();

      if (!evt.ctrlKey && !evt.metaKey) {
        const currentTranslate = paper.translate();

        const deltaFactor = evt.deltaMode === 1 ? 40 : 1;
        const dx = evt.deltaX * deltaFactor;
        const dy = evt.deltaY * deltaFactor;

        paper.translate(currentTranslate.tx - dx, currentTranslate.ty - dy);
      }
    },
    { passive: false },
  );
}
