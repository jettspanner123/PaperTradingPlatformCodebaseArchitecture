import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SidePageHeaderStandardComponent from "../../GlobalComponents/SidePageHeaderStandardComponent";
import {
  PortfolioHoldingCategory,
  USER_PORTFOLIO_MANAGEMENT_CONSTANTS,
} from "./UserPortfolioManagementScreenConstants";

/**
 * Screen for viewing and managing the user's paper trading portfolio.
 */
export default function UserPortfolioManagementScreenViewController(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] =
    useState<PortfolioHoldingCategory>("stocks");

  const {
    ELEVATION,
    HOLDING_CATEGORY_CHIPS,
    HOLDING_SUMMARIES,
    POSITIVE_ACCENT,
    NEGATIVE_ACCENT,
    DIVIDER_COLOR,
  } = USER_PORTFOLIO_MANAGEMENT_CONSTANTS;

  const activeSummary = HOLDING_SUMMARIES[selectedCategory];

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
          gap: 16,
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
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className="text-[32px] leading-[38px] tracking-[-0.8px] text-white"
                >
                  {activeSummary.totalHoldings}
                </Text>
              </View>

              <View
                style={{ borderTopWidth: 1, borderTopColor: DIVIDER_COLOR }}
                className="flex-row items-center pt-4"
              >
                <View
                  style={{ flex: 1, flexBasis: 0, paddingRight: 16 }}
                  className="gap-1"
                >
                  <Text
                    style={{ fontFamily: "Inter_400Regular" }}
                    className="text-[12px] leading-[16px] text-[#8D929C]"
                  >
                    {USER_PORTFOLIO_MANAGEMENT_CONSTANTS.TOTAL_RETURNS_LABEL}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter_500Medium",
                      color: activeSummary.isPositive
                        ? POSITIVE_ACCENT
                        : NEGATIVE_ACCENT,
                    }}
                    className="text-[15.5px] leading-[20px]"
                  >
                    {activeSummary.totalReturns}
                  </Text>
                </View>

                <View
                  style={{
                    width: 1,
                    alignSelf: "stretch",
                    backgroundColor: DIVIDER_COLOR,
                  }}
                />

                <View
                  style={{ flex: 1, flexBasis: 0, paddingLeft: 16 }}
                  className="gap-1"
                >
                  <Text
                    style={{ fontFamily: "Inter_400Regular" }}
                    className="text-[12px] leading-[16px] text-[#8D929C]"
                  >
                    {USER_PORTFOLIO_MANAGEMENT_CONSTANTS.INVESTED_LABEL}
                  </Text>
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className="text-[15.5px] leading-[20px] text-white"
                  >
                    {activeSummary.invested}
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </View>
        </View>
      </ScrollView>

      <SidePageHeaderStandardComponent
        title={USER_PORTFOLIO_MANAGEMENT_CONSTANTS.SCREEN_TITLE}
        elevationSurface={ELEVATION}
      />
    </View>
  );
}
