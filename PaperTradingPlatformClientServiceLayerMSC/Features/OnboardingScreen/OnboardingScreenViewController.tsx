import React, { useEffect, useRef, useState } from "react";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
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
    useState<OnboardingScreenOptions>(OnboardingScreenOptions.WELCOME);
  const [isExiting, setIsExiting] = useState(false);
  const pendingTargetRef = useRef<OnboardingScreenOptions | null>(null);

  const headingX = useSharedValue(reducedMotion ? 0 : -width);
  const descX = useSharedValue(reducedMotion ? 0 : -width);
  const buttonY = useSharedValue(reducedMotion ? 0 : height);

  useEffect(() => {
    if (currentScreenState === OnboardingScreenOptions.VIRTUAL_CAPITAL) {
      return;
    }

    if (reducedMotion) {
      headingX.set(0);
      descX.set(0);
      buttonY.set(0);
      return;
    }

    headingX.set(-width);
    descX.set(-width);
    buttonY.set(height);

    headingX.set(withTiming(0, { duration: 780, easing: EASE_OUT }));
    descX.set(withDelay(180, withTiming(0, { duration: 780, easing: EASE_OUT })));
    buttonY.set(
      withDelay(160, withTiming(0, { duration: 820, easing: EASE_OUT }))
    );
  }, [currentScreenState, reducedMotion, width, height, headingX, descX, buttonY]);

  const headingStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: headingX.get() }],
  }));

  const descStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: descX.get() }],
  }));

  const buttonRowStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: buttonY.get() }],
  }));

  const completePendingTransition = (): void => {
    const target = pendingTargetRef.current;
    pendingTargetRef.current = null;
    if (target === null) return;

    if (!reducedMotion && target !== OnboardingScreenOptions.VIRTUAL_CAPITAL) {
      headingX.set(-width);
      descX.set(-width);
      buttonY.set(height);
    }

    setCurrentScreenState(target);
    setIsExiting(false);
  };

  const transitionTo = (target: OnboardingScreenOptions): void => {
    if (isExiting) return;

    if (reducedMotion) {
      setCurrentScreenState(target);
      return;
    }

    pendingTargetRef.current = target;
    setIsExiting(true);

    if (currentScreenState === OnboardingScreenOptions.VIRTUAL_CAPITAL) {
      return;
    }

    descX.set(withTiming(-width, { duration: 380, easing: EASE_OUT }));
    headingX.set(
      withDelay(60, withTiming(-width, { duration: 380, easing: EASE_OUT }))
    );
    buttonY.set(
      withDelay(
        80,
        withTiming(
          height,
          { duration: 400, easing: EASE_OUT },
          (finished) => {
            if (finished) {
              scheduleOnRN(completePendingTransition);
            }
          }
        )
      )
    );
  };

  const handleNext = (): void => {
    if (currentScreenState === OnboardingScreenOptions.WELCOME) {
      transitionTo(OnboardingScreenOptions.LIVE_MARKET);
    } else if (currentScreenState === OnboardingScreenOptions.LIVE_MARKET) {
      transitionTo(OnboardingScreenOptions.VIRTUAL_CAPITAL);
    }
  };

  const handlePrevious = (): void => {
    if (currentScreenState === OnboardingScreenOptions.LIVE_MARKET) {
      transitionTo(OnboardingScreenOptions.WELCOME);
    } else if (currentScreenState === OnboardingScreenOptions.VIRTUAL_CAPITAL) {
      transitionTo(OnboardingScreenOptions.LIVE_MARKET);
    }
  };

  const step = OnboardingScreenHelper.Current.GetStepConfig(
    currentScreenState,
    {
      isExiting,
      onExitComplete: completePendingTransition,
      onPrevious: handlePrevious,
    }
  );

  return (
    <SafeAreaProvider>
      <View className="flex-1 bg-black">
        {step.isFullScreen ? (
          step.visual
        ) : (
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
        )}
      </View>
    </SafeAreaProvider>
  );
}
