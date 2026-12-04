import { WP_SVG } from "./svgs/wp";
import { g } from "@joint/core";
import { CACElementShape } from "./c-a-c-element-shape";
import { ElementType } from "../../../../../enums/element-type";
import Point = g.Point;
import Rect = g.Rect;

export const WPShape = CACElementShape.define(
  `shapes.WPShape`,
  {
    size: {
      width: 70,
      height: 70,
    },
    attrs: {
      image: {
        width: "calc(w)",
        height: "calc(h)",
        "xlink:href": "data:image/svg+xml;utf8," + encodeURIComponent(WP_SVG),
        preserveAspectRatio: "none",
      },
      portBody: {
        width: "calc(0.286*w)",
        height: "calc(0.09*h)",
        x: 0,
        y: "calc(0.45*h)",
        fill: "none",
        magnet: true,
        sticky: true,
      },
      portBody2: {
        width: "calc(0.286*w)",
        height: "calc(0.09*h)",
        x: "calc(0.7143*w)",
        y: "calc(0.45*h)",
        fill: "none",
        magnet: true,
        sticky: true,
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
      let distanceLeft = relBBox.leftMiddle().distance(relPoint);
      let distanceRight = relBBox.rightMiddle().distance(relPoint);

      if (Math.min(distanceLeft, distanceRight) >= snapRadius) return point;

      return distanceLeft < distanceRight
        ? relBBox.leftMiddle()
        : relBBox.rightMiddle();
    },
    getPortPositions() {
      return ["left", "right"];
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
      {
        tagName: "rect",
        selector: "portBody2",
      },
    ],
    defaultLabel: "WFP",
    type: ElementType.WFP,
  },
);
