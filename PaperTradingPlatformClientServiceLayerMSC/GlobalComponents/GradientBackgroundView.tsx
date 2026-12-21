import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

export interface GradientBackgroundViewProps {
  children?: React.ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export default function GradientBackgroundView({
  children,
  className = "",
  style,
}: GradientBackgroundViewProps): React.JSX.Element {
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
            {/* 1. Purely vertical black -> midnight navy -> royal blue -> light base (0% -> 60% height) */}
            <SvgLinearGradient id="blueBody" x1="0" y1="0" x2="0" y2="0.60">
              <Stop offset="0%" stopColor="#020203" stopOpacity="1" />
              <Stop offset="18%" stopColor="#040818" stopOpacity="1" />
              <Stop offset="34%" stopColor="#091848" stopOpacity="1" />
              <Stop offset="50%" stopColor="#14328A" stopOpacity="1" />
              <Stop offset="68%" stopColor="#3162F0" stopOpacity="0.92" />
              <Stop offset="86%" stopColor="#B2CAFE" stopOpacity="0.45" />
              <Stop offset="100%" stopColor="#F2F2F4" stopOpacity="0" />
            </SvgLinearGradient>

            {/* 2. Vibrant royal-blue glow on the right-middle (wide, silky falloff with zero ring edges) */}
            <RadialGradient
              id="rightRoyalGlow"
              cx="90%"
              cy="44%"
              rx="78%"
              ry="28%"
            >
              <Stop offset="0%" stopColor="#285EFF" stopOpacity="1" />
              <Stop offset="25%" stopColor="#2B61FF" stopOpacity="0.78" />
              <Stop offset="50%" stopColor="#4676FF" stopOpacity="0.42" />
              <Stop offset="75%" stopColor="#8CAEFF" stopOpacity="0.14" />
              <Stop offset="100%" stopColor="#F2F2F4" stopOpacity="0" />
            </RadialGradient>

            {/* 3. Soft off-white lift on the left-middle (wide, silky falloff with zero ring edges) */}
            <RadialGradient
              id="leftWhiteLift"
              cx="8%"
              cy="48%"
              rx="78%"
              ry="26%"
            >
              <Stop offset="0%" stopColor="#F2F2F4" stopOpacity="1" />
              <Stop offset="25%" stopColor="#F2F2F4" stopOpacity="0.80" />
              <Stop offset="50%" stopColor="#E4ECFE" stopOpacity="0.45" />
              <Stop offset="75%" stopColor="#D8E4FE" stopOpacity="0.15" />
              <Stop offset="100%" stopColor="#F2F2F4" stopOpacity="0" />
            </RadialGradient>

            {/* 4. Extended, silky black-to-navy top transition across full width (0% -> 40%) */}
            <SvgLinearGradient id="topBlackCap" x1="0" y1="0" x2="0" y2="0.40">
              <Stop offset="0%" stopColor="#020203" stopOpacity="1" />
              <Stop offset="25%" stopColor="#020306" stopOpacity="0.92" />
              <Stop offset="55%" stopColor="#04091B" stopOpacity="0.62" />
              <Stop offset="80%" stopColor="#071236" stopOpacity="0.24" />
              <Stop offset="100%" stopColor="#0B1C54" stopOpacity="0" />
            </SvgLinearGradient>

            {/* 5. Clean vertical bottom fade into #F2F2F4 (50% -> 62%) */}
            <SvgLinearGradient id="bottomCleanFade" x1="0" y1="0.50" x2="0" y2="0.62">
              <Stop offset="0%" stopColor="#F2F2F4" stopOpacity="0" />
              <Stop offset="55%" stopColor="#F2F2F4" stopOpacity="0.55" />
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
