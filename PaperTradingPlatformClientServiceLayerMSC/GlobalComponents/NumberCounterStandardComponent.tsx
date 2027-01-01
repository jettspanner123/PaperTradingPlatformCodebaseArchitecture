import React, { useEffect, useMemo, useRef } from "react";
import {
  StyleProp,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  WithTimingConfig,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const DEFAULT_COUNTER_EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/**
 * Props for {@link NumberCounterStandardComponent}.
 */
export interface NumberCounterStandardComponentProps {
  value: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  useGrouping?: boolean;
  showPositiveSign?: boolean;
  formatValue?: (value: number) => string;
  fontSize?: number;
  lineHeight?: number;
  letterSpacing?: number;
  fontFamily?: string;
  color?: string;
  tabularNums?: boolean;
  animateOnMount?: boolean;
  animationDelayMs?: number;
  animationDurationMs?: number;
  easing?: WithTimingConfig["easing"];
  containerStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

function RollingDigitSlot({
  digit,
  lineHeight,
  baseTextStyle,
  textStyle,
  reducedMotion,
  animateOnMount,
  animationDelayMs,
  animationDurationMs,
  easing,
}: {
  digit: number;
  lineHeight: number;
  baseTextStyle: TextStyle;
  textStyle?: StyleProp<TextStyle>;
  reducedMotion: boolean;
  animateOnMount: boolean;
  animationDelayMs: number;
  animationDurationMs: number;
  easing: WithTimingConfig["easing"];
}): React.JSX.Element {
  const translateY = useSharedValue(
    animateOnMount && !reducedMotion ? 0 : -digit * lineHeight
  );

  useEffect(() => {
    const targetY = -digit * lineHeight;
    if (reducedMotion) {
      translateY.set(targetY);
      return;
    }
    const timing = withTiming(targetY, {
      duration: animationDurationMs,
      easing,
    });
    translateY.set(
      animationDelayMs > 0 ? withDelay(animationDelayMs, timing) : timing
    );
  }, [
    digit,
    lineHeight,
    reducedMotion,
    animationDelayMs,
    animationDurationMs,
    easing,
    translateY,
  ]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  return (
    <View style={{ height: lineHeight, overflow: "hidden" }}>
      <Animated.View style={animatedStyle}>
        {DIGITS.map((d) => (
          <Text
            key={d}
            style={[
              baseTextStyle,
              {
                height: lineHeight,
                lineHeight,
                textAlign: "center",
              },
              textStyle,
            ]}
          >
            {d}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

/**
 * Global reusable, customizable NumberFlow-style rolling digit counter
 * built with Reanimated for React Native.
 */
export default function NumberCounterStandardComponent({
  value,
  prefix = "",
  suffix = "",
  locale = "en-IN",
  minimumFractionDigits = 2,
  maximumFractionDigits = 2,
  useGrouping = true,
  showPositiveSign = false,
  formatValue,
  fontSize = 32,
  lineHeight = 38,
  letterSpacing = -0.8,
  fontFamily = "Inter_500Medium",
  color = "#FFFFFF",
  tabularNums = true,
  animateOnMount = false,
  animationDelayMs = 0,
  animationDurationMs = 480,
  easing = DEFAULT_COUNTER_EASE_OUT,
  containerStyle,
  textStyle,
  accessibilityLabel,
  testID,
}: NumberCounterStandardComponentProps): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const initialValueRef = useRef(value);
  const hasValueChangedRef = useRef(false);
  if (value !== initialValueRef.current) {
    hasValueChangedRef.current = true;
  }

  const formattedText = useMemo(() => {
    if (formatValue) {
      return formatValue(value);
    }

    const sign =
      value < 0 ? "-" : showPositiveSign && value > 0 ? "+" : "";
    const formattedNumber = new Intl.NumberFormat(locale, {
      minimumFractionDigits,
      maximumFractionDigits,
      useGrouping,
    }).format(Math.abs(value));

    return `${sign}${prefix}${formattedNumber}${suffix}`;
  }, [
    value,
    prefix,
    suffix,
    locale,
    minimumFractionDigits,
    maximumFractionDigits,
    useGrouping,
    showPositiveSign,
    formatValue,
  ]);

  const baseTextStyle = useMemo<TextStyle>(
    () => ({
      fontFamily,
      fontSize,
      lineHeight,
      letterSpacing,
      color,
      fontVariant: tabularNums ? ["tabular-nums"] : undefined,
    }),
    [fontFamily, fontSize, lineHeight, letterSpacing, color, tabularNums]
  );

  const characters = useMemo(() => Array.from(formattedText), [formattedText]);
  const shouldUseStaticText =
    reducedMotion || (!animateOnMount && !hasValueChangedRef.current);

  if (shouldUseStaticText) {
    return (
      <View
        testID={testID}
        accessible
        accessibilityRole="text"
        accessibilityLabel={accessibilityLabel ?? formattedText}
        style={[
          {
            flexDirection: "row",
            alignItems: "center",
            height: lineHeight,
          },
          containerStyle,
        ]}
      >
        <Text style={[baseTextStyle, textStyle]}>{formattedText}</Text>
      </View>
    );
  }

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel ?? formattedText}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          height: lineHeight,
        },
        containerStyle,
      ]}
    >
      {characters.map((char, index) => {
        const positionFromRight = characters.length - 1 - index;
        const parsedDigit = Number(char);
        const isDigit = char >= "0" && char <= "9" && !Number.isNaN(parsedDigit);

        if (isDigit) {
          return (
            <RollingDigitSlot
              key={`digit-${positionFromRight}`}
              digit={parsedDigit}
              lineHeight={lineHeight}
              baseTextStyle={baseTextStyle}
              textStyle={textStyle}
              reducedMotion={reducedMotion}
              animateOnMount={animateOnMount}
              animationDelayMs={animationDelayMs}
              animationDurationMs={animationDurationMs}
              easing={easing}
            />
          );
        }

        return (
          <Text
            key={`sep-${positionFromRight}-${char}`}
            style={[baseTextStyle, textStyle]}
          >
            {char}
          </Text>
        );
      })}
    </View>
  );
}
