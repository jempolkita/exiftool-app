import { BrowserWindow, dialog, IpcMain } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { exiftool, Tags } from 'exiftool-vendored';
import { DataView, DataViewDetail } from '../models/dataview';
import { GlobalFunction } from '../util/global-function';
import { audioSupportedRead, audioSupportedReadWrite, extensionToMime, imageSupportedRead, imageSupportedReadWrite, videoSupportedRead, videoSupportedReadwrite } from '../constants';

const globalFunc = new GlobalFunction();
export function metadataTransfer(ipcMain: IpcMain, win?: BrowserWindow) {
  ipcMain.handle('metadata:transferMetadata', async (_event, source: string, target: string, tags: string[], fileType: string, preserveBackup: boolean = true) => {
    try {
      if (!fs.existsSync(source)) {
        throw new Error(`Source folder does not exist: ${source}`);
      }
      if (!fs.existsSync(target)) {
        throw new Error(`Target folder does not exist: ${target}`);
      }

      let extensions: string[] = [];
      if (fileType === 'image') {
        extensions = imageSupportedRead.concat(imageSupportedReadWrite);
      } else if (fileType === 'audio') {
        extensions = audioSupportedRead.concat(audioSupportedReadWrite);
      } else {
        extensions = videoSupportedRead.concat(videoSupportedReadwrite);
      }
      const files = fs.readdirSync(source).filter(f => extensions.includes(path.extname(f).toLowerCase()));
      const data: DataView[] = [];

      for (const file of files) {
        const sourcePath = path.join(source, file);
        const baseName = path.basename(file, path.extname(file));
        let targetPathFound = false;

        try {
          for (const ext of extensions) {
            const targetPath = path.join(target, baseName + ext);
            if (fs.existsSync(targetPath)) {
              targetPathFound = true;
              const sameExt = path.extname(sourcePath).toLowerCase() === path.extname(targetPath).toLowerCase();
              let allow = sameExt;

              if (!sameExt && win) {
                const confirmId = await dialog.showMessageBox(win, {
                  type: 'question',
                  buttons: ['Ya', 'Tidak'],
                  defaultId: 0,
                  title: 'Konfirmasi',
                  message: `File ditemukan dengan ekstensi berbeda.\n\nSumber: ${path.basename(sourcePath)}\nTujuan: ${path.basename(targetPath)}\n\nLanjutkan?`,
                });
                allow = confirmId.response === 0;
              }

              if (allow) {
                const result = await importMetadata(sourcePath, targetPath, tags, preserveBackup);
                data.push(result);

                win?.webContents.send('metadata:progress', {
                  done: false,
                  success: true,
                  status: 'success',
                  file: path.basename(sourcePath),
                  targetFile: path.basename(targetPath),
                  tags: result,
                });
              } else {
                win?.webContents.send('metadata:progress', {
                  done: false,
                  success: false,
                  status: 'failed',
                  file: path.basename(sourcePath),
                  targetFile: path.basename(targetPath),
                  error: 'Transfer dibatalkan oleh pengguna (ekstensi berbeda tidak diizinkan).',
                });
              }
              break;
            }
          }

          if (!targetPathFound) {
            win?.webContents.send('metadata:progress', {
              done: false,
              success: false,
              status: 'failed',
              file: path.basename(sourcePath),
              error: `File pasangan tidak ditemukan di folder tujuan (${target}).`,
            });
          }
        } catch (fileError: any) {
          console.error(`Error processing file ${file}:`, fileError);
          win?.webContents.send('metadata:progress', {
            done: false,
            success: false,
            status: 'failed',
            file: path.basename(sourcePath),
            error: fileError?.message || String(fileError),
          });
        }
      }

      win?.webContents.send('metadata:progress', { done: true });
      return data;
    } catch (error) {
      console.error('Error in metadata transfer:', error);
      throw error;
    }
  });
}

