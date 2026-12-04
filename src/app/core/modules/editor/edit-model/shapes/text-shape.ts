import { BaseShape } from "./base-shape";
import { ElementLabelEditButton } from "../tools/element-label-edit-tool";

export const TextShape = BaseShape.define(
  `shapes.TextShape`,
  {
    attrs: {
      label: {
        text: "Label",
        fill: "#000000",
        fontSize: 14,
        fontWeight: "bold",
        textAnchor: "middle",
        textVerticalAnchor: "bottom",
      },
    },
    z: 3,
  },
  {
    markup: [
      {
        tagName: "text",
        selector: "label",
      },
    ],
    getTools() {
      return [new ElementLabelEditButton()];
    },
  },
);
