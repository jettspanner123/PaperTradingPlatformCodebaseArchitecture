import React from "react";
import { View } from "react-native";
import HomeScreenNavigationBarViewComponent from "./Components/NavigationBarComponent/HomeScreenNavigationBarViewComponent";

export default function HomeScreenViewController(): React.JSX.Element {
  return (
    <View className="flex-1 bg-blue-300 relative">
      <HomeScreenNavigationBarViewComponent />
    </View>
  );
}
