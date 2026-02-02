/**
 * Hydrates Zustand preferences from AsyncStorage on app load
 * and persists changes when user updates settings.
 */

import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePreferencesStore } from './useConversionStore';
import type { UserPreferences } from '@/types';

const PREFERENCES_KEY = '@switchpic/preferences';

export function usePreferencesPersistence() {
  const { preferences, setPreferences, hydrate } = usePreferencesStore();

  useEffect(() => {
    AsyncStorage.getItem(PREFERENCES_KEY)
      .then((raw) => {
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as UserPreferences;
            hydrate(parsed);
          } catch {
            // ignore invalid stored data
          }
        }
      })
      .catch(() => {});
  }, [hydrate]);

  useEffect(() => {
    AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences)).catch(() => {});
  }, [preferences]);

  return { preferences, setPreferences };
}
