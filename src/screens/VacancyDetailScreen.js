import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  ActivityIndicator, Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { respondToVacancy } from '../api';
import { colors, greenGradient } from '../theme';

export default function VacancyDetailScreen({ route, navigation, user }) {
  const { vacancy } = route.params;
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const canRespond = user?.role === 'student';

  const respond = async () => {
    setSending(true);
    try {
      await respondToVacancy(vacancy.id);
      setSent(true);
      Alert.alert('Готово', 'Отклик отправлен. Следить за ним можно во вкладке «Отклики».');
    } catch (e) {
      if (String(e.message).includes('уже откликнулись')) setSent(true);
      Alert.alert('Отклик', e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.iconWrap}>
          <LinearGradient
            colors={greenGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconCircle}
          >
            <Ionicons name="briefcase" size={34} color="#FFF" />
          </LinearGradient>
        </View>

        <Text style={styles.title}>{vacancy.title}</Text>
        <Text style={styles.company}>{vacancy.company}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.salary}>{vacancy.salary}</Text>
          <Text style={styles.city}>{vacancy.city}</Text>
        </View>

        {vacancy.description ? (
          <>
            <Text style={styles.section}>Описание</Text>
            <Text style={styles.description}>{vacancy.description}</Text>
          </>
        ) : null}
      </ScrollView>

      {canRespond && (
        <TouchableOpacity onPress={respond} disabled={sending || sent} activeOpacity={0.85} style={styles.respondWrap}>
          <LinearGradient
            colors={sent ? ['#9AA5A0', '#9AA5A0'] : greenGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.backButton}
          >
            {sending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Ionicons name={sent ? 'checkmark' : 'paper-plane'} size={20} color="#FFF" />
                <Text style={styles.backText}>{sent ? 'Отклик отправлен' : 'Откликнуться'}</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backWrap}>
        <LinearGradient
          colors={greenGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={20} color="#FFF" />
          <Text style={styles.backText}>Назад</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 60, paddingBottom: 40 },
  iconWrap: { alignItems: 'center', marginBottom: 20 },
  iconCircle: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center',
  },
  title: {
    fontSize: 28, fontWeight: '700',
    color: colors.textPrimary, textAlign: 'center',
  },
  company: {
    fontSize: 16, color: colors.textSecondary,
    textAlign: 'center', marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginTop: 24, paddingHorizontal: 8,
  },
  salary: { fontSize: 20, fontWeight: '700', color: colors.accentBright },
  city: { fontSize: 16, color: colors.textSecondary },
  section: {
    fontSize: 18, fontWeight: '700',
    color: colors.textPrimary, marginTop: 28, marginBottom: 8,
  },
  description: {
    fontSize: 16, color: colors.textPrimary, lineHeight: 22,
  },
  bullets: { gap: 8 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bulletDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: colors.accentBright,
  },
  bulletText: { fontSize: 15, color: colors.textPrimary },
  respondWrap: { paddingHorizontal: 16, paddingTop: 8 },
  backWrap: { padding: 16 },
  backButton: {
    flexDirection: 'row', gap: 8,
    padding: 16, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  backText: { color: '#FFF', fontWeight: '600', fontSize: 16 },
});