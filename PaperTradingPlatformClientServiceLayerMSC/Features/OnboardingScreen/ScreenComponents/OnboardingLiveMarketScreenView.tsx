import React from "react";
import { Pressable, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from "react-native-svg";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../../GlobalServices/ApplicationHapticFeedbackService";

export interface OnboardingLiveMarketScreenViewProps {
  onNext?: () => void;
  onPrevious?: () => void;
}

const CHART_POINTS = [
  { x: 18, y: 88 },
  { x: 46, y: 66 },
  { x: 74, y: 94 },
  { x: 102, y: 72 },
  { x: 126, y: 75 },
  { x: 152, y: 18 },
  { x: 182, y: 82 },
  { x: 208, y: 78 },
  { x: 230, y: 46 },
  { x: 256, y: 34 },
  { x: 280, y: 70 },
  { x: 298, y: 36 },
];

const CHART_LINE_PATH = CHART_POINTS.map(
  (pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`
).join(" ");

const CHART_AREA_PATH = `${CHART_LINE_PATH} L 298 118 L 18 118 Z`;

const TIME_LABELS = ["9:30", "10:30", "11:30", "12:30", "1:30", "2:30", "3:30"];

export default function OnboardingLiveMarketScreenView({
  onNext,
  onPrevious,
}: OnboardingLiveMarketScreenViewProps): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <View className="flex-1 bg-black">
        <SafeAreaView className="flex-1 justify-between px-6 pb-3">
          {/* Upper/center stacked live market card deck */}
          <View className="flex-1 items-center justify-center pb-4">
            <View className="relative h-[320px] w-[326px] items-center justify-end pb-4">
              {/* Back-most dim card */}
              <View
                style={{
                  position: "absolute",
                  top: 6,
                  width: 242,
                  height: 60,
                  borderRadius: 20,
                  backgroundColor: "#121418",
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.06)",
                }}
              />

              {/* Middle peeking card (Tata Consultancy) */}
              <View
                style={{
                  position: "absolute",
                  top: 24,
                  width: 274,
                  height: 80,
                  borderRadius: 22,
                  backgroundColor: "#181A20",
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.10)",
                  paddingHorizontal: 16,
                  paddingTop: 12,
                }}
              >
                <View className="flex-row items-center gap-2.5">
                  <View className="h-[30px] w-[30px] items-center justify-center rounded-[8px] bg-[#2D7FF9]">
                    <Text
                      style={{ fontFamily: "Inter_500Medium" }}
                      className="text-[11px] text-white"
                    >
                      TCS
                    </Text>
                  </View>
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className="text-[15px] text-white/90"
                  >
                    Tata Consultancy
                  </Text>
                </View>
              </View>

              {/* Front main card (Reliance Industries) */}
              <View
                style={{
                  width: 304,
                  borderRadius: 24,
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.12)",
                  overflow: "hidden",
                }}
              >
                <LinearGradient
                  colors={["#1B1D22", "#161B19", "#132118"]}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 14 }}
                >
                  {/* Stock header */}
                  <View className="flex-row items-center gap-3">
                    <LinearGradient
                      colors={["#FF6B2C", "#D9381E"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 11,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{ fontFamily: "Inter_500Medium" }}
                        className="text-[18px] text-white"
                      >
                        R
                      </Text>
                    </LinearGradient>

                    <View>
                      <Text
                        style={{ fontFamily: "Inter_500Medium" }}
                        className="text-[17px] text-white"
                      >
                        Reliance Industries
                      </Text>
                      <View className="mt-1 flex-row items-center gap-1.5">
                        <Text
                          style={{ fontFamily: "Inter_400Regular" }}
                          className="text-[12px] text-[#7D828C]"
                        >
                          NSE: RELIANCE
                        </Text>
                        <Text className="text-[12px] text-[#52C46A]">
                          +1.84%
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Chart title + live price callout */}
                  <View className="mt-4 flex-row items-center justify-between">
                    <Text
                      style={{ fontFamily: "Inter_400Regular" }}
                      className="text-[13px] text-[#8D929C]"
                    >
                      Live Stock Price
                    </Text>
                    <Text
                      style={{ fontFamily: "Inter_500Medium" }}
                      className="text-[12px] text-[#66CC7A]"
                    >
                      ₹2,948.50
                    </Text>
                  </View>

                  {/* Green live market line chart */}
                  <View className="mt-1 h-[112px] w-full">
                    <Svg
                      width="100%"
                      height="100%"
                      viewBox="0 0 304 118"
                      preserveAspectRatio="none"
                    >
                      <Defs>
                        <SvgLinearGradient
                          id="greenAreaFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <Stop
                            offset="0%"
                            stopColor="#4ADE80"
                            stopOpacity="0.24"
                          />
                          <Stop
                            offset="100%"
                            stopColor="#4ADE80"
                            stopOpacity="0"
                          />
                        </SvgLinearGradient>
                      </Defs>

                      {/* Dashed reference line */}
                      <Line
                        x1={10}
                        y1={36}
                        x2={298}
                        y2={36}
                        stroke="rgba(82, 196, 106, 0.42)"
                        strokeWidth={1}
                        strokeDasharray="4 4"
                      />

                      {/* Area fill */}
                      <Path d={CHART_AREA_PATH} fill="url(#greenAreaFill)" />

                      {/* Jagged stock line */}
                      <Path
                        d={CHART_LINE_PATH}
                        stroke="#52C46A"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />

                      {/* Data point dots */}
                      {CHART_POINTS.map((pt, idx) => (
                        <Circle
                          key={idx}
                          cx={pt.x}
                          cy={pt.y}
                          r={idx === 5 || idx === 9 ? 4 : 3}
                          fill="#6CE084"
                        />
                      ))}
                    </Svg>
                  </View>

                  {/* Time axis labels */}
                  <View className="mt-1 flex-row items-center justify-between px-1">
                    {TIME_LABELS.map((label) => (
                      <Text
                        key={label}
                        style={{ fontFamily: "Inter_400Regular" }}
                        className="text-[10px] text-[#6B707A]"
                      >
                        {label}
                      </Text>
                    ))}
                  </View>
                </LinearGradient>
              </View>

              {/* Left floating tilted badge: Today's Volume */}
              <View
                style={{
                  position: "absolute",
                  left: -6,
                  top: 138,
                  transform: [{ rotate: "-7deg" }],
                  backgroundColor: "#24262B",
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.10)",
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.45,
                  shadowRadius: 12,
                }}
              >
                <View className="flex-row items-center gap-1.5">
                  <Svg width={12} height={12} viewBox="0 0 16 16" fill="none">
                    <Path
                      d="M2.5 11.5L6.5 7.5L9.5 10.5L13.5 5.5"
                      stroke="#E29A52"
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                  <Text
                    style={{ fontFamily: "Inter_400Regular" }}
                    className="text-[11px] text-[#E29A52]"
                  >
                    {"Today's Volume"}
                  </Text>
                </View>
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className="mt-1 text-[22px] text-white tracking-tight"
                >
                  4.82M
                </Text>
              </View>

              {/* Right floating tilted badge: Live Price (NSE) */}
              <View
                style={{
                  position: "absolute",
                  right: -4,
                  bottom: 6,
                  transform: [{ rotate: "-6deg" }],
                  backgroundColor: "#1F2F24",
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: "rgba(98, 201, 122, 0.25)",
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.45,
                  shadowRadius: 12,
                }}
              >
                <View className="flex-row items-center gap-1.5">
                  <Svg width={12} height={12} viewBox="0 0 16 16" fill="none">
                    <Circle
                      cx={8}
                      cy={8}
                      r={5}
                      stroke="#62C97A"
                      strokeWidth={1.6}
                    />
                    <Circle cx={8} cy={8} r={2} fill="#62C97A" />
                  </Svg>
                  <Text
                    style={{ fontFamily: "Inter_400Regular" }}
                    className="text-[11px] text-[#62C97A]"
                  >
                    Live Price (NSE)
                  </Text>
                </View>
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className="mt-1 text-[22px] text-white tracking-tight"
                >
                  ₹2,948.50
                </Text>
              </View>
            </View>
          </View>

          {/* Bottom heading, description, and white Next CTA */}
          <View>
            <Text
              style={{
                fontFamily: "Inter_500Medium",
                fontSize: 40,
                lineHeight: 50,
                letterSpacing: -2.0,
              }}
              className="text-white"
            >
              {"Live market data.\nAlways in sync."}
            </Text>

            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 16.5,
                lineHeight: 24,
                letterSpacing: -0.2,
              }}
              className="mt-5 text-[#A1A1AA]"
            >
              {"Track real-time NSE & BSE stock prices\nsourced directly from trusted market feeds."}
            </Text>

            <View className="mt-8 flex-row items-center gap-3">
              <Pressable
                className="h-[56px] flex-1 items-center justify-center rounded-full border border-white/15 bg-[#18181B] active:opacity-80"
                onPress={() => {
                  ApplicationHapticFeedbackService.Current.Haptic(
                    ApplicationHapticFeedbackType.LIGHT
                  );
                  onPrevious?.();
                }}
              >
                <Text
                  style={{ fontFamily: "Inter_400Regular" }}
                  className="text-[17px] text-white"
                >
                  Previous
                </Text>
              </Pressable>

              <Pressable
                className="h-[56px] flex-1 items-center justify-center rounded-full bg-white active:opacity-90"
                onPress={() => {
                  ApplicationHapticFeedbackService.Current.Haptic(
                    ApplicationHapticFeedbackType.LIGHT
                  );
                  onNext?.();
                }}
              >
                <Text
                  style={{ fontFamily: "Inter_400Regular" }}
                  className="text-[17px] text-black"
                >
                  Next
                </Text>
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}
