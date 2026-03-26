import React, { useEffect, useRef, useCallback, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { useTheme } from '../../hooks/useTheme';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  header?: React.ReactNode;
  children: React.ReactNode;
  heightRatio?: number;
  scrollable?: boolean;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  visible,
  onClose,
  header,
  children,
  heightRatio = 0.75,
  scrollable = false,
}) => {
  const { isDark } = useTheme();
  const bottomSheetRef = useRef<BottomSheetModal>(null);

  const snapPoints = useMemo(
    () => [`${Math.round(heightRatio * 100)}%`],
    [heightRatio],
  );

  useEffect(() => {
    if (visible) {
      const raf1 = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          bottomSheetRef.current?.present();
        });
      });
      return () => cancelAnimationFrame(raf1);
    } else {
      bottomSheetRef.current?.dismiss();
    }
  }, [visible]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        onPress={onClose}
      />
    ),
    [onClose],
  );

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      snapPoints={snapPoints}
      onDismiss={onClose}
      backdropComponent={renderBackdrop}
      backgroundStyle={{
        backgroundColor: isDark ? '#18181b' : '#f4f4f5',
      }}
      handleIndicatorStyle={{
        backgroundColor: isDark
          ? 'rgba(255,255,255,0.22)'
          : 'rgba(0,0,0,0.16)',
        width: 38,
        height: 4,
      }}
    >
      {scrollable ? (
        <>
          {header && (
            <View style={styles.headerContainer}>
              {header}
            </View>
          )}
          {children}
        </>
      ) : (
        <BottomSheetView style={styles.content}>
          {header && (
            <View style={styles.headerContainer}>
              {header}
            </View>
          )}
          {children}
        </BottomSheetView>
      )}
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingBottom: 4,
  },
  content: {
    flex: 1,
  },
});