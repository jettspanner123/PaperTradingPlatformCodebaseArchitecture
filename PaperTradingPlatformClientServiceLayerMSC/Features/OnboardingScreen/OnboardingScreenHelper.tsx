import React from "react";
import { View } from "react-native";
import OnboardingScreenOptions from "./OnboardingScreenOptions";
import OnboardingWelcomeScreenView from "./ScreenComponents/OnboardingWelcomeScreenView";
import OnboardingLiveMarketScreenView from "./ScreenComponents/OnboardingLiveMarketScreenView";
import OnboardingVirtualCapitalScreenView from "./ScreenComponents/OnboardingVirtualCapitalScreenView";

export interface OnboardingStepConfig {
  heading: string;
  description: string;
  showPrevious: boolean;
  isFullScreen?: boolean;
  visual: React.JSX.Element;
}

export interface OnboardingStepCallbacks {
  isExiting?: boolean;
  onExitComplete?: () => void;
  onPrevious?: () => void;
  onSkip?: () => void;
  onSelectPlan?: (tier: "MAX" | "Pro" | "Free") => void;
}

export default class OnboardingScreenHelper {
  public static Current = new OnboardingScreenHelper();

  private constructor() {}

  public GetStepConfig(
    state: OnboardingScreenOptions,
    callbacks?: OnboardingStepCallbacks
  ): OnboardingStepConfig {
    switch (state) {
      case OnboardingScreenOptions.WELCOME:
        return {
          heading: "Learn real trading.\nZero real risk.",
          description:
            "Explore real Indian market moves and\nbuild confidence with ₹1,00,000 virtual cash.",
          showPrevious: false,
          visual: (
            <OnboardingWelcomeScreenView isExiting={callbacks?.isExiting} />
          ),
        };
      case OnboardingScreenOptions.LIVE_MARKET:
        return {
          heading: "Live market data.\nAlways in sync.",
          description:
            "Track real-time NSE & BSE stock prices\nsourced directly from trusted market feeds.",
          showPrevious: true,
          visual: (
            <OnboardingLiveMarketScreenView isExiting={callbacks?.isExiting} />
          ),
        };
      case OnboardingScreenOptions.VIRTUAL_CAPITAL:
        return {
          heading: "",
          description: "",
          showPrevious: true,
          isFullScreen: true,
          visual: (
            <OnboardingVirtualCapitalScreenView
              isExiting={callbacks?.isExiting}
              onExitComplete={callbacks?.onExitComplete}
              onPrevious={callbacks?.onPrevious}
              onSkip={callbacks?.onSkip}
              onSelectPlan={callbacks?.onSelectPlan}
            />
          ),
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
