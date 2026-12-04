import { ModelContainer } from "./app/interfaces/model";

export interface FileSystemApi {
  saveFile(path: string, data: any, encoding?: string): Promise<void>;
  loadDirectoryData(path: string, encoding?: string): Promise<any[]>;
  loadFile(path: string, encoding?: string): Promise<any>;
  deleteFile(path: string): Promise<void>;
  deleteDir(path: string): Promise<void>;
  exportModel(modelId: string, path: string): Promise<boolean>;
  importModel(path: string): Promise<ModelContainer>;
}

export interface DialogApi {
  showSaveDialog(): Promise<string>;
  showOpenDialog(): Promise<string>;
}

export const filesystem: FileSystemApi = (window as any).api?.filesystem;
export const dialog: DialogApi = (window as any).api?.dialog;
