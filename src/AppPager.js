import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import PagerView from 'react-native-pager-view';
import Animated, { useEvent, useHandler, useSharedValue } from 'react-native-reanimated';

import AccountScreen from './screens/AccountScreen';
import HomeScreen from './screens/HomeScreen';
import InfoScreen from './screens/InfoScreen';
import ResponsesScreen from './screens/ResponsesScreen';

const AnimatedPagerView = Animated.createAnimatedComponent(PagerView);

export default function AppPager({ user, onLogout, setPagerPosition }) {
  const position = useSharedValue(0);

  useEffect(() => {
    if (setPagerPosition) setPagerPosition(position);
  }, [position]);

  const handler = useHandler({
    onPageScroll: (e) => {
      'worklet';
      position.value = e.position + e.offset;
    },
  });
  const events = useEvent(handler);

  return (
    <AnimatedPagerView
      style={styles.pager}
      initialPage={0}
      onPageScroll={events.onPageScroll}
    >
      <View key="0" style={styles.page}><HomeScreen user={user} position={position} /></View>
      <View key="1" style={styles.page}><InfoScreen user={user} position={position} /></View>
      <View key="2" style={styles.page}><ResponsesScreen position={position} /></View>
      <View key="3" style={styles.page}><AccountScreen user={user} onLogout={onLogout} position={position} /></View>
    </AnimatedPagerView>
  );
}

const styles = StyleSheet.create({
  pager: { flex: 1 },
  page: { flex: 1 },
});