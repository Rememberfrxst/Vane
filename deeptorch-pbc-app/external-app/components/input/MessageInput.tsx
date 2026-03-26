import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import {
  ArrowUp,
  Square,
  Mic,
  Plus,
  MoreHorizontal,
} from '../../lib/icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChat } from '../../hooks/useChat';
import ModelSelector from '../input/ModelSelector';
import AttachMenu from '../input/AttachMenu';

interface MessageInputProps {
  isEmptyChat?: boolean;
  placeholder?: string;
}

const MessageInput: React.FC<MessageInputProps> = ({
  isEmptyChat = false,
  placeholder,
}) => {
  const { colors } = useTheme();
  const { sendMessage, stopGeneration, loading } = useChat();
  const [message, setMessage] = useState('');
  const inputRef = useRef<TextInput>(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const insets = useSafeAreaInsets();

  // Mount pe lock karo — keyboard lifecycle mein insets change hone se bachao
  const stableBottomInset = useRef(insets.bottom).current;

  const handleSend = useCallback(() => {
    if (loading || message.trim().length === 0) return;
    sendMessage(message.trim());
    setMessage('');
  }, [message, loading, sendMessage]);

  const handleStop = useCallback(() => {
    stopGeneration();
  }, [stopGeneration]);

  const canSend = message.trim().length > 0;

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingBottom: Math.max(stableBottomInset, 12),
          backgroundColor: colors.background,
        },
      ]}
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.backgroundRaised,
            borderColor: colors.borderSubtle,
            borderWidth: 1,
          },
        ]}
      >
        <View style={styles.inputRow}>
          <TextInput
            ref={inputRef}
            value={message}
            onChangeText={setMessage}
            placeholder={
              placeholder || (isEmptyChat ? 'Ask anything...' : 'Ask a follow-up')
            }
            placeholderTextColor={colors.textQuiter}
            style={[
              styles.textInput,
              {
                color: colors.textForeground,
                minHeight: 50,
                maxHeight: 160,
              },
            ]}
            multiline
            onSubmitEditing={handleSend}
            blurOnSubmit={false}
            returnKeyType="default"
            textAlignVertical="center"
          />
        </View>

        <View style={styles.controlsRow}>
          <TouchableOpacity
            onPress={() => setShowAttachMenu(true)}
            style={[
              styles.roundBtn,
              {
                backgroundColor: 'transparent',
                borderColor: colors.border,
                borderWidth: StyleSheet.hairlineWidth,
              },
            ]}
            activeOpacity={0.7}
          >
            <Plus size={18} color={colors.textQuiet} />
          </TouchableOpacity>

          <View style={styles.rightControls}>
            <ModelSelector />
            <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
              <Mic size={17} color={colors.textQuiet} />
            </TouchableOpacity>

            {loading ? (
              <TouchableOpacity
                onPress={handleStop}
                style={[styles.sendBtn, { backgroundColor: colors.accent }]}
                activeOpacity={0.8}
              >
                <Square size={13} color="#fff" fill="#fff" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={canSend ? handleSend : undefined}
                disabled={!canSend}
                style={[styles.sendBtn, { backgroundColor: colors.accent }]}
                activeOpacity={0.8}
              >
                {canSend ? (
                  <ArrowUp size={17} color="#fff" />
                ) : (
                  <MoreHorizontal size={17} color="#fff" />
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {showAttachMenu && (
        <AttachMenu onClose={() => setShowAttachMenu(false)} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  container: {
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    paddingTop: 5,
    paddingBottom: 12,
    paddingHorizontal: 14,
  },
  inputRow: {
    paddingBottom: 10,
    minHeight: 32,
    paddingHorizontal: 4,
  },
  textInput: {
    fontSize: 16.3,
    fontFamily: 'font-alte',
    fontWeight: '700',
    paddingVertical: 0,
    paddingHorizontal: 2,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roundBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default MessageInput;