import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { ResearchBlock, ResearchBlockSubStep } from '../../lib/types';
import {
  Brain,
  Search,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Upload,
} from '../../lib/icons';

interface AssistantStepsProps {
  block: ResearchBlock;
  status: string;
  isLast: boolean;
}

const getStepIcon = (step: ResearchBlockSubStep) => {
  switch (step.type) {
    case 'reasoning':
      return Brain;
    case 'searching':
      return Search;
    case 'search_results':
    case 'reading':
      return BookOpen;
    case 'upload_searching':
    case 'upload_search_results':
      return Upload;
    default:
      return Search;
  }
};

const getStepLabel = (step: ResearchBlockSubStep): string => {
  switch (step.type) {
    case 'reasoning':
      return 'Reasoning';
    case 'searching':
      return `Searching: ${(step as any).searching?.join(', ') || ''}`;
    case 'search_results':
      return `Found ${(step as any).reading?.length || 0} results`;
    case 'reading':
      return `Reading ${(step as any).reading?.length || 0} sources`;
    case 'upload_searching':
      return `Searching uploads: ${(step as any).queries?.join(', ') || ''}`;
    case 'upload_search_results':
      return `Found ${(step as any).results?.length || 0} upload results`;
    default:
      return 'Processing';
  }
};

const AssistantSteps: React.FC<AssistantStepsProps> = ({
  block,
  status,
  isLast,
}) => {
  const { colors, isDark } = useTheme();
  const [isExpanded, setIsExpanded] = useState(true);
  const steps = block.data.subSteps;
  const isComplete = status === 'completed';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark
            ? 'rgba(255,255,255,0.02)'
            : 'rgba(0,0,0,0.015)',
          borderColor: colors.border,
        },
      ]}
    >
      {/* Header */}
      <TouchableOpacity
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.header}
        activeOpacity={0.7}
      >
        <View style={styles.headerLeft}>
          {isComplete ? (
            <CheckCircle2 size={16} color={colors.success} />
          ) : (
            <Search size={16} color={colors.accent} />
          )}
          <Text style={[styles.headerTitle, { color: colors.textForeground }]}>
            {isComplete ? 'Research Complete' : 'Researching...'}
          </Text>
          <Text style={[styles.stepCount, { color: colors.textQuiter }]}>
            {steps.length} steps
          </Text>
        </View>
        {isExpanded ? (
          <ChevronUp size={16} color={colors.textQuiet} />
        ) : (
          <ChevronDown size={16} color={colors.textQuiet} />
        )}
      </TouchableOpacity>

      {/* Steps Timeline */}
      {isExpanded && (
        <View style={[styles.timeline, { borderTopColor: colors.border }]}>
          {steps.map((step, index) => {
            const StepIcon = getStepIcon(step);
            const isLastStep = index === steps.length - 1;

            return (
              <View key={step.id || index} style={styles.stepRow}>
                {/* Timeline line */}
                <View style={styles.timelineCol}>
                  <View
                    style={[
                      styles.stepDot,
                      {
                        backgroundColor: isLastStep && !isComplete
                          ? colors.accent
                          : colors.textQuiter,
                      },
                    ]}
                  />
                  {!isLastStep && (
                    <View
                      style={[
                        styles.stepLine,
                        { backgroundColor: colors.border },
                      ]}
                    />
                  )}
                </View>

                {/* Step content */}
                <View style={styles.stepContent}>
                  <View style={styles.stepHeader}>
                    <StepIcon
                      size={14}
                      color={
                        isLastStep && !isComplete
                          ? colors.accent
                          : colors.textQuiet
                      }
                    />
                    <Text
                      style={[
                        styles.stepLabel,
                        {
                          color: isLastStep && !isComplete
                            ? colors.textForeground
                            : colors.textQuiet,
                        },
                      ]}
                      numberOfLines={2}
                    >
                      {getStepLabel(step)}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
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
    flex: 1,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  stepCount: {
    fontSize: 12,
  },
  timeline: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  stepRow: {
    flexDirection: 'row',
    minHeight: 32,
  },
  timelineCol: {
    width: 20,
    alignItems: 'center',
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
  },
  stepLine: {
    width: 1.5,
    flex: 1,
    marginVertical: 2,
  },
  stepContent: {
    flex: 1,
    paddingLeft: 8,
    paddingBottom: 8,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  stepLabel: {
    fontSize: 13,
    lineHeight: 18,
    flex: 1,
  },
});

export default AssistantSteps;
