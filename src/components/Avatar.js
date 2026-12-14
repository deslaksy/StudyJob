import { Image, StyleSheet, Text, View } from 'react-native';
import { avatarUri } from '../api';
import { fonts } from '../theme';

export default function Avatar({ user, size = 60 }) {
  const uri = avatarUri(user);
  const box = { width: size, height: size, borderRadius: size / 2 };

  if (uri) return <Image source={{ uri }} style={[box, styles.image]} />;

  return (
    <View style={[box, styles.fallback]}>
      <Text style={[styles.letter, { fontFamily: fonts.bold, fontSize: size * 0.4 }]}>
        {user?.name ? user.name[0].toUpperCase() : '?'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { backgroundColor: '#F0FDF4' },
  fallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0FDF4' },
  letter: { color: '#247F2D' },
});
