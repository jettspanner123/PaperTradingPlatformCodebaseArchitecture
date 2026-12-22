import React from "react";
import { Pressable, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../../GlobalServices/ApplicationHapticFeedbackService";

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
  onNext?: () => void;
}

export default function OnboardingWelcomeScreenView({
  onNext,
}: OnboardingWelcomeScreenViewProps): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <View className="flex-1 bg-black">
        <SafeAreaView className="flex-1 justify-between px-6 pb-3">
          {/* Upper/center 3-card stack pushed slightly above center */}
          <View className="flex-1 items-center justify-center pb-6">
            <View className="relative h-[340px] w-[330px] items-center justify-center">
              {/* Back-left tilted blue card */}
              <View
                style={{
                  position: "absolute",
                  left: -4,
                  bottom: 18,
                  transform: [{ rotate: "-14deg" }],
                }}
              >
                <PromptCard variant="backLeft" />
              </View>

              {/* Back-right tilted amber/rose card */}
              <View
                style={{
                  position: "absolute",
                  right: -4,
                  top: 18,
                  transform: [{ rotate: "12deg" }],
                }}
              >
                <PromptCard variant="backRight" />
              </View>

              {/* Front center dark frosted card */}
              <View style={{ zIndex: 10 }}>
                <PromptCard variant="front" />
              </View>
            </View>
          </View>

          {/* Bottom heading and white CTA button */}
          <View>
            <Text
              style={{
                fontFamily: "Inter_500Medium",
                fontSize: 40,
                lineHeight: 50,
                letterSpacing: -2.0,
              }}
              className="text-white"
            >
              {"Learn real trading.\nZero real risk."}
            </Text>

            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 16.5,
                lineHeight: 24,
                letterSpacing: -0.2,
              }}
              className="mt-5 text-[#A1A1AA]"
            >
              {"Explore real Indian market moves and\nbuild confidence with ₹1,00,000 virtual cash."}
            </Text>

            <Pressable
              className="mt-8 h-[56px] w-full items-center justify-center rounded-full bg-white active:opacity-90"
              onPress={() => {
                ApplicationHapticFeedbackService.Current.Haptic(
                  ApplicationHapticFeedbackType.LIGHT
                );
                onNext?.();
              }}
            >
              <Text
                style={{ fontFamily: "Inter_400Regular" }}
                className="text-[17px] text-black"
              >
                Next
              </Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}
