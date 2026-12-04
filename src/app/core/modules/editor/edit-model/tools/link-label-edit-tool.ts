import { editIcon } from "../icons";
import { linkTools } from "@joint/core";

export const LinkLabelEditButton = linkTools.Button.extend({
  name: "link-label-edit-button",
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
    distance: "50%",
    offset: 10,
    rotate: true,
    action() {
      // @ts-ignore
      let oldLabel = this.model.label(0).attrs.label.text;
      // @ts-ignore
      this.model.label(0, {
        attrs: { label: { text: prompt("Label ändern:", oldLabel) } },
      });
    },
  },
});
