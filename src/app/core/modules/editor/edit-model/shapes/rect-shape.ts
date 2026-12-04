import { BaseShape } from "./base-shape";

import * as ShapeStyles from "../configs/shape-styles";

export const RectangleShape = BaseShape.define(
  "shapes.Rectangle",
  {
    size: { width: 70, height: 35 },
    attrs: {
      root: {
        highlighterSelector: "body",
      },
      body: {
        width: "calc(w)",
        height: "calc(h)",
        ...ShapeStyles.bodyAttributes,
      },
      label: {
        text: "Test",
        ...ShapeStyles.labelAttributes,
      },
    },
  },
  {
    markup: [
      {
        tagName: "rect",
        selector: "body",
      },
      {
        tagName: "text",
        selector: "label",
      },
    ],
  },
);
