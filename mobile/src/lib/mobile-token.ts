import * as SecureStore from 'expo-secure-store';

const tokenKey = 'flowlary-mobile-access-token';

export function getAccessToken() {
  return SecureStore.getItemAsync(tokenKey);
}

export function saveAccessToken(token: unknown) {
  if (typeof token !== 'string' || token.length === 0) {
    throw new Error('Sign-in did not return a valid session token. Please try again.');
  }
  return SecureStore.setItemAsync(tokenKey, token);
}

export function clearAccessToken() {
  return SecureStore.deleteItemAsync(tokenKey);
}
