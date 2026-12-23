import React from "react";
import { Text, View } from "react-native";
import HomeScreenNavigationBarOptions from "./Components/NavigationBarComponent/HomeScreenNavigationBarOptions";
import HomeScreenStocksScreenView from "./ViewComponents/HomeScreenStocksScreenView";

export default class HomeScreenViewHelper {
  public static Current = new HomeScreenViewHelper();

  private constructor() {}

  public GetCurrentScreen(
    state: HomeScreenNavigationBarOptions
  ): React.JSX.Element {
    switch (state) {
      case HomeScreenNavigationBarOptions.STOCKS:
        return <HomeScreenStocksScreenView />;
      default:
        return (
          <View className="flex-1 items-center justify-center bg-black">
            <Text
              style={{ fontFamily: "Inter_400Regular" }}
              className="text-[15px] text-[#ACAAAE]"
            >
              Coming soon
            </Text>
          </View>
        );
    }
  }
}
