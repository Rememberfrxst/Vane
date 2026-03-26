import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useTheme';
import { useChat } from '../hooks/useChat';
import { useDrawer } from '../components/drawer/DrawerContext';
import MessageInput from '../components/input/MessageInput';
import { useChatStore } from '../store/chat.store';
import { useRouter } from 'expo-router';
import { Search, Menu, Compass } from '../lib/icons';

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const { sendMessage } = useChat();
  const { openDrawer, openRightDrawer } = useDrawer();
  const resetChat = useChatStore((s) => s.resetChat);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  React.useEffect(() => {
    resetChat();
  }, []);

  const handleForYou = useCallback(() => {
    sendMessage('What are the most important things happening today?');
  }, [sendMessage]);

  return (
    // KeyboardAvoidingView poori screen wrap karta hai
    // behavior="height" Android pe best kaam karta hai edgeToEdge ke saath
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.content, { paddingTop: Math.max(insets.top, 16) }]}>

        {/* ── Top Header Bar ── */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={openDrawer}
            style={styles.avatarBtn}
            activeOpacity={0.7}
          >
            <Menu size={22} color={colors.textForeground} />
          </TouchableOpacity>

          <View
            style={[
              styles.searchPill,
              {
                backgroundColor: isDark
                  ? 'rgba(255,255,255,0.07)'
                  : 'rgba(0,0,0,0.06)',
              },
            ]}
          >
            <View
              style={[
                styles.searchTab,
                {
                  backgroundColor: isDark
                    ? 'rgba(255,255,255,0.1)'
                    : 'rgba(0,0,0,0.08)',
                },
              ]}
            >
              <Search size={16} color={colors.textForeground} />
            </View>
            <View style={styles.searchTab}>
              <Menu size={16} color={colors.textQuiet} />
            </View>
          </View>

          <TouchableOpacity
            onPress={openRightDrawer}
            style={styles.avatarBtn}
            activeOpacity={0.7}
          >
            <Compass size={22} color={colors.textForeground} />
          </TouchableOpacity>
        </View>

        {/* ── Center: App name ── */}
        <View style={styles.centerSection}>
          <Text style={[styles.appName, { color: colors.textForeground }]}>
            deeptorch
          </Text>
        </View>

        {/* ── Bottom: For You pill + Input ── */}
        <View style={styles.bottomSection}>
          <View style={styles.forYouRow}>
            <TouchableOpacity
              onPress={handleForYou}
              style={[
                styles.forYouPill,
                {
                  backgroundColor: isDark
                    ? 'rgba(255,255,255,0.06)'
                    : 'rgba(0,0,0,0.05)',
                  borderColor: isDark
                    ? 'rgba(255,255,255,0.08)'
                    : 'rgba(0,0,0,0.08)',
                },
              ]}
              activeOpacity={0.7}
            >
              <Search size={14} color={colors.textQuiet} />
              <Text style={[styles.forYouText, { color: colors.textQuiet }]}>
                For you
              </Text>
            </TouchableOpacity>
          </View>

          <MessageInput isEmptyChat placeholder="Ask anything..." />
        </View>

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  avatarBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchPill: {
    flexDirection: 'row',
    borderRadius: 22,
    padding: 3,
    gap: 2,
  },
  searchTab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 32,
    fontWeight: '300',
    letterSpacing: -0.5,
  },
  bottomSection: { paddingBottom: 0 },
  forYouRow: {
    alignItems: 'center',
    paddingBottom: 10,
  },
  forYouPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
  },
  forYouText: {
    fontSize: 14,
    fontWeight: '400',
  },
});