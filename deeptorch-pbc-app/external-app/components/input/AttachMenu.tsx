import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { BottomSheet } from '../ui/BottomSheet';
import { TouchableScale } from '../ui/TouchableScale';
import { useTheme } from '../../hooks/useTheme';
import { useSettingsStore } from '../../store/settings.store';
import {
  ImageIcon,
  Camera,
  FileText,
  Globe,
  Search,
  Telescope,
  AppWindow,
  Check,
  Lock,
} from '../../lib/icons';

interface AttachMenuProps {
  onClose: () => void;
}

const AttachMenu: React.FC<AttachMenuProps> = ({ onClose }) => {
  const { colors, isDark } = useTheme();
  const { sources, setSources } = useSettingsStore();

  const isSearchEnabled = sources.includes('web');

  const toggleSearch = useCallback(() => {
    if (isSearchEnabled) {
      setSources(sources.filter((s) => s !== 'web'));
    } else {
      setSources([...sources, 'web']);
    }
  }, [isSearchEnabled, sources, setSources]);

  const gridItems = [
    { icon: ImageIcon, label: 'Image' },
    { icon: Camera, label: 'Camera' },
    { icon: FileText, label: 'File' },
    { icon: Globe, label: 'Sources' },
  ];

  const renderHeader = useCallback(
    () => (
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: colors.textForeground }]}>
          Options
        </Text>
        <TouchableScale
          onPress={onClose}
          style={[
            styles.closeBtn,
            {
              backgroundColor: isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(0,0,0,0.07)',
            },
          ]}
          activeOpacity={0.7}
          scaleTo={0.9}
        >
          <Text style={[styles.closeBtnText, { color: colors.textQuiet }]}>✕</Text>
        </TouchableScale>
      </View>
    ),
    [colors, isDark, onClose],
  );

  return (
    <BottomSheet
      visible
      onClose={onClose}
      header={renderHeader()}
      heightRatio={0.65}
    >
      <View style={styles.content}>
        <View style={styles.grid}>
          {gridItems.map(({ icon: Icon, label }) => (
            <TouchableScale
              key={label}
              style={[
                styles.gridItem,
                {
                  backgroundColor: isDark
                    ? 'rgba(255,255,255,0.07)'
                    : 'rgba(0,0,0,0.06)',
                },
              ]}
              activeOpacity={0.7}
            >
              <Icon size={24} color={colors.textForeground} />
              <Text style={[styles.gridLabel, { color: colors.textForeground }]}>
                {label}
              </Text>
            </TouchableScale>
          ))}
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <TouchableScale
          onPress={toggleSearch}
          style={styles.rowItem}
          activeOpacity={0.7}
        >
          <Search size={20} color={colors.textForeground} />
          <Text style={[styles.rowLabel, { color: colors.textForeground }]}>
            Search
          </Text>
          {isSearchEnabled && (
            <View style={styles.checkBadge}>
              <Check size={14} color={colors.accent} />
            </View>
          )}
        </TouchableScale>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.lockedRow}>
          <Telescope size={20} color={colors.textQuiet} />
          <View style={styles.lockedInfo}>
            <Text style={[styles.rowLabel, { color: colors.textQuiet }]}>
              Deep research
            </Text>
            <Text style={[styles.rowSub, { color: colors.textQuiter }]}>
              In-depth reports and analysis
            </Text>
          </View>
          <Lock size={16} color={colors.textQuiter} />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.lockedRow}>
          <AppWindow size={20} color={colors.textQuiet} />
          <View style={styles.lockedInfo}>
            <Text style={[styles.rowLabel, { color: colors.textQuiet }]}>
              Create files and apps
            </Text>
            <Text style={[styles.rowSub, { color: colors.textQuiter }]}>
              Generate docs, slides, and apps
            </Text>
          </View>
          <Lock size={16} color={colors.textQuiter} />
        </View>

        <View style={{ height: 24 }} />
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  title: {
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
  closeBtnText: {
    fontSize: 16,
    fontWeight: '400',
  },
  grid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  gridItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 14,
    gap: 8,
  },
  gridLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 2,
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  checkBadge: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    paddingVertical: 16,
  },
  lockedInfo: {
    flex: 1,
    gap: 3,
  },
  rowSub: {
    fontSize: 12,
    lineHeight: 16,
  },
});

export default AttachMenu;