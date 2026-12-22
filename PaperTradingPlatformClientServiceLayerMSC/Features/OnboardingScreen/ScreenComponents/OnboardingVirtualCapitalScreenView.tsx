import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../../GlobalServices/ApplicationHapticFeedbackService";
import OnboardingScreenPlanCardViewComponent from "../Components/OnboardingScreenPlanCardViewComponent";

export interface OnboardingVirtualCapitalScreenViewProps {
  onPrevious?: () => void;
  onSkip?: () => void;
  onComplete?: () => void;
  onSelectPlan?: (tier: "MAX" | "Pro" | "Free") => void;
}

const PLANS = [
  {
    tier: "MAX" as const,
    tierName: "MAX",
    subtitle: "For serious traders practicing at scale:",
    virtualCapitalLabel: "Unlimited virtual ₹",
    price: "₹499.00",
    ctaLabel: "Start 3 day free trial",
    features: [
      "Unlimited virtual capital top-ups",
      "Real-time NSE & BSE Level-1 quotes",
      "Intraday, Delivery, Limit & Stop-Loss orders",
      "Advanced portfolio & P&L analytics",
      "Priority market alerts & support",
    ],
  },
  {
    tier: "Pro" as const,
    tierName: "Pro",
    subtitle: "For active learners building daily consistency:",
    virtualCapitalLabel: "₹42,000 virtual cash",
    price: "₹199.00",
    ctaLabel: "Start 3 day free trial",
    features: [
      "₹42,000 virtual starting balance",
      "Real-time NSE & BSE stock prices",
      "Watchlists & price movement alerts",
      "Trade history & performance insights",
      "Zero real-money risk",
    ],
  },
  {
    tier: "Free" as const,
    tierName: "Free",
    subtitle: "For beginners starting risk-free stock trading:",
    virtualCapitalLabel: "₹15,000 virtual cash",
    price: "₹0.00",
    ctaLabel: "Continue with Free",
    features: [
      "₹15,000 virtual starting balance",
      "Live market quotes from trusted feeds",
      "Buy & sell simulated Indian stocks",
      "Basic portfolio tracker",
      "Learn at your own pace",
    ],
  },
];

function VirtualCapitalContent({
  onPrevious,
  onSkip,
  onComplete,
  onSelectPlan,
}: OnboardingVirtualCapitalScreenViewProps): React.JSX.Element {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-black">
      <ScrollView
        className="flex-1 bg-black"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 96,
          paddingHorizontal: 20,
        }}
      >
      {/* Skip -> button inside the ScrollView at top-right */}
      <View className="flex-row justify-end">
        <Pressable
          className="flex-row items-center gap-1.5 py-1.5 active:opacity-70"
          onPress={() => {
            ApplicationHapticFeedbackService.Current.Haptic(
              ApplicationHapticFeedbackType.LIGHT
            );
            onSkip?.();
          }}
        >
          <Text
            style={{ fontFamily: "Inter_400Regular" }}
            className="text-[15px] text-white"
          >
            Skip
          </Text>
          <Svg width={14} height={14} viewBox="0 0 16 16" fill="none">
            <Path
              d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5"
              stroke="#FFFFFF"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pressable>
      </View>

      {/* Centered blue square + PaperTrade MAX title + subtitle */}
      <View className="mt-2 items-center">
        <View className="h-[64px] w-[64px] rounded-[16px] bg-[#2E5CFF]" />

        <View className="mt-4 flex-row items-baseline">
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontStyle: "italic",
            }}
            className="text-[28px] text-white"
          >
            PaperTrade{" "}
          </Text>
          <Text
            style={{
              fontFamily: "Inter_500Medium",
              fontStyle: "italic",
              fontWeight: "700",
            }}
            className="text-[28px] tracking-wide text-white"
          >
            MAX
          </Text>
        </View>

        <Text
          style={{ fontFamily: "Inter_400Regular" }}
          className="mt-2 text-center text-[14.5px] leading-[21px] text-[#A1A1AA]"
        >
          {"Choose your virtual trading capital\nand unlock pro market tools"}
        </Text>
      </View>

      {/* 3 stacked plan cards */}
      <View className="mt-7 gap-4">
        {PLANS.map((plan) => (
          <OnboardingScreenPlanCardViewComponent
            key={plan.tier}
            tierName={plan.tierName}
            subtitle={plan.subtitle}
            virtualCapitalLabel={plan.virtualCapitalLabel}
            price={plan.price}
            ctaLabel={plan.ctaLabel}
            features={plan.features}
            onSelect={() => onSelectPlan?.(plan.tier)}
          />
        ))}
      </View>
    </ScrollView>

      {/* Subtle bottom gradient + floating action bar */}
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0.86)", "#000000"]}
        locations={[0, 0.45, 1]}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: insets.bottom + 96,
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          bottom: insets.bottom + 12,
          height: 56,
        }}
        className="flex-row items-center gap-3"
      >
        <Pressable
          style={{ width: 56, height: 56 }}
          className="items-center justify-center rounded-full border border-white/15 bg-[#18181B] active:opacity-80"
          onPress={() => {
            ApplicationHapticFeedbackService.Current.Haptic(
              ApplicationHapticFeedbackType.LIGHT
            );
            onPrevious?.();
          }}
        >
          <Svg width={18} height={18} viewBox="0 0 18 18" fill="none">
            <Path
              d="M11.25 4.5L6.75 9L11.25 13.5"
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pressable>

        <Pressable
          style={{ height: 56 }}
          className="flex-1 items-center justify-center rounded-full bg-white active:opacity-90"
          onPress={() => {
            ApplicationHapticFeedbackService.Current.Haptic(
              ApplicationHapticFeedbackType.LIGHT
            );
            onComplete?.();
          }}
        >
          <Text
            style={{ fontFamily: "Inter_400Regular" }}
            className="text-[17px] text-black"
          >
            Complete
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function OnboardingVirtualCapitalScreenView(
  props: OnboardingVirtualCapitalScreenViewProps
): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <VirtualCapitalContent {...props} />
    </SafeAreaProvider>
  );
}
