import { dialog, IpcMain } from 'electron';
import { readFile } from 'fs/promises';
import { extensionToMime, supportedFileTypes } from '../constants';

export function folderPicker(ipcMain: IpcMain) {
  // Dialog: Folder picker
  ipcMain.handle('dialog:pick-folder', async () => {
    const result = await dialog.showOpenDialog({ properties: ['openDirectory'] });
    return result.canceled ? null : result.filePaths[0];
  });

  ipcMain.handle('dialog:pick-multiple-files', async () => {
    const result = await dialog.showOpenDialog({
      title: 'Select Files',
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Media Files', extensions: supportedFileTypes }, // optional
      ],
    });

    return result.canceled ? [] : result.filePaths;
  });

  // Scan folder files recursively or flat
  ipcMain.handle('dialog:get-files-from-folder', async (_event, folderPath: string) => {
    try {
      const fs = require('fs');
      const path = require('path');
      if (!folderPath || !fs.existsSync(folderPath)) return [];
      
      const stats = fs.statSync(folderPath);
      if (!stats.isDirectory()) return [folderPath];

      const entries = fs.readdirSync(folderPath, { withFileTypes: true });
      const filePaths: string[] = [];

      for (const entry of entries) {
        if (entry.isFile()) {
          const ext = path.extname(entry.name).toLowerCase().replace('.', '');
          if (supportedFileTypes.includes(ext)) {
            filePaths.push(path.join(folderPath, entry.name));
          }
        }
      }
      return filePaths;
    } catch (err) {
      console.error('Error scanning folder files:', err);
      return [];
    }
  });

  // Load video file
  ipcMain.handle('load-video-file', async (_event, path: string) => {
    try {
      const buffer = await readFile(path); // baca sebagai Buffer
      return new Uint8Array(buffer); // kirim sebagai Uint8Array
    } catch (err) {
      console.error('Error loading video:', err);
      return null;
    }
  });
}