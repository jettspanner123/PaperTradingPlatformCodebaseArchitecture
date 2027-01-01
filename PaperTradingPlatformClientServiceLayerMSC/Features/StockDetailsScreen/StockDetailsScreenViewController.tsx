import React, { useEffect, useMemo, useRef, useState } from "react";
import { LayoutChangeEvent, Pressable, ScrollView, StyleProp, Text, View, ViewStyle } from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import MaskedView from "@react-native-masked-view/masked-view";
import { BlurView } from "expo-blur";
import Animated, {
  Easing,
  Extrapolation,
  FadeInDown,
  FadeOutUp,
  LinearTransition,
  SharedValue,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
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
import ActionButtonStandardComponent from "../../GlobalComponents/ActionButtonStandardComponent";
import BottomSheetStandardComponent from "../../GlobalComponents/BottomSheetStandardComponent";
import NumberCounterStandardComponent from "../../GlobalComponents/NumberCounterStandardComponent";
import SegmentedControllerStandardComponent, {
  SegmentedControlOption,
} from "../../GlobalComponents/SegmentedControllerStandardComponent";
import SidePageHeaderStandardComponent, {
  SidePageHeaderActionItem,
} from "../../GlobalComponents/SidePageHeaderStandardComponent";
import TextFieldStandardComponent from "../../GlobalComponents/TextFieldStandardComponent";
import { RootStackParamList } from "../../GlobalConfigurations/ApplicationNavigationStackConfiguration";
import {
  SurfaceElevationProvider,
  useSurfaceElevation,
} from "../../GlobalConfigurations/ApplicationSurfaceElevationContext";
import ApplicationZIndexConstants from "../../GlobalConstants/ApplicationZIndexConstants";
import {
  FormValidationRules,
  useFormValidation,
} from "../../GlobalHelpers/ApplicationFormValidationHelper";
import { StockPriceAlert } from "../../GlobalInterfaces/StockPriceAlert";
import ApplicationHapticFeedbackService, {
  ApplicationHapticFeedbackType,
} from "../../GlobalServices/ApplicationHapticFeedbackService";
import ApplicationToastService from "../../GlobalServices/ApplicationToastService";
import {
  selectAlertsForTicker,
  useApplicationPriceAlertStore,
} from "../../GlobalStateStores/ApplicationPriceAlertStore";
import { AlertNotifyFrequency } from "../../GlobalTypes/AlertNotifyFrequency";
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

const TypedMaskedView = MaskedView as unknown as React.ComponentType<{
  pointerEvents?: "none" | "box-none" | "box-only" | "auto";
  style?: StyleProp<ViewStyle>;
  maskElement: React.ReactElement;
  children?: React.ReactNode;
}>;

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const STOCK_DETAIL_EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
const ENTRANCE_DELAY_MS = 450;
const ENTRANCE_DURATION_MS = 850;

function computePolylineLength(points: { x: number; y: number }[]): number {
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    length += Math.hypot(dx, dy);
  }
  return Math.max(length + 8, 1);
}

