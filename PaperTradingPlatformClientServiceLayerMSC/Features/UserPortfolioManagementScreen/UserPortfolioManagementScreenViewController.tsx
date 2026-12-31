import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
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

/**
 * Screen for viewing and managing the user's paper trading portfolio.
 */
export default function UserPortfolioManagementScreenViewController(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] =
    useState<PortfolioHoldingCategory>("stocks");
  const [selectedHolding, setSelectedHolding] =
    useState<PortfolioHoldingItem | null>(null);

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

  const activeSummary = HOLDING_SUMMARIES[selectedCategory];
  const activeHoldings = HOLDINGS_BY_CATEGORY[selectedCategory];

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
              >
                {activeHoldings.map((item, idx) => (
                  <Pressable
                    key={item.ticker}
                    onPress={() => setSelectedHolding(item)}
                    style={{
                      paddingHorizontal: 18,
                      paddingVertical: 17,
                      ...(idx < activeHoldings.length - 1
                        ? {
                            borderBottomWidth: 1,
                            borderBottomColor: DIVIDER_COLOR,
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
                            color: item.isPositive
                              ? POSITIVE_ACCENT
                              : NEGATIVE_ACCENT,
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
