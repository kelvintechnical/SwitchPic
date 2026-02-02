/**
 * Unit tests for format utilities (file size, quality <-> slider mapping).
 */

import { formatFileSize, sliderToQuality, qualityToSlider } from '@/utils/format';

describe('formatFileSize', () => {
  it('formats zero as 0 B', () => {
    expect(formatFileSize(0)).toBe('0 B');
  });

  it('formats bytes', () => {
    expect(formatFileSize(500)).toBe('500 B');
  });

  it('formats KB with one decimal', () => {
    expect(formatFileSize(1536)).toBe('1.5 KB');
  });

  it('formats MB', () => {
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2.0 MB');
  });
});

describe('sliderToQuality', () => {
  it('maps 60 to 0', () => {
    expect(sliderToQuality(60)).toBe(0);
  });

  it('maps 100 to 1', () => {
    expect(sliderToQuality(100)).toBe(1);
  });

  it('maps 80 to 0.5', () => {
    expect(sliderToQuality(80)).toBe(0.5);
  });

  it('clamps values outside 60-100', () => {
    expect(sliderToQuality(0)).toBe(0);
    expect(sliderToQuality(200)).toBe(1);
  });
});

describe('qualityToSlider', () => {
  it('maps 0 to 60', () => {
    expect(qualityToSlider(0)).toBe(60);
  });

  it('maps 1 to 100', () => {
    expect(qualityToSlider(1)).toBe(100);
  });

  it('rounds to integer', () => {
    expect(qualityToSlider(0.5)).toBe(80);
  });
});
