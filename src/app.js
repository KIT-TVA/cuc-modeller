const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const url = require("url");
const path = require("path");
const fs = require("fs");
const AdmZip = require("adm-zip");
const fsPromises = fs.promises; // Using the promise API

if (!app.isPackaged) {
  require("electron-reload")(path.join(__dirname, "../dist"), {
    electron: path.join(__dirname, "../node_modules/.bin/electron"),
    hardResetMethod: "exit",
  });
}

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      preload: path.join(__dirname, "./preload.js"),
    },
  });

  loadApp();

  mainWindow.on("closed", function () {
    mainWindow = null;
  });

  mainWindow.webContents.on("did-fail-load", () => {
    loadApp();
  });
}

const loadApp = () => {
  const filePath = path.join(__dirname, "../dist/index.html");
  mainWindow.loadURL(
    url.format({
      pathname: filePath,
      protocol: "file:",
      slashes: true,
    }),
  );
};

app.on("ready", createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
app.on("activate", () => {
  if (mainWindow === null) createWindow();
});

// When the app is ready, set up our IPC handlers:
app.whenReady().then(() => {
  // Ensure the base directory exists.
  const modelsDir = path.join(app.getPath("appData"), "cnc2Data/models/");
  fsPromises.mkdir(modelsDir, { recursive: true }).catch(console.error);

  ipcMain.handle("save-file", async (_, path_param, data, encoding) => {
    const fullPath = path.join(app.getPath("appData"), path_param);
    const directory = path.dirname(fullPath);
    await fsPromises.mkdir(directory, { recursive: true });

    console.log("Data:", data);
    console.log("Data JSON:", JSON.stringify(data));
    console.log("Type of data:", typeof data);

    if (encoding === "json") {
      const jsonString = JSON.stringify(data, null, 2);
      await fsPromises.writeFile(fullPath, jsonString, { encoding: "utf8" });
      return;
    }

    if (encoding && typeof data === "string") {
      await fsPromises.writeFile(fullPath, data, { encoding });
      return;
    }

    let buffer;
    if (Buffer.isBuffer(data)) {
      buffer = data;
    } else if (data instanceof ArrayBuffer) {
      buffer = Buffer.from(data);
    } else if (typeof data === "string") {
      // Assume it's a base64 encoded string if no encoding was specified.
      buffer = Buffer.from(data, "base64");
    } else {
      throw new Error("Unsupported data type for saving file.");
    }
    await fsPromises.writeFile(fullPath, buffer);
  });

  ipcMain.handle("load-file", async (_, path_param, encoding) => {
    const filePath = path.join(app.getPath("appData"), path_param);
    console.log("Loading file from:", filePath);
    try {
      await fsPromises.access(filePath, fs.constants.F_OK);
    } catch (err) {
      throw new Error("File not found: " + filePath);
    }
    return encoding
      ? await fsPromises.readFile(filePath, { encoding })
      : await fsPromises.readFile(filePath);
  });

  ipcMain.handle("load-dir-data", async (_, path_param, encoding) => {
    const dirPath = path.join(app.getPath("appData"), path_param);
    try {
      await fsPromises.access(dirPath, fs.constants.F_OK);
    } catch (err) {
      throw new Error("Directory not found: " + dirPath);
    }
    const stat = await fsPromises.stat(dirPath);
    if (!stat.isDirectory()) {
      throw new Error("Not a directory: " + dirPath);
    }
    const entries = await fsPromises.readdir(dirPath);
    const results = [];
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry);
      const entryStat = await fsPromises.stat(fullPath);
      if (entryStat.isFile()) {
        const content = encoding
          ? await fsPromises.readFile(fullPath, { encoding })
          : await fsPromises.readFile(fullPath);
        results.push(content);
      }
    }
    return results;
  });

  ipcMain.handle("delete-dir", async (_, path_param) => {
    const dirPath = path.join(app.getPath("appData"), path_param);
    try {
      await fsPromises.access(dirPath, fs.constants.F_OK);
    } catch (err) {
      throw new Error("Directory not found: " + dirPath);
    }
    const stat = await fsPromises.stat(dirPath);
    if (!stat.isDirectory()) {
      throw new Error("Not a directory: " + dirPath);
    }
    await fsPromises.rm(dirPath, { recursive: true, force: true });
  });

  ipcMain.handle("delete-file", async (_, path_param) => {
    const filePath = path.join(app.getPath("appData"), path_param);
    try {
      await fsPromises.access(filePath, fs.constants.F_OK);
    } catch (err) {
      throw new Error("File not found: " + filePath);
    }
    await fsPromises.unlink(filePath);
  });

  ipcMain.handle("show-save-dialog", async (_) => {
    const result = await dialog.showSaveDialog({
      defaultPath: path.join(app.getPath("documents"), "model.cnc2"),
    });
    return result.filePath;
  });

  ipcMain.handle("show-open-dialog", async (_) => {
    const result = await dialog.showOpenDialog({ properties: ["openFile"] });
    return result.filePaths[0] ?? null;
  });

  ipcMain.handle("export-model", async (_, id, path_param) => {
    const archive = new AdmZip();

    try {
      archive.addLocalFile(`${modelsDir}${id}MODEL`);
      archive.addLocalFolder(`${modelsDir}${id}`, `${id}`);
      archive.writeZip(path_param);
    } catch (err) {
      console.error("Error in exportModel:", err);
      return false;
    }

    return true;
  });

  ipcMain.handle("import-model", async (_, path_param) => {
    const archive = new AdmZip(path_param);

    try {
      console.log("Extracting to:", modelsDir);
      archive.extractAllTo(modelsDir, true);
    } catch (err) {
      console.error("Error in importModel:", err);
      return false;
    }

    return true;
  });
});
