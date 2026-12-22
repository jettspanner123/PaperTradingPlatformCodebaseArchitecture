import React from "react";
import { View } from "react-native";
import OnboardingScreenOptions from "./OnboardingScreenOptions";
import OnboardingScreenHelper from "./OnboardingScreenHelper";

export default function OnboardingScreenViewController(): React.JSX.Element {
  const [currentScreenState, setCurrentScreenState] =
    React.useState<OnboardingScreenOptions>(OnboardingScreenOptions.WELCOME);

  const handleNext = (): void => {
    if (currentScreenState === OnboardingScreenOptions.WELCOME) {
      setCurrentScreenState(OnboardingScreenOptions.LIVE_MARKET);
    }
  };

  const currentScreen = OnboardingScreenHelper.Current.GetScreenForValue(
    currentScreenState,
    handleNext
  );

  return <View className="flex-1 bg-black">{currentScreen}</View>;
}
