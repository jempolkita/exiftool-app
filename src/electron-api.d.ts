export {};

declare global {
  interface Window {
    electronAPI: {
      pickFolder: () => Promise<string | null>;
      pickMultipleFiles: () => Promise<string[]>;
      getFilesFromFolder: (folderPath: string) => Promise<string[]>;
      onMetadataProgress: (callback: (data: any) => void) => void;
      loadVideoFile: (path: string) => Promise<Uint8Array>;
      editedMetadata: (fileLists: string[], regexValue: string, dateFormat: string, tags: string[], preserveBackup: boolean) => Promise<any>;
      transferMetadata: (source: string, target: string, tags: string[], fileType: string, preserveBackup: boolean) => Promise<any>;
    };
  }
}