import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
  ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { removeAvatar, updateProfile, uploadAvatar } from '../api';
import Avatar from '../components/Avatar';
import { fonts } from '../theme';

const roleNames = { student: 'Студент', customer: 'Заказчик', college: 'Колледж' };

export default function ProfileScreen({ user, onUserUpdate, navigation }) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(user?.name || '');
  const [college, setCollege] = useState(user?.college_name || '');
  const hasCollege = user?.role === 'student' || user?.role === 'college';
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    setBusy(true);
    try {
      const updated = await fn();
      await onUserUpdate(updated);
    } catch (e) {
      Alert.alert('Профиль', e.message);
    } finally {
      setBusy(false);
    }
  };

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });
    if (res.canceled || !res.assets?.[0]?.base64) return;
    run(() => uploadAvatar(res.assets[0].base64));
  };

  const saveName = () => run(() => updateProfile(name, hasCollege ? college : undefined));
  const nameChanged =
    name.trim().length > 0 &&
    (name.trim() !== (user?.name || '') ||
      (hasCollege && college.trim() !== (user?.college_name || '')));

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerPill} activeOpacity={0.85}>
          <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
          <Text style={[styles.headerTitle, { fontFamily: fonts.bold }]}>Профиль</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.avatarWrap}>
          <Avatar user={user} size={120} />
          {busy && <ActivityIndicator style={{ marginTop: 12 }} color="#247F2D" />}
        </View>

        <View style={styles.row}>
          <TouchableOpacity onPress={pickPhoto} disabled={busy} style={styles.btnMain} activeOpacity={0.85}>
            <Text style={[styles.btnMainText, { fontFamily: fonts.semiBold }]}>Выбрать фото</Text>
          </TouchableOpacity>
          {user?.avatar_url ? (
            <TouchableOpacity onPress={() => run(removeAvatar)} disabled={busy} style={styles.btnGhost} activeOpacity={0.85}>
              <Text style={[styles.btnGhostText, { fontFamily: fonts.semiBold }]}>Удалить</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <Text style={[styles.label, { fontFamily: fonts.semiBold }]}>ИМЯ</Text>
        <TextInput
          style={[styles.input, { fontFamily: fonts.regular }]}
          value={name}
          onChangeText={setName}
          maxLength={100}
          placeholder="Ваше имя"
          placeholderTextColor="#5A7A5A"
        />
        {hasCollege && (
          <>
            <Text style={[styles.label, { fontFamily: fonts.semiBold }]}>
              {user?.role === 'college' ? 'АББРЕВИАТУРА КОЛЛЕДЖА' : 'КОЛЛЕДЖ'}
            </Text>
            <TextInput
              style={[styles.input, { fontFamily: fonts.regular }]}
              value={college}
              onChangeText={setCollege}
              maxLength={100}
              placeholder="Например, РКСИ"
              placeholderTextColor="#5A7A5A"
            />
          </>
        )}
        <TouchableOpacity
          onPress={saveName}
          disabled={busy || !nameChanged}
          style={[styles.btnMain, styles.saveBtn, (!nameChanged || busy) && styles.disabled]}
          activeOpacity={0.85}
        >
          <Text style={[styles.btnMainText, { fontFamily: fonts.semiBold }]}>Сохранить</Text>
        </TouchableOpacity>

        <Text style={[styles.label, { fontFamily: fonts.semiBold }]}>ПОЧТА</Text>
        <View style={styles.readonly}>
          <Text style={[styles.readonlyText, { fontFamily: fonts.regular }]}>{user?.email}</Text>
        </View>

        <Text style={[styles.label, { fontFamily: fonts.semiBold }]}>РОЛЬ</Text>
        <View style={styles.readonly}>
          <Text style={[styles.readonlyText, { fontFamily: fonts.regular }]}>{roleNames[user?.role] || '—'}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: { paddingHorizontal: 16, paddingBottom: 16 },
  headerPill: {
    alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: 999, paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#247F2D',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 18 },
  content: { paddingHorizontal: 16, paddingBottom: 60 },
  avatarWrap: { alignItems: 'center', marginVertical: 16 },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 12 },
  btnMain: { backgroundColor: '#247F2D', borderRadius: 999, paddingHorizontal: 22, paddingVertical: 12, alignItems: 'center' },
  btnMainText: { color: '#FFFFFF', fontSize: 14 },
  btnGhost: { borderRadius: 999, paddingHorizontal: 22, paddingVertical: 12, borderWidth: 1.5, borderColor: '#C0392B' },
  btnGhostText: { color: '#C0392B', fontSize: 14 },
  label: { fontSize: 13, color: '#247F2D', letterSpacing: 0.5, marginTop: 20, marginBottom: 8, marginLeft: 4 },
  input: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, fontSize: 16,
    color: '#102D24', borderWidth: 1, borderColor: '#E0E0E0',
  },
  saveBtn: { marginTop: 10 },
  disabled: { opacity: 0.45 },
  readonly: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E0E0E0' },
  readonlyText: { fontSize: 15, color: '#6B6B6B' },
});
