import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export async function getAuthItemAsync(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return typeof window === 'undefined' ? null : window.sessionStorage.getItem(key);
  }

  return SecureStore.getItemAsync(key);
}

export async function setAuthItemAsync(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') {
      throw new Error('Browser storage is unavailable.');
    }
    window.sessionStorage.setItem(key, value);
    return;
  }

  await SecureStore.setItemAsync(key, value);
}

export async function deleteAuthItemAsync(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') {
      throw new Error('Browser storage is unavailable.');
    }
    window.sessionStorage.removeItem(key);
    return;
  }

  await SecureStore.deleteItemAsync(key);
}
