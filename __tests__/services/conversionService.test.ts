/**
 * Unit tests for conversion service (with mocked native module and file system).
 */

import * as FileSystem from 'expo-file-system';
import { getFileSizeBytes, convertOne, deleteFile } from '@/services/conversionService';
import type { QueuedImage, UserPreferences } from '@/types';

const mockPreferences: UserPreferences = {
  outputFormat: 'jpg',
  jpgQuality: 0.9,
  preserveMetadata: true,
};

const mockQueuedImage: QueuedImage = {
  id: 'test-1',
  uri: 'file:///mock/photo.heic',
  fileName: 'photo.heic',
  fileSizeBytes: 1000000,
  isHeic: true,
};

describe('getFileSizeBytes', () => {
  it('returns size from getInfoAsync', async () => {
    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValueOnce({
      exists: true,
      size: 2048,
    });
    const size = await getFileSizeBytes('file:///mock/file.jpg');
    expect(size).toBe(2048);
  });

  it('returns 0 when size is missing', async () => {
    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValueOnce({
      exists: true,
    });
    const size = await getFileSizeBytes('file:///mock/file.jpg');
    expect(size).toBe(0);
  });
});

describe('convertOne', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true, size: 500000 });
  });

  it('returns success and output path when native converter succeeds', async () => {
    const result = await convertOne(mockQueuedImage, mockPreferences);
    expect(result.queuedImageId).toBe('test-1');
    expect(result.success).toBe(true);
    expect(result.outputPath).toBeDefined();
    expect(result.outputSizeBytes).toBe(500000);
  });
});

describe('deleteFile', () => {
  it('calls deleteAsync when file exists', async () => {
    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true });
    await deleteFile('file:///mock/temp.jpg');
    expect(FileSystem.deleteAsync).toHaveBeenCalled();
  });
});
