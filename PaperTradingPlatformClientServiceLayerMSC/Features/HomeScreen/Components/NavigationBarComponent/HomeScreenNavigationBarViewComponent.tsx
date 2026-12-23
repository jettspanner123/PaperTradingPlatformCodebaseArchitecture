import React, { useCallback, useEffect, useRef, useState } from "react";
import { LayoutChangeEvent, Pressable, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../../../GlobalServices/ApplicationHapticFeedbackService";
import HomeScreenNavigationBarStateStore from "../../../../GlobalStateStores/HomeScreenNavigationBarStateStore";
import HomeScreenNavigationBarOptions from "./HomeScreenNavigationBarOptions";

interface NavTabItem {
  option: HomeScreenNavigationBarOptions;
  label: string;
}

const MAIN_NAV_TABS: NavTabItem[] = [
  { option: HomeScreenNavigationBarOptions.STOCKS, label: "Stocks" },
  { option: HomeScreenNavigationBarOptions.PORTFOLIO, label: "Portfolio" },
  { option: HomeScreenNavigationBarOptions.SETTINGS, label: "Settings" },
];

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const BAR_HEIGHT = 70;
const BAR_PADDING = 5;

function TabIcon({
  option,
  color,
}: {
  option: HomeScreenNavigationBarOptions;
  color: string;
}): React.JSX.Element {
  switch (option) {
    case HomeScreenNavigationBarOptions.STOCKS:
      return (
        <Svg width={23} height={23} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 17L9 11L13 15L21 7"
            stroke={color}
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M16 7H21V12"
            stroke={color}
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case HomeScreenNavigationBarOptions.PORTFOLIO:
      return (
        <Svg width={23} height={23} viewBox="0 0 24 24" fill="none">
          <Path
            d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3V12H21Z"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M15.5 3.6C17.8 4.4 19.6 6.2 20.4 8.5H15.5V3.6Z"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case HomeScreenNavigationBarOptions.SETTINGS:
      return (
        <Svg width={23} height={23} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={1.8} />
          <Path
            d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
            stroke={color}
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case HomeScreenNavigationBarOptions.GENIE:
      return (
        <Svg width={23} height={23} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3L14.2 9.2L20.5 11.5L14.2 13.8L12 20L9.8 13.8L3.5 11.5L9.8 9.2L12 3Z"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M19 3L19.7 5.3L22 6L19.7 6.7L19 9L18.3 6.7L16 6L18.3 5.3L19 3Z"
            fill={color}
          />
        </Svg>
      );
  }
}

export default function HomeScreenNavigationBarViewComponent(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { CurrentSelectedScreen, SetCurrentSelectedScreen } =
    HomeScreenNavigationBarStateStore();

  const [barWidth, setBarWidth] = useState(0);
  const isGenieActive =
    CurrentSelectedScreen === HomeScreenNavigationBarOptions.GENIE;
  const wasGenieActive = useRef(isGenieActive);
  const wasDraggedRef = useRef(false);
  const activeMainIndex = MAIN_NAV_TABS.findIndex(
    (t) => t.option === CurrentSelectedScreen
  );
  const tabWidth =
    barWidth > 0 ? (barWidth - BAR_PADDING * 2) / MAIN_NAV_TABS.length : 0;

  const indicatorX = useSharedValue(0);
  const indicatorScale = useSharedValue(isGenieActive ? 0 : 1);
  const swellProgress = useSharedValue(1);
  const dragScale = useSharedValue(1);
  const dragStartX = useSharedValue(0);
  const genieScale = useSharedValue(isGenieActive ? 1 : 0);

  const commitTabFromDrag = useCallback(
    (targetIndex: number) => {
      const targetTab = MAIN_NAV_TABS[targetIndex];
      if (!targetTab || targetTab.option === CurrentSelectedScreen) return;
      wasDraggedRef.current = true;
      ApplicationHapticFeedbackService.Current.Haptic(
        ApplicationHapticFeedbackType.SELECTION
      );
      SetCurrentSelectedScreen(targetTab.option);
    },
    [CurrentSelectedScreen, SetCurrentSelectedScreen]
  );

  useEffect(() => {
    const cameFromGenie = wasGenieActive.current;
    wasGenieActive.current = isGenieActive;

    if (isGenieActive) {
      indicatorScale.set(
        reducedMotion ? 0 : withTiming(0, { duration: 380, easing: EASE_OUT })
      );
      genieScale.set(
        reducedMotion ? 1 : withTiming(1, { duration: 380, easing: EASE_OUT })
      );
      return;
    }

    if (tabWidth > 0 && activeMainIndex >= 0) {
      const targetX = activeMainIndex * tabWidth;
      if (wasDraggedRef.current) {
        // Drag release already snapped indicatorX & shrunk dragScale
        wasDraggedRef.current = false;
        return;
      }

      if (cameFromGenie) {
        indicatorX.set(targetX);
        swellProgress.set(1);
        indicatorScale.set(
          reducedMotion ? 1 : withTiming(1, { duration: 380, easing: EASE_OUT })
        );
        genieScale.set(
          reducedMotion ? 0 : withTiming(0, { duration: 380, easing: EASE_OUT })
        );
      } else {
        indicatorScale.set(1);
        genieScale.set(0);
        if (reducedMotion) {
          indicatorX.set(targetX);
          swellProgress.set(1);
        } else {
          indicatorX.set(
            withTiming(targetX, { duration: 560, easing: EASE_OUT })
          );
          swellProgress.set(0);
          swellProgress.set(withTiming(1, { duration: 560, easing: EASE_OUT }));
        }
      }
    }
  }, [
    isGenieActive,
    activeMainIndex,
    tabWidth,
    reducedMotion,
    indicatorX,
    indicatorScale,
    swellProgress,
    genieScale,
  ]);

  const panGesture = Gesture.Pan()
    .manualActivation(true)
    .onTouchesDown((e, state) => {
      if (isGenieActive || tabWidth <= 0 || activeMainIndex < 0) {
        state.fail();
        return;
      }
      const touchX = (e.allTouches[0]?.x ?? -1) - BAR_PADDING;
      const activeStart = activeMainIndex * tabWidth;
      const activeEnd = activeStart + tabWidth;
      if (touchX >= activeStart && touchX <= activeEnd) {
        state.activate();
      } else {
        state.fail();
      }
    })
    .onStart(() => {
      dragStartX.set(indicatorX.get());
      dragScale.set(
        reducedMotion ? 1 : withSpring(1.34, { duration: 200, dampingRatio: 0.78 })
      );
    })
    .onUpdate((e) => {
      const maxX = (MAIN_NAV_TABS.length - 1) * tabWidth;
      const nextX = Math.max(0, Math.min(maxX, dragStartX.get() + e.translationX));
      indicatorX.set(nextX);
    })
    .onFinalize(() => {
      if (tabWidth <= 0) return;
      const maxIndex = MAIN_NAV_TABS.length - 1;
      const targetIndex = Math.max(
        0,
        Math.min(maxIndex, Math.round(indicatorX.get() / tabWidth))
      );
      const targetX = targetIndex * tabWidth;

      indicatorX.set(
        reducedMotion
          ? targetX
          : withSpring(targetX, { duration: 340, dampingRatio: 0.84 })
      );
      dragScale.set(
        reducedMotion
          ? 1
          : withSpring(1, { duration: 340, dampingRatio: 0.84 })
      );

      if (targetIndex !== activeMainIndex) {
        scheduleOnRN(commitTabFromDrag, targetIndex);
      }
    });

  const indicatorStyle = useAnimatedStyle(() => {
    const swellScale = interpolate(
      swellProgress.get(),
      [0, 0.5, 1],
      [1, 1.34, 1]
    );
    return {
      transform: [
        { translateX: indicatorX.get() },
        { scale: indicatorScale.get() * swellScale * dragScale.get() },
      ],
    };
  });

  const genieIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{ scale: genieScale.get() }],
  }));

  const handleLayout = (e: LayoutChangeEvent): void => {
    const measuredWidth = e.nativeEvent.layout.width;
    if (measuredWidth > 0 && measuredWidth !== barWidth) {
      setBarWidth(measuredWidth);
    }
  };

  const genieTintColor = isGenieActive
    ? "#111113"
    : "rgba(255, 255, 255, 0.72)";

  return (
    <>
      {/* Dark bottom gradient ensuring the floating bar stays readable over any content */}
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0.86)", "#000000"]}
        locations={[0, 0.45, 1]}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: insets.bottom + 114,
        }}
      />

      {/* Row holding main 3-tab floating pill + separate floating Genie circle */}
      <View
        style={{
          position: "absolute",
          left: 15,
          right: 15,
          bottom: insets.bottom + 5,
          height: BAR_HEIGHT,
        }}
        className="flex-row items-center gap-3"
      >
        {/* Main 3-tab floating pill with slideable active indicator */}
        <GestureDetector gesture={panGesture}>
          <View
            onLayout={handleLayout}
            style={{
              height: BAR_HEIGHT,
              padding: BAR_PADDING,
              borderRadius: 999,
              backgroundColor: "#18181B",
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.14)",
              shadowColor: "#000000",
              shadowOffset: { width: 0, height: 10 },
              shadowOpacity: 0.35,
              shadowRadius: 18,
              elevation: 10,
            }}
            className="flex-1 flex-row items-center"
          >
            {/* Sliding / scaling / draggable white active pill */}
            {tabWidth > 0 && (
              <Animated.View
                pointerEvents="none"
                style={[
                  {
                    position: "absolute",
                    left: BAR_PADDING,
                    top: BAR_PADDING,
                    bottom: BAR_PADDING,
                    width: tabWidth,
                    borderRadius: 999,
                    backgroundColor: "#FFFFFF",
                  },
                  indicatorStyle,
                ]}
              />
            )}

            {MAIN_NAV_TABS.map((tab) => {
              const isActive = tab.option === CurrentSelectedScreen;
              const tintColor = isActive
                ? "#111113"
                : "rgba(255, 255, 255, 0.62)";

              return (
                <Pressable
                  key={tab.option}
                  style={{ zIndex: 2 }}
                  className="h-full flex-1 items-center justify-center gap-1 active:opacity-80"
                  onPress={() => {
                    if (!isActive) {
                      ApplicationHapticFeedbackService.Current.Haptic(
                        ApplicationHapticFeedbackType.SELECTION
                      );
                      SetCurrentSelectedScreen(tab.option);
                    }
                  }}
                >
                  <TabIcon option={tab.option} color={tintColor} />
                  <Text
                    style={{
                      fontFamily: isActive
                        ? "Inter_500Medium"
                        : "Inter_400Regular",
                      color: tintColor,
                    }}
                    className="text-[12.5px] tracking-tight"
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GestureDetector>

        {/* Separate floating Genie circle (same height & inner padding as navbar) */}
        <Pressable
          style={{
            width: BAR_HEIGHT,
            height: BAR_HEIGHT,
            padding: BAR_PADDING,
            borderRadius: 999,
            backgroundColor: "#18181B",
            borderWidth: 1,
            borderColor: "rgba(255, 255, 255, 0.14)",
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.35,
            shadowRadius: 18,
            elevation: 10,
          }}
          className="items-center justify-center gap-1 active:opacity-80"
          onPress={() => {
            if (!isGenieActive) {
              ApplicationHapticFeedbackService.Current.Haptic(
                ApplicationHapticFeedbackType.SELECTION
              );
              SetCurrentSelectedScreen(HomeScreenNavigationBarOptions.GENIE);
            }
          }}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: "absolute",
                top: BAR_PADDING,
                left: BAR_PADDING,
                right: BAR_PADDING,
                bottom: BAR_PADDING,
                borderRadius: 999,
                backgroundColor: "#FFFFFF",
              },
              genieIndicatorStyle,
            ]}
          />
          <TabIcon
            option={HomeScreenNavigationBarOptions.GENIE}
            color={genieTintColor}
          />
          <Text
            style={{
              fontFamily: isGenieActive
                ? "Inter_500Medium"
                : "Inter_400Regular",
              color: genieTintColor,
            }}
            className="text-[12px] tracking-tight"
          >
            Genie
          </Text>
        </Pressable>
      </View>
    </>
  );
}
