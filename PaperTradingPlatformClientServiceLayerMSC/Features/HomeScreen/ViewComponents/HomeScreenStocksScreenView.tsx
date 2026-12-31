import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Keyboard,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleProp,
  Text,
  TextInput,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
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
import { RootStackParamList } from "../../../GlobalConfigurations/ApplicationNavigationStackConfiguration";
import { useSurfaceElevation } from "../../../GlobalConfigurations/ApplicationSurfaceElevationContext";
import BottomSheetStandardComponent from "../../../GlobalComponents/BottomSheetStandardComponent";
import SegmentedControllerStandardComponent, {
  SegmentedControlOption,
} from "../../../GlobalComponents/SegmentedControllerStandardComponent";

interface MarketIndexItem {
  name: string;
  value: string;
  change: string;
  isPositive: boolean;
}

interface PopularStockItem {
  id: string;
  ticker: string;
  name: string;
  monogram: string;
  badgeColors: readonly [string, string];
  price: string;
  change: string;
  isPositive: boolean;
  points: { x: number; y: number }[];
  refY: number;
}

interface MostBoughtItem {
  monogram: string;
  badgeColors: readonly [string, string];
  ticker: string;
  name: string;
  buys: string;
  price: string;
  change: string;
  isPositive: boolean;
}

interface MoverItem {
  ticker: string;
  name: string;
  price: string;
  change: string;
  isPositive: boolean;
}

type SectorFilter =
  | "all"
  | "tech"
  | "finance"
  | "consumer"
  | "energy"
  | "auto"
  | "pharma"
  | "metals";

interface AllStockItem {
  monogram: string;
  badgeColors: readonly [string, string];
  ticker: string;
  name: string;
  price: string;
  change: string;
  isPositive: boolean;
  sector: Exclude<SectorFilter, "all">;
}

const CARD_BORDER = "rgba(255, 255, 255, 0.12)";
const DIVIDER_COLOR = "rgba(255, 255, 255, 0.08)";

const NEUTRAL_GRADIENT = ["#18181B", "#151518", "#121214"] as const;
const POSITIVE_GRADIENT = ["#1B1D22", "#161B19", "#132118"] as const;
const NEGATIVE_GRADIENT = ["#1D1B1C", "#1A1617", "#241416"] as const;

const POSITIVE_ACCENT = "#52C46A";
const POSITIVE_SOFT = "#6CE084";
const NEGATIVE_ACCENT = "#FF6B6B";
const NEGATIVE_SOFT = "#FF8A8A";

const PORTFOLIO_SUMMARY = {
  totalValue: "₹1,14,820.50",
  pnlAmount: "+₹14,820.50",
  pnlPercent: "+14.82%",
  isPositive: true,
  investedValue: "₹82,450.00",
  availableCash: "₹32,370.50",
  refY: 36,
  points: [
    { x: 6, y: 52 },
    { x: 40, y: 46 },
    { x: 74, y: 50 },
    { x: 108, y: 36 },
    { x: 142, y: 39 },
    { x: 176, y: 26 },
    { x: 210, y: 28 },
    { x: 244, y: 16 },
    { x: 274, y: 12 },
  ],
};

const MARKET_INDICES: MarketIndexItem[] = [
  { name: "NIFTY 50", value: "24,380.45", change: "+0.84%", isPositive: true },
  { name: "SENSEX", value: "80,142.10", change: "+1.12%", isPositive: true },
  { name: "BANK NIFTY", value: "52,190.55", change: "-0.22%", isPositive: false },
];

