import {
  ConnectingViewNodeDelta,
  SingularViewNodeDelta,
} from "src/app/interfaces/delta-model";
import { Model, ModelContainer, View } from "src/app/interfaces/model";
import { NodeTypes } from "src/app/interfaces/model";

export class DeltaViewUtils {
  addSingularNode(
    modelContainer: ModelContainer,
    delta: SingularViewNodeDelta,
  ): ModelContainer {
    const modelContainerCopy = modelContainer.copy();
    const view = this.findView(modelContainerCopy.model, delta.view);

    if (!view) {
      throw new Error(`View with ID ${delta.view} not found.`);
    }

    modelContainerCopy.entityStoreManager.addSingleNode(delta.value);
    switch (delta.value?.model.type) {
      case NodeTypes.CONNECTOR:
        view.connectors = [...view.connectors, delta.value.id.toString()];
        break;
      case NodeTypes.FUNCTION_SEPARATION:
        view.functionSeparations = [
          ...view.functionSeparations,
          delta.value.id.toString(),
        ];
        break;
      case NodeTypes.CONTACT_PAIRING:
        view.contactPairings = [
          ...view.contactPairings,
          delta.value.id.toString(),
        ];
        break;
      default:
        throw new Error(`Unknown node type: ${delta.value?.model.type}`);
    }
    return modelContainerCopy;
  }

  addConnectingNode(
    modelContainer: ModelContainer,
    delta: ConnectingViewNodeDelta,
  ): ModelContainer {
    const modelContainerCopy = modelContainer.copy();
    const view = this.findView(modelContainerCopy.model, delta.view);

    if (!view) {
      throw new Error(`View with ID ${delta.view} not found.`);
    }

    modelContainerCopy.entityStoreManager.addConnectingNode(delta.value);
    view.leadSupportStructures = [
      ...view.leadSupportStructures,
      delta.value.id.toString(),
    ];

    return modelContainerCopy;
  }

  private findView(model: Model, viewID: string): View {
    for (const seq of model.sequenceElements) {
      for (const v of seq.views) {
        if (v.id === viewID) {
          return v;
        }
      }
    }
    throw new Error(`View with ID ${viewID} not found in model.`);
  }

  deleteConnectingNode(
    modelContainer: ModelContainer,
    delta: ConnectingViewNodeDelta,
  ): ModelContainer {
    const modelContainerCopy = modelContainer.copy();
    const view = this.findView(modelContainerCopy.model, delta.view);

    if (delta.value) {
      modelContainerCopy.entityStoreManager.delete(delta.value.id.toString());

      view.leadSupportStructures = view.leadSupportStructures.filter(
        (item) => item != delta.value.id,
      );
    }
    return modelContainerCopy;
  }

  deleteSingularNode(
    modelContainer: ModelContainer,
    delta: SingularViewNodeDelta,
  ): ModelContainer {
    const modelContainerCopy = modelContainer.copy();
    const view = this.findView(modelContainerCopy.model, delta.view);

    if (delta.value) {
      modelContainerCopy.entityStoreManager.delete(delta.value.id.toString());

      if (delta.value?.model.type === NodeTypes.CONNECTOR) {
        view.connectors = view.connectors.filter(
          (item) => item != delta.value.id,
        );
      }
      if (delta.value?.model.type === NodeTypes.FUNCTION_SEPARATION) {
        view.functionSeparations = view.functionSeparations.filter(
          (item) => item != delta.value.id,
        );
      }
      if (delta.value?.model.type === NodeTypes.CONTACT_PAIRING) {
        view.contactPairings = view.contactPairings.filter(
          (item) => item != delta.value.id,
        );
      }
    }
    return modelContainerCopy;
  }
}
