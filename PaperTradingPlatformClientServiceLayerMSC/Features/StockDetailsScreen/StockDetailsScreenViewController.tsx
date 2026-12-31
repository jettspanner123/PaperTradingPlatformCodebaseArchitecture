import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from "react-native-svg";
import BottomSheetStandardComponent from "../../GlobalComponents/BottomSheetStandardComponent";
import NumberCounterStandardComponent from "../../GlobalComponents/NumberCounterStandardComponent";
import SegmentedControllerStandardComponent, {
  SegmentedControlOption,
} from "../../GlobalComponents/SegmentedControllerStandardComponent";
import SidePageHeaderStandardComponent, {
  SidePageHeaderActionItem,
} from "../../GlobalComponents/SidePageHeaderStandardComponent";
import { RootStackParamList } from "../../GlobalConfigurations/ApplicationNavigationStackConfiguration";
import { useSurfaceElevation } from "../../GlobalConfigurations/ApplicationSurfaceElevationContext";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../GlobalServices/ApplicationHapticFeedbackService";
import {
  getStockDetailsProfile,
  STOCK_DETAILS_CONSTANTS,
  StockTimeframeKey,
} from "./StockDetailsScreenConstants";

function BookmarkIcon({
  color,
  size,
}: {
  color: string;
  size: number;
}): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.5 4.5C6.5 3.94772 6.94772 3.5 7.5 3.5H16.5C17.0523 3.5 17.5 3.94772 17.5 4.5V20.2C17.5 20.6199 17.0191 20.8582 16.6852 20.6033L12 17.0268L7.31476 20.6033C6.98091 20.8582 6.5 20.6199 6.5 20.2V4.5Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ClockIcon({
  color,
  size,
}: {
  color: string;
  size: number;
}): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={1.8} />
      <Path
        d="M12 7.5V12L15 13.8"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function StockDetailAreaChart({
  id,
  points,
  refY,
  isPositive,
}: {
  id: string;
  points: { x: number; y: number }[];
  refY: number;
  isPositive: boolean;
}): React.JSX.Element {
  const accent = isPositive
    ? STOCK_DETAILS_CONSTANTS.POSITIVE_ACCENT
    : STOCK_DETAILS_CONSTANTS.NEGATIVE_ACCENT;
  const accentSoft = isPositive
    ? STOCK_DETAILS_CONSTANTS.POSITIVE_SOFT
    : STOCK_DETAILS_CONSTANTS.NEGATIVE_SOFT;

  const firstX = points[0]?.x ?? 8;
  const lastX = points[points.length - 1]?.x ?? 312;
  const linePath = points
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${lastX} 120 L ${firstX} 120 Z`;

  return (
    <View style={{ height: 164, width: "100%" }}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 320 120"
        preserveAspectRatio="none"
      >
        <Defs>
          <SvgLinearGradient id={`detailArea-${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={accent} stopOpacity="0.24" />
            <Stop offset="100%" stopColor={accent} stopOpacity="0" />
          </SvgLinearGradient>
        </Defs>

        <Line
          x1={firstX}
          y1={refY}
          x2={lastX}
          y2={refY}
          stroke={accent}
          strokeOpacity={0.38}
          strokeWidth={1.1}
          strokeDasharray="4 4"
        />

        <Path d={areaPath} fill={`url(#detailArea-${id})`} />

        <Path
          d={linePath}
          stroke={accent}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {points.map((pt, idx) => (
          <Circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r={idx === points.length - 1 ? 3.8 : 2.4}
            fill={accentSoft}
          />
        ))}
      </Svg>
    </View>
  );
}

