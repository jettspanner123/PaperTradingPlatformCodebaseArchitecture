import React, { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path, Rect } from "react-native-svg";

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

type CardVariant = "front" | "backLeft" | "backRight";

interface CardConfig {
  colors: readonly [string, string, ...string[]];
  borderColor: string;
  textColor: string;
  iconColor: string;
  pillBorderColor: string;
  plusBg: string;
  sendBg: string;
  sendIconColor: string;
}

const CARD_CONFIGS: Record<CardVariant, CardConfig> = {
  front: {
    colors: [
      "rgba(66, 62, 65, 0.92)",
      "rgba(46, 48, 56, 0.88)",
      "rgba(32, 34, 40, 0.94)",
    ],
    borderColor: "rgba(255, 255, 255, 0.16)",
    textColor: "#F5F5F7",
    iconColor: "rgba(255, 255, 255, 0.82)",
    pillBorderColor: "rgba(255, 255, 255, 0.28)",
    plusBg: "rgba(255, 255, 255, 0.16)",
    sendBg: "#FFFFFF",
    sendIconColor: "#111113",
  },
  backLeft: {
    colors: [
      "rgba(44, 68, 132, 0.56)",
      "rgba(30, 48, 98, 0.48)",
      "rgba(24, 38, 78, 0.42)",
    ],
    borderColor: "rgba(130, 160, 235, 0.22)",
    textColor: "rgba(255, 255, 255, 0.20)",
    iconColor: "rgba(255, 255, 255, 0.20)",
    pillBorderColor: "rgba(255, 255, 255, 0.14)",
    plusBg: "rgba(255, 255, 255, 0.11)",
    sendBg: "rgba(255, 255, 255, 0.18)",
    sendIconColor: "rgba(17, 17, 19, 0.48)",
  },
  backRight: {
    colors: [
      "rgba(122, 82, 54, 0.56)",
      "rgba(110, 62, 72, 0.48)",
      "rgba(96, 48, 74, 0.42)",
    ],
    borderColor: "rgba(235, 170, 140, 0.22)",
    textColor: "rgba(255, 255, 255, 0.20)",
    iconColor: "rgba(255, 255, 255, 0.20)",
    pillBorderColor: "rgba(255, 255, 255, 0.14)",
    plusBg: "rgba(255, 255, 255, 0.11)",
    sendBg: "rgba(255, 255, 255, 0.18)",
    sendIconColor: "rgba(17, 17, 19, 0.48)",
  },
};

