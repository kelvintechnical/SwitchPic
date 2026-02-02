/**
 * Haptic feedback hook.
 * Wraps expo-haptics for selection and success/error feedback.
 */

import * as Haptics from 'expo-haptics';

export function useHaptics() {
  const light = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const medium = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  };

  const success = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };

  const error = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  };

  const selection = () => {
    Haptics.selectionAsync().catch(() => {});
  };

  return { light, medium, success, error, selection };
}
