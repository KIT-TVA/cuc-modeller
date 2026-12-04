import { Injectable } from "@angular/core";

export enum ToolType {
  WFP = "wfp",
  FUNCTION = "function",
  CONNECTOR = "connector",
  CURSOR = "cursor",
}

@Injectable({
  providedIn: "root",
})
export class ToolService {
  tool: string = "cursor";

  setTool(tool: string) {
    this.tool = tool;
  }

  getTool(): string {
    return this.tool;
  }
}
