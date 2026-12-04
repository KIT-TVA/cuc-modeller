import { connectors, dia, elementTools, g, linkTools } from "@joint/core";
import * as ShapeStyles from "../configs/shape-styles";
import Point = g.Point;
import Rect = g.Rect;
import BBox = dia.BBox;
// @ts-ignore
import TangentDirections = connectors.curve.TangentDirections;

export const CACElementShape = dia.Element.define(
  "shapes.CACElementShape",
  {
    z: 1,
  },
  {
    getConnectToolMarkup() {
      return [
        {
          tagName: "rect",
          attributes: {
            ...this.size(),
            ...ShapeStyles.connectToolAttributes,
          },
        },
      ];
    },

    getCurveDirection() {
      return TangentDirections.AUTO;
    },

    getBoundaryPoint(point: Point, snapRadius = 20) {
      const bbox = this.getBBox();
      const angle = this.angle();
      // Relative to the element's position
      const relPoint = point
        .clone()
        .rotate(bbox.center(), angle)
        .difference(bbox.topLeft());
      const relBBox = new Rect(0, 0, bbox.width, bbox.height);
      if (!relBBox.containsPoint(relPoint)) {
        const relCenter = relBBox.center();
        const relTop = relBBox.topMiddle();
        const relLeft = relBBox.leftMiddle();
        if (Math.abs(relTop.x - relPoint.x) < snapRadius) {
          return relCenter.y > relPoint.y ? relTop : relBBox.bottomMiddle();
        }
        if (Math.abs(relLeft.y - relPoint.y) < snapRadius) {
          return relCenter.x > relPoint.x ? relLeft : relBBox.rightMiddle();
        }
      }
      return this.getClosestBoundaryPoint(relBBox, relPoint);
    },

    getClosestBoundaryPoint(bbox: BBox, point: Point) {
      return (<Rect>bbox).pointNearestToPoint(point);
    },

    getConnectTool() {
      return new linkTools.Connect({
        focusOpacity: 0,
        markup: this.getConnectToolMarkup(),
        rotate: true,
      });
    },

    getTools() {
      return [
        this.getConnectTool(),
        new elementTools.Remove({
          rotate: true,
        }),
      ];
    },
  },
);
