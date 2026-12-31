import React from "react";
import { View } from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import SidePageHeaderStandardComponent from "../../GlobalComponents/SidePageHeaderStandardComponent";
import { RootStackParamList } from "../../GlobalConfigurations/ApplicationNavigationStackConfiguration";
import { useSurfaceElevation } from "../../GlobalConfigurations/ApplicationSurfaceElevationContext";

/**
 * Screen for viewing an individual stock's details.
 */
export default function StockDetailsScreenViewController(): React.JSX.Element {
  const route = useRoute<RouteProp<RootStackParamList, "StockDetailsScreen">>();
  const { surface: elevation } = useSurfaceElevation();

  return (
    <View
      style={{ backgroundColor: elevation.SCREEN_BACKGROUND }}
      className="relative flex-1"
    >
      <SidePageHeaderStandardComponent title={route.params.stockName} />
    </View>
  );
}
