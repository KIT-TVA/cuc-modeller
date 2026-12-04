import { SequenceItemDelta } from "src/app/interfaces/delta-model";
import { ModelContainer } from "src/app/interfaces/model";

export class DeltaSequenceUtils {
  addView(
    modelContainer: ModelContainer,
    delta: SequenceItemDelta,
  ): ModelContainer {
    const modelCpy = modelContainer.copy();
    for (const seq of modelCpy.model.sequenceElements) {
      if (seq.id === delta.sequenceElementID) {
        seq.views.push(delta.view);
      }
    }

    return modelCpy;
  }

  deleteView(
    modelContainer: ModelContainer,
    delta: SequenceItemDelta,
  ): ModelContainer {
    const modelCpy = modelContainer.copy();
    for (const seq of modelCpy.model.sequenceElements) {
      seq.views = seq.views.filter((view) => view.id !== delta.view.id);
    }
    return modelCpy;
  }
}
