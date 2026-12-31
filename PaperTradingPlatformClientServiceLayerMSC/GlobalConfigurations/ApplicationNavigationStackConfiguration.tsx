import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreenViewController from "../Features/HomeScreen/HomeScreenViewController";
import StockDetailsScreenViewController from "../Features/StockDetailsScreen/StockDetailsScreenViewController";
import UserPortfolioManagementScreenViewController from "../Features/UserPortfolioManagementScreen/UserPortfolioManagementScreenViewController";
import ApplicationSurfaceElevationConstants from "../GlobalConstants/ApplicationSurfaceElevationConstants";
import { withElevatedSurface } from "./ApplicationSurfaceElevationContext";

/**
 * Route parameter map for the root native stack navigator.
 */
export type RootStackParamList = {
  HomeScreen: undefined;
  UserPortfolioManagementScreen: undefined;
  StockDetailsScreen: {
    stockName: string;
    ticker?: string;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const ElevatedUserPortfolioManagementScreen = withElevatedSurface(
  UserPortfolioManagementScreenViewController
);
const ElevatedStockDetailsScreen = withElevatedSurface(
  StockDetailsScreenViewController
);

/**
 * Root native stack navigator connecting the home tabs and detail screens.
 */
export default function ApplicationNavigationStackConfiguration(): React.JSX.Element {
  return (
    <Stack.Navigator
      initialRouteName="HomeScreen"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#000000" },
        animation: "default",
      }}
    >
      <Stack.Screen name="HomeScreen" component={HomeScreenViewController} />
      <Stack.Screen
        name="UserPortfolioManagementScreen"
        component={ElevatedUserPortfolioManagementScreen}
        options={{
          contentStyle: {
            backgroundColor:
              ApplicationSurfaceElevationConstants.Z1_ELEVATED.SCREEN_BACKGROUND,
          },
        }}
      />
      <Stack.Screen
        name="StockDetailsScreen"
        component={ElevatedStockDetailsScreen}
        options={{
          contentStyle: {
            backgroundColor:
              ApplicationSurfaceElevationConstants.Z1_ELEVATED.SCREEN_BACKGROUND,
          },
        }}
      />
    </Stack.Navigator>
  );
}
