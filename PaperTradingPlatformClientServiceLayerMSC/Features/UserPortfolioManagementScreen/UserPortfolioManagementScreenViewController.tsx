import React, { useEffect, useRef, useState } from "react";
import {
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import BottomSheetStandardComponent from "../../GlobalComponents/BottomSheetStandardComponent";
import NumberCounterStandardComponent from "../../GlobalComponents/NumberCounterStandardComponent";
import SidePageHeaderStandardComponent from "../../GlobalComponents/SidePageHeaderStandardComponent";
import { useSurfaceElevation } from "../../GlobalConfigurations/ApplicationSurfaceElevationContext";
import {
  PortfolioHoldingCategory,
  PortfolioHoldingItem,
  USER_PORTFOLIO_MANAGEMENT_CONSTANTS,
} from "./UserPortfolioManagementScreenConstants";

function HoldingMonogramBadge({
  monogram,
  colors,
  size = 44,
}: {
  monogram: string;
  colors: readonly [string, string];
  size?: number;
}): React.JSX.Element {
  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: size,
        height: size,
        borderRadius: 11,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{ fontFamily: "Inter_500Medium" }}
        className={`${monogram.length > 2 ? "text-[11px]" : "text-[14px]"} text-white`}
      >
        {monogram}
      </Text>
    </LinearGradient>
  );
}

const HOLDINGS_SLIDE_EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

function HoldingsListCard({
  holdings,
  cardBorder,
  cardGradient,
  dividerColor,
  positiveAccent,
  negativeAccent,
  onSelectHolding,
}: {
  holdings: readonly PortfolioHoldingItem[];
  cardBorder: string;
  cardGradient: readonly [string, string, ...string[]];
  dividerColor: string;
  positiveAccent: string;
  negativeAccent: string;
  onSelectHolding: (item: PortfolioHoldingItem) => void;
}): React.JSX.Element {
  return (
    <View
      style={{
        borderRadius: 24,
        borderWidth: 1,
        borderColor: cardBorder,
      }}
    >
      <View style={{ borderRadius: 23, overflow: "hidden" }}>
        <LinearGradient
          colors={cardGradient}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        >
          {holdings.map((item, idx) => (
            <Pressable
              key={item.ticker}
              onPress={() => onSelectHolding(item)}
              style={{
                paddingHorizontal: 18,
                paddingVertical: 17,
                ...(idx < holdings.length - 1
                  ? {
                      borderBottomWidth: 1,
                      borderBottomColor: dividerColor,
                    }
                  : {}),
              }}
              className="flex-row items-center justify-between gap-3 active:opacity-80"
            >
              <View className="flex-1 flex-row items-center gap-3.5">
                <HoldingMonogramBadge
                  monogram={item.monogram}
                  colors={item.badgeColors}
                  size={44}
                />

                <View className="flex-1 gap-0.5">
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className="text-[15.5px] leading-[20px] text-white"
                  >
                    {item.ticker}
                  </Text>
                  <Text
                    style={{ fontFamily: "Inter_400Regular" }}
                    className="text-[12.5px] leading-[17px] text-[#7D828C]"
                    numberOfLines={1}
                  >
                    {item.subtitle}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center gap-3">
                <View className="items-end gap-0.5">
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className="text-[15.5px] leading-[20px] text-white"
                  >
                    {item.currentValue}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter_500Medium",
                      color: item.isPositive ? positiveAccent : negativeAccent,
                    }}
                    className="text-[12.5px] leading-[17px]"
                  >
                    {item.profitLoss}
                  </Text>
                </View>

                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M9 6L15 12L9 18"
                    stroke="#8D929C"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
            </Pressable>
          ))}
        </LinearGradient>
      </View>
    </View>
  );
}

/**
 * Screen for viewing and managing the user's paper trading portfolio.
 */
