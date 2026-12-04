import { ElementView, LinkView } from "./view-model";
import { v4 as uuid } from "uuid";
import { EntityStoreManager } from "./entity-store";

export enum NodeTypes {
  CONNECTOR,
  LEAD_SUPPORT_STRUCTURE,
  CONTACT_PAIRING,
  FUNCTION_SEPARATION,
}

export class FileIPC_DTO {
  name: string;
  type: string;
  size: number;
  opacity: number;

  constructor(name: string, type: string, size: number, opacity: number) {
    this.name = name;
    this.type = type;
    this.size = size;
    this.opacity = opacity;
  }
}

export class VarContainer {
  name?: string;
  id: string;
  image?: File;
  imageData?: FileIPC_DTO;
  description: string;
  hasImage: boolean;

  constructor({
    id = uuid(),
    name = "Default",
    image,
    imageData,
    description = "",
    hasImage = false,
  }: {
    id?: string;
    name?: string;
    image?: File;
    imageData?: FileIPC_DTO;
    description?: string;
    hasImage?: boolean;
  }) {
    this.id = id;
    this.name = name;
    this.image = image;
    if (imageData) {
      this.imageData = imageData;
    } else if (!imageData && image) {
      this.imageData = new FileIPC_DTO(
        image.name || "default",
        image.type || "default",
        image.size || 0,
        1,
      );
    }
    this.hasImage = hasImage || !!image;
    this.description = description;
  }
}

export abstract class NodeModel {
  id: string;
  name: string;
  description: string;
  categories: { [key: string]: string };
  type: NodeTypes;
  constructor({
    id = uuid(),
    name = "Default",
    description = "",
    categories = {},
  }: {
    id?: string;
    name?: string;
    description?: string;
    categories?: { [_: string]: string };
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.categories = categories;
    this.type = this.getType(); // Automatically set type based on subclass
  }

  abstract copy(): NodeModel;

  static fromJSON: (json: any, ...args: any[]) => NodeModel;

  abstract getType(): NodeTypes;
}

export abstract class SingularNodeModel extends NodeModel {}
export abstract class ConnectingNodeModel extends NodeModel {}

/**
 * Leitstützstruktur
 */
export class LeadSupportStructure extends ConnectingNodeModel {
  edge1: string;
  edge2: string;

  constructor({
    id = uuid(),
    name = "",
    description = "",
    categories = {},
    edge1 = "",
    edge2 = "",
  }: {
    id?: string;
    name?: string;
    description?: string;
    categories?: { [_: string]: string };
    edge1?: string;
    edge2?: string;
  }) {
    super({ id, name, description, categories: categories });
    this.edge1 = edge1;
    this.edge2 = edge2;
  }

  static fromJSON(json: any): LeadSupportStructure {
    return new LeadSupportStructure({
      id: json.id,
      name: json.name,
      description: json.description,
      categories: json.categories,
      edge1: json.edge1,
      edge2: json.edge2,
    });
  }

  copy(): LeadSupportStructure {
    return new LeadSupportStructure({
      id: this.id,
      name: this.name,
      description: this.description,
      categories: this.categories,
      edge1: this.edge1,
      edge2: this.edge2,
    });
  }

  getType(): NodeTypes {
    return NodeTypes.LEAD_SUPPORT_STRUCTURE;
  }
}

/**
 * Konnektor
 */
export class Connector extends SingularNodeModel {
  copy(): Connector {
    return new Connector({
      id: this.id,
      name: this.name,
      description: this.description,
      categories: this.categories,
    });
  }

  static fromJSON(json: any): Connector {
    return new Connector({
      id: json.id,
      name: json.name,
      description: json.description,
      categories: json.categories,
    });
  }

  getType(): NodeTypes {
    return NodeTypes.CONNECTOR;
  }
}

/**
 * Wirkflächenpaar
 */
export class ContactPairing extends SingularNodeModel {
  copy(): ContactPairing {
    return new ContactPairing({
      id: this.id,
      name: this.name,
      description: this.description,
      categories: this.categories,
    });
  }

  static fromJSON(json: any): SingularNodeModel {
    return new ContactPairing({
      id: json.id,
      name: json.name,
      description: json.description,
      categories: json.categories,
    });
  }

  getType(): NodeTypes {
    return NodeTypes.CONTACT_PAIRING;
  }
}

/**
 * Funktionsabgrenzung
 */
export class FunctionSeparation extends SingularNodeModel {
  copy(): FunctionSeparation {
    return new FunctionSeparation({
      id: this.id,
      name: this.name,
      description: this.description,
      categories: this.categories,
    });
  }

  static fromJSON(json: any): FunctionSeparation {
    return new FunctionSeparation({
      id: json.id,
      name: json.name,
      description: json.description,
      categories: json.categories,
    });
  }

