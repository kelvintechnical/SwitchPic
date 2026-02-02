/**
 * Expo module augmentations and global type overrides if needed.
 * Use for extending Expo types or declaring untyped native modules.
 */

// react-native-heic-converter may not ship types; declare minimal interface for usage.
declare module 'react-native-heic-converter' {
  export interface HeicConvertOptions {
    path: string;
    quality?: number;
    extension: 'jpg' | 'png';
  }

  export interface HeicConvertResult {
    success: boolean;
    path?: string;
    error?: string;
    base64?: string;
  }

  const RNHeicConverter: {
    convert: (options: HeicConvertOptions) => Promise<HeicConvertResult>;
  };

  export default RNHeicConverter;
}
