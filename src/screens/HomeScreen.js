import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createVacancy, deleteVacancy, fetchMyResponses, fetchVacancies, SPECIALTIES } from '../api';
import { formatSalary } from '../format';
import { useTabColor } from '../TabContext';
import { fonts } from '../theme';

const TAB_COLORS = ['#64D100', '#3EA03E', '#247F2D', '#1A5A2A'];

// Оплата: сумма в рублях + период
const PERIODS = [
  { key: 'hour', label: 'в час', suffix: '/час' },
  { key: 'shift', label: 'за смену', suffix: '/смену' },
  { key: 'month', label: 'в месяц', suffix: '/мес' },
];
const formatNumber = (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');

export default function HomeScreen({ user }) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef(null);
  const { progress } = useTabColor();

  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [period, setPeriod] = useState('hour');
  const [applied, setApplied] = useState([]);
  const [form, setForm] = useState({
    title: '', company: '', salary: '', city: '', description: '',
    specialty: 'it',
  });

  const canCreate = user.role === 'customer';

  const confirmDelete = (v) => {
    Alert.alert(
      'Удалить вакансию?',
      `«${v.title}» и все отклики на неё будут удалены.`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteVacancy(v.id);
              setVacancies(list => list.filter(x => x.id !== v.id));
            } catch (e) {
              Alert.alert('Ошибка', e.message);
            }
          },
        },
      ]
    );
  };

  const load = async () => {
    try {
      const data = await fetchVacancies();
      let filtered = canCreate ? data.filter(v => v.customer_id === user.id) : data;

      // Вакансии, на которые студент откликнулся, закрепляются сверху и помечаются
      if (user.role === 'student') {
        const mine = await fetchMyResponses().catch(() => []);
        const ids = mine.map(r => r.vacancy_id);
        setApplied(ids);
        filtered = [...filtered.filter(v => ids.includes(v.id)), ...filtered.filter(v => !ids.includes(v.id))];
      }
      setVacancies(filtered);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Обновляем список при каждом возврате на вкладку (например, после отклика)
  useFocusEffect(useCallback(() => { load(); }, []));

  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  const submit = async () => {
    if (!form.title || !form.company) return;
    const suffix = PERIODS.find(p => p.key === period).suffix;
    const salary = form.salary ? `${formatNumber(form.salary)} ₽${suffix}` : '';
    await createVacancy({ ...form, salary, customer_id: user.id });
    setForm({ title: '', company: '', salary: '', city: '', description: '', specialty: 'it' });
    setShowForm(false);
    load();
  };

  // Анимация хедера
  const headerStyle = useAnimatedStyle(() => {
    const p = progress ? progress.value : 0;
    return {
      backgroundColor: withTiming(interpolateColor(p, [0, 1, 2, 3], TAB_COLORS), { duration: 300 }),
    };
  });

  return (
    <View style={styles.container}>
      <View style={[styles.topRow, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={scrollToTop} activeOpacity={0.8}>
          <Animated.View style={[styles.headerPill, headerStyle]}>
            <Text style={[styles.headerText, { fontFamily: fonts.bold }]}>
              Главная
            </Text>
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Search')}
          activeOpacity={0.8}
          style={styles.searchWrapper}
        >
          <Animated.View style={[styles.searchPill, headerStyle]}>
            <Ionicons name="search" size={14} color="#FFFFFF" />
            <Text style={[styles.searchText, { fontFamily: fonts.regular }]}>
              Поиск
            </Text>
          </Animated.View>
        </TouchableOpacity>
      </View>

      {canCreate && (
        <TouchableOpacity
          onPress={() => setShowForm(!showForm)}
          activeOpacity={0.8}
          style={styles.addButtonWrap}
        >
          <Animated.View style={[styles.addButton, headerStyle]}>
            <Ionicons name={showForm ? 'close' : 'add'} size={20} color="#FFFFFF" />
            <Text style={[styles.addButtonText, { fontFamily: fonts.semiBold }]}>
              {showForm ? 'Закрыть' : 'Создать вакансию'}
            </Text>
          </Animated.View>
        </TouchableOpacity>
      )}

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); load(); }}
            tintColor="#247F2D"
          />
        }
      >
        {canCreate && showForm && (
          <View style={styles.form}>
            <TextInput style={styles.input} placeholder="Должность" placeholderTextColor="#6B6B6B" value={form.title} onChangeText={t => setForm({ ...form, title: t })} />
            <TextInput style={styles.input} placeholder="Компания" placeholderTextColor="#6B6B6B" value={form.company} onChangeText={t => setForm({ ...form, company: t })} />
            <View>
              <TextInput
                style={[styles.input, styles.salaryInput]}
                placeholder="Сумма"
                placeholderTextColor="#6B6B6B"
                keyboardType="numeric"
                maxLength={9}
                value={formatNumber(form.salary)}
                onChangeText={t => setForm({ ...form, salary: t.replace(/\D/g, '').slice(0, 7) })}
              />
              <Text style={styles.currency}>₽</Text>
            </View>
            <View style={styles.chipsWrap}>
              {PERIODS.map(p => {
                const active = period === p.key;
                return (
                  <TouchableOpacity key={p.key} onPress={() => setPeriod(p.key)} style={[styles.chip, active && styles.chipActive]} activeOpacity={0.7}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{p.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TextInput style={styles.input} placeholder="Город" placeholderTextColor="#6B6B6B" value={form.city} onChangeText={t => setForm({ ...form, city: t })} />
            <TextInput style={[styles.input, styles.textArea]} placeholder="Описание" placeholderTextColor="#6B6B6B" multiline value={form.description} onChangeText={t => setForm({ ...form, description: t })} />

            <Text style={styles.fieldLabel}>Специальность</Text>
            <View style={styles.chipsWrap}>
              {SPECIALTIES.filter(s => s.key !== 'all').map(s => {
                const active = form.specialty === s.key;
                return (
                  <TouchableOpacity key={s.key} onPress={() => setForm({ ...form, specialty: s.key })} style={[styles.chip, active && styles.chipActive]} activeOpacity={0.7}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{s.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity onPress={submit} activeOpacity={0.85}>
              <View style={styles.submitBtn}>
                <Text style={styles.submitText}>Опубликовать</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {loading ? (
          <ActivityIndicator size="large" color="#247F2D" style={{ marginTop: 40 }} />
        ) : vacancies.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Ionicons name="briefcase-outline" size={40} color="#6B6B6B" />
            <Text style={styles.emptyText}>{canCreate ? 'Пока нет вакансий' : 'Ничего не найдено'}</Text>
          </View>
        ) : (
          vacancies.map(v => (
            <TouchableOpacity key={v.id} activeOpacity={0.85} onPress={() => navigation.navigate('VacancyDetail', { vacancy: v })}>
              <LinearGradient colors={['#247F2D', '#64D100']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.card}>
                <View style={styles.cardLogo}>
                  <Ionicons name="briefcase" size={24} color="#FFFFFF" />
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardTitleRow}>
                    <Text style={[styles.cardTitle, { fontFamily: fonts.bold }]} numberOfLines={1}>{v.title}</Text>
                    {v.specialty ? (
                      <View style={styles.specialtyBadge}>
                        <Text style={styles.specialtyText}>{SPECIALTIES.find(s => s.key === v.specialty)?.label || v.specialty}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.cardInfo} numberOfLines={1}>{v.company} · {formatSalary(v.salary)} · {v.city}</Text>
                  {applied.includes(v.id) ? (
                    <View style={styles.appliedBadge}>
                      <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      <Text style={styles.appliedText}>Вы откликнулись</Text>
                    </View>
                  ) : null}
                </View>
                {canCreate && (
                  <TouchableOpacity onPress={() => confirmDelete(v)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={styles.deleteBtn} activeOpacity={0.7}>
                    <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                )}
              </LinearGradient>
            </TouchableOpacity>
          ))
        )}
        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: 24 },
  headerPill: { borderRadius: 999, paddingHorizontal: 22, paddingVertical: 14 },
  headerText: { color: '#FFFFFF', fontSize: 18 },
  searchWrapper: { flex: 1 },
  searchPill: { flexDirection: 'row', alignItems: 'center', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10, gap: 6 },
  searchText: { color: '#FFFFFF', fontSize: 13 },
  addButtonWrap: { paddingHorizontal: 16, marginBottom: 12 },
  addButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 999, paddingVertical: 12, gap: 8 },
  addButtonText: { color: '#FFFFFF', fontSize: 14 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 100 },
  form: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: '#E0E0E0' },
  input: { backgroundColor: '#F5F5F5', borderRadius: 12, padding: 12, marginBottom: 8, fontSize: 14, color: '#102D24', borderWidth: 1, borderColor: '#E0E0E0' },
  textArea: { height: 70, textAlignVertical: 'top' },
  salaryInput: { paddingRight: 36 },
  currency: { position: 'absolute', right: 14, top: 11, fontSize: 16, color: '#6B6B6B' },
  fieldLabel: { fontSize: 13, color: '#102D24', marginBottom: 8 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: '#F5F5F5', borderWidth: 1, borderColor: '#E0E0E0' },
  chipActive: { backgroundColor: '#247F2D', borderColor: '#247F2D' },
  chipText: { fontSize: 12, color: '#102D24' },
  chipTextActive: { color: '#FFFFFF' },
  submitBtn: { padding: 12, borderRadius: 12, alignItems: 'center', marginTop: 4, backgroundColor: '#247F2D' },
  submitText: { color: '#FFFFFF', fontSize: 14 },
  card: { flexDirection: 'row', alignItems: 'center', height: 72, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 11, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
  cardLogo: { width: '25%', height: '100%', borderRadius: 999, backgroundColor: 'rgba(255, 255, 255, 0.2)', alignItems: 'center', justifyContent: 'center' },
  cardBody: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardTitle: { fontSize: 15, color: '#FFFFFF', flex: 1 },
  specialtyBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, backgroundColor: 'rgba(255, 255, 255, 0.2)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.4)' },
  specialtyText: { fontSize: 9, color: '#FFFFFF', fontWeight: '700' },
  deleteBtn: { padding: 8, marginLeft: 6 },
  appliedBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255, 255, 255, 0.25)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, marginTop: 5 },
  appliedText: { fontSize: 11, color: '#FFFFFF' },
  cardInfo: { fontSize: 12, color: 'rgba(255, 255, 255, 0.9)', marginTop: 2 },
  emptyWrap: { alignItems: 'center', marginTop: 60, gap: 8 },
  emptyText: { fontSize: 15, color: '#6B6B6B', marginTop: 8 },
});