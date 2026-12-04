import {
  Connector,
  ContactPairing,
  FunctionSeparation,
  LeadSupportStructure,
  Model,
  NodeModel,
  NodeTypes,
} from "./model";
import { ElementView, LinkView, ViewModel } from "./view-model";
import { util } from "@joint/core";
import { CONNECTOR_SVG } from "../core/modules/editor/edit-model/shapes/svgs/connector";
import { WP_SVG } from "../core/modules/editor/edit-model/shapes/svgs/wp";
import { FC_SEP } from "../core/modules/editor/edit-model/shapes/svgs/function-separation";
import cloneDeep = util.cloneDeep;

interface ObjectWrapper {
  numOfReferences: number;
}

export interface NodeWrapper<T extends NodeModel> extends ObjectWrapper {
  node: T;
}

export interface ElementViewWrapper<T extends ViewModel<string>>
  extends ObjectWrapper {
  node: T;
}

export class EntityStoreManager {
  // Dedicated collections for NodeModels
  // === DATA COLLECTIONS ===

  private connectors: Map<string, NodeWrapper<Connector>> = new Map();
  private leadSupportStructures: Map<
    string,
    NodeWrapper<LeadSupportStructure>
  > = new Map();
  private contactPairings: Map<string, NodeWrapper<ContactPairing>> = new Map();
  private functionSeparations: Map<string, NodeWrapper<FunctionSeparation>> =
    new Map();

  // === VIEW COLLECTIONS ===

  private connectorViews: Map<string, ElementViewWrapper<ElementView<string>>> =
    new Map();
  private contactPairingViews: Map<
    string,
    ElementViewWrapper<ElementView<string>>
  > = new Map();
  private functionSeparationViews: Map<
    string,
    ElementViewWrapper<ElementView<string>>
  > = new Map();
  private leadSupportStructureViews: Map<
    string,
    ElementViewWrapper<LinkView<string>>
  > = new Map();

  // === HELPER ===

  private createNewNodeWrapper<T extends NodeModel>(node: T): NodeWrapper<T> {
    return {
      node,
      numOfReferences: 1,
    };
  }

  // === ADDING CONNECTING NODES ===

  addConnectingNode(entity: LinkView<LeadSupportStructure>) {
    this.addConnectingNodeToStore(entity.model.id, entity.model);
    this.addViewModelToStore(
      entity.mapModel((nodeModel) => nodeModel.id),
      NodeTypes.LEAD_SUPPORT_STRUCTURE,
    );
  }

  addConnectingNodeToStore(id: string, entity: LeadSupportStructure) {
    if (!this.leadSupportStructures.has(id)) {
      this.leadSupportStructures.set(id, this.createNewNodeWrapper(entity));
    }
  }

  // === ADDING SINGLE NODE ===

  addSingleNode(entity: ViewModel<NodeModel>) {
    this.addSingleNodeToStore(entity.model.id, entity.model);
    this.addViewModelToStore(
      entity.mapModel((nodeModel) => nodeModel.id),
      entity.model.type,
    );
  }

  addSingleNodeToStore(id: string, entity: NodeModel) {
    const node = this.internalGet(id);
    if (node) node.numOfReferences++;
    else {
      switch (entity.type) {
        case NodeTypes.CONNECTOR:
          if (!this.connectors.has(id)) {
            this.connectors.set(
              id,
              this.createNewNodeWrapper(entity as Connector),
            );
          }
          break;
        case NodeTypes.CONTACT_PAIRING:
          if (!this.contactPairings.has(id)) {
            this.contactPairings.set(
              id,
              this.createNewNodeWrapper(entity as ContactPairing),
            );
          }
          break;
        case NodeTypes.FUNCTION_SEPARATION:
          if (!this.functionSeparations.has(id)) {
            this.functionSeparations.set(
              id,
              this.createNewNodeWrapper(entity as FunctionSeparation),
            );
          }
          break;
        default:
          // Handle other types if necessary
          break;
      }
    }
  }

