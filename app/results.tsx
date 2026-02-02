/**
 * Results screen: success animation and before/after file size summary.
 * Shown after batch conversion completes. Option to go back and convert more or clear queue.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { useRouter } from 'expo-router';
import { useConversionStore } from '@/store';
import { SuccessAnimation } from '@/components';
import { formatFileSize } from '@/utils';

export default function ResultsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const jobItems = useConversionStore((s) => s.jobItems);
  const clearQueue = useConversionStore((s) => s.clearQueue);
  const resetJob = useConversionStore((s) => s.resetJob);

  const done = jobItems.filter((i) => i.status === 'done');
  const errors = jobItems.filter((i) => i.status === 'error');
  const totalOriginal = jobItems.reduce((sum, i) => sum + i.queuedImage.fileSizeBytes, 0);
  const totalConverted = done.reduce(
    (sum, i) => sum + (i.result?.outputSizeBytes ?? 0),
    0
  );

  const textColor = isDark ? '#fff' : '#000';
  const subColor = isDark ? '#999' : '#666';

  const handleDone = () => {
    resetJob();
    clearQueue();
    router.replace('/');
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#000' : '#fff' }]}>
      <SuccessAnimation
        title="Conversion complete"
        subtitle={
          errors.length > 0
            ? `${done.length} saved, ${errors.length} failed`
            : `${done.length} image(s) converted`
        }
        textColor={textColor}
      />
      <View style={[styles.summary, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }]}>
        <Text style={[styles.summaryTitle, { color: textColor }]}>Before / After</Text>
        <Text style={[styles.summaryRow, { color: subColor }]}>
          Total size: {formatFileSize(totalOriginal)} → {formatFileSize(totalConverted)}
        </Text>
      </View>
      <TouchableOpacity
        style={[styles.doneBtn, { backgroundColor: isDark ? '#0A84FF' : '#007AFF' }]}
        onPress={handleDone}
        activeOpacity={0.8}
      >
        <Text style={styles.doneBtnText}>Done</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summary: {
    padding: 20,
    borderRadius: 12,
    marginTop: 24,
    marginBottom: 24,
    alignSelf: 'stretch',
  },
  summaryTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 8,
  },
  summaryRow: {
    fontSize: 15,
  },
  doneBtn: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 14,
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  doneBtnText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
});
