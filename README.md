# ExifToolApp

Desktop application for comprehensive metadata management of media files (images, videos, and audio) using Electron and Angular.

## Features

- **Batch Metadata Transfer** - Transfer metadata between media files with matching filenames
- **Date Extraction from Filename** - Extract dates from filenames and apply to metadata tags
- **Multi-Format Support** - Support for images (RAW, JPEG, PNG, HEIC), videos (MP4, MOV, AVI, MKV), and audio files

## Quick Start

```bash
# Install dependencies
npm install

# Run in development mode (Angular + Electron)
npm run electron:dev

# Build for production
npm run electron:build-executable
```

## Documentation

For detailed documentation, including:
- Project architecture
- Building and running instructions
- Application usage
- Supported file formats and metadata tags
- Configuration options

See [docs/README.md](docs/README.md).

For development task progress and future roadmap:
- Task tracking: [docs/tasks.md](docs/tasks.md)
- Future features: [docs/future-feature.md](docs/future-feature.md)

## Project Structure

```
exiftool-app/
├── electron/          # Electron main process (TypeScript)
├── src/               # Angular application source
├── public/            # Static assets
├── docs/              # Detailed documentation
└── package.json       # NPM configuration
```

## Technology Stack

- **Frontend**: Angular 20, Bootstrap 5, ng-bootstrap
- **Desktop**: Electron 37
- **Metadata**: exiftool-vendored, FFmpeg

## License

Private and proprietary.