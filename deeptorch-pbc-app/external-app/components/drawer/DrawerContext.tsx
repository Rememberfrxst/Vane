import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Platform,
} from 'react-native';
import {
  Gesture,
  GestureDetector,
  ScrollView,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolate,
  runOnJS,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, usePathname } from 'expo-router';
import DiscoverScreen from '../../app/discover';
import { useTheme } from '../../hooks/useTheme';
import {
  Home,
  Compass,
  Clock,
  Plus,
  Settings,
  X,
  Search,
  ArrowRight,
  Lock,
  MoreVertical,
  PenLine,
  Layers3,
  AppWindow,
} from '../../lib/icons';
import { useChatStore } from '../../store/chat.store';
import { api } from '../../lib/api';
import { Chat } from '../../lib/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Context ────────────────────────────────────────────────
interface DrawerContextType {
  isOpen: boolean;
  openDrawer: () => void;
  openRightDrawer: () => void;
  closeDrawer: () => void;
}

const DrawerCtx = createContext<DrawerContextType>({
  isOpen: false,
  openDrawer: () => { },
  openRightDrawer: () => { },
  closeDrawer: () => { },
});

export const useDrawer = () => useContext(DrawerCtx);

// ─── Provider ───────────────────────────────────────────────
export const DrawerProvider = ({ children }: { children: React.ReactNode }) => {
  const [isOpenState, setIsOpenState] = useState(false);
  const progress = useSharedValue(0);
  const startX = useSharedValue(0);
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const DRAWER_WIDTH = SCREEN_WIDTH;

  const springConfig = {
    damping: 22,   // Balanced damping for a premium, non-jittery finish
    stiffness: 110, // Controlled speed for natural-feeling movement
    mass: 1,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  };

  const openDrawer = useCallback(() => {
    setIsOpenState(true);
    progress.value = withSpring(1, springConfig);
  }, []);

  const openRightDrawer = useCallback(() => {
    setIsOpenState(true);
    progress.value = withSpring(-1, springConfig);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsOpenState(false);
    progress.value = withSpring(0, springConfig);
  }, []);

  const panGesture = Gesture.Pan()
    .onStart((e) => {
      // Allow swipe only from edges when closed
      if (progress.value === 0) {
        if (e.x > 60 && e.x < SCREEN_WIDTH - 60) return;
      }
      startX.value = progress.value;
    })
    .onUpdate((e) => {
      let move = e.translationX / DRAWER_WIDTH;
      let nextProgress = startX.value + move;

      if (nextProgress < -1) nextProgress = -1;
      if (nextProgress > 1) nextProgress = 1;

      progress.value = nextProgress;
    })
    .onEnd((e) => {
      if (progress.value > 0) {
        // Left drawer logic
        const shouldOpen = e.velocityX > 500 || progress.value > 0.45;
        if (shouldOpen) {
          runOnJS(setIsOpenState)(true);
          progress.value = withSpring(1, springConfig);
        } else {
          runOnJS(setIsOpenState)(false);
          progress.value = withSpring(0, springConfig);
        }
      } else {
        // Right drawer logic
        const shouldOpen = e.velocityX < -500 || progress.value < -0.45;
        if (shouldOpen) {
          runOnJS(setIsOpenState)(true);
          progress.value = withSpring(-1, springConfig);
        } else {
          runOnJS(setIsOpenState)(false);
          progress.value = withSpring(0, springConfig);
        }
      }
    })
    .activeOffsetX([-10, 10])
    .failOffsetY([-25, 25]);

  const contentStyle = useAnimatedStyle(() => {
    const translateX = interpolate(progress.value, [-1, 0, 1], [-DRAWER_WIDTH, 0, DRAWER_WIDTH], Extrapolate.CLAMP);
    return {
      transform: [{ perspective: 1000 }, { translateX }, { scale: 1 }],
      borderRadius: 0,
      overflow: 'hidden',
    };
  });

  const leftDrawerStyle = useAnimatedStyle(() => {
    const translateX = interpolate(progress.value, [0, 1], [-DRAWER_WIDTH, 0], Extrapolate.CLAMP);
    return { transform: [{ translateX }], opacity: 1, zIndex: progress.value > 0 ? 1 : -1 };
  });

  const rightDrawerStyle = useAnimatedStyle(() => {
    const translateX = interpolate(progress.value, [-1, 0], [0, DRAWER_WIDTH], Extrapolate.CLAMP);
    return { transform: [{ translateX }], opacity: 1, zIndex: progress.value < 0 ? 1 : -1 };
  });

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(progress.value), [0, 1], [0, 1], Extrapolate.CLAMP),
    pointerEvents: Math.abs(progress.value) > 0.2 ? 'auto' : 'none',
  }));

  return (
    <DrawerCtx.Provider value={{ isOpen: isOpenState, openDrawer, openRightDrawer, closeDrawer }}>
      <GestureDetector gesture={panGesture}>
        <View style={[styles.root, { backgroundColor: colors.drawerBg }]}>
          {/* Left Drawer (Underneath) */}
          <Animated.View
            style={[
              styles.drawerContainer,
              leftDrawerStyle,
              {
                width: DRAWER_WIDTH,
                left: 0,
                backgroundColor: colors.drawerBg,
                paddingBottom: insets.bottom,
                paddingTop: insets.top,
              },
            ]}
          >
            <SidebarContent closeDrawer={closeDrawer} />
          </Animated.View>

          {/* Right Drawer (Underneath) */}
          <Animated.View
            style={[
              styles.drawerContainer,
              rightDrawerStyle,
              {
                width: DRAWER_WIDTH,
                right: 0,
                backgroundColor: colors.background,
              },
            ]}
          >
            <DiscoverScreen />
          </Animated.View>

          {/* Main Content (On top) */}
          <Animated.View
            style={[
              styles.mainWrapper,
              contentStyle,
              { backgroundColor: colors.background },
            ]}
          >
            {children}
            {/* Click to close overlay */}
            <Animated.View style={[styles.overlay, overlayStyle]}>
              <Pressable style={StyleSheet.absoluteFill} onPress={closeDrawer} />
            </Animated.View>
          </Animated.View>
        </View>
      </GestureDetector>
    </DrawerCtx.Provider>
  );
};

