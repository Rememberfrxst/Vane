import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { ChevronDown, ChevronUp, Brain } from '../../lib/icons';

interface ThinkBoxProps {
  content: string;
  thinkingEnded: boolean;
}

const ThinkBox: React.FC<ThinkBoxProps> = ({ content, thinkingEnded }) => {
  const { colors, isDark } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark
            ? 'rgba(255,255,255,0.03)'
            : 'rgba(0,0,0,0.02)',
          borderColor: colors.border,
        },
      ]}
    >
      <TouchableOpacity
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.header}
        activeOpacity={0.7}
      >
        <View style={styles.headerLeft}>
          <Brain size={16} color={colors.accent} />
          <Text style={[styles.title, { color: colors.textForeground }]}>
            {thinkingEnded ? 'Thought' : 'Thinking...'}
          </Text>
          {!thinkingEnded && (
            <View style={styles.dots}>
              {[0, 1, 2].map((i) => (
                <View
                  key={i}
                  style={[styles.dot, { backgroundColor: colors.accent, opacity: 0.4 + i * 0.2 }]}
                />
              ))}
            </View>
          )}
        </View>
        {isExpanded ? (
          <ChevronUp size={16} color={colors.textQuiet} />
        ) : (
          <ChevronDown size={16} color={colors.textQuiet} />
        )}
      </TouchableOpacity>

      {isExpanded && (
        <View style={[styles.content, { borderTopColor: colors.border }]}>
          <Text
            style={[styles.thinkingText, { color: colors.textQuiet }]}
            selectable
          >
            {content}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
  },
  dots: {
    flexDirection: 'row',
    gap: 3,
    marginLeft: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  content: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  thinkingText: {
    fontSize: 13,
    lineHeight: 20,
  },
});

export default ThinkBox;
