import React from "react";
import { ScrollView, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SidePageHeaderStandardComponent from "../../GlobalComponents/SidePageHeaderStandardComponent";
import { USER_PORTFOLIO_MANAGEMENT_CONSTANTS } from "./UserPortfolioManagementScreenConstants";

/**
 * Screen for viewing and managing the user's paper trading portfolio.
 */
export default function UserPortfolioManagementScreenViewController(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const { ELEVATION } = USER_PORTFOLIO_MANAGEMENT_CONSTANTS;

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
        {/* Placeholder portfolio summary card */}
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
              style={{ padding: 20, gap: 8 }}
            >
              <Text
                style={{ fontFamily: "Inter_400Regular" }}
                className="text-[12.5px] leading-[16px] text-[#8D929C]"
              >
                {USER_PORTFOLIO_MANAGEMENT_CONSTANTS.PLACEHOLDER_LABEL}
              </Text>
              <Text
                style={{ fontFamily: "Inter_500Medium" }}
                className="text-[32px] leading-[38px] tracking-[-0.8px] text-white"
              >
                {USER_PORTFOLIO_MANAGEMENT_CONSTANTS.PLACEHOLDER_VALUE}
              </Text>
              <Text
                style={{ fontFamily: "Inter_400Regular" }}
                className="mt-1 text-[13.5px] leading-[19px] text-[#8D929C]"
              >
                {USER_PORTFOLIO_MANAGEMENT_CONSTANTS.PLACEHOLDER_SUBTITLE}
              </Text>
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
