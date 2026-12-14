import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { deleteUserAdmin } from '../../api';

const ROLE_COLORS = {
  student: '#7CFF7C',
  customer: '#FFD166',
  college: '#66B3FF',
};

const ROLE_LABELS = {
  student: 'Студент',
  customer: 'Заказчик',
  college: 'Колледж',
};

export default function UsersTab({ users, onReload }) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = users.filter(u => {
    if (filter !== 'all' && u.role !== filter) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const confirmDelete = (user) => {
    Alert.alert(
      'Удалить пользователя?',
      `${user.name} (${user.email}) будет удалён безвозвратно.`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить', style: 'destructive',
          onPress: async () => {
            try {
              await deleteUserAdmin(user.id);
              onReload();
            } catch (e) {
              Alert.alert('Ошибка', e.message);
            }
          },
        },
      ]
    );
  };

  const FILTERS = [
    { key: 'all', label: 'Все' },
    { key: 'student', label: 'Студенты' },
    { key: 'customer', label: 'Заказчики' },
    { key: 'college', label: 'Колледжи' },
  ];

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color="rgba(255,255,255,0.6)" />
        <TextInput
          style={styles.searchInput}
          placeholder="Поиск по имени или email"
          placeholderTextColor="rgba(255,255,255,0.5)"
          value={query}
          onChangeText={setQuery}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}>
        {FILTERS.map(f => (
          <TouchableOpacity key={f.key}
            onPress={() => setFilter(f.key)}
            style={[styles.chip, filter === f.key && styles.chipActive]}>
            <Text style={[styles.chipText, filter === f.key && styles.chipTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.content}>
        {filtered.length === 0 ? (
          <Text style={styles.empty}>Никого не найдено</Text>
        ) : filtered.map(u => (
          <View key={u.id} style={styles.userCard}>
            <View style={[styles.avatar, { backgroundColor: (ROLE_COLORS[u.role] || '#999') + '40' }]}>
              <Text style={[styles.avatarText, { color: ROLE_COLORS[u.role] || '#999' }]}>
                {u.name[0]?.toUpperCase() || '?'}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{u.name}</Text>
              <Text style={styles.email}>{u.email}</Text>
              <View style={styles.metaRow}>
                <View style={[styles.roleBadge, { borderColor: ROLE_COLORS[u.role] || '#999' }]}>
                  <Text style={[styles.roleText, { color: ROLE_COLORS[u.role] || '#999' }]}>
                    {ROLE_LABELS[u.role] || u.role}
                  </Text>
                </View>
                {!!u.college_name && (
                  <Text style={styles.college}>{u.college_name}</Text>
                )}
              </View>
            </View>

            <TouchableOpacity onPress={() => confirmDelete(u)} style={styles.deleteBtn}>
              <Ionicons name="trash-outline" size={18} color="#FF8888" />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12, paddingHorizontal: 12,
    marginHorizontal: 16, marginTop: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  searchInput: {
    flex: 1, color: '#FFF',
    paddingVertical: 10, paddingHorizontal: 8, fontSize: 14,
  },
  filtersRow: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  chipActive: { backgroundColor: '#009900', borderColor: '#009900' },
  chipText: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: '#FFF' },
  content: { padding: 16, paddingTop: 0 },
  userCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14, padding: 12, marginBottom: 8,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  avatar: {
    width: 42, height: 42, borderRadius: 21,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { fontWeight: '700', fontSize: 16 },
  name: { fontSize: 15, fontWeight: '600', color: '#FFF' },
  email: { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  roleBadge: {
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6,
    borderWidth: 1,
  },
  roleText: { fontSize: 10, fontWeight: '700' },
  college: { fontSize: 11, color: 'rgba(255,255,255,0.5)' },
  deleteBtn: { padding: 8 },
  empty: { color: 'rgba(255,255,255,0.5)', fontSize: 13, textAlign: 'center', marginTop: 40 },
});