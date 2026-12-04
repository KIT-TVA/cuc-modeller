import { Injectable } from "@angular/core";
import { jsPDF } from "jspdf";
import {
  Connector,
  ContactPairing,
  FunctionSeparation,
  LeadSupportStructure,
  Model,
  ModelContainer,
  NodeModel,
  NodeTypes,
  View,
} from "../interfaces/model";
import autoTable from "jspdf-autotable";
import { IpekLogo, LSSIcon } from "../../assets/pdfIcons/PDFIconBase64Repo";
import { CONNECTOR_SVG } from "../core/modules/editor/edit-model/shapes/svgs/connector";
import { FC_SEP } from "../core/modules/editor/edit-model/shapes/svgs/function-separation";
import { WP_SVG } from "../core/modules/editor/edit-model/shapes/svgs/wp";

@Injectable({
  providedIn: "root",
})
export class PdfExportService {
  constructor() {}

  async generatePdf(
    modelContainer: ModelContainer,
    renderedViews: {
      viewId: string;
      fileBuffer: HTMLCanvasElement;
    }[],
  ): Promise<void> {
    try {
      const pdf = new jsPDF();
      console.log("Starting PDF generation...");

      this.addTitlePage(pdf, modelContainer.model);

      for (const sequence of modelContainer.model.sequenceElements) {
        const sequenceIndex =
          modelContainer.model.sequenceElements.indexOf(sequence);
        console.log(`Processing sequence ${sequenceIndex + 1}`);
        for (const view of sequence.views) {
          const viewImage = renderedViews.filter(
            (renderedView) => renderedView.viewId === view.id,
          )[0];
          const viewIndex = sequence.views.indexOf(view);
          await this.addViewSection(
            pdf,
            view,
            viewImage.fileBuffer,
            sequenceIndex,
            viewIndex,
            modelContainer,
          );
        }
      }

      const filename = `${modelContainer.model.name}-report.pdf`;
      console.log(`Saving PDF as: ${filename}`);
      pdf.save(filename);

      console.log("PDF generation complete.");
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  }

  private addTitlePage(pdf: jsPDF, model: Model): void {
    console.log("Adding title page...");
    pdf.setFontSize(22);
    pdf.addImage(IpekLogo, "PNG", 10, 15, 80, 20);

    pdf.text("Modell Report", 10, 90);
    pdf.setFontSize(16);
    pdf.text(`Modell Name: ${model.name}`, 10, 100);

    const creationDate = new Date().toLocaleDateString();
    pdf.text(`Erstellt am: ${creationDate}`, 10, 110);
  }

  private async addViewSection(
    pdf: jsPDF,
    view: View,
    viewImage: HTMLCanvasElement,
    sequenceIndex: number,
    viewIndex: number,
    modelContainer: ModelContainer,
  ): Promise<void> {
    console.log(
      `Adding view section: Sequence ${sequenceIndex + 1}, View ${
        viewIndex + 1
      }`,
    );
    pdf.addPage();
    pdf.setFontSize(14);
    pdf.text(`View ${viewIndex + 1} (Sequence ${sequenceIndex + 1})`, 10, 10);

    if (viewImage) {
      const pageWidth = pdf.internal.pageSize.getWidth() - 20;
      const imageHeight = pageWidth / 1.7;
      pdf.addImage(viewImage, "JPEG", 10, 20, pageWidth, imageHeight);
    }

    const tablesConfig = [
      {
        title: "Konnektoren",
        elements: view.connectors,
        type: NodeTypes.CONNECTOR,
      },
      {
        title: "Wirkflächen-Paare",
        elements: view.contactPairings,
        type: NodeTypes.CONTACT_PAIRING,
      },
      {
        title: "Funktionsabtrennung",
        elements: view.functionSeparations,
        type: NodeTypes.FUNCTION_SEPARATION,
      },
      {
        title: "Leitstützstruktur",
        elements: view.leadSupportStructures,
        type: NodeTypes.LEAD_SUPPORT_STRUCTURE,
      },
    ];

    for (const config of tablesConfig) {
      await this.addTable(
        pdf,
        config.title,
        config.elements,
        config.type,
        modelContainer,
        view,
      );
    }
  }

  private async addTable(
    pdf: jsPDF,
    title: string,
    elementIds: string[],
    type: NodeTypes,
    modelContainer: ModelContainer,
    view: View,
  ): Promise<void> {
    if (!elementIds || elementIds.length === 0) return;

    let headStyles: any = {}; // Variable for header styling
    let localImage = "";
    try {
      switch (type) {
        case NodeTypes.CONNECTOR:
          localImage = await this.convertSvgToPng(CONNECTOR_SVG, 20, 20);
          headStyles = { fillColor: [18, 148, 130] };

          break;
        case NodeTypes.FUNCTION_SEPARATION:
          localImage = await this.convertSvgToPng(FC_SEP, 20, 20);
          headStyles = { fillColor: [18, 100, 148] };

          break;
        case NodeTypes.CONTACT_PAIRING:
          localImage = await this.convertSvgToPng(WP_SVG, 20, 20);
          headStyles = { fillColor: [199, 81, 91] };

          break;
        case NodeTypes.LEAD_SUPPORT_STRUCTURE:
          localImage = LSSIcon;
          headStyles = { fillColor: [255, 204, 0] };

          break;
      }
    } catch (error) {
      console.error(error);
    }
    switch (type) {
      case NodeTypes.CONNECTOR:
        this.createBasicTable(
          pdf,
          modelContainer,
          elementIds,
          headStyles,
          localImage,
          title,
          this.getCategories(
            view.connectors,
            NodeTypes.CONNECTOR,
            modelContainer,
          ),
          ["Kategorien", "Connector", "Connector", "Connector", "Connector"],
        );
        break;
      case NodeTypes.CONTACT_PAIRING:
        this.createBasicTable(
          pdf,
          modelContainer,
          elementIds,
          headStyles,
          localImage,
          title,
          this.getCategories(
            view.contactPairings,
            NodeTypes.CONTACT_PAIRING,
            modelContainer,
          ),
          [
            "Kategorien",
            "Wirkflächenpaar",
            "Wirkflächenpaar",
            "Wirkflächenpaar",
            "Wirkflächenpaar",
          ],
        );
        break;
      case NodeTypes.FUNCTION_SEPARATION:
        this.createFunctionSeparationTable(
          pdf,
          modelContainer,
          elementIds,
          headStyles,
          localImage,
          title,
          this.getCategories(
            view.leadSupportStructures,
            NodeTypes.LEAD_SUPPORT_STRUCTURE,
            modelContainer,
          ),
          view,
        );
        break;

      case NodeTypes.LEAD_SUPPORT_STRUCTURE:
        this.createLSSTable(
          pdf,
          modelContainer,
          elementIds,
          headStyles,
          localImage,
          title,
          this.getCategories(
            view.leadSupportStructures,
            NodeTypes.LEAD_SUPPORT_STRUCTURE,
            modelContainer,
          ),
        );
        break;

      default:
        return;
    }
  }

  private getCategories(
    items: any[],
    nodeType: NodeTypes,
    modelContainer: ModelContainer,
  ): Set<string> {
    const allCategories = new Set<string>();
    for (const item of items) {
      const tmpID = modelContainer.entityStoreManager.getViewModel(
        item,
        nodeType,
      )?.model;
      const categories =
        modelContainer.entityStoreManager.get(tmpID || "")?.categories ?? {};
      Object.keys(categories).forEach((category) => {
        allCategories.add(category);
      });
    }
    return allCategories;
  }

  private createBasicTable(
    pdf: jsPDF,
    modelContainer: ModelContainer,
    elementIds: string[],
    headStyles: any, // Variable for header styling
    localImage: string,
    title: string,
    allCategories: Set<string>,
    header: string[],
  ) {
    pdf.addPage(); // Start with a new page

    const elements = elementIds.map((id) => {
      let viewID = modelContainer.entityStoreManager.getViewModel(id)?.model;
      return modelContainer.entityStoreManager.get(viewID || "") as
        | Connector
        | ContactPairing
        | undefined;
    });

    const itemChunks = this.chunkArray(elements, 4); // Split elements into chunks of 4

    let headers: string[][] = [];
    let rowGroups: string[][][] = [];

    for (const chunk of itemChunks) {
      let rows: string[][] = [];
      let tableHeader = [...header]; // Copy header for each table instance

      let topRow: string[] = ["Name"];
      for (const item of chunk) {
        topRow.push(item?.name ?? "");
      }
      let index = 4 - chunk.length;
      for (let i = 0; i < index; i++) {
        topRow.push("");
      }
      rows.push(topRow);

      let descriptionRow: string[] = ["Beschreibung"];
      for (const item of chunk) {
        descriptionRow.push(item?.description ?? "");
      }
      for (let i = 0; i < index; i++) {
        descriptionRow.push("");
      }
      rows.push(descriptionRow);

      for (const category of allCategories) {
        const row: string[] = [category];
        for (const item of chunk) {
          row.push(item?.categories[category] || "");
        }
        rows.push(row);
      }

      // **Store headers and row data for batch rendering**
      headers.push(tableHeader);
      rowGroups.push(rows);
    }

    // **Pass collected tables to createTables for optimized rendering**
    this.createTables(pdf, headers, rowGroups, headStyles, localImage, title);
  }

  private createLSSTable(
    pdf: jsPDF,
    modelContainer: ModelContainer,
    elementIds: string[],
    headStyles: any, // Variable for header styling
    localImage: string,
    title: string,
    allCategories: Set<string>,
  ) {
    pdf.addPage(); // Initialize first page

    const elements = elementIds.map((id) => {
      let viewID = modelContainer.entityStoreManager.getViewModel(id)?.model;
      return modelContainer.entityStoreManager.get(viewID || "") as
        | LeadSupportStructure
        | undefined;
    });

    let headers: string[][] = [];
    let rowGroups: string[][][] = [];

    for (const item of elements) {
      let header = ["Kategorien", "Links", "Leitstützstruktur", "Rechts"];
      let rows: string[][] = [];

      let viewID1 = modelContainer.entityStoreManager.getViewModel(
        item?.edge1 ?? "",
      )?.model;
      let edge1 = modelContainer.entityStoreManager.get(viewID1 || "") as
        | NodeModel
        | undefined;

      let viewID2 = modelContainer.entityStoreManager.getViewModel(
        item?.edge2 ?? "",
      )?.model;
      let edge2 = modelContainer.entityStoreManager.get(viewID2 || "") as
        | NodeModel
        | undefined;

      let items = [edge1, item, edge2];

      let topRow: string[] = ["Name"];
      for (const item1 of items) {
        topRow.push(item1?.name || "");
      }
      rows.push(topRow);

      let descriptionRow: string[] = ["Beschreibung"];
      for (const item1 of items) {
        descriptionRow.push(item1?.description || "");
      }
      rows.push(descriptionRow);

      for (const category of allCategories) {
        const row: string[] = [category];
        for (let item of items) {
          row.push(item?.categories[category] || "");
        }
        rows.push(row);
      }

      // **Store the headers and row data for batch rendering**
      headers.push(header);
      rowGroups.push(rows);
    }

    // **Pass collected tables to createTables for optimized rendering**
    this.createTables(pdf, headers, rowGroups, headStyles, localImage, title);
  }

  private createFunctionSeparationTable(
    pdf: jsPDF,
    modelContainer: ModelContainer,
    elementIds: string[],
    headStyles: any, // Variable for header styling
    localImage: string,
    title: string,
    allCategories: Set<string>,
    view: View,
  ) {
    pdf.addPage(); // Initialize first page

    const elements = elementIds.map((id) => {
      let viewID = modelContainer.entityStoreManager.getViewModel(id)?.model;
      return modelContainer.entityStoreManager.get(viewID || "") as
        | FunctionSeparation
        | undefined;
    });

    let headers: string[][] = [];
    let rowGroups: string[][][] = [];

    for (const item of elements) {
      let header = ["Kategorien", "Links", "Funktionsabtrennung", "Rechts"];
      let rows: string[][] = [];

      let items = [];
      items[1] = item;

      for (const lss of view.leadSupportStructures) {
        let viewID = modelContainer.entityStoreManager.getViewModel(lss)?.model;
        let elem = modelContainer.entityStoreManager.get(viewID || "") as
          | LeadSupportStructure
          | undefined;
        if (elem?.edge1 == item?.id) {
          items[0] = elem;
        }
        if (elem?.edge1 == item?.id) {
          items[2] = elem;
        }
      }

      let topRow: string[] = ["Name"];
      for (const item1 of items) {
        topRow.push(item1?.name || "");
      }
      rows.push(topRow);

      let descriptionRow: string[] = ["Beschreibung"];
      for (const item1 of items) {
        descriptionRow.push(item1?.description || "");
      }
      rows.push(descriptionRow);

      for (const category of allCategories) {
        const row: string[] = [category];
        for (let item of items) {
          if (!item) {
            row.push("");
          } else {
            row.push(item.categories[category] || "");
          }
        }
        rows.push(row);
      }

      // **Store the headers and row data for batch rendering**
      headers.push(header);
      rowGroups.push(rows);
    }

    // **Pass collected tables to createTables**
    this.createTables(pdf, headers, rowGroups, headStyles, localImage, title);
  }

  private createTables(
    pdf: jsPDF,
    headers: string[][], // Array of headers for multiple tables
    rowGroups: string[][][], // Array of row groups corresponding to each header
    headStyles: any, // Header styling
    localImage: string,
    title: string,
  ) {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text(title, 10, 10);

    // Page properties
    const pageHeight = pdf.internal.pageSize.getHeight();
    let currentY = 50; // Initial Y position for tables

    pdf.addImage(IpekLogo, "PNG", 10, 15, 60, 15);
    pdf.addImage(localImage, "PNG", 80, 15, 15, 15);

    headers.forEach((header, index) => {
      const rows = rowGroups[index];

      // Estimate table height dynamically (based on rows and line height)
      const estimatedTableHeight = rows.length * 10 + 20; // Approximation

      // Check if we need a new page
      if (currentY + estimatedTableHeight > pageHeight - 20) {
        pdf.addPage();
        currentY = 20; // Reset Y position for new page
      }

      // Draw table
      autoTable(pdf, {
        head: [header],
        body: rows,
        startY: currentY,
        headStyles: headStyles,
        styles: {
          font: "helvetica",
          fontSize: 10,
          lineWidth: 0.1,
          lineColor: [255, 255, 255],
        },
        margin: { top: 10, left: 10, right: 10 },
        bodyStyles: { lineWidth: 0.1, lineColor: [0, 0, 0] },
        tableLineColor: [0, 0, 0],
        tableLineWidth: 0.1,
      });

      // Update current Y position after table is rendered
      currentY += estimatedTableHeight + 10;
    });
  }

  private convertSvgToPng(
    svgString: string,
    width: number,
    height: number,
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        return reject(new Error("Could not get canvas context"));
      }

      const img = new Image();
      img.crossOrigin = "anonymous"; // Set crossOrigin for safety

      img.onload = () => {
        try {
          ctx.drawImage(img, 0, 0, width, height);
          // Revoke the object URL to free up memory
          URL.revokeObjectURL(img.src);
          const pngDataUrl = canvas.toDataURL("image/png");
          resolve(pngDataUrl);
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = (err) => {
        console.error("Image failed1d to load:", err);
        reject(err);
      };

      // Create a blob URL from the SVG string
      const svgBlob = new Blob([svgString], {
        type: "image/svg+xml;charset=utf-8",
      });
      img.src = URL.createObjectURL(svgBlob);
    });
  }

  // Helper method to split an array into chunks of a given size.
  private chunkArray<T>(arr: T[], chunkSize: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      chunks.push(arr.slice(i, i + chunkSize));
    }
    return chunks;
  }
}
