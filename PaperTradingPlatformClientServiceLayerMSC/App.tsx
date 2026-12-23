import "./global.css";
import React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  Inter_400Regular,
  Inter_500Medium,
  useFonts,
} from "@expo-google-fonts/inter";
import GradientBackgroundView from "./GlobalComponents/GradientBackgroundView";
import ApplicationRootScreenOptions from "./GlobalConstants/ApplicationRootScreenOptions";
import ApplicationRootStateStore from "./GlobalStateStores/ApplicationRootStateStore";
import LandingScreenViewController from "./Features/LandingScreen/LandingScreenViewController";
import OnboardingScreenViewController from "./Features/OnboardingScreen/OnboardingScreenViewController";
import HomeScreenViewController from "./Features/HomeScreen/HomeScreenViewController";

export default function App(): React.JSX.Element {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
  });
  const { CurrentRootScreen } = ApplicationRootStateStore();

  if (!fontsLoaded) {
    return <GradientBackgroundView />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "#000000" }}>
      <SafeAreaProvider style={{ backgroundColor: "#000000" }}>
        {CurrentRootScreen === ApplicationRootScreenOptions.LANDING && (
          <LandingScreenViewController />
        )}
        {CurrentRootScreen === ApplicationRootScreenOptions.ONBOARDING && (
          <OnboardingScreenViewController />
        )}
        {CurrentRootScreen === ApplicationRootScreenOptions.HOME && (
          <HomeScreenViewController />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