const POPULAR_STOCKS: PopularStockItem[] = [
  {
    id: "reliance",
    ticker: "RELIANCE",
    name: "Reliance Ind.",
    monogram: "R",
    badgeColors: ["#FF6B2C", "#D9381E"],
    price: "₹2,948.50",
    change: "+1.84%",
    isPositive: true,
    refY: 14,
    points: [
      { x: 4, y: 34 },
      { x: 24, y: 26 },
      { x: 44, y: 36 },
      { x: 64, y: 22 },
      { x: 84, y: 24 },
      { x: 104, y: 12 },
      { x: 124, y: 14 },
    ],
  },
  {
    id: "tcs",
    ticker: "TCS",
    name: "Tata Consultancy",
    monogram: "TCS",
    badgeColors: ["#3B82F6", "#1D4ED8"],
    price: "₹4,182.75",
    change: "+2.41%",
    isPositive: true,
    refY: 12,
    points: [
      { x: 4, y: 36 },
      { x: 24, y: 30 },
      { x: 44, y: 24 },
      { x: 64, y: 26 },
      { x: 84, y: 16 },
      { x: 104, y: 14 },
      { x: 124, y: 8 },
    ],
  },
  {
    id: "infy",
    ticker: "INFY",
    name: "Infosys Ltd.",
    monogram: "IN",
    badgeColors: ["#06B6D4", "#0284C7"],
    price: "₹1,894.30",
    change: "+1.62%",
    isPositive: true,
    refY: 16,
    points: [
      { x: 4, y: 34 },
      { x: 24, y: 35 },
      { x: 44, y: 26 },
      { x: 64, y: 22 },
      { x: 84, y: 20 },
      { x: 104, y: 15 },
      { x: 124, y: 12 },
    ],
  },
  {
    id: "tatamotors",
    ticker: "TATAMOTORS",
    name: "Tata Motors",
    monogram: "TM",
    badgeColors: ["#EF4444", "#B91C1C"],
    price: "₹942.18",
    change: "-1.35%",
    isPositive: false,
    refY: 22,
    points: [
      { x: 4, y: 10 },
      { x: 24, y: 14 },
      { x: 44, y: 12 },
      { x: 64, y: 22 },
      { x: 84, y: 26 },
      { x: 104, y: 32 },
      { x: 124, y: 36 },
    ],
  },
];

const MOST_BOUGHT: MostBoughtItem[] = [
  {
    monogram: "R",
    badgeColors: ["#FF6B2C", "#D9381E"],
    ticker: "RELIANCE",
    name: "Reliance Ind.",
    buys: "18.4k buys",
    price: "₹2,948.50",
    change: "+1.84%",
    isPositive: true,
  },
  {
    monogram: "TCS",
    badgeColors: ["#3B82F6", "#1D4ED8"],
    ticker: "TCS",
    name: "Tata Consultancy",
    buys: "14.1k buys",
    price: "₹4,182.75",
    change: "+2.41%",
    isPositive: true,
  },
  {
    monogram: "TM",
    badgeColors: ["#EF4444", "#B91C1C"],
    ticker: "TATAMOTORS",
    name: "Tata Motors",
    buys: "11.9k buys",
    price: "₹942.18",
    change: "-1.35%",
    isPositive: false,
  },
  {
    monogram: "H",
    badgeColors: ["#A855F7", "#7E22CE"],
    ticker: "HDFCBANK",
    name: "HDFC Bank",
    buys: "9.6k buys",
    price: "₹1,684.20",
    change: "+0.96%",
    isPositive: true,
  },
];

type MoverTab = "gainers" | "losers";

const MOVER_OPTIONS: readonly SegmentedControlOption<MoverTab>[] = [
  { value: "gainers", label: "Gainers" },
  { value: "losers", label: "Losers" },
];

const GAINERS: MoverItem[] = [
  { ticker: "ZOMATO", name: "Zomato Ltd.", price: "₹264.15", change: "+9.42%", isPositive: true },
  { ticker: "TRENT", name: "Trent Ltd.", price: "₹6,840.00", change: "+6.85%", isPositive: true },
  { ticker: "BEL", name: "Bharat Electronics", price: "₹312.70", change: "+5.18%", isPositive: true },
  { ticker: "ADANIPORTS", name: "Adani Ports", price: "₹1,416.45", change: "+4.77%", isPositive: true },
];

const LOSERS: MoverItem[] = [
  { ticker: "INDUSINDBK", name: "IndusInd Bank", price: "₹1,020.14", change: "-4.60%", isPositive: false },
  { ticker: "ASIANPAINT", name: "Asian Paints", price: "₹2,476.82", change: "-3.12%", isPositive: false },
  { ticker: "WIPRO", name: "Wipro Ltd.", price: "₹572.30", change: "-2.45%", isPositive: false },
  { ticker: "TATAMOTORS", name: "Tata Motors", price: "₹942.18", change: "-1.35%", isPositive: false },
];

const SECTOR_CHIPS: { key: SectorFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "tech", label: "Tech" },
  { key: "finance", label: "Finance" },
  { key: "consumer", label: "Consumer" },
  { key: "energy", label: "Energy" },
  { key: "auto", label: "Auto" },
  { key: "pharma", label: "Pharma" },
  { key: "metals", label: "Metals" },
];

