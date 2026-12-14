import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { fetchVacancies } from '../api';
import { fonts, textShadowSoft } from '../theme';

const { width } = Dimensions.get('window');

export default function StudentHome({ user }) {
  const navigation = useNavigation();
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');

  const load = async () => {
    try {
      const data = await fetchVacancies();
      setVacancies(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const visible = vacancies.filter(v => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      v.title?.toLowerCase().includes(q) ||
      v.company?.toLowerCase().includes(q) ||
      v.city?.toLowerCase().includes(q)
    );
  });

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); load(); }}
            tintColor="#FFFFFF"
          />
        }
      >
        {/* Приветствие */}
        <View style={styles.header}>
          <Text style={[styles.greeting, { fontFamily: fonts.regular }]}>
            Привет, {user.name}
          </Text>
          <Text style={[styles.title, { fontFamily: fonts.bold }]}>
            Найди подработку
          </Text>
        </View>

        {/* Поиск */}
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color="rgba(255,255,255,0.7)" />
          <TextInput
            placeholder="Должность, компания, город"
            placeholderTextColor="rgba(255,255,255,0.5)"
            style={[styles.searchInput, { fontFamily: fonts.regular }]}
            value={query}
            onChangeText={setQuery}
          />
        </View>

        {/* Заголовок списка */}
        <Text style={[styles.sectionTitle, { fontFamily: fonts.semiBold }]}>
          Вакансии
        </Text>

        {/* Список вакансий */}
        {loading ? (
          <ActivityIndicator size="large" color="#FFFFFF" style={{ marginTop: 40 }} />
        ) : visible.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Ionicons name="search-outline" size={40} color="rgba(255,255,255,0.5)" />
            <Text style={[styles.emptyTitle, { fontFamily: fonts.semiBold }]}>
              Ничего не найдено
            </Text>
            <Text style={[styles.emptyText, { fontFamily: fonts.regular }]}>
              Попробуйте изменить запрос
            </Text>
          </View>
        ) : (
          visible.map(v => (
            <TouchableOpacity
              key={v.id}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('VacancyDetail', { vacancy: v })}
              style={styles.card}
            >
              {/* Иконка в круге */}
              <View style={styles.cardIconCircle}>
                <Ionicons name="briefcase" size={22} color="#FFFFFF" />
              </View>

              {/* Текст */}
              <View style={styles.cardBody}>
                <Text
                  style={[styles.cardTitle, { fontFamily: fonts.bold }, textShadowSoft]}
                  numberOfLines={1}
                >
                  {v.title}
                </Text>
                <Text
                  style={[styles.cardCompany, { fontFamily: fonts.regular }, textShadowSoft]}
                  numberOfLines={1}
                >
                  {v.company}
                </Text>
                <View style={styles.cardRow}>
                  <Text
                    style={[styles.cardSalary, { fontFamily: fonts.semiBold }, textShadowSoft]}
                  >
                    {v.salary}
                  </Text>
                  <Text
                    style={[styles.cardCity, { fontFamily: fonts.regular }, textShadowSoft]}
                  >
                    {v.city}
                  </Text>
                </View>
              </View>

              {/* Стрелка */}
              <Ionicons
                name="chevron-forward"
                size={20}
                color="rgba(255,255,255,0.7)"
              />
            </TouchableOpacity>
          ))
        )}

        {/* Отступ снизу — чтобы капсула не перекрывала контент */}
        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  scrollContent: { paddingHorizontal: 16, paddingTop: 60 },

  header: { marginBottom: 16 },
  greeting: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.85,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  title: {
    fontSize: 28,
    color: '#FFFFFF',
    marginTop: 4,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 15,
  },

  sectionTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    marginBottom: 12,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  // Карточка — зелёный овал
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#102D24',
    borderRadius: 50,          // почти овал
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(57, 255, 20, 0.15)',
    // Тень
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },

  cardIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(57, 255, 20, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  cardBody: { flex: 1 },
  cardTitle: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  cardCompany: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  cardSalary: {
    fontSize: 14,
    color: '#39FF14',
  },
  cardCity: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },

  emptyWrap: {
    alignItems: 'center',
    marginTop: 60,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
});