import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const AUTH_KEY = 'expense_auth';

export async function getSavedAuth(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(AUTH_KEY);
  }
  return SecureStore.getItemAsync(AUTH_KEY);
}

export async function saveAuth(value: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(AUTH_KEY, value);
    return;
  }
  await SecureStore.setItemAsync(AUTH_KEY, value);
}

export async function clearSavedAuth(): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(AUTH_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(AUTH_KEY);
}
