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
            {/* 1. Purely vertical black -> navy -> royal blue -> light base (0% -> 58% height) */}
            <SvgLinearGradient id="blueBody" x1="0" y1="0" x2="0" y2="0.58">
              <Stop offset="0%" stopColor="#020203" stopOpacity="1" />
              <Stop offset="24%" stopColor="#040A1E" stopOpacity="1" />
              <Stop offset="48%" stopColor="#0E256E" stopOpacity="1" />
              <Stop offset="70%" stopColor="#3566F2" stopOpacity="0.92" />
              <Stop offset="88%" stopColor="#B8CEFC" stopOpacity="0.45" />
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

            {/* 4. Pure black top cap across full width (0% -> 26%) */}
            <SvgLinearGradient id="topBlackCap" x1="0" y1="0" x2="0" y2="0.28">
              <Stop offset="0%" stopColor="#020203" stopOpacity="1" />
              <Stop offset="46%" stopColor="#020307" stopOpacity="0.95" />
              <Stop offset="78%" stopColor="#040A1E" stopOpacity="0.55" />
              <Stop offset="100%" stopColor="#081542" stopOpacity="0" />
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
