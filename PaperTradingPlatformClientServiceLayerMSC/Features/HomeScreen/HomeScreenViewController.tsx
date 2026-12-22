import React from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import HomeScreenNavigationBarViewComponent from "./Components/NavigationBarComponent/HomeScreenNavigationBarViewComponent";

export default function HomeScreenViewController(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <View className="flex-1 bg-blue-300 relative">
        <HomeScreenNavigationBarViewComponent />
      </View>
    </SafeAreaProvider>
  );
}