function AnimatedChartDot({
  cx,
  cy,
  targetRadius,
  fill,
  threshold,
  progress,
}: {
  cx: number;
  cy: number;
  targetRadius: number;
  fill: string;
  threshold: number;
  progress: SharedValue<number>;
}): React.JSX.Element {
  const animatedProps = useAnimatedProps(() => {
    const start = Math.max(0, threshold * 0.82);
    const end = Math.min(1, start + 0.18);
    const radius = interpolate(
      progress.get(),
      [start, end],
      [0, targetRadius],
      Extrapolation.CLAMP
    );
    return { r: radius };
  }, [threshold, targetRadius]);

  return <AnimatedCircle cx={cx} cy={cy} fill={fill} animatedProps={animatedProps} />;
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
  const reducedMotion = useReducedMotion();
  const hasMountedOnce = useRef(false);
  const pathProgress = useSharedValue(reducedMotion ? 1 : 0);

  const accent = isPositive
    ? STOCK_DETAILS_CONSTANTS.POSITIVE_ACCENT
    : STOCK_DETAILS_CONSTANTS.NEGATIVE_ACCENT;
  const accentSoft = isPositive
    ? STOCK_DETAILS_CONSTANTS.POSITIVE_SOFT
    : STOCK_DETAILS_CONSTANTS.NEGATIVE_SOFT;

  const firstX = points[0]?.x ?? 8;
  const lastX = points[points.length - 1]?.x ?? 312;
  const linePath = useMemo(
    () =>
      points
        .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
        .join(" "),
    [points]
  );
  const areaPath = `${linePath} L ${lastX} 120 L ${firstX} 120 Z`;
  const totalLength = useMemo(() => computePolylineLength(points), [points]);

  useEffect(() => {
    if (reducedMotion) {
      pathProgress.set(1);
      return;
    }
    const isInitialMount = !hasMountedOnce.current;
    hasMountedOnce.current = true;
    pathProgress.set(0);
    const timing = withTiming(1, {
      duration: isInitialMount ? ENTRANCE_DURATION_MS : 650,
      easing: STOCK_DETAIL_EASE_OUT,
    });
    pathProgress.set(
      isInitialMount ? withDelay(ENTRANCE_DELAY_MS, timing) : timing
    );
  }, [id, reducedMotion, pathProgress]);

  const lineAnimatedProps = useAnimatedProps(
    () => ({
      strokeDashoffset: totalLength * (1 - pathProgress.get()),
    }),
    [totalLength]
  );

  const areaAnimatedProps = useAnimatedProps(() => ({
    fillOpacity: interpolate(
      pathProgress.get(),
      [0.2, 1],
      [0, 1],
      Extrapolation.CLAMP
    ),
  }));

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

        <AnimatedPath
          d={areaPath}
          fill={`url(#detailArea-${id})`}
          animatedProps={areaAnimatedProps}
        />

        <AnimatedPath
          d={linePath}
          stroke={accent}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray={totalLength}
          animatedProps={lineAnimatedProps}
        />

        {points.map((pt, idx) => (
          <AnimatedChartDot
            key={idx}
            cx={pt.x}
            cy={pt.y}
            targetRadius={idx === points.length - 1 ? 3.8 : 2.4}
            fill={accentSoft}
            threshold={idx / Math.max(points.length - 1, 1)}
            progress={pathProgress}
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
  const reducedMotion = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const span = Math.max(highValue - lowValue, 0.01);
  const targetProgress = Math.max(
    0.04,
    Math.min(0.96, (currentValue - lowValue) / span)
  );
  const barProgress = useSharedValue(reducedMotion ? targetProgress : 0);

  useEffect(() => {
    if (reducedMotion) {
      barProgress.set(targetProgress);
      return;
    }
    barProgress.set(
      withDelay(
        ENTRANCE_DELAY_MS,
        withTiming(targetProgress, {
          duration: ENTRANCE_DURATION_MS,
          easing: STOCK_DETAIL_EASE_OUT,
        })
      )
    );
  }, [targetProgress, reducedMotion, barProgress]);

  const fillAnimatedStyle = useAnimatedStyle(() => ({
    width: trackWidth > 0 ? barProgress.get() * trackWidth : 0,
  }), [trackWidth]);

  const dotAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: trackWidth > 0 ? barProgress.get() * trackWidth - 6 : -6,
      },
    ],
    opacity: trackWidth > 0 ? 1 : 0,
  }), [trackWidth]);

  const handleTrackLayout = (event: LayoutChangeEvent): void => {
    const measuredWidth = event.nativeEvent.layout.width;
    if (measuredWidth > 0 && measuredWidth !== trackWidth) {
      setTrackWidth(measuredWidth);
    }
  };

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
          <Text
            style={{
              fontFamily: "Inter_500Medium",
              fontSize: 15,
              lineHeight: 20,
              color: "#FFFFFF",
              fontVariant: ["tabular-nums"],
            }}
          >
            ₹
            {lowValue.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>

        <View className="items-end gap-0.5">
          <Text
            style={{ fontFamily: "Inter_400Regular" }}
            className="text-[12px] leading-[16px] text-[#8D929C]"
          >
            {highLabel}
          </Text>
          <Text
            style={{
              fontFamily: "Inter_500Medium",
              fontSize: 15,
              lineHeight: 20,
              color: "#FFFFFF",
              fontVariant: ["tabular-nums"],
            }}
          >
            ₹
            {highValue.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>
      </View>

      <View
        onLayout={handleTrackLayout}
        className="relative h-4 justify-center"
      >
        <View
          style={{
            height: 5,
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            overflow: "hidden",
          }}
        >
          <Animated.View
            style={[
              {
                height: "100%",
                borderRadius: 999,
                backgroundColor: accentColor,
              },
              fillAnimatedStyle,
            ]}
          />
        </View>

        <Animated.View
          style={[
            {
              position: "absolute",
              left: 0,
              width: 12,
              height: 12,
              borderRadius: 999,
              backgroundColor: "#FFFFFF",
              borderWidth: 2,
              borderColor: accentColor,
            },
            dotAnimatedStyle,
          ]}
        />
      </View>
    </View>
  );
}

