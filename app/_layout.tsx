import 'react-native-url-polyfill/auto';
import { Stack } from 'expo-router';
import { AuthProvider } from '@/contexts/AuthContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { TasksProvider } from '@/contexts/TasksContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <AuthProvider>
        <SettingsProvider>
          <ThemeProvider>
            <TasksProvider>
              <Stack
                screenOptions={{
                  headerShown: false,
                }}
              >
                <Stack.Screen name="index" />
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="schedule" />
              </Stack>
            </TasksProvider>
          </ThemeProvider>
        </SettingsProvider>
      </AuthProvider>
    </>
  );
}
