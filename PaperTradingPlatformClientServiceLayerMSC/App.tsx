import "./global.css";
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  Inter_400Regular,
  Inter_500Medium,
  useFonts,
} from "@expo-google-fonts/inter";
import GradientBackgroundView from "./GlobalComponents/GradientBackgroundView";
import ApplicationCoreConstants from "./GlobalConstants/ApplicationCoreConstants";
import ApplicationNavigationStackConfiguration from "./GlobalConfigurations/ApplicationNavigationStackConfiguration";
import { SurfaceElevationProvider } from "./GlobalConfigurations/ApplicationSurfaceElevationContext";
import ToastStandardComponent from "./GlobalComponents/ToastStandardComponent";

export default function App(): React.JSX.Element {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
  });

  if (!fontsLoaded) {
    return <GradientBackgroundView />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "#000000" }}>
      <SafeAreaProvider style={{ backgroundColor: "#000000" }}>
        <NavigationContainer theme={ApplicationCoreConstants.APP_NAVIGATION_THEME}>
          <SurfaceElevationProvider level={0}>
            <ApplicationNavigationStackConfiguration />
          </SurfaceElevationProvider>
        </NavigationContainer>
        <ToastStandardComponent />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
