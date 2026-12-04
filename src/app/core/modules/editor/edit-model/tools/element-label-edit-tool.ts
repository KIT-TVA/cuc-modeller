import { editIcon } from "../icons";
import { elementTools } from "@joint/core";

export const ElementLabelEditButton = elementTools.Button.extend({
  name: "element-label-edit-button",
  options: {
    markup: [
      {
        tagName: "circle",
        selector: "button",
        attributes: {
          r: 7,
          fill: "#001DFF",
          cursor: "pointer",
        },
      },
      {
        tagName: "path",
        selector: "icon",
        attributes: {
          d: editIcon,
          fill: "white",
        },
      },
    ],
    x: "100%",
    rotate: true,
    action() {
      // @ts-ignore
      let oldLabel = this.model.attr("label/text");
      // @ts-ignore
      this.model.attr("label/text", prompt("Label ändern:", oldLabel));
    },
  },
});
