import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../hooks/useTheme';
import { useDrawer } from '../components/drawer/DrawerContext';
import { api } from '../lib/api';
import { Chat } from '../lib/types';
import {
  Settings,
  Search,
  ArrowRight,
  Clock,
  Lock,
  MessageSquare,
  PenLine,
  MoreVertical,
} from '../lib/icons';

export default function LibraryScreen() {
  const { colors, isDark } = useTheme();
  const { openDrawer } = useDrawer();
  const router = useRouter();
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'Threads' | 'Spaces'>('Threads');
  const insets = useSafeAreaInsets();

  const loadChats = useCallback(async () => {
    try {
      const data = await api.get('/api/chats');
      setChats(data.chats || []);
    } catch (e) {
      console.error('Load chats error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadChats();
  }, []);

  const handleDelete = useCallback(
    (chatId: string, title: string) => {
      Alert.alert('Delete', `Delete "${title}"?`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/api/chats/${chatId}`);
              setChats((prev) => prev.filter((c) => c.id !== chatId));
            } catch {}
          },
        },
      ]);
    },
    [],
  );

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    const hrs = Math.floor(mins / 60);
    const days = Math.floor(hrs / 24);
    const weeks = Math.floor(days / 7);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m`;
    if (hrs < 24) return `${hrs}h`;
    if (days < 7) return `${days}d`;
    return `${weeks}w`;
  };

  const renderChat = ({ item }: { item: Chat }) => (
    <TouchableOpacity
      onPress={() => router.push(`/c/${item.id}` as any)}
      style={styles.chatRow}
      activeOpacity={0.7}
    >
      <View style={styles.chatContent}>
        {/* Title — bold */}
        <Text
          style={[styles.chatTitle, { color: colors.textForeground }]}
          numberOfLines={2}
        >
          {item.title}
        </Text>

        {/* Preview snippet (first part of title as mock preview) */}
        <Text
          style={[styles.chatPreview, { color: colors.textQuiet }]}
          numberOfLines={2}
        >
          {item.title.length > 30
            ? item.title
            : 'Tap to continue this conversation...'}
        </Text>

        {/* Meta row — lock + clock + time */}
        <View style={styles.chatMeta}>
          <Lock size={11} color={colors.textQuiter} />
          <Clock size={11} color={colors.textQuiter} />
          <Text style={[styles.chatDate, { color: colors.textQuiter }]}>
            {formatDate(item.createdAt)}
          </Text>
        </View>
      </View>

      {/* Three-dot more button */}
      <TouchableOpacity
        onPress={() => handleDelete(item.id, item.title)}
        style={styles.moreBtn}
        activeOpacity={0.5}
      >
        <MoreVertical size={18} color={colors.textQuiet} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderSeparator = () => (
    <View style={[styles.separator, { backgroundColor: colors.border }]} />
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: Math.max(insets.top, 10) }]}>
      {/* Header — matches screenshot 4 exactly */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.push('/settings')}
          style={styles.headerIconBtn}
          activeOpacity={0.7}
        >
          <Settings size={20} color={colors.textQuiet} />
        </TouchableOpacity>

        <Text
          style={[styles.headerTitle, { color: colors.textForeground }]}
          numberOfLines={1}
        >
          User
        </Text>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIconBtn} activeOpacity={0.7}>
            <Search size={20} color={colors.textQuiet} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconBtn} activeOpacity={0.7}>
            <ArrowRight size={20} color={colors.textQuiet} />
          </TouchableOpacity>
        </View>
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : activeTab === 'Threads' ? (
        chats.length === 0 ? (
          <View style={styles.emptyBox}>
            <MessageSquare size={36} color={colors.textQuiter} />
            <Text style={[styles.emptyText, { color: colors.textQuiet }]}>
              No threads yet
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textQuiter }]}>
              Start asking to see conversations here
            </Text>
          </View>
        ) : (
          <FlatList
            data={chats}
            renderItem={renderChat}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={renderSeparator}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  loadChats();
                }}
                tintColor={colors.accent}
              />
            }
          />
        )
      ) : (
        <View style={styles.emptyBox}>
          <Text style={[styles.emptyText, { color: colors.textQuiet }]}>
            Spaces coming soon
          </Text>
        </View>
      )}

      {/* Floating New Chat Button (bottom right) */}
      <TouchableOpacity
        onPress={() => router.push('/')}
        style={[
          styles.fab,
          {
            backgroundColor: colors.accent,
            ...Platform.select({
              web: { boxShadow: '0px 2px 8px rgba(0,0,0,0.2)' },
              default: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 8,
                elevation: 6,
              },
            }),
          } as any,
        ]}
        activeOpacity={0.85}
      >
        <PenLine size={18} color="#fff" />
      </TouchableOpacity>

      {/* Bottom Tab Bar — Threads | Spaces */}
      <View
        style={[
          styles.tabBar,
          { backgroundColor: colors.background, borderTopColor: colors.border },
        ]}
      >
        {(['Threads', 'Spaces'] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabItem,
                isActive && {
                  backgroundColor: isDark
                    ? 'rgba(32,184,205,0.12)'
                    : 'rgba(32,184,205,0.08)',
                  borderRadius: 28,
                },
              ]}
              activeOpacity={0.7}
            >
              {/* Tab icons matching screenshot */}
              {tab === 'Threads' ? (
                <MessageSquare
                  size={18}
                  color={isActive ? colors.accent : colors.textQuiet}
                />
              ) : (
                <View
                  style={[
                    styles.spacesIcon,
                    {
                      borderColor: isActive ? colors.accent : colors.textQuiet,
                    },
                  ]}
                />
              )}
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: isActive ? colors.accent : colors.textQuiet,
                    fontWeight: isActive ? '600' : '400',
                  },
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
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
  headerIconBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    marginLeft: 4,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 40,
  },
  emptyText: { fontSize: 16, fontWeight: '500' },
  emptySubtext: { fontSize: 13, textAlign: 'center' },
  listContent: { paddingTop: 4, paddingBottom: 80 },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  chatContent: { flex: 1, gap: 4 },
  chatTitle: { fontSize: 15, fontWeight: '600', lineHeight: 21 },
  chatPreview: { fontSize: 13, lineHeight: 19 },
  chatMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  chatDate: { fontSize: 12 },
  moreBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
    marginTop: 2,
  },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 16 },
  fab: {
    position: 'absolute',
    bottom: 72,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    gap: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 4,
  },
  tabLabel: { fontSize: 12 },
  spacesIcon: {
    width: 18,
    height: 14,
    borderWidth: 1.5,
    borderRadius: 3,
  },
});
