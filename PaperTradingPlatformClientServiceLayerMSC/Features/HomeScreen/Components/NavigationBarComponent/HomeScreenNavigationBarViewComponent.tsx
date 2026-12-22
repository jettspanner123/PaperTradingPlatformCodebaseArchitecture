import React, { useEffect, useState } from "react";
import { LayoutChangeEvent, Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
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

const NAV_TABS: NavTabItem[] = [
  { option: HomeScreenNavigationBarOptions.STOCKS, label: "Stocks" },
  { option: HomeScreenNavigationBarOptions.PORTFOLIO, label: "Portfolio" },
  { option: HomeScreenNavigationBarOptions.SETTINGS, label: "Settings" },
  { option: HomeScreenNavigationBarOptions.GENIE, label: "Genie" },
];

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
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
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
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
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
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
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Circle
            cx={12}
            cy={12}
            r={3}
            stroke={color}
            strokeWidth={1.8}
          />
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
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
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
  const activeIndex = Math.max(
    0,
    NAV_TABS.findIndex((t) => t.option === CurrentSelectedScreen)
  );
  const tabWidth =
    barWidth > 0 ? (barWidth - BAR_PADDING * 2) / NAV_TABS.length : 0;

  const indicatorX = useSharedValue(0);

  useEffect(() => {
    if (tabWidth <= 0) return;
    const targetX = activeIndex * tabWidth;
    indicatorX.set(
      reducedMotion
        ? targetX
        : withTiming(targetX, { duration: 240, easing: EASE_OUT })
    );
  }, [activeIndex, tabWidth, reducedMotion, indicatorX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.get() }],
  }));

  const handleLayout = (e: LayoutChangeEvent): void => {
    const measuredWidth = e.nativeEvent.layout.width;
    if (measuredWidth > 0 && measuredWidth !== barWidth) {
      setBarWidth(measuredWidth);
    }
  };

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
          height: insets.bottom + 102,
        }}
      />

      {/* Floating dark pill navigation bar */}
      <View
        onLayout={handleLayout}
        style={{
          position: "absolute",
          left: 20,
          right: 20,
          bottom: insets.bottom + 12,
          height: 62,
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
        className="flex-row items-center"
      >
        {/* Sliding white active pill */}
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

        {NAV_TABS.map((tab) => {
          const isActive = tab.option === CurrentSelectedScreen;
          const tintColor = isActive ? "#111113" : "rgba(255, 255, 255, 0.62)";

          return (
            <Pressable
              key={tab.option}
              className="h-full flex-1 items-center justify-center gap-0.5 active:opacity-80"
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
                className="text-[11px] tracking-tight"
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}
