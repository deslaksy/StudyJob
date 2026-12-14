import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchIncomingResponses, fetchMyResponses, setResponseStatus } from '../api';
import { useTabColor } from '../TabContext';
import { fonts } from '../theme';

const STAGES = [
  { key: 'sent', title: 'Отправлен', desc: 'Заказчик получил ваш отклик' },
  { key: 'viewed', title: 'Просмотрен', desc: 'Заказчик открыл ваш профиль' },
  { key: 'invited', title: 'Приглашение', desc: 'Вас пригласили на встречу' },
];

const STATUS_LABELS = {
  sent: 'Отправлен',
  viewed: 'Просмотрен',
  invited: 'Приглашение',
  rejected: 'Отклонён',
};

const TAB_COLORS = ['#64D100', '#3EA03E', '#247F2D', '#1A5A2A'];

export default function ResponsesScreen({ user }) {
  const insets = useSafeAreaInsets();
  const { progress } = useTabColor();
  const isStudent = user?.role === 'student';
  const isCustomer = user?.role === 'customer';

  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(isStudent || isCustomer);
  const [error, setError] = useState('');

  // Обновляем список каждый раз, когда открывают вкладку
  useFocusEffect(
    useCallback(() => {
      if (!isStudent && !isCustomer) return undefined;
      let alive = true;
      (isCustomer ? fetchIncomingResponses() : fetchMyResponses())
        .then(d => { if (alive) { setResponses(d); setError(''); } })
        .catch(e => { if (alive) setError(e.message); })
        .finally(() => { if (alive) setLoading(false); });
      return () => { alive = false; };
    }, [isStudent, isCustomer])
  );

  const stageTitle = (status) => STATUS_LABELS[status] || 'Отправлен';

  const changeStatus = async (id, status) => {
    try {
      await setResponseStatus(id, status);
      setResponses(list => list.map(x => (x.id === id ? { ...x, status } : x)));
    } catch (e) {
      Alert.alert('Ошибка', e.message);
    }
  };

  // Анимация хедера
  const headerStyle = useAnimatedStyle(() => {
    const p = progress ? progress.value : 0;
    return { 
      backgroundColor: withTiming(interpolateColor(p, [0, 1, 2, 3], TAB_COLORS), { duration: 300 }) 
    };
  });

  return (
    <View style={styles.container}>
      {/* Хедер с овалом и переливом */}
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <Animated.View style={[styles.headerPill, headerStyle]}>
          <Text style={[styles.headerTitle, { fontFamily: fonts.bold }]}>Отклики</Text>
        </Animated.View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {!isStudent && !isCustomer ? (
          <View style={styles.emptyCard}>
            <Text style={[styles.emptyText, { fontFamily: fonts.regular }]}>Отклики доступны студентам и заказчикам.</Text>
          </View>
        ) : loading ? (
          <ActivityIndicator size="large" color="#247F2D" style={{ marginVertical: 30 }} />
        ) : error ? (
          <View style={styles.emptyCard}>
            <Text style={[styles.emptyText, { fontFamily: fonts.regular }]}>{error}</Text>
          </View>
        ) : responses.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.iconCircle}>
              <Ionicons name="paper-plane-outline" size={34} color="#247F2D" />
            </View>
            <Text style={[styles.emptyTitle, { fontFamily: fonts.bold }]}>
              {isCustomer ? 'Откликов пока нет' : 'Ещё не выбрано ни одной вакансии'}
            </Text>
            <Text style={[styles.emptyText, { fontFamily: fonts.regular }]}>
              {isCustomer
                ? 'Когда студенты откликнутся на ваши вакансии, они появятся здесь.'
                : 'Найдите подходящую подработку на главной и нажмите «Откликнуться» — она появится здесь.'}
            </Text>
          </View>
        ) : (
          <View style={styles.group}>
            {responses.map((item, i) => (
              <View key={item.id} style={[styles.stageItem, i !== responses.length - 1 && styles.stageBorder]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stageTitle, { fontFamily: fonts.semiBold }]}>
                    {isCustomer ? item.student_name : item.title}
                  </Text>
                  <Text style={[styles.stageDesc, { fontFamily: fonts.regular }]}>
                    {isCustomer ? `${item.student_email} · ${item.title}` : `${item.company} · ${item.city}`}
                  </Text>
                  {isCustomer && item.status !== 'invited' && item.status !== 'rejected' && (
                    <View style={styles.actions}>
                      <TouchableOpacity onPress={() => changeStatus(item.id, 'invited')} style={styles.actionYes}>
                        <Text style={[styles.actionYesText, { fontFamily: fonts.semiBold }]}>Пригласить</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => changeStatus(item.id, 'rejected')} style={styles.actionNo}>
                        <Text style={[styles.actionNoText, { fontFamily: fonts.semiBold }]}>Отклонить</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
                <View style={styles.statusBadge}>
                  <Text style={[styles.statusText, { fontFamily: fonts.semiBold }]}>{stageTitle(item.status)}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <Text style={[styles.sectionTitle, { fontFamily: fonts.semiBold }]}>КАК ЭТО РАБОТАЕТ</Text>
        <View style={styles.group}>
          {STAGES.map((s, i) => (
            <View key={s.key} style={[styles.stageItem, i !== STAGES.length - 1 && styles.stageBorder]}>
              <View style={styles.stageDot} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.stageTitle, { fontFamily: fonts.semiBold }]}>{s.title}</Text>
                <Text style={[styles.stageDesc, { fontFamily: fonts.regular }]}>{s.desc}</Text>
              </View>
              <Text style={[styles.stageNum, { fontFamily: fonts.bold }]}>{i + 1}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  header: { paddingHorizontal: 16, paddingBottom: 16 },
  headerPill: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 22, paddingVertical: 14 },
  headerTitle: { color: '#FFFFFF', fontSize: 18 },
  
  content: { paddingHorizontal: 16, paddingBottom: 40 },
  
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#E0E0E0', marginBottom: 24 },
  iconCircle: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0FDF4', marginBottom: 16 },
  emptyTitle: { fontSize: 17, color: '#102D24', textAlign: 'center', marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#6B6B6B', textAlign: 'center', lineHeight: 20 },
  
  sectionTitle: { fontSize: 13, color: '#247F2D', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, marginLeft: 4 },
  group: { backgroundColor: '#FFFFFF', borderRadius: 24, borderWidth: 1, borderColor: '#E0E0E0', overflow: 'hidden', marginBottom: 16 },
  stageItem: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  stageBorder: { borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  stageDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#247F2D' },
  stageTitle: { fontSize: 15, color: '#102D24' },
  stageDesc: { fontSize: 12, color: '#6B6B6B', marginTop: 2 },
  stageNum: { fontSize: 22, color: '#E0E0E0' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: '#F0FDF4', borderWidth: 1, borderColor: '#BFE5C4' },
  statusText: { fontSize: 11, color: '#247F2D' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  actionYes: { backgroundColor: '#247F2D', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  actionYesText: { color: '#FFFFFF', fontSize: 12 },
  actionNo: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1, borderColor: '#C0392B' },
  actionNoText: { color: '#C0392B', fontSize: 12 },
});