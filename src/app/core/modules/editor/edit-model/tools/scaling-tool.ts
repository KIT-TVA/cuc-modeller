import { dia, elementTools, g } from "@joint/core";
import Point = g.Point;
import { NodeDelta } from "src/app/interfaces/delta-model";
import { changeModel } from "src/app/state/editor/editor.actions";
import {
  ContactPairing,
  FunctionSeparation,
  NodeModel,
} from "../../../../../interfaces/model";
import { ElementView } from "../../../../../interfaces/view-model";

let radius = 5;

export function getScalingTool(radius: number) {
  const tool = elementTools.Control.extend({
    children: [
      {
        tagName: "circle",
        selector: "handle",
        attributes: {
          cursor: "nwse-resize",
          r: radius,
          cx: 0,
          cy: 0,
          fill: "grey",
        },
      },
    ],
    getPosition(view: dia.ElementView) {
      let size = view.model.attributes.size;
      if (size) {
        const { width, height } = size;
        return {
          x: width,
          y: height + 38,
        };
      }
      return {
        x: 0,
        y: 0,
      };
    },

    setPosition(view: ElementView<any>, coordinates: Point) {
      const model = view.model;

      console.log("model", model);

      let ratio = 1;

      if (model.model instanceof FunctionSeparation) {
        ratio = 0.47619;
      } else if (model.model instanceof ContactPairing) {
        ratio = 0.5714;
      }

      const height = Math.max(coordinates.y - 10, 1);
      const width = height * ratio;

      model.resize(width, height);
      const newPortSize = Math.max(Math.min(width, height) * 0.05, 10);

      model.getPorts().forEach((port: { id: null }) => {
        if (port.id != null) {
          model.portProp(port.id, "attrs/portBody/r", newPortSize);
        }
      });

      const finishedWithTool = (evt: MouseEvent) => {
        document.removeEventListener("mouseup", finishedWithTool);
        if (this.element) {
          if (this.element instanceof dia.ElementView) {
            const nodeDeltaSize = new NodeDelta({
              nodeID: this.element.model.id as string,
              key: "size",
              value: {
                width: this.element.model.attributes.size.width,
                height: this.element.model.attributes.size.height,
              },
            });
            const nodeDeltaPosition = new NodeDelta({
              nodeID: this.element.model.id as string,
              key: "position",
              value: {
                x: this.element.model.attributes.position.x,
                y: this.element.model.attributes.position.y,
              },
            });
            const nodeDelta = new NodeDelta({
              nodeID: this.element.model.id.toString(),
              key: "portBody",
              value:
                this.element.model.attributes.ports.items[0].attrs.portBody,
            });

            if (window.store) {
              window.store.dispatch(changeModel({ change: nodeDeltaSize }));
              window.store.dispatch(changeModel({ change: nodeDeltaPosition }));
              window.store.dispatch(changeModel({ change: nodeDelta }));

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

  return new tool();
}
