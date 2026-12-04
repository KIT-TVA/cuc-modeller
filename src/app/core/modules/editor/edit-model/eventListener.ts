import { dia, g, linkTools } from "@joint/core";
import { addTool } from "./add-elements";
import { Store } from "@ngrx/store";
import { AppState } from "../../../../state/app.state";
import { ToolService, ToolType } from "../../../../services/tool.service";
import { Subject, take } from "rxjs";
import { selectView } from "../../../../state/editor/editor.selectors";
import { changeModel } from "../../../../state/editor/editor.actions";
import {
  ConnectingViewNodeDelta,
  DeltaOperation,
  NodeDelta,
  SingularViewNodeDelta,
} from "../../../../interfaces/delta-model";
import {
  Connector,
  ContactPairing,
  FunctionSeparation,
  LeadSupportStructure,
  NodeModel,
  ViewDTO,
} from "../../../../interfaces/model";
import { ElementView, LinkView } from "../../../../interfaces/view-model";
import { SelectionService } from "../../../../services/selectedElement.service";
import { getScalingTool } from "./tools/scaling-tool";
import { getRotationTool } from "./tools/rotation-tool";
import { FilterService } from "../../../../services/filter.service";

export class EventListener {
  private selectedElement: dia.CellView | null | undefined;
  private lastPosition: g.PlainPoint = { x: 0, y: 0 };
  private lastID: string = "";
  private selectedView: ViewDTO | null | undefined;

  constructor(
    private graph: dia.Graph,
    private paper: dia.Paper,
    private store: Store<AppState>,
    private toolService: ToolService,
    private newElementCreatedSubject: Subject<null>,
    private selectionService: SelectionService,
    private filterService: FilterService,
  ) {
    this.setupElementListener();
    this.setupLinkListener();
    this.setupKeyListener();
    this.setupBlankSpaceListener();
    this.setupElementListenerUp();
    this.setupElementListenerDown();
    this.selectionService.selectedElement$.subscribe((element) => {
      this.selectedElement = element;
    });
    store.select(selectView).subscribe((view) => {
      this.selectedView = view;
    });
  }

  private setupElementListener() {
    this.paper.on("element:pointerclick", (elementView: dia.ElementView) => {
      this.selectionService.setSelectedElement(elementView);
      this.setScalingTool();
    });
  }

  private setupElementListenerDown() {
    this.paper.on("element:pointerdown", (elementView: dia.ElementView) => {
      if (elementView.model.attributes.position) {
        this.lastPosition = { ...elementView.model.attributes.position };
        this.lastID = elementView.model.id as string;
      }
    });
  }

  private setupElementListenerUp() {
    this.paper.on("element:pointerup", (elementView: dia.ElementView) => {
      this.selectionService.setSelectedElement(elementView);
      if (elementView.model.attributes.position) {
        if (this.lastID === (elementView.model.id as string)) {
          if (
            this.lastPosition.x !== elementView.model.attributes.position.x ||
            this.lastPosition.y !== elementView.model.attributes.position.y
          ) {
            const nodeDeltaPosition = new NodeDelta({
              nodeID: elementView.model.id as string,
              key: "position",
              value: {
                x: elementView.model.attributes.position.x,
                y: elementView.model.attributes.position.y,
              },
            });
            this.store.dispatch(changeModel({ change: nodeDeltaPosition }));
          }
        }
      }
    });
  }

  private setupLinkListener() {
    this.paper.on("link:connect", (linkView) => {
      const source = linkView.model.getSourceElement();
      const attributes = { ...linkView.model.attributes, vertices: [] };
      const target = linkView.model.getTargetElement();
      const numberOfLinks = this.selectedView!.leadSupportStructures.length;

      this.store
        .select(selectView)
        .pipe(take(1))
        .subscribe((view) => {
          const link = new LinkView({
            model: new LeadSupportStructure({
              name: "LSS" + (numberOfLinks + 1),
              categories: this.filterService.getFilter(),
              edge1: (source as ElementView<NodeModel>).model.id,
              edge2: (target as ElementView<NodeModel>).model.id,
            }),
            attributes: attributes,
          });

          this.store.dispatch(
            changeModel({
              change: new ConnectingViewNodeDelta({
                view: view?.id!,
                value: link,
                deltaOperation: DeltaOperation.ADD,
              }),
            }),
          );
        });
    });

    this.paper.on("link:pointerclick", (linkView) => {
      this.unselectAll();
      const toolsView = new dia.ToolsView({
        tools: [
          new linkTools.Vertices({ snapRadius: 10, vertexRemoving: true }),
        ],
      });

      this.selectionService.setSelectedElement(linkView);
      linkView.addTools(toolsView);
    });

    this.paper.on("link:pointerup", (linkView) => {
      const nodeDeltaPosition = new NodeDelta({
        nodeID: linkView.model.id as string,
        key: "vertices",
        value: linkView.model.attributes.vertices,
      });
      this.store.dispatch(changeModel({ change: nodeDeltaPosition }));
    });
  }

  private setupKeyListener() {
    document.addEventListener("keydown", this.KeyEvents.bind(this));
    document.addEventListener("keyup", this.KeyEvents.bind(this));
  }

  private setupBlankSpaceListener() {
    this.paper.on("blank:pointerdown", (evt: dia.Event) => {
      const element = addTool(
        this.store,
        this.paper,
        this.graph,
        evt,
        this.toolService.getTool(),
        this.selectionService,
        this.filterService.getFilter(),
        this.selectedView,
      );
      if (element) {
        // Get the view of the newly created element and highlight it
        const newElementView = this.paper.findViewByModel(
          element,
        ) as dia.ElementView;
        this.selectionService.setSelectedElement(newElementView);
        this.setScalingTool();
      } else {
        this.selectionService.setSelectedElement(null);
      }
      this.newElementCreatedSubject.next(null);
    });
  }

