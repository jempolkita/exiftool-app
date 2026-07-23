import { BrowserWindow, dialog, IpcMain } from 'electron';


export function interaction(ipcMain: IpcMain, win?: BrowserWindow) {

  // Dialog: Confirm overwrite (from preload)
  ipcMain.handle('dialog:confirmOverwrite', async (_event, sourceExt, targetExt) => {
    const result = await dialog.showMessageBox({
      type: 'question',
      buttons: ['Ya', 'Tidak'],
      defaultId: 0,
      title: 'Konfirmasi',
      message: `File ditemukan dengan ekstensi berbeda.\n\nSumber: ${sourceExt}\nTujuan: ${targetExt}\n\nLanjutkan?`,
    });
    return result.response === 0;
  });
}