// ─── Sidebar Content ────────────────────────────────────────
const SidebarContent = ({ closeDrawer }: { closeDrawer: () => void }) => {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const resetChat = useChatStore((s) => s.resetChat);
  const [recentChats, setRecentChats] = React.useState<Chat[]>([]);
  const [loadingChats, setLoadingChats] = React.useState(true);

  React.useEffect(() => {
    loadRecentChats();
  }, []);

  const loadRecentChats = async () => {
    try {
      const data = await api.get('/api/chats');
      setRecentChats(data.chats?.slice(0, 15) || []);
    } catch {
      setRecentChats([]);
    } finally {
      setLoadingChats(false);
    }
  };

  return (
    <View style={styles.sidebarInner}>
      {/* ── Header ── */}
      <View style={styles.sidebarHeader}>
        <TouchableOpacity
          onPress={() => {
            closeDrawer();
            setTimeout(() => router.push('/settings'), 100);
          }}
          style={styles.iconBtn}
        >
          <Settings size={22} color={colors.textQuiet} />
        </TouchableOpacity>

        <Text style={[styles.usernameTitle, { color: colors.textForeground }]}>
          rememberfrxst
        </Text>

        <View style={styles.headerRightIcons}>
          <TouchableOpacity style={styles.iconBtn}>
            <Search size={22} color={colors.textQuiet} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={closeDrawer}
            style={[styles.iconBtn, { marginLeft: 8, backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', borderRadius: 20 }]}
          >
            <ArrowRight size={20} color={colors.textQuiet} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Chat List ── */}
      <ScrollView style={styles.recentList} showsVerticalScrollIndicator={false}>
        <Text style={[styles.dateSectionText, { color: colors.textForeground }]}>hello</Text>
        
        {loadingChats ? (
          <ActivityIndicator size="small" color={colors.accent} style={{ marginTop: 20 }} />
        ) : recentChats.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textQuiet }]}>
            No history yet
          </Text>
        ) : (
          recentChats.map((chat) => (
            <View key={chat.id}>
              <TouchableOpacity
                onPress={() => {
                  closeDrawer();
                  setTimeout(() => router.push(`/c/${chat.id}` as any), 100);
                }}
                style={styles.chatItem}
                activeOpacity={0.6}
              >
                <View style={styles.chatItemTop}>
                  <Text style={[styles.chatTitle, { color: colors.textForeground }]} numberOfLines={2}>
                    {chat.title}
                  </Text>
                  <TouchableOpacity style={styles.moreBtn}>
                    <MoreVertical size={18} color={colors.textQuiet} />
                  </TouchableOpacity>
                </View>

                {/* Fake preview for now if not present */}
                <Text style={[styles.chatPreview, { color: colors.textQuiet }]} numberOfLines={2}>
                  {(chat as any).preview || 'Here is the summary of the conversation thread...'}
                </Text>

                <View style={styles.chatMeta}>
                  <Lock size={12} color={colors.textQuiet} />
                  <View style={{ marginLeft: 6 }}>
                    <Clock size={12} color={colors.textQuiet} />
                  </View>
                  <Text style={[styles.chatTime, { color: colors.textQuiet }]}>1w</Text>
                </View>
              </TouchableOpacity>
              <View style={[styles.itemDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]} />
            </View>
          ))
        )}
        <View style={{ height: 100 }} /> {/* Padding for FAB & Tab Bar */}
      </ScrollView>

      {/* ── Floating Action Button (New Chat) ── */}
      <TouchableOpacity
        style={[styles.fabBtn, { backgroundColor: colors.textForeground }]}
        onPress={() => {
          closeDrawer();
          setTimeout(() => {
            resetChat();
            router.push('/');
          }, 100);
        }}
        activeOpacity={0.8}
      >
        <PenLine size={24} color={colors.background} />
      </TouchableOpacity>

      {/* ── Bottom Tab Bar ── */}
      <View style={[styles.bottomTabBar, { borderTopColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
        <TouchableOpacity style={styles.tabItemActive}>
          <Layers3 size={20} color={colors.accent} />
          <Text style={[styles.tabText, { color: colors.accent }]}>Threads</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem}>
          <AppWindow size={20} color={colors.textQuiet} />
          <Text style={[styles.tabText, { color: colors.textQuiet }]}>Spaces</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  mainWrapper: {
    flex: 1,
    backgroundColor: '#fff',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 80,
  },
  drawerContainer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    zIndex: 1,
    overflow: 'hidden',
  },
  closeXBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarInner: {
    flex: 1,
    paddingTop: 12,
  },
  sidebarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  usernameTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    marginLeft: 8,
  },
  headerRightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateSectionText: {
    fontSize: 16,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  recentList: {
    flex: 1,
  },
  chatItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  chatItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  chatTitle: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    lineHeight: 22,
    marginRight: 10,
  },
  moreBtn: {
    padding: 2,
  },
  chatPreview: {
    fontSize: 14,
    marginTop: 6,
    lineHeight: 20,
  },
  chatMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  chatTime: {
    fontSize: 12,
    marginLeft: 4,
  },
  itemDivider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 16,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 24,
    fontSize: 14,
  },
  fabBtn: {
    position: 'absolute',
    bottom: 80, // Above the tab bar
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  bottomTabBar: {
    flexDirection: 'row',
    height: 64,
    borderTopWidth: StyleSheet.hairlineWidth,
    backgroundColor: 'transparent',
  },
  tabItemActive: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 2,
    borderTopColor: '#5cc7b2', // Accent color typically used
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
});
