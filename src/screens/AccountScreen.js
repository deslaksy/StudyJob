import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchNotifications } from '../api';
import Avatar from '../components/Avatar';
import { useTabColor } from '../TabContext';
import { fonts } from '../theme';

const roleNames = { student: 'Студент', customer: 'Заказчик', college: 'Колледж', admin: 'Админ' };
const TAB_COLORS = ['#64D100', '#3EA03E', '#247F2D', '#1A5A2A'];

export default function AccountScreen({ user, onLogout }) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { progress } = useTabColor();
  const [unread, setUnread] = useState(0);

  // Число непрочитанных уведомлений обновляем при каждом открытии вкладки
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      fetchNotifications()
        .then(d => { if (alive) setUnread(d.unread); })
        .catch(() => {});
      return () => { alive = false; };
    }, [])
  );

  const confirmLogout = () => {
    Alert.alert('Выход', 'Вы уверены?', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Выйти', style: 'destructive', onPress: onLogout },
    ]);
  };

  const soon = (t) => Alert.alert(t, 'Раздел появится в следующих версиях.');

  // Анимация цвета хедера
  const headerStyle = useAnimatedStyle(() => {
    const p = progress ? progress.value : 0;
    return { backgroundColor: interpolateColor(p, [0, 1, 2, 3], TAB_COLORS) };
  });

  return (
    <View style={styles.container}>
      {/* Хедер с овалом и переливом */}
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <Animated.View style={[styles.headerPill, headerStyle]}>
          <Text style={[styles.headerTitle, { fontFamily: fonts.bold }]}>Аккаунт</Text>
        </Animated.View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileCard}>
          <Avatar user={user} size={60} />
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={[styles.profileName, { fontFamily: fonts.bold }]}>{user?.name || 'Гость'}</Text>
            <Text style={[styles.profileEmail, { fontFamily: fonts.regular }]}>{user?.email || '—'}</Text>
            <View style={styles.roleBadge}>
              <Text style={[styles.roleBadgeText, { fontFamily: fonts.semiBold }]}>{roleNames[user?.role] || '—'}</Text>
            </View>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { fontFamily: fonts.semiBold }]}>НАСТРОЙКИ</Text>
        <View style={styles.group}>
          <MenuItem icon="person-outline" title="Профиль" subtitle="Имя и фото" onPress={() => navigation.navigate('Profile')} />
          <MenuItem icon="notifications-outline" title="Уведомления" subtitle="Отклики, приглашения, вакансии" badge={unread} onPress={() => navigation.navigate('Notifications')} last />
        </View>

        <Text style={[styles.sectionTitle, { fontFamily: fonts.semiBold }]}>ПОДДЕРЖКА</Text>
        <View style={styles.group}>
          <MenuItem icon="help-circle-outline" title="Помощь" subtitle="Частые вопросы" onPress={() => navigation.navigate('Help')} last />
        </View>

        <TouchableOpacity onPress={confirmLogout} style={{ marginTop: 12 }}>
          <View style={styles.logoutButton}>
            <Ionicons name="log-out-outline" size={20} color="#C0392B" />
            <Text style={[styles.logoutText, { fontFamily: fonts.semiBold }]}>Выйти из аккаунта</Text>
          </View>
        </TouchableOpacity>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

function MenuItem({ icon, title, subtitle, onPress, last, badge }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={[styles.menuItem, !last && styles.menuItemBorder]}>
      <View style={styles.menuIconWrap}>
        <Ionicons name={icon} size={20} color="#247F2D" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.menuTitle, { fontFamily: fonts.semiBold }]}>{title}</Text>
        {subtitle ? <Text style={[styles.menuSubtitle, { fontFamily: fonts.regular }]}>{subtitle}</Text> : null}
      </View>
      {badge > 0 && (
        <View style={styles.badge}>
          <Text style={[styles.badgeText, { fontFamily: fonts.bold }]}>{badge > 99 ? '99+' : badge}</Text>
        </View>
      )}
      <Ionicons name="chevron-forward" size={18} color="#6B6B6B" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  
  // Хедер
  header: { paddingHorizontal: 16, paddingBottom: 16 },
  headerPill: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 22, paddingVertical: 14 },
  headerTitle: { color: '#FFFFFF', fontSize: 18 },
  
  content: { paddingHorizontal: 16, paddingBottom: 40 },
  
  // Овальная карточка профиля
  profileCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 32, padding: 16, borderWidth: 1, borderColor: '#E0E0E0', marginBottom: 24 },
  avatar: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0FDF4' },
  avatarText: { color: '#247F2D', fontSize: 24 },
  profileName: { fontSize: 18, color: '#102D24' },
  profileEmail: { fontSize: 13, color: '#6B6B6B', marginTop: 2 },
  roleBadge: { alignSelf: 'flex-start', marginTop: 6, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8, backgroundColor: '#F0FDF4', borderWidth: 1, borderColor: '#D1FAE5' },
  roleBadgeText: { fontSize: 11, color: '#247F2D' },
  
  sectionTitle: { fontSize: 13, color: '#247F2D', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 12, marginBottom: 8, marginLeft: 4 },
  
  // Овальные группы
  group: { backgroundColor: '#FFFFFF', borderRadius: 24, borderWidth: 1, borderColor: '#E0E0E0', overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  menuIconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0FDF4', marginRight: 12 },
  badge: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, backgroundColor: '#64D100', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  badgeText: { color: '#FFFFFF', fontSize: 12 },
  menuTitle: { fontSize: 15, color: '#102D24' },
  menuSubtitle: { fontSize: 12, color: '#6B6B6B', marginTop: 2 },
  
  logoutButton: { flexDirection: 'row', padding: 16, borderRadius: 999, alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 16, borderWidth: 1.5, borderColor: '#C0392B' },
  logoutText: { color: '#C0392B', fontSize: 15 },
});