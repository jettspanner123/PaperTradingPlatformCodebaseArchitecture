import React from "react";
import { View, Text } from "react-native";
import OnboardingScreenOptions from "./OnboardingScreenOptions";
import OnboardingWelcomeScreenView from "./ScreenComponents/OnboardingWelcomeScreenView";
import OnboardingLiveMarketScreenView from "./ScreenComponents/OnboardingLiveMarketScreenView";

export default class OnboardingScreenHelper {
  public static Current = new OnboardingScreenHelper();

  private constructor() {}

  public GetScreenForValue(
    state: OnboardingScreenOptions,
    onNext?: () => void,
    onPrevious?: () => void
  ): React.JSX.Element {
    switch (state) {
      case OnboardingScreenOptions.WELCOME:
        return <OnboardingWelcomeScreenView onNext={onNext} />;
      case OnboardingScreenOptions.LIVE_MARKET:
        return (
          <OnboardingLiveMarketScreenView
            onNext={onNext}
            onPrevious={onPrevious}
          />
        );
      default:
        return (
          <View className="flex-1 items-center justify-center bg-black">
            <Text className="text-white">Invalid onboarding screen state</Text>
          </View>
        );
    }
  }
}
