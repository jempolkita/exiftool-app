# Project Tasks

## Overview

This document tracks all tasks, improvements, and bug fixes for the ExifToolApp project.

---

## Priority Legend

| Priority | Description |
|----------|-------------|
| 🔴 CRITICAL | Must fix immediately - causes data loss or application failure |
| 🟡 HIGH | Important bug or feature that should be addressed |
| 🟢 MEDIUM | Improvement or cleanup task |
| 🔵 LOW | Minor cleanup or documentation task |

---

## 🔴 CRITICAL BUGS

### Task #1: Swapped Logic in `global-function.ts` fileIs()

**Priority:** 🔴 CRITICAL  
**Status:** PENDING  
**File:** `electron/util/global-function.ts`  
**Lines:** 88-97

**Problem:**
The `fileIs()` function has swapped extension arrays:
- `videoExt` uses `audioSupportedRead/Write` (wrong - should be video)
- `imageExt` uses `audioSupportedRead/Write` (wrong - should be image)
- `audioExt` uses `imageSupportedRead/Write` (wrong - should be audio)

**Current Code:**
```typescript
fileIs(filePath: string): 'video' | 'image' | 'audio' | 'unknown' {
  const videoExt = videoSupportedRead.concat(videoSupportedReadwrite);
  const imageExt = audioSupportedRead.concat(audioSupportedReadWrite);  // WRONG!
  const audioExt = imageSupportedRead.concat(imageSupportedReadWrite);   // WRONG!
  // ...
}
```

**Expected Fix:**
```typescript
fileIs(filePath: string): 'video' | 'image' | 'audio' | 'unknown' {
  const videoExt = videoSupportedRead.concat(videoSupportedReadwrite);
  const imageExt = imageSupportedRead.concat(imageSupportedReadWrite);   // CORRECT
  const audioExt = audioSupportedRead.concat(audioSupportedReadWrite);   // CORRECT
  // ...
}
```

---

### Task #2: Hardcoded Extensions in Metadata Transfer

**Priority:** 🔴 CRITICAL  
**Status:** PENDING  
**File:** `electron/ipc/metadata-transfer.ts`  
**Line:** 23

**Problem:**
The metadata transfer only processes `.mp4` and `.mov` files, ignoring all other video formats defined in constants.

**Current Code:**
```typescript
const extensions = ['.mp4', '.mov'];
```

**Expected Fix:**
Should use all video formats from constants:
```typescript
const extensions = videoSupportedRead.concat(videoSupportedReadwrite);
```

---

### Task #3: Null Date Writing to Tags

**Priority:** 🔴 CRITICAL  
**Status:** PENDING  
**File:** `electron/ipc/metadata-edit.ts`  
**Lines:** 74-75

**Problem:**
When `extractDateFromFilename()` returns `null` (no date found in filename), the code still writes `null` to all specified tags.

**Current Code:**
```typescript
const dateStr = extractDateFromFilename(file, new RegExp(regexValue), dateFormat);
if (dateStr) {
  // ... only logs, doesn't prevent writing
}

// Later:
for (const tag of tagList) {
  if ((sourceTags as any)[tag] !== undefined) {
    (tagsToWrite as any)[tag] = dateStr;  // dateStr could be null!
  }
}
```

**Expected Fix:**
Skip writing if date extraction fails:
```typescript
const dateStr = extractDateFromFilename(file, new RegExp(regexValue), dateFormat);
if (!dateStr) {
  // Return early or skip this file
  return undefined;
}
```

---

## 🟡 CLEANUP TASKS

### Task #4: Remove Debug Console.log Statements

**Priority:** 🟢 MEDIUM  
**Status:** PENDING  
**Files:** Multiple

**Problem:**
60+ `console.log` statements scattered throughout codebase for debugging.

**Affected Files:**
- `electron/dist/ipc/metadata-edit.js` (compiled - also remove dist folder)
- `electron/dist/ipc/metadata-transfer.js` (compiled - also remove dist folder)
- `electron/dist/util/global-function.js` (compiled - also remove dist folder)
- `electron/ipc/metadata-edit.ts` - 14 console.log
- `electron/ipc/metadata-transfer.ts` - 2 console.log
- `electron/util/ffmpeg-runner.ts` - 2 console.log
- `electron/util/global-function.ts` - 1 console.log (commented)
- `src/app/components/date-of-filename/date-of-filename.ts` - 9 console.log
- `src/app/components/transfer-batch-metadata/transfer-batch-metadata.ts` - 7 console.log

---

### Task #5: Remove Commented Code Blocks

**Priority:** 🟢 MEDIUM  
**Status:** PENDING  
**Files:** Multiple

**Problem:**
Multiple commented-out code blocks should be removed for clarity.

**Notable Locations:**
- `electron/ipc/metadata-transfer.ts:37-44` - Commented out tagsToWrite object
- `electron/ipc/metadata-edit.ts:59-65` - Commented out exiftool.write call
- `electron/ipc/metadata-edit.ts:103-105` - Commented out listTags function
- `electron/util/global-function.ts:50` - Commented out console.log
- `electron/main copy.ts` - Entire file is backup/duplicate

---

### Task #6: Remove electron/dist Folder

**Priority:** 🟢 MEDIUM  
**Status:** PENDING  
**File:** `electron/dist/` directory

**Problem:**
Compiled JavaScript output should not be committed to repository. This folder should be in `.gitignore` and removed from tracking.

**Action:**
1. Add `electron/dist/` to `.gitignore` if not already present
2. Delete the `electron/dist/` folder from repository tracking

---

### Task #7: Remove Backup File

**Priority:** 🔵 LOW  
**Status:** PENDING  
**File:** `electron/main copy.ts`

