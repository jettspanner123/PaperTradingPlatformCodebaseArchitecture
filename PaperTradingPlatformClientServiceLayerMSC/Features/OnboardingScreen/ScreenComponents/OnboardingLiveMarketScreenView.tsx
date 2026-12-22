import React, { useCallback, useEffect } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { LinearGradient } from "expo-linear-gradient";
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

interface StockCardData {
  id: string;
  name: string;
  ticker: string;
  change: string;
  price: string;
  volume: string;
  monogram: string;
  badgeColors: readonly [string, string];
  cardGradient: readonly [string, string, string];
  accentHex: string;
  accentSoft: string;
  badgeBg: string;
  badgeBorder: string;
  points: { x: number; y: number }[];
  refY: number;
}

const STOCK_CARDS: StockCardData[] = [
  {
    id: "reliance",
    name: "Reliance Industries",
    ticker: "NSE: RELIANCE",
    change: "+1.84%",
    price: "₹2,948.50",
    volume: "4.82M",
    monogram: "R",
    badgeColors: ["#FF6B2C", "#D9381E"],
    cardGradient: ["#1B1D22", "#161B19", "#132118"],
    accentHex: "#52C46A",
    accentSoft: "#6CE084",
    badgeBg: "#1F2F24",
    badgeBorder: "rgba(98, 201, 122, 0.25)",
    refY: 36,
    points: [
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
    ],
  },
  {
    id: "tcs",
    name: "Tata Consultancy",
    ticker: "NSE: TCS",
    change: "+2.41%",
    price: "₹4,182.75",
    volume: "2.15M",
    monogram: "TCS",
    badgeColors: ["#3B82F6", "#1D4ED8"],
    cardGradient: ["#1B1D24", "#161A24", "#121C2D"],
    accentHex: "#4F8EF7",
    accentSoft: "#78ACFF",
    badgeBg: "#1B263B",
    badgeBorder: "rgba(79, 142, 247, 0.28)",
    refY: 42,
    points: [
      { x: 18, y: 92 },
      { x: 46, y: 82 },
      { x: 74, y: 60 },
      { x: 102, y: 68 },
      { x: 126, y: 48 },
      { x: 152, y: 54 },
      { x: 182, y: 32 },
      { x: 208, y: 46 },
      { x: 230, y: 26 },
      { x: 256, y: 38 },
      { x: 280, y: 22 },
      { x: 298, y: 28 },
    ],
  },
  {
    id: "hdfc",
    name: "HDFC Bank",
    ticker: "NSE: HDFCBANK",
    change: "+0.96%",
    price: "₹1,684.20",
    volume: "6.34M",
    monogram: "H",
    badgeColors: ["#A855F7", "#7E22CE"],
    cardGradient: ["#1D1B24", "#1A1723", "#1E142B"],
    accentHex: "#B57BFF",
    accentSoft: "#CA9EFF",
    badgeBg: "#261E35",
    badgeBorder: "rgba(181, 123, 255, 0.28)",
    refY: 48,
    points: [
      { x: 18, y: 76 },
      { x: 46, y: 88 },
      { x: 74, y: 70 },
      { x: 102, y: 84 },
      { x: 126, y: 58 },
      { x: 152, y: 66 },
      { x: 182, y: 44 },
      { x: 208, y: 56 },
      { x: 230, y: 62 },
      { x: 256, y: 36 },
      { x: 280, y: 48 },
      { x: 298, y: 32 },
    ],
  },
];

const CARD_COUNT = STOCK_CARDS.length;
const TIME_LABELS = ["9:30", "10:30", "11:30", "12:30", "1:30", "2:30", "3:30"];
const SWIPE_THRESHOLD = 85;
const VELOCITY_THRESHOLD = 600;
const EXIT_DISTANCE = 360;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