function RangeBarRow({
  lowLabel,
  highLabel,
  lowValue,
  highValue,
  currentValue,
  accentColor,
}: {
  lowLabel: string;
  highLabel: string;
  lowValue: number;
  highValue: number;
  currentValue: number;
  accentColor: string;
}): React.JSX.Element {
  const span = Math.max(highValue - lowValue, 0.01);
  const progress = Math.max(0.04, Math.min(0.96, (currentValue - lowValue) / span));
  const percent = `${Math.round(progress * 100)}%`;

  return (
    <View className="gap-2.5">
      <View className="flex-row items-end justify-between gap-3">
        <View className="gap-0.5">
          <Text
            style={{ fontFamily: "Inter_400Regular" }}
            className="text-[12px] leading-[16px] text-[#8D929C]"
          >
            {lowLabel}
          </Text>
          <NumberCounterStandardComponent
            value={lowValue}
            prefix="₹"
            fontFamily="Inter_500Medium"
            fontSize={15}
            lineHeight={20}
            letterSpacing={0}
            color="#FFFFFF"
          />
        </View>

        <View className="items-end gap-0.5">
          <Text
            style={{ fontFamily: "Inter_400Regular" }}
            className="text-[12px] leading-[16px] text-[#8D929C]"
          >
            {highLabel}
          </Text>
          <NumberCounterStandardComponent
            value={highValue}
            prefix="₹"
            fontFamily="Inter_500Medium"
            fontSize={15}
            lineHeight={20}
            letterSpacing={0}
            color="#FFFFFF"
          />
        </View>
      </View>

      <View className="relative h-4 justify-center">
        <View
          style={{
            height: 5,
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: percent as `${number}%`,
              height: "100%",
              borderRadius: 999,
              backgroundColor: accentColor,
            }}
          />
        </View>

        <View
          style={{
            position: "absolute",
            left: percent as `${number}%`,
            marginLeft: -6,
            width: 12,
            height: 12,
            borderRadius: 999,
            backgroundColor: "#FFFFFF",
            borderWidth: 2,
            borderColor: accentColor,
          }}
        />
      </View>
    </View>
  );
}

type AlertNotifyFrequency = "every_time" | "once";

const ALERT_NOTIFY_OPTIONS: readonly SegmentedControlOption<AlertNotifyFrequency>[] =
  [
    { value: "every_time", label: "Every time" },
    { value: "once", label: "Once" },
  ];

/**
 * Screen for viewing an individual stock's details, performance ranges, and market stats.
 */
