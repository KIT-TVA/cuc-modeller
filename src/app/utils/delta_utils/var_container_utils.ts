import { ModelContainer, VarContainer } from "../../interfaces/model";
import { ItemContainerAttributeDelta } from "../../interfaces/delta-model";

export class VarContainerUtils {
  modifyAttributes(
    modelContainer: ModelContainer,
    itemContainerAttributeDelta: ItemContainerAttributeDelta,
  ): ModelContainer {
    const modelContainerCopy = modelContainer.copy();
    const varContainer = this.getContainerFromModelContainer(
      modelContainerCopy,
      itemContainerAttributeDelta.containerID,
    );

    if (varContainer) {
      switch (itemContainerAttributeDelta.key) {
        case "name":
        case "id":
        case "description":
          if (typeof itemContainerAttributeDelta.value === "string") {
            varContainer[itemContainerAttributeDelta.key] =
              itemContainerAttributeDelta.value;
          }
          break;
        case "hasImage":
          if (typeof itemContainerAttributeDelta.value === "boolean") {
            varContainer.hasImage = itemContainerAttributeDelta.value;
          }
          break;
        case "image":
          if (itemContainerAttributeDelta.value instanceof File) {
            varContainer.image = itemContainerAttributeDelta.value;
            varContainer.hasImage = true;
          }
          break;
        case "imageData":
          if (
            itemContainerAttributeDelta.value &&
            typeof itemContainerAttributeDelta.value === "object" &&
            "name" in itemContainerAttributeDelta.value &&
            "type" in itemContainerAttributeDelta.value &&
            "size" in itemContainerAttributeDelta.value &&
            "opacity" in itemContainerAttributeDelta.value
          ) {
            varContainer.imageData = itemContainerAttributeDelta.value;
          }
          break;
        default:
          console.error(`Unknown item type ${itemContainerAttributeDelta.key}`);
          break;
      }
    }
    return modelContainerCopy;
  }

  private getContainerFromModelContainer(
    modelContainer: ModelContainer,
    id: string,
  ): VarContainer | undefined {
    for (const seq of modelContainer.model.sequenceElements) {
      if (seq.id == id) {
        return seq;
      }
      for (const view of seq.views) {
        if (view.id == id) {
          return view;
        }
      }
    }
    return undefined;
  }
}