function StockCard({
  card,
  index,
  activeIndex,
  dragX,
  recycleProgress,
  recycleDirection,
  reducedMotion,
}: {
  card: StockCardData;
  index: number;
  activeIndex: SharedValue<number>;
  dragX: SharedValue<number>;
  recycleProgress: SharedValue<number>;
  recycleDirection: SharedValue<number>;
  reducedMotion: boolean;
}): React.JSX.Element {
  const linePath = card.points
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
    .join(" ");
  const areaPath = `${linePath} L 298 118 L 18 118 Z`;

  const cardAnimatedStyle = useAnimatedStyle(() => {
    const slot = (index - activeIndex.get() + CARD_COUNT) % CARD_COUNT;
    const absDrag = Math.abs(dragX.get());
    const progress = interpolate(
      absDrag,
      [0, EXIT_DISTANCE],
      [0, 1],
      Extrapolation.CLAMP
    );

    if (slot === 0) {
      const tx = dragX.get();
      const rotateDeg = reducedMotion ? 0 : tx / 22;
      const liftY = reducedMotion ? 0 : -Math.abs(tx) * 0.05;
      return {
        zIndex: 30,
        opacity: 1,
        transform: [
          { translateX: tx },
          { translateY: liftY },
          { rotate: `${rotateDeg}deg` },
          { scale: 1 },
        ],
      };
    }

    if (slot === 1) {
      return {
        zIndex: 20,
        opacity: interpolate(progress, [0, 1], [0.92, 1]),
        transform: [
          { translateX: 0 },
          { translateY: interpolate(progress, [0, 1], [-44, 0]) },
          { rotate: "0deg" },
          { scale: interpolate(progress, [0, 1], [0.91, 1]) },
        ],
      };
    }

    // slot === 2 (back-most card — smoothly tucks in from the side after swipe)
    const rp = recycleProgress.get();
    const dir = recycleDirection.get();
    const tuckX = reducedMotion ? 0 : interpolate(rp, [0, 1], [dir * 190, 0]);
    const tuckRotate = reducedMotion ? 0 : interpolate(rp, [0, 1], [dir * 8, 0]);
    const baseY = interpolate(rp, [0, 1], [-18, -82]);
    const baseScale = interpolate(rp, [0, 1], [0.94, 0.82]);
    const baseOpacity = interpolate(rp, [0, 1], [0.15, 0.78]);

    return {
      zIndex: 10,
      opacity: interpolate(progress, [0, 1], [baseOpacity, 0.92]),
      transform: [
        { translateX: tuckX },
        { translateY: interpolate(progress, [0, 1], [baseY, -44]) },
        { rotate: `${tuckRotate}deg` },
        { scale: interpolate(progress, [0, 1], [baseScale, 0.91]) },
      ],
    };
  }, [index, reducedMotion]);

  const badgesAnimatedStyle = useAnimatedStyle(() => {
    const slot = (index - activeIndex.get() + CARD_COUNT) % CARD_COUNT;
    const absDrag = Math.abs(dragX.get());
    const progress = interpolate(
      absDrag,
      [0, EXIT_DISTANCE],
      [0, 1],
      Extrapolation.CLAMP
    );

    if (slot === 0) {
      return {
        opacity: 1,
        transform: [{ scale: 1 }],
      };
    }

    if (slot === 1) {
      return {
        opacity: progress,
        transform: [{ scale: interpolate(progress, [0, 1], [0.85, 1]) }],
      };
    }

    return {
      opacity: 0,
      transform: [{ scale: 0.85 }],
    };
  }, [index]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          bottom: 34,
          width: 326,
        },
        cardAnimatedStyle,
      ]}
    >
      <View
        style={{
          width: 326,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: "rgba(255, 255, 255, 0.12)",
          overflow: "hidden",
        }}
      >
        <LinearGradient
          colors={card.cardGradient}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 14 }}
        >
          {/* Stock header */}
          <View className="flex-row items-center gap-3">
            <LinearGradient
              colors={card.badgeColors}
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
                className={`${card.monogram.length > 1 ? "text-[13px]" : "text-[18px]"} text-white`}
              >
                {card.monogram}
              </Text>
            </LinearGradient>

            <View>
              <Text
                style={{ fontFamily: "Inter_500Medium" }}
                className="text-[17px] text-white"
              >
                {card.name}
              </Text>
              <View className="mt-1 flex-row items-center gap-1.5">
                <Text
                  style={{ fontFamily: "Inter_400Regular" }}
                  className="text-[12px] text-[#7D828C]"
                >
                  {card.ticker}
                </Text>
                <Text
                  style={{ color: card.accentHex }}
                  className="text-[12px]"
                >
                  {card.change}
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
              style={{ fontFamily: "Inter_500Medium", color: card.accentSoft }}
              className="text-[12px]"
            >
              {card.price}
            </Text>
          </View>

          {/* Live market line chart */}
          <View className="mt-1 h-[112px] w-full">
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 304 118"
              preserveAspectRatio="none"
            >
              <Defs>
                <SvgLinearGradient
                  id={`areaFill-${card.id}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <Stop
                    offset="0%"
                    stopColor={card.accentHex}
                    stopOpacity="0.24"
                  />
                  <Stop
                    offset="100%"
                    stopColor={card.accentHex}
                    stopOpacity="0"
                  />
                </SvgLinearGradient>
              </Defs>

              <Line
                x1={10}
                y1={card.refY}
                x2={298}
                y2={card.refY}
                stroke={card.accentHex}
                strokeOpacity={0.42}
                strokeWidth={1}
                strokeDasharray="4 4"
              />

              <Path d={areaPath} fill={`url(#areaFill-${card.id})`} />

              <Path
                d={linePath}
                stroke={card.accentHex}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />

              {card.points.map((pt, idx) => (
                <Circle
                  key={idx}
                  cx={pt.x}
                  cy={pt.y}
                  r={idx === 5 || idx === 9 ? 4 : 3}
                  fill={card.accentSoft}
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

      {/* Floating tilted badges attached to this card */}
      <Animated.View
        pointerEvents="none"
        style={[{ position: "absolute", inset: 0 }, badgesAnimatedStyle]}
      >
        {/* Left floating tilted badge: Today's Volume */}
        <View
          style={{
            position: "absolute",
            left: -14,
            top: 98,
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
            {card.volume}
          </Text>
        </View>

        {/* Right floating tilted badge: Live Price (NSE) */}
        <View
          style={{
            position: "absolute",
            right: -12,
            bottom: -10,
            transform: [{ rotate: "-6deg" }],
            backgroundColor: card.badgeBg,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: card.badgeBorder,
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
                stroke={card.accentSoft}
                strokeWidth={1.6}
              />
              <Circle cx={8} cy={8} r={2} fill={card.accentSoft} />
            </Svg>
            <Text
              style={{ fontFamily: "Inter_400Regular", color: card.accentSoft }}
              className="text-[11px]"
            >
              Live Price (NSE)
            </Text>
          </View>
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="mt-1 text-[22px] text-white tracking-tight"
          >
            {card.price}
          </Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

export interface OnboardingLiveMarketScreenViewProps {
  isExiting?: boolean;
}

export default function OnboardingLiveMarketScreenView({
  isExiting = false,
}: OnboardingLiveMarketScreenViewProps): React.JSX.Element {
  const { width } = useWindowDimensions();
  const activeIndex = useSharedValue(0);
  const dragX = useSharedValue(0);
  const recycleProgress = useSharedValue(1);
  const recycleDirection = useSharedValue(1);
  const reducedMotion = useReducedMotion();

  const slideOffset = width * 0.45;
  const deckOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const deckX = useSharedValue(reducedMotion ? 0 : slideOffset);

  useEffect(() => {
    if (reducedMotion) return;

    if (isExiting) {
      deckOpacity.set(withTiming(0, { duration: 380, easing: EASE_OUT }));
      deckX.set(withTiming(slideOffset, { duration: 420, easing: EASE_OUT }));
      return;
    }

    deckOpacity.set(withTiming(1, { duration: 620, easing: EASE_OUT }));
    deckX.set(withTiming(0, { duration: 680, easing: EASE_OUT }));
  }, [isExiting, reducedMotion, slideOffset, deckOpacity, deckX]);

  const deckContainerStyle = useAnimatedStyle(() => ({
    opacity: deckOpacity.get(),
    transform: [{ translateX: deckX.get() }],
  }));

  const triggerHaptic = useCallback(() => {
    ApplicationHapticFeedbackService.Current.Haptic(
      ApplicationHapticFeedbackType.LIGHT
    );
  }, []);

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      dragX.set(e.translationX);
    })
    .onEnd((e) => {
      const shouldCommit =
        Math.abs(e.translationX) > SWIPE_THRESHOLD ||
        Math.abs(e.velocityX) > VELOCITY_THRESHOLD;

      if (shouldCommit) {
        const direction = e.translationX >= 0 ? 1 : -1;
        scheduleOnRN(triggerHaptic);
        dragX.set(
          withTiming(
            direction * EXIT_DISTANCE,
            { duration: reducedMotion ? 0 : 170, easing: EASE_OUT },
            (finished) => {
              if (finished) {
                recycleDirection.set(direction);
                recycleProgress.set(0);
                activeIndex.set((activeIndex.get() + 1) % CARD_COUNT);
                dragX.set(0);
                recycleProgress.set(
                  withTiming(1, {
                    duration: reducedMotion ? 0 : 340,
                    easing: EASE_OUT,
                  })
                );
              }
            }
          )
        );
      } else {
        dragX.set(
          withSpring(0, {
            duration: reducedMotion ? 0 : 360,
            dampingRatio: 0.8,
            velocity: e.velocityX,
          })
        );
      }
    });

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={deckContainerStyle}
        className="relative h-[380px] w-[348px] items-center justify-end"
      >
        {STOCK_CARDS.map((card, index) => (
          <StockCard
            key={card.id}
            card={card}
            index={index}
            activeIndex={activeIndex}
            dragX={dragX}
            recycleProgress={recycleProgress}
            recycleDirection={recycleDirection}
            reducedMotion={Boolean(reducedMotion)}
          />
        ))}
      </Animated.View>
    </GestureDetector>
  );
}