  private KeyEvents(evt: KeyboardEvent) {
    const target = evt.target as HTMLElement;

    if (
      target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable
    ) {
      return;
    }

    if (evt.metaKey && evt.key === "d") {
      const selectedElement = this.paper
        .findElementViewsInArea(this.paper.getArea())
        .filter((view) => view.model.id == this.selectedElement?.model.id)[0]
        .model as ElementView<NodeModel>;
      const duplicateElement = selectedElement.copy();
      delete duplicateElement.attributes.id;
      delete duplicateElement.attributes.model;
      let newElement: ElementView<NodeModel> | null = null;

      if (selectedElement.model instanceof ContactPairing) {
        newElement = new ElementView({
          model: new ContactPairing({
            name: duplicateElement.model.name,
            categories: duplicateElement.model.categories,
          }),
          attributes: duplicateElement.attributes,
        });
      } else if (selectedElement.model instanceof FunctionSeparation) {
        newElement = new ElementView({
          model: new FunctionSeparation({
            name: duplicateElement.model.name,
            categories: duplicateElement.model.categories,
          }),
          attributes: duplicateElement.attributes,
        });
      } else if (selectedElement.model instanceof Connector) {
        newElement = new ElementView({
          model: new Connector({
            name: duplicateElement.model.name,
            categories: duplicateElement.model.categories,
          }),
          attributes: duplicateElement.attributes,
        });
      }

      if (newElement !== null) {
        this.store
          .select(selectView)
          .pipe(take(1))
          .subscribe((newView) => {
            this.store.dispatch(
              changeModel({
                change: new SingularViewNodeDelta({
                  view: newView?.id!,
                  value: newElement!,
                  deltaOperation: DeltaOperation.ADD,
                }),
              }),
            );
          });
      }
    }

    if (evt.type === "keydown" && evt.key === "w") {
      this.toolService.setTool(ToolType.WFP);
    }

    if (evt.type === "keydown" && evt.key === "f") {
      this.toolService.setTool(ToolType.FUNCTION);
    }
    if (evt.type === "keydown" && evt.key === "c") {
      this.toolService.setTool(ToolType.CONNECTOR);
    }
    if (evt.type === "keydown" && evt.key === "v") {
      this.toolService.setTool(ToolType.CURSOR);
    }

    if (evt.type === "keydown" && evt.key === "Backspace") {
      const selectedElements = this.paper
        .findElementViewsInArea(this.paper.getArea())
        .filter((view) => view.model.id == this.selectedElement?.model.id);

      let linksToRemove: dia.Link<dia.Link.Attributes, dia.ModelSetOptions>[] =
        [];
      selectedElements.forEach((view) => {
        let links = this.graph.getConnectedLinks(view.model, {
          inbound: true,
          outbound: true,
        });
        linksToRemove.push(...links);
        const idsArray = linksToRemove.map((link) => link.id.toString());

        const linkViewsToRemove = this.paper
          .findLinkViewsInArea(this.paper.getArea())
          .filter((view) => {
            console.log(view);
            return idsArray.includes(view.model.id.toString());
          });

        linkViewsToRemove.forEach((link) => {
          this.deleteLink(link);
        });

        view.model.remove();
        this.store
          .select(selectView)
          .pipe(take(1))
          .subscribe((newView) => {
            this.store.dispatch(
              changeModel({
                change: new SingularViewNodeDelta({
                  view: newView?.id!,
                  value: view.model as ElementView<NodeModel>,
                  deltaOperation: DeltaOperation.DELETE,
                }),
              }),
            );
          });
      });

      const idsArray = linksToRemove.map((link) => link.id.toString());
      const selectedLinks = this.paper
        .findLinkViewsInArea(this.paper.getArea())
        .filter(
          (view) =>
            view.model.id == this.selectedElement?.model.id ||
            idsArray.includes(view.model.id.toString()),
        );

      selectedLinks.forEach((link) => {
        this.deleteLink(link);
      });

      evt.preventDefault(); // Prevent default browser actions (optional)
    }
  }

  private deleteLink(link: dia.LinkView) {
    link.model.remove();

    this.store
      .select(selectView)
      .pipe(take(1))
      .subscribe((newView) => {
        this.store.dispatch(
          changeModel({
            change: new ConnectingViewNodeDelta({
              view: newView?.id!,
              value: link.model as LinkView<LeadSupportStructure>,
              deltaOperation: DeltaOperation.DELETE,
            }),
          }),
        );
      });
  }

  private unselectAll() {
    this.paper
      .findElementViewsInArea(this.paper.getArea())
      .forEach((v: dia.CellView) => {
        v.unhighlight();
        v.removeTools();
      });
    this.paper
      .findLinkViewsInArea(this.paper.getArea())
      .forEach((v: dia.CellView) => {
        v.removeTools();
        v.unhighlight();
      });
  }

  private setScalingTool() {
    if (this.selectedElement != null) {
      this.selectedElement.removeTools();
      this.selectedElement.addTools(
        new dia.ToolsView({
          tools: [
            getScalingTool(
              this.selectedElement.model.attributes.size.height * 0.05,
            ),
            getRotationTool(
              this.selectedElement.model.attributes.size.height * 0.05,
            ),
          ],
        }),
      );
    }
  }

  private setRotationTool() {
    if (this.selectedElement != null) {
      this.selectedElement.removeTools();
      this.selectedElement.addTools(
        new dia.ToolsView({
          tools: [
            getRotationTool(
              this.selectedElement.model.attributes.size.height * 0.05,
            ),
          ],
        }),
      );
    }
  }
}
