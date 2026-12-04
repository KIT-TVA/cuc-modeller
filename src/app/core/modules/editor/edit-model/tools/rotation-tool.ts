import { dia, elementTools, g } from "@joint/core";
import ElementView = dia.ElementView;
import Point = g.Point;
import { NodeDelta } from "src/app/interfaces/delta-model";
import { changeModel } from "src/app/state/editor/editor.actions";

const width = 50;

export function getRotationTool(radius: number) {
  const RotationTool = elementTools.Control.extend({
    children: [
      {
        tagName: "circle",
        selector: "handle",
        attributes: {
          cursor: "alias",
          r: radius,
          cx: 0,
          cy: 0,
          fill: "grey",
        },
      },
    ],

    getPosition(view: ElementView) {
      return { x: 0, y: 0 };
    },

    setPosition(view: ElementView, coordinates: Point, evt: MouseEvent): void {
      const model = view.model;
      const bbox = model.getBBox();
      const center = bbox.center();
      const size = model.size();

      const cy = size.height / 2;
      const cx = size.width / 2;
      const sx = size.width + 100;
      const sy = size.height + 100;
      const x = coordinates.x;
      const y = coordinates.y;

      let vec1 = new Point(0, -1);
      let vec2 = new Point(x - cx, y - cy);

      const dotProduct = vec1.x * vec2.x + vec1.y * vec2.y;

      const magnitudeVec1 = Math.sqrt(vec1.x * vec1.x + vec1.y * vec1.y);
      const magnitudeVec2 = Math.sqrt(vec2.x * vec2.x + vec2.y * vec2.y);

      const angleRad = Math.acos(dotProduct / (magnitudeVec1 * magnitudeVec2));

      let angleDeg = -(angleRad * 180) / Math.PI + 45;

      if (evt.shiftKey) {
        const currentAngle = model.get("angle") || 0;
        if (angleDeg > 25) {
          angleDeg = 45;
        } else if (angleDeg < -25) {
          angleDeg = -45;
        } else {
          angleDeg = 0;
        }
        const absoluteAngle = currentAngle + angleDeg;
        const roundedAngle = Math.round(absoluteAngle / 45) * 45;
        angleDeg = roundedAngle - currentAngle;
      }

      model.rotate(angleDeg);

      const finishedWithTool = (evt: MouseEvent) => {
        document.removeEventListener("mouseup", finishedWithTool);
        if (this.element) {
          if (this.element instanceof dia.ElementView) {
            const nodeDeltaAngle = new NodeDelta({
              nodeID: this.element.model.id as string,
              key: "angle",
              value: this.element.model.attributes.angle,
            });
            if (window.store) {
              window.store.dispatch(changeModel({ change: nodeDeltaAngle }));

              this.scaleListenerExists = false;
            }
          }
        }
      };

      if (!this.scaleListenerExists) {
        document.addEventListener("mouseup", finishedWithTool);
        this.element = view;
        this.scaleListenerExists = true;
      }
    },
    initialize() {
      this.initialDistance = null;
      this.scaleListenerExists = false;
      this.element = undefined;
    },
  });
  return new RotationTool();
}
