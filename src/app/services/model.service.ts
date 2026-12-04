import { Injectable } from "@angular/core";
import {
  Connector,
  ContactPairing,
  ModelContainer,
  View,
  ViewDTO,
} from "../interfaces/model";
import { ElementView } from "../interfaces/view-model";

@Injectable({
  providedIn: "root",
})
export class ModelService {
  static convertViewToViewDTO(
    view: View,
    modelContainer: ModelContainer,
  ): ViewDTO {
    // Helper: maps an array using the converter and filters out undefined results.
    function mapDefined<T, U>(
      arr: T[],
      converter: (item: T) => U | undefined,
    ): U[] {
      return arr.map(converter).filter((x): x is U => x !== undefined);
    }

    return new ViewDTO({
      id: view.id,
      name: view.name,
      image: view.image,
      hasImage: view.hasImage,
      description: view.description,
      connectors: mapDefined(view.connectors, (ev) =>
        modelContainer.entityStoreManager.convertElementView(ev),
      ) as ElementView<Connector>[],
      contactPairings: mapDefined(view.contactPairings, (ev) =>
        modelContainer.entityStoreManager.convertElementView(ev),
      ) as ElementView<ContactPairing>[],
      functionSeparations: mapDefined(view.functionSeparations, (ev) =>
        modelContainer.entityStoreManager.convertElementView(ev),
      ),
      leadSupportStructures: mapDefined(view.leadSupportStructures, (ev) =>
        modelContainer.entityStoreManager.convertLinkView(ev),
      ),
      subviews: view.subviews.map((sub) =>
        ModelService.convertViewToViewDTO(sub, modelContainer),
      ),
    });
  }
}
