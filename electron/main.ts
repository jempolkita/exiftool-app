import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { folderPicker } from './ipc/picker';
import { metadataTransfer } from './ipc/metadata-transfer';
import { metadataEdited } from './ipc/metadata-edit';
import { interaction } from './ipc/interaction';

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1024,
    height: 768,
    webPreferences: {
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  if (app.isPackaged) {
    // Production: load from bundled dist folder inside asar
    await win.loadFile(path.join(__dirname, '../exiftool-app/browser/index.html'));
  } else {
    // Development: load from Angular dev server
    await win.loadURL('http://localhost:4200');
  }

  // Register all IPC handlers and pass mainWindow if needed
  folderPicker(ipcMain);
  metadataTransfer(ipcMain, win);
  metadataEdited(ipcMain, win);
  interaction(ipcMain, win);
});