import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  clearSearchHistory,
  fetchVacancies,
  filterVacancies,
  getSearchHistory,
  POPULAR_QUERIES,
  saveSearchQuery,
  SPECIALTIES,
} from '../api';
import { formatSalary } from '../format';
import {
  cardGradient,
  fonts
} from '../theme';

export default function SearchScreen() {
  const navigation = useNavigation();
  const inputRef = useRef(null);

  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState('all');
  const [vacancies, setVacancies] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
    setTimeout(() => inputRef.current?.focus(), 300);
  }, []);

  const load = async () => {
    try {
      const data = await fetchVacancies();
      setVacancies(data);
      const h = await getSearchHistory();
      setHistory(h);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async () => {
    if (query.trim()) {
      await saveSearchQuery(query);
      const h = await getSearchHistory();
      setHistory(h);
    }
    Keyboard.dismiss();
  };

  const pickQuery = (q) => {
    setQuery(q);
    Keyboard.dismiss();
  };

  const clearHistory = async () => {
    await clearSearchHistory();
    setHistory([]);
  };

  const results = filterVacancies(vacancies, { query, specialty });
  const showResults = query.trim().length > 0 || specialty !== 'all';

  return (
    <View style={styles.container}>
      {/* Верхняя строка — поле ввода */}
      <View style={styles.topRow}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.searchPill}>
          <Ionicons name="search" size={16} color="rgba(255,255,255,0.7)" />
          <TextInput
            ref={inputRef}
            placeholder="Что ищем?"
            placeholderTextColor="rgba(255,255,255,0.5)"
            style={[styles.searchInput, { fontFamily: fonts.regular }]}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={onSubmit}
            returnKeyType="search"
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={18} color="rgba(255,255,255,0.6)" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Специальности — чипсы */}
        <Text style={[styles.sectionTitle, { fontFamily: fonts.semiBold }]}>
          Специальность
        </Text>
        <View style={styles.chipsWrap}>
          {SPECIALTIES.map(s => {
            const active = specialty === s.key;
            return (
              <TouchableOpacity
                key={s.key}
                onPress={() => setSpecialty(active ? 'all' : s.key)}
                style={[styles.chip, active && styles.chipActive]}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.chipText,
                    { fontFamily: fonts.semiBold },
                    active && styles.chipTextActive,
                  ]}
                >
                  {s.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Если поиск пустой — подсказки */}
        {!showResults && (
          <>
            {/* Популярные запросы */}
            <Text style={[styles.sectionTitle, { fontFamily: fonts.semiBold }]}>
              Популярное
            </Text>
            <View style={styles.listWrap}>
              {POPULAR_QUERIES.map((q, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => pickQuery(q)}
                  style={styles.listItem}
                  activeOpacity={0.7}
                >
                  <Ionicons name="trending-up" size={16} color="#73EB00" />
                  <Text style={[styles.listText, { fontFamily: fonts.regular }]}>
                    {q}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* История */}
            {history.length > 0 && (
              <>
                <View style={styles.historyHeader}>
                  <Text style={[styles.sectionTitle, { fontFamily: fonts.semiBold }]}>
                    История
                  </Text>
                  <TouchableOpacity onPress={clearHistory} activeOpacity={0.7}>
                    <Text style={[styles.clearText, { fontFamily: fonts.regular }]}>
                      Очистить
                    </Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.listWrap}>
                  {history.map((q, i) => (
                    <TouchableOpacity
                      key={i}
                      onPress={() => pickQuery(q)}
                      style={styles.listItem}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="time-outline" size={16} color="#5A7A5A" />
                      <Text style={[styles.listText, { fontFamily: fonts.regular }]}>
                        {q}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
          </>
        )}

        {/* Результаты */}
        {showResults && (
          <>
            <Text style={[styles.sectionTitle, { fontFamily: fonts.semiBold }]}>
              Найдено: {results.length}
            </Text>

            {loading ? (
              <ActivityIndicator size="large" color="#102D24" style={{ marginTop: 40 }} />
            ) : results.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Ionicons name="search-outline" size={40} color="rgba(16,45,36,0.4)" />
                <Text style={[styles.emptyText, { fontFamily: fonts.regular }]}>
                  Ничего не найдено
                </Text>
              </View>
            ) : (
              results.map(v => (
                <TouchableOpacity
                  key={v.id}
                  activeOpacity={0.85}
                  onPress={() => {
                    onSubmit();
                    navigation.navigate('VacancyDetail', { vacancy: v });
                  }}
                >
                  <LinearGradient
                    colors={cardGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.card}
                  >
                    <View style={styles.cardLogo}>
                      <Ionicons name="briefcase" size={24} color="#FFFFFF" />
                    </View>
                    <View style={styles.cardBody}>
                      <View style={styles.cardTitleRow}>
                        <Text
                          style={[styles.cardTitle, { fontFamily: fonts.bold }]}
                          numberOfLines={1}
                        >
                          {v.title}
                        </Text>
                        {v.specialty ? (
                          <View style={styles.specialtyBadge}>
                            <Text style={styles.specialtyText}>
                              {SPECIALTIES.find(s => s.key === v.specialty)?.label || v.specialty}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <Text
                        style={[styles.cardInfo, { fontFamily: fonts.regular }]}
                        numberOfLines={1}
                      >
                        {v.company} · {formatSalary(v.salary)} · {v.city}
                      </Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              ))
            )}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 10,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#102D24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#102D24',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 11,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    padding: 0,
  },

  content: { paddingHorizontal: 16, paddingBottom: 40 },

  sectionTitle: {
    fontSize: 13,
    color: '#102D24',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 16,
    marginBottom: 10,
  },

  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(16, 45, 36, 0.08)',
  },
  chipActive: {
    backgroundColor: '#102D24',
  },
  chipText: {
    fontSize: 12,
    color: '#102D24',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },

  listWrap: {
    gap: 4,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  listText: {
    fontSize: 14,
    color: '#1A1A1A',
  },

  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clearText: {
    fontSize: 13,
    color: '#C0392B',
    marginTop: 16,
    marginBottom: 10,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 72,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 11,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(115, 235, 0, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  cardLogo: {
    width: '25%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(115, 235, 0, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    fontSize: 15,
    color: '#FFFFFF',
    flex: 1,
  },
  specialtyBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(115, 235, 0, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(115, 235, 0, 0.5)',
  },
  specialtyText: {
    fontSize: 9,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  cardInfo: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },

  emptyWrap: {
    alignItems: 'center',
    marginTop: 60,
    gap: 8,
  },
  emptyText: {
    fontSize: 15,
    color: '#102D24',
    marginTop: 8,
  },
});