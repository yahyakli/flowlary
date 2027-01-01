import * as SecureStore from 'expo-secure-store';

const tokenKey = 'flowlary-mobile-access-token';

export function getAccessToken() {
  return SecureStore.getItemAsync(tokenKey);
}

export function saveAccessToken(token: string) {
  return SecureStore.setItemAsync(tokenKey, token);
}

export function clearAccessToken() {
  return SecureStore.deleteItemAsync(tokenKey);
}
