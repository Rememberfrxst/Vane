import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
} from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { BottomSheet } from '../ui/BottomSheet';
import { TouchableScale } from '../ui/TouchableScale';
import { useTheme } from '../../hooks/useTheme';
import { useSettingsStore } from '../../store/settings.store';
import { STATIC_MODELS } from '../../constants/models';
import { Check, X } from '../../lib/icons';
import { getProviderIcon } from '../ModelIcons';

const ModelSelector: React.FC = () => {
  const { colors, isDark } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const {
    chatModelProvider,
    setChatModelProvider,
    thinking,
    setThinking,
  } = useSettingsStore();

  const currentModelName = useMemo(() => {
    if (!chatModelProvider?.key || !chatModelProvider?.providerId) return 'Model';
    const model = STATIC_MODELS.find(
      (m) => m.providerId === chatModelProvider.providerId && m.key === chatModelProvider.key,
    );
    return model?.name || 'Model';
  }, [chatModelProvider]);

  const handleSelect = useCallback(
    (providerId: string, key: string) => {
      setChatModelProvider({ providerId, key });
      setIsOpen(false);
    },
    [setChatModelProvider],
  );

  const handleClose = useCallback(() => setIsOpen(false), []);

  const renderHeader = useCallback(
    () => (
      <View style={styles.sheetHeader}>
        <Text style={[styles.sheetTitle, { color: colors.textForeground }]}>
          Models
        </Text>
        <TouchableScale
          onPress={handleClose}
          style={[
            styles.closeBtn,
            {
              backgroundColor: isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(0,0,0,0.07)',
            },
          ]}
        >
          <X size={16} color={colors.textQuiet} />
        </TouchableScale>
      </View>
    ),
    [colors, isDark, handleClose],
  );

  return (
    <>
      <TouchableScale
        onPress={() => setIsOpen(true)}
        style={[
          styles.trigger,
          isOpen && { backgroundColor: colors.backgroundSubtle },
        ]}
      >
        <Text style={[styles.triggerText, { color: colors.textQuiet }]}>
          {currentModelName}
        </Text>
      </TouchableScale>

      <BottomSheet
        visible={isOpen}
        onClose={handleClose}
        header={renderHeader()}
        heightRatio={0.75}
        scrollable
      >
        <BottomSheetScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listPad}
        >
          {STATIC_MODELS.map((model) => {
            const isSelected =
              chatModelProvider?.providerId === model.providerId &&
              chatModelProvider?.key === model.key;
            const isThinkingModel =
              model.key === 'kimi-k2.5' || model.key === 'kimi-k2';
            const ProviderIcon = getProviderIcon(model.providerId);

            return (
              <View key={`${model.providerId}-${model.key}`}>
                <TouchableScale
                  onPress={() => handleSelect(model.providerId, model.key)}
                  style={[
                    styles.modelItem,
                    isSelected && {
                      backgroundColor: isDark
                        ? 'rgba(255,255,255,0.05)'
                        : 'rgba(0,0,0,0.04)',
                      borderRadius: isThinkingModel ? 0 : 12,
                      borderTopLeftRadius: 12,
                      borderTopRightRadius: 12,
                    },
                  ]}
                  activeOpacity={0.7}
                >
                  <ProviderIcon
                    size={22}
                    color={isSelected ? colors.accent : colors.textQuiet}
                  />
                  <View style={styles.modelInfo}>
                    <View style={styles.modelNameRow}>
                      <Text
                        style={[
                          styles.modelName,
                          {
                            color: isSelected
                              ? colors.accent
                              : colors.textForeground,
                            fontWeight: isSelected ? '600' : '400',
                          },
                        ]}
                      >
                        {model.name}
                      </Text>
                      {model.badge && (
                        <View
                          style={[
                            styles.badge,
                            {
                              borderColor: model.badge.color + '4D',
                              backgroundColor: model.badge.color + '1A',
                            },
                          ]}
                        >
                          <Text
                            style={[styles.badgeText, { color: model.badge.color }]}
                          >
                            {model.badge.text}
                          </Text>
                        </View>
                      )}
                    </View>
                    {model.subtitle && (
                      <Text style={[styles.modelSub, { color: colors.textQuiter }]}>
                        {model.subtitle}
                      </Text>
                    )}
                  </View>
                  {isSelected && <Check size={20} color={colors.accent} />}
                </TouchableScale>

                {isSelected && isThinkingModel && (
                  <View
                    style={[
                      styles.thinkingRow,
                      {
                        backgroundColor: isDark
                          ? 'rgba(255,255,255,0.05)'
                          : 'rgba(0,0,0,0.04)',
                        borderBottomLeftRadius: 12,
                        borderBottomRightRadius: 12,
                      },
                    ]}
                  >
                    <View style={{ width: 22 }} />
                    <Text style={[styles.thinkingLabel, { color: colors.textQuiet }]}>
                      Extended thinking
                    </Text>
                    <View
                      style={[
                        styles.toggleTrack,
                        {
                          backgroundColor: thinking
                            ? colors.accent
                            : isDark
                              ? 'rgba(255,255,255,0.15)'
                              : 'rgba(0,0,0,0.15)',
                        },
                      ]}
                    >
                      <TouchableScale
                        style={[
                          styles.toggleThumb,
                          thinking && { transform: [{ translateX: 11 }] },
                        ]}
                        onPress={() => setThinking(!thinking)}
                        activeOpacity={0.9}
                      />
                    </View>
                  </View>
                )}
              </View>
            );
          })}
          <View style={{ height: 48 }} />
        </BottomSheetScrollView>
      </BottomSheet>
    </>
  );
};

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  triggerText: {
    fontSize: 16,
    fontWeight: '400',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 16,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listPad: {
    paddingHorizontal: 12,
  },
  modelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    gap: 14,
  },
  modelInfo: {
    flex: 1,
  },
  modelNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modelName: {
    fontSize: 15,
  },
  modelSub: {
    fontSize: 12,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  thinkingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 14,
  },
  thinkingLabel: {
    fontSize: 15,
    flex: 1,
  },
  toggleTrack: {
    width: 32,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#fff',
    marginLeft: 2,
    ...Platform.select({
      web: { boxShadow: '0px 1px 2px rgba(0,0,0,0.2)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
      },
    }),
  },
});

export default ModelSelector;