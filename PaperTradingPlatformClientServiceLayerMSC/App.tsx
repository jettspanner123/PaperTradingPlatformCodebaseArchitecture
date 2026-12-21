import "./global.css";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import GradientBackgroundView from "./GlobalComponents/GradientBackgroundView";

export default function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <GradientBackgroundView>
        <SafeAreaView className="flex-1 justify-between">
          {/* Top wavy chart graphic with nodes, arrow, and percentage pills */}
          <View className="relative w-full h-[36%] mt-2">
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 390 300"
              preserveAspectRatio="none"
            >
              {/* Smooth wavy trend curve */}
              <Path
                d="M -6 105 C 28 52, 68 62, 66 135 C 64 210, 128 195, 148 174 C 166 155, 174 178, 165 210 C 154 246, 206 232, 248 176 C 276 138, 302 104, 326 68"
                stroke="#FFFFFF"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />

              {/* Arrowhead at top-right of curve */}
              <Path
                d="M 304 71 L 328 65 L 328 90"
                stroke="#FFFFFF"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />

              {/* Node 1 halo + dot */}
              <Circle cx={67} cy={102} r={14} fill="rgba(255, 255, 255, 0.28)" />
              <Circle cx={67} cy={102} r={6.5} fill="#FFFFFF" />

              {/* Node 2 halo + dot */}
              <Circle cx={251} cy={171} r={14} fill="rgba(255, 255, 255, 0.28)" />
              <Circle cx={251} cy={171} r={6.5} fill="#FFFFFF" />
            </Svg>

            {/* +3.28% pill */}
            <View className="absolute left-[21%] top-[14%] rounded-full bg-[#2C5BF5] px-3.5 py-1.5">
              <Text className="text-[13px] font-medium text-white tracking-tight">
                +3.28%
              </Text>
            </View>

            {/* +12.76% pill */}
            <View className="absolute right-[10%] top-[61%] rounded-full bg-[#2C5BF5] px-3.5 py-1.5">
              <Text className="text-[13px] font-medium text-white tracking-tight">
                +12.76%
              </Text>
            </View>
          </View>

          {/* Bottom headline, subtitle, and Next CTA */}
          <View className="px-7 pb-4">
            <Text className="text-[62px] font-medium leading-[66px] tracking-[-1.6px] text-[#111113]">
              {"Discover.\nTrade.\nAchieve."}
            </Text>

            <Text className="mt-6 text-[17px] font-normal leading-[24px] text-[#222226]">
              {"Master cryptocurrency trading\non our advanced exchange platform."}
            </Text>

            <Pressable
              className="mt-8 h-[56px] w-full items-center justify-center rounded-full bg-[#2E5CFF] active:opacity-90"
              onPress={() => {}}
            >
              <Text className="text-[17px] font-medium text-white">Next</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </GradientBackgroundView>
    </SafeAreaProvider>
  );
}
