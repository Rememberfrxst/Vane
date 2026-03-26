import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../hooks/useTheme';
import { View, StyleSheet } from 'react-native';
import { DrawerProvider } from '../components/drawer/DrawerContext';

export default function RootLayout() {
  const { isDark, colors } = useTheme();

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <BottomSheetModalProvider>
        <DrawerProvider>
          <View style={[styles.container, { backgroundColor: colors.background }]}>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'fade',
              }}
            />
          </View>
        </DrawerProvider>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1 },
});