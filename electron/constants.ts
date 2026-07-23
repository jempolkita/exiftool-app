export const videoSupportedRead = [
  ".avi",     // Audio Video Interleave
  ".mkv",     // Matroska
  ".webm",    // WebM
  ".wmv",     // Windows Media Video
  ".flv",     // Flash Video
  ".mts",     // AVCHD (MPEG-TS)
  ".m2ts",    // MPEG-TS (Blu-ray)
  ".mod",     // JVC video
  ".rm",      // RealMedia
  ".divx",    // DivX
  ".mpg",     // MPEG-1 or MPEG-2
  ".mpeg",    // MPEG-1 or MPEG-2
  ".ts",      // Transport Stream
];

export const videoSupportedReadwrite = [
  ".mov",     // QuickTime (Apple)
  ".mp4",     // MPEG-4
  ".m4v",     // MPEG-4 (Apple variant)
  ".3gp",     // 3GPP multimedia
  ".3g2"      // 3GPP2 multimedia
];

export const audioSupportedRead = [
  ".avi",     // Audio Video Interleave
];

export const audioSupportedReadWrite = [
  ".flac", ".ogg", ".opus", ".wma", ".alac", ".amr"
];

export const imageSupportedRead = [
  ".gif", ".bmp", ".ico", ".webp", ".svg", ".ai"
];

export const imageSupportedReadWrite = [
  ".jpg", ".jpeg", ".tif", ".tiff", ".png",
  ".heic", ".heif", ".arw", ".cr2", ".cr3",
  ".nef", ".nrw", ".orf", ".rw2", ".pef",
  ".raf", ".dng", ".psd"
];

export const extensionToMime: Record<string, string> = {
  // Images
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".bmp": "image/bmp",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".tif": "image/tiff",
  ".tiff": "image/tiff",
  ".heic": "image/heic",
  ".heif": "image/heif",
  ".psd": "image/vnd.adobe.photoshop",
  ".arw": "image/x-sony-arw",
  ".cr2": "image/x-canon-cr2",
  ".cr3": "image/x-canon-cr3",
  ".nef": "image/x-nikon-nef",
  ".nrw": "image/x-nikon-nrw",
  ".orf": "image/x-olympus-orf",
  ".rw2": "image/x-panasonic-rw2",
  ".pef": "image/x-pentax-pef",
  ".raf": "image/x-fuji-raf",
  ".dng": "image/x-adobe-dng",

  // Videos
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".m4v": "video/x-m4v",
  ".3gp": "video/3gpp",
  ".3g2": "video/3gpp2",
  ".avi": "video/x-msvideo",
  ".mkv": "video/x-matroska",
  ".webm": "video/webm",
  ".wmv": "video/x-ms-wmv",
  ".flv": "video/x-flv",
  ".mts": "video/MP2T",
  ".m2ts": "video/MP2T",
  ".mod": "video/mpeg",
  ".rm": "application/vnd.rn-realmedia",
  ".divx": "video/divx",
  ".mpg": "video/mpeg",
  ".mpeg": "video/mpeg",
  ".ts": "video/mp2t",

  // Audio
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".aac": "audio/aac",
  ".wav": "audio/wav",
  ".aif": "audio/aiff",
  ".aiff": "audio/aiff",
  ".flac": "audio/flac",
  ".ogg": "audio/ogg",
  ".opus": "audio/opus",
  ".wma": "audio/x-ms-wma",
  ".alac": "audio/alac",
  ".amr": "audio/amr"
};


export const supportedFileTypes: string[] = [
  // Images
  "jpg",
  "jpeg",
  "png",
  "gif",
  "bmp",
  "webp",
  "svg",
  "ico",
  "tif",
  "tiff",
  "heic",
  "heif",
  "psd",
  "arw",
  "cr2",
  "cr3",
  "nef",
  "nrw",
  "orf",
  "rw2",
  "pef",
  "raf",
  "dng",

  // Videos
  "mp4",
  "mov",
  "m4v",
  "3gp",
  "3g2",
  "avi",
  "mkv",
  "webm",
  "wmv",
  "flv",
  "mts",
  "m2ts",
  "mod",
  "rm",
  "divx",
  "mpg",
  "mpeg",
  "ts",

  // Audio
  "mp3",
  "m4a",
  "aac",
  "wav",
  "aif",
  "aiff",
  "flac",
  "ogg",
  "opus",
  "wma",
  "alac",
  "amr"
];