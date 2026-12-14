import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View,
} from 'react-native';
import { createVacancy, fetchVacancies } from '../api';
import { fonts, textShadowSoft } from '../theme';

export default function CustomerHome({ user }) {
  const [form, setForm] = useState({
    title: '', company: '', salary: '', city: '', description: '',
  });
  const [vacancies, setVacancies] = useState([]);
  const [showForm, setShowForm] = useState(true);

  const load = async () => {
    const data = await fetchVacancies();
    setVacancies(data.filter(v => v.customer_id === user.id));
  };

  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!form.title || !form.company) {
      Alert.alert('Заполните поля', 'Название и компания обязательны');
      return;
    }
    await createVacancy({ ...form, customer_id: user.id });
    setForm({ title: '', company: '', salary: '', city: '', description: '' });
    load();
    Alert.alert('Готово', 'Вакансия опубликована');
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.greeting, { fontFamily: fonts.regular }, textShadowSoft]}>
            Кабинет заказчика
          </Text>
          <Text style={[styles.headerTitle, { fontFamily: fonts.bold }, textShadowSoft]}>
            {user.name}
          </Text>
        </View>

        {/* Кнопка "Создать вакансию" */}
        <TouchableOpacity
          onPress={() => setShowForm(!showForm)}
          style={styles.toggleWrap}
          activeOpacity={0.85}
        >
          <View style={styles.toggleBtn}>
            <Ionicons
              name={showForm ? 'close' : 'add'}
              size={22}
              color="#FFFFFF"
            />
            <Text style={[styles.toggleText, { fontFamily: fonts.semiBold }, textShadowSoft]}>
              {showForm ? 'Свернуть форму' : 'Создать вакансию'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Форма */}
        {showForm && (
          <View style={styles.form}>
            <Text style={[styles.sectionTitle, { fontFamily: fonts.semiBold }, textShadowSoft]}>
              Новая вакансия
            </Text>

            <TextInput
              style={[styles.input, { fontFamily: fonts.regular }]}
              placeholder="Должность"
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={form.title}
              onChangeText={t => setForm({ ...form, title: t })}
            />
            <TextInput
              style={[styles.input, { fontFamily: fonts.regular }]}
              placeholder="Компания"
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={form.company}
              onChangeText={t => setForm({ ...form, company: t })}
            />
            <TextInput
              style={[styles.input, { fontFamily: fonts.regular }]}
              placeholder="Зарплата (например, 350 ₽/час)"
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={form.salary}
              onChangeText={t => setForm({ ...form, salary: t })}
            />
            <TextInput
              style={[styles.input, { fontFamily: fonts.regular }]}
              placeholder="Город"
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={form.city}
              onChangeText={t => setForm({ ...form, city: t })}
            />
            <TextInput
              style={[styles.input, styles.textArea, { fontFamily: fonts.regular }]}
              placeholder="Описание"
              placeholderTextColor="rgba(255,255,255,0.5)"
              multiline
              value={form.description}
              onChangeText={t => setForm({ ...form, description: t })}
            />

            <TouchableOpacity onPress={submit} activeOpacity={0.85}>
              <View style={styles.submitBtn}>
                <Text style={[styles.submitText, { fontFamily: fonts.semiBold }, textShadowSoft]}>
                  Опубликовать
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Мои вакансии */}
        <Text style={[styles.sectionTitle, { fontFamily: fonts.semiBold }, textShadowSoft]}>
          Мои вакансии
        </Text>
        {vacancies.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="briefcase-outline" size={20} color="rgba(255,255,255,0.6)" />
            <Text style={[styles.emptyText, { fontFamily: fonts.regular }, textShadowSoft]}>
              Пока нет вакансий
            </Text>
          </View>
        ) : vacancies.map(v => (
          <View key={v.id} style={styles.card}>
            <View style={styles.cardIconCircle}>
              <Ionicons name="briefcase" size={20} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { fontFamily: fonts.semiBold }, textShadowSoft]}>
                {v.title}
              </Text>
              <Text style={[styles.cardCompany, { fontFamily: fonts.regular }, textShadowSoft]}>
                {v.company}
              </Text>
              <Text style={[styles.cardMeta, { fontFamily: fonts.medium }, textShadowSoft]}>
                {v.salary} · {v.city}
              </Text>
            </View>
          </View>
        ))}

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  header: { paddingTop: 60, paddingBottom: 16 },
  greeting: { fontSize: 14, color: 'rgba(255,255,255,0.85)' },
  headerTitle: {
    fontSize: 28,
    color: '#FFFFFF',
    marginTop: 4,
  },
  content: { paddingHorizontal: 16, paddingBottom: 40 },

  toggleWrap: { marginBottom: 12 },
  toggleBtn: {
    flexDirection: 'row',
    gap: 8,
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#102D24',
    borderWidth: 1,
    borderColor: 'rgba(57, 255, 20, 0.3)',
  },
  toggleText: { color: '#FFFFFF', fontSize: 15 },

  form: {
    backgroundColor: '#102D24',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(57, 255, 20, 0.2)',
  },
  sectionTitle: {
    fontSize: 13,
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
    marginLeft: 4,
  },
  input: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    fontSize: 15,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(57, 255, 20, 0.15)',
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  submitBtn: {
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
    backgroundColor: 'rgba(57, 255, 20, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(57, 255, 20, 0.5)',
  },
  submitText: { color: '#39FF14', fontSize: 15 },

  emptyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#102D24',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(57, 255, 20, 0.15)',
  },
  emptyText: { fontSize: 13, color: 'rgba(255,255,255,0.8)' },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#102D24',
    borderRadius: 50,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(57, 255, 20, 0.15)',
  },
  cardIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(57, 255, 20, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardTitle: { fontSize: 15, color: '#FFFFFF' },
  cardCompany: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  cardMeta: {
    fontSize: 12,
    color: '#39FF14',
    marginTop: 4,
  },
});