export default function StockDetailsScreenViewController(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const route = useRoute<RouteProp<RootStackParamList, "StockDetailsScreen">>();
  const { surface: elevation, nextSurface: sheetElevation } =
    useSurfaceElevation();
  const [selectedTimeframe, setSelectedTimeframe] =
    useState<StockTimeframeKey>("1D");
  const [isAlertSheetVisible, setIsAlertSheetVisible] = useState(false);
  const [targetPriceInput, setTargetPriceInput] = useState("");
  const [notifyFrequency, setNotifyFrequency] =
    useState<AlertNotifyFrequency>("every_time");

  const profile = useMemo(
    () =>
      getStockDetailsProfile(route.params.stockName, route.params.ticker),
    [route.params.stockName, route.params.ticker]
  );

  const activeTimeframe = profile.timeframes[selectedTimeframe];
  const activeAccent = activeTimeframe.isPositive
    ? STOCK_DETAILS_CONSTANTS.POSITIVE_ACCENT
    : STOCK_DETAILS_CONSTANTS.NEGATIVE_ACCENT;

  const trailingActions = useMemo<readonly SidePageHeaderActionItem[]>(
    () => [
      {
        name: "Bookmark",
        icon: (color, size) => (
          <BookmarkIcon color={color} size={Math.max(size - 2, 18)} />
        ),
        onPress: () => {},
      },
      {
        name: "Price alert",
        icon: (color, size) => (
          <ClockIcon color={color} size={Math.max(size - 2, 18)} />
        ),
        onPress: () => {
          setTargetPriceInput(activeTimeframe.price.toFixed(2));
          setIsAlertSheetVisible(true);
        },
      },
    ],
    [activeTimeframe.price]
  );

  const statCards = useMemo(
    () => [
      {
        label: "Open Price",
        value: profile.openPrice,
        prefix: "₹",
        decimals: 2,
      },
      {
        label: "Previous Close",
        value: profile.previousClose,
        prefix: "₹",
        decimals: 2,
      },
      {
        label: "Live Volume",
        value: profile.liveVolume,
        prefix: "",
        decimals: 0,
      },
      {
        label: "Lower Circuit",
        value: profile.lowerCircuit,
        prefix: "₹",
        decimals: 2,
      },
      {
        label: "Upper Circuit",
        value: profile.upperCircuit,
        prefix: "₹",
        decimals: 2,
      },
      {
        label: "NAV",
        value: profile.nav,
        prefix: "₹",
        decimals: 2,
      },
    ],
    [profile]
  );

  return (
    <View
      style={{ backgroundColor: elevation.SCREEN_BACKGROUND }}
      className="relative flex-1"
    >
      <ScrollView
        style={{ backgroundColor: elevation.SCREEN_BACKGROUND }}
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: insets.top + 76,
          paddingBottom: insets.bottom + 28,
          gap: 24,
        }}
      >
        {/* Primary price & percentage change directly on the elevated canvas */}
        <View className="gap-1.5">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[12.5px] leading-[16px] tracking-[0.4px] text-[#8D929C]"
          >
            {profile.ticker} · NSE
          </Text>

          <NumberCounterStandardComponent
            value={activeTimeframe.price}
            prefix="₹"
            fontFamily="Inter_500Medium"
            fontSize={34}
            lineHeight={40}
            letterSpacing={-0.8}
            color="#FFFFFF"
          />

          <View className="flex-row items-center gap-1.5">
            <NumberCounterStandardComponent
              value={activeTimeframe.changeAmount}
              prefix="₹"
              showPositiveSign
              fontFamily="Inter_500Medium"
              fontSize={14}
              lineHeight={18}
              letterSpacing={0}
              color={activeAccent}
            />
            <NumberCounterStandardComponent
              value={activeTimeframe.changePercent}
              formatValue={(val) =>
                `(${val >= 0 ? "+" : "-"}${Math.abs(val).toFixed(2)}%)`
              }
              fontFamily="Inter_500Medium"
              fontSize={14}
              lineHeight={18}
              letterSpacing={0}
              color={activeAccent}
            />
          </View>
        </View>

        {/* Home-style dotted area chart */}
        <StockDetailAreaChart
          id={`${profile.ticker}-${selectedTimeframe}`}
          points={activeTimeframe.points}
          refY={activeTimeframe.refY}
          isPositive={activeTimeframe.isPositive}
        />

        {/* Edge-to-edge timeframe filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -16 }}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 6 }}
        >
          {STOCK_DETAILS_CONSTANTS.TIMEFRAME_CHIPS.map((chip) => {
            const isSelected = selectedTimeframe === chip.key;
            return (
              <Pressable
                key={chip.key}
                onPress={() => {
                  if (chip.key !== selectedTimeframe) {
                    ApplicationHapticFeedbackService.Current.Haptic(
                      ApplicationHapticFeedbackType.LIGHT
                    );
                    setSelectedTimeframe(chip.key);
                  }
                }}
                style={{
                  height: 41,
                  minWidth: 78,
                  ...(isSelected
                    ? {}
                    : {
                        borderWidth: 1,
                        borderColor: elevation.CARD_BORDER,
                        backgroundColor: elevation.CONTROL_SURFACE,
                      }),
                }}
                className={`items-center justify-center rounded-full px-5 ${
                  isSelected ? "bg-white" : ""
                }`}
              >
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className={`text-[13px] leading-[16px] ${
                    isSelected ? "text-black" : "text-[#8D929C]"
                  }`}
                >
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Performance section (Today's Low-High & 52W Low-High) */}
        <View className="gap-3">
          <View className="flex-row items-baseline justify-between gap-2">
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[20px] leading-[26px] tracking-[-0.4px] text-white"
            >
              {STOCK_DETAILS_CONSTANTS.PERFORMANCE_TITLE}
            </Text>
            <Text
              style={{ fontFamily: "Inter_400Regular" }}
              className="text-[12px] leading-[14px] text-[#7D828C]"
            >
              {STOCK_DETAILS_CONSTANTS.PERFORMANCE_SUBTITLE}
            </Text>
          </View>

          <View
            style={{
              borderRadius: 24,
              borderWidth: 1,
              borderColor: elevation.CARD_BORDER,
            }}
          >
            <View style={{ borderRadius: 23, overflow: "hidden" }}>
              <LinearGradient
                colors={elevation.CARD_GRADIENT}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={{ padding: 20, gap: 18 }}
              >
                <RangeBarRow
                  lowLabel="Today's Low"
                  highLabel="Today's High"
                  lowValue={profile.todaysLow}
                  highValue={profile.todaysHigh}
                  currentValue={activeTimeframe.price}
                  accentColor={activeAccent}
                />

                <View
                  style={{
                    height: 1,
                    backgroundColor: STOCK_DETAILS_CONSTANTS.DIVIDER_COLOR,
                  }}
                />

                <RangeBarRow
                  lowLabel="52W Low"
                  highLabel="52W High"
                  lowValue={profile.week52Low}
                  highValue={profile.week52High}
                  currentValue={activeTimeframe.price}
                  accentColor={activeAccent}
                />
              </LinearGradient>
            </View>
          </View>
        </View>

        {/* 2 x 3 Market Stats Grid */}
        <View className="flex-row flex-wrap justify-between gap-y-2">
          {statCards.map((stat, idx) => {
            const outerRadius = 24;
            const innerRadius = 10;
            const radii = {
              borderTopLeftRadius: idx === 0 ? outerRadius : innerRadius,
              borderTopRightRadius: idx === 1 ? outerRadius : innerRadius,
              borderBottomLeftRadius: idx === 4 ? outerRadius : innerRadius,
              borderBottomRightRadius: idx === 5 ? outerRadius : innerRadius,
            };
            const innerRadii = {
              borderTopLeftRadius: radii.borderTopLeftRadius - 1,
              borderTopRightRadius: radii.borderTopRightRadius - 1,
              borderBottomLeftRadius: radii.borderBottomLeftRadius - 1,
              borderBottomRightRadius: radii.borderBottomRightRadius - 1,
            };

            return (
              <View
                key={stat.label}
                style={{
                  width: "49%",
                  borderWidth: 1,
                  borderColor: elevation.CARD_BORDER,
                  ...radii,
                }}
              >
                <View style={{ overflow: "hidden", ...innerRadii }}>
                  <LinearGradient
                    colors={elevation.CARD_GRADIENT}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={{ padding: 16, gap: 8 }}
                  >
                    <Text
                      style={{ fontFamily: "Inter_400Regular" }}
                      className="text-[12px] leading-[16px] text-[#8D929C]"
                    >
                      {stat.label}
                    </Text>
                    <NumberCounterStandardComponent
                      value={stat.value}
                      prefix={stat.prefix}
                      minimumFractionDigits={stat.decimals}
                      maximumFractionDigits={stat.decimals}
                      fontFamily="Inter_500Medium"
                      fontSize={17}
                      lineHeight={22}
                      letterSpacing={-0.2}
                      color="#FFFFFF"
                    />
                  </LinearGradient>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <SidePageHeaderStandardComponent
        title={profile.name}
        trailingActions={trailingActions}
      />

      <BottomSheetStandardComponent
        visible={isAlertSheetVisible}
        onDismiss={() => setIsAlertSheetVisible(false)}
        heightRatio={0.56}
        title={profile.name}
        subtitle={
          <View className="flex-row items-center gap-1.5">
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[12.5px] leading-[16px] text-[#8D929C]"
            >
              ₹
              {activeTimeframe.price.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Text>
            <Text
              style={{ fontFamily: "Inter_500Medium", color: activeAccent }}
              className="text-[12.5px] leading-[16px]"
            >
              {activeTimeframe.changePercent >= 0 ? "+" : ""}
              {activeTimeframe.changePercent.toFixed(2)}%
            </Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 100, gap: 20 }}
        footer={
          <Pressable
            onPress={() => {
              ApplicationHapticFeedbackService.Current.Haptic(
                ApplicationHapticFeedbackType.LIGHT
              );
              setIsAlertSheetVisible(false);
            }}
            style={{
              height: 56,
              shadowColor: "#000000",
              shadowOffset: { width: 0, height: 10 },
              shadowOpacity: 0.35,
              shadowRadius: 18,
              elevation: 10,
            }}
            className="w-full items-center justify-center rounded-full bg-white active:opacity-90"
          >
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[16px] text-black"
            >
              Create Alert
            </Text>
          </Pressable>
        }
      >
        {/* Target Price Input */}
        <View className="gap-2">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[13px] leading-[17px] text-[#8D929C]"
          >
            Target Price
          </Text>
          <View
            style={{
              height: 56,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: sheetElevation.CARD_BORDER,
              backgroundColor: sheetElevation.CONTROL_SURFACE,
              paddingHorizontal: 18,
            }}
            className="flex-row items-center gap-2"
          >
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[18px] text-[#8D929C]"
            >
              ₹
            </Text>
            <TextInput
              value={targetPriceInput}
              onChangeText={setTargetPriceInput}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor="#6B707A"
              style={{ fontFamily: "Inter_500Medium" }}
              className="flex-1 text-[18px] text-white"
            />
          </View>
        </View>

        {/* Notify Frequency */}
        <View className="gap-2">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[13px] leading-[17px] text-[#8D929C]"
          >
            Notify
          </Text>
          <SegmentedControllerStandardComponent
            options={ALERT_NOTIFY_OPTIONS}
            selectedValue={notifyFrequency}
            onValueChange={setNotifyFrequency}
            trackColor={sheetElevation.CONTROL_SURFACE}
            trackBorderColor={sheetElevation.CARD_BORDER}
          />
        </View>
      </BottomSheetStandardComponent>
    </View>
  );
}
