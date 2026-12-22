import React from "react";
import { View } from "react-native";
import OnboardingScreenOptions from "./OnboardingScreenOptions";
import OnboardingWelcomeScreenView from "./ScreenComponents/OnboardingWelcomeScreenView";
import OnboardingLiveMarketScreenView from "./ScreenComponents/OnboardingLiveMarketScreenView";

export interface OnboardingStepConfig {
  heading: string;
  description: string;
  showPrevious: boolean;
  visual: React.JSX.Element;
}

export default class OnboardingScreenHelper {
  public static Current = new OnboardingScreenHelper();

  private constructor() {}

  public GetStepConfig(state: OnboardingScreenOptions): OnboardingStepConfig {
    switch (state) {
      case OnboardingScreenOptions.WELCOME:
        return {
          heading: "Learn real trading.\nZero real risk.",
          description:
            "Explore real Indian market moves and\nbuild confidence with ₹1,00,000 virtual cash.",
          showPrevious: false,
          visual: <OnboardingWelcomeScreenView />,
        };
      case OnboardingScreenOptions.LIVE_MARKET:
        return {
          heading: "Live market data.\nAlways in sync.",
          description:
            "Track real-time NSE & BSE stock prices\nsourced directly from trusted market feeds.",
          showPrevious: true,
          visual: <OnboardingLiveMarketScreenView />,
        };
      default:
        return {
          heading: "Learn real trading.\nZero real risk.",
          description:
            "Explore real Indian market moves and\nbuild confidence with ₹1,00,000 virtual cash.",
          showPrevious: false,
          visual: <View className="flex-1" />,
        };
    }
  }
}
