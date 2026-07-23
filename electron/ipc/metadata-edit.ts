import { BrowserWindow, dialog, IpcMain } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { exiftool, Tags } from 'exiftool-vendored';
import { DataView, DataViewDetail } from '../models/dataview';
import { GlobalFunction } from '../util/global-function';
import { audioSupportedRead, audioSupportedReadWrite, extensionToMime, imageSupportedRead, imageSupportedReadWrite, videoSupportedRead, videoSupportedReadwrite } from '../constants';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

const globalFunc = new GlobalFunction();
export function metadataEdited(ipcMain: IpcMain, win?: BrowserWindow) {
  const data: DataView[] = [];

  ipcMain.handle('metadata:editedMetadata', async (_event, fileLists: string[], regexValue: string, dateFormat: string, tags: string[], preserveBackup: boolean = true) => {
    try {
      let regex: RegExp;
      try {
        regex = new RegExp(regexValue);
      } catch (regexError) {
        throw new Error(`Invalid regex pattern: ${regexError}`);
      }

      for (const file of fileLists) {
        try {
          if (fs.existsSync(file)) {
            const result = await exiftoolingMetadata(file, regex, dateFormat, tags, preserveBackup);
            if (result) {
              data.push(result);
              win?.webContents.send('metadata:progress', {
                done: false,
                success: true,
                status: 'success',
                file: path.basename(file),
                tags: result,
              });
            } else {
              win?.webContents.send('metadata:progress', {
                done: false,
                success: false,
                status: 'failed',
                file: path.basename(file),
                error: 'Format tanggal pada nama file tidak cocok dengan regex/pattern yang ditentukan.',
              });
            }
          } else {
            win?.webContents.send('metadata:progress', {
              done: false,
              success: false,
              status: 'failed',
              file: path.basename(file),
              error: 'File tidak ditemukan di direktori.',
            });
          }
        } catch (fileError: any) {
          console.error(`Error processing file ${file}:`, fileError);
          win?.webContents.send('metadata:progress', {
            done: false,
            success: false,
            status: 'failed',
            file: path.basename(file),
            error: fileError?.message || String(fileError),
          });
        }
      }
      win?.webContents.send('metadata:progress', { done: true });
      return undefined;
    } catch (error) {
      console.error('Error in metadata edit:', error);
      throw error;
    }
  });
}

async function exiftoolingMetadata(file: string, regex: RegExp, dateFormat: string, tagList: string[], preserveBackup: boolean = true): Promise<DataView | undefined> {
  let sourceTags: any;
  try {
    sourceTags = await exiftool.read(file);
  } catch (readError) {
    throw new Error(`Failed to read metadata from file: ${readError}`);
  }

  const dateStr = extractDateFromFilename(file, regex, dateFormat);
  if (!dateStr) {
    return undefined;
  }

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
    if (!readOnlyTags.has(tag)) {
      if (win32FileDateTags.has(tag)) {
        (win32DateTagsToWrite as any)[tag] = dateStr;
      } else {
        (tagsToWrite as any)[tag] = dateStr;
      }
    }
  }

  let targetTagsAfter: any;
  try {
    const baseWriteArgs = preserveBackup ? [] : ['-overwrite_original'];

    // Write regular metadata tags
    if (Object.keys(tagsToWrite).length > 0) {
      await exiftool.write(file, tagsToWrite, { writeArgs: baseWriteArgs });
      if (preserveBackup) {
        const backupFile = file + '_original';
        if (fs.existsSync(backupFile)) {
          const backupDir = path.join(path.dirname(file), 'original_files');
          if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
          }
          const destinationBackupPath = path.join(backupDir, path.basename(file));
          if (fs.existsSync(destinationBackupPath)) {
            fs.unlinkSync(destinationBackupPath);
          }
          fs.renameSync(backupFile, destinationBackupPath);
        }
      }
    }

    // Write FileCreateDate/FileModifyDate using Win32 API (Windows only)
    if (Object.keys(win32DateTagsToWrite).length > 0) {
      await exiftool.write(file, win32DateTagsToWrite, {
        writeArgs: [...baseWriteArgs, '-api', 'Win32API=1']
      });
      // Clean up any extra _original file from this second write
      if (preserveBackup) {
        const backupFile2 = file + '_original';
        if (fs.existsSync(backupFile2)) {
          fs.unlinkSync(backupFile2);
        }
      }
    }

    targetTagsAfter = await exiftool.read(file);
  } catch (writeError) {
    throw new Error(`Failed to write metadata to file: ${writeError}`);
  }

  let thumbnail = '';
  try {
    thumbnail = await globalFunc.getThumbnail(file);
  } catch (thumbnailError) {
    console.error('Error generating thumbnail:', thumbnailError);
  }

  return new DataView(
    new DataViewDetail(file, thumbnail, convertTags(sourceTags, tagList), []),
    new DataViewDetail(file, thumbnail, [], convertTags(targetTagsAfter, tagList))
  );
}

function convertTags(metadata: any, tags: string[]): any[] {
  const keys = [...tags];
  return keys.map(k => ({ name: k, value: metadata[k] }));
}

async function listTags(filePath: string) {
  const metadata = await exiftool.read(filePath);
  return Object.keys(metadata);
}

function extractDateFromFilename(fileName: string, dateRegex: RegExp, dateFormat: string): string | null {
  const cleanedRegex = dateRegex.source.replace(/^\^/, '').replace(/\$$/, '');
  const pattern = new RegExp(`(${cleanedRegex})`);
  const newFileName = path.basename(fileName, path.extname(fileName));
  const match = newFileName.match(pattern);

  const dateStr = match?.[1];
  if (!dateStr) return null;

  dayjs.extend(customParseFormat);
  const isValid = dayjs(dateStr, [dateFormat], true).isValid();
  const dayjsDatetime = dayjs(dateStr, [dateFormat], true)
  const dateValue = dayjsDatetime.format('YYYY:MM:DD HH:mm:ss');

  return isValid ? dateValue : null;
}