  delete(id: string): void {
    const viewNode =
      this.connectorViews.get(id) ||
      this.contactPairingViews.get(id) ||
      this.functionSeparationViews.get(id) ||
      this.leadSupportStructureViews.get(id);

    if (!viewNode) {
      console.warn(`View entity with ID ${id} not found.`);
      return;
    }

    const nodeModelId = viewNode.node.model;

    this.connectorViews.delete(id);
    this.contactPairingViews.delete(id);
    this.functionSeparationViews.delete(id);
    this.leadSupportStructureViews.delete(id);

    const nodeModel = this.internalGet(nodeModelId);
    if (!nodeModel) {
      return;
    }

    if (nodeModel.numOfReferences > 1) {
      nodeModel.numOfReferences--;
    } else {
      this.connectors.delete(nodeModelId);
      this.leadSupportStructures.delete(nodeModelId);
      this.contactPairings.delete(nodeModelId);
      this.functionSeparations.delete(nodeModelId);
    }
  }

  get(id: string): NodeModel | undefined {
    return (
      this.connectors.get(id)?.node ||
      this.leadSupportStructures.get(id)?.node ||
      this.contactPairings.get(id)?.node ||
      this.functionSeparations.get(id)?.node
    );
  }

  private internalGet(id: string): NodeWrapper<NodeModel> | undefined {
    return (
      this.connectors.get(id) ||
      this.leadSupportStructures.get(id) ||
      this.contactPairings.get(id) ||
      this.functionSeparations.get(id)
    );
  }

  getAllSingleNodes(filter?: (node: NodeModel) => boolean): NodeModel[] {
    const elements = [
      ...Array.from(this.connectors.values()).map((v) => v.node),
      ...Array.from(this.contactPairings.values()).map((v) => v.node),
      ...Array.from(this.functionSeparations.values()).map((v) => v.node),
    ];

    if (!filter) {
      return elements;
    }
    return elements.filter(filter);
  }

  getConnectors(): Connector[] {
    return Array.from(this.connectors.values()).map((v) => v.node);
  }

  getLeadSupportStructures(): LeadSupportStructure[] {
    return Array.from(this.leadSupportStructures.values()).map((v) => v.node);
  }

  getContactPairings(): ContactPairing[] {
    return Array.from(this.contactPairings.values()).map((v) => v.node);
  }

  getFunctionSeparations(): FunctionSeparation[] {
    return Array.from(this.functionSeparations.values()).map((v) => v.node);
  }

  public addViewModelToStore(
    viewModel: ElementView<string> | LinkView<string>,
    nodeType: NodeTypes,
  ): void {
    const wrapper = {
      node: viewModel,
      numOfReferences: 1,
    };

    const id = viewModel.id.toString();
    switch (nodeType) {
      case NodeTypes.CONNECTOR:
        this.connectorViews.set(
          id,
          wrapper as ElementViewWrapper<ElementView<string>>,
        );
        break;
      case NodeTypes.CONTACT_PAIRING:
        this.contactPairingViews.set(
          id,
          wrapper as ElementViewWrapper<ElementView<string>>,
        );
        break;
      case NodeTypes.FUNCTION_SEPARATION:
        this.functionSeparationViews.set(
          id,
          wrapper as ElementViewWrapper<ElementView<string>>,
        );
        break;
      case NodeTypes.LEAD_SUPPORT_STRUCTURE:
        this.leadSupportStructureViews.set(
          id,
          wrapper as ElementViewWrapper<LinkView<string>>,
        );
        break;
      default:
        throw new Error(`Unknown node type: ${nodeType}`);
    }
  }

  public deleteViewModel(id: string, nodeType: NodeTypes): void {
    switch (nodeType) {
      case NodeTypes.CONNECTOR:
        this.connectorViews.delete(id);
        break;
      case NodeTypes.CONTACT_PAIRING:
        this.contactPairingViews.delete(id);
        break;
      case NodeTypes.FUNCTION_SEPARATION:
        this.functionSeparationViews.delete(id);
        break;
      case NodeTypes.LEAD_SUPPORT_STRUCTURE:
        this.leadSupportStructureViews.delete(id);
        break;
      default:
        throw new Error(`Unknown node type: ${nodeType}`);
    }
  }

  public getViewModel(
    id: string,
    nodeType?: NodeTypes,
  ): ElementView<string> | LinkView<string> | undefined {
    if (nodeType !== undefined) {
      switch (nodeType) {
        case NodeTypes.CONNECTOR:
          return this.connectorViews.get(id)?.node;
        case NodeTypes.CONTACT_PAIRING:
          return this.contactPairingViews.get(id)?.node;
        case NodeTypes.FUNCTION_SEPARATION:
          return this.functionSeparationViews.get(id)?.node;
        case NodeTypes.LEAD_SUPPORT_STRUCTURE:
          return this.leadSupportStructureViews.get(id)?.node;
        default:
          return undefined;
      }
    } else {
      return (
        this.connectorViews.get(id)?.node ||
        this.contactPairingViews.get(id)?.node ||
        this.functionSeparationViews.get(id)?.node ||
        this.leadSupportStructureViews.get(id)?.node
      );
    }
  }

