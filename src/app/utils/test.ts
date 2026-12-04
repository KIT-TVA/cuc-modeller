import {
  Connector,
  ContactPairing,
  Model,
  ModelContainer,
  SequenceElement,
  View,
} from "../interfaces/model";
import {
  DeltaOperation,
  ModelItemDelta,
  SingularViewNodeDelta,
  SequenceItemDelta,
  NodeDelta,
  ItemContainerAttributeDelta,
} from "../interfaces/delta-model";
import { EntityStoreManager } from "../interfaces/entity-store";
import { DeltaChangeProcessor } from "./delta-change-processor";
import { ElementView } from "../interfaces/view-model";
import { filesystem } from "../../api";
import { PdfExportService } from "../services/printer.service";
import { ModelStorageService } from "../services/storage/model-storage.service";
import { ModelService } from "../services/model.service";
export async function testModelContainer() {
  console.log("Creating initial ModelContainer...");
  const processor = new DeltaChangeProcessor();

  // Step 1: Create a new Model
  let model = new Model({
    id: "test-model",
    name: "Test Model",
    description: "A test model",
    sequenceElements: [],
  });

  let entityStoreManager = new EntityStoreManager();
  let modelContainer = new ModelContainer(model, entityStoreManager);

  console.log("Initial Model:");
  console.log(JSON.stringify(modelContainer, null, 2));

  // Step 2: Apply a Sequence Delta
  const sequenceDelta = new ModelItemDelta({
    deltaOperation: DeltaOperation.ADD,
    sequenceElement: new SequenceElement({}),
  });

  modelContainer = processor.applyDeltaChange(modelContainer, sequenceDelta);
  console.log("After Adding Sequence:");
  console.log(JSON.stringify(modelContainer, null, 2));

  let view = new View({});
  // Step 3: Apply a View Delta
  const viewDelta = new SequenceItemDelta({
    deltaOperation: DeltaOperation.ADD,
    sequenceElementID: modelContainer.model.sequenceElements[0].id,
    view: view,
  });

  modelContainer = processor.applyDeltaChange(modelContainer, viewDelta);
  console.log("After Adding View:");
  console.log(JSON.stringify(modelContainer, null, 2));

  const ImageDelta = new ItemContainerAttributeDelta({
    containerID: view.id,
    key: "image",
    value: "",
  });

  const viewDTO = ModelService.convertViewToViewDTO(
    modelContainer.model.sequenceElements[0].views[0],
    modelContainer,
  );

  // Step 4: Apply a SingularViewNode Delta (Adding a Connector)
  const connector = new Connector({
    id: "12345",
    name: "Test Connector",
    categories: { Test: "Test Collection" },
  });

  const connectorView = new ElementView({
    model: connector,
  });

  const viewNodeDelta = new SingularViewNodeDelta({
    deltaOperation: DeltaOperation.ADD,
    view: viewDTO.id,
    value: connectorView,
  });

  modelContainer = processor.applyDeltaChange(modelContainer, viewNodeDelta);
  console.log("After Adding Connector:");
  console.log(JSON.stringify(modelContainer, null, 2));

  // Step X: Apply a SingularViewNode Delta (Adding a Contact Pairing)
  const contactPairing = new ContactPairing({
    id: "67890",
    name: "Test Contact Pairing",
    categories: { Test: "Test Collection" },
    // Add any additional properties required by your ContactPairing model
  });

  const contactPairingView = new ElementView({
    model: contactPairing,
  });

  const contactPairingDelta = new SingularViewNodeDelta({
    deltaOperation: DeltaOperation.ADD,
    view: viewDTO.id,
    value: contactPairingView,
  });

  modelContainer = processor.applyDeltaChange(
    modelContainer,
    contactPairingDelta,
  );

  const contactPairing1 = new ContactPairing({
    id: "67890",
    name: "Test Contact Pairing",
    categories: { Test: "Test Collection" },
    // Add any additional properties required by your ContactPairing model
  });

  const contactPairingView2 = new ElementView({
    model: contactPairing1,
  });

  const contactPairingDelta2 = new SingularViewNodeDelta({
    deltaOperation: DeltaOperation.ADD,
    view: viewDTO.id,
    value: contactPairingView,
  });

  modelContainer = processor.applyDeltaChange(
    modelContainer,
    contactPairingDelta2,
  );

  const contactPairing3 = new ContactPairing({
    id: "67890",
    name: "Test Contact Pairing",
    categories: { Test: "Test Collection" },
    // Add any additional properties required by your ContactPairing model
  });

  const contactPairingView3 = new ElementView({
    model: contactPairing,
  });

  const contactPairingDelta3 = new SingularViewNodeDelta({
    deltaOperation: DeltaOperation.ADD,
    view: viewDTO.id,
    value: contactPairingView,
  });

  modelContainer = processor.applyDeltaChange(
    modelContainer,
    contactPairingDelta3,
  );

  const contactPairing4 = new ContactPairing({
    id: "234324",
    name: "Wirkflächenpaar 2",
    categories: { Kind: "Statischc", Domäne: "Mechanik" },
    // Add any additional properties required by your ContactPairing model
  });

  const contactPairingView4 = new ElementView({
    model: contactPairing4,
  });

  const contactPairingDelta4 = new SingularViewNodeDelta({
    deltaOperation: DeltaOperation.ADD,
    view: viewDTO.id,
    value: contactPairingView4,
  });

  modelContainer = processor.applyDeltaChange(
    modelContainer,
    contactPairingDelta4,
  );
  console.log("After Adding Contact Pairing:");
  console.log(JSON.stringify(modelContainer, null, 2));

  // Step 5: Modify Connector Attributes
  const modifyConnectorDelta = new NodeDelta({
    deltaOperation: DeltaOperation.MODIFY,
    nodeID: connectorView.id.toString(),
    key: "name", // Changing the name of the connector
    value: "Modified Connector Name",
  });

  modelContainer = processor.applyDeltaChange(
    modelContainer,
    modifyConnectorDelta,
  );
  console.log("After Modifying Connector:");
  console.log(JSON.stringify(modelContainer, null, 2));

  // Step 5.1: Modify Connector Attributes (View Attribute)
  const modifyViewAttrConnectorDelta = new NodeDelta({
    deltaOperation: DeltaOperation.MODIFY,
    nodeID: connectorView.id.toString(),
    key: "angle", // Modifying the angle
    value: 90,
  });

  modelContainer = processor.applyDeltaChange(
    modelContainer,
    modifyViewAttrConnectorDelta,
  );
  console.log("After Modifying Connector:");
  console.log(JSON.stringify(modelContainer, null, 2));

  // Step 5.2: Modify Connector Attributes (Position Change)
  const modifyViewAttrConnectorDelta2 = new NodeDelta({
    deltaOperation: DeltaOperation.MODIFY,
    nodeID: connectorView.id.toString(),
    key: "position", // Updating the position of the connector
    value: { x: 10, y: 10 }, // Ensure correct object syntax
  });

  modelContainer = processor.applyDeltaChange(
    modelContainer,
    modifyViewAttrConnectorDelta2,
  );
  console.log("After Modifying Connector:");
  console.log(JSON.stringify(modelContainer, null, 2));

  // Step 6: Save ModelContainer to JSON
  try {
    const modelPath = `cnc2Data/${modelContainer.model.id}/model-container.json`;
    console.log("MODELCONTAINER");
    console.log(typeof modelContainer); // Should be "object", not "string"
    await filesystem.saveFile(
      modelPath,
      JSON.parse(JSON.stringify(modelContainer)),
      "json",
    );
    console.log("ModelContainer saved successfully.");
  } catch (error) {
    console.error("Error saving ModelContainer:", error);
  }

  // Step 7: Load ModelContainer from JSON
  try {
    const modelPath = `cnc2Data/${modelContainer.model.id}/model-container.json`;
    const jsonData = await filesystem.loadFile(modelPath, "utf8");
    console.log(jsonData);
    const loadedModelContainer = ModelContainer.fromJSON(JSON.parse(jsonData));
    console.log(
      "Loading worked without loss: " +
        (JSON.stringify(loadedModelContainer, null, 2) ==
          JSON.stringify(modelContainer, null, 2)),
    );
    console.log(JSON.stringify(loadedModelContainer, null, 2));
  } catch (error) {
    console.error("Error loading ModelContainer:", error);
  }

  //new PdfExportService().generatePdf(modelContainer);
  // Step 8: Delete a ViewNode (Connector)
  const deleteNodeDelta = new SingularViewNodeDelta({
    deltaOperation: DeltaOperation.DELETE,
    view: ModelService.convertViewToViewDTO(
      modelContainer.model.sequenceElements[0].views[0],
      modelContainer,
    ).id,
    value: modelContainer.entityStoreManager.convertElementView(
      connectorView.id.toString(),
    ),
  });

  modelContainer = processor.applyDeltaChange(modelContainer, deleteNodeDelta);
  console.log("After Deleting Connector:");
  console.log(JSON.stringify(modelContainer, null, 2));

  // Step 9: Delete a Sequence
  const deleteSequenceDelta = new ModelItemDelta({
    deltaOperation: DeltaOperation.DELETE,
    sequenceElement: modelContainer.model.sequenceElements[0],
  });

  modelContainer = processor.applyDeltaChange(
    modelContainer,
    deleteSequenceDelta,
  );
  console.log("After Deleting Sequence:");
  console.log(JSON.stringify(modelContainer, null, 2));

  console.log("All tests completed successfully.");
}