const ALL_STOCKS: AllStockItem[] = [
  {
    monogram: "TCS",
    badgeColors: ["#3B82F6", "#1D4ED8"],
    ticker: "TCS",
    name: "Tata Consultancy",
    price: "₹4,182.75",
    change: "+2.41%",
    isPositive: true,
    sector: "tech",
  },
  {
    monogram: "IN",
    badgeColors: ["#06B6D4", "#0284C7"],
    ticker: "INFY",
    name: "Infosys Ltd.",
    price: "₹1,894.30",
    change: "+1.62%",
    isPositive: true,
    sector: "tech",
  },
  {
    monogram: "Z",
    badgeColors: ["#E11D48", "#BE123C"],
    ticker: "ZOMATO",
    name: "Zomato Ltd.",
    price: "₹264.15",
    change: "+9.42%",
    isPositive: true,
    sector: "consumer",
  },
  {
    monogram: "H",
    badgeColors: ["#A855F7", "#7E22CE"],
    ticker: "HDFCBANK",
    name: "HDFC Bank",
    price: "₹1,684.20",
    change: "+0.96%",
    isPositive: true,
    sector: "finance",
  },
  {
    monogram: "IC",
    badgeColors: ["#F97316", "#C2410C"],
    ticker: "ICICIBANK",
    name: "ICICI Bank",
    price: "₹1,298.80",
    change: "-0.38%",
    isPositive: false,
    sector: "finance",
  },
  {
    monogram: "R",
    badgeColors: ["#FF6B2C", "#D9381E"],
    ticker: "RELIANCE",
    name: "Reliance Ind.",
    price: "₹2,948.50",
    change: "+1.84%",
    isPositive: true,
    sector: "energy",
  },
  {
    monogram: "TM",
    badgeColors: ["#EF4444", "#B91C1C"],
    ticker: "TATAMOTORS",
    name: "Tata Motors",
    price: "₹942.18",
    change: "-1.35%",
    isPositive: false,
    sector: "auto",
  },
  {
    monogram: "SP",
    badgeColors: ["#10B981", "#047857"],
    ticker: "SUNPHARMA",
    name: "Sun Pharma",
    price: "₹1,842.60",
    change: "+1.18%",
    isPositive: true,
    sector: "pharma",
  },
  {
    monogram: "TS",
    badgeColors: ["#6366F1", "#4338CA"],
    ticker: "TATASTEEL",
    name: "Tata Steel",
    price: "₹154.90",
    change: "+2.05%",
    isPositive: true,
    sector: "metals",
  },
];

function DottedAreaSparkline({
  id,
  points,
  refY,
  isPositive,
  height = 60,
  viewBoxWidth = 128,
  viewBoxHeight = 44,
}: {
  id: string;
  points: { x: number; y: number }[];
  refY: number;
  isPositive: boolean;
  height?: number;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
}): React.JSX.Element {
  const accent = isPositive ? POSITIVE_ACCENT : NEGATIVE_ACCENT;
  const accentSoft = isPositive ? POSITIVE_SOFT : NEGATIVE_SOFT;
  const firstX = points[0]?.x ?? 4;
  const lastX = points[points.length - 1]?.x ?? viewBoxWidth - 4;
  const linePath = points
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${lastX} ${viewBoxHeight} L ${firstX} ${viewBoxHeight} Z`;

  return (
    <View style={{ height, width: "100%" }}>
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
        preserveAspectRatio="none"
      >
        <Defs>
          <SvgLinearGradient
            id={`area-${id}`}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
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
          strokeWidth={1}
          strokeDasharray="3 3"
        />

        <Path d={areaPath} fill={`url(#area-${id})`} />

        <Path
          d={linePath}
          stroke={accent}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {points.map((pt, idx) => (
          <Circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r={idx === points.length - 1 ? 3 : 2}
            fill={accentSoft}
          />
        ))}
      </Svg>
    </View>
  );
}

function StockMonogramBadge({
  monogram,
  colors,
  size = 38,
}: {
  monogram: string;
  colors: readonly [string, string];
  size?: number;
}): React.JSX.Element {
  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: size,
        height: size,
        borderRadius: 11,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{ fontFamily: "Inter_500Medium" }}
        className={`${monogram.length > 2 ? "text-[11px]" : "text-[14px]"} text-white`}
      >
        {monogram}
      </Text>
    </LinearGradient>
  );
}