  public getViewModelByElementId(id: string): ElementView<string> | undefined {
    const viewElements = [
      ...this.getConnectorViewModels(),
      ...this.getContactPairingViewModels(),
      ...this.getFunctionSeparationViewModels(),
    ];

    for (const viewElement of viewElements) {
      if (viewElement.model === id) {
        return viewElement;
      }
    }

    return undefined;
  }

  public getConnectorViewModels(): ElementView<string>[] {
    return Array.from(this.connectorViews.values()).map(
      (wrapper) => wrapper.node,
    );
  }

  public getContactPairingViewModels(): ElementView<string>[] {
    return Array.from(this.contactPairingViews.values()).map(
      (wrapper) => wrapper.node,
    );
  }

  public getFunctionSeparationViewModels(): ElementView<string>[] {
    return Array.from(this.functionSeparationViews.values()).map(
      (wrapper) => wrapper.node,
    );
  }

  public getLeadSupportStructureViewModels(): LinkView<string>[] {
    return Array.from(this.leadSupportStructureViews.values()).map(
      (wrapper) => wrapper.node,
    );
  }

  private serializeNodeWrapperMap<T extends NodeModel>(
    map: Map<string, NodeWrapper<T>>,
  ): Record<string, { node: any; numOfReferences: number }> {
    return Object.fromEntries(
      Array.from(map.entries()).map(([id, wrapper]) => [
        id,
        {
          node: wrapper.node,
          numOfReferences: wrapper.numOfReferences,
        },
      ]),
    );
  }

  private serializeViewWrapperMap<T extends ViewModel<string>>(
    map: Map<string, ElementViewWrapper<T>>,
  ): Record<string, any> {
    return Object.fromEntries(
      Array.from(map.entries()).map(([id, wrapper]) => [
        id,
        {
          ...wrapper.node.toJSON(),
          numOfReferences: wrapper.numOfReferences,
        },
      ]),
    );
  }

  toJSON(): any {
    return {
      connectors: this.serializeNodeWrapperMap(this.connectors),
      leadSupportStructures: this.serializeNodeWrapperMap(
        this.leadSupportStructures,
      ),
      contactPairings: this.serializeNodeWrapperMap(this.contactPairings),
      functionSeparations: this.serializeNodeWrapperMap(
        this.functionSeparations,
      ),

      connectorViews: this.serializeViewWrapperMap(this.connectorViews),
      contactPairingViews: this.serializeViewWrapperMap(
        this.contactPairingViews,
      ),
      functionSeparationViews: this.serializeViewWrapperMap(
        this.functionSeparationViews,
      ),
      leadSupportStructureViews: this.serializeViewWrapperMap(
        this.leadSupportStructureViews,
      ),
    };
  }

  fromJSON(parsedData: any): void {
    this.connectors = new Map(
      Object.entries(parsedData?.connectors ?? {}).map(
        ([id, entityData]: [string, any]) => [
          id,
          {
            node: Connector.fromJSON(entityData?.node),
            numOfReferences: entityData.numOfReferences ?? 0,
          },
        ],
      ),
    );

    this.leadSupportStructures = new Map(
      Object.entries(parsedData?.leadSupportStructures ?? {}).map(
        ([id, entityData]: [string, any]) => [
          id,
          {
            node: LeadSupportStructure.fromJSON(entityData?.node),
            numOfReferences: entityData.numOfReferences ?? 0,
          },
        ],
      ),
    );

    this.contactPairings = new Map(
      Object.entries(parsedData?.contactPairings ?? {}).map(
        ([id, entityData]: [string, any]) => [
          id,
          {
            node: ContactPairing.fromJSON(entityData?.node),
            numOfReferences: entityData.numOfReferences ?? 0,
          },
        ],
      ),
    );

    this.functionSeparations = new Map(
      Object.entries(parsedData?.functionSeparations ?? {}).map(
        ([id, entityData]: [string, any]) => [
          id,
          {
            node: FunctionSeparation.fromJSON(entityData?.node),
            numOfReferences: entityData.numOfReferences ?? 0,
          },
        ],
      ),
    );

    this.connectorViews = this.deserializeElementViewMap(
      parsedData?.connectorViews ?? {},
      CONNECTOR_SVG,
    );

    this.contactPairingViews = this.deserializeElementViewMap(
      parsedData?.contactPairingViews ?? {},
      WP_SVG,
    );

    this.functionSeparationViews = this.deserializeElementViewMap(
      parsedData?.functionSeparationViews ?? {},
      FC_SEP,
    );

    this.leadSupportStructureViews = this.deserializeLinkViewMap(
      parsedData?.leadSupportStructureViews ?? {},
    );
  }

