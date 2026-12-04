import { dia } from "@joint/core";

import { CONNECTOR_SVG } from "./shapes/svgs/connector";
import { WP_SVG } from "./shapes/svgs/wp";
import {
  Connector,
  ContactPairing,
  FunctionSeparation,
  NodeModel,
  ViewDTO,
} from "../../../../interfaces/model";
import { ElementView } from "../../../../interfaces/view-model";
import { FC_SEP } from "./shapes/svgs/function-separation";
import { AppState } from "../../../../state/app.state";
import { Store } from "@ngrx/store";
import { changeModel } from "../../../../state/editor/editor.actions";
import {
  DeltaOperation,
  SingularViewNodeDelta,
} from "../../../../interfaces/delta-model";
import { selectView } from "../../../../state/editor/editor.selectors";
import { take } from "rxjs";
import { ToolType } from "../../../../services/tool.service";
import { SelectionService } from "src/app/services/selectedElement.service";

export function addTool(
  store: Store<AppState>,
  paper: dia.Paper,
  graph: dia.Graph,
  evt: dia.Event,
  tool: string,
  selectionService: SelectionService,
  filter: { [category: string]: string },
  selectedView: ViewDTO | null | undefined,
) {
  const localPoint = paper.clientToLocalPoint({
    x: evt.clientX as number,
    y: evt.clientY as number,
  });

  let color;
  if (tool === ToolType.WFP || tool === ToolType.CONNECTOR) {
    color = "#C7515B";
  } else if (tool === ToolType.FUNCTION) {
    color = "#126494";
  } else {
    color = "black";
  }
  let element: ElementView<NodeModel>;
  const portAttrs = {
    portBody: {
      magnet: true,
      r: 10,
      fill: color,
      stroke: color,
      cursor: "pointer", // Default cursor
    },
  };

  const portMarkup = [
    {
      tagName: "circle",
      selector: "portBody",
    },
  ];

  const portLeft = {
    position: {
      name: "left",
      args: { dx: 0 },
    },
    attrs: portAttrs,
    markup: portMarkup,
  };

  const portRight = {
    position: {
      name: "right",
      args: { dx: 0 },
    },
    attrs: portAttrs,
    markup: portMarkup,
  };

  let elementName = "";
  switch (tool) {
    case ToolType.CURSOR:
      return;
    case ToolType.CONNECTOR:
      elementName = "C" + `${selectedView!.connectors.length + 1}`;
      let attributes: dia.Element.Attributes;
      attributes = {
        position: {
          x: localPoint.x,
          y: localPoint.y,
        },
        size: {
          width: 50,
          height: 50,
        },
        attrs: {
          image: {
            "xlink:href":
              "data:image/svg+xml;utf8," + encodeURIComponent(CONNECTOR_SVG),
          },
          label: {
            text: elementName,
            fill: "#404040",
            fontSize: 25,
            textAnchor: "middle",
            transform: "rotate(0)",
          },
        },
        ports: {
          groups: {
            left: portLeft,
            right: portRight,
          },
        },
      };

      element = new ElementView({
        model: new Connector({ name: elementName, categories: filter }),
        attributes: attributes,
      });
      element.addPorts([
        {
          group: "right",
        },
      ]);
      break;
    case ToolType.WFP:
      elementName = "WFP" + `${selectedView!.contactPairings.length + 1}`;
      element = new ElementView({
        model: new ContactPairing({ name: elementName, categories: filter }),
        attributes: {
          position: {
            x: localPoint.x,
            y: localPoint.y,
          },
          size: {
            width: 50,
            height: 50,
          },
          attrs: {
            label: {
              text: elementName,
              fill: "#404040",
              fontSize: 25,
            },
            image: {
              "xlink:href":
                "data:image/svg+xml;utf8," + encodeURIComponent(WP_SVG),
            },
          },
          ports: {
            groups: {
              left: portLeft,
              right: portRight,
            },
          },
        },
      });
      element.addPorts([{ group: "left" }, { group: "right" }]);
      break;

    case ToolType.FUNCTION:
      elementName = "FS" + `${selectedView!.functionSeparations.length + 1}`;
      element = new ElementView({
        model: new FunctionSeparation({
          name: elementName,
          categories: filter,
        }),
        attributes: {
          position: {
            x: localPoint.x,
            y: localPoint.y,
          },
          size: {
            width: 8,
            height: 50,
          },
          attrs: {
            image: {
              "xlink:href":
                "data:image/svg+xml;utf8," + encodeURIComponent(FC_SEP),
            },
            label: {
              text: elementName,
              fill: "#404040",
              fontSize: 25,
            },
          },
          ports: {
            groups: {
              left: portLeft,
              right: portRight,
            },
          },
        },
      });
      element.addPorts([
        {
          group: "left",
        },
        {
          group: "right",
        },
      ]);
      break;

    default:
      elementName = "FS" + `${selectedView!.connectors.length + 1}`;
      element = new ElementView({
        model: new FunctionSeparation({
          name: elementName,
          categories: filter,
        }),
        attributes: {
          position: {
            x: localPoint.x,
            y: localPoint.y,
          },
          size: {
            width: 1,
            height: 1,
          },

          attrs: {
            image: {
              "xlink:href":
                "data:image/svg+xml;utf8," + encodeURIComponent(FC_SEP),
            },
          },
        },
      });
  }

  element.addTo(graph);
  let activeRectangle = element;

  const updateRectangleSize = (evt: MouseEvent) => {
    const currentPoint = paper.clientToLocalPoint({
      x: evt.clientX,
      y: evt.clientY,
    });

    const height = Math.abs(currentPoint.y - localPoint.y);

    let ratio = 1;

    if (activeRectangle.model instanceof FunctionSeparation) {
      ratio = 0.47619;
    } else if (activeRectangle.model instanceof ContactPairing) {
      ratio = 0.5714;
    }

    const width = height * ratio;

    const x = Math.min(currentPoint.x, localPoint.x);
    const y = Math.min(currentPoint.y, localPoint.y);

    activeRectangle.resize(width, height);
    activeRectangle.position(x, y);
    const newPortSize = Math.max(Math.min(width, height) * 0.05, 10);

    activeRectangle.getPorts().forEach((port) => {
      if (port.id != null) {
        activeRectangle.portProp(port.id, "attrs/portBody/r", newPortSize);
      }
    });
  };

  const onMouseMove = (evt: MouseEvent) => {
    updateRectangleSize(evt);
  };

  const onMouseUp = (evt: MouseEvent) => {
    document.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("mouseup", onMouseUp);

    const finalPoint = paper.clientToLocalPoint({
      x: evt.clientX,
      y: evt.clientY,
    });

    const width = Math.abs(finalPoint.x - localPoint.x);
    const height = Math.abs(finalPoint.y - localPoint.y);

    if (width <= 6 || height <= 6) {
      activeRectangle.remove();
      return;
    }

    store
      .select(selectView)
      .pipe(take(1))
      .subscribe((newView) => {
        store.dispatch(
          changeModel({
            change: new SingularViewNodeDelta({
              view: newView?.id!,
              value: activeRectangle,
              deltaOperation: DeltaOperation.ADD,
            }),
          }),
        );
      });

    selectionService.setSelectedElement(null);
    // store.dispatch(saveModel());
  };

  document.addEventListener("mousemove", onMouseMove);
  document.addEventListener("mouseup", onMouseUp);

  return element;
}
