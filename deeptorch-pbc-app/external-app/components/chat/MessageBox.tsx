import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Section, ResearchBlock } from '../../lib/types';
import { useChat } from '../../hooks/useChat';
import {
  Volume2,
  Square as SquareIcon,
  Layers3,
  Plus,
  CornerDownRight,
  Copy as CopyIcon,
  Check,
  RefreshCw,
  Share2,
} from '../../lib/icons';
import * as Clipboard from 'expo-clipboard';
import * as Speech from 'expo-speech';
import AssistantSteps from './AssistantSteps';
import ThinkBox from './ThinkBox';
import Markdown from 'react-native-markdown-display';

interface MessageBoxProps {
  section: Section;
  sectionIndex: number;
  isLast: boolean;
}

const MessageBox: React.FC<MessageBoxProps> = ({
  section,
  sectionIndex,
  isLast,
}) => {
  const { colors, isDark } = useTheme();
  const { loading, sendMessage, rewrite, researchEnded } = useChat();
  const parsedMessage = section.parsedTextBlocks.join('\n\n');
  const hasContent = section.parsedTextBlocks.length > 0;
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [queryCopied, setQueryCopied] = useState(false);

  // Sources
  const sourceBlocks = section.message.responseBlocks.filter(
    (b) => b.type === 'source',
  );
  const sources = sourceBlocks.flatMap((b: any) => b.data || []);

  // Research blocks
  const researchBlocks = section.message.responseBlocks.filter(
    (b): b is ResearchBlock =>
      b.type === 'research' && b.data.subSteps.length > 0,
  );

  const handleCopy = useCallback(async () => {
    await Clipboard.setStringAsync(parsedMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [parsedMessage]);

  const handleCopyQuery = useCallback(async () => {
    await Clipboard.setStringAsync(section.message.query);
    setQueryCopied(true);
    setTimeout(() => setQueryCopied(false), 1000);
  }, [section.message.query]);

  const handleTTS = useCallback(() => {
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
    } else {
      Speech.speak(section.speechMessage || parsedMessage, {
        onDone: () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
      });
      setIsSpeaking(true);
    }
  }, [isSpeaking, section.speechMessage, parsedMessage]);

  const handleRewrite = useCallback(() => {
    rewrite(section.message.messageId);
  }, [rewrite, section.message.messageId]);

  // Clean markdown for display (remove think tags)
  const cleanMarkdown = (text: string): string => {
    // Remove <think>...</think> blocks
    return text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  };

  // Extract thinking content
  const getThinkingContent = (text: string): string | null => {
    const match = text.match(/<think>([\s\S]*?)(<\/think>|$)/);
    return match ? match[1].trim() : null;
  };

  const thinkingContent = getThinkingContent(
    section.parsedTextBlocks.join('\n\n'),
  );
  const displayMarkdown = cleanMarkdown(parsedMessage);

  const markdownStyles = {
    body: {
      color: colors.textForeground,
      fontSize: 15,
    },
    heading1: {
      color: colors.textForeground,
      fontSize: 22,
      fontWeight: '700' as const,
      marginTop: 16,
      marginBottom: 8,
    },
    heading2: {
      color: colors.textForeground,
      fontSize: 18,
      fontWeight: '600' as const,
      marginTop: 14,
      marginBottom: 6,
    },
    heading3: {
      color: colors.textForeground,
      fontSize: 16,
      fontWeight: '600' as const,
      marginTop: 12,
      marginBottom: 4,
    },
    paragraph: {
      color: colors.textForeground,
      fontSize: 15,
      marginBottom: 10,
    },
    link: {
      color: colors.accent,
    },
    strong: {
      fontWeight: '600' as const,
      color: colors.textForeground,
    },
    code_inline: {
      backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
      color: colors.textForeground,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      fontSize: 13,
      fontFamily: 'monospace',
    },
    fence: {
      backgroundColor: isDark ? '#1a1a1a' : '#f4f4f5',
      borderRadius: 12,
      padding: 14,
      marginVertical: 8,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    code_block: {
      color: colors.textForeground,
      fontSize: 13,
      fontFamily: 'monospace',
    },
    blockquote: {
      backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
      borderLeftColor: colors.accent,
      borderLeftWidth: 3,
      paddingLeft: 14,
      paddingVertical: 8,
      marginVertical: 8,
      borderRadius: 4,
    },
    list_item: {
      color: colors.textForeground,
      fontSize: 15,
    },
    bullet_list: {
      marginBottom: 8,
    },
    ordered_list: {
      marginBottom: 8,
    },
    hr: {
      backgroundColor: colors.border,
      height: StyleSheet.hairlineWidth,
      marginVertical: 16,
    },
    table: {
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: 8,
      marginVertical: 8,
    },
    thead: {
      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
    },
    th: {
      color: colors.textForeground,
      fontWeight: '600' as const,
      padding: 8,
      borderColor: colors.border,
    },
    td: {
      color: colors.textForeground,
      padding: 8,
      borderColor: colors.border,
    },
  };

  return (
    <View style={styles.container}>
      {/* User Query — Right-aligned bubble */}
      <View style={styles.querySection}>
        <View style={styles.queryRow}>
          {/* Copy query button on hover */}
          <TouchableOpacity onPress={handleCopyQuery} style={styles.queryAction}>
            {queryCopied ? (
              <Check size={14} color={colors.accent} />
            ) : (
              <CopyIcon size={14} color={colors.textQuiter} />
            )}
          </TouchableOpacity>
          <View
            style={[
              styles.queryBubble,
              { backgroundColor: colors.userBubble },
            ]}
          >
            <Text
              style={[styles.queryText, { color: colors.textForeground }]}
            >
              {section.message.query}
            </Text>
          </View>
        </View>
      </View>

      {/* AI Response Content */}
      <View style={styles.responseSection}>
        {/* Research Steps */}
        {researchBlocks.map((block) => (
          <AssistantSteps
            key={block.id}
            block={block}
            status={section.message.status}
            isLast={isLast}
          />
        ))}

        {/* Thinking... shimmer (no research blocks + loading) */}
        {isLast &&
          loading &&
          !researchEnded &&
          researchBlocks.length === 0 &&
          !hasContent && (
            <View style={styles.thinkingRow}>
              <Text style={[styles.thinkingText, { color: colors.textQuiet }]}>
                Thinking...
              </Text>
            </View>
          )}

        {/* ThinkBox */}
        {thinkingContent && (
          <ThinkBox
            content={thinkingContent}
            thinkingEnded={section.thinkingEnded}
          />
        )}

        {/* Sources */}
        {sources.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.sourcesRow}
            contentContainerStyle={styles.sourcesContent}
          >
            {sources.slice(0, 5).map((source: any, i: number) => (
              <View
                key={i}
                style={[
                  styles.sourceChip,
                  { backgroundColor: colors.backgroundSubtle },
                ]}
              >
                <Text
                  style={[styles.sourceText, { color: colors.textQuiet }]}
                  numberOfLines={1}
                >
                  {source.metadata?.url
                    ? new URL(source.metadata.url).hostname.replace(
                        'www.',
                        '',
                      )
                    : `Source ${i + 1}`}
                </Text>
              </View>
            ))}
            {sources.length > 5 && (
              <View
                style={[
                  styles.sourceChip,
                  { backgroundColor: colors.accentBg },
                ]}
              >
                <Text style={[styles.sourceText, { color: colors.accent }]}>
                  +{sources.length - 5} more
                </Text>
              </View>
            )}
          </ScrollView>
        )}

        {/* Markdown Response */}
        {hasContent && displayMarkdown.length > 0 && (
          <View style={styles.markdownContainer}>
            <Markdown style={markdownStyles as any}>
              {displayMarkdown}
            </Markdown>
          </View>
        )}

        {/* Action Buttons */}
        {hasContent && !(loading && isLast) && (
          <View style={styles.actionsRow}>
            <View style={styles.actionsLeft}>
              {/* Rewrite */}
              <TouchableOpacity
                onPress={handleRewrite}
                style={styles.actionBtn}
                activeOpacity={0.7}
              >
                <RefreshCw size={15} color={colors.textQuiet} />
              </TouchableOpacity>

              {/* Sources count */}
              {sources.length > 0 && (
                <View style={styles.actionBtn}>
                  <Text
                    style={[styles.actionLabel, { color: colors.textQuiet }]}
                  >
                    {sources.length} sources
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.actionsRight}>
              {/* Copy */}
              <TouchableOpacity
                onPress={handleCopy}
                style={styles.actionBtn}
                activeOpacity={0.7}
              >
                {copied ? (
                  <Check size={15} color={colors.accent} />
                ) : (
                  <CopyIcon size={15} color={colors.textQuiet} />
                )}
              </TouchableOpacity>

              {/* Share */}
              <TouchableOpacity style={styles.actionBtn} activeOpacity={0.7}>
                <Share2 size={15} color={colors.textQuiet} />
              </TouchableOpacity>

              {/* TTS */}
              <TouchableOpacity
                onPress={handleTTS}
                style={styles.actionBtn}
                activeOpacity={0.7}
              >
                {isSpeaking ? (
                  <SquareIcon size={15} color={colors.textQuiet} />
                ) : (
                  <Volume2 size={15} color={colors.textQuiet} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Related Suggestions */}
        {isLast &&
          section.suggestions &&
          section.suggestions.length > 0 &&
          hasContent &&
          !loading && (
            <View style={styles.suggestionsSection}>
              <View style={styles.suggestionsHeader}>
                <Layers3 size={18} color={colors.textForeground} />
                <Text
                  style={[
                    styles.suggestionsTitle,
                    { color: colors.textForeground },
                  ]}
                >
                  Related
                </Text>
              </View>
              {section.suggestions.map((suggestion, i) => (
                <View key={i}>
                  <View
                    style={[
                      styles.suggestionDivider,
                      { backgroundColor: colors.border + '66' },
                    ]}
                  />
                  <TouchableOpacity
                    onPress={() => sendMessage(suggestion)}
                    style={styles.suggestionItem}
                    activeOpacity={0.7}
                  >
                    <CornerDownRight size={14} color={colors.textQuiet} />
                    <Text
                      style={[
                        styles.suggestionText,
                        { color: colors.textQuiet },
                      ]}
                    >
                      {suggestion}
                    </Text>
                    <Plus size={14} color={colors.textQuiter} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: 16,
  },
  querySection: {
    paddingTop: 24,
  },
  queryRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    gap: 6,
  },
  queryAction: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    opacity: 0.6,
  },
  queryBubble: {
    maxWidth: '80%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  queryText: {
    fontSize: 15,
    lineHeight: 22,
  },
  responseSection: {
    marginTop: 16,
    gap: 12,
  },
  thinkingRow: {
    paddingVertical: 8,
  },
  thinkingText: {
    fontSize: 15,
    fontWeight: '500',
    opacity: 0.6,
  },
  sourcesRow: {
    marginVertical: 4,
  },
  sourcesContent: {
    gap: 6,
    paddingRight: 8,
  },
  sourceChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  sourceText: {
    fontSize: 12,
    fontWeight: '500',
    maxWidth: 120,
  },
  markdownContainer: {
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  actionsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  suggestionsSection: {
    marginTop: 16,
  },
  suggestionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  suggestionsTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  suggestionDivider: {
    height: StyleSheet.hairlineWidth,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
  },
  suggestionText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
});

export default MessageBox;
