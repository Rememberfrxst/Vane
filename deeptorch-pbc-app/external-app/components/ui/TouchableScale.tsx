import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';

interface TouchableScaleProps {
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  scaleTo?: number;
  activeOpacity?: number;
}

export const TouchableScale: React.FC<TouchableScaleProps> = ({
  onPress,
  style,
  children,
  scaleTo = 0.95,
  activeOpacity = 0.8,
}) => {
  const isPressed = useSharedValue(false);

  const tap = Gesture.Tap()
    .maxDuration(250)
    .onTouchesDown(() => {
      isPressed.value = true;
    })
    .onTouchesUp(() => {
      isPressed.value = false;
    })
    .onFinalize((e, success) => {
      isPressed.value = false;
      if (success && onPress) {
        runOnJS(onPress)();
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: withSpring(isPressed.value ? scaleTo : 1, {
          damping: 20,
          stiffness: 300,
          mass: 0.5,
        }),
      },
    ],
    opacity: withSpring(isPressed.value ? activeOpacity : 1, {
      damping: 20,
      stiffness: 300,
      mass: 0.5,
    }),
  }));

  return (
    <GestureDetector gesture={tap}>
      <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
    </GestureDetector>
  );
};
