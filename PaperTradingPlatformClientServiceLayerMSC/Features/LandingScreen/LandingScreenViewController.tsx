import React, { useEffect, useRef } from "react";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import GradientBackgroundView from "../../GlobalComponents/GradientBackgroundView";
import ApplicationRootScreenOptions from "../../GlobalConstants/ApplicationRootScreenOptions";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../GlobalServices/ApplicationHapticFeedbackService";
import ApplicationRootStateStore from "../../GlobalStateStores/ApplicationRootStateStore";
import LandingScreenConstants from "./LandingScreenConstants";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const { EASE_OUT, CURVE_LENGTH, ARROW_LENGTH } = LandingScreenConstants;

export default function LandingScreenViewController(): React.JSX.Element {
  const { width, height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const { SetCurrentRootScreen } = ApplicationRootStateStore();
  const isExitingRef = useRef(false);

  const gradientOpacity = useSharedValue(1);
  const curveProgress = useSharedValue(reducedMotion ? 1 : 0);
  const arrowProgress = useSharedValue(reducedMotion ? 1 : 0);
  const node1Scale = useSharedValue(reducedMotion ? 1 : 0);
  const node2Scale = useSharedValue(reducedMotion ? 1 : 0);

  const word1X = useSharedValue(reducedMotion ? 0 : -width);
  const word2X = useSharedValue(reducedMotion ? 0 : -width);
  const word3X = useSharedValue(reducedMotion ? 0 : -width);
  const descX = useSharedValue(reducedMotion ? 0 : -width);
  const buttonY = useSharedValue(reducedMotion ? 0 : height);

  useEffect(() => {
    if (reducedMotion) return;

    // 1. Chart path draws 0 -> full in 950ms (slightly delayed), arrowhead completes at the tip
    curveProgress.set(
      withDelay(250, withTiming(1, { duration: 950, easing: EASE_OUT }))
    );
    arrowProgress.set(
      withDelay(1010, withTiming(1, { duration: 200, easing: EASE_OUT }))
    );

    // 2. Just after path completes, nodes and percentage pills scale 0 -> 1
    node1Scale.set(
      withDelay(1200, withSpring(1, { duration: 360, dampingRatio: 0.78 }))
    );
    node2Scale.set(
      withDelay(1330, withSpring(1, { duration: 360, dampingRatio: 0.78 }))
    );

    // 3. In parallel, 3 heading words + description slide in from off-screen left
    word1X.set(withTiming(0, { duration: 600, easing: EASE_OUT }));
    word2X.set(withDelay(120, withTiming(0, { duration: 600, easing: EASE_OUT })));
    word3X.set(withDelay(240, withTiming(0, { duration: 600, easing: EASE_OUT })));
    descX.set(withDelay(360, withTiming(0, { duration: 600, easing: EASE_OUT })));

    // 4. Bottom CTA button slides up from off-screen bottom
    buttonY.set(withDelay(180, withTiming(0, { duration: 650, easing: EASE_OUT })));
  }, [
    reducedMotion,
    curveProgress,
    arrowProgress,
    node1Scale,
    node2Scale,
    word1X,
    word2X,
    word3X,
    descX,
    buttonY,
  ]);

  const navigateToOnboarding = (): void => {
    SetCurrentRootScreen(ApplicationRootScreenOptions.ONBOARDING);
  };

  const handleNextPress = (): void => {
    if (isExitingRef.current) return;
    isExitingRef.current = true;

    ApplicationHapticFeedbackService.Current.Haptic(
      ApplicationHapticFeedbackType.LIGHT
    );

    if (reducedMotion) {
      navigateToOnboarding();
      return;
    }

    // Reverse all animations and fade GradientBackgroundView to pure black
    node2Scale.set(withTiming(0, { duration: 200, easing: EASE_OUT }));
    node1Scale.set(withDelay(60, withTiming(0, { duration: 200, easing: EASE_OUT })));

    arrowProgress.set(
      withDelay(100, withTiming(0, { duration: 150, easing: EASE_OUT }))
    );
    curveProgress.set(
      withDelay(140, withTiming(0, { duration: 460, easing: EASE_OUT }))
    );

    descX.set(withTiming(-width, { duration: 380, easing: EASE_OUT }));
    word3X.set(withDelay(50, withTiming(-width, { duration: 380, easing: EASE_OUT })));
    word2X.set(withDelay(100, withTiming(-width, { duration: 380, easing: EASE_OUT })));
    word1X.set(withDelay(150, withTiming(-width, { duration: 380, easing: EASE_OUT })));

    buttonY.set(withDelay(80, withTiming(height, { duration: 420, easing: EASE_OUT })));

    gradientOpacity.set(
      withDelay(
        180,
        withTiming(0, { duration: 460, easing: EASE_OUT }, (finished) => {
          if (finished) {
            scheduleOnRN(navigateToOnboarding);
          }
        })
      )
    );
  };

  const gradientStyle = useAnimatedStyle(() => ({
    opacity: gradientOpacity.get(),
  }));

  const curveAnimatedProps = useAnimatedProps(() => ({
    strokeDashoffset: CURVE_LENGTH * (1 - curveProgress.get()),
  }));

  const arrowAnimatedProps = useAnimatedProps(() => {
    const p = arrowProgress.get();
    return {
      strokeDashoffset: ARROW_LENGTH * (1 - p),
      strokeOpacity: p > 0.01 ? 1 : 0,
    };
  });

  const node1HaloProps = useAnimatedProps(() => ({
    r: 14 * node1Scale.get(),
  }));
  const node1DotProps = useAnimatedProps(() => ({
    r: 6.5 * node1Scale.get(),
  }));

  const node2HaloProps = useAnimatedProps(() => ({
    r: 14 * node2Scale.get(),
  }));
  const node2DotProps = useAnimatedProps(() => ({
    r: 6.5 * node2Scale.get(),
  }));

  const pill1Style = useAnimatedStyle(() => ({
    transform: [{ scale: node1Scale.get() }],
  }));

  const pill2Style = useAnimatedStyle(() => ({
    transform: [{ scale: node2Scale.get() }],
  }));

  const word1Style = useAnimatedStyle(() => ({
    transform: [{ translateX: word1X.get() }],
  }));
  const word2Style = useAnimatedStyle(() => ({
    transform: [{ translateX: word2X.get() }],
  }));
  const word3Style = useAnimatedStyle(() => ({
    transform: [{ translateX: word3X.get() }],
  }));
  const descStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: descX.get() }],
  }));
  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: buttonY.get() }],
  }));

  const headlineTextStyle = {
    fontFamily: "Inter_500Medium",
    fontSize: 50,
    lineHeight: 60,
    letterSpacing: -2.0,
  };

  return (
    <View className="flex-1 bg-black">
      {/* Gradient background fades to pure black on exit */}
      <Animated.View
        pointerEvents="none"
        style={[{ position: "absolute", inset: 0 }, gradientStyle]}
      >
        <GradientBackgroundView />
      </Animated.View>

      <SafeAreaProvider>
        <SafeAreaView className="flex-1 justify-between">
          {/* Top wavy chart graphic with nodes, arrow, and percentage pills */}
          <View className="relative w-full h-[36%] mt-2">
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 390 300"
              preserveAspectRatio="none"
            >
              {/* Smooth wavy trend curve */}
              <AnimatedPath
                d="M -6 105 C 28 52, 68 62, 66 135 C 64 210, 128 195, 148 174 C 166 155, 174 178, 165 210 C 154 246, 206 232, 248 176 C 276 138, 302 104, 326 68"
                stroke="#FFFFFF"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={CURVE_LENGTH}
                fill="none"
                animatedProps={curveAnimatedProps}
              />

              {/* Arrowhead at top-right of curve */}
              <AnimatedPath
                d="M 304 71 L 328 65 L 328 90"
                stroke="#FFFFFF"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={ARROW_LENGTH}
                fill="none"
                animatedProps={arrowAnimatedProps}
              />

              {/* Node 1 halo + dot */}
              <AnimatedCircle
                cx={67}
                cy={102}
                r={0}
                fill="rgba(255, 255, 255, 0.28)"
                animatedProps={node1HaloProps}
              />
              <AnimatedCircle
                cx={67}
                cy={102}
                r={0}
                fill="#FFFFFF"
                animatedProps={node1DotProps}
              />

              {/* Node 2 halo + dot */}
              <AnimatedCircle
                cx={251}
                cy={171}
                r={0}
                fill="rgba(255, 255, 255, 0.28)"
                animatedProps={node2HaloProps}
              />
              <AnimatedCircle
                cx={251}
                cy={171}
                r={0}
                fill="#FFFFFF"
                animatedProps={node2DotProps}
              />
            </Svg>

            {/* +3.28% pill */}
            <Animated.View
              style={pill1Style}
              className="absolute left-[21%] top-[14%] rounded-full bg-[#2C5BF5] px-3.5 py-1.5"
            >
              <Text
                style={{ fontFamily: "Inter_500Medium" }}
                className="text-[13px] text-white tracking-tight"
              >
                +3.28%
              </Text>
            </Animated.View>

            {/* +12.76% pill */}
            <Animated.View
              style={pill2Style}
              className="absolute right-[10%] top-[61%] rounded-full bg-[#2C5BF5] px-3.5 py-1.5"
            >
              <Text
                style={{ fontFamily: "Inter_500Medium" }}
                className="text-[13px] text-white tracking-tight"
              >
                +12.76%
              </Text>
            </Animated.View>
          </View>

          {/* Bottom headline, subtitle, and Next CTA */}
          <View className="px-6 pb-3">
            <View>
              <Animated.Text
                style={[headlineTextStyle, word1Style]}
                className="text-[#111113]"
              >
                Learn.
              </Animated.Text>
              <Animated.Text
                style={[headlineTextStyle, word2Style]}
                className="text-[#111113]"
              >
                Practice.
              </Animated.Text>
              <Animated.Text
                style={[headlineTextStyle, word3Style]}
                className="text-[#111113]"
              >
                Dominate.
              </Animated.Text>
            </View>

            <Animated.Text
              style={[
                {
                  fontFamily: "Inter_400Regular",
                  fontSize: 16.5,
                  lineHeight: 24,
                  letterSpacing: -0.2,
                },
                descStyle,
              ]}
              className="mt-5 text-[#222226]"
            >
              {"Practice stock trading risk-free with\nvirtual money and live market prices."}
            </Animated.Text>

            <Animated.View style={buttonStyle} className="mt-8">
              <Pressable
                className="h-[56px] w-full items-center justify-center rounded-full bg-[#2E5CFF] active:opacity-90"
                onPress={handleNextPress}
              >
                <Text
                  style={{ fontFamily: "Inter_400Regular" }}
                  className="text-[17px] text-white"
                >
                  Next
                </Text>
              </Pressable>
            </Animated.View>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </View>
  );
}
