import React, { useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { useChat } from '../../hooks/useChat';
import ChatHeader from '../../components/chat/ChatHeader';
import MessageBox from '../../components/chat/MessageBox';
import MessageInput from '../../components/input/MessageInput';

export default function ChatScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const { colors } = useTheme();
  const { sections, loading, loadChat, messages } = useChat();
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    // ✅ FIX: Only loadChat if messages store is EMPTY (existing chat reload).
    // If messages exist it means we just navigated from sendMessage — don't overwrite live stream.
    if (chatId && messages.length === 0) {
      loadChat(chatId);
    }
  }, [chatId]);

  // Auto-scroll to bottom on new messages / loading changes
  useEffect(() => {
    if (sections.length > 0) {
      const timer = setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [sections.length, loading]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <ChatHeader chatId={chatId} />
        {/* Messages — Full Height */}
        <ScrollView
          ref={scrollRef}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          {sections.map((section, index) => (
            <MessageBox
              key={section.message.messageId}
              section={section}
              sectionIndex={index}
              isLast={index === sections.length - 1}
            />
          ))}
          {/* Bottom spacer */}
          <View style={{ height: 20 }} />
        </ScrollView>

        {/* Bottom Input — flex, not absolute */}
        <MessageInput placeholder="Ask a follow-up" />
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  keyboardAvoid: {
    flex: 1,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingTop: 8,
    paddingBottom: 8,
  },
});
