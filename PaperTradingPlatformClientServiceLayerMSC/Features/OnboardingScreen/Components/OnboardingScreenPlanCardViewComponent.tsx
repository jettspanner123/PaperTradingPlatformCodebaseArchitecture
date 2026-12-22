import React from "react";
import { Pressable, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Path } from "react-native-svg";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../../GlobalServices/ApplicationHapticFeedbackService";

export interface OnboardingScreenPlanCardViewComponentProps {
  tierName: string;
  subtitle: string;
  virtualCapitalLabel: string;
  price: string;
  ctaLabel: string;
  features: string[];
  onSelect?: () => void;
}

export default function OnboardingScreenPlanCardViewComponent({
  tierName,
  subtitle,
  virtualCapitalLabel,
  price,
  ctaLabel,
  features,
  onSelect,
}: OnboardingScreenPlanCardViewComponentProps): React.JSX.Element {
  return (
    <View
      style={{
        borderRadius: 24,
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.14)",
        overflow: "hidden",
      }}
    >
      <LinearGradient
        colors={["#1E2025", "#17181C", "#131417"]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 22 }}
      >
        {/* Tier name */}
        <Text
          style={{
            fontFamily: "Inter_500Medium",
            fontStyle: "italic",
            fontWeight: "700",
          }}
          className="text-[22px] tracking-wide text-white"
        >
          {tierName}
        </Text>

        {/* Tier subtitle */}
        <Text
          style={{ fontFamily: "Inter_400Regular" }}
          className="mt-2 text-[14.5px] leading-[20px] text-[#B4B6BE]"
        >
          {subtitle}
        </Text>

        {/* Virtual money selector box */}
        <View
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.08)",
            borderRadius: 14,
          }}
          className="mt-4 flex-row items-center justify-between px-4 py-3.5"
        >
          <Text
            style={{ fontFamily: "Inter_400Regular" }}
            className="text-[15px] text-white"
          >
            {virtualCapitalLabel}
          </Text>
          <Svg width={14} height={14} viewBox="0 0 16 16" fill="none">
            <Path
              d="M4 6L8 10L12 6"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </View>

        {/* Price */}
        <View className="mt-5 flex-row items-baseline">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[30px] tracking-tight text-white"
          >
            {price}
          </Text>
          <Text
            style={{ fontFamily: "Inter_400Regular" }}
            className="ml-0.5 text-[18px] text-white/80"
          >
            /mo
          </Text>
        </View>

        {/* White pill CTA */}
        <Pressable
          style={{ height: 52 }}
          className="mt-4 w-full items-center justify-center rounded-full bg-white active:opacity-90"
          onPress={() => {
            ApplicationHapticFeedbackService.Current.Haptic(
              ApplicationHapticFeedbackType.LIGHT
            );
            onSelect?.();
          }}
        >
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[16px] text-black"
          >
            {ctaLabel}
          </Text>
        </Pressable>

        {/* Divider */}
        <View className="my-5 h-[1px] bg-white/10" />

        {/* Feature list */}
        <View className="gap-3.5">
          {features.map((feature) => (
            <View key={feature} className="flex-row items-center gap-3">
              <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
                <Circle
                  cx={8}
                  cy={8}
                  r={6.5}
                  stroke="rgba(255, 255, 255, 0.45)"
                  strokeWidth={1.2}
                />
                <Path
                  d="M5.2 8.2L7.1 10.1L10.9 6.1"
                  stroke="rgba(255, 255, 255, 0.78)"
                  strokeWidth={1.3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
              <Text
                style={{ fontFamily: "Inter_400Regular" }}
                className="flex-1 text-[14px] text-[#D4D4D8]"
              >
                {feature}
              </Text>
            </View>
          ))}
        </View>
      </LinearGradient>
    </View>
  );
}
