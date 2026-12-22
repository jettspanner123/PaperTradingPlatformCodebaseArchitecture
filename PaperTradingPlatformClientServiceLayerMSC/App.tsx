import "./global.css";
import React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import {
  Inter_400Regular,
  Inter_500Medium,
  useFonts,
} from "@expo-google-fonts/inter";
import GradientBackgroundView from "./GlobalComponents/GradientBackgroundView";
import LandingScreenViewController from "./Features/LandingScreen/LandingScreenViewController";
import OnboardingScreenViewController from "./Features/OnboardingScreen/OnboardingScreenViewController";

export default function App(): React.JSX.Element {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
  });

  if (!fontsLoaded) {
    return <GradientBackgroundView />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* <LandingScreenViewController /> */}
      <OnboardingScreenViewController />
    </GestureHandlerRootView>
  );
}
