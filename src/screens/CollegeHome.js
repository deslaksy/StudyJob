import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchCollegeOverview } from '../api';
import Avatar from '../components/Avatar';
import { useTabColor } from '../TabContext';
import { fonts } from '../theme';

const TAB_COLORS = ['#64D100', '#3EA03E', '#247F2D', '#1A5A2A'];
const GRADIENT = ['#247F2D', '#64D100'];

// Цвета статусов подобраны так, чтобы читались на зелёном
const STATUS = {
sent: { label: 'Отправлен', color: 'rgba(255,255,255,0.85)' },
viewed: { label: 'Просмотрен', color: '#FFF3B0' },
invited: { label: 'Приглашение', color: '#FFFFFF' },
rejected: { label: 'Отклонён', color: '#FFD0D0' },
};

export default function CollegeHome({ user }) {
const navigation = useNavigation();
const insets = useSafeAreaInsets();
const { progress } = useTabColor();

const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const [refreshing, setRefreshing] = useState(false);
const [error, setError] = useState('');
const [open, setOpen] = useState(null);

const load = useCallback(() => {
return fetchCollegeOverview()
.then(d => { setData(d); setError(''); })
.catch(e => setError(e.message))
.finally(() => { setLoading(false); setRefreshing(false); });
}, []);

useFocusEffect(useCallback(() => { load(); }, [load]));

// Тот же анимированный цвет шапки, что и на главной
const headerStyle = useAnimatedStyle(() => {
const p = progress ? progress.value : 0;
return {
backgroundColor: withTiming(interpolateColor(p, [0, 1, 2, 3], TAB_COLORS), { duration: 300 }),
};
});

const totals = data?.totals || { students: 0, responses: 0, invited: 0 };
const students = data?.students || [];

return (
<View style={styles.container}>
<View style={[styles.topRow, { paddingTop: insets.top + 14 }]}>
<Animated.View style={[styles.headerPill, headerStyle]}>
<Text style={[styles.headerText, { fontFamily: fonts.bold }]}>Панель колледжа</Text>
</Animated.View>
</View>

<ScrollView
contentContainerStyle={styles.content}
refreshControl={
<RefreshControl
refreshing={refreshing}
onRefresh={() => { setRefreshing(true); load(); }}
tintColor="#247F2D"
/>
}
>
<Text style={[styles.title, { fontFamily: fonts.bold }]}>
{data?.college_name || user.name}
</Text>
{user.position ? (
<Text style={[styles.subtitle, { fontFamily: fonts.regular }]}>
{user.name} · {user.position}
</Text>
) : null}

{loading ? (
<ActivityIndicator size="large" color="#247F2D" style={{ marginTop: 40 }} />
) : error ? (
<View style={styles.whiteBox}>
<Text style={[styles.boxText, { fontFamily: fonts.regular }]}>{error}</Text>
</View>
) : !data?.college_name ? (
<View style={styles.whiteBox}>
<Text style={[styles.boxText, { fontFamily: fonts.regular }]}>
Чтобы видеть студентов, укажите аббревиатуру колледжа (например, РКСИ) в профиле.
Студенты должны указать такую же.
</Text>
<TouchableOpacity onPress={() => navigation.navigate('Profile')} activeOpacity={0.85} style={{ marginTop: 12 }}>
<LinearGradient colors={GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.pillBtn}>
<Ionicons name="create-outline" size={18} color="#FFFFFF" />
<Text style={[styles.pillBtnText, { fontFamily: fonts.semiBold }]}>Указать в профиле</Text>
</LinearGradient>
</TouchableOpacity>
</View>
) : (
<>
<View style={styles.summaryRow}>
{[
{ n: totals.students, l: 'студентов', icon: 'people' },
{ n: totals.responses, l: 'откликов', icon: 'paper-plane' },
{ n: totals.invited, l: 'приглашений', icon: 'checkmark-circle' },
].map(x => (
<LinearGradient
key={x.l}
colors={GRADIENT}
start={{ x: 0, y: 0 }}
end={{ x: 1, y: 1 }}
style={styles.summaryCard}
>
<Ionicons name={x.icon} size={18} color="rgba(255,255,255,0.85)" />
<Text style={[styles.summaryNum, { fontFamily: fonts.bold }]}>{x.n}</Text>
<Text style={[styles.summaryLabel, { fontFamily: fonts.regular }]} numberOfLines={1} adjustsFontSizeToFit>
{x.l}
</Text>
</LinearGradient>
))}
</View>

<Text style={[styles.sectionTitle, { fontFamily: fonts.semiBold }]}>Студенты</Text>

{students.length === 0 ? (
<View style={styles.whiteBox}>
<Ionicons name="people-outline" size={28} color="#6B6B6B" />
<Text style={[styles.boxText, { fontFamily: fonts.regular, marginTop: 8 }]}>
Пока никто не указал «{data.college_name}» при регистрации
</Text>
</View>
) : students.map(s => (
<TouchableOpacity
key={s.id}
activeOpacity={0.9}
onPress={() => setOpen(open === s.id ? null : s.id)}
>
<LinearGradient
colors={GRADIENT}
start={{ x: 0, y: 0 }}
end={{ x: 1, y: 0 }}
style={styles.studentCard}
>
<View style={styles.studentRow}>
<Avatar user={s} size={44} />
<View style={{ flex: 1 }}>
<Text style={[styles.studentName, { fontFamily: fonts.bold }]} numberOfLines={1}>
{s.name}
</Text>
<Text style={[styles.studentStats, { fontFamily: fonts.regular }]}>
Откликов: {s.responses_count} · Приглашений: {s.invited_count}
</Text>
</View>
<Ionicons
name={open === s.id ? 'chevron-up' : 'chevron-down'}
size={18}
color="rgba(255,255,255,0.85)"
/>
</View>

{open === s.id && (
<View style={{ marginTop: 10 }}>
<Text style={[styles.studentEmail, { fontFamily: fonts.regular }]}>{s.email}</Text>
{s.responses.length === 0 ? (
<Text style={[styles.studentStats, { fontFamily: fonts.regular, marginTop: 8 }]}>
Откликов пока нет
</Text>
) : s.responses.map((r, i) => (
<View key={i} style={styles.respItem}>
<Text style={[styles.respTitle, { fontFamily: fonts.regular }]} numberOfLines={2}>
{r.title}
</Text>
<Text
style={[
styles.respStatus,
{ fontFamily: fonts.semiBold, color: (STATUS[r.status] || STATUS.sent).color },
]}
>
{(STATUS[r.status] || STATUS.sent).label}
</Text>
</View>
))}
</View>
)}
</LinearGradient>
</TouchableOpacity>
))}
</>
)}

<View style={{ height: 120 }} />
</ScrollView>
</View>
);
}

