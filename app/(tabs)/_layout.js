import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '../../src/theme';

const icone = (nome) => ({ color, size, focused }) => <Ionicons name={focused ? nome : `${nome}-outline`} size={size} color={color} />;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.dark,
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarActiveBackgroundColor: colors.primarySoft,
        tabBarLabelStyle: { fontWeight: '700', fontSize: 11 },
        headerTitleStyle: { fontWeight: '800' },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Mototáxi', headerShown: false, tabBarIcon: icone('bicycle') }} />
      <Tabs.Screen name="caronas" options={{ title: 'Caronas', tabBarIcon: icone('car') }} />
      <Tabs.Screen name="historico" options={{ title: 'Histórico', tabBarIcon: icone('time') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: icone('person') }} />
    </Tabs>
  );
}
