import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from '../src/context/AppContext';
import { colors } from '../src/theme';

function Navegacao() {
  const { user, carregado } = useApp();

  if (!carregado) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary }}>
        <ActivityIndicator color={colors.dark} size="large" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#fff' },
        headerTintColor: colors.dark,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="local" options={{ title: 'Escolher local', presentation: 'modal' }} />
        <Stack.Screen name="corrida" options={{ title: 'Sua corrida', headerBackVisible: false, gestureEnabled: false }} />
        <Stack.Screen name="carona/[id]" options={{ title: 'Detalhes da carona' }} />
        <Stack.Screen name="oferecer" options={{ title: 'Oferecer carona' }} />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="dark" />
      <Navegacao />
    </AppProvider>
  );
}
