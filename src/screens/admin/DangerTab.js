import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { API_URL } from '../../config';

export default function DangerTab({ onLogout }) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Сервер</Text>
      <View style={styles.infoBox}>
        <Text style={styles.infoLabel}>Адрес</Text>
        <Text style={styles.infoValue}>{API_URL}</Text>
      </View>

      <TouchableOpacity onPress={onLogout} style={{ marginTop: 16 }}>
        <View style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={20} color="rgba(255,255,255,0.7)" />
          <Text style={styles.logoutText}>Выйти из админки</Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 16, marginBottom: 8, marginLeft: 4,
  },
  infoBox: {
    backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  infoLabel: { fontSize: 12, color: 'rgba(255,255,255,0.5)' },
  infoValue: { fontSize: 14, color: '#FFFFFF', marginTop: 4 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    padding: 16, borderRadius: 14, gap: 10,
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  logoutText: { color: 'rgba(255,255,255,0.7)', fontWeight: '600', fontSize: 15 },
});
