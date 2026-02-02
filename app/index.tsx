/**
 * Home screen: Select Images, queue list, conversion settings (bottom sheet), and Convert action.
 * Handles permission request before opening picker; shows conversion progress overlay when running.
 */

import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  useColorScheme,
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import BottomSheet from '@gorhom/bottom-sheet';
import { useRouter } from 'expo-router';
import { useConversionStore, usePreferencesStore } from '@/store';
import { runBatchConversion } from '@/services';
import { useAnalytics, useHaptics } from '@/hooks';
import { SettingsBottomSheet, ConversionProgress, ErrorWithRetry } from '@/components';
import { formatFileSize, generateId } from '@/utils';
import type { QueuedImage } from '@/types';

function isHeicUri(fileName: string | null, mimeType?: string | null): boolean {
  if (!fileName) return false;
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.heic') || lower.endsWith('.heif')) return true;
  if (mimeType?.toLowerCase().includes('heic') || mimeType?.toLowerCase().includes('heif'))
    return true;
  return false;
}

function pickerAssetToQueuedImage(asset: ImagePicker.ImagePickerAsset): QueuedImage {
  const fileName = asset.fileName ?? null;
  const uri = asset.uri;
  const fileSizeBytes = asset.fileSize ?? 0;
  const isHeic = isHeicUri(fileName, asset.mimeType ?? undefined);
  return {
    id: generateId(),
    uri,
    fileName,
    fileSizeBytes,
    mimeType: asset.mimeType ?? null,
    isHeic,
    assetId: asset.assetId ?? null,
  };
}

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const { track } = useAnalytics();
  const haptics = useHaptics();
  const sheetRef = useRef<BottomSheet | null>(null);
  const [conversionError, setConversionError] = useState<string | null>(null);
  const [saveToLibrary, setSaveToLibrary] = useState(true);

  const {
    queue,
    addToQueue,
    clearQueue,
    startConversion,
    finishConversion,
    isConverting,
    jobItems,
    overallProgress,
    resetJob,
  } = useConversionStore();

  const preferences = usePreferencesStore((s) => s.preferences);

  const requestPermissionAndPick = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Photo access',
        'SwitchPic needs access to your photo library to select HEIC images.',
        [{ text: 'OK' }]
      );
      track('permission_denied', { context: 'picker' });
      return;
    }
    track('permission_requested', { context: 'picker' });
    haptics.light();

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 50,
      quality: 1,
      allowsEditing: false,
    });

    if (result.canceled || !result.assets?.length) return;

    const images = result.assets.map(pickerAssetToQueuedImage);
    addToQueue(images);
    track('images_selected', { count: images.length });
  };

  const openSettings = () => {
    haptics.selection();
    sheetRef.current?.expand();
  };

  const startConvert = async () => {
    if (queue.length === 0) {
      Alert.alert('No images', 'Select images first.');
      return;
    }
    setConversionError(null);
    startConversion();
    track('conversion_started', { count: queue.length });

    try {
      const { savedCount, errorCount } = await runBatchConversion({
        saveToPhotoLibrary: saveToLibrary,
        onProgress: (current, total) => {
          // Progress is reflected via store
        },
      });
      track('conversion_completed', { savedCount, errorCount });
      if (errorCount > 0) track('conversion_failed', { errorCount });
      router.push('/results');
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      setConversionError(message);
      track('conversion_failed', { error: message });
      finishConversion();
    }
  };

  const textColor = isDark ? '#fff' : '#000';
  const subColor = isDark ? '#999' : '#666';
  const bgColor = isDark ? '#000' : '#fff';
  const cardBg = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity
          style={[styles.primaryBtn, { backgroundColor: isDark ? '#0A84FF' : '#007AFF' }]}
          onPress={requestPermissionAndPick}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryBtnText}>Select Images</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.secondaryBtn, { borderColor: subColor }]}
          onPress={openSettings}
          activeOpacity={0.8}
        >
          <Text style={[styles.secondaryBtnText, { color: textColor }]}>
            Conversion settings
          </Text>
        </TouchableOpacity>

        {queue.length > 0 && (
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <Text style={[styles.cardTitle, { color: textColor }]}>
              {queue.length} image{queue.length !== 1 ? 's' : ''} selected
            </Text>
            {queue.slice(0, 5).map((img) => (
              <Text
                key={img.id}
                style={[styles.queueItem, { color: subColor }]}
                numberOfLines={1}
                ellipsizeMode="middle"
              >
                {img.fileName ?? 'Image'} — {formatFileSize(img.fileSizeBytes)}
              </Text>
            ))}
            {queue.length > 5 && (
              <Text style={[styles.queueItem, { color: subColor }]}>
                +{queue.length - 5} more
              </Text>
            )}
          </View>
        )}

        {queue.length > 0 && (
          <>
            <View style={styles.saveRow}>
              <Text style={[styles.label, { color: textColor }]}>Save to photo library</Text>
              <TouchableOpacity
                onPress={() => {
                  haptics.selection();
                  setSaveToLibrary((v) => !v);
                }}
                style={[styles.toggle, saveToLibrary && styles.toggleOn]}
              >
                <Text style={styles.toggleText}>{saveToLibrary ? 'On' : 'Off'}</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.convertBtn, { backgroundColor: '#34C759' }]}
              onPress={startConvert}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryBtnText}>Convert {queue.length} image(s)</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { haptics.light(); clearQueue(); }}>
              <Text style={[styles.clearText, { color: subColor }]}>Clear selection</Text>
            </TouchableOpacity>
          </>
        )}

        {conversionError && (
          <ErrorWithRetry
            message={conversionError}
            onRetry={() => setConversionError(null)}
            textColor={textColor}
          />
        )}
      </ScrollView>

      <SettingsBottomSheet bottomSheetRef={sheetRef} snapPoints={['45%']} />

      <Modal visible={isConverting} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: bgColor }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Converting…</Text>
            <ConversionProgress
              jobItems={jobItems}
              overallProgress={overallProgress}
              textColor={textColor}
              subTextColor={subColor}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  primaryBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryBtnText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
  secondaryBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 24,
  },
  secondaryBtnText: {
    fontSize: 16,
    fontWeight: '500',
  },
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 8,
  },
  queueItem: {
    fontSize: 14,
    marginBottom: 4,
  },
  saveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
  },
  toggle: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(128,128,128,0.3)',
  },
  toggleOn: {
    backgroundColor: '#34C759',
  },
  toggleText: {
    color: '#fff',
    fontWeight: '600',
  },
  convertBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  clearText: {
    fontSize: 15,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 16,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
});