**Problem:**
Duplicate backup file that is no longer needed.

**Action:**
Delete `electron/main copy.ts`

---

## 🟡 IMPROVEMENT TASKS

### Task #8: Add Error Handling

**Priority:** 🟡 HIGH  
**Status:** PENDING  
**Files:** Multiple

**Problem:**
No proper error handling for:
- File read/write operations (`fs.readdirSync`, `fs.existsSync`)
- ExifTool calls (`exiftool.read`, `exiftool.write`)
- FFmpeg operations
- Dialog operations

**Suggested Approach:**
- Wrap file operations in try-catch blocks
- Return meaningful error messages to renderer
- Show user-friendly error dialogs

---

### Task #9: Add Input Validation

**Priority:** 🟡 HIGH  
**Status:** PENDING  
**Files:** Multiple

**Problem:**
No validation for:
- Folder paths (empty, doesn't exist, no permissions)
- File paths (empty, doesn't exist, no permissions)
- Regex patterns (invalid regex)
- Tag lists (empty, invalid tag names)

**Suggested Approach:**
- Validate all paths exist before operations
- Validate regex syntax before passing to functions
- Validate tag names against supported tags list
- Show validation errors to users

---

### Task #10: Update Root README.md

**Priority:** 🔵 LOW  
**Status:** PENDING  
**Files:** `README.md` (root)

**Problem:**
Root `README.md` only contains Angular CLI boilerplate and doesn't reference the comprehensive documentation in `docs/README.md`.

**Suggested Action:**
Update root README to provide brief overview and link to `docs/README.md`

---

## 🎨 RECENT COMPLETED UX & FEATURE TASKS

### Task #11: UI/UX & Light Theme Default Update
- **Status:** ✅ COMPLETED (2026-07-23)
- **Description:** Default theme diubah ke Light Theme dengan palet warna Slate Blue (`#3b82f6`) yang terang, modern, dan nyaman untuk semua usia. Border radius dikurangi menjadi 6-8px agar lebih crisp dan ramping.

### Task #12: Folder & File Picker Support for Restore Date
- **Status:** ✅ COMPLETED (2026-07-23)
- **Description:** Fitur `Restore Date from Filename` (sebelumnya `Extract Date from Filename`) kini mendukung 3 mode pilihan sekaligus: pilih 1 folder sekaligus (otomatis scan berkas media), pilih beberapa file spesifik, dan input/paste manual path via textarea.

### Task #13: Stepper Bar, Drag & Drop, and Tag Search
- **Status:** ✅ COMPLETED (2026-07-23)
- **Description:** Penambahan guided step bar (`1 ➔ 2 ➔ 3`), dukungan Drag & Drop folder/file ke area picker, tombol *Select All / Deselect All*, serta filter pencarian tag metadata menggunakan `@ng-bootstrap/ng-bootstrap`.

---

## 🚀 FUTURE ROADMAP FEATURES
Fitur-fitur lanjutan berbasis ExifTool yang direncanakan untuk pengembangaan berikutnya telah didokumentasikan di berkas:
- 📄 **[docs/future-feature.md](file:///d:/Projects/product/exiftool-app/docs/future-feature.md)**

Rangkuman fitur mendatang:
1. 🛡️ **Privacy Cleaner (Strip / Clear Metadata)**
2. 🕒 **Shift / Offset Date & Time (+/- Jam & Menit)**
3. 🏷️ **Batch Rename File by EXIF Date**
4. 📍 **Geotagging & GPS Metadata Editor**
5. 🗂️ **Auto Organize / Sort into Folders by Year & Month**

---

## Task Progress Summary

| Task | Category | Description | Priority | Status |
|------|----------|-------------|----------|--------|
| #1 | 🔴 Bug | Check fileIs() category extension mapping | 🔴 CRITICAL | ✅ VERIFIED OK |
| #2 | 🔴 Bug | Check extensions in metadata-transfer.ts | 🔴 CRITICAL | ✅ VERIFIED OK |
| #3 | 🔴 Bug | Prevent null date writing when date parsing fails | 🔴 CRITICAL | ✅ VERIFIED OK |
| #4 | 🟢 Cleanup | Clean debug console.log statements | 🟢 MEDIUM | ✅ VERIFIED OK |
| #5 | 🟢 Cleanup | Clean unused commented code blocks | 🟢 MEDIUM | ✅ VERIFIED OK |
| #6 | 🟢 Cleanup | Ignore electron/dist in .gitignore | 🟢 MEDIUM | ✅ COMPLETED |
| #7 | 🔵 Cleanup | Backup file audit | 🔵 LOW | ✅ VERIFIED OK |
| #8 | 🟡 Feature | Input validation & IPC Error Handling | 🟡 HIGH | ✅ COMPLETED |
| #9 | 🟡 Feature | Folder & File Path Validation | 🟡 HIGH | ✅ COMPLETED |
| #10 | 🔵 Docs | Update Root README.md | 🔵 LOW | ✅ COMPLETED |
| #11 | 🎨 UX | Light Theme Default & Sharper Radius | 🎨 UX | ✅ COMPLETED |
| #12 | 🛠️ Feature | Folder & File Picker Support for Restore Date | 🛠️ FEATURE | ✅ COMPLETED |
| #13 | 🎨 UX | Stepper Bar, Drag & Drop, and Tag Search | 🎨 UX | ✅ COMPLETED |

---

## Getting Started

To start working on tasks:

1. All core critical tasks and UX enhancements are verified and complete.
2. Run `npm run electron:dev` to test changes in development mode.
3. Run `npm run electron:build-executable` to package the lightweight Windows installer.

---

*Last Updated: 2026-07-23*