  getType(): NodeTypes {
    return NodeTypes.FUNCTION_SEPARATION;
  }
}

export abstract class NodeContainer extends VarContainer {
  protected constructor({
    id = uuid(),
    description = "",
    name = "Default View",
    image,
    imageData,
    hasImage,
  }: {
    id?: string;
    description?: string;
    name?: string;
    image?: File;
    imageData?: FileIPC_DTO;
    hasImage?: boolean;
  }) {
    super({ id, description, name, image, imageData, hasImage });
  }

  abstract copy(): NodeContainer;
  static fromJSON: (json: any) => NodeContainer;
}

export class ViewDTO extends NodeContainer {
  subviews: ViewDTO[];
  connectors: ElementView<Connector>[];
  contactPairings: ElementView<ContactPairing>[];
  functionSeparations: ElementView<FunctionSeparation>[];
  leadSupportStructures: LinkView<LeadSupportStructure>[];

  constructor({
    id = uuid(),
    description = "",
    connectors = [],
    contactPairings = [],
    functionSeparations = [],
    leadSupportStructures = [],
    subviews = [],
    name = "Default View",
    image,
    imageData,
    hasImage = false,
  }: {
    id?: string;
    description?: string;
    connectors?: ElementView<Connector>[];
    contactPairings?: ElementView<ContactPairing>[];
    functionSeparations?: ElementView<FunctionSeparation>[];
    leadSupportStructures?: LinkView<LeadSupportStructure>[];
    subviews?: ViewDTO[];
    name?: string;
    image?: File;
    imageData?: FileIPC_DTO;
    hasImage?: boolean;
  }) {
    super({ id, description, name, image, imageData, hasImage });
    this.connectors = connectors;
    this.contactPairings = contactPairings;
    this.functionSeparations = functionSeparations;
    this.leadSupportStructures = leadSupportStructures;
    this.subviews = subviews;
  }

  copy(): ViewDTO {
    return new ViewDTO({
      id: this.id,
      description: this.description,
      name: this.name,
      image: this.image,
      imageData: this.imageData,
      hasImage: this.hasImage,
      connectors: this.connectors.map((c) => c.copy()),
      contactPairings: this.contactPairings.map((c) => c.copy()),
      functionSeparations: this.functionSeparations.map((c) => c.copy()),
      leadSupportStructures: this.leadSupportStructures.map((c) => c.copy()),
      subviews: this.subviews.map((s) => s.copy()),
    });
  }

  static fromJSON(json: any): ViewDTO {
    return new ViewDTO({
      id: json.id,
      description: json.description,
      name: json.name,
      image: json.image, // Adjust if necessary for file rehydration
      imageData: json.imageData,
      hasImage: json.hasImage,
      connectors: json.connectors.map((c: any) =>
        ElementView.fromJSON<Connector>(c, Connector.fromJSON),
      ),
      contactPairings: json.contactPairings.map((c: any) =>
        ElementView.fromJSON<ContactPairing>(c, ContactPairing.fromJSON),
      ),
      functionSeparations: json.functionSeparations.map((c: any) =>
        ElementView.fromJSON<FunctionSeparation>(
          c,
          FunctionSeparation.fromJSON,
        ),
      ),
      leadSupportStructures: json.leadSupportStructures.map((c: any) =>
        LinkView.fromJSON<LeadSupportStructure>(
          c,
          LeadSupportStructure.fromJSON,
        ),
      ),
      subviews: json.subviews
        ? json.subviews.map((s: any) => ViewDTO.fromJSON(s))
        : [],
    });
  }
}

export class View extends NodeContainer {
  subviews: View[];
  connectors: string[];
  contactPairings: string[];
  functionSeparations: string[];
  leadSupportStructures: string[];

  constructor({
    id = uuid(),
    description = "",
    name = "Default View",
    image,
    imageData,
    hasImage = false,
    connectors = [],
    contactPairings = [],
    functionSeparations = [],
    leadSupportStructures = [],
    subviews = [],
  }: {
    id?: string;
    description?: string;
    name?: string;
    image?: File;
    imageData?: FileIPC_DTO;
    hasImage?: boolean;
    connectors?: string[];
    contactPairings?: string[];
    functionSeparations?: string[];
    leadSupportStructures?: string[];
    subviews?: View[];
  }) {
    super({ id, description, name, image, imageData, hasImage });
    this.connectors = connectors;
    this.contactPairings = contactPairings;
    this.functionSeparations = functionSeparations;
    this.leadSupportStructures = leadSupportStructures;
    this.subviews = subviews;
  }

  copy(): View {
    return new View({
      id: this.id,
      description: this.description,
      name: this.name,
      image: this.image,
      imageData: this.imageData,
      hasImage: this.hasImage,
      connectors: [...this.connectors],
      contactPairings: [...this.contactPairings],
      functionSeparations: [...this.functionSeparations],
      leadSupportStructures: [...this.leadSupportStructures],
      subviews: this.subviews.map((v) => v.copy()),
    });
  }

