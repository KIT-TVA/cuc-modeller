import { dia, linkTools, shapes, util } from "@joint/core";
import { BaseLink } from "./links/base-link";
import * as ShapeStyles from "./configs/shape-styles";
import { BehaviorSubject, from, Observable, Subject } from "rxjs";
import { getShapesNamespace } from "./graph-utils";
import Graph = dia.Graph;
import { setupPaperZoom, setupPaperPan } from "./tools/graph-pan-zoom";
import * as joint from "@joint/core";
import { AppState } from "../../../../state/app.state";
import { Store } from "@ngrx/store";
import { ToolService, ToolType } from "../../../../services/tool.service";
import { EventListener } from "./eventListener";
import { SelectionService } from "../../../../services/selectedElement.service";
import { FilterService } from "../../../../services/filter.service";
import { NodeModel } from "../../../../interfaces/model";
import { ElementView, LinkView } from "../../../../interfaces/view-model";
import { ZoomService } from "src/app/services/currentZoom.service";
import html2canvas from "html2canvas";
import { map } from "rxjs/operators";
import { filesystem } from "../../../../../api";
import { ModelStorageService } from "../../../../services/storage/model-storage.service";
import { NodeDelta } from "../../../../interfaces/delta-model";
import { changeModel } from "../../../../state/editor/editor.actions";

export class JointJsGraph {
  private readonly graph: dia.Graph;
  private readonly paper: dia.Paper;

  private newElementCreatedSubject = new Subject<null>();
  public newElementCreated = this.newElementCreatedSubject.asObservable();

  //public image: shapes.standard.Image = new joint.shapes.standard.Image();

  constructor(
    private store: Store<AppState>,
    private container: HTMLDivElement,
    public toolService: ToolService,
    private selectionService: SelectionService,
    private zoomService: ZoomService,
    public backgroundImage: shapes.standard.Image | undefined,
    private filterService: FilterService,
    private size: { width: string; height: string } = {
      width: "100%",
      height: "100%",
    },
  ) {
    this.graph = new Graph({}, { cellNamespace: getShapesNamespace() });

    this.paper = new dia.Paper({
      el: container,
      model: this.graph,
      cellViewNamespace: getShapesNamespace(),
      gridSize: 1,
      sorting: dia.Paper.sorting.APPROX,
      width: size.width,
      height: size.height,
      background: { color: "#B3B3B3" },
      highlighting: {
        default: {
          name: "mask",
          options: {
            attrs: {
              ...ShapeStyles.highlighterAttributes,
            },
          },
        },
      },
      linkPinning: false,
      interactive: {
        linkMove: true,
      },
      allowBlank: true,
      defaultConnectionPoint: { name: "boundary" },
      defaultLink: () => new BaseLink(),
      validateConnection: function (
        cellViewS,
        magnetS,
        cellViewT,
        magnetT,
        end,
        linkView,
      ) {
        return cellViewS !== cellViewT && magnetT != null;
      },
    });

    if (size.width !== "100%") {
      this.paper.el.style.position = "absolute";
    }

    this.selectionService.selectedElement$.subscribe((element) => {
      this.paper
        .findElementViewsInArea(this.paper.getArea())
        .forEach((v: dia.CellView) => {
          v.unhighlight();
          v.removeTools();
        });
      this.paper
        .findLinkViewsInArea(this.paper.getArea())
        .forEach((v: dia.CellView) => {
          if (v.hasTools()) {
            const nodeDeltaPosition = new NodeDelta({
              nodeID: v.model.id as string,
              key: "vertices",
              value: v.model.attributes.vertices,
            });
            this.store.dispatch(changeModel({ change: nodeDeltaPosition }));
          }
          v.removeTools();
          v.unhighlight();
        });
      element?.highlight();
    });

    this.setupGraph();
    new EventListener(
      this.graph,
      this.paper,
      this.store,
      this.toolService,
      this.newElementCreatedSubject,
      this.selectionService,
      this.filterService,
    );
  }

  public setFilter(categories: { [category: string]: string } | null) {
    if (categories !== null) {
      this.filterService.setFilter(categories);
    } else {
      this.filterService.clearFilter();
    }
  }

  public resetCells(cells: Array<any>) {
    let shownCells = cells;
    const filter = this.filterService.getFilter();
    if (filter !== null) {
      shownCells = cells.filter((element) => {
        return Object.keys(filter).every(
          (categoryKey) =>
            element.model.categories &&
            element.model.categories[categoryKey] === filter[categoryKey],
        );
      });
    }

    const cellsToRemove = this.graph
      .getCells()
      .filter((cell) => cell.attributes.background !== true);
    this.graph.removeCells(cellsToRemove);
    this.graph.addCells(shownCells);
    this.backgroundImage!.toBack();
  }

  public setBackgroundImage(image: shapes.standard.Image | undefined) {
    const cellsToRemove = this.graph
      .getCells()
      .filter((cell) => cell.attributes.background === true);
    if (image) {
      this.graph.removeCells(cellsToRemove);
      this.backgroundImage = image;
      this.graph.addCells([image]);
      this.backgroundImage.toBack();
      this.fitImageToPaper(this.paper, this.backgroundImage);
    }
  }

  private async setupGraph() {
    this.paper.svg.style.overflow = "hidden";
    this.paper.el.style.border = "1px solid #E5E5E5";

    setupPaperZoom(this.paper, this.zoomService);
    setupPaperPan(this.paper, 1920, 1080);

    if (this.backgroundImage) {
      this.graph.addCell(this.backgroundImage);
      this.backgroundImage.toBack();

      this.fitImageToPaper(this.paper, this.backgroundImage);
    }
  }

  private getImageDimensions(
    imageUrl: string,
  ): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
      };
      img.onerror = (err) => {
        reject(err);
      };
      img.src = imageUrl;
    });
  }

  public getElementFromView(
    element: ElementView<NodeModel> | LinkView<NodeModel>,
  ): dia.ElementView {
    return this.paper.findViewByModel(element) as dia.ElementView;
  }

  private fitImageToPaper(
    paper: joint.dia.Paper,
    image: joint.shapes.standard.Image,
  ): void {
    const paperWidth = paper.el.clientWidth;
    const paperHeight = paper.el.clientHeight;

    const imageWidth = image.get("size")!.width;
    const imageHeight = image.get("size")!.height;

    const scaleX = paperWidth / imageWidth;
    const scaleY = paperHeight / imageHeight;

    const scale = Math.min(scaleX, scaleY);

    const centerX = (paperWidth - imageWidth * scale) / 2;
    const centerY = (paperHeight - imageHeight * scale) / 2;

    paper.scale(scale, scale);
    paper.translate(centerX, centerY);
  }

  public changeZoom(zoomLevel: number) {
    const center = this.paper.clientToLocalPoint({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });

    this.paper.scaleUniformAtPoint(zoomLevel, center);
  }
}
