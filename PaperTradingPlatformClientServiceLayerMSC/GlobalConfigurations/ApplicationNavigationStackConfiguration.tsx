import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreenViewController from "../Features/HomeScreen/HomeScreenViewController";
import UserPortfolioManagementScreenViewController from "../Features/UserPortfolioManagementScreen/UserPortfolioManagementScreenViewController";
import ApplicationSurfaceElevationConstants from "../GlobalConstants/ApplicationSurfaceElevationConstants";
import { withElevatedSurface } from "./ApplicationSurfaceElevationContext";

/**
 * Route parameter map for the root native stack navigator.
 */
export type RootStackParamList = {
  HomeScreen: undefined;
  UserPortfolioManagementScreen: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const ElevatedUserPortfolioManagementScreen = withElevatedSurface(
  UserPortfolioManagementScreenViewController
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
    </Stack.Navigator>
  );
}
