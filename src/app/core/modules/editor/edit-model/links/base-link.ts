import { linkTools, shapes } from "@joint/core";
import { LinkLabelEditButton } from "../tools/link-label-edit-tool";
import { ElementType } from "../../../../../enums/element-type";

export const BaseLink = shapes.standard.Link.define(
  "links.BaseLink",
  {
    attrs: {
      line: {
        strokeWidth: 10,
        connection: true,
        stroke: "#FFCC00",
        sourceMarker: {
          type: "circle",
          fill: "none",
        },
        targetMarker: {
          type: "circle",
          fill: "none",
        },
      },
    },
    /* router: {
       name: 'orthogonal',
       args: {useVertices: true}
     },*/
    connector: {
      name: "rounded",
    },
    z: 2,
  },
  {
    getTools() {
      return [
        new linkTools.Vertices({ snapRadius: 10 }),
        new linkTools.Remove(),
        new LinkLabelEditButton(),
      ];
    },
    defaultLabel: "LSS",
    type: ElementType.LSS,
  },
);
