/**
 * HEIC to JPG/PNG conversion service.
 * Uses react-native-heic-converter on iOS (native module). On Android, HEIC support
 * may be limited – the library is iOS-focused; we still attempt conversion and fall back
 * gracefully. File operations use expo-file-system (cache dir for temp output).
 */

import * as FileSystem from 'expo-file-system';
import type { QueuedImage, ConversionResult, UserPreferences, OutputFormat } from '@/types';
import { sliderToQuality } from '@/utils/format';

// Conditional require: react-native-heic-converter is iOS-native; may not be available in Expo Go.
// For Expo Go, use a development build (expo prebuild + run). We guard with try/catch.
let RNHeicConverter: {
  convert: (opts: { path: string; quality?: number; extension: 'jpg' | 'png' }) => Promise<{ success: boolean; path?: string; error?: string }>;
} | null = null;

try {
  RNHeicConverter = require('react-native-heic-converter').default;
} catch {
  // Module not available (e.g. Expo Go without dev client, or Android without native support)
  RNHeicConverter = null;
}

const CACHE_DIR = FileSystem.cacheDirectory ?? '';

/**
 * Get file size in bytes for a local file URI.
 * Uses expo-file-system getInfoAsync with size.
 */
export async function getFileSizeBytes(uri: string): Promise<number> {
  const normalized = uri.startsWith('file://') ? uri : `file://${uri}`;
  const info = await FileSystem.getInfoAsync(normalized, { size: true });
  return 'size' in info && typeof info.size === 'number' ? info.size : 0;
}

/**
 * Convert a single HEIC/HEIF image to JPG or PNG.
 * - Copies or uses the asset URI as input path (native module expects file path).
 * - For iOS: uses react-native-heic-converter.
 * - Output is written to cache dir; caller is responsible for moving to media library or cleanup.
 */
export async function convertOne(
  queuedImage: QueuedImage,
  preferences: UserPreferences
): Promise<ConversionResult> {
  const { uri, id } = queuedImage;
  const format: OutputFormat = preferences.outputFormat;
  const quality = format === 'jpg' ? sliderToQuality(preferences.jpgQuality) : 1;

  if (!RNHeicConverter) {
    return {
      queuedImageId: id,
      success: false,
      error: 'HEIC conversion is not available on this device. Use a development build on iOS.',
    };
  }

  // Native module expects a file path. URI from image picker is often file://...
  const inputPath = uri.replace(/^file:\/\//, '');

  try {
    const result = await RNHeicConverter.convert({
      path: inputPath,
      quality,
      extension: format,
    });

    if (!result.success || !result.path) {
      return {
        queuedImageId: id,
        success: false,
        error: result.error ?? 'Conversion failed',
      };
    }

    const outputPath = result.path.startsWith('file://') ? result.path : `file://${result.path}`;
    const outputSizeBytes = await getFileSizeBytes(outputPath);

    return {
      queuedImageId: id,
      success: true,
      outputPath,
      outputSizeBytes,
    };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return {
      queuedImageId: id,
      success: false,
      error: message,
    };
  }
}

/**
 * Delete a file at the given URI. Used for temp file cleanup after saving to media library.
 */
export async function deleteFile(uri: string): Promise<void> {
  const path = uri.startsWith('file://') ? uri : `file://${uri}`;
  const filePath = path.replace(/^file:\/\//, '');
  const info = await FileSystem.getInfoAsync(filePath);
  if (info.exists) {
    await FileSystem.deleteAsync(filePath, { idempotent: true });
  }
}

/**
 * Generate a unique output filename in cache dir for the converter output.
 * (react-native-heic-converter may write to its own path; this is for any extra temp files we create.)
 */
export function getTempOutputPath(extension: OutputFormat): string {
  const name = `switchpic_${Date.now()}_${Math.random().toString(36).slice(2, 9)}.${extension}`;
  return `${CACHE_DIR}${name}`;
}
