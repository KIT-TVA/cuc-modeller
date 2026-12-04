import { g } from "@joint/core";
import { CONNECTOR_SVG } from "./svgs/connector";
import { CACElementShape } from "./c-a-c-element-shape";
import { ElementType } from "../../../../../enums/element-type";
import Point = g.Point;
import Rect = g.Rect;

export const ConnectorShape = CACElementShape.define(
  `shapes.ConnectorShape`,
  {
    size: {
      width: 108,
      height: 70,
    },
    attrs: {
      image: {
        width: "calc(w)",
        height: "calc(h)",
        "xlink:href":
          "data:image/svg+xml;utf8," + encodeURIComponent(CONNECTOR_SVG),
        preserveAspectRatio: "none",
      },
      portBody: {
        magnet: true,
        width: "calc(0.235*w)",
        height: "calc(0.091*h)",
        x: "calc(0.765*w)",
        y: "calc(0.455*h)",
        fill: "none",
      },
    },
  },
  {
    getBoundaryPoint(point: Point, snapRadius = 400) {
      const bbox = this.getBBox();
      const angle = this.angle();
      // Relative to the element's position
      const relPoint = point
        .clone()
        .rotate(bbox.center(), angle)
        .difference(bbox.topLeft());
      const relBBox = new Rect(0, 0, bbox.width, bbox.height);
      let distanceRight = relBBox.rightMiddle().distance(relPoint);
      return distanceRight < snapRadius ? relBBox.rightMiddle() : point;
    },
    getPortPositions() {
      return ["right"];
    },
    markup: [
      {
        tagName: "image",
        selector: "image",
      },
      {
        tagName: "rect",
        selector: "portBody",
      },
    ],
    defaultLabel: "C",
    type: ElementType.CONNECTOR,
  },
);