function PromptCard({ variant }: { variant: CardVariant }): React.JSX.Element {
  const cfg = CARD_CONFIGS[variant];
  const isFront = variant === "front";

  return (
    <View
      style={{
        width: isFront ? 276 : 246,
        borderRadius: 28,
        borderWidth: 1,
        borderColor: cfg.borderColor,
        overflow: "hidden",
      }}
    >
      <LinearGradient
        colors={cfg.colors}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={{ paddingHorizontal: 18, paddingTop: 18, paddingBottom: 16 }}
      >
        {/* Subtle glass sheen on front card */}
        {isFront && (
          <LinearGradient
            colors={[
              "rgba(255, 255, 255, 0.07)",
              "rgba(255, 255, 255, 0)",
              "rgba(255, 255, 255, 0.04)",
            ]}
            start={{ x: 0.85, y: 0 }}
            end={{ x: 0.15, y: 1 }}
            style={{
              position: "absolute",
              inset: 0,
            }}
          />
        )}

        <Text
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: isFront ? 16.5 : 15,
            lineHeight: isFront ? 24 : 21,
            color: cfg.textColor,
          }}
        >
          {"Simulate buying Reliance shares\nand track my portfolio\nwith virtual money"}
        </Text>

        {/* Bottom toolbar row */}
        <View
          style={{ marginTop: isFront ? 28 : 22 }}
          className="flex-row items-center justify-between"
        >
          <View className="flex-row items-center gap-2.5">
            {/* + circular button */}
            <View
              style={{ backgroundColor: cfg.plusBg }}
              className="h-[30px] w-[30px] items-center justify-center rounded-full"
            >
              <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
                <Path
                  d="M7 2.5V11.5M2.5 7H11.5"
                  stroke={cfg.iconColor}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                />
              </Svg>
            </View>

            {/* Chart / image icon */}
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
              <Rect
                x={3}
                y={5}
                width={14}
                height={14}
                rx={3}
                stroke={cfg.iconColor}
                strokeWidth={1.6}
              />
              <Path
                d="M5.5 16L9.5 11.5L12.5 14.5L14.5 12.5L17 15.5"
                stroke={cfg.iconColor}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M19 3V8M16.5 5.5H21.5"
                stroke={cfg.iconColor}
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            </Svg>

            {/* NSE > pill */}
            <View
              style={{ borderColor: cfg.pillBorderColor }}
              className="flex-row items-center gap-1 rounded-full border px-3 py-1"
            >
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  color: cfg.iconColor,
                }}
                className="text-[13px]"
              >
                NSE
              </Text>
              <Svg width={10} height={10} viewBox="0 0 10 10" fill="none">
                <Path
                  d="M3.5 2L6.5 5L3.5 8"
                  stroke={cfg.iconColor}
                  strokeWidth={1.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
          </View>

          {/* Upward arrow send button */}
          <View
            style={{ backgroundColor: cfg.sendBg }}
            className="h-[34px] w-[34px] items-center justify-center rounded-full"
          >
            <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
              <Path
                d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5"
                stroke={cfg.sendIconColor}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

export interface OnboardingWelcomeScreenViewProps {
  isExiting?: boolean;
}

export default function OnboardingWelcomeScreenView({
  isExiting = false,
}: OnboardingWelcomeScreenViewProps): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const animate = !reducedMotion;

  const frontScale = useSharedValue(animate ? 0 : 1);
  const frontRotate = useSharedValue(animate ? -12 : 0);

  const leftScale = useSharedValue(animate ? 0 : 1);
  const leftRotate = useSharedValue(animate ? -26 : -14);

  const rightScale = useSharedValue(animate ? 0 : 1);
  const rightRotate = useSharedValue(animate ? 24 : 12);

  useEffect(() => {
    if (!animate) return;

    if (isExiting) {
      // Reverse exit: back cards tuck in first, front card scales down last
      rightScale.set(withTiming(0, { duration: 360, easing: EASE_OUT }));
      rightRotate.set(withTiming(24, { duration: 360, easing: EASE_OUT }));

      leftScale.set(
        withDelay(60, withTiming(0, { duration: 360, easing: EASE_OUT }))
      );
      leftRotate.set(
        withDelay(60, withTiming(-26, { duration: 360, easing: EASE_OUT }))
      );

      frontScale.set(
        withDelay(110, withTiming(0, { duration: 350, easing: EASE_OUT }))
      );
      frontRotate.set(
        withDelay(110, withTiming(-12, { duration: 350, easing: EASE_OUT }))
      );
      return;
    }

    // 1. Front center card first (0ms)
    frontScale.set(withSpring(1, { duration: 650, dampingRatio: 0.8 }));
    frontRotate.set(withTiming(0, { duration: 700, easing: EASE_OUT }));

    // 2. Back-left blue card (+150ms)
    leftScale.set(
      withDelay(150, withSpring(1, { duration: 650, dampingRatio: 0.8 }))
    );
    leftRotate.set(
      withDelay(150, withTiming(-14, { duration: 700, easing: EASE_OUT }))
    );

    // 3. Back-right amber/rose card (+300ms)
    rightScale.set(
      withDelay(300, withSpring(1, { duration: 650, dampingRatio: 0.8 }))
    );
    rightRotate.set(
      withDelay(300, withTiming(12, { duration: 700, easing: EASE_OUT }))
    );
  }, [
    animate,
    isExiting,
    frontScale,
    frontRotate,
    leftScale,
    leftRotate,
    rightScale,
    rightRotate,
  ]);

  const frontStyle = useAnimatedStyle(() => ({
    zIndex: 10,
    transform: [
      { rotate: `${frontRotate.get()}deg` },
      { scale: frontScale.get() },
    ],
  }));

  const leftStyle = useAnimatedStyle(() => ({
    position: "absolute",
    left: -4,
    bottom: 18,
    transform: [
      { rotate: `${leftRotate.get()}deg` },
      { scale: leftScale.get() },
    ],
  }));

  const rightStyle = useAnimatedStyle(() => ({
    position: "absolute",
    right: -4,
    top: 18,
    transform: [
      { rotate: `${rightRotate.get()}deg` },
      { scale: rightScale.get() },
    ],
  }));

  return (
    <View className="relative h-[340px] w-[330px] items-center justify-center">
      {/* Back-left tilted blue card */}
      <Animated.View style={leftStyle}>
        <PromptCard variant="backLeft" />
      </Animated.View>

      {/* Back-right tilted amber/rose card */}
      <Animated.View style={rightStyle}>
        <PromptCard variant="backRight" />
      </Animated.View>

      {/* Front center dark frosted card */}
      <Animated.View style={frontStyle}>
        <PromptCard variant="front" />
      </Animated.View>
    </View>
  );
}
