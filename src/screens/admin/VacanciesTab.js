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
import { deleteVacancy } from '../../api';
import { formatSalary } from '../../format';

export default function VacanciesTab({ vacancies, onReload }) {
  const [query, setQuery] = useState('');

  const filtered = vacancies.filter(v => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      v.title.toLowerCase().includes(q) ||
      v.company.toLowerCase().includes(q) ||
      (v.city || '').toLowerCase().includes(q)
    );
  });

  const confirmDelete = (v) => {
    Alert.alert(
      'Удалить вакансию?',
      `«${v.title}» от ${v.company} будет удалена.`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить', style: 'destructive',
          onPress: async () => {
            try {
              await deleteVacancy(v.id);
              onReload();
            } catch (e) {
              Alert.alert('Ошибка', e.message);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color="rgba(255,255,255,0.6)" />
        <TextInput
          style={styles.searchInput}
          placeholder="Поиск по названию, компании, городу"
          placeholderTextColor="rgba(255,255,255,0.5)"
          value={query}
          onChangeText={setQuery}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {filtered.length === 0 ? (
          <Text style={styles.empty}>Ничего не найдено</Text>
        ) : filtered.map(v => (
          <View key={v.id} style={styles.card}>
            <View style={{ flex: 1 }}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{v.title}</Text>
                {!!v.is_demo && (
                  <View style={styles.demoBadge}>
                    <Text style={styles.demoText}>ДЕМО</Text>
                  </View>
                )}
              </View>
              <Text style={styles.company}>{v.company}</Text>
              <Text style={styles.meta}>{formatSalary(v.salary)} · {v.city}</Text>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity onPress={() => confirmDelete(v)} style={styles.actionBtn}>
                <Ionicons name="trash-outline" size={18} color="#FF8888" />
              </TouchableOpacity>
            </View>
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
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '600', color: '#FFF' },
  demoBadge: {
    backgroundColor: 'rgba(255,209,102,0.2)',
    paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4,
    borderWidth: 1, borderColor: '#FFD166',
  },
  demoText: { fontSize: 9, color: '#FFD166', fontWeight: '700' },
  company: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  meta: { fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 4 },
  actions: { flexDirection: 'column', gap: 4 },
  actionBtn: { padding: 8 },
  empty: { color: 'rgba(255,255,255,0.5)', fontSize: 13, textAlign: 'center', marginTop: 40 },
});