const ALERT_NOTIFY_OPTIONS: readonly SegmentedControlOption<AlertNotifyFrequency>[] =
  [
    { value: "every_time", label: "Every time" },
    { value: "once", label: "Once" },
  ];

function ModifyAlertIcon({
  color,
  size = 16,
}: {
  color: string;
  size?: number;
}): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function DeleteAlertIcon({
  color,
  size = 16,
}: {
  color: string;
  size?: number;
}): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function EditPriceAlertBottomSheet({
  alert,
  onDismiss,
  onSave,
  stockName,
  currentPrice,
  changePercent,
  accentColor,
}: {
  alert: StockPriceAlert | null;
  onDismiss: () => void;
  onSave: (
    alert: StockPriceAlert,
    targetPrice: number,
    frequency: AlertNotifyFrequency
  ) => void;
  stockName: string;
  currentPrice: number;
  changePercent: number;
  accentColor: string;
}): React.JSX.Element {
  const { nextSurface: sheetElevation } = useSurfaceElevation();
  const [targetPriceInput, setTargetPriceInput] = useState("");
  const [notifyFrequency, setNotifyFrequency] =
    useState<AlertNotifyFrequency>("every_time");

  const alertValidationSchema = useMemo(
    () => ({
      targetPrice: [
        FormValidationRules.required<{ targetPrice: string }, "targetPrice">(
          "Enter a target price"
        ),
        FormValidationRules.positiveNumber<
          { targetPrice: string },
          "targetPrice"
        >("Target price must be greater than ₹0"),
        FormValidationRules.notEqualNumber<
          { targetPrice: string },
          "targetPrice"
        >(currentPrice, "Target price must differ from current price"),
      ],
    }),
    [currentPrice]
  );

  const {
    errors: editErrors,
    firstError: editFirstError,
    validationTriggerCount: editValidationTriggerCount,
    validateForm: validateEditForm,
    clearFieldError: clearEditFieldError,
    clearAllErrors: clearAllEditErrors,
  } = useFormValidation<{ targetPrice: string }>(alertValidationSchema);

  useEffect(() => {
    if (alert) {
      setTargetPriceInput(alert.targetPrice.toFixed(2));
      setNotifyFrequency(alert.frequency);
      clearAllEditErrors();
    }
  }, [alert, clearAllEditErrors]);

  const handleSaveChanges = (): void => {
    if (!alert) {
      return;
    }
    const isValid = validateEditForm({ targetPrice: targetPriceInput });
    if (!isValid) {
      return;
    }
    const parsedTargetPrice = Number.parseFloat(targetPriceInput.trim());
    clearAllEditErrors();
    onSave(alert, parsedTargetPrice, notifyFrequency);
  };

  return (
    <BottomSheetStandardComponent
      visible={Boolean(alert)}
      onDismiss={() => {
        clearAllEditErrors();
        onDismiss();
      }}
      heightRatio={0.56}
      title={`Edit ${stockName}`}
      subtitle={
        <View className="flex-row items-center gap-1.5">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[12.5px] leading-[16px] text-[#8D929C]"
          >
            ₹
            {currentPrice.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
          <Text
            style={{ fontFamily: "Inter_500Medium", color: accentColor }}
            className="text-[12.5px] leading-[16px]"
          >
            {changePercent >= 0 ? "+" : ""}
            {changePercent.toFixed(2)}%
          </Text>
        </View>
      }
      contentContainerStyle={{ paddingBottom: 100, gap: 20 }}
      footer={
        <ActionButtonStandardComponent
          label="Save Changes"
          onPress={handleSaveChanges}
          errorText={editFirstError}
          errorTriggerCount={editValidationTriggerCount}
          backgroundColor="#26A165"
          textColor="#FFFFFF"
          errorTextColor="#FFFFFF"
          textStyle={{ fontWeight: "600" }}
        />
      }
    >
      <TextFieldStandardComponent
        label="Target Price"
        prefix="₹"
        value={targetPriceInput}
        onChangeText={(text) => {
          setTargetPriceInput(text);
          clearEditFieldError("targetPrice");
        }}
        errorText={editErrors.targetPrice}
        showErrorMessage={false}
        keyboardType="decimal-pad"
        placeholder="0.00"
        elevationSurface={sheetElevation}
      />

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
  );
}

function PriceAlertBottomSheet({
  visible,
  onDismiss,
  alerts,
  onAlertCreated,
  onAlertUpdated,
  onAlertDeleted,
  stockName,
  currentPrice,
  changePercent,
  accentColor,
}: {
  visible: boolean;
  onDismiss: () => void;
  alerts: readonly StockPriceAlert[];
  onAlertCreated: (targetPrice: number, frequency: AlertNotifyFrequency) => void;
  onAlertUpdated: (
    alert: StockPriceAlert,
    targetPrice: number,
    frequency: AlertNotifyFrequency
  ) => void;
  onAlertDeleted: (alert: StockPriceAlert) => void;
  stockName: string;
  currentPrice: number;
  changePercent: number;
  accentColor: string;
}): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const { nextSurface: sheetElevation } = useSurfaceElevation();
  const [targetPriceInput, setTargetPriceInput] = useState("");
  const [notifyFrequency, setNotifyFrequency] =
    useState<AlertNotifyFrequency>("every_time");
  const [editingAlert, setEditingAlert] = useState<StockPriceAlert | null>(
    null
  );

  const alertValidationSchema = useMemo(
    () => ({
      targetPrice: [
        FormValidationRules.required<{ targetPrice: string }, "targetPrice">(
          "Enter a target price"
        ),
        FormValidationRules.positiveNumber<
          { targetPrice: string },
          "targetPrice"
        >("Target price must be greater than ₹0"),
        FormValidationRules.notEqualNumber<
          { targetPrice: string },
          "targetPrice"
        >(currentPrice, "Target price must differ from current price"),
      ],
    }),
    [currentPrice]
  );

  const {
    errors: alertErrors,
    firstError: alertFirstError,
    validationTriggerCount: alertValidationTriggerCount,
    validateForm: validateAlertForm,
    clearFieldError: clearAlertFieldError,
    clearAllErrors: clearAllAlertErrors,
  } = useFormValidation<{ targetPrice: string }>(alertValidationSchema);

  useEffect(() => {
    if (visible) {
      clearAllAlertErrors();
      setTargetPriceInput(currentPrice.toFixed(2));
    }
  }, [visible, currentPrice, clearAllAlertErrors]);

  const handleCreateAlert = (): void => {
    const isValid = validateAlertForm({ targetPrice: targetPriceInput });
    if (!isValid) {
      return;
    }
    const parsedTargetPrice = Number.parseFloat(targetPriceInput.trim());
    clearAllAlertErrors();
    onDismiss();
    onAlertCreated(parsedTargetPrice, notifyFrequency);
  };

  return (
    <BottomSheetStandardComponent
      visible={visible}
      onDismiss={() => {
        setEditingAlert(null);
        clearAllAlertErrors();
        onDismiss();
      }}
      heightRatio={alerts.length > 0 ? 0.78 : 0.56}
      title={stockName}
      subtitle={
        <View className="flex-row items-center gap-1.5">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[12.5px] leading-[16px] text-[#8D929C]"
          >
            ₹
            {currentPrice.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
          <Text
            style={{ fontFamily: "Inter_500Medium", color: accentColor }}
            className="text-[12.5px] leading-[16px]"
          >
            {changePercent >= 0 ? "+" : ""}
            {changePercent.toFixed(2)}%
          </Text>
        </View>
      }
      contentContainerStyle={{ paddingBottom: 100, gap: 20 }}
      footer={
        <ActionButtonStandardComponent
          label="Create Alert"
          onPress={handleCreateAlert}
          errorText={alertFirstError}
          errorTriggerCount={alertValidationTriggerCount}
          backgroundColor="#26A165"
          textColor="#FFFFFF"
          errorTextColor="#FFFFFF"
          textStyle={{ fontWeight: "600" }}
        />
      }
    >
      <TextFieldStandardComponent
        label="Target Price"
        prefix="₹"
        value={targetPriceInput}
        onChangeText={(text) => {
          setTargetPriceInput(text);
          clearAlertFieldError("targetPrice");
        }}
        errorText={alertErrors.targetPrice}
        showErrorMessage={false}
        keyboardType="decimal-pad"
        placeholder="0.00"
        elevationSurface={sheetElevation}
      />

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

      {alerts.length > 0 && (
        <Animated.View
          entering={
            reducedMotion ? undefined : FadeInDown.duration(220)
          }
          exiting={reducedMotion ? undefined : FadeOutUp.duration(180)}
          layout={
            reducedMotion
              ? undefined
              : LinearTransition.springify().damping(22).stiffness(240)
          }
          className="mt-2 gap-3"
        >
          <View className="flex-row items-center justify-between">
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[18px] leading-[22px] text-white"
            >
              Active Alerts
            </Text>
            <Text
              style={{ fontFamily: "Inter_400Regular" }}
              className="text-[12.5px] leading-[16px] text-[#8D929C]"
            >
              {alerts.length} {alerts.length === 1 ? "set" : "set"}
            </Text>
          </View>

          <View
            style={{
              borderRadius: 20,
              borderWidth: 1,
              borderColor: sheetElevation.CARD_BORDER,
              overflow: "hidden",
            }}
          >
            <LinearGradient
              colors={sheetElevation.CARD_GRADIENT}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {alerts.map((alertItem, index) => {
                const formattedPrice = alertItem.targetPrice.toLocaleString(
                  "en-IN",
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }
                );
                const frequencyLabel =
                  alertItem.frequency === "every_time"
                    ? "Every time"
                    : "Once";

                return (
                  <Animated.View
                    key={alertItem.id}
                    entering={
                      reducedMotion ? undefined : FadeInDown.duration(200)
                    }
                    exiting={
                      reducedMotion ? undefined : FadeOutUp.duration(160)
                    }
                    layout={
                      reducedMotion
                        ? undefined
                        : LinearTransition.springify().damping(22).stiffness(240)
                    }
                    style={{
                      borderTopWidth: index === 0 ? 0 : 1,
                      borderTopColor: "rgba(255, 255, 255, 0.08)",
                    }}
                    className="flex-row items-center justify-between px-4 py-3.5"
                  >
                    <View className="flex-1 pr-3">
                      <Text
                        style={{ fontFamily: "Inter_500Medium" }}
                        className="text-[16px] leading-[21px] text-white"
                      >
                        ₹{formattedPrice}
                      </Text>
                      <Text
                        style={{ fontFamily: "Inter_400Regular" }}
                        className="mt-0.5 text-[12.5px] leading-[16px] text-[#8D929C]"
                      >
                        {frequencyLabel}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-2">
                      <Pressable
                        onPress={() => {
                          ApplicationHapticFeedbackService.Current.Haptic(
                            ApplicationHapticFeedbackType.LIGHT
                          );
                          setEditingAlert(alertItem);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`Modify alert for ₹${formattedPrice}`}
                        style={{
                          height: 36,
                          width: 36,
                          borderRadius: 999,
                          borderWidth: 1,
                          borderColor: sheetElevation.CARD_BORDER,
                          backgroundColor: sheetElevation.CONTROL_SURFACE,
                        }}
                        className="items-center justify-center active:opacity-80"
                      >
                        <ModifyAlertIcon color="#FFFFFF" size={15} />
                      </Pressable>

                      <Pressable
                        onPress={() => {
                          onAlertDeleted(alertItem);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`Delete alert for ₹${formattedPrice}`}
                        style={{
                          height: 36,
                          width: 36,
                          borderRadius: 999,
                          borderWidth: 1,
                          borderColor: "rgba(239, 68, 68, 0.35)",
                          backgroundColor: "rgba(239, 68, 68, 0.14)",
                        }}
                        className="items-center justify-center active:opacity-80"
                      >
                        <DeleteAlertIcon color="#F87171" size={15} />
                      </Pressable>
                    </View>
                  </Animated.View>
                );
              })}
            </LinearGradient>
          </View>
        </Animated.View>
      )}

      <SurfaceElevationProvider stepUp>
        <EditPriceAlertBottomSheet
          alert={editingAlert}
          onDismiss={() => setEditingAlert(null)}
          onSave={(alertToSave, targetPrice, frequency) => {
            onAlertUpdated(alertToSave, targetPrice, frequency);
            setEditingAlert(null);
          }}
          stockName={stockName}
          currentPrice={currentPrice}
          changePercent={changePercent}
          accentColor={accentColor}
        />
      </SurfaceElevationProvider>
    </BottomSheetStandardComponent>
  );
}

/**
 * Screen for viewing an individual stock's details, performance ranges, and market stats.
 */
export default function StockDetailsScreenViewController(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const route = useRoute<RouteProp<RootStackParamList, "StockDetailsScreen">>();
  const { surface: elevation } = useSurfaceElevation();
  const [selectedTimeframe, setSelectedTimeframe] =
    useState<StockTimeframeKey>("1D");
  const [isAlertSheetVisible, setIsAlertSheetVisible] = useState(false);

  const profile = useMemo(
    () =>
      getStockDetailsProfile(route.params.stockName, route.params.ticker),
    [route.params.stockName, route.params.ticker]
  );

  const alerts = useApplicationPriceAlertStore(
    selectAlertsForTicker(profile.ticker)
  );
  const createAlert = useApplicationPriceAlertStore(
    (state) => state.createAlert
  );
  const updateAlert = useApplicationPriceAlertStore(
    (state) => state.updateAlert
  );
  const deleteAlert = useApplicationPriceAlertStore(
    (state) => state.deleteAlert
  );
  const hasActiveAlert = alerts.length > 0;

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
        badgeDot: hasActiveAlert,
        badgeColor: "#26A165",
        onPress: () => {
          setIsAlertSheetVisible(true);
        },
      },
    ],
    [hasActiveAlert]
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
          paddingBottom: insets.bottom + 104,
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
            animateOnMount
            animationDelayMs={ENTRANCE_DELAY_MS}
            animationDurationMs={ENTRANCE_DURATION_MS}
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
              animateOnMount
              animationDelayMs={ENTRANCE_DELAY_MS}
              animationDurationMs={ENTRANCE_DURATION_MS}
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
              animateOnMount
              animationDelayMs={ENTRANCE_DELAY_MS}
              animationDurationMs={ENTRANCE_DURATION_MS}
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
                  accentColor="#A1A1AA"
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
                  accentColor="#A1A1AA"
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
                    <Text
                      style={{
                        fontFamily: "Inter_500Medium",
                        fontSize: 17,
                        lineHeight: 22,
                        letterSpacing: -0.2,
                        color: "#FFFFFF",
                        fontVariant: ["tabular-nums"],
                      }}
                    >
                      {stat.prefix}
                      {stat.value.toLocaleString("en-IN", {
                        minimumFractionDigits: stat.decimals,
                        maximumFractionDigits: stat.decimals,
                      })}
                    </Text>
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

      {/* Bottom progressive blur + dark gradient underlay */}
      <TypedMaskedView
        pointerEvents="none"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: insets.bottom + 108,
          zIndex: ApplicationZIndexConstants.NAVIGATION_BAR_UNDERLAY_INDEX,
        }}
        maskElement={
          <LinearGradient
            colors={["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0.78)", "#000000"]}
            locations={[0, 0.45, 1]}
            style={{ flex: 1 }}
          />
        }
      >
        <BlurView intensity={45} tint="dark" style={{ flex: 1 }} />
      </TypedMaskedView>

      <LinearGradient
        pointerEvents="none"
        colors={[
          elevation.TOP_GRADIENT_COLORS[2],
          elevation.TOP_GRADIENT_COLORS[1],
          elevation.TOP_GRADIENT_COLORS[0],
        ]}
        locations={[0, 0.45, 1]}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: insets.bottom + 108,
          zIndex: ApplicationZIndexConstants.NAVIGATION_BAR_UNDERLAY_INDEX,
        }}
      />

      {/* 50:50 Sell & Buy Floating Action Buttons */}
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          left: 16,
          right: 16,
          bottom: insets.bottom + 8,
          height: 56,
          zIndex: ApplicationZIndexConstants.NAVIGATION_BAR_INDEX,
        }}
        className="flex-row items-center gap-2"
      >
        <Pressable
          onPress={() => {}}
          style={{
            flex: 1,
            height: 56,
            backgroundColor: "#EF4444",
            borderRadius: 999,
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.35,
            shadowRadius: 18,
            elevation: 10,
          }}
          className="items-center justify-center active:opacity-90"
        >
          <Text
            style={{ fontFamily: "Inter_500Medium", fontWeight: "600" }}
            className="text-[16px] text-white"
          >
            Sell
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {}}
          style={{
            flex: 1,
            height: 56,
            backgroundColor: "#26A165",
            borderRadius: 999,
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.35,
            shadowRadius: 18,
            elevation: 10,
          }}
          className="items-center justify-center active:opacity-90"
        >
          <Text
            style={{ fontFamily: "Inter_500Medium", fontWeight: "600" }}
            className="text-[16px] text-white"
          >
            Buy
          </Text>
        </Pressable>
      </View>

      <PriceAlertBottomSheet
        visible={isAlertSheetVisible}
        onDismiss={() => setIsAlertSheetVisible(false)}
        alerts={alerts}
        onAlertCreated={(targetPrice, frequency) => {
          createAlert({
            ticker: profile.ticker,
            stockName: profile.name,
            targetPrice,
            frequency,
          });
          const formattedPrice = targetPrice.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });
          ApplicationToastService.Current.ShowSuccess(
            `Alert set for ₹${formattedPrice}`
          );
        }}
        onAlertUpdated={(alertToUpdate, targetPrice, frequency) => {
          updateAlert({
            ticker: profile.ticker,
            id: alertToUpdate.id,
            targetPrice,
            frequency,
          });
          const formattedPrice = targetPrice.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });
          ApplicationToastService.Current.ShowSuccess(
            `Alert updated to ₹${formattedPrice}`
          );
        }}
        onAlertDeleted={(alertToDelete) => {
          deleteAlert(profile.ticker, alertToDelete.id);
          ApplicationToastService.Current.ShowMessage("Alert deleted");
        }}
        stockName={profile.name}
        currentPrice={activeTimeframe.price}
        changePercent={activeTimeframe.changePercent}
        accentColor={activeAccent}
      />
    </View>
  );
}
