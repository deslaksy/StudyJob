import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchNotifications, markNotificationsRead } from '../api';
import { fonts } from '../theme';

const ICONS = {
  vacancy: 'briefcase',
  response: 'paper-plane',
  viewed: 'eye',
  invited: 'checkmark-circle',
  rejected: 'close-circle',
};

function timeAgo(value) {
  const t = new Date(value).getTime();
  if (!t) return '';
  const min = Math.floor((Date.now() - t) / 60000);
  if (min < 1) return 'только что';
  if (min < 60) return `${min} мин назад`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} ч назад`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} дн назад`;
  return new Date(t).toLocaleDateString('ru-RU');
}

export default function NotificationsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await fetchNotifications();
      setItems(data.items);
      setError('');
      // Непрочитанные остаются подсвеченными на этом открытии, но на сервере уже отмечаются прочитанными
      if (data.unread > 0) markNotificationsRead().catch(() => {});
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerPill} activeOpacity={0.85}>
          <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
          <Text style={[styles.headerTitle, { fontFamily: fonts.bold }]}>Уведомления</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor="#247F2D" />
        }
      >
        {loading ? (
          <ActivityIndicator size="large" color="#247F2D" style={{ marginTop: 40 }} />
        ) : error ? (
          <View style={styles.emptyBox}>
            <Text style={[styles.emptyText, { fontFamily: fonts.regular }]}>{error}</Text>
          </View>
        ) : items.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="notifications-outline" size={36} color="#6B6B6B" />
            <Text style={[styles.emptyText, { fontFamily: fonts.regular }]}>Пока уведомлений нет</Text>
          </View>
        ) : (
          items.map(n => (
            <View key={n.id} style={[styles.card, !n.is_read && styles.cardUnread]}>
              <View style={styles.iconWrap}>
                <Ionicons name={ICONS[n.type] || 'notifications'} size={20} color="#247F2D" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { fontFamily: fonts.semiBold }]}>{n.title}</Text>
                {n.body ? <Text style={[styles.body, { fontFamily: fonts.regular }]}>{n.body}</Text> : null}
                <Text style={[styles.time, { fontFamily: fonts.regular }]}>{timeAgo(n.created_at)}</Text>
              </View>
              {!n.is_read && <View style={styles.dot} />}
            </View>
          ))
        )}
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
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF',
    borderRadius: 20, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#E0E0E0',
  },
  cardUnread: { borderColor: '#64D100', backgroundColor: '#F7FFF0' },
  iconWrap: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#F0FDF4',
    alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: 15, color: '#102D24' },
  body: { fontSize: 13, color: '#6B6B6B', marginTop: 2 },
  time: { fontSize: 11, color: '#9AA5A0', marginTop: 4 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#64D100' },
  emptyBox: { alignItems: 'center', marginTop: 60, gap: 8 },
  emptyText: { fontSize: 15, color: '#6B6B6B', marginTop: 4, textAlign: 'center' },
});
