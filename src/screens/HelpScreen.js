import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '../theme';

const SUPPORT_EMAIL = 'studyjob.service@gmail.com';

const FAQ = [
  {
    q: 'Как откликнуться на вакансию?',
    a: 'Откройте вакансию на главной и нажмите «Откликнуться». Следить за статусом можно во вкладке «Отклики».',
    roles: ['student'],
  },
  {
    q: 'Что значат статусы откликов?',
    a: '«Отправлен» — заказчик ещё не открывал отклик. «Просмотрен» — заказчик его увидел. «Приглашение» — вас приглашают. «Отклонён» — заказчик выбрал другого.',
    roles: ['student'],
  },
  {
    q: 'Как создать вакансию?',
    a: 'На главной нажмите «Создать вакансию», заполните поля и выберите специальность. Опубликованные вакансии видны всем студентам.',
    roles: ['customer'],
  },
  {
    q: 'Как пригласить студента?',
    a: 'Во вкладке «Отклики» нажмите «Пригласить» или «Отклонить» под нужным откликом. Студент сразу увидит новый статус.',
    roles: ['customer'],
  },
  {
    q: 'Как колледж видит своих студентов?',
    a: 'Колледж и студенты связываются по одинаковой аббревиатуре, например «РКСИ». Её можно указать или изменить в профиле.',
    roles: ['student', 'college'],
  },
  {
    q: 'Что показывает панель колледжа?',
    a: 'Список студентов колледжа, сколько у них откликов и приглашений. Нажмите на студента, чтобы увидеть его отклики и статусы.',
    roles: ['college'],
  },
  {
    q: 'Как поменять фото и имя?',
    a: 'Откройте «Аккаунт» → «Профиль». Там можно выбрать или удалить фото и изменить имя.',
  },
  {
    q: 'Я забыл пароль',
    a: 'На экране входа нажмите «Забыли пароль?», введите почту и код из письма, затем задайте новый пароль. Код действует 10 минут.',
  },
  {
    q: 'Пишет «Нет связи с сервером»',
    a: 'Проверьте интернет. Если он есть, а ошибка остаётся, сервер временно недоступен. Попробуйте позже.',
  },
];

export default function HelpScreen({ user, navigation }) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(null);

  const items = FAQ.filter(f => !f.roles || f.roles.includes(user?.role));

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerPill} activeOpacity={0.85}>
          <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
          <Text style={[styles.headerTitle, { fontFamily: fonts.bold }]}>Помощь</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.label, { fontFamily: fonts.semiBold }]}>ЧАСТЫЕ ВОПРОСЫ</Text>

        {items.map((f, i) => {
          const isOpen = open === i;
          return (
            <TouchableOpacity
              key={f.q}
              activeOpacity={0.85}
              onPress={() => setOpen(isOpen ? null : i)}
              style={styles.card}
            >
              <View style={styles.cardRow}>
                <Text style={[styles.question, { fontFamily: fonts.semiBold }]}>{f.q}</Text>
                <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color="#247F2D" />
              </View>
              {isOpen && <Text style={[styles.answer, { fontFamily: fonts.regular }]}>{f.a}</Text>}
            </TouchableOpacity>
          );
        })}

        {SUPPORT_EMAIL ? (
          <TouchableOpacity
            onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
            activeOpacity={0.85}
            style={styles.contactBtn}
          >
            <Ionicons name="mail-outline" size={18} color="#FFFFFF" />
            <Text style={[styles.contactText, { fontFamily: fonts.semiBold }]}>Написать нам</Text>
          </TouchableOpacity>
        ) : null}

        <View style={{ height: 60 }} />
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
  content: { paddingHorizontal: 16, paddingTop: 4 },
  label: { fontSize: 13, color: '#247F2D', letterSpacing: 0.5, marginBottom: 10, marginLeft: 4 },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, marginBottom: 10,
    borderWidth: 1, borderColor: '#E0E0E0',
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  question: { flex: 1, fontSize: 15, color: '#102D24' },
  answer: { fontSize: 14, color: '#6B6B6B', lineHeight: 20, marginTop: 10 },
  contactBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#247F2D', borderRadius: 999, paddingVertical: 14, marginTop: 10,
  },
  contactText: { color: '#FFFFFF', fontSize: 15 },
});
