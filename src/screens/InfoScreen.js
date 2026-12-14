import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchMe } from '../api';
import { useTabColor } from '../TabContext';
import { fonts } from '../theme';

const roleNames = { student: 'Студент', customer: 'Заказчик', college: 'Колледж' };
const TAB_COLORS = ['#64D100', '#3EA03E', '#247F2D', '#1A5A2A'];

export default function InfoScreen({ user }) {
  const insets = useSafeAreaInsets();
  const { progress } = useTabColor();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await fetchMe(user.id);
      setData(res);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const headerStyle = useAnimatedStyle(() => {
    // Если progress нет, берем 0
    const p = progress ? progress.value : 0;
    return { 
      backgroundColor: withTiming(interpolateColor(p, [0, 1, 2, 3], TAB_COLORS), { duration: 200 }) 
    };
  });

  if (loading) return <View style={styles.container}><ActivityIndicator size="large" color="#247F2D" style={{ marginTop: 100 }} /></View>;

  const profile = data?.user || {};

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <Animated.View style={[styles.headerPill, headerStyle]}>
          <Text style={[styles.headerTitle, { fontFamily: fonts.bold }]}>Информация</Text>
        </Animated.View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.group}>
          <Field icon="person-outline" label="Имя" value={profile.name || '—'} />
          <Field icon="mail-outline" label="Email" value={profile.email || '—'} last />
        </View>
      </ScrollView>
    </View>
  );
}

function Field({ icon, label, value, last }) {
  return (
    <View style={[styles.field, !last && styles.itemBorder]}>
      <View style={styles.fieldIcon}><Ionicons name={icon} size={18} color="#247F2D" /></View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.fieldLabel, { fontFamily: fonts.regular }]}>{label}</Text>
        <Text style={[styles.fieldValue, { fontFamily: fonts.semiBold }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  header: { paddingHorizontal: 16, paddingBottom: 16 },
  headerPill: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 22, paddingVertical: 14 },
  headerTitle: { color: '#FFFFFF', fontSize: 18 },
  content: { paddingHorizontal: 16, paddingBottom: 40 },
  group: { backgroundColor: '#FFFFFF', borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#E0E0E0' },
  field: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  itemBorder: { borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  fieldIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0FDF4', marginRight: 12 },
  fieldLabel: { fontSize: 12, color: '#6B6B6B', marginBottom: 2 },
  fieldValue: { fontSize: 15, color: '#102D24' },
});