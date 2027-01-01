import React, { useEffect } from "react";
import {
  Pressable,
  StyleProp,
  Text,
  TextStyle,
  ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../GlobalServices/ApplicationHapticFeedbackService";

/**
 * Props for {@link ActionButtonStandardComponent}.
 */
export interface ActionButtonStandardComponentProps {
  label: string;
  onPress: () => void;
  errorText?: string | null;
  errorTriggerCount?: number;
  height?: number;
  borderRadius?: number;
  backgroundColor?: string;
  errorBackgroundColor?: string;
  textColor?: string;
  errorTextColor?: string;
  fontSize?: number;
  fontFamily?: string;
  shakeOnError?: boolean;
  hapticOnError?: boolean;
  hapticOnPress?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

const BUTTON_EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/**
 * Global reusable primary action button with built-in validation error state:
 * smoothly morphs to error red, displays the actionable fix text, shakes
 * side-to-side, and triggers {@link ApplicationHapticFeedbackType.ERROR}.
 */
export default function ActionButtonStandardComponent({
  label,
  onPress,
  errorText,
  errorTriggerCount = 0,
  height = 56,
  borderRadius = 999,
  backgroundColor = "#335CFF",
  errorBackgroundColor = "#DC2626",
  textColor = "#FFFFFF",
  errorTextColor = "#FFFFFF",
  fontSize = 16,
  fontFamily = "Inter_500Medium",
  shakeOnError = true,
  hapticOnError = true,
  hapticOnPress = false,
  disabled = false,
  style,
  textStyle,
  accessibilityLabel,
  testID,
}: ActionButtonStandardComponentProps): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const isError = Boolean(errorText && errorText.trim().length > 0);

  const colorProgress = useSharedValue(isError ? 1 : 0);
  const shakeX = useSharedValue(0);

  useEffect(() => {
    colorProgress.set(
      reducedMotion
        ? isError
          ? 1
          : 0
        : withTiming(isError ? 1 : 0, {
            duration: 240,
            easing: BUTTON_EASE_OUT,
          })
    );
  }, [isError, reducedMotion, colorProgress]);

  useEffect(() => {
    if (!isError || errorTriggerCount === 0) {
      return;
    }

    if (hapticOnError) {
      ApplicationHapticFeedbackService.Current.Haptic(
        ApplicationHapticFeedbackType.ERROR
      );
    }

    if (shakeOnError && !reducedMotion) {
      shakeX.set(
        withSequence(
          withTiming(-10, { duration: 48 }),
          withTiming(10, { duration: 48 }),
          withTiming(-8, { duration: 48 }),
          withTiming(8, { duration: 48 }),
          withTiming(-4, { duration: 44 }),
          withTiming(4, { duration: 44 }),
          withTiming(0, { duration: 44 })
        )
      );
    }
  }, [
    isError,
    errorTriggerCount,
    hapticOnError,
    shakeOnError,
    reducedMotion,
    shakeX,
  ]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      colorProgress.get(),
      [0, 1],
      [backgroundColor, errorBackgroundColor]
    ),
    transform: [{ translateX: shakeX.get() }],
  }), [backgroundColor, errorBackgroundColor]);

  const handlePress = (): void => {
    if (disabled) {
      return;
    }
    if (hapticOnPress) {
      ApplicationHapticFeedbackService.Current.Haptic(
        ApplicationHapticFeedbackType.LIGHT
      );
    }
    onPress();
  };

  const displayLabel = isError ? (errorText as string) : label;
  const resolvedTextColor = isError ? errorTextColor : textColor;

  return (
    <Animated.View
      style={[
        {
          height,
          borderRadius,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.35,
          shadowRadius: 18,
          elevation: 10,
          opacity: disabled ? 0.55 : 1,
        },
        animatedContainerStyle,
        style,
      ]}
    >
      <Pressable
        testID={testID}
        disabled={disabled}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? displayLabel}
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 20,
          borderRadius,
        }}
        className="active:opacity-90"
      >
        <Text
          numberOfLines={1}
          style={[
            {
              fontFamily,
              fontSize,
              color: resolvedTextColor,
            },
            textStyle,
          ]}
        >
          {displayLabel}
        </Text>
      </Pressable>
    </Animated.View>
  );
}
