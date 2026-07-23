# ExifToolApp Documentation

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
- [Building and Running](#building-and-running)
- [Application Usage](#application-usage)
- [Supported File Formats](#supported-file-formats)
- [Supported Metadata Tags](#supported-metadata-tags)
- [Configuration](#configuration)
- [Development](#development)

## Overview

ExifToolApp is a cross-platform desktop application built with Electron and Angular that provides comprehensive metadata management for media files (images, videos, and audio). The application leverages ExifTool and FFmpeg to read, transfer, and edit metadata across multiple files in batch operations.

## Features

### Core Features

1. **Batch Metadata Transfer**
   - Transfer metadata between media files with matching filenames but different extensions
   - Support for selecting specific metadata tags to transfer
   - Real-time progress tracking during batch operations
   - Automatic handling of file extension mismatches with user confirmation

2. **Metadata Editing from Filename**
   - Extract dates from filenames using customizable regex patterns
   - Apply extracted dates to specified metadata tags
   - Support for various date format patterns

3. **Multi-Format Support**
   - Comprehensive support for images (RAW, JPEG, PNG, HEIC, etc.)
   - Video file support (MP4, MOV, AVI, MKV, etc.)
   - Audio file metadata management

### User Interface

- Tab-based navigation for different operations
- Real-time progress indicators
- File preview capabilities
- Tag selection with categorized display
- Folder and file picker dialogs

## Technology Stack

### Frontend
- **Angular 20.x** - Modern web application framework
- **Bootstrap 5.3.x** - UI framework
- **ng-bootstrap** - Angular-native Bootstrap components
- **ng-icons** - Icon library (Bootstrap Icons)
- **RxJS** - Reactive programming

### Backend (Electron)
- **Electron 37.x** - Cross-platform desktop application framework
- **exiftool-vendored** - ExifTool bindings for Node.js
- **fluent-ffmpeg** - FFmpeg command wrapper
- **ffmpeg-static** - Static FFmpeg binaries

### Build Tools
- **TypeScript 5.x** - Type-safe JavaScript
- **Angular CLI** - Angular development tools
- **electron-builder** - Electron packaging

## Project Structure

```
exiftool-app/
├── electron/                    # Electron main process
│   ├── dist/                    # Compiled JavaScript output
│   │   ├── ipc/                 # IPC handlers
│   │   ├── models/              # Data models
│   │   └── util/                # Utility functions
│   ├── ipc/                     # IPC handler source (TypeScript)
│   │   ├── interaction.ts       # Dialog interactions
│   │   ├── metadata-edit.ts     # Metadata editing operations
│   │   ├── metadata-transfer.ts # Metadata transfer operations
│   │   └── picker.ts            # File/folder picker
│   ├── models/                  # Data model source
│   │   └── dataview.ts          # DataView classes
│   ├── util/                    # Utility source
│   │   ├── ffmpeg-runner.ts     # FFmpeg execution
│   │   └── global-function.ts   # Shared utilities
│   ├── constants.ts             # Constants and supported formats
│   ├── main.ts                  # Electron main entry
│   └── preload.ts               # Preload script
├── public/                      # Static assets
│   └── json/
│       └── supported-tags.json  # Supported metadata tags config
├── src/                         # Angular application source
│   ├── app/
│   │   ├── components/
│   │   │   ├── date-of-filename/  # Date extraction component
│   │   │   └── transfer-batch-metadata/ # Transfer component
│   │   ├── services/
│   │   │   ├── metadata-service.ts  # Metadata operations
│   │   │   └── regex-service.ts     # Regex generation
│   │   ├── utils/
│   │   │   ├── common.ts            # Common utilities
│   │   │   └── constants.ts         # Frontend constants
│   │   ├── app.ts                   # Root component
│   │   ├── app.routes.ts            # Routing configuration
│   │   └── app.config.ts            # App configuration
│   └── index.html               # HTML entry point
├── docs/                        # Documentation
├── package.json                 # NPM configuration
├── angular.json                 # Angular CLI configuration
└── tsconfig.json               # TypeScript configuration
```

## Architecture

### Application Flow

```
┌─────────────────────────────────────────────────────────────┐
│                     Renderer Process (Angular)                │
│  ┌──────────────┐  ┌──────────────────┐  ┌─────────────┐  │
│  │ Transfer Batch│  │ Date of Filename │  │   Services  │  │
│  │   Metadata    │  │                  │  │             │  │
│  └──────┬───────┘  └────────┬─────────┘  └──────┬──────┘  │
│         │                    │                   │          │
│         └────────────────────┼───────────────────┘          │
│                              │                              │
│                    ┌─────────▼─────────┐                   │
│                    │  electronAPI      │                   │
│                    │  (Preload Bridge)  │                   │
│                    └─────────┬─────────┘                   │
└──────────────────────────────┼──────────────────────────────┘
                               │ IPC
┌──────────────────────────────┼──────────────────────────────┐
│                     Main Process (Electron)                 │
│                    ┌─────────▼─────────┐                   │
│                    │   IPC Handlers    │                   │
│                    └─────────┬─────────┘                   │
│         ┌────────────────────┼────────────────────┐        │
│         │                    │                    │        │
│  ┌──────▼───────┐   ┌────────▼───────┐   ┌──────▼──────┐  │
│  │   Picker     │   │ Metadata Edit   │   │  Transfer   │  │
│  │  (Files/     │   │   (Filename     │   │  (Batch     │  │
│  │  Folders)    │   │    Extraction)  │   │   Metadata) │  │
│  └──────────────┘   └────────┬────────┘   └──────┬──────┘  │
│                              │                    │          │
│                    ┌─────────▼─────────┐          │          │
│                    │    ExifTool       │◄─────────┘          │
│                    │   (Metadata IO)   │                     │
│                    └───────────────────┘                     │
└──────────────────────────────────────────────────────────────┘
```

### IPC Communication

The application uses Electron's IPC (Inter-Process Communication) for communication between the renderer and main processes:

| Channel | Direction | Purpose |
|---------|-----------|---------|
| `dialog:pick-folder` | Renderer → Main | Open folder selection dialog |
| `dialog:pick-multiple-files` | Renderer → Main | Open file selection dialog |
| `metadata:transferMetadata` | Renderer → Main | Transfer metadata between files |
| `metadata:editedMetadata` | Renderer → Main | Edit metadata using filename dates |
| `metadata:progress` | Main → Renderer | Send progress updates |
| `dialog:confirmOverwrite` | Renderer → Main | Show confirmation dialog |

### Data Models

#### DataView
Represents metadata comparison between source and target files.

```
DataView
├── source: DataViewDetail
│   ├── file: string
│   ├── thumbnail: string
│   ├── tagsBefore: Tag[]
│   └── tagsAfter: Tag[]
└── target: DataViewDetail
    ├── file: string
    ├── thumbnail: string
    ├── tagsBefore: Tag[]
    └── tagsAfter: Tag[]
```

## Building and Running

### Prerequisites

- Node.js 18.x or higher
- npm or yarn
- Git

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd exiftool-app

# Install dependencies
npm install
```

### Development Mode

```bash
# Run Angular development server and Electron in parallel
npm run electron:dev
```

This will:
1. Start Angular dev server on `http://localhost:4200`
2. Start Electron with hot reload support

### Building for Production

```bash
# Build Angular application and package Electron app
npm run electron:build-executable
```

Output will be in the `dist/` directory as installable executables.

### Individual Commands

```bash
# Run Angular only (without Electron)
npm start

# Build Angular application
npm run build

# Run Electron with pre-built Angular app
npm run electron:build
npm run electron
```

## Application Usage

### Tab 1: Transfer Batch Metadata

This feature transfers metadata from source files to target files with the same basename.

**Steps:**
1. Select the **Source Folder** containing the original media files
2. Select the **Destination Folder** where target files are located
3. Choose the file type (Image, Video, or Audio)
4. Select the specific metadata tags to transfer
5. Click **Start Transfer**
6. Review progress in the progress panel

**Notes:**
- Files are matched by basename (extension excluded)
- If extensions differ between source and target, a confirmation dialog appears
- Progress updates show which file is currently being processed

### Tab 2: Date of Filename

This feature extracts dates from filenames and applies them to metadata tags.

**Steps:**
1. Click **Select Files** to choose media files
2. Enter a **Date Format** pattern (e.g., `YYYY-MM-DD`)
3. Select the target **File Type** (Image, Video, or Audio)
4. Choose the metadata tags to update with the extracted date
5. Click **Start Generate**
6. Review the updated metadata in the progress panel

**Regex Pattern:**
- The application automatically generates a regex pattern based on your date format
- The regex is used to extract date components from filenames

## Supported File Formats

### Video Formats

| Extension | Name | Read/Write |
|-----------|------|------------|
| `.mp4` | MPEG-4 | Read-Write |
| `.mov` | QuickTime | Read-Write |
| `.m4v` | MPEG-4 (Apple) | Read-Write |
| `.3gp` | 3GPP | Read-Write |
| `.3g2` | 3GPP2 | Read-Write |
| `.avi` | Audio Video Interleave | Read |
| `.mkv` | Matroska | Read |
| `.webm` | WebM | Read |
| `.mts` | AVCHD | Read |
| `.flv` | Flash Video | Read |

### Image Formats

| Extension | Name | Read/Write |
|-----------|------|------------|
| `.jpg` / `.jpeg` | JPEG | Read-Write |
| `.png` | PNG | Read-Write |
| `.tif` / `.tiff` | TIFF | Read-Write |
| `.heic` | HEIC | Read-Write |
| `.heif` | HEIF | Read-Write |
| `.arw` | Sony RAW | Read-Write |
| `.cr2` | Canon RAW 2 | Read-Write |
| `.cr3` | Canon RAW 3 | Read-Write |
| `.nef` | Nikon RAW | Read-Write |
| `.dng` | Adobe DNG | Read-Write |
| `.psd` | Photoshop | Read-Write |
| `.gif` | GIF | Read |
| `.bmp` | Bitmap | Read |
| `.webp` | WebP | Read |

### Audio Formats

| Extension | Name | Read/Write |
|-----------|------|------------|
| `.flac` | FLAC | Read-Write |
| `.ogg` | Ogg Vorbis | Read-Write |
| `.opus` | Opus | Read-Write |
| `.wma` | Windows Media | Read-Write |
| `.mp3` | MP3 | Read |
| `.m4a` | MPEG-4 Audio | Read |
| `.wav` | WAV | Read |

## Supported Metadata Tags

### Video Tags

| Tag | Description |
|-----|-------------|
| `CreateDate` | Video creation date |
| `ModifyDate` | Video modification date |
| `MediaCreateDate` | Media creation date |
| `MediaModifyDate` | Media modification date |
| `TrackCreateDate` | Track creation date |
| `TrackModifyDate` | Track modification date |
| `FileModifyDate` | File modification date |
| `FileCreateDate` | File creation date |
| `Duration` | Video duration |
| `VideoFrameRate` | Frames per second |
| `VideoCodec` | Video codec used |
| `AudioCodec` | Audio codec used |
| `Make` | Camera manufacturer |
| `Model` | Camera model |
| `GPSLatitude` | GPS latitude |
| `GPSLongitude` | GPS longitude |
| `GPSAltitude` | GPS altitude |
| `Title` | Video title |
| `Artist` | Artist/Author |
| `Album` | Album name |
| `XMP:Creator` | Creator name |
| `XMP:Keywords` | Keywords/Tags |

### Image Tags

| Tag | Description |
|-----|-------------|
| `CreateDate` | Image creation date |
| `ModifyDate` | Image modification date |
| `DateTimeOriginal` | Original capture date |
| `Make` | Camera manufacturer |
| `Model` | Camera model |
| `SerialNumber` | Camera serial number |
| `LensMake` | Lens manufacturer |
| `LensModel` | Lens model |
| `ExposureTime` | Shutter speed |
| `FNumber` | Aperture f-number |
| `ISO` | ISO sensitivity |
| `FocalLength` | Lens focal length |
| `WhiteBalance` | White balance setting |
| `Flash` | Flash status |
| `Orientation` | Image orientation |
| `GPSLatitude` | GPS latitude |
| `GPSLongitude` | GPS longitude |
| `Rating` | User rating |

## Configuration

### Electron Configuration

Located in `package.json`:

```json
{
  "build": {
    "appId": "jempolkita.media.exiftool-app",
    "productName": "exiftool-app",
    "win": {
      "target": ["nsis", "portable"]
    },
    "nsis": {
      "oneClick": false,
      "perMachine": false,
      "allowToChangeInstallationDirectory": true
    }
  }
}
```

### Supported Tags Configuration

Edit `public/json/supported-tags.json` to add or modify supported metadata tags for each media type.

### Application Constants

Frontend constants are defined in `src/app/utils/constants.ts`.

Electron constants are defined in `electron/constants.ts`.

## Development

### Adding New IPC Handlers

1. Create or modify handler in `electron/ipc/`
2. Register handler in `electron/main.ts`
3. Expose via preload script `electron/preload.ts`
4. Call from renderer using `window.electronAPI`

### Adding New Components

```bash
ng generate component component-name
```

### TypeScript Configuration

- `tsconfig.json` - Base TypeScript configuration
- `tsconfig.app.json` - Angular application config
- `tsconfig.electron.json` - Electron-specific config

### Code Style

The project uses Prettier for code formatting. Configuration is in `package.json`.

## License

This project is private and proprietary.