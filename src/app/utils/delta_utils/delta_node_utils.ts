import { Injectable } from "@angular/core";
import { EdgeDelta, NodeDelta } from "src/app/interfaces/delta-model";
import {
  LeadSupportStructure,
  ModelContainer,
  NodeModel,
} from "src/app/interfaces/model";
import { ElementView, LinkView } from "../../interfaces/view-model";

@Injectable({
  providedIn: "root",
})
export class DeltaNodeUtils {
  updateNode<T extends ElementView<NodeModel> | LinkView<NodeModel>>(
    delta: NodeDelta<T>,
    container: ModelContainer,
  ): ModelContainer {
    this.applyDeltaToNode(delta, container);
    this.applyDeltaToNodeView(delta, container);
    return container;
  }

  applyDeltaToNode<T extends ElementView<NodeModel> | LinkView<NodeModel>>(
    delta: NodeDelta<T>,
    container: ModelContainer,
  ): void {
    const nodeId = container.entityStoreManager.getNodeModelIDFromViewModelID(
      delta.nodeID,
    );
    container.entityStoreManager.modifyEntityById(
      nodeId,
      (node: NodeModel): NodeModel => {
        const newNode = node.copy();
        const key = delta.key as string;
        if (key in newNode) {
          (newNode as any)[key] = delta.value;
        } else {
          console.warn(
            `Key "${delta.key as string}" not found in the node model.`,
          );
        }
        return newNode;
      },
    );
  }

  applyDeltaToNodeView<T extends ElementView<NodeModel> | LinkView<NodeModel>>(
    delta: NodeDelta<T>,
    container: ModelContainer,
  ): void {
    const nodeId = delta.nodeID;
    container.entityStoreManager.modifyViewEntityById(
      nodeId.toString(),
      (view) => {
        const key = delta.key as string;
        if (key in view) {
          view.prop(key, delta.value);
        } else if (key == "portBody") {
          view.attributes.ports.items.forEach((item: any) => {
            item.attrs[key] = delta.value;
          });
        } else if (key in view.attributes) {
          view.attributes[key] = delta.value;
        } else if (key in view.attributes!.attrs!) {
          view.attributes!.attrs![key] = delta.value;
        } else if (key in view.attributes!.attrs!.line!) {
          view.attributes!.attrs!.line![key] = delta.value;
        } else {
          console.warn(
            `Key "${delta.key as string}" not found in the view model.`,
          );
        }
        return view;
      },
    );
  }

  updateEdge(modelContainer: ModelContainer, delta: EdgeDelta): ModelContainer {
    const newModelContainer = modelContainer.copy();
    const store = newModelContainer.entityStoreManager;
    const lssId = delta.id;

    store.modifyEntityById(lssId, (node: NodeModel): NodeModel => {
      const newNode = node.copy() as LeadSupportStructure;
      const edgeKey1 = "edge1" as const;
      const edgeKey2 = "edge2" as const;

      if (delta.edge1) {
        const foundEdge1 = store.get(delta.edge1.id);
        if (foundEdge1) {
          newNode[edgeKey1] = foundEdge1.id;
        } else {
          console.warn(`Edge1 with ID ${delta.edge1.id} not found.`);
        }
      }

      if (delta.edge2) {
        const foundEdge2 = store.get(delta.edge2.id);
        if (foundEdge2) {
          newNode[edgeKey2] = foundEdge2.id;
        } else {
          console.warn(`Edge2 with ID ${delta.edge2.id} not found.`);
        }
      }
      return newNode;
    });

    store.modifyViewEntityById(lssId, (view) => {
      const edgeKey1 = "edge1" as const;
      const edgeKey2 = "edge2" as const;

      if (delta.edge1) {
        const foundEdge1 = store.get(delta.edge1.id);
        if (foundEdge1) {
          view.prop(edgeKey1, foundEdge1.id);
        } else {
          console.warn(
            `Edge1 with ID ${delta.edge1.id} not found for view update.`,
          );
        }
      }

      if (delta.edge2) {
        const foundEdge2 = store.get(delta.edge2.id);
        if (foundEdge2) {
          view.prop(edgeKey2, foundEdge2.id);
        } else {
          console.warn(
            `Edge2 with ID ${delta.edge2.id} not found for view update.`,
          );
        }
      }
      return view;
    });

    return newModelContainer;
  }
}
