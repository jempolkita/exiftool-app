import { app } from 'electron';
import ffmpeg from 'fluent-ffmpeg';
import * as path from 'path';
import * as fs from 'fs';

export function runFfmpeg(): typeof ffmpeg {
  const ffmpegPath = getFfmpegAbsolutePath();
  ffmpeg.setFfmpegPath(ffmpegPath);
  return ffmpeg;
}

function getFfmpegAbsolutePath(): string {
  const isProd = app.isPackaged;
  const exeName = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';

  let basePath = '';
  if (isProd) {
    basePath = path.join(process.resourcesPath, 'app.asar.unpacked', 'node_modules', 'ffmpeg-static');
  } else {
    // Walk up the directory tree starting from app.getAppPath() to find node_modules/ffmpeg-static
    let currentPath = app.getAppPath();
    while (currentPath) {
      const candidatePath = path.join(currentPath, 'node_modules', 'ffmpeg-static');
      if (fs.existsSync(path.join(candidatePath, exeName))) {
        basePath = candidatePath;
        break;
      }
      const parent = path.dirname(currentPath);
      if (parent === currentPath) {
        break; // Reached drive root
      }
      currentPath = parent;
    }

    if (!basePath) {
      // Fallback
      basePath = path.join(app.getAppPath(), '..', '..', 'node_modules', 'ffmpeg-static');
    }
  }

  const fullPath = path.join(basePath, exeName);

  if (!fs.existsSync(fullPath)) {
    throw new Error(`FFmpeg binary not found at: ${fullPath}`);
  }

  return fullPath;
}
