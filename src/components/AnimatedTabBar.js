import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useTabColor } from '../TabContext';
import { fonts } from '../theme';

const { width } = Dimensions.get('window');
const PADDING = 10;
const CAPSULE_WIDTH = width - PADDING * 2;
const TAB_WIDTH = CAPSULE_WIDTH / 4;

const TABS = [
  { name: 'Главная', icon: 'home' },
  { name: 'Информация', icon: 'information-circle' },
  { name: 'Отклики', icon: 'paper-plane' },
  { name: 'Аккаунт', icon: 'person' },
];

// Все цвета СВЕТЛЕЕ фона таба (#1A5A2A)
const TAB_COLORS = ['#64D100', '#3EA03E', '#2A8A35', '#227A2C'];

export default function AnimatedTabBar({ state, navigation }) {
  const { progress } = useTabColor();

  // Плавно двигаем при смене вкладки
  useEffect(() => {
    if (progress) {
      progress.value = withTiming(state.index, { duration: 300 });
    }
  }, [state.index]);

  const translateX = useAnimatedStyle(() => {
    const p = progress ? progress.value : 0;
    return { transform: [{ translateX: p * TAB_WIDTH }] };
  });

  const bgStyle = useAnimatedStyle(() => {
    const p = progress ? progress.value : 0;
    return { backgroundColor: interpolateColor(p, [0, 1, 2, 3], TAB_COLORS) };
  });

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View style={styles.capsule}>
        
        {/* Активная подложка */}
        <Animated.View style={[styles.activePill, { width: TAB_WIDTH }, translateX]}>
          <Animated.View style={[styles.activePillInner, bgStyle]} />
        </Animated.View>

        {TABS.map((tab, index) => {
          const isFocused = state.index === index;

          const onPress = () => {
            const route = state.routes[index];
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable key={tab.name} style={styles.tab} onPress={onPress}>
              <Ionicons 
                name={tab.icon} 
                size={20} 
                color={isFocused ? "#FFFFFF" : "rgba(255,255,255,0.5)"} 
              />
              <Text 
                style={[
                  styles.label, 
                  { fontFamily: fonts.medium, color: isFocused ? "#FFFFFF" : "rgba(255,255,255,0.5)" }
                ]}
              >
                {tab.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { 
    position: 'absolute', 
    bottom: 16, 
    left: 0, 
    right: 0, 
    alignItems: 'center' 
  },
  capsule: { 
    flexDirection: 'row', 
    width: CAPSULE_WIDTH, 
    height: 56, 
    borderRadius: 28, 
    backgroundColor: '#1A5A2A', // Тёмный фон таба
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 14,
  },
  activePill: { 
    position: 'absolute', 
    height: 48, 
    top: 4, 
    left: 0, 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingHorizontal: 4 
  },
  activePillInner: { 
    width: '100%', 
    height: '100%', 
    borderRadius: 24,
  },
  tab: { 
    width: TAB_WIDTH, 
    height: 56, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  label: { 
    fontSize: 10, 
    marginTop: 1 
  },
});