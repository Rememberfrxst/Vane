import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Share,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import {
  X,
  Share2,
  Bookmark,
  MoreHorizontal,
  FileDown,
  FileText,
  Trash2,
} from '../../lib/icons';
import { useChatStore } from '../../store/chat.store';
import { api } from '../../lib/api';

interface ChatHeaderProps {
  title?: string;
  chatId?: string;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ title, chatId }) => {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const sections = useChatStore((s) => s.sections);
  const [menuVisible, setMenuVisible] = useState(false);
  const insets = useSafeAreaInsets();

  const chatTitle =
    title ||
    (sections.length > 0
      ? sections[0].message.query.length > 40
        ? sections[0].message.query.substring(0, 40).trim() + '…'
        : sections[0].message.query
      : 'New Conversation');

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleShare = useCallback(() => {
    const text = sections
      .map((s) => `Q: ${s.message.query}\nA: ${s.parsedTextBlocks.join('\n')}`)
      .join('\n\n---\n\n');
    Share.share({ message: `${chatTitle}\n\n${text}` });
  }, [sections, chatTitle]);

  const handleDeleteChat = useCallback(() => {
    Alert.alert('Delete Chat', 'Are you sure you want to delete this chat?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            if (chatId) await api.delete(`/api/chats/${chatId}`);
            useChatStore.getState().resetChat();
            router.replace('/');
          } catch (e) {
            console.error('Delete error:', e);
          }
          setMenuVisible(false);
        },
      },
    ]);
  }, [chatId]);

  const handleExportMarkdown = useCallback(() => {
    let md = `# ${chatTitle}\n\n`;
    sections.forEach((section) => {
      md += `---\n\n**You:**\n> ${section.message.query}\n\n`;
      if (section.parsedTextBlocks.length > 0) {
        md += `**Assistant:**\n${section.parsedTextBlocks.join('\n\n')}\n\n`;
      }
    });
    Share.share({ message: md, title: `${chatTitle}.md` });
    setMenuVisible(false);
  }, [sections, chatTitle]);

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.background + 'F2',
          borderBottomColor: colors.border,
          paddingTop: insets.top,
          height: 52 + insets.top,
        },
      ]}
    >
      {/* Left — X button */}
      <TouchableOpacity
        onPress={handleBack}
        style={styles.iconBtn}
        activeOpacity={0.7}
      >
        <X size={20} color={colors.textQuiet} />
      </TouchableOpacity>

      {/* Center — Query preview scrolling text */}
      <Text
        style={[styles.title, { color: colors.textQuiet }]}
        numberOfLines={1}
      >
        {chatTitle}
      </Text>

      {/* Right — Share | Bookmark | Dots */}
      <View style={styles.rightRow}>
        <TouchableOpacity
          onPress={handleShare}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Share2 size={18} color={colors.textQuiet} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
          <Bookmark size={18} color={colors.textQuiet} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setMenuVisible(!menuVisible)}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <MoreHorizontal size={18} color={colors.textQuiet} />
        </TouchableOpacity>
      </View>

      {/* Dropdown Menu */}
      {menuVisible && (
        <>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={() => setMenuVisible(false)}
            activeOpacity={1}
          />
          <View
            style={[
              styles.menu,
              {
                backgroundColor: isDark ? '#1e1e1e' : '#fff',
                borderColor: colors.border,
              },
            ]}
          >
            <TouchableOpacity
              onPress={handleExportMarkdown}
              style={styles.menuItem}
              activeOpacity={0.7}
            >
              <FileText size={16} color={colors.textForeground} />
              <Text style={[styles.menuItemText, { color: colors.textForeground }]}>
                Export as Markdown
              </Text>
            </TouchableOpacity>
            <View style={[styles.menuDivider, { backgroundColor: colors.border }]} />
            <TouchableOpacity
              onPress={handleDeleteChat}
              style={styles.menuItem}
              activeOpacity={0.7}
            >
              <Trash2 size={16} color={colors.error} />
              <Text style={[styles.menuItemText, { color: colors.error }]}>
                Delete Chat
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    zIndex: 50,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '400',
    marginHorizontal: 4,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menu: {
    position: 'absolute',
    top: 50,
    right: 8,
    width: 220,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 6,
    zIndex: 100,
    ...Platform.select({
      web: { boxShadow: '0px 4px 12px rgba(0,0,0,0.15)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 10,
      },
    }),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  menuItemText: {
    fontSize: 14,
  },
  menuDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 2,
    marginHorizontal: 8,
  },
});

export default ChatHeader;
