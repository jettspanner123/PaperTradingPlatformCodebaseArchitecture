import React, { useEffect } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../../GlobalServices/ApplicationHapticFeedbackService";
import OnboardingScreenPlanCardViewComponent from "../Components/OnboardingScreenPlanCardViewComponent";

export interface OnboardingVirtualCapitalScreenViewProps {
  isExiting?: boolean;
  onExitComplete?: () => void;
  onPrevious?: () => void;
  onSkip?: () => void;
  onComplete?: () => void;
  onSelectPlan?: (tier: "MAX" | "Pro" | "Free") => void;
}

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

const PLANS = [
  {
    tier: "MAX" as const,
    tierName: "MAX",
    subtitle: "For serious traders practicing at scale:",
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
  isExiting = false,
  onExitComplete,
  onPrevious,
  onSkip,
  onComplete,
  onSelectPlan,
}: OnboardingVirtualCapitalScreenViewProps): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const animate = !reducedMotion;

  const badgeScale = useSharedValue(animate ? 0.75 : 1);
  const badgeOpacity = useSharedValue(animate ? 0 : 1);

  const headerOpacity = useSharedValue(animate ? 0 : 1);
  const headerY = useSharedValue(animate ? 16 : 0);

  const card0Opacity = useSharedValue(animate ? 0 : 1);
  const card0Y = useSharedValue(animate ? 48 : 0);

  const card1Opacity = useSharedValue(animate ? 0 : 1);
  const card1Y = useSharedValue(animate ? 48 : 0);

  const card2Opacity = useSharedValue(animate ? 0 : 1);
  const card2Y = useSharedValue(animate ? 48 : 0);

  const barY = useSharedValue(animate ? height : 0);

  useEffect(() => {
    if (!animate) return;

    if (isExiting) {
      badgeOpacity.set(withTiming(0, { duration: 300, easing: EASE_OUT }));
      badgeScale.set(withTiming(0.8, { duration: 300, easing: EASE_OUT }));

      headerOpacity.set(withTiming(0, { duration: 300, easing: EASE_OUT }));
      headerY.set(withTiming(16, { duration: 300, easing: EASE_OUT }));

      card0Opacity.set(withTiming(0, { duration: 300, easing: EASE_OUT }));
      card0Y.set(withTiming(36, { duration: 300, easing: EASE_OUT }));

      card1Opacity.set(withTiming(0, { duration: 300, easing: EASE_OUT }));
      card1Y.set(withTiming(36, { duration: 300, easing: EASE_OUT }));

      card2Opacity.set(withTiming(0, { duration: 320, easing: EASE_OUT }));
      card2Y.set(withTiming(36, { duration: 320, easing: EASE_OUT }));

      barY.set(
        withTiming(height, { duration: 380, easing: EASE_OUT }, (finished) => {
          if (finished && onExitComplete) {
            scheduleOnRN(onExitComplete);
          }
        })
      );
      return;
    }

    // 1. Blue square icon
    badgeScale.set(withTiming(1, { duration: 500, easing: EASE_OUT }));
    badgeOpacity.set(withTiming(1, { duration: 500, easing: EASE_OUT }));

    // 2. Title, subtitle & Skip ->
    headerOpacity.set(
      withDelay(80, withTiming(1, { duration: 550, easing: EASE_OUT }))
    );
    headerY.set(
      withDelay(80, withTiming(0, { duration: 550, easing: EASE_OUT }))
    );

    // 3. Staggered 3 plan cards
    card0Opacity.set(
      withDelay(120, withTiming(1, { duration: 600, easing: EASE_OUT }))
    );
    card0Y.set(
      withDelay(120, withTiming(0, { duration: 600, easing: EASE_OUT }))
    );

    card1Opacity.set(
      withDelay(220, withTiming(1, { duration: 600, easing: EASE_OUT }))
    );
    card1Y.set(
      withDelay(220, withTiming(0, { duration: 600, easing: EASE_OUT }))
    );

    card2Opacity.set(
      withDelay(320, withTiming(1, { duration: 600, easing: EASE_OUT }))
    );
    card2Y.set(
      withDelay(320, withTiming(0, { duration: 600, easing: EASE_OUT }))
    );

    // 4. Floating bottom action bar
    barY.set(
      withDelay(140, withTiming(0, { duration: 680, easing: EASE_OUT }))
    );
  }, [
    animate,
    isExiting,
    onExitComplete,
    height,
    badgeScale,
    badgeOpacity,
    headerOpacity,
    headerY,
    card0Opacity,
    card0Y,
    card1Opacity,
    card1Y,
    card2Opacity,
    card2Y,
    barY,
  ]);

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: badgeOpacity.get(),
    transform: [{ scale: badgeScale.get() }],
  }));

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.get(),
    transform: [{ translateY: headerY.get() }],
  }));

  const card0Style = useAnimatedStyle(() => ({
    opacity: card0Opacity.get(),
    transform: [{ translateY: card0Y.get() }],
  }));
  const card1Style = useAnimatedStyle(() => ({
    opacity: card1Opacity.get(),
    transform: [{ translateY: card1Y.get() }],
  }));
  const card2Style = useAnimatedStyle(() => ({
    opacity: card2Opacity.get(),
    transform: [{ translateY: card2Y.get() }],
  }));
  const cardStyles = [card0Style, card1Style, card2Style];

  const barStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: barY.get() }],
  }));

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
        <Animated.View style={headerStyle} className="flex-row justify-end">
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
        </Animated.View>

        {/* Centered blue square + PaperTrade MAX title + subtitle */}
        <View className="mt-2 items-center">
          <Animated.View
            style={badgeStyle}
            className="h-[64px] w-[64px] rounded-[16px] bg-[#2E5CFF]"
          />

          <Animated.View style={headerStyle} className="items-center">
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
          </Animated.View>
        </View>

        {/* 3 staggered stacked plan cards */}
        <View className="mt-7 gap-4">
          {PLANS.map((plan, index) => (
            <Animated.View key={plan.tier} style={cardStyles[index]}>
              <OnboardingScreenPlanCardViewComponent
                tierName={plan.tierName}
                subtitle={plan.subtitle}
                price={plan.price}
                ctaLabel={plan.ctaLabel}
                features={plan.features}
                onSelect={() => onSelectPlan?.(plan.tier)}
              />
            </Animated.View>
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

      <Animated.View
        style={[
          {
            position: "absolute",
            left: 24,
            right: 24,
            bottom: insets.bottom + 12,
            height: 56,
          },
          barStyle,
        ]}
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
            Continue with Free
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
