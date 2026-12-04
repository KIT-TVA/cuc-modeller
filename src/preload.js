const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  filesystem: {
    saveFile: (path, data, encoding) =>
      ipcRenderer.invoke("save-file", path, data, encoding),
    deleteFile: (path) => ipcRenderer.invoke("delete-file", path),
    deleteDir: (path) => ipcRenderer.invoke("delete-dir", path),
    loadDirectoryData: (path, encoding) =>
      ipcRenderer.invoke("load-dir-data", path, encoding),
    loadFile: (path, encoding) =>
      ipcRenderer.invoke("load-file", path, encoding),
    exportModel(path, modelId) {
      return ipcRenderer.invoke("export-model", path, modelId);
    },
    importModel(path) {
      return ipcRenderer.invoke("import-model", path);
    },
  },
  dialog: {
    showSaveDialog: () => ipcRenderer.invoke("show-save-dialog"),
    showOpenDialog: () => ipcRenderer.invoke("show-open-dialog"),
  },
});

contextBridge.exposeInMainWorld("versions", {
  node: () => process.versions.node,
  chrome: () => process.versions.chrome,
  electron: () => process.versions.electron,
});