export default function UserPortfolioManagementScreenViewController(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] =
    useState<PortfolioHoldingCategory>("stocks");
  const [selectedHolding, setSelectedHolding] =
    useState<PortfolioHoldingItem | null>(null);
  const [holdingsViewportWidth, setHoldingsViewportWidth] = useState(0);
  const hasInitializedHoldings = useRef(false);
  const holdingsTranslateX = useSharedValue(0);

  const { surface: ELEVATION, nextSurface: sheetElevation } =
    useSurfaceElevation();
  const {
    HOLDING_CATEGORY_CHIPS,
    HOLDING_SUMMARIES,
    HOLDINGS_BY_CATEGORY,
    POSITIVE_ACCENT,
    NEGATIVE_ACCENT,
    DIVIDER_COLOR,
  } = USER_PORTFOLIO_MANAGEMENT_CONSTANTS;

  const activeCategoryIndex = Math.max(
    0,
    HOLDING_CATEGORY_CHIPS.findIndex((chip) => chip.key === selectedCategory)
  );
  const activeSummary = HOLDING_SUMMARIES[selectedCategory];
  const activeHoldings = HOLDINGS_BY_CATEGORY[selectedCategory];

  useEffect(() => {
    if (holdingsViewportWidth <= 0) {
      return;
    }
    const targetX = -activeCategoryIndex * holdingsViewportWidth;
    if (!hasInitializedHoldings.current || reducedMotion) {
      hasInitializedHoldings.current = true;
      holdingsTranslateX.set(targetX);
      return;
    }
    holdingsTranslateX.set(
      withTiming(targetX, { duration: 480, easing: HOLDINGS_SLIDE_EASE_OUT })
    );
  }, [
    activeCategoryIndex,
    holdingsViewportWidth,
    reducedMotion,
    holdingsTranslateX,
  ]);

  const holdingsSliderStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: holdingsTranslateX.get() }],
  }));

  const handleHoldingsLayout = (event: LayoutChangeEvent): void => {
    const measuredWidth = event.nativeEvent.layout.width;
    if (measuredWidth > 0 && measuredWidth !== holdingsViewportWidth) {
      setHoldingsViewportWidth(measuredWidth);
    }
  };

  return (
    <View
      style={{ backgroundColor: ELEVATION.SCREEN_BACKGROUND }}
      className="relative flex-1"
    >
      {/* Full-bleed scrollable content */}
      <ScrollView
        style={{ backgroundColor: ELEVATION.SCREEN_BACKGROUND }}
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: insets.top + 76,
          paddingBottom: insets.bottom + 24,
          gap: 20,
        }}
      >
        {/* Holding category filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -16 }}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
        >
          {HOLDING_CATEGORY_CHIPS.map((chip) => {
            const isSelected = selectedCategory === chip.key;
            return (
              <Pressable
                key={chip.key}
                onPress={() => setSelectedCategory(chip.key)}
                style={{
                  height: 41,
                  minWidth: 78,
                  ...(isSelected
                    ? {}
                    : {
                        borderWidth: 1,
                        borderColor: ELEVATION.CARD_BORDER,
                        backgroundColor: ELEVATION.CONTROL_SURFACE,
                      }),
                }}
                className={`items-center justify-center rounded-full px-5 ${
                  isSelected ? "bg-white" : ""
                }`}
              >
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className={`text-[13px] leading-[16px] ${
                    isSelected ? "text-black" : "text-[#8D929C]"
                  }`}
                >
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Total Holdings summary card */}
        <View
          style={{
            borderRadius: 24,
            borderWidth: 1,
            borderColor: ELEVATION.CARD_BORDER,
          }}
        >
          <View style={{ borderRadius: 23, overflow: "hidden" }}>
            <LinearGradient
              colors={ELEVATION.CARD_GRADIENT}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={{ padding: 20, gap: 18 }}
            >
              <View className="gap-1">
                <Text
                  style={{ fontFamily: "Inter_400Regular" }}
                  className="text-[12.5px] leading-[16px] text-[#8D929C]"
                >
                  {USER_PORTFOLIO_MANAGEMENT_CONSTANTS.TOTAL_HOLDINGS_LABEL}
                </Text>
                <NumberCounterStandardComponent
                  value={activeSummary.totalHoldingsAmount}
                  prefix={activeSummary.currencyPrefix}
                  locale={activeSummary.locale}
                  fontFamily="Inter_500Medium"
                  fontSize={32}
                  lineHeight={38}
                  letterSpacing={-0.8}
                  color="#FFFFFF"
                />
              </View>

              <View
                style={{ borderTopWidth: 1, borderTopColor: DIVIDER_COLOR }}
                className="gap-3 pt-4"
              >
                <View className="flex-row items-center justify-between gap-3">
                  <Text
                    style={{ fontFamily: "Inter_400Regular" }}
                    className="text-[13.5px] leading-[18px] text-[#8D929C]"
                  >
                    {USER_PORTFOLIO_MANAGEMENT_CONSTANTS.TOTAL_RETURNS_LABEL}
                  </Text>
                  <NumberCounterStandardComponent
                    value={activeSummary.totalReturnsAmount}
                    prefix={activeSummary.currencyPrefix}
                    suffix={activeSummary.totalReturnsSuffix}
                    locale={activeSummary.locale}
                    showPositiveSign
                    fontFamily="Inter_500Medium"
                    fontSize={15}
                    lineHeight={20}
                    letterSpacing={0}
                    color={
                      activeSummary.isPositive
                        ? POSITIVE_ACCENT
                        : NEGATIVE_ACCENT
                    }
                  />
                </View>

                <View className="flex-row items-center justify-between gap-3">
                  <Text
                    style={{ fontFamily: "Inter_400Regular" }}
                    className="text-[13.5px] leading-[18px] text-[#8D929C]"
                  >
                    {USER_PORTFOLIO_MANAGEMENT_CONSTANTS.INVESTED_LABEL}
                  </Text>
                  <NumberCounterStandardComponent
                    value={activeSummary.investedAmount}
                    prefix={activeSummary.currencyPrefix}
                    locale={activeSummary.locale}
                    fontFamily="Inter_500Medium"
                    fontSize={15}
                    lineHeight={20}
                    letterSpacing={0}
                    color="#FFFFFF"
                  />
                </View>
              </View>
            </LinearGradient>
          </View>
        </View>

        {/* Invested Holdings List (Most bought today style) */}
        <View className="gap-3">
          <View className="flex-row items-baseline justify-between gap-2">
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[20px] leading-[26px] tracking-[-0.4px] text-white"
            >
              {USER_PORTFOLIO_MANAGEMENT_CONSTANTS.HOLDINGS_SECTION_TITLE}
            </Text>
            <Text
              style={{ fontFamily: "Inter_400Regular" }}
              className="text-[12px] leading-[14px] text-[#7D828C]"
            >
              {activeHoldings.length} positions
            </Text>
          </View>

          <View
            onLayout={handleHoldingsLayout}
            style={{ marginHorizontal: -16, overflow: "hidden" }}
          >
            {holdingsViewportWidth > 0 ? (
              <Animated.View
                style={[
                  {
                    flexDirection: "row",
                    alignItems: "flex-start",
                    width:
                      holdingsViewportWidth * HOLDING_CATEGORY_CHIPS.length,
                  },
                  holdingsSliderStyle,
                ]}
              >
                {HOLDING_CATEGORY_CHIPS.map((chip) => (
                  <View
                    key={chip.key}
                    style={{
                      width: holdingsViewportWidth,
                      paddingHorizontal: 16,
                    }}
                  >
                    <HoldingsListCard
                      holdings={HOLDINGS_BY_CATEGORY[chip.key]}
                      cardBorder={ELEVATION.CARD_BORDER}
                      cardGradient={ELEVATION.CARD_GRADIENT}
                      dividerColor={DIVIDER_COLOR}
                      positiveAccent={POSITIVE_ACCENT}
                      negativeAccent={NEGATIVE_ACCENT}
                      onSelectHolding={setSelectedHolding}
                    />
                  </View>
                ))}
              </Animated.View>
            ) : (
              <View className="px-4">
                <HoldingsListCard
                  holdings={activeHoldings}
                  cardBorder={ELEVATION.CARD_BORDER}
                  cardGradient={ELEVATION.CARD_GRADIENT}
                  dividerColor={DIVIDER_COLOR}
                  positiveAccent={POSITIVE_ACCENT}
                  negativeAccent={NEGATIVE_ACCENT}
                  onSelectHolding={setSelectedHolding}
                />
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <SidePageHeaderStandardComponent
        title={USER_PORTFOLIO_MANAGEMENT_CONSTANTS.SCREEN_TITLE}
      />

      <BottomSheetStandardComponent
        visible={selectedHolding !== null}
        onDismiss={() => setSelectedHolding(null)}
        title={selectedHolding?.ticker ?? ""}
      >
        {selectedHolding && (
          <View
            style={{
              borderRadius: 24,
              borderWidth: 1,
              borderColor: sheetElevation.CARD_BORDER,
            }}
          >
            <View style={{ borderRadius: 23, overflow: "hidden" }}>
              <LinearGradient
                colors={sheetElevation.CARD_GRADIENT}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={{ padding: 20, gap: 18 }}
              >
                <View className="gap-1">
                  <Text
                    style={{ fontFamily: "Inter_400Regular" }}
                    className="text-[12.5px] leading-[16px] text-[#8D929C]"
                  >
                    {selectedHolding.subtitle}
                  </Text>
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className="text-[30px] leading-[36px] tracking-[-0.6px] text-white"
                  >
                    {selectedHolding.currentValue}
                  </Text>
                </View>

                <View
                  style={{ borderTopWidth: 1, borderTopColor: DIVIDER_COLOR }}
                  className="gap-3 pt-4"
                >
                  <View className="flex-row items-center justify-between gap-3">
                    <Text
                      style={{ fontFamily: "Inter_400Regular" }}
                      className="text-[13.5px] leading-[18px] text-[#8D929C]"
                    >
                      Profit / Loss
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Inter_500Medium",
                        color: selectedHolding.isPositive
                          ? POSITIVE_ACCENT
                          : NEGATIVE_ACCENT,
                      }}
                      className="text-[15px] leading-[20px]"
                    >
                      {selectedHolding.profitLoss}
                    </Text>
                  </View>

                  <View className="flex-row items-center justify-between gap-3">
                    <Text
                      style={{ fontFamily: "Inter_400Regular" }}
                      className="text-[13.5px] leading-[18px] text-[#8D929C]"
                    >
                      {USER_PORTFOLIO_MANAGEMENT_CONSTANTS.INVESTED_LABEL}
                    </Text>
                    <Text
                      style={{ fontFamily: "Inter_500Medium" }}
                      className="text-[15px] leading-[20px] text-white"
                    >
                      {selectedHolding.investedValue}
                    </Text>
                  </View>
                </View>
              </LinearGradient>
            </View>
          </View>
        )}
      </BottomSheetStandardComponent>
    </View>
  );
}
