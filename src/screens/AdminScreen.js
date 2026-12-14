import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import {
  RefreshControl, ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { fetchAdminOverview } from '../api';
import DangerTab from './admin/DangerTab';
import StatsTab from './admin/StatsTab';
import UsersTab from './admin/UsersTab';
import VacanciesTab from './admin/VacanciesTab';

const backgroundGradient = ['#0B1F17', '#102D24', '#0E3B22', '#08150F'];
const tabGradient = ['#247F2D', '#64D100'];

const TABS = [
  { key: 'stats', label: 'Статистика', icon: 'stats-chart-outline' },
  { key: 'users', label: 'Люди', icon: 'people-outline' },
  { key: 'vacancies', label: 'Вакансии', icon: 'briefcase-outline' },
  { key: 'danger', label: 'Ещё', icon: 'settings-outline' },
];

export default function AdminScreen({ user, onLogout }) {
  const [tab, setTab] = useState('stats');
  const [users, setUsers] = useState([]);
  const [vacancies, setVacancies] = useState([]);
  const [responses, setResponses] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState('');

  const load = async () => {
    try {
      const d = await fetchAdminOverview();
      setUsers(d.users);
      setVacancies(d.vacancies);
      setResponses(d.responses);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, [tab]);

  const renderTab = () => {
    if (tab === 'stats') {
      return <StatsTab users={users} vacancies={vacancies} responses={responses} />;
    }
    if (tab === 'users') {
      return <UsersTab users={users} onReload={load} />;
    }
    if (tab === 'vacancies') {
      return <VacanciesTab vacancies={vacancies} onReload={load} />;
    }
    return <DangerTab onReload={load} onLogout={onLogout} />;
  };

  return (
    <LinearGradient
      colors={backgroundGradient}
      locations={[0, 0.4, 0.75, 1]}
      style={styles.container}
    >
      {/* Шапка */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Админка</Text>
          <Text style={styles.headerSub}>StudyJob · служебный режим</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>ADMIN</Text>
        </View>
      </View>

      {/* Контент вкладки */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); load(); }}
            tintColor="#7CFF7C"
          />
        }
      >
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {renderTab()}
      </ScrollView>

      {/* Нижние табы */}
      <View style={styles.tabBar}>
        {TABS.map(t => {
          const active = tab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => setTab(t.key)}
              style={styles.tabBtn}
            >
              {active && (
                <LinearGradient
                  colors={tabGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.tabIndicator}
                />
              )}
              <Ionicons
                name={t.icon}
                size={20}
                color={active ? '#FFF' : 'rgba(255,255,255,0.5)'}
              />
              <Text
                style={[
                  styles.tabLabel,
                  { color: active ? '#FFF' : 'rgba(255,255,255,0.5)' },
                ]}
              >
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  error: { color: '#FF8888', textAlign: 'center', padding: 16, fontSize: 14 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 60, paddingBottom: 16, paddingHorizontal: 20,
  },
  headerTitle: { fontSize: 28, fontWeight: '700', color: '#FFFFFF' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 4 },
  badge: {
    backgroundColor: 'rgba(0,153,0,0.25)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
    borderWidth: 1, borderColor: '#009900',
  },
  badgeText: {
    color: '#7CFF7C', fontSize: 11,
    fontWeight: '700', letterSpacing: 1,
  },

  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 10, paddingBottom: 16,
  },
  tabBtn: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    height: 52, gap: 2, position: 'relative',
  },
  tabIndicator: {
    position: 'absolute',
    top: -10, left: '20%', right: '20%',
    height: 3, borderRadius: 2,
  },
  tabLabel: { fontSize: 10, fontWeight: '600' },
});