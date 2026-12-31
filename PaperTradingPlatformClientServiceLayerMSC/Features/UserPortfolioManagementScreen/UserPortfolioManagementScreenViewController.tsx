import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { RootStackParamList } from "../../GlobalConfigurations/ApplicationNavigationStackConfiguration";
import ApplicationZIndexConstants from "../../GlobalConstants/ApplicationZIndexConstants";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../GlobalServices/ApplicationHapticFeedbackService";
import { USER_PORTFOLIO_MANAGEMENT_CONSTANTS } from "./UserPortfolioManagementScreenConstants";

/**
 * Screen for viewing and managing the user's paper trading portfolio.
 */
export default function UserPortfolioManagementScreenViewController(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handleGoBack = (): void => {
    ApplicationHapticFeedbackService.Current.Haptic(
      ApplicationHapticFeedbackType.LIGHT
    );
    navigation.goBack();
  };

  return (
    <View className="relative flex-1 bg-black">
      {/* Full-bleed scrollable content */}
      <ScrollView
        className="flex-1 bg-black"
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
            borderColor: USER_PORTFOLIO_MANAGEMENT_CONSTANTS.CARD_BORDER,
          }}
        >
          <View style={{ borderRadius: 23, overflow: "hidden" }}>
            <LinearGradient
              colors={USER_PORTFOLIO_MANAGEMENT_CONSTANTS.NEUTRAL_GRADIENT}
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

      {/* Dark top gradient matching the home navigation bar underlay */}
      <LinearGradient
        pointerEvents="none"
        colors={["#000000", "rgba(0, 0, 0, 0.86)", "rgba(0, 0, 0, 0)"]}
        locations={[0, 0.55, 1]}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: insets.top + 96,
          zIndex: ApplicationZIndexConstants.NAVIGATION_BAR_UNDERLAY_INDEX,
        }}
      />

      {/* Floating header pinned at top */}
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          left: 16,
          right: 16,
          top: insets.top + 8,
          height: 52,
          zIndex: ApplicationZIndexConstants.NAVIGATION_BAR_INDEX,
        }}
        className="flex-row items-center justify-between"
      >
        <Pressable
          onPress={handleGoBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={{
            width: 52,
            height: 52,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: USER_PORTFOLIO_MANAGEMENT_CONSTANTS.CARD_BORDER,
            backgroundColor: "#141416",
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.35,
            shadowRadius: 18,
            elevation: 10,
          }}
          className="items-center justify-center active:opacity-80"
        >
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
            <Path
              d="M15 6L9 12L15 18"
              stroke="#FFFFFF"
              strokeWidth={1.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pressable>

        <Text
          numberOfLines={1}
          style={{ fontFamily: "Inter_500Medium" }}
          className="flex-1 text-center text-[19px] leading-[24px] tracking-[-0.3px] text-white"
        >
          {USER_PORTFOLIO_MANAGEMENT_CONSTANTS.SCREEN_TITLE}
        </Text>

        <View pointerEvents="none" style={{ width: 52, height: 52 }} />
      </View>
    </View>
  );
}
