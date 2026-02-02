/**
 * Formatting utilities for file sizes and display.
 * Used across screens and components for consistent before/after file size display.
 */

/**
 * Format bytes to human-readable string (e.g. "1.2 MB", "450 KB").
 * Uses 1024 base for binary prefixes.
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

/**
 * Map UI quality slider (60–100) to library quality (0–1).
 * JPG quality in react-native-heic-converter is typically 0–1.
 */
export function sliderToQuality(sliderValue: number): number {
  return Math.max(0, Math.min(1, (sliderValue - 60) / 40));
}

/**
 * Map library quality (0–1) back to slider (60–100).
 */
export function qualityToSlider(quality: number): number {
  return Math.round(60 + quality * 40);
}
