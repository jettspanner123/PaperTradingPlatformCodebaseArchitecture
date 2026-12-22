import React, { useEffect, useRef } from "react";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../GlobalServices/ApplicationHapticFeedbackService";
import OnboardingScreenOptions from "./OnboardingScreenOptions";
import OnboardingScreenHelper from "./OnboardingScreenHelper";

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

export default function OnboardingScreenViewController(): React.JSX.Element {
  const { width, height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();

  const [currentScreenState, setCurrentScreenState] =
    React.useState<OnboardingScreenOptions>(OnboardingScreenOptions.WELCOME);

  const hasAnimatedWelcome = useRef(false);
  const shouldAnimateWelcome = !hasAnimatedWelcome.current;

  const headingX = useSharedValue(
    shouldAnimateWelcome && !reducedMotion ? -width : 0
  );
  const descX = useSharedValue(
    shouldAnimateWelcome && !reducedMotion ? -width : 0
  );
  const buttonY = useSharedValue(
    shouldAnimateWelcome && !reducedMotion ? height : 0
  );

  useEffect(() => {
    if (hasAnimatedWelcome.current) return;
    hasAnimatedWelcome.current = true;

    if (reducedMotion) return;

    headingX.set(withTiming(0, { duration: 780, easing: EASE_OUT }));
    descX.set(withDelay(180, withTiming(0, { duration: 780, easing: EASE_OUT })));
    buttonY.set(withDelay(160, withTiming(0, { duration: 820, easing: EASE_OUT })));
  }, [reducedMotion, headingX, descX, buttonY]);

  const headingStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: headingX.get() }],
  }));

  const descStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: descX.get() }],
  }));

  const buttonRowStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: buttonY.get() }],
  }));

  const handleNext = (): void => {
    if (currentScreenState === OnboardingScreenOptions.WELCOME) {
      setCurrentScreenState(OnboardingScreenOptions.LIVE_MARKET);
    } else if (currentScreenState === OnboardingScreenOptions.LIVE_MARKET) {
      setCurrentScreenState(OnboardingScreenOptions.VIRTUAL_CAPITAL);
    }
  };

  const handlePrevious = (): void => {
    if (currentScreenState === OnboardingScreenOptions.LIVE_MARKET) {
      setCurrentScreenState(OnboardingScreenOptions.WELCOME);
    } else if (currentScreenState === OnboardingScreenOptions.VIRTUAL_CAPITAL) {
      setCurrentScreenState(OnboardingScreenOptions.LIVE_MARKET);
    }
  };

  const step = OnboardingScreenHelper.Current.GetStepConfig(
    currentScreenState,
    {
      shouldAnimateWelcome,
      onPrevious: handlePrevious,
    }
  );

  if (step.isFullScreen) {
    return <View className="flex-1 bg-black">{step.visual}</View>;
  }

  return (
    <SafeAreaProvider>
      <View className="flex-1 bg-black">
        <SafeAreaView className="flex-1 justify-between px-6 pb-3">
          {/* Top visual area: swaps per step without shifting bottom layout */}
          <View className="flex-1 items-center justify-center pb-4">
            {step.visual}
          </View>

          {/* Locked bottom section: exact same position and heights across all screens */}
          <View>
            <Animated.Text
              style={[
                {
                  fontFamily: "Inter_500Medium",
                  fontSize: 40,
                  lineHeight: 50,
                  letterSpacing: -2.0,
                  height: 100,
                },
                headingStyle,
              ]}
              numberOfLines={2}
              className="text-white"
            >
              {step.heading}
            </Animated.Text>

            <Animated.Text
              style={[
                {
                  fontFamily: "Inter_400Regular",
                  fontSize: 16.5,
                  lineHeight: 24,
                  letterSpacing: -0.2,
                  height: 48,
                },
                descStyle,
              ]}
              numberOfLines={2}
              className="mt-5 text-[#A1A1AA]"
            >
              {step.description}
            </Animated.Text>

            <Animated.View
              style={[{ height: 56 }, buttonRowStyle]}
              className="mt-8 flex-row items-center gap-3"
            >
              {step.showPrevious && (
                <Pressable
                  style={{ height: 56 }}
                  className="flex-1 items-center justify-center rounded-full border border-white/15 bg-[#18181B] active:opacity-80"
                  onPress={() => {
                    ApplicationHapticFeedbackService.Current.Haptic(
                      ApplicationHapticFeedbackType.LIGHT
                    );
                    handlePrevious();
                  }}
                >
                  <Text
                    style={{ fontFamily: "Inter_400Regular" }}
                    className="text-[17px] text-white"
                  >
                    Previous
                  </Text>
                </Pressable>
              )}

              <Pressable
                style={{ height: 56 }}
                className="flex-1 items-center justify-center rounded-full bg-white active:opacity-90"
                onPress={() => {
                  ApplicationHapticFeedbackService.Current.Haptic(
                    ApplicationHapticFeedbackType.LIGHT
                  );
                  handleNext();
                }}
              >
                <Text
                  style={{ fontFamily: "Inter_400Regular" }}
                  className="text-[17px] text-black"
                >
                  Next
                </Text>
              </Pressable>
            </Animated.View>
          </View>
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}
