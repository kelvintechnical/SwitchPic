# SwitchPic

A React Native (Expo) mobile app that converts HEIC images to JPG or PNG. Target platform: **iOS first** (HEIC is Apple’s format), **Android second**.

## Features

- **Home screen** with “Select Images” to multi-select from the photo library
- **Conversion settings** (bottom sheet): output format (JPG/PNG), JPG quality (60–100), preserve metadata toggle
- **Batch conversion** with per-image and overall progress
- **Save converted images** back to the photo library
- **Before/after file sizes** on the results screen
- **Dark mode** support (system setting)
- **Haptic feedback** on key actions
- **Error handling** with retry

## Project structure

```
/src
  /components    # Reusable UI (SettingsBottomSheet, ConversionProgress, etc.)
  /screens      # (Screens live under /app with expo-router)
  /utils        # formatFileSize, id, quality/slider helpers
  /hooks        # useAnalytics, useHaptics
  /types        # QueuedImage, UserPreferences, ConversionResult, etc.
  /store        # Zustand: conversion queue + persisted preferences
  /services     # HEIC conversion, file system, media library, batch runner
/app             # expo-router: _layout, index (home), results
/__tests__       # Jest setup + unit/integration tests
```

## Tech stack

- **Expo** with **TypeScript**
- **expo-image-picker** – multi-select from photo library
- **react-native-heic-converter** – HEIC → JPG/PNG (iOS native; use a **development build** for real device)
- **expo-file-system** – file size, temp paths, cleanup
- **expo-media-library** – save to photo library, permissions
- **expo-haptics** – selection/success/error feedback
- **Zustand** – conversion queue + settings
- **AsyncStorage** – persist user preferences
- **@gorhom/bottom-sheet** – settings bottom sheet
- **react-native-reanimated** – success animation

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Assets**

   Add `assets/icon.png` and `assets/adaptive-icon.png` (e.g. 1024×1024) or use Expo’s default asset flow.

3. **Run**

   - **iOS (simulator or device):**  
     `npx expo run:ios`  
     For HEIC conversion on a real device you need a **development build** (native module `react-native-heic-converter` is not in Expo Go).
   - **Android:**  
     `npx expo run:android`
   - **Expo Go (limited):**  
     `npx expo start` then scan QR. HEIC conversion will not work in Expo Go; use a dev build for full functionality.

## Native module (HEIC)

- **react-native-heic-converter** is iOS-oriented and requires native code, so it does **not** run inside **Expo Go**.
- Use **development build**: `npx expo prebuild` then `npx expo run:ios` (or EAS Build).
- On **Android**, HEIC support is limited; the app still runs but conversion may fail or need a different approach later.

## Permissions

- **Photo library (read)** – to select HEIC images
- **Photo library (add/save)** – to save converted JPG/PNG back to the library

Handled via `expo-image-picker` and `expo-media-library`; prompts are shown when needed.

## State and persistence

- **Zustand** holds the conversion queue and in-memory job state (session-only).
- **User preferences** (format, quality, preserve metadata) are persisted with **AsyncStorage** and restored on app load.

## Testing

```bash
npm test
```

- **Unit tests:** e.g. `src/utils/format.ts` (file size, quality/slider).
- **Integration-style tests:** conversion service with mocked `expo-file-system` and `react-native-heic-converter`.
- **Setup:** `__tests__/setup.ts` mocks Expo and native modules so tests run without a device.

## Analytics

The app includes an **analytics hook** (`useAnalytics`) that currently logs events in dev. You can plug in Firebase, Amplitude, or another provider later without changing call sites.

## File system and cleanup

- Converted files are written to the **cache directory** (or the path returned by the native converter).
- After saving to the photo library, temp files are **deleted** in the batch runner to avoid filling storage.

## License

Private / unlicensed unless you add one.