function GradientCardFrame({
  borderRadius = 24,
  colors,
  start = { x: 0.5, y: 0 },
  end = { x: 0.5, y: 1 },
  fillHeight = false,
  pressable = false,
  onPress,
  style,
  gradientStyle,
  className,
  children,
}: {
  borderRadius?: number;
  colors: readonly [string, string, ...string[]];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  fillHeight?: boolean;
  pressable?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  gradientStyle?: StyleProp<ViewStyle>;
  className?: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const frameStyle: StyleProp<ViewStyle> = [
    {
      borderRadius,
      borderWidth: 1,
      borderColor: CARD_BORDER,
    },
    style,
  ];

  // Keep overflow: "hidden" inside the bordered frame so iOS renders a uniform 1px border all around.
  const inner = (
    <View
      style={{
        flex: fillHeight ? 1 : undefined,
        borderRadius: Math.max(borderRadius - 1, 0),
        overflow: "hidden",
      }}
    >
      <LinearGradient
        colors={colors}
        start={start}
        end={end}
        style={[fillHeight ? { flex: 1 } : undefined, gradientStyle]}
      >
        {children}
      </LinearGradient>
    </View>
  );

  if (pressable) {
    return (
      <Pressable onPress={onPress} style={frameStyle} className={className}>
        {inner}
      </Pressable>
    );
  }

  return (
    <View style={frameStyle} className={className}>
      {inner}
    </View>
  );
}

const MOVERS_SLIDE_EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

function MoverGrid({ items }: { items: MoverItem[] }): React.JSX.Element {
  return (
    <View className="flex-row flex-wrap justify-between gap-y-3">
      {items.map((mover) => (
        <GradientCardFrame
          key={mover.ticker}
          pressable
          borderRadius={22}
          colors={mover.isPositive ? POSITIVE_GRADIENT : NEGATIVE_GRADIENT}
          fillHeight
          style={{ width: "48.6%", minHeight: 128 }}
          gradientStyle={{
            padding: 18,
            justifyContent: "space-between",
            gap: 16,
          }}
          className="active:opacity-90"
        >
          <View className="flex-row items-center justify-between gap-1">
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[13.5px] leading-[20px] text-white"
            >
              {mover.ticker}
            </Text>
            <View
              style={{
                backgroundColor: mover.isPositive
                  ? "rgba(82, 196, 106, 0.16)"
                  : "rgba(255, 107, 107, 0.16)",
                borderWidth: 1,
                borderColor: mover.isPositive
                  ? "rgba(82, 196, 106, 0.28)"
                  : "rgba(255, 107, 107, 0.28)",
              }}
              className="rounded-full px-2 py-0.5"
            >
              <Text
                style={{
                  fontFamily: "Inter_500Medium",
                  color: mover.isPositive ? POSITIVE_SOFT : NEGATIVE_SOFT,
                }}
                className="text-[11px] leading-[14px]"
              >
                {mover.change}
              </Text>
            </View>
          </View>

          <View>
            <Text
              style={{ fontFamily: "Inter_400Regular" }}
              className="text-[12px] leading-[16px] text-[#8D929C]"
              numberOfLines={1}
            >
              {mover.name}
            </Text>
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="mt-1 text-[15px] leading-[20px] text-white"
            >
              {mover.price}
            </Text>
          </View>
        </GradientCardFrame>
      ))}
    </View>
  );
}

export default function HomeScreenStocksScreenView(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { nextSurface: sheetElevation } = useSurfaceElevation();
  const reducedMotion = useReducedMotion();
  const searchInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [portfolioDetailsHeight, setPortfolioDetailsHeight] = useState(0);
  const [moverTab, setMoverTab] = useState<MoverTab>("gainers");
  const [selectedSector, setSelectedSector] = useState<SectorFilter>("all");
  const [selectedMostBoughtStock, setSelectedMostBoughtStock] =
    useState<MostBoughtItem | null>(null);
  const [moversViewportWidth, setMoversViewportWidth] = useState(0);
  const hasInitializedMovers = useRef(false);
  const moversTranslateX = useSharedValue(0);
  const portfolioCollapseProgress = useSharedValue(0);

  useEffect(() => {
    const target = isSearchFocused ? 1 : 0;
    if (reducedMotion) {
      portfolioCollapseProgress.set(target);
      return;
    }
    portfolioCollapseProgress.set(
      withTiming(target, { duration: 420, easing: MOVERS_SLIDE_EASE_OUT })
    );
  }, [isSearchFocused, reducedMotion, portfolioCollapseProgress]);

  const portfolioDetailsAnimatedStyle = useAnimatedStyle(() => {
    if (portfolioDetailsHeight <= 0) {
      return { marginTop: 16 };
    }
    return {
      height: interpolate(
        portfolioCollapseProgress.get(),
        [0, 1],
        [portfolioDetailsHeight, 0]
      ),
      marginTop: interpolate(portfolioCollapseProgress.get(), [0, 1], [16, 0]),
      opacity: interpolate(
        portfolioCollapseProgress.get(),
        [0, 0.5, 1],
        [1, 0, 0]
      ),
      overflow: "hidden",
    };
  }, [portfolioDetailsHeight]);

  const searchDismissSlotStyle = useAnimatedStyle(() => ({
    width: interpolate(portfolioCollapseProgress.get(), [0, 1], [0, 56]),
    marginLeft: interpolate(portfolioCollapseProgress.get(), [0, 1], [0, 10]),
    opacity: interpolate(portfolioCollapseProgress.get(), [0, 0.35, 1], [0, 0, 1]),
    transform: [
      {
        scale: interpolate(portfolioCollapseProgress.get(), [0, 1], [0.6, 1]),
      },
    ],
  }));

  const handleDismissSearch = (): void => {
    searchInputRef.current?.blur();
    Keyboard.dismiss();
  };

  const handlePortfolioDetailsLayout = (event: LayoutChangeEvent): void => {
    const measuredHeight = event.nativeEvent.layout.height;
    if (
      !isSearchFocused &&
      measuredHeight > 0 &&
      measuredHeight !== portfolioDetailsHeight
    ) {
      setPortfolioDetailsHeight(measuredHeight);
    }
  };

  useEffect(() => {
    if (moversViewportWidth <= 0) {
      return;
    }
    const targetX = moverTab === "gainers" ? 0 : -moversViewportWidth;
    if (!hasInitializedMovers.current || reducedMotion) {
      hasInitializedMovers.current = true;
      moversTranslateX.set(targetX);
      return;
    }
    moversTranslateX.set(
      withTiming(targetX, { duration: 480, easing: MOVERS_SLIDE_EASE_OUT })
    );
  }, [moverTab, moversViewportWidth, reducedMotion, moversTranslateX]);

  const moversSliderStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: moversTranslateX.get() }],
  }));

  const handleMoversLayout = (event: LayoutChangeEvent): void => {
    const measuredWidth = event.nativeEvent.layout.width;
    if (measuredWidth > 0 && measuredWidth !== moversViewportWidth) {
      setMoversViewportWidth(measuredWidth);
    }
  };

  const filteredStocks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_STOCKS.filter((stock) => {
      const matchesSector =
        selectedSector === "all" || stock.sector === selectedSector;
      const matchesSearch =
        q.length === 0 ||
        stock.ticker.toLowerCase().includes(q) ||
        stock.name.toLowerCase().includes(q);
      return matchesSector && matchesSearch;
    });
  }, [searchQuery, selectedSector]);

  return (
    <View className="flex-1 bg-black">
      <ScrollView
        className="flex-1 bg-black"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 108,
          paddingHorizontal: 16,
          gap: 28,
        }}
      >
      {/* Paper Portfolio Overview Card */}
      <View className="gap-3">
        <GradientCardFrame
          pressable
          onPress={() => {
            navigation.navigate("UserPortfolioManagementScreen");
          }}
          colors={PORTFOLIO_SUMMARY.isPositive ? POSITIVE_GRADIENT : NEGATIVE_GRADIENT}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          gradientStyle={{ padding: 18 }}
          className="active:opacity-90"
        >
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1 gap-1">
              <Text
                style={{ fontFamily: "Inter_400Regular" }}
                className="text-[12.5px] leading-[16px] text-[#8D929C]"
              >
                Your paper portfolio
              </Text>
              <Text
                style={{ fontFamily: "Inter_500Medium" }}
                className="text-[32px] leading-[38px] tracking-[-0.8px] text-white"
              >
                {PORTFOLIO_SUMMARY.totalValue}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_500Medium",
                  color: PORTFOLIO_SUMMARY.isPositive
                    ? POSITIVE_ACCENT
                    : NEGATIVE_ACCENT,
                }}
                className="mt-0.5 text-[13px] leading-[17px]"
              >
                {PORTFOLIO_SUMMARY.pnlAmount} overall
              </Text>
            </View>

            <View className="pt-0.5">
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M9 6L15 12L9 18"
                  stroke="#8D929C"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
          </View>

          <Animated.View style={portfolioDetailsAnimatedStyle}>
            <View onLayout={handlePortfolioDetailsLayout} style={{ gap: 16 }}>
              <DottedAreaSparkline
                id="portfolio-hero"
                points={PORTFOLIO_SUMMARY.points}
                refY={PORTFOLIO_SUMMARY.refY}
                isPositive={PORTFOLIO_SUMMARY.isPositive}
                height={76}
                viewBoxWidth={280}
                viewBoxHeight={64}
              />

              <View
                style={{ borderTopWidth: 1, borderTopColor: DIVIDER_COLOR }}
                className="flex-row items-center pt-4"
              >
                <View style={{ flex: 1, flexBasis: 0, paddingRight: 16 }} className="gap-1">
                  <Text
                    style={{ fontFamily: "Inter_400Regular" }}
                    className="text-[12px] leading-[16px] text-[#8D929C]"
                  >
                    Invested
                  </Text>
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className="text-[18px] leading-[22px] tracking-[-0.3px] text-white"
                  >
                    {PORTFOLIO_SUMMARY.investedValue}
                  </Text>
                </View>

                <View
                  style={{
                    width: 1,
                    alignSelf: "stretch",
                    backgroundColor: DIVIDER_COLOR,
                  }}
                />

                <View style={{ flex: 1, flexBasis: 0, paddingLeft: 16 }} className="gap-1">
                  <Text
                    style={{ fontFamily: "Inter_400Regular" }}
                    className="text-[12px] leading-[16px] text-[#8D929C]"
                  >
                    Available cash
                  </Text>
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className="text-[18px] leading-[22px] tracking-[-0.3px] text-white"
                  >
                    {PORTFOLIO_SUMMARY.availableCash}
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>
        </GradientCardFrame>

        {/* Inline Stock Search + Animated Circular Dismiss Button */}
        <View className="flex-row items-center">
          <GradientCardFrame
            borderRadius={999}
            colors={NEUTRAL_GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            fillHeight
            style={{ flex: 1, height: 56 }}
            gradientStyle={{
              height: "100%",
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 18,
              gap: 10,
            }}
          >
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Circle cx={11} cy={11} r={7} stroke="#8D929C" strokeWidth={1.8} />
              <Path
                d="M20 20L16.2 16.2"
                stroke="#8D929C"
                strokeWidth={1.8}
                strokeLinecap="round"
              />
            </Svg>
            <TextInput
              ref={searchInputRef}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder="Search NSE tickers or companies (e.g. RELIANCE, TCS)"
              placeholderTextColor="#7D828C"
              style={{ fontFamily: "Inter_400Regular" }}
              className="flex-1 text-[14px] text-white"
            />
          </GradientCardFrame>

          <Animated.View
            pointerEvents={isSearchFocused ? "auto" : "none"}
            style={[{ height: 56, overflow: "hidden" }, searchDismissSlotStyle]}
          >
            <GradientCardFrame
              pressable
              onPress={handleDismissSearch}
              borderRadius={999}
              colors={NEUTRAL_GRADIENT}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              fillHeight
              style={{ width: 56, height: 56 }}
              gradientStyle={{
                height: "100%",
                alignItems: "center",
                justifyContent: "center",
              }}
              className="active:opacity-80"
            >
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M18 6L6 18M6 6L18 18"
                  stroke="#FFFFFF"
                  strokeWidth={1.9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </GradientCardFrame>
          </Animated.View>
        </View>
      </View>

      {/* Indian Market Indices Strip */}
      <View className="flex-row items-stretch gap-2">
        {MARKET_INDICES.map((indexItem) => (
          <GradientCardFrame
            key={indexItem.name}
            borderRadius={20}
            colors={indexItem.isPositive ? POSITIVE_GRADIENT : NEGATIVE_GRADIENT}
            fillHeight
            style={{ flex: 1 }}
            gradientStyle={{ padding: 12, justifyContent: "space-between", gap: 4 }}
          >
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[11px] leading-[14px] text-[#8D929C]"
            >
              {indexItem.name}
            </Text>
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[13.5px] leading-[18px] text-white"
            >
              {indexItem.value}
            </Text>
            <Text
              style={{
                fontFamily: "Inter_500Medium",
                color: indexItem.isPositive ? POSITIVE_ACCENT : NEGATIVE_ACCENT,
              }}
              className="text-[12px] leading-[16px]"
            >
              {indexItem.change}
            </Text>
          </GradientCardFrame>
        ))}
      </View>

      {/* Popular Indian Stocks */}
      <View className="gap-3">
        <View className="flex-row items-baseline justify-between gap-2">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[20px] leading-[26px] tracking-[-0.4px] text-white"
          >
            Popular Indian stocks
          </Text>
          <Text
            style={{ fontFamily: "Inter_400Regular" }}
            className="text-[12px] leading-[14px] text-[#7D828C]"
          >
            Live paper quotes
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -16 }}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
        >
          {POPULAR_STOCKS.map((stock) => {
            const accent = stock.isPositive ? POSITIVE_ACCENT : NEGATIVE_ACCENT;

            return (
              <GradientCardFrame
                key={stock.id}
                pressable
                onPress={() => {
                  navigation.navigate("StockDetailsScreen", {
                    stockName: stock.name,
                    ticker: stock.ticker,
                  });
                }}
                colors={stock.isPositive ? POSITIVE_GRADIENT : NEGATIVE_GRADIENT}
                style={{ width: 264 }}
                gradientStyle={{ padding: 18, gap: 14 }}
                className="active:opacity-90"
              >
                  {/* Header row with rounded-square monogram badge */}
                  <View className="flex-row items-start justify-between gap-2">
                    <View className="flex-1 flex-row items-center gap-3">
                      <StockMonogramBadge
                        monogram={stock.monogram}
                        colors={stock.badgeColors}
                        size={40}
                      />
                      <View className="flex-1">
                        <Text
                          style={{ fontFamily: "Inter_500Medium" }}
                          className="text-[14.5px] leading-[19px] text-white"
                          numberOfLines={1}
                        >
                          {stock.ticker}
                        </Text>
                        <Text
                          style={{ fontFamily: "Inter_500Medium", color: accent }}
                          className="text-[12px] leading-[16px]"
                        >
                          {stock.change}
                        </Text>
                      </View>
                    </View>

                    <View className="pt-0.5">
                      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                        <Path
                          d="M9 6L15 12L9 18"
                          stroke="#8D929C"
                          strokeWidth={1.8}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </Svg>
                    </View>
                  </View>

                  {/* Onboarding-style dotted area chart */}
                  <DottedAreaSparkline
                    id={`pop-${stock.id}`}
                    points={stock.points}
                    refY={stock.refY}
                    isPositive={stock.isPositive}
                    height={60}
                  />

                  {/* Company name & price */}
                  <View>
                    <Text
                      style={{ fontFamily: "Inter_400Regular" }}
                      className="text-[12px] leading-[16px] text-[#8D929C]"
                      numberOfLines={1}
                    >
                      {stock.name}
                    </Text>
                    <Text
                      style={{ fontFamily: "Inter_500Medium" }}
                      className="mt-0.5 text-[16px] leading-[22px] text-white"
                    >
                      {stock.price}
                    </Text>
                  </View>
              </GradientCardFrame>
            );
          })}
        </ScrollView>
      </View>

      {/* Most Bought Today */}
      <View className="gap-3">
        <View className="flex-row items-baseline justify-between gap-2">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[20px] leading-[26px] tracking-[-0.4px] text-white"
          >
            Most bought today
          </Text>
          <Text
            style={{ fontFamily: "Inter_400Regular" }}
            className="text-[12px] leading-[14px] text-[#7D828C]"
          >
            Top paper orders
          </Text>
        </View>

        <GradientCardFrame colors={NEUTRAL_GRADIENT}>
            {MOST_BOUGHT.map((item, idx) => (
              <Pressable
                key={item.ticker}
                accessibilityRole="button"
                accessibilityLabel={`${item.ticker} ${item.price}`}
                onPress={() => setSelectedMostBoughtStock(item)}
                style={{
                  paddingHorizontal: 18,
                  paddingVertical: 17,
                  ...(idx < MOST_BOUGHT.length - 1
                    ? { borderBottomWidth: 1, borderBottomColor: DIVIDER_COLOR }
                    : {}),
                }}
                className="flex-row items-center justify-between gap-3 active:opacity-80"
              >
                <View className="flex-1 flex-row items-center gap-3.5">
                  <StockMonogramBadge
                    monogram={item.monogram}
                    colors={item.badgeColors}
                    size={44}
                  />

                  <View className="flex-1 gap-0.5">
                    <Text
                      style={{ fontFamily: "Inter_500Medium" }}
                      className="text-[15.5px] leading-[20px] text-white"
                    >
                      {item.ticker}
                    </Text>
                    <Text
                      style={{ fontFamily: "Inter_400Regular" }}
                      className="text-[12.5px] leading-[17px] text-[#7D828C]"
                      numberOfLines={1}
                    >
                      {item.name} · {item.buys}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center gap-3">
                  <View className="items-end gap-0.5">
                    <Text
                      style={{ fontFamily: "Inter_500Medium" }}
                      className="text-[15.5px] leading-[20px] text-white"
                    >
                      {item.price}
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Inter_500Medium",
                        color: item.isPositive ? POSITIVE_ACCENT : NEGATIVE_ACCENT,
                      }}
                      className="text-[12.5px] leading-[17px]"
                    >
                      {item.change}
                    </Text>
                  </View>

                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M9 6L15 12L9 18"
                      stroke="#8D929C"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </View>
              </Pressable>
            ))}
        </GradientCardFrame>
      </View>

      {/* Top Movers (Gainers / Losers Switcher) */}
      <View className="gap-3">
        <View className="flex-row items-baseline justify-between gap-2">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[20px] leading-[26px] tracking-[-0.4px] text-white"
          >
            Top movers
          </Text>
          <Text
            style={{ fontFamily: "Inter_400Regular" }}
            className="text-[12px] leading-[14px] text-[#7D828C]"
          >
            NSE intraday
          </Text>
        </View>

        <SegmentedControllerStandardComponent
          options={MOVER_OPTIONS}
          selectedValue={moverTab}
          onValueChange={setMoverTab}
        />

        <View
          onLayout={handleMoversLayout}
          style={{ marginHorizontal: -16, overflow: "hidden" }}
        >
          {moversViewportWidth > 0 ? (
            <Animated.View
              style={[
                { flexDirection: "row", width: moversViewportWidth * 2 },
                moversSliderStyle,
              ]}
            >
              <View style={{ width: moversViewportWidth, paddingHorizontal: 16 }}>
                <MoverGrid items={GAINERS} />
              </View>
              <View style={{ width: moversViewportWidth, paddingHorizontal: 16 }}>
                <MoverGrid items={LOSERS} />
              </View>
            </Animated.View>
          ) : (
            <View className="px-4">
              <MoverGrid items={GAINERS} />
            </View>
          )}
        </View>
      </View>

      {/* All NSE Stocks Live Prices */}
      <View className="gap-3">
        <View className="flex-row items-baseline justify-between gap-2">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[20px] leading-[26px] tracking-[-0.4px] text-white"
          >
            All NSE stocks
          </Text>
          <Text
            style={{ fontFamily: "Inter_400Regular" }}
            className="text-[12px] leading-[14px] text-[#7D828C]"
          >
            Tap any stock to buy
          </Text>
        </View>

        {/* Sector Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -16 }}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
        >
          {SECTOR_CHIPS.map((chip) => {
            const isSelected = selectedSector === chip.key;
            return (
              <Pressable
                key={chip.key}
                onPress={() => setSelectedSector(chip.key)}
                style={{
                  height: 41,
                  minWidth: 78,
                  ...(isSelected
                    ? {}
                    : {
                        borderWidth: 1,
                        borderColor: CARD_BORDER,
                        backgroundColor: "#17181D",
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

        {/* All Stocks List */}
        <GradientCardFrame colors={NEUTRAL_GRADIENT}>
            {filteredStocks.map((stock, idx) => (
              <Pressable
                key={stock.ticker}
                style={
                  idx < filteredStocks.length - 1
                    ? { borderBottomWidth: 1, borderBottomColor: DIVIDER_COLOR }
                    : undefined
                }
                className="flex-row items-center justify-between gap-3 px-4 py-3.5 active:opacity-80"
              >
                <View className="flex-row items-center gap-3">
                  <StockMonogramBadge
                    monogram={stock.monogram}
                    colors={stock.badgeColors}
                    size={38}
                  />
                  <View>
                    <Text
                      style={{ fontFamily: "Inter_500Medium" }}
                      className="text-[14.5px] leading-[20px] text-white"
                    >
                      {stock.ticker}
                    </Text>
                    <Text
                      style={{ fontFamily: "Inter_400Regular" }}
                      className="text-[12px] leading-[16px] text-[#7D828C]"
                    >
                      {stock.name}
                    </Text>
                  </View>
                </View>

                <View className="items-end">
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className="text-[14px] leading-[18px] text-white"
                  >
                    {stock.price}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter_500Medium",
                      color: stock.isPositive ? POSITIVE_ACCENT : NEGATIVE_ACCENT,
                    }}
                    className="text-[12px] leading-[16px]"
                  >
                    {stock.change}
                  </Text>
                </View>
              </Pressable>
            ))}
        </GradientCardFrame>
      </View>
      </ScrollView>

      <BottomSheetStandardComponent
        visible={selectedMostBoughtStock !== null}
        onDismiss={() => setSelectedMostBoughtStock(null)}
        title={selectedMostBoughtStock?.ticker ?? ""}
      >
        {selectedMostBoughtStock && (
          <View
            style={{
              borderRadius: 24,
              borderWidth: 1,
              borderColor: sheetElevation.CARD_BORDER,
            }}
          >
            <View style={{ borderRadius: 23, overflow: "hidden" }}>
              <LinearGradient
                colors={sheetElevation.CARD_GRADIENT}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={{ padding: 20, gap: 6 }}
              >
                <Text
                  style={{ fontFamily: "Inter_400Regular" }}
                  className="text-[12.5px] leading-[16px] text-[#8D929C]"
                >
                  {selectedMostBoughtStock.ticker}
                </Text>
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className="text-[30px] leading-[36px] tracking-[-0.6px] text-white"
                >
                  {selectedMostBoughtStock.price}
                </Text>
              </LinearGradient>
            </View>
          </View>
        )}
      </BottomSheetStandardComponent>
    </View>
  );
}
