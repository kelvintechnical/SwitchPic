/**
 * Bottom sheet for conversion settings.
 * Output format (JPG/PNG), JPG quality slider (60–100), preserve metadata toggle.
 * Uses @gorhom/bottom-sheet for iOS-native feel.
 */

import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePreferencesStore } from '@/store';
import { useHaptics } from '@/hooks';
import { formatFileSize } from '@/utils';
import type { OutputFormat } from '@/types';
import { qualityToSlider, sliderToQuality } from '@/utils/format';

/** Simple quality slider: 60–100 with step 5 (avoids extra deps; replace with @react-native-community/slider if desired). */
function QualitySlider({
  value,
  onValueChange,
  minimumValue = 60,
  maximumValue = 100,
  step = 5,
}: {
  value: number;
  onValueChange: (v: number) => void;
  minimumValue?: number;
  maximumValue?: number;
  step?: number;
}) {
  const inc = () => {
    const next = Math.min(maximumValue, value + step);
    onValueChange(next);
  };
  const dec = () => {
    const next = Math.max(minimumValue, value - step);
    onValueChange(next);
  };
  return (
    <View style={sheetStyles.sliderRow}>
      <TouchableOpacity onPress={dec} style={sheetStyles.sliderBtn}>
        <Text style={sheetStyles.sliderBtnText}>−</Text>
      </TouchableOpacity>
      <Text style={sheetStyles.sliderValue}>{value}</Text>
      <TouchableOpacity onPress={inc} style={sheetStyles.sliderBtn}>
        <Text style={sheetStyles.sliderBtnText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const sheetStyles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  sliderValue: {
    fontSize: 18,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'center',
  },
  sliderBtn: {
    padding: 12,
    backgroundColor: 'rgba(128,128,128,0.2)',
    borderRadius: 8,
  },
  sliderBtnText: {
    fontSize: 20,
    fontWeight: '600',
  },
  formatRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  formatBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
  },
  formatBtnActive: {
    backgroundColor: 'rgba(0,122,255,0.2)',
    borderColor: '#007AFF',
  },
  formatBtnInactive: {
    backgroundColor: 'transparent',
    borderColor: 'rgba(128,128,128,0.4)',
  },
  formatBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

interface SettingsBottomSheetProps {
  bottomSheetRef: React.RefObject<BottomSheet | null>;
  snapPoints?: (string | number)[];
  onClose?: () => void;
}

export function SettingsBottomSheet({
  bottomSheetRef,
  snapPoints = ['45%'],
  onClose,
}: SettingsBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { preferences, setPreferences } = usePreferencesStore();
  const haptics = useHaptics();

  const setFormat = useCallback(
    (format: OutputFormat) => {
      haptics.selection();
      setPreferences({ outputFormat: format });
    },
    [setPreferences, haptics]
  );

  const setQualityFromSlider = useCallback(
    (sliderValue: number) => {
      setPreferences({ jpgQuality: sliderToQuality(sliderValue) });
    },
    [setPreferences]
  );

  const setPreserveMetadata = useCallback(
    (value: boolean) => {
      haptics.selection();
      setPreferences({ preserveMetadata: value });
    },
    [setPreferences, haptics]
  );

  const qualitySlider = qualityToSlider(preferences.jpgQuality);

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose
      onClose={onClose}
      backgroundStyle={{ backgroundColor: undefined }}
      handleIndicatorStyle={{ backgroundColor: 'rgba(128,128,128,0.6)' }}
    >
      <BottomSheetView style={[sheetStyles.container, { paddingBottom: insets.bottom + 16 }]}>
        <Text style={[sheetStyles.title, { color: '#000' }]}>Conversion settings</Text>

        <Text style={[sheetStyles.label, { color: '#000', marginBottom: 8 }]}>Output format</Text>
        <View style={sheetStyles.formatRow}>
          <TouchableOpacity
            style={[
              sheetStyles.formatBtn,
              preferences.outputFormat === 'jpg' ? sheetStyles.formatBtnActive : sheetStyles.formatBtnInactive,
            ]}
            onPress={() => setFormat('jpg')}
          >
            <Text
              style={[
                sheetStyles.formatBtnText,
                { color: preferences.outputFormat === 'jpg' ? '#007AFF' : '#666' },
              ]}
            >
              JPG
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              sheetStyles.formatBtn,
              preferences.outputFormat === 'png' ? sheetStyles.formatBtnActive : sheetStyles.formatBtnInactive,
            ]}
            onPress={() => setFormat('png')}
          >
            <Text
              style={[
                sheetStyles.formatBtnText,
                { color: preferences.outputFormat === 'png' ? '#007AFF' : '#666' },
              ]}
            >
              PNG
            </Text>
          </TouchableOpacity>
        </View>

        {preferences.outputFormat === 'jpg' && (
          <>
            <Text style={[sheetStyles.label, { color: '#000', marginBottom: 4 }]}>
              JPG quality (60–100)
            </Text>
            <QualitySlider
              value={qualitySlider}
              onValueChange={setQualityFromSlider}
              minimumValue={60}
              maximumValue={100}
              step={5}
            />
          </>
        )}

        <View style={sheetStyles.row}>
          <Text style={[sheetStyles.label, { color: '#000' }]}>Preserve metadata</Text>
          <Switch
            value={preferences.preserveMetadata}
            onValueChange={setPreserveMetadata}
            trackColor={{ false: '#767577', true: '#34C759' }}
            thumbColor="#fff"
          />
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
}
