/**
 * SwitchPic – Type definitions
 * Central type definitions for conversion queue, settings, and image assets.
 */

/** Output format for converted images */
export type OutputFormat = 'jpg' | 'png';

/** Single image item in the conversion queue (from expo-image-picker or file system) */
export interface QueuedImage {
  id: string;
  /** Original URI (file:// or asset) – used as source for conversion */
  uri: string;
  /** Original file name (e.g. IMG_1234.HEIC) */
  fileName: string | null;
  /** Original file size in bytes (from picker or stat) */
  fileSizeBytes: number;
  /** MIME type if known */
  mimeType?: string | null;
  /** Whether this is HEIC/HEIF – used to decide if conversion is needed */
  isHeic: boolean;
  /** Optional asset ID from media library for saving back */
  assetId?: string | null;
}

/** Result of converting a single image */
export interface ConversionResult {
  queuedImageId: string;
  success: boolean;
  /** Path to converted file (expo-file-system cache or document dir) */
  outputPath?: string;
  /** Output file size in bytes */
  outputSizeBytes?: number;
  /** Error message if success === false */
  error?: string;
}

/** User preferences persisted via AsyncStorage */
export interface UserPreferences {
  outputFormat: OutputFormat;
  /** JPG quality 0–1 (mapped from 60–100 in UI) */
  jpgQuality: number;
  preserveMetadata: boolean;
  /** Last time preferences were updated (for cache invalidation) */
  updatedAt?: number;
}

/** Default user preferences */
export const DEFAULT_PREFERENCES: UserPreferences = {
  outputFormat: 'jpg',
  jpgQuality: 0.9,
  preserveMetadata: true,
};

/** Conversion job state for a single item */
export type ConversionItemStatus = 'pending' | 'converting' | 'done' | 'error';

export interface ConversionJobItem {
  queuedImage: QueuedImage;
  status: ConversionItemStatus;
  result?: ConversionResult;
  progress?: number;
}

/** Analytics event names – prep for future monitoring */
export type AnalyticsEventName =
  | 'conversion_started'
  | 'conversion_completed'
  | 'conversion_failed'
  | 'images_selected'
  | 'settings_changed'
  | 'permission_requested'
  | 'permission_denied';

export interface AnalyticsEvent {
  name: AnalyticsEventName;
  properties?: Record<string, unknown>;
}
