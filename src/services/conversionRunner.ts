/**
 * Batch conversion runner.
 * Processes the conversion queue one-by-one (or in small batches) to limit memory usage.
 * Updates Zustand store with per-item and overall progress; can be run from a screen or
 * background task hook. For very large batches, consider using expo-task-manager (optional).
 */

import { useConversionStore, usePreferencesStore } from '@/store';
import { convertOne } from './conversionService';
import { saveToLibrary, requestSavePermission } from './mediaLibraryService';
import { deleteFile } from './conversionService';

/**
 * Run batch conversion: for each job item, convert then optionally save to library.
 * Updates store progress and results. Call after startConversion().
 */
export async function runBatchConversion(options: {
  saveToPhotoLibrary: boolean;
  onProgress?: (current: number, total: number) => void;
}): Promise<{ savedCount: number; errorCount: number }> {
  const { saveToPhotoLibrary, onProgress } = options;
  const { jobItems, updateJobItem, setOverallProgress, finishConversion } = useConversionStore.getState();
  const preferences = usePreferencesStore.getState().preferences;
  const total = jobItems.length;
  let savedCount = 0;
  let errorCount = 0;

  if (total === 0) {
    finishConversion();
    return { savedCount: 0, errorCount: 0 };
  }

  let hasSavePermission = false;
  if (saveToPhotoLibrary) {
    hasSavePermission = await requestSavePermission();
    if (!hasSavePermission) {
      // Continue conversion but skip saving
    }
  }

  for (let i = 0; i < jobItems.length; i++) {
    const item = jobItems[i];
    useConversionStore.getState().updateJobItem(item.queuedImage.id, { status: 'converting', progress: 0 });

    const result = await convertOne(item.queuedImage, preferences);

    if (result.success && result.outputPath) {
      useConversionStore.getState().updateJobItem(item.queuedImage.id, {
        status: 'done',
        result,
        progress: 1,
      });

      if (saveToPhotoLibrary && hasSavePermission) {
        try {
          await saveToLibrary(result.outputPath);
          savedCount++;
        } catch {
          errorCount++;
        }
        try {
          await deleteFile(result.outputPath);
        } catch {
          // best-effort cleanup
        }
      }
    } else {
      useConversionStore.getState().updateJobItem(item.queuedImage.id, {
        status: 'error',
        result,
        progress: 0,
      });
      errorCount++;
    }

    const progress = (i + 1) / total;
    useConversionStore.getState().setOverallProgress(progress);
    onProgress?.(i + 1, total);
  }

  useConversionStore.getState().finishConversion();
  return { savedCount, errorCount };
}