  private deserializeElementViewMap(
    data: { [id: string]: any },
    imageHref: string,
  ): Map<string, ElementViewWrapper<ElementView<string>>> {
    return new Map(
      Object.entries(data).map(([id, raw]) => {
        const viewInstance = ElementView.fromJSON<string>(raw);

        if (viewInstance.attributes?.attrs) {
          viewInstance.attributes.attrs.image = {
            "xlink:href":
              "data:image/svg+xml;utf-8," + encodeURIComponent(imageHref),
          };
        }

        const wrapper: ElementViewWrapper<ElementView<string>> = {
          node: viewInstance,
          numOfReferences: raw.numOfReferences ?? 0, // falls serialisiert
        };

        return [id, wrapper];
      }),
    );
  }

  private deserializeLinkViewMap(data: {
    [id: string]: any;
  }): Map<string, ElementViewWrapper<LinkView<string>>> {
    return new Map(
      Object.entries(data).map(([id, raw]) => {
        const viewInstance = LinkView.fromJSON<string>(raw);
        const wrapper: ElementViewWrapper<LinkView<string>> = {
          node: viewInstance,
          numOfReferences: raw.numOfReferences ?? 0,
        };
        return [id, wrapper];
      }),
    );
  }

  copy(): EntityStoreManager {
    const newStore = new EntityStoreManager();

    newStore.connectors = this.copyNodeWrapperMap(this.connectors);
    newStore.leadSupportStructures = this.copyNodeWrapperMap(
      this.leadSupportStructures,
    );
    newStore.contactPairings = this.copyNodeWrapperMap(this.contactPairings);
    newStore.functionSeparations = this.copyNodeWrapperMap(
      this.functionSeparations,
    );

    // Shallow copy for views
    newStore.connectorViews = this.copyElementViewWrapperMap(
      this.connectorViews,
    );
    newStore.contactPairingViews = this.copyElementViewWrapperMap(
      this.contactPairingViews,
    );
    newStore.functionSeparationViews = this.copyElementViewWrapperMap(
      this.functionSeparationViews,
    );
    newStore.leadSupportStructureViews = this.copyElementViewWrapperMap(
      this.leadSupportStructureViews,
    );

    return newStore;
  }

  private copyNodeWrapperMap<T extends NodeModel>(
    original: Map<string, NodeWrapper<T>>,
  ): Map<string, NodeWrapper<T>> {
    return new Map(
      Array.from(original.entries()).map(([id, wrapper]) => [
        id,
        {
          node: wrapper.node.copy() as T,
          numOfReferences: wrapper.numOfReferences,
        },
      ]),
    );
  }

  private copyElementViewWrapperMap<T extends ViewModel<string>>(
    original: Map<string, ElementViewWrapper<T>>,
  ): Map<string, ElementViewWrapper<T>> {
    return new Map(
      Array.from(original.entries()).map(([id, wrapper]) => [
        id,
        {
          node: wrapper.node, // shallow copy
          numOfReferences: wrapper.numOfReferences,
        },
      ]),
    );
  }

  modifyEntityById(
    id: string,
    modifier: (entity: NodeModel) => NodeModel,
  ): void {
    let found = false;

    const modify = <T extends NodeModel>(
      map: Map<string, NodeWrapper<T>>,
      expectedType: NodeTypes,
    ) => {
      const wrapper = map.get(id);
      if (!wrapper) return;

      const modified = modifier(wrapper.node);
      if (modified.type !== expectedType) {
        throw new Error(`Type mismatch after modification for ID: ${id}`);
      }

      map.set(id, {
        node: modified as T, // only place we cast, safe after type check
        numOfReferences: wrapper.numOfReferences,
      });

      found = true;
    };

    modify(this.connectors, NodeTypes.CONNECTOR);
    modify(this.leadSupportStructures, NodeTypes.LEAD_SUPPORT_STRUCTURE);
    modify(this.contactPairings, NodeTypes.CONTACT_PAIRING);
    modify(this.functionSeparations, NodeTypes.FUNCTION_SEPARATION);

    if (!found) {
      throw new Error(`Entity with ID ${id} not found.`);
    }
  }

