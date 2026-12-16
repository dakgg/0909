import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Linking } from 'react-native';

export const storage = AsyncStorage;

export function runWithStorageLock(key, callback) {
  return callback();
}

export function watchStorage() {
  return () => {};
}

export function watchForeground(callback) {
  const subscription = AppState.addEventListener('change', (state) => {
    if (state === 'active') callback();
  });
  return () => subscription.remove();
}

export function catalogBaseUrl() {
  return undefined;
}

export function openExternal(url) {
  return Linking.openURL(url);
}
