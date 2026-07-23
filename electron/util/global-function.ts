
import * as fs from 'fs';
import { audioSupportedRead, audioSupportedReadWrite, extensionToMime, imageSupportedRead, imageSupportedReadWrite, videoSupportedRead, videoSupportedReadwrite } from '../constants';
import { PassThrough } from 'stream';
import { runFfmpeg } from './ffmpeg-runner';

export class GlobalFunction {

  constructor() {}

  getBase64Image(filePath: string) {
    const imageBuffer = fs.readFileSync(filePath);
    const base64String = imageBuffer.toString('base64');
    return `data:${this.getMimeType(filePath)};base64,${base64String}`;
  }

  getMimeType(filePath: string): string | undefined {
    const ext = '.' + (filePath.split('.').pop()?.toLowerCase() ?? '');
    return extensionToMime[ext];
  }

  

  getThumbnail(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {

      const fileType = this.fileIs(filePath);

      if (fileType === 'video') {
        const stream = new PassThrough();

        const buffers: Buffer[] = [];

        stream.on('data', (chunk: any) => buffers.push(chunk));
        stream.on('error', reject);

        const ffmpeg = runFfmpeg();
        ffmpeg(filePath)
          .on('error', reject)
          .on('end', () => stream.end())
          .outputFormat('mjpeg')              // JPEG stream
          .frames(1)                          // 1 frame only
          .seekInput(1)                       // seek to 1 second
          .pipe(stream, { end: false });      // pipe to memory stream
          
        stream.on('end', () => {
          const imageBuffer = Buffer.concat(buffers);
          const base64Image = `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;
          resolve(base64Image);
        });
        return;

      } 
      else if (fileType === 'image') {
        try {
          const base64Image = this.getBase64Image(filePath);
          resolve(base64Image);
        } catch (err) {
          reject(err);
        }
        return;
      } 
      else if (fileType === 'audio') {
        fs.readFile(filePath, (err, data) => {
          if (err) {
              return reject(err);
          }
          // Convert the Buffer to a Base64 string
          const base64String = data.toString('base64');
          resolve(`data:${this.getMimeType(filePath)};base64,${base64String}`);
        });
        return;
      } 
      else {
        resolve("");
        return;
      } 
    });
  }

  fileIs(filePath: string): 'video' | 'image' | 'audio' | 'unknown' {
    const videoExt = videoSupportedRead.concat(videoSupportedReadwrite);
    const imageExt = imageSupportedRead.concat(imageSupportedReadWrite);
    const audioExt = audioSupportedRead.concat(audioSupportedReadWrite);
    const ext = '.' + filePath.split('.').pop()?.toLowerCase();
    if(videoExt.includes(ext)){
      return 'video'
    } else if(imageExt.includes(ext)){
      return 'image'
    } else if(audioExt.includes(ext)){
      return 'audio'
    } else {
      return 'unknown'
    }
  }

}