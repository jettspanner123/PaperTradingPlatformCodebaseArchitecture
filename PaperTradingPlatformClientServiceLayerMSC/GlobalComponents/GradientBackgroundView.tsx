import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

export type GradientAccentVariant = "blue" | "emerald";

export interface GradientBackgroundViewProps {
  children?: React.ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  accentVariant?: GradientAccentVariant;
}

const ACCENT_PALETTES = {
  blue: {
    body1: "#040818",
    body2: "#091848",
    body3: "#14328A",
    body4: "#3162F0",
    body5: "#83A8FC",
    body6: "#CFDDFE",
    glow0: "#285EFF",
    glow1: "#2B61FF",
    glow2: "#527FFF",
    glow3: "#A6C1FF",
    lift1: "#E4ECFE",
    lift2: "#D8E4FE",
    cap2: "#04091B",
    cap3: "#071236",
    cap4: "#0B1C54",
  },
  emerald: {
    body1: "#041810",
    body2: "#09482C",
    body3: "#128A54",
    body4: "#10B981",
    body5: "#6EE7B7",
    body6: "#D1FAE5",
    glow0: "#10B981",
    glow1: "#059669",
    glow2: "#34D399",
    glow3: "#A7F3D0",
    lift1: "#E4FEF2",
    lift2: "#D8FDEA",
    cap2: "#041B11",
    cap3: "#073621",
    cap4: "#0B5434",
  },
} as const;

export default function GradientBackgroundView({
  children,
  className = "",
  style,
  accentVariant = "blue",
}: GradientBackgroundViewProps): React.JSX.Element {
  const palette = ACCENT_PALETTES[accentVariant];

  return (
    <View
      className={`flex-1 bg-[#F2F2F4] overflow-hidden ${className}`}
      style={style}
    >
      <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0 }}
        >
          <Defs>
            {/* 1. Purely vertical black -> deep tone -> accent -> soft light base (0% -> 65% height) */}
            <SvgLinearGradient id="blueBody" x1="0" y1="0" x2="0" y2="0.65">
              <Stop offset="0%" stopColor="#020203" stopOpacity="1" />
              <Stop offset="16%" stopColor={palette.body1} stopOpacity="1" />
              <Stop offset="32%" stopColor={palette.body2} stopOpacity="1" />
              <Stop offset="48%" stopColor={palette.body3} stopOpacity="1" />
              <Stop offset="64%" stopColor={palette.body4} stopOpacity="0.86" />
              <Stop offset="80%" stopColor={palette.body5} stopOpacity="0.48" />
              <Stop offset="92%" stopColor={palette.body6} stopOpacity="0.18" />
              <Stop offset="100%" stopColor="#F2F2F4" stopOpacity="0" />
            </SvgLinearGradient>

            {/* 2. Vibrant accent glow on the right-middle (longer, silkier fade into white) */}
            <RadialGradient
              id="rightRoyalGlow"
              cx="90%"
              cy="43%"
              rx="82%"
              ry="33%"
            >
              <Stop offset="0%" stopColor={palette.glow0} stopOpacity="0.96" />
              <Stop offset="28%" stopColor={palette.glow1} stopOpacity="0.70" />
              <Stop offset="56%" stopColor={palette.glow2} stopOpacity="0.34" />
              <Stop offset="80%" stopColor={palette.glow3} stopOpacity="0.10" />
              <Stop offset="100%" stopColor="#F2F2F4" stopOpacity="0" />
            </RadialGradient>

            {/* 3. Soft off-white lift on the left-middle (wider, silkier blend into accent) */}
            <RadialGradient
              id="leftWhiteLift"
              cx="8%"
              cy="48%"
              rx="82%"
              ry="30%"
            >
              <Stop offset="0%" stopColor="#F2F2F4" stopOpacity="1" />
              <Stop offset="30%" stopColor="#F2F2F4" stopOpacity="0.72" />
              <Stop offset="60%" stopColor={palette.lift1} stopOpacity="0.34" />
              <Stop offset="82%" stopColor={palette.lift2} stopOpacity="0.10" />
              <Stop offset="100%" stopColor="#F2F2F4" stopOpacity="0" />
            </RadialGradient>

            {/* 4. Extended, silky black-to-dark top transition across full width (0% -> 40%) */}
            <SvgLinearGradient id="topBlackCap" x1="0" y1="0" x2="0" y2="0.40">
              <Stop offset="0%" stopColor="#020203" stopOpacity="1" />
              <Stop offset="25%" stopColor="#020306" stopOpacity="0.92" />
              <Stop offset="55%" stopColor={palette.cap2} stopOpacity="0.62" />
              <Stop offset="80%" stopColor={palette.cap3} stopOpacity="0.24" />
              <Stop offset="100%" stopColor={palette.cap4} stopOpacity="0" />
            </SvgLinearGradient>

            {/* 5. Extended vertical bottom fade into #F2F2F4 (42% -> 66%) */}
            <SvgLinearGradient id="bottomCleanFade" x1="0" y1="0.42" x2="0" y2="0.66">
              <Stop offset="0%" stopColor="#F2F2F4" stopOpacity="0" />
              <Stop offset="35%" stopColor="#F2F2F4" stopOpacity="0.18" />
              <Stop offset="68%" stopColor="#F2F2F4" stopOpacity="0.58" />
              <Stop offset="100%" stopColor="#F2F2F4" stopOpacity="1" />
            </SvgLinearGradient>
          </Defs>

          <Rect width="100" height="100" fill="#F2F2F4" />
          <Rect width="100" height="100" fill="url(#blueBody)" />
          <Rect width="100" height="100" fill="url(#rightRoyalGlow)" />
          <Rect width="100" height="100" fill="url(#leftWhiteLift)" />
          <Rect width="100" height="100" fill="url(#topBlackCap)" />
          <Rect width="100" height="100" fill="url(#bottomCleanFade)" />
        </Svg>
      </View>

      {children}
    </View>
  );
}
