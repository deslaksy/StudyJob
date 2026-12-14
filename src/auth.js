import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@studyjob_user';
const TOKEN_KEY = '@studyjob_token';

export async function saveUser(user) {
  await AsyncStorage.setItem(KEY, JSON.stringify(user));
}

export async function loadUser() {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function clearUser() {
  await AsyncStorage.multiRemove([KEY, TOKEN_KEY]);
}

export async function saveToken(token) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function getToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}
