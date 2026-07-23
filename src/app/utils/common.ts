import { audioSupportedRead, audioSupportedReadWrite, imageSupportedRead, imageSupportedReadWrite, videoSupportedRead, videoSupportedReadwrite } from "./constants";


export class CommonUtils {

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