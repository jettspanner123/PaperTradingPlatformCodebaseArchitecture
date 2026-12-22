import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../../GlobalServices/ApplicationHapticFeedbackService";
import OnboardingScreenPlanCardViewComponent from "../Components/OnboardingScreenPlanCardViewComponent";

export interface OnboardingVirtualCapitalScreenViewProps {
  onPrevious?: () => void;
  onSkip?: () => void;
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

export default function OnboardingVirtualCapitalScreenView({
  onPrevious,
  onSkip,
  onSelectPlan,
}: OnboardingVirtualCapitalScreenViewProps): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <View className="flex-1 bg-black">
        <SafeAreaView className="flex-1">
          {/* Top navigation bar: subtle Back on left, Skip -> on right */}
          <View className="flex-row items-center justify-between px-6 pt-2 pb-1">
            <Pressable
              className="flex-row items-center gap-1.5 py-1.5 active:opacity-70"
              onPress={() => {
                ApplicationHapticFeedbackService.Current.Haptic(
                  ApplicationHapticFeedbackType.LIGHT
                );
                onPrevious?.();
              }}
            >
              <Svg width={14} height={14} viewBox="0 0 16 16" fill="none">
                <Path
                  d="M13 8H3M3 8L7.5 3.5M3 8L7.5 12.5"
                  stroke="rgba(255, 255, 255, 0.78)"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
              <Text
                style={{ fontFamily: "Inter_400Regular" }}
                className="text-[15px] text-white/80"
              >
                Back
              </Text>
            </Pressable>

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

          {/* Scrollable header + 3 plan cards */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: 36,
            }}
          >
            {/* Centered blue square + PaperTrade MAX title + subtitle */}
            <View className="items-center">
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
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}
