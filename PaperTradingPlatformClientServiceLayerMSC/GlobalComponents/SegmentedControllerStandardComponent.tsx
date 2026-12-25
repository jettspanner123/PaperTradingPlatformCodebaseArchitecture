import React, { useEffect, useRef, useState } from "react";
import {
  LayoutChangeEvent,
  Pressable,
  StyleProp,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  WithTimingConfig,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../GlobalServices/ApplicationHapticFeedbackService";

/**
 * Single option item for {@link SegmentedControllerStandardComponent}.
 */
export interface SegmentedControlOption<T extends string | number> {
  value: T;
  label: string;
  disabled?: boolean;
  accessibilityLabel?: string;
  renderIcon?: (isSelected: boolean) => React.ReactNode;
}

/**
 * Props for {@link SegmentedControllerStandardComponent}.
 */
export interface SegmentedControllerStandardComponentProps<
  T extends string | number,
> {
  options: readonly SegmentedControlOption<T>[];
  selectedValue: T;
  onValueChange: (value: T) => void;
  height?: number;
  padding?: number;
  borderRadius?: number;
  pillBorderRadius?: number;
  fullWidth?: boolean;
  trackColor?: string;
  trackBorderColor?: string;
  trackBorderWidth?: number;
  activePillColor?: string;
  activeTextColor?: string;
  inactiveTextColor?: string;
  disabledTextColor?: string;
  fontSize?: number;
  activeFontFamily?: string;
  inactiveFontFamily?: string;
  animationDurationMs?: number;
  swellScale?: number;
  easing?: WithTimingConfig["easing"];
  enableHaptics?: boolean;
  hapticType?: ApplicationHapticFeedbackType;
  containerStyle?: StyleProp<ViewStyle>;
  pillStyle?: StyleProp<ViewStyle>;
  optionStyle?: StyleProp<ViewStyle>;
  activeTextStyle?: StyleProp<TextStyle>;
  inactiveTextStyle?: StyleProp<TextStyle>;
  renderOption?: (
    option: SegmentedControlOption<T>,
    state: { isSelected: boolean; isDisabled: boolean }
  ) => React.ReactNode;
  testID?: string;
}

const DEFAULT_EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/**
 * Global reusable, type-safe segmented controller with navigation-bar-style
 * animated active pill (simultaneous slide and swell).
 */
export default function SegmentedControllerStandardComponent<
  T extends string | number,
>({
  options,
  selectedValue,
  onValueChange,
  height = 48,
  padding = 4,
  borderRadius = 999,
  pillBorderRadius = 999,
  fullWidth = true,
  trackColor = "#141416",
  trackBorderColor = "rgba(255, 255, 255, 0.12)",
  trackBorderWidth = 1,
  activePillColor = "#FFFFFF",
  activeTextColor = "#000000",
  inactiveTextColor = "#8D929C",
  disabledTextColor = "#52525B",
  fontSize = 14,
  activeFontFamily = "Inter_500Medium",
  inactiveFontFamily = "Inter_500Medium",
  animationDurationMs = 480,
  swellScale = 1.25,
  easing = DEFAULT_EASE_OUT,
  enableHaptics = true,
  hapticType = ApplicationHapticFeedbackType.LIGHT,
  containerStyle,
  pillStyle,
  optionStyle,
  activeTextStyle,
  inactiveTextStyle,
  renderOption,
  testID,
}: SegmentedControllerStandardComponentProps<T>): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const hasInitialized = useRef(false);

  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === selectedValue)
  );
  const segmentWidth =
    trackWidth > 0 && options.length > 0
      ? (trackWidth - padding * 2 - trackBorderWidth * 2) / options.length
      : 0;

  const indicatorX = useSharedValue(0);
  const swellProgress = useSharedValue(1);

  useEffect(() => {
    if (segmentWidth <= 0) {
      return;
    }

    const targetX = activeIndex * segmentWidth;
    if (!hasInitialized.current || reducedMotion) {
      hasInitialized.current = true;
      indicatorX.set(targetX);
      swellProgress.set(1);
      return;
    }

    // Simultaneously slide X and swell outside track bounds (1 -> swellScale -> 1)
    indicatorX.set(
      withTiming(targetX, { duration: animationDurationMs, easing })
    );
    swellProgress.set(0);
    swellProgress.set(
      withTiming(1, { duration: animationDurationMs, easing })
    );
  }, [
    activeIndex,
    segmentWidth,
    reducedMotion,
    animationDurationMs,
    easing,
    indicatorX,
    swellProgress,
  ]);

  const indicatorAnimatedStyle = useAnimatedStyle(() => {
    const dynamicScale = interpolate(
      swellProgress.get(),
      [0, 0.5, 1],
      [1, swellScale, 1]
    );
    return {
      transform: [
        { translateX: indicatorX.get() },
        { scale: dynamicScale },
      ],
    };
  });

  const handleLayout = (event: LayoutChangeEvent): void => {
    const measuredWidth = event.nativeEvent.layout.width;
    if (measuredWidth > 0 && measuredWidth !== trackWidth) {
      setTrackWidth(measuredWidth);
    }
  };

  const handleSelect = (option: SegmentedControlOption<T>): void => {
    if (option.disabled || option.value === selectedValue) {
      return;
    }
    if (enableHaptics) {
      ApplicationHapticFeedbackService.Current.Haptic(hapticType);
    }
    onValueChange(option.value);
  };

  const pillHeight = Math.max(height - padding * 2 - trackBorderWidth * 2, 0);

  return (
    <View
      testID={testID}
      onLayout={handleLayout}
      accessibilityRole="tablist"
      style={[
        {
          height,
          padding,
          borderRadius,
          borderWidth: trackBorderWidth,
          borderColor: trackBorderColor,
          backgroundColor: trackColor,
          flexDirection: "row",
          alignItems: "center",
          position: "relative",
          overflow: "visible",
          width: fullWidth ? "100%" : undefined,
        },
        containerStyle,
      ]}
    >
      {segmentWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              left: padding,
              top: padding,
              width: segmentWidth,
              height: pillHeight,
              borderRadius: pillBorderRadius,
              backgroundColor: activePillColor,
            },
            pillStyle,
            indicatorAnimatedStyle,
          ]}
        />
      )}

      {options.map((option) => {
        const isSelected = option.value === selectedValue;
        const isDisabled = Boolean(option.disabled);
        const textColor = isDisabled
          ? disabledTextColor
          : isSelected
            ? activeTextColor
            : inactiveTextColor;

        return (
          <Pressable
            key={String(option.value)}
            disabled={isDisabled}
            onPress={() => handleSelect(option)}
            accessibilityRole="tab"
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            accessibilityState={{ selected: isSelected, disabled: isDisabled }}
            style={[
              {
                flex: 1,
                height: "100%",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                zIndex: 1,
              },
              optionStyle,
            ]}
          >
            {renderOption ? (
              renderOption(option, { isSelected, isDisabled })
            ) : (
              <>
                {option.renderIcon?.(isSelected)}
                <Text
                  numberOfLines={1}
                  style={[
                    {
                      fontFamily: isSelected
                        ? activeFontFamily
                        : inactiveFontFamily,
                      fontSize,
                      color: textColor,
                    },
                    isSelected ? activeTextStyle : inactiveTextStyle,
                  ]}
                >
                  {option.label}
                </Text>
              </>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
