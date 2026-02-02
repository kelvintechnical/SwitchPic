/**
 * Error message with retry button.
 * Used when conversion fails or permission is denied.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useHaptics } from '@/hooks';

const styles = StyleSheet.create({
  container: {
    padding: 24,
    alignItems: 'center',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryBtn: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    backgroundColor: '#007AFF',
  },
  retryBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

interface ErrorWithRetryProps {
  message: string;
  onRetry: () => void;
  textColor?: string;
}

export function ErrorWithRetry({
  message,
  onRetry,
  textColor = '#000',
}: ErrorWithRetryProps) {
  const haptics = useHaptics();

  const handleRetry = () => {
    haptics.light();
    onRetry();
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.message, { color: textColor }]}>{message}</Text>
      <TouchableOpacity style={styles.retryBtn} onPress={handleRetry} activeOpacity={0.8}>
        <Text style={styles.retryBtnText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );
}
