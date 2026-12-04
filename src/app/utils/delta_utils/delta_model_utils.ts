import { ModelContainer } from "../../interfaces/model";
import { ModelItemDelta } from "../../interfaces/delta-model";

export class DeltaModelUtils {
  addSequence(
    modelContainer: ModelContainer,
    delta: ModelItemDelta,
  ): ModelContainer {
    const modelCpy = modelContainer.copy();

    modelCpy.model.sequenceElements.push(delta.sequenceElement);
    return modelCpy;
  }

  // Sequences need no individual Modify as per current model
  //modifySequence(modelContainer: ModelContainer, delta: Sequence): ModelContainer {
  //  return modelContainer.copy();
  //}

  deleteSequence(
    modelContainer: ModelContainer,
    delta: ModelItemDelta,
  ): ModelContainer {
    const modelCpy = modelContainer.copy();
    modelCpy.model.sequenceElements = modelCpy.model.sequenceElements.filter(
      (seq) => seq.id !== delta.sequenceElement.id,
    );
    return modelCpy;
  }
}
