import { WPShape } from "./shapes/wp-shape";
import { ConnectorShape } from "./shapes/connector-shape";
import { connectionStrategies, connectors, dia, g, shapes } from "@joint/core";
import { BaseLink } from "./links/base-link";
import { BaseShape } from "./shapes/base-shape";
import { RectangleShape } from "./shapes/rect-shape";
import { TextShape } from "./shapes/text-shape";
import { CACElementShape } from "./shapes/c-a-c-element-shape";
// @ts-ignore
import TangentDirections = connectors.curve.TangentDirections;

export function getShapesNamespace() {
  return {
    ...shapes,
    shapes: {
      Base: BaseShape,
      Rectangle: RectangleShape,
      WPShape,
      ConnectorShape,
      CACElementShape,
      TextShape,
    },
    links: {
      BaseLink: BaseLink,
    },
  };
}

export function relPinPortConnectionStrategy(
  end: dia.Link.EndJSON,
  view: dia.CellView,
  magnet: SVGElement,
  coords: g.PlainPoint,
  link: dia.Link<dia.Link.Attributes>,
  endLink: "source" | "target",
) {
  let relPin = connectionStrategies.pinRelative(
    end,
    view,
    magnet,
    coords,
    link,
    endLink,
  );
  if (!relPin.anchor || !relPin.anchor.args) return relPin;

  let dx = relPin.anchor.args.dx;
  let dy = relPin.anchor.args.dy;
  dx = dx.substring(0, dx.length - 1) ?? 0;
  dy = dx.substring(0, dy.length - 1) ?? 0;
  // @ts-ignore
  let portPositions = ["left"];
  if (portPositions.includes("left") && portPositions.includes("right")) {
    dx = Math.round(dx / 100) * 100;
  } else if (portPositions.includes("left")) {
    dx = 0;
  } else if (portPositions.includes("right")) {
    dx = 100;
  } else {
    dx = 50;
  }
  if (portPositions.includes("top") && portPositions.includes("bottom")) {
    dy = Math.round(dy / 100) * 100;
  } else if (portPositions.includes("top")) {
    dy = 0;
  } else if (portPositions.includes("bottom")) {
    dy = 100;
  } else {
    dy = 50;
  }

  dx = Math.min(Math.max(dx, 0), 100);
  dy = Math.min(Math.max(dy, 0), 100);

  relPin.anchor.args = {
    dx: dx + "%",
    dy: dy + "%",
    rotate: true,
  };
  return relPin;
}

export function curveDefaultConnector(
  linkView: dia.LinkView,
  targetPoint: g.PlainPoint,
  sourcePoint: g.PlainPoint,
  route: dia.Point[],
) {
  let targetDirection: any;
  targetDirection = TangentDirections.AUTO;

  let sourceDirection: any;
  sourceDirection = TangentDirections.AUTO;
  const options = { targetDirection, sourceDirection };
  return connectors.curve(sourcePoint, targetPoint, route, options, linkView);
}
