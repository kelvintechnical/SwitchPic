/**
 * Save converted images to the device photo library.
 * Uses expo-media-library: createAssetAsync from a local file URI.
 * Handles permission request; caller should request permission before opening picker/saving.
 */

import * as MediaLibrary from 'expo-media-library';

/**
 * Request write permission for saving to photo library.
 * Returns true if granted, false otherwise.
 */
export async function requestSavePermission(): Promise<boolean> {
  const { status } = await MediaLibrary.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Check if we have permission to save to photo library.
 */
export async function hasSavePermission(): Promise<boolean> {
  const { status } = await MediaLibrary.getPermissionsAsync();
  return status === 'granted';
}

/**
 * Save a single file (by local URI) to the photo library.
 * Returns the asset ID or throws.
 */
export async function saveToLibrary(uri: string): Promise<string> {
  const path = uri.startsWith('file://') ? uri : `file://${uri}`;
  const asset = await MediaLibrary.createAssetAsync(path);
  return asset.id;
}
