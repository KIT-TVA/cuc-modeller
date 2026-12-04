import { Injectable } from "@angular/core";
import {
  ConnectingViewNodeDelta,
  DeltaChange,
  DeltaTypes,
  EdgeDelta,
  NodeDelta,
  ModelItemDelta,
  SingularViewNodeDelta,
  SequenceItemDelta,
} from "../../interfaces/delta-model";
import { filesystem } from "src/api";
import { Model, ModelContainer } from "../../interfaces/model";
import { DeltaChangeProcessor } from "../../utils/delta-change-processor";

@Injectable({
  providedIn: "root",
})
export class DeltaModelStorageService {
  private getPath(model: Model) {
    return `cnc2Data/${model.id}/delta-changes/`;
  }

  private getDeltaType(type: string): DeltaTypes | null {
    return Object.keys(DeltaTypes).includes(type)
      ? (DeltaTypes as any)[type]
      : null;
  }

  saveDeltaLocal = async (delta: DeltaChange, model: Model): Promise<void> => {
    const deltaPersisted: string = JSON.stringify(delta.toJSON(), null, 2);
    await filesystem.saveFile(
      `${this.getPath(model)}${delta.id}`,
      deltaPersisted,
    );
  };

  deleteDeltaLocal = async (id: string, model: Model): Promise<void> => {
    await filesystem.deleteFile(`${this.getPath(model)}${id}`);
  };

  loadLocalDeltaById = async (
    model: Model,
    id: string,
  ): Promise<DeltaChange | null> => {
    const filePath = `${this.getPath(model)}${id}`;
    const deltaString = await filesystem.loadFile(filePath);
    const deltaObject = JSON.parse(deltaString);

    const deltaType = this.getDeltaType(deltaObject.type);
    if (deltaType === null) {
      throw new Error(`Unknown DeltaChange type: ${deltaObject.type}`);
    }

    return this.instantiateDeltaChange(deltaType, deltaObject);
  };

  loadLocalDeltas = async (model: Model): Promise<DeltaChange[]> => {
    const deltasPersisted: string[] = await filesystem.loadDirectoryData(
      this.getPath(model),
    );
    return deltasPersisted.map((deltaString) => {
      const deltaObject = JSON.parse(deltaString);
      const deltaType = this.getDeltaType(deltaObject.type);
      if (deltaType === null) {
        throw new Error(`Unknown DeltaChange type: ${deltaObject.type}`);
      }
      return this.instantiateDeltaChange(deltaType, deltaObject);
    });
  };

  applyLocalDeltasToModel = async (
    modelContainer: ModelContainer,
  ): Promise<void> => {
    const deltas = await this.loadLocalDeltas(modelContainer.model);

    deltas.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    const processor = new DeltaChangeProcessor();
    for (const delta of deltas) {
      try {
        modelContainer = processor.applyDeltaChange(modelContainer, delta);
      } catch (error) {
        console.error(`Failed to apply delta ${delta.id}:`, error);
      }
    }
    console.log("Final model state:", JSON.stringify(modelContainer, null, 2));
  };

  private instantiateDeltaChange(
    type: DeltaTypes,
    deltaObject: any,
  ): DeltaChange {
    switch (type) {
      case DeltaTypes.SINGULAR_VIEW_NODE_DELTA:
        return new SingularViewNodeDelta(deltaObject);
      case DeltaTypes.CONNECTING_VIEW_NODE_DELTA:
        return new ConnectingViewNodeDelta(deltaObject);
      case DeltaTypes.MODEL_ITEM_DELTA:
        return ModelItemDelta.fromJSON(deltaObject);
      case DeltaTypes.VIEW_DELTA:
        return new SequenceItemDelta(deltaObject);
      case DeltaTypes.NODE_DELTA:
        return new NodeDelta(deltaObject);
      case DeltaTypes.EDGE_DELTA:
        return new EdgeDelta(deltaObject);
      default:
        throw new Error(`Unhandled DeltaChange type: ${type}`);
    }
  }
}
