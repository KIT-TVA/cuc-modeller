import {
  ConnectingViewNodeDelta,
  DeltaChange,
  DeltaOperation,
  EdgeDelta,
  ItemContainerAttributeDelta,
  ModelItemDelta,
  NodeDelta,
  SequenceItemDelta,
  SingularViewNodeDelta,
} from "../interfaces/delta-model";
import { ModelContainer, NodeModel } from "../interfaces/model";
import { DeltaNodeUtils } from "./delta_utils/delta_node_utils";
import { DeltaSequenceUtils } from "./delta_utils/delta_sequence_utils";
import { DeltaViewUtils } from "./delta_utils/delta_view_utils";
import { ElementView, LinkView } from "../interfaces/view-model";
import { DeltaModelUtils } from "./delta_utils/delta_model_utils";
import { VarContainerUtils } from "./delta_utils/var_container_utils";

export class DeltaChangeProcessor {
  applyDeltaChange(
    modelContainer: ModelContainer,
    delta: DeltaChange,
  ): ModelContainer {
    if (delta instanceof ItemContainerAttributeDelta) {
      return this.applyItemContainerAttributeDelta(modelContainer, delta);
    } else if (delta instanceof ModelItemDelta) {
      return this.applyModelItemDelta(modelContainer, delta);
    } else if (delta instanceof SequenceItemDelta) {
      return this.applySequenceItemDelta(modelContainer, delta);
    } else if (delta instanceof SingularViewNodeDelta) {
      return this.applySingularViewNodeDelta(modelContainer, delta);
    } else if (delta instanceof ConnectingViewNodeDelta) {
      return this.applyConnectingViewNodeDelta(modelContainer, delta);
    } else if (delta instanceof NodeDelta) {
      return this.applyNodeDelta(modelContainer, delta);
    } else if (delta instanceof EdgeDelta) {
      return this.applyEdgeDelta(modelContainer, delta);
    }

    console.error("Delta not found");
    return modelContainer.copy();
  }

  applyItemContainerAttributeDelta(
    modelContainer: ModelContainer,
    delta: ItemContainerAttributeDelta,
  ) {
    const varContainerUtils = new VarContainerUtils();

    return varContainerUtils.modifyAttributes(modelContainer, delta);
  }

  applyModelItemDelta(
    modelContainer: ModelContainer,
    delta: ModelItemDelta,
  ): ModelContainer {
    const modelUtils = new DeltaModelUtils();
    switch (delta.deltaOperation) {
      case DeltaOperation.ADD:
        return modelUtils.addSequence(modelContainer, delta);
      case DeltaOperation.MODIFY:
        return modelContainer.copy();
      //return sequenceUtils.modifySequence(modelContainer, delta);
      case DeltaOperation.DELETE:
        return modelUtils.deleteSequence(modelContainer, delta);
    }
  }

  applySequenceItemDelta(
    modelContainer: ModelContainer,
    delta: SequenceItemDelta,
  ): ModelContainer {
    const sequenceUtils = new DeltaSequenceUtils();
    switch (delta.deltaOperation) {
      case DeltaOperation.DELETE:
        return sequenceUtils.deleteView(modelContainer, delta);
      case DeltaOperation.ADD:
        return sequenceUtils.addView(modelContainer, delta);
      case DeltaOperation.MODIFY:
        // No Effect
        return modelContainer.copy();
    }
  }

  applySingularViewNodeDelta(
    modelContainer: ModelContainer,
    delta: SingularViewNodeDelta,
  ): ModelContainer {
    const viewUtils = new DeltaViewUtils();
    switch (delta.deltaOperation) {
      case DeltaOperation.ADD:
        return viewUtils.addSingularNode(modelContainer, delta);
      case DeltaOperation.DELETE:
        return viewUtils.deleteSingularNode(modelContainer, delta);
      case DeltaOperation.MODIFY:
        // No Effect
        return modelContainer.copy();
    }
  }

  applyConnectingViewNodeDelta(
    modelContainer: ModelContainer,
    delta: ConnectingViewNodeDelta,
  ): ModelContainer {
    const viewUtils = new DeltaViewUtils();
    switch (delta.deltaOperation) {
      case DeltaOperation.ADD:
        return viewUtils.addConnectingNode(modelContainer, delta);
      case DeltaOperation.DELETE:
        return viewUtils.deleteConnectingNode(modelContainer, delta);
      case DeltaOperation.MODIFY:
        // No Effect
        return modelContainer.copy();
    }
  }

  //applyViewDelta(
  //  modelContainer: ModelContainer,
  //  delta: ViewDelta
  //): ModelContainer {
  //  const viewUtils = new DeltaViewUtils();
  //  switch (delta.deltaOperation) {
  //    case DeltaOperation.ADD:
  //      return modelContainer.copy();
  //    case DeltaOperation.DELETE:
  //      return modelContainer.copy();
  //    case DeltaOperation.MODIFY:
  //      return viewUtils.modifyView(modelContainer, delta);
  //  }
  //}

  applyNodeDelta<T extends ElementView<NodeModel> | LinkView<NodeModel>>(
    modelContainer: ModelContainer,
    delta: NodeDelta<T>,
  ): ModelContainer {
    const nodeUtils = new DeltaNodeUtils();

    switch (delta.deltaOperation) {
      case DeltaOperation.DELETE:
        // No Effect
        return modelContainer.copy();
      case DeltaOperation.ADD:
        // No Effect
        return modelContainer.copy();
      case DeltaOperation.MODIFY:
        return nodeUtils.updateNode(delta, modelContainer);
    }
  }

  applyEdgeDelta(
    modelContainer: ModelContainer,
    delta: EdgeDelta,
  ): ModelContainer {
    const nodeUtils = new DeltaNodeUtils();
    switch (delta.deltaOperation) {
      case DeltaOperation.DELETE:
        // No Effect
        return modelContainer.copy();
      case DeltaOperation.ADD:
        // No Effect
        return modelContainer.copy();
      case DeltaOperation.MODIFY:
        return nodeUtils.updateEdge(modelContainer, delta);
    }
  }
}