const shadow = {
shadowColor: '#000',
shadowOffset: { width: 0, height: 4 },
shadowOpacity: 0.2,
shadowRadius: 8,
elevation: 5,
};

const styles = StyleSheet.create({
container: { flex: 1, backgroundColor: 'transparent' },
topRow: { flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 16 },
headerPill: { borderRadius: 999, paddingHorizontal: 22, paddingVertical: 14 },
headerText: { color: '#FFFFFF', fontSize: 18 },
content: { paddingHorizontal: 16, paddingTop: 4 },

title: { fontSize: 26, color: '#102D24' },
subtitle: { fontSize: 13, color: '#6B6B6B', marginTop: 2 },

summaryRow: { flexDirection: 'row', gap: 10, marginTop: 16, marginBottom: 8 },
summaryCard: {
flex: 1,
borderRadius: 22,
paddingVertical: 14,
paddingHorizontal: 8,
alignItems: 'center',
...shadow,
},
summaryNum: { fontSize: 26, color: '#FFFFFF', marginTop: 2 },
summaryLabel: { fontSize: 12, color: 'rgba(255,255,255,0.9)', marginTop: 2 },

sectionTitle: {
fontSize: 13,
color: '#102D24',
textTransform: 'uppercase',
letterSpacing: 0.5,
marginTop: 14,
marginBottom: 10,
marginLeft: 4,
},

studentCard: { borderRadius: 28, padding: 14, marginBottom: 10, ...shadow },
studentRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
studentName: { fontSize: 15, color: '#FFFFFF' },
studentStats: { fontSize: 12, color: 'rgba(255,255,255,0.9)', marginTop: 2 },
studentEmail: { fontSize: 12, color: 'rgba(255,255,255,0.85)' },
respItem: {
flexDirection: 'row',
justifyContent: 'space-between',
alignItems: 'center',
gap: 8,
paddingVertical: 8,
borderTopWidth: 1,
borderTopColor: 'rgba(255,255,255,0.25)',
marginTop: 4,
},
respTitle: { flex: 1, fontSize: 13, color: '#FFFFFF' },
respStatus: { fontSize: 12 },

whiteBox: {
backgroundColor: '#FFFFFF',
borderRadius: 20,
padding: 16,
marginTop: 16,
borderWidth: 1,
borderColor: '#E0E0E0',
alignItems: 'center',
},
boxText: { fontSize: 14, color: '#6B6B6B', lineHeight: 20, textAlign: 'center' },
pillBtn: {
flexDirection: 'row',
alignItems: 'center',
justifyContent: 'center',
gap: 8,
borderRadius: 999,
paddingVertical: 12,
paddingHorizontal: 22,
},
pillBtnText: { color: '#FFFFFF', fontSize: 14 },
});

