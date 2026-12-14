import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AnimatedBackground from './src/components/AnimatedBackground';
import AnimatedTabBar from './src/components/AnimatedTabBar';
import AccountScreen from './src/screens/AccountScreen';
import AdminScreen from './src/screens/AdminScreen';
import AuthScreen from './src/screens/AuthScreen';
import CollegeHome from './src/screens/CollegeHome';
import HelpScreen from './src/screens/HelpScreen';
import HomeScreen from './src/screens/HomeScreen';
import InfoScreen from './src/screens/InfoScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ResponsesScreen from './src/screens/ResponsesScreen';
import SearchScreen from './src/screens/SearchScreen';
import SplashScreen from './src/screens/SplashScreen';
import VacancyDetailScreen from './src/screens/VacancyDetailScreen';

import { TabProvider } from './src/TabContext';
import { clearUser, loadUser, saveUser } from './src/auth';

const Tab = createMaterialTopTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs({ user, onLogout }) {
  return (
    <TabProvider>
      <View style={{ flex: 1 }}>
        <AnimatedBackground />
        <Tab.Navigator
          tabBar={props => <AnimatedTabBar {...props} />}
          tabBarPosition="bottom"
          screenOptions={{
            headerShown: false,
            swipeEnabled: true,
            lazy: false,
            sceneStyle: { backgroundColor: 'transparent' },
          }}
        >
          <Tab.Screen name="Главная">
            {() => (user?.role === 'college' ? <CollegeHome user={user} /> : <HomeScreen user={user} />)}
          </Tab.Screen>
          <Tab.Screen name="Информация">{() => <InfoScreen user={user} />}</Tab.Screen>
          <Tab.Screen name="Отклики">{() => <ResponsesScreen user={user} />}</Tab.Screen>
          <Tab.Screen name="Аккаунт">{() => <AccountScreen user={user} onLogout={onLogout} />}</Tab.Screen>
        </Tab.Navigator>
      </View>
    </TabProvider>
  );
}

export default function App() {
  const [stage, setStage] = useState('splash');
  const [user, setUser] = useState(null);
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });

  useEffect(() => {
    (async () => {
      const saved = await loadUser();
      if (saved) { setUser(saved); setStage('app'); }
    })();
  }, []);

  const handleAuth = async (u) => { setUser(u); await saveUser(u); setStage('app'); };
  const updateUser = async (u) => { setUser(u); await saveUser(u); };
  const logout = async () => { await clearUser(); setUser(null); setStage('auth'); };

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: '#F5F5F5' }} />;
  if (stage === 'splash') return <SplashScreen onFinish={() => setStage(user ? 'app' : 'auth')} />;
  if (stage === 'auth') return <AuthScreen onAuth={handleAuth} />;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {user?.role === 'admin' ? (
              <Stack.Screen name="Admin">{() => <AdminScreen user={user} onLogout={logout} />}</Stack.Screen>
            ) : (
              <>
                <Stack.Screen name="Tabs">
                  {() => <MainTabs user={user} onLogout={logout} />}
                </Stack.Screen>
                <Stack.Screen name="VacancyDetail">
                  {(props) => <VacancyDetailScreen {...props} user={user} />}
                </Stack.Screen>
                <Stack.Screen name="Notifications" component={NotificationsScreen} />
                <Stack.Screen name="Help">
                  {(props) => <HelpScreen {...props} user={user} />}
                </Stack.Screen>
                <Stack.Screen name="Profile">
                  {(props) => <ProfileScreen {...props} user={user} onUserUpdate={updateUser} />}
                </Stack.Screen>
                <Stack.Screen name="Search" component={SearchScreen} />
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}