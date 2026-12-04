import {
  LeadSupportStructure,
  NodeModel,
  SequenceElement,
  SingularNodeModel,
  VarContainer,
  View,
} from "./model";
import { v4 as uuid } from "uuid";
import { ElementView, LinkView } from "./view-model";

export interface DeltaHistory {
  deltas: DeltaChange[];
}

export enum DeltaOperation {
  ADD,
  DELETE,
  MODIFY,
}

export enum DeltaTypes {
  ITEM_CONTAINER_ATTRIBUTE_DELTA,
  MODEL_ITEM_DELTA,
  SEQUENCE_ITEM_DELTA,
  VIEW_ITEM_DELTA, // Not needed but for completeness reasons
  VIEW_DELTA,
  EDGE_DELTA,
  NODE_DELTA,
  SINGULAR_VIEW_NODE_DELTA,
  CONNECTING_VIEW_NODE_DELTA,
}

export abstract class DeltaChange {
  id: string;
  deltaOperation: DeltaOperation;
  deltaDescription?: string;
  date: Date;
  type: DeltaTypes;

  protected constructor({
    id = uuid(),
    deltaOperation = DeltaOperation.ADD,
    deltaDescription,
    type,
  }: {
    id?: string;
    deltaOperation?: DeltaOperation;
    deltaDescription?: string;
    date?: Date;
    type: DeltaTypes;
  }) {
    this.id = id;
    this.deltaOperation = deltaOperation;
    this.deltaDescription = deltaDescription;
    this.date = new Date();
    this.type = type;
  }

  toJSON(): any {
    return {
      ...this,
      type: this.type,
    };
  }
}

export class ViewItemDelta extends DeltaChange {
  view: string;

  constructor({
    id,
    deltaOperation,
    view,
    type,
  }: {
    id?: string;
    deltaOperation?: DeltaOperation;
    view: string;
    type: DeltaTypes;
  }) {
    super({ id, deltaOperation, type: type });
    this.view = view;
  }
}

export class SingularViewNodeDelta extends ViewItemDelta {
  value: ElementView<NodeModel>;

  constructor({
    id,
    deltaOperation,
    view,
    // key,
    value,
  }: {
    id?: string;
    deltaOperation?: DeltaOperation;
    view: string;
    // key: keyof Omit<NodeContainer, 'copy' | 'toJSON'>;
    value: ElementView<NodeModel>;
  }) {
    super({
      id,
      deltaOperation,
      view,
      type: DeltaTypes.SINGULAR_VIEW_NODE_DELTA,
    });
    this.value = value;
  }

  static fromJSON(json: any): SingularViewNodeDelta {
    return new SingularViewNodeDelta({
      id: json.id,
      deltaOperation: json.deltaOperation,
      view: json.view,
      value: ElementView.fromJSON(json.value),
    });
  }
}

export class ConnectingViewNodeDelta extends ViewItemDelta {
  value: LinkView<LeadSupportStructure>;

  constructor({
    id,
    deltaOperation,
    view,
    value,
  }: {
    id?: string;
    deltaOperation?: DeltaOperation;
    position?: number;
    view: string;
    value: LinkView<LeadSupportStructure>;
  }) {
    super({
      id,
      deltaOperation,
      view,
      type: DeltaTypes.CONNECTING_VIEW_NODE_DELTA,
    });
    this.value = value;
  }

  static fromJSON(json: any): ConnectingViewNodeDelta {
    return new ConnectingViewNodeDelta({
      id: json.id,
      deltaOperation: json.deltaOperation,
      view: json.view, // If needed, call `View.fromJSON(json.view)`
      value: LinkView.fromJSON(json.value), // Potentially call `LinkView.fromJSON(json.value)`
    });
  }
}

// export class SequenceDelta extends ListUpdateDelta<Model, SequenceElement> {}
export class ModelItemDelta extends DeltaChange {
  sequenceElement: SequenceElement;
  constructor({
    id,
    deltaOperation,
    sequenceElement,
  }: {
    id?: string;
    deltaOperation?: DeltaOperation;
    position?: number;
    sequenceElement: SequenceElement;
  }) {
    super({ id, deltaOperation, type: DeltaTypes.MODEL_ITEM_DELTA });
    this.sequenceElement = sequenceElement;
    this.type = DeltaTypes.MODEL_ITEM_DELTA;
  }

