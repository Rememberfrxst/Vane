import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Switch,
  Alert,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../hooks/useTheme';
import { useSettingsStore } from '../store/settings.store';
import { X } from '../lib/icons';

export default function SettingsScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const router = useRouter();
  const {
    apiBaseUrl,
    setApiBaseUrl,
    systemInstructions,
    setSystemInstructions,
  } = useSettingsStore();
  const insets = useSafeAreaInsets();

  const [urlInput, setUrlInput] = useState(apiBaseUrl);
  const [instructionsInput, setInstructionsInput] = useState(systemInstructions);
  const [incognito, setIncognito] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [dataRetention, setDataRetention] = useState(true);

  const handleSaveUrl = () => {
    setApiBaseUrl(urlInput.trim() || 'http://localhost:3000');
    Alert.alert('Saved', 'API Base URL updated');
  };

  const handleSaveInstructions = () => {
    setSystemInstructions(instructionsInput.trim());
    Alert.alert('Saved', 'System instructions updated');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: Math.max(insets.top, 10) }]}>
      {/* Header — X + Settings (like screenshot 3) */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.closeBtn}
          activeOpacity={0.7}
        >
          <X size={22} color={colors.textForeground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textForeground }]}>
          Settings
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Pro Upgrade Banner ─── */}
        <View
          style={[
            styles.proBanner,
            {
              backgroundColor: isDark ? '#1a1a1a' : '#f0f0f0',
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.proBannerTop}>
            <Text style={[styles.proTitle, { color: colors.textForeground }]}>
              Vane <Text style={[styles.proHighlight, { color: colors.accent }]}>pro</Text>
            </Text>
            <Text style={[styles.proSub, { color: colors.textQuiet }]}>
              Upgrade to the latest AI models and get more advanced searches
            </Text>
          </View>
          {/* Gradient banner area (simplified) */}
          <View
            style={[
              styles.proImageArea,
              {
                backgroundColor: isDark
                  ? 'rgba(32,184,205,0.08)'
                  : 'rgba(32,184,205,0.05)',
              },
            ]}
          />
          <TouchableOpacity
            style={[
              styles.learnMoreBtn,
              {
                backgroundColor: isDark ? '#fff' : '#111',
              },
            ]}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.learnMoreText,
                { color: isDark ? '#111' : '#fff' },
              ]}
            >
              Learn more
            </Text>
          </TouchableOpacity>
        </View>

        {/* ─── Account Section ─── */}
        <Text style={[styles.sectionLabel, { color: colors.accent }]}>Account</Text>

        {/* Username */}
        <View style={styles.settingRow}>
          <Text style={[styles.settingTitle, { color: colors.textForeground }]}>
            Username
          </Text>
          <Text style={[styles.settingValue, { color: colors.textQuiet }]}>User</Text>
        </View>

        {/* Email */}
        <View style={styles.settingRow}>
          <Text style={[styles.settingTitle, { color: colors.textForeground }]}>
            Email
          </Text>
          <Text style={[styles.settingValue, { color: colors.textQuiet }]}>
            user@vane.ai
          </Text>
        </View>

        {/* ─── Preferences ─── */}
        <Text style={[styles.sectionLabel, { color: colors.accent, marginTop: 28 }]}>
          Preferences
        </Text>

        {/* Dark Mode */}
        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <Text style={[styles.settingTitle, { color: colors.textForeground }]}>
              Dark Mode
            </Text>
            <Text style={[styles.settingDesc, { color: colors.textQuiet }]}>
              {isDark ? 'Currently dark theme' : 'Currently light theme'}
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ true: colors.accent, false: 'rgba(120,120,128,0.3)' }}
            thumbColor="#fff"
          />
        </View>

        {/* Incognito Mode */}
        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <Text style={[styles.settingTitle, { color: colors.textForeground }]}>
              Incognito Mode
            </Text>
            <Text style={[styles.settingDesc, { color: colors.textQuiet }]}>
              Create anonymous threads that don't appear in your library and expire after 24 hours
            </Text>
          </View>
          <Switch
            value={incognito}
            onValueChange={setIncognito}
            trackColor={{ true: colors.accent, false: 'rgba(120,120,128,0.3)' }}
            thumbColor="#fff"
          />
        </View>

        {/* Notifications */}
        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <Text style={[styles.settingTitle, { color: colors.textForeground }]}>
              Notifications
            </Text>
            <Text style={[styles.settingDesc, { color: colors.textQuiet }]}>
              Daily threads from Discover
            </Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ true: colors.accent, false: 'rgba(120,120,128,0.3)' }}
            thumbColor="#fff"
          />
        </View>

        {/* AI Data Retention */}
        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <Text style={[styles.settingTitle, { color: colors.textForeground }]}>
              AI Data Retention
            </Text>
            <Text style={[styles.settingDesc, { color: colors.textQuiet }]}>
              Allow Vane to use your searches to improve AI models. Turn this setting off if you wish to exclude your data.
            </Text>
          </View>
          <Switch
            value={dataRetention}
            onValueChange={setDataRetention}
            trackColor={{ true: colors.accent, false: 'rgba(120,120,128,0.3)' }}
            thumbColor="#fff"
          />
        </View>

        {/* ─── Server Config ─── */}
        <Text style={[styles.sectionLabel, { color: colors.accent, marginTop: 28 }]}>
          Server
        </Text>

        {/* API Base URL */}
        <View style={styles.settingRow}>
          <Text style={[styles.settingTitle, { color: colors.textForeground }]}>
            API Base URL
          </Text>
          <Text style={[styles.settingDesc, { color: colors.textQuiet }]}>
            Your Vane server address
          </Text>
          <View style={styles.inputRow}>
            <TextInput
              value={urlInput}
              onChangeText={setUrlInput}
              placeholder="http://192.168.1.103:3000"
              placeholderTextColor={colors.textQuiter}
              style={[
                styles.textInput,
                {
                  color: colors.textForeground,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                  borderColor: colors.border,
                },
              ]}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
            <TouchableOpacity
              onPress={handleSaveUrl}
              style={[styles.saveBtn, { backgroundColor: colors.accent }]}
              activeOpacity={0.8}
            >
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* System Instructions */}
        <View style={styles.settingRow}>
          <Text style={[styles.settingTitle, { color: colors.textForeground }]}>
            System Instructions
          </Text>
          <Text style={[styles.settingDesc, { color: colors.textQuiet }]}>
            Custom instructions for every chat
          </Text>
          <TextInput
            value={instructionsInput}
            onChangeText={setInstructionsInput}
            placeholder="e.g., Always respond in Hindi. Be concise."
            placeholderTextColor={colors.textQuiter}
            style={[
              styles.textArea,
              {
                color: colors.textForeground,
                backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                borderColor: colors.border,
              },
            ]}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
          <TouchableOpacity
            onPress={handleSaveInstructions}
            style={[styles.saveBtn, { backgroundColor: colors.accent, alignSelf: 'flex-end', marginTop: 8 }]}
            activeOpacity={0.8}
          >
            <Text style={styles.saveBtnText}>Save</Text>
          </TouchableOpacity>
        </View>

        {/* ─── About ─── */}
        <View style={[styles.settingRow, { marginTop: 20 }]}>
          <Text style={[styles.settingTitle, { color: colors.textForeground }]}>
            Vane Mobile
          </Text>
          <Text style={[styles.settingDesc, { color: colors.textQuiet }]}>
            Version 1.0.0
          </Text>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  closeBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  // Pro Banner
  proBanner: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    borderWidth: StyleSheet.hairlineWidth,
  },
  proBannerTop: {
    padding: 18,
    gap: 6,
  },
  proTitle: {
    fontSize: 20,
    fontWeight: '300',
    letterSpacing: -0.3,
  },
  proHighlight: {
    fontWeight: '700',
    fontStyle: 'italic',
  },
  proSub: {
    fontSize: 13,
    lineHeight: 19,
  },
  proImageArea: {
    height: 120,
    // placeholder for gradient/image
  },
  learnMoreBtn: {
    marginHorizontal: 14,
    marginVertical: 14,
    borderRadius: 28,
    paddingVertical: 14,
    alignItems: 'center',
  },
  learnMoreText: {
    fontSize: 15,
    fontWeight: '600',
  },
  // Sections
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 14,
  },
  settingRow: {
    marginBottom: 18,
    gap: 4,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  settingValue: {
    fontSize: 14,
  },
  settingDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 22,
  },
  toggleInfo: {
    flex: 1,
    gap: 4,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  textInput: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  textArea: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: 72,
    marginTop: 10,
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
