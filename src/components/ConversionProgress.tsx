/**
 * Progress display for batch conversion.
 * Overall progress bar + optional per-image list with status (pending / converting / done / error).
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { ConversionJobItem } from '@/types';
import { formatFileSize } from '@/utils';

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  overallLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  overallBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(128,128,128,0.3)',
    overflow: 'hidden',
    marginBottom: 24,
  },
  overallFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#34C759',
  },
  list: {
    gap: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(128,128,128,0.1)',
  },
  itemName: {
    fontSize: 14,
    flex: 1,
  },
  itemStatus: {
    fontSize: 12,
    marginLeft: 8,
  },
  itemSize: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});

interface ConversionProgressProps {
  jobItems: ConversionJobItem[];
  overallProgress: number;
  textColor?: string;
  subTextColor?: string;
}

export function ConversionProgress({
  jobItems,
  overallProgress,
  textColor = '#000',
  subTextColor = '#666',
}: ConversionProgressProps) {
  const doneCount = jobItems.filter((i) => i.status === 'done').length;
  const total = jobItems.length;

  return (
    <View style={styles.container}>
      <Text style={[styles.overallLabel, { color: textColor }]}>
        Converting… {doneCount} / {total}
      </Text>
      <View style={styles.overallBar}>
        <View
          style={[
            styles.overallFill,
            { width: `${Math.round(overallProgress * 100)}%` },
          ]}
        />
      </View>
      <View style={styles.list}>
        {jobItems.map((item) => (
          <View key={item.queuedImage.id} style={styles.item}>
            <View style={{ flex: 1 }}>
              <Text
                style={[styles.itemName, { color: textColor }]}
                numberOfLines={1}
                ellipsizeMode="middle"
              >
                {item.queuedImage.fileName ?? 'Image'}
              </Text>
              {item.status === 'done' && item.result?.outputSizeBytes != null && (
                <Text style={[styles.itemSize, { color: subTextColor }]}>
                  {formatFileSize(item.queuedImage.fileSizeBytes)} →{' '}
                  {formatFileSize(item.result.outputSizeBytes)}
                </Text>
              )}
            </View>
            <Text
              style={[
                styles.itemStatus,
                {
                  color:
                    item.status === 'done'
                      ? '#34C759'
                      : item.status === 'error'
                        ? '#FF3B30'
                        : item.status === 'converting'
                          ? '#007AFF'
                          : subTextColor,
                },
              ]}
            >
              {item.status === 'pending'
                ? 'Pending'
                : item.status === 'converting'
                  ? 'Converting…'
                  : item.status === 'done'
                    ? 'Done'
                    : 'Error'}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