  static fromJSON(json: any): ModelItemDelta {
    return new ModelItemDelta({
      id: json.id,
      deltaOperation: json.deltaOperation,

      sequenceElement: SequenceElement.fromJSON(json.sequenceElement),
    });
  }
}

export class ViewDelta extends DeltaChange {
  viewID: string;
  key: string;
  value: any;

  constructor(viewID: string, key: string, value: any) {
    super({
      type: DeltaTypes.VIEW_DELTA,
    });
    this.viewID = viewID;
    this.key = key;
    this.value = value;
  }

  static fromJSON(json: any): ViewDelta {
    return new ViewDelta(json.key, json.value, json.viewID);
  }
}

export class SequenceItemDelta extends DeltaChange {
  sequenceElementID: string;
  view: View;

  constructor({
    id,
    deltaOperation,
    sequenceElementID,
    view,
  }: {
    id?: string;
    deltaOperation?: DeltaOperation;
    sequenceElementID: string;
    view: View;
  }) {
    super({ id, deltaOperation, type: DeltaTypes.VIEW_DELTA });
    this.sequenceElementID = sequenceElementID;
    this.view = view;
    this.type = DeltaTypes.VIEW_DELTA;
  }

  static fromJSON(json: any): SequenceItemDelta {
    return new SequenceItemDelta({
      id: json.id,
      deltaOperation: json.deltaOperation,
      sequenceElementID: json.sequenceElementID,
      view: View.fromJSON(json.view),
    });
  }
}

export class NodeDelta<
  T extends ElementView<NodeModel> | LinkView<NodeModel>,
> extends DeltaChange {
  nodeID: string;

  key: string | keyof Omit<T["model"], "copy" | "toJSON">;

  //value: string | T['model'][keyof Omit<T['model'], 'copy' | 'toJSON'>];
  value: any;

  constructor({
    id,
    deltaOperation = DeltaOperation.MODIFY,
    nodeID,
    key,
    value,
  }: {
    id?: string;
    deltaOperation?: DeltaOperation;
    nodeID: string;
    key: string | keyof Omit<T["model"], "copy" | "toJSON">;
    //value: string | T['model'][keyof Omit<T['model'], 'copy' | 'toJSON'>];
    value: any;
  }) {
    super({ id, deltaOperation, type: DeltaTypes.NODE_DELTA });
    this.nodeID = nodeID;
    this.key = key;
    this.value = value;
  }

  static fromJSON(
    json: any,
  ): NodeDelta<ElementView<NodeModel> | LinkView<NodeModel>> {
    return new NodeDelta<ElementView<NodeModel> | LinkView<NodeModel>>({
      id: json.id,
      deltaOperation: json.deltaOperation,
      nodeID: json.nodeID,
      key: json.key,
      value: json.value,
    });
  }
}

export class EdgeDelta extends DeltaChange {
  nodeID: string;

  edge1?: SingularNodeModel | null;
  edge2?: SingularNodeModel | null;

  constructor({
    id,
    deltaOperation = DeltaOperation.MODIFY,
    nodeID,
    edge1,
    edge2,
  }: {
    id?: string;
    deltaOperation?: DeltaOperation;
    nodeID: string;
    edge1?: SingularNodeModel;
    edge2?: SingularNodeModel;
  }) {
    super({ id, deltaOperation, type: DeltaTypes.EDGE_DELTA });
    this.nodeID = nodeID;
    this.edge1 = edge1;
    this.edge2 = edge2;
  }
}

export class ItemContainerAttributeDelta extends DeltaChange {
  containerID: string;
  key: keyof VarContainer;
  value: any;
  constructor({
    containerID,
    key,
    value,
  }: {
    containerID: string;
    key: keyof VarContainer;
    value: any;
  }) {
    super({
      type: DeltaTypes.ITEM_CONTAINER_ATTRIBUTE_DELTA,
    });
    this.containerID = containerID;
    this.key = key;
    this.value = value;
  }
}
