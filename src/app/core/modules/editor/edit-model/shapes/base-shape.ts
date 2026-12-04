import { connectors, dia } from "@joint/core";
// @ts-ignore
import TangentDirections = connectors.curve.TangentDirections;

export const BaseShape = dia.Element.define(
  "shapes.Base",
  {
    z: 1,
  },
  {
    getTools() {
      return [];
    },
  },
);