  static fromJSON(json: any): View {
    return new View({
      id: json.id,
      description: json.description,
      name: json.name,
      image: json.image, // adjust if necessary for File rehydration
      imageData: json.imageData,
      hasImage: json.hasImage,
      connectors: json.connectors,
      contactPairings: json.contactPairings,
      functionSeparations: json.functionSeparations,
      leadSupportStructures: json.leadSupportStructures,
      subviews: json.subviews
        ? json.subviews.map((v: any) => View.fromJSON(v))
        : [],
    });
  }
}

export class SequenceElement extends VarContainer {
  views: View[];

  constructor({
    id = uuid(),
    name = "Default Sequence",
    image,
    imageData,
    description = "",
    hasImage = false,
    views = [],
  }: {
    id?: string;
    name?: string;
    image?: File;
    imageData?: FileIPC_DTO;
    description?: string;
    hasImage?: boolean;
    views?: View[];
  }) {
    super({ id, name, image, imageData, description, hasImage });
    this.views = views;
  }

  copy(): SequenceElement {
    return new SequenceElement({
      id: this.id,
      name: this.name,
      image: this.image,
      imageData: this.imageData,
      description: this.description,
      hasImage: this.hasImage,
      views: this.views.map((v) => v.copy()),
    });
  }

  static fromJSON(json: any): SequenceElement {
    return new SequenceElement({
      id: json.id,
      name: json.name,
      image: json.image,
      imageData: json.imageData,
      description: json.description,
      hasImage: json.hasImage,
      views: json.views.map((v: any) => View.fromJSON(v)),
    });
  }
}

export class Category {
  id: string;
  name: string;
  items: string[];

  constructor({
    id = uuid(),
    name = "",
    items = [],
  }: {
    id?: string;
    name?: string;
    items?: string[];
  }) {
    this.id = id || uuid();
    this.name = name || "";
    this.items = items || [];
  }
}

export class Model extends VarContainer {
  categories: Category[];
  sequenceElements: SequenceElement[];

  constructor({
    id = uuid(),
    name,
    description = "",
    image,
    imageData,
    hasImage = false,
    sequenceElements = [],
    categories = [],
  }: {
    id?: string;
    name?: string;
    description?: string;
    image?: File;
    imageData?: FileIPC_DTO;
    hasImage?: boolean;
    sequenceElements?: SequenceElement[];
    categories?: Category[];
  }) {
    super({
      id,
      name,
      description,
      image,
      imageData,
      hasImage,
    });
    this.sequenceElements = sequenceElements;
    this.categories = categories;
  }

  copy(): Model {
    return new Model({
      id: this.id,
      name: this.name,
      description: this.description,
      image: this.image,
      imageData: this.imageData,
      hasImage: this.hasImage,
      sequenceElements: this.sequenceElements.map((s) => s.copy()),
      categories: this.categories,
    });
  }

  static fromJSON(json: any): Model {
    return new Model({
      id: json.id,
      name: json.name,
      description: json.description,
      image: json.image, // Adjust if needed, e.g. rehydrating a File
      imageData: json.imageData,
      hasImage: json.hasImage,
      sequenceElements: json.sequenceElements.map((s: any) =>
        SequenceElement.fromJSON(s),
      ),
      categories: json.categories,
    });
  }
}

export class ModelContainer {
  model: Model;
  entityStoreManager: EntityStoreManager;
  constructor(model: Model, entityStoreManager: EntityStoreManager) {
    this.entityStoreManager = entityStoreManager;
    this.model = model;
  }

  static fromJSON(json: any): ModelContainer {
    const entityStoreManager = new EntityStoreManager();

    const model = json?.model
      ? Model.fromJSON(json.model)
      : new Model({ name: "Default Model" });

    if (json?.entityStoreManager) {
      entityStoreManager.fromJSON(json.entityStoreManager);
    }

    return new ModelContainer(model, entityStoreManager);
  }

  copy() {
    return new ModelContainer(
      this.model.copy(),
      this.entityStoreManager.copy(),
    );
  }

  static fromModel(model: Model) {
    return new ModelContainer(
      model.copy(),
      EntityStoreManager.fromModel(model),
    );
  }

  getVarContainerByID(id: string): VarContainer | null {
    if (this.model.id === id) return this.model;
    for (const seq of this.model.sequenceElements) {
      if (seq.id === id) return seq;
      const view = seq.views.find((view) => view.id === id);
      if (view) return view;
    }
    return null;
  }
}

export const dummyModel = new ModelContainer(
  new Model({
    name: "Zahnräder",
    description: "Zahnräder sind ein wichtiges Element in der Mechanik.",
    sequenceElements: [
      new SequenceElement({
        views: [
          new View({
            connectors: [],
            leadSupportStructures: [],
          }),
        ],
      }),
    ],
  }),
  new EntityStoreManager(),
);
