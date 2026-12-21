import React from "react";
import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Defs, Rect, RadialGradient, Stop } from "react-native-svg";


export default function GradientBackgroundView(): React.JSX.Element {
    return <React.Fragment>

        <View className="absolute inset-0 bg-[#F1F1F1] overflow-hidden">

            {/* Base black-to-white gradient */}
            <LinearGradient
                colors={[
                    "#050505",
                    "#080A15",
                    "#101A3A",
                    "#F1F1F1",
                ]}
                locations={[0, 0.35, 0.55, 0.85]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={{
                    position: "absolute",
                    width: "100%",
                    height: "100%",
                }}
            />

            {/* Blue radial glow */}
            <Svg
                width="100%"
                height="65%"
                viewBox="0 0 400 600"
                style={{
                    position: "absolute",
                    top: "12%",
                }}
            >
                <Defs>
                    <RadialGradient
                        id="blueGlow"
                        cx="70%"
                        cy="65%"
                        rx="65%"
                        ry="65%"
                    >
                        <Stop
                            offset="0%"
                            stopColor="#2860FF"
                            stopOpacity="0.95"
                        />
                        <Stop
                            offset="45%"
                            stopColor="#2860FF"
                            stopOpacity="0.65"
                        />
                        <Stop
                            offset="100%"
                            stopColor="#2860FF"
                            stopOpacity="0"
                        />
                    </RadialGradient>
                </Defs>

                <Rect
                    width="400"
                    height="600"
                    fill="url(#blueGlow)"
                />
            </Svg>

            {/* Content goes here */}

        </View>
    </React.Fragment>
}