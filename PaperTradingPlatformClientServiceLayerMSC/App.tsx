import "./global.css";
import React from "react";
import { Text, View } from "react-native";
import GradientBackgroundView from "./GlobalComponents/GradientBackgroundView";

export default function App(): React.JSX.Element {
  return (
    <View className="flex-1">
      <GradientBackgroundView />
    </View>
  );
}
