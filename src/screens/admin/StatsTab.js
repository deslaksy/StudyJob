import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function StatsTab({ users, vacancies, responses }) {
  const students = users.filter(u => u.role === 'student').length;
  const customers = users.filter(u => u.role === 'customer').length;
  const colleges = users.filter(u => u.role === 'college').length;
  const demo = vacancies.filter(v => v.is_demo).length;
  const real = vacancies.length - demo;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Общее</Text>
      <View style={styles.grid}>
        <BigStat label="Пользователи" value={users.length} />
        <BigStat label="Вакансии" value={vacancies.length} />
        <BigStat label="Отклики" value={responses.length} />
      </View>

      <Text style={styles.sectionTitle}>По ролям</Text>
      <View style={styles.grid}>
        <SmallStat label="Студенты" value={students} color="#7CFF7C" />
        <SmallStat label="Заказчики" value={customers} color="#FFD166" />
        <SmallStat label="Колледжи" value={colleges} color="#66B3FF" />
      </View>

      <Text style={styles.sectionTitle}>Вакансии</Text>
      <View style={styles.grid}>
        <SmallStat label="Демо" value={demo} color="#FF8888" />
        <SmallStat label="Настоящих" value={real} color="#7CFF7C" />
      </View>

      <Text style={styles.sectionTitle}>Последние регистрации</Text>
      {users.length === 0 ? (
        <Text style={styles.empty}>Пусто</Text>
      ) : (
        users.slice(-5).reverse().map(u => (
          <View key={u.id} style={styles.row}>
            <Text style={styles.rowName}>{u.name}</Text>
            <Text style={styles.rowRole}>{u.role}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

function BigStat({ label, value }) {
  return (
    <View style={styles.bigCard}>
      <Text style={styles.bigValue}>{value}</Text>
      <Text style={styles.bigLabel}>{label}</Text>
    </View>
  );
}

function SmallStat({ label, value, color }) {
  return (
    <View style={styles.smallCard}>
      <Text style={[styles.smallValue, { color }]}>{value}</Text>
      <Text style={styles.smallLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 13, fontWeight: '700',
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase', letterSpacing: 0.5,
    marginTop: 16, marginBottom: 8, marginLeft: 4,
  },
  grid: { flexDirection: 'row', gap: 8 },
  bigCard: {
    flex: 1,
    backgroundColor: 'rgba(0,153,0,0.15)',
    borderRadius: 14, padding: 16,
    alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(0,153,0,0.3)',
  },
  bigValue: { fontSize: 28, fontWeight: '700', color: '#7CFF7C' },
  bigLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 4 },

  smallCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12, padding: 12,
    alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  smallValue: { fontSize: 20, fontWeight: '700' },
  smallLabel: {
    fontSize: 10, color: 'rgba(255,255,255,0.6)',
    marginTop: 4, textAlign: 'center',
  },

  row: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.06)',
    padding: 12, borderRadius: 10, marginBottom: 6,
  },
  rowName: { color: '#FFFFFF', fontSize: 14 },
  rowRole: { color: '#7CFF7C', fontSize: 12, fontWeight: '600' },
  empty: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 13, marginLeft: 4,
  },
});