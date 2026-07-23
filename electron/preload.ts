import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  pickFolder: () => ipcRenderer.invoke('dialog:pick-folder'),
  pickMultipleFiles: () => ipcRenderer.invoke('dialog:pick-multiple-files'),
  getFilesFromFolder: (folderPath: string) => ipcRenderer.invoke('dialog:get-files-from-folder', folderPath),
  confirmOverwrite: (sourceExt: string, targetExt: string) =>
    ipcRenderer.invoke('dialog:confirmOverwrite', sourceExt, targetExt),
  transferMetadata: (source: string, target: string, tags: string[], fileType: string, preserveBackup: boolean = true) =>
    ipcRenderer.invoke('metadata:transferMetadata', source, target, tags, fileType, preserveBackup),
  editedMetadata: (fileLists: string[], regexValue: string, dateFormat: string, tags: string[], preserveBackup: boolean = true) =>
    ipcRenderer.invoke('metadata:editedMetadata', fileLists, regexValue, dateFormat, tags, preserveBackup),
  onMetadataProgress: (callback: (data: any) => void) =>
    ipcRenderer.on('metadata:progress', (_event, data) => callback(data)),
  loadVideoFile: async (path: string): Promise<Uint8Array> => {
      return await ipcRenderer.invoke('load-video-file', path);
    }
});
