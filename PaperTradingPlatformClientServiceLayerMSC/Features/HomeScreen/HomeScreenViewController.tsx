import React from "react";
import { View } from "react-native";
import HomeScreenNavigationBarStateStore from "../../GlobalStateStores/HomeScreenNavigationBarStateStore";
import HomeScreenViewHelper from "./HomeScreenViewHelper";
import HomeScreenNavigationBarViewComponent from "./Components/NavigationBarComponent/HomeScreenNavigationBarViewComponent";

export default function HomeScreenViewController(): React.JSX.Element {
  const { CurrentSelectedScreen } = HomeScreenNavigationBarStateStore();

  return (
    <View className="relative flex-1 bg-black">
      {HomeScreenViewHelper.Current.GetCurrentScreen(CurrentSelectedScreen)}
      <HomeScreenNavigationBarViewComponent />
    </View>
  );
}
