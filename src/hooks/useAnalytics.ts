/**
 * Analytics hook – prep for future monitoring (e.g. Firebase, Amplitude).
 * Currently no-op; implement by calling your analytics SDK here.
 */

import type { AnalyticsEvent, AnalyticsEventName } from '@/types';

export function useAnalytics() {
  const track = (name: AnalyticsEventName, properties?: Record<string, unknown>) => {
    const event: AnalyticsEvent = { name, properties };
    // TODO: Send to analytics provider when integrated
    if (__DEV__) {
      console.log('[Analytics]', event);
    }
  };

  return { track };
}