  private isElementView(view: unknown): view is ElementView<string> {
    return view instanceof ElementView;
  }

  private isLinkView(view: unknown): view is LinkView<string> {
    return view instanceof LinkView;
  }

  public modifyViewEntityById(
    id: string,
    modifier: (
      view: ElementView<string> | LinkView<string>,
    ) => ElementView<string> | LinkView<string>,
  ): void {
    let found = false;

    const modify = <T extends ViewModel<string>>(
      map: Map<string, ElementViewWrapper<T>>,
    ) => {
      const wrapper = map.get(id);
      if (wrapper) {
        const view = wrapper.node;

        if (this.isElementView(view) || this.isLinkView(view)) {
          const modified = modifier(view); // ✅ Type-safe now
          map.set(id, {
            node: modified as unknown as T,
            // TODO: Change implementation away from double cast. Ideally let ViewModel -> next line
            // TODO:   ->   inherit from JointJS class so that it can be used globally instead of the strict differentiation like here
            numOfReferences: wrapper.numOfReferences,
          });
          found = true;
        } else {
          console.warn(`Unknown view type for ID: ${id}`);
        }
      }
    };

    modify(this.connectorViews);
    modify(this.contactPairingViews);
    modify(this.functionSeparationViews);
    modify(this.leadSupportStructureViews);

    if (!found) {
      throw new Error(`View model with ID ${id} not found.`);
    }
  }

  static fromModel(model: Model): EntityStoreManager {
    const manager = new EntityStoreManager();

    model.sequenceElements.forEach((sequenceElement) => {
      sequenceElement.views.forEach((view) => {
        view.connectors.forEach((connectorViewElement) => {
          const connectorTmp = new Connector({ id: connectorViewElement });
          manager.connectors.set(
            connectorTmp.id,
            manager.createNewNodeWrapper(connectorTmp),
          );
        });

        view.contactPairings.forEach((contactPairingViewElement) => {
          const cpTmp = new ContactPairing({ id: contactPairingViewElement });
          manager.contactPairings.set(
            cpTmp.id,
            manager.createNewNodeWrapper(cpTmp),
          );
        });

        view.functionSeparations.forEach((functionSeparationViewElement) => {
          const fsTmp = new FunctionSeparation({
            id: functionSeparationViewElement,
          });
          manager.functionSeparations.set(
            fsTmp.id,
            manager.createNewNodeWrapper(fsTmp),
          );
        });

        view.leadSupportStructures.forEach(
          (leadSupportStructureViewElement) => {
            const lsTmp = new LeadSupportStructure({
              id: leadSupportStructureViewElement,
            });
            manager.leadSupportStructures.set(
              lsTmp.id,
              manager.createNewNodeWrapper(lsTmp),
            );
          },
        );
      });
    });

    return manager;
  }

  public convertElementView(id: string): ElementView<NodeModel> {
    const oldView = this.getViewModel(id);
    if (!oldView) {
      throw new Error(`Cannot convert element view for ID ${id}`);
    }

    const nodeWrapper = this.get(oldView.model);
    if (!nodeWrapper) {
      throw new Error(`Cannot find node for ID ${id}`);
    }

    const newAttributes = cloneDeep(oldView.attributes);

    return new ElementView<NodeModel>({
      model: nodeWrapper,
      id: oldView.id,
      attributes: newAttributes,
    });
  }

  public convertLinkView(id: string): LinkView<LeadSupportStructure> {
    const oldView = this.getViewModel(id);
    if (!oldView) {
      throw new Error(`Cannot convert link view for ID ${id}`);
    }

    const nodeWrapper = this.get(oldView.model) as LeadSupportStructure;
    if (!nodeWrapper) {
      throw new Error(`Cannot find node for ID ${id}`);
    }

    const newAttributes = cloneDeep(oldView.attributes);

    return new LinkView<LeadSupportStructure>({
      model: nodeWrapper,
      id: oldView.id,
      attributes: newAttributes,
    });
  }

  getNodeModelIDFromViewModelID(id: string) {
    return this.getViewModel(id)!.model;
  }
}