async function importMetadata(source: string, target: string, tagList: string[], preserveBackup: boolean = true): Promise<DataView> {
  let sourceTags: any;
  let targetTagsBefore: any;
  let targetTagsAfter: any;

  try {
    sourceTags = await exiftool.read(source);
    targetTagsBefore = await exiftool.read(target);
  } catch (readError) {
    throw new Error(`Failed to read metadata from files: ${readError}`);
  }

  // Tags that are truly read-only (reported by ExifTool, cannot be written)
  const readOnlyTags = new Set([
    'FileName', 'FileType', 'FileSize', 'Directory', 'MIMEType',
    'Duration', 'VideoFrameRate', 'VideoCodec', 'AudioCodec',
    'AvgBitrate', 'VideoSize', 'AudioChannels', 'AudioSampleRate',
    'ImageSize', 'DisplayAspectRatio', 'Rotation',
    'ImageWidth', 'ImageHeight',
    'BitRate', 'SampleRate', 'ChannelMode', 'BitsPerSample', 'Codec'
  ]);

  // On Windows, FileCreateDate and FileModifyDate require -api Win32API=1
  const win32FileDateTags = new Set(['FileCreateDate', 'FileModifyDate']);

  const tagsToWrite: Partial<Tags> = {};
  const win32DateTagsToWrite: Partial<Tags> = {};

  for (const tag of tagList) {
    if (!readOnlyTags.has(tag) && (sourceTags as any)[tag] !== undefined) {
      if (win32FileDateTags.has(tag)) {
        (win32DateTagsToWrite as any)[tag] = (sourceTags as any)[tag];
      } else {
        (tagsToWrite as any)[tag] = (sourceTags as any)[tag];
      }
    }
  }

  try {
    const baseWriteArgs = preserveBackup ? [] : ['-overwrite_original'];

    // Write regular metadata tags
    if (Object.keys(tagsToWrite).length > 0) {
      await exiftool.write(target, tagsToWrite, { writeArgs: baseWriteArgs });
      if (preserveBackup) {
        const backupFile = target + '_original';
        if (fs.existsSync(backupFile)) {
          const backupDir = path.join(path.dirname(target), 'original_files');
          if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
          }
          const destinationBackupPath = path.join(backupDir, path.basename(target));
          if (fs.existsSync(destinationBackupPath)) {
            fs.unlinkSync(destinationBackupPath);
          }
          fs.renameSync(backupFile, destinationBackupPath);
        }
      }
    }

    // Write FileCreateDate/FileModifyDate using Win32 API (Windows only)
    if (Object.keys(win32DateTagsToWrite).length > 0) {
      await exiftool.write(target, win32DateTagsToWrite, {
        writeArgs: [...baseWriteArgs, '-api', 'Win32API=1']
      });
      // Clean up any extra _original file from this second write
      if (preserveBackup) {
        const backupFile2 = target + '_original';
        if (fs.existsSync(backupFile2)) {
          fs.unlinkSync(backupFile2);
        }
      }
    }

    targetTagsAfter = await exiftool.read(target);
  } catch (writeError) {
    throw new Error(`Failed to write metadata to file: ${writeError}`);
  }

  let sourceThumbnail = '';
  let targetThumbnail = '';
  try {
    sourceThumbnail = await globalFunc.getThumbnail(source);
    targetThumbnail = await globalFunc.getThumbnail(target);
  } catch (thumbnailError) {
    console.error('Error generating thumbnails:', thumbnailError);
  }

  return new DataView(
    new DataViewDetail(source, sourceThumbnail, convertTags(sourceTags, tagList), []),
    new DataViewDetail(target, targetThumbnail, convertTags(targetTagsBefore, tagList), convertTags(targetTagsAfter, tagList))
  );
}

function convertTags(metadata: any, tags: string[]): any[] {
  const keys = [...tags];
  return keys.map(k => ({ name: k, value: metadata[k] }));
}