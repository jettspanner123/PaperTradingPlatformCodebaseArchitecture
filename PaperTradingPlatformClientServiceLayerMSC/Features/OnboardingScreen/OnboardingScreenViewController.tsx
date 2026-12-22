import React from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../GlobalServices/ApplicationHapticFeedbackService";
import OnboardingScreenOptions from "./OnboardingScreenOptions";
import OnboardingScreenHelper from "./OnboardingScreenHelper";

export default function OnboardingScreenViewController(): React.JSX.Element {
  const [currentScreenState, setCurrentScreenState] =
    React.useState<OnboardingScreenOptions>(OnboardingScreenOptions.WELCOME);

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
            <Text
              style={{
                fontFamily: "Inter_500Medium",
                fontSize: 40,
                lineHeight: 50,
                letterSpacing: -2.0,
                height: 100,
              }}
              numberOfLines={2}
              className="text-white"
            >
              {step.heading}
            </Text>

            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 16.5,
                lineHeight: 24,
                letterSpacing: -0.2,
                height: 48,
              }}
              numberOfLines={2}
              className="mt-5 text-[#A1A1AA]"
            >
              {step.description}
            </Text>

            <View
              style={{ height: 56 }}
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
            </View>
          </View>
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}
