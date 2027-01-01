import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BlurView } from "expo-blur";
import Animated, {
  FadeInUp,
  FadeOutUp,
  LinearTransition,
  useReducedMotion,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import ApplicationZIndexConstants from "../GlobalConstants/ApplicationZIndexConstants";
import ApplicationToastService, {
  ApplicationToastItem,
  ApplicationToastType,
  useApplicationToastStore,
} from "../GlobalServices/ApplicationToastService";

interface ToastVisualTheme {
  tintColor: string;
  borderColor: string;
  iconColor: string;
}

const TOAST_THEME_BY_TYPE: Record<ApplicationToastType, ToastVisualTheme> = {
  success: {
    tintColor: "rgba(38, 161, 101, 0.22)",
    borderColor: "rgba(74, 222, 128, 0.42)",
    iconColor: "#4ADE80",
  },
  error: {
    tintColor: "rgba(239, 68, 68, 0.22)",
    borderColor: "rgba(248, 113, 113, 0.42)",
    iconColor: "#F87171",
  },
  message: {
    tintColor: "rgba(56, 189, 248, 0.18)",
    borderColor: "rgba(125, 211, 252, 0.36)",
    iconColor: "#38BDF8",
  },
};

function ToastIcon({
  type,
  color,
}: {
  type: ApplicationToastType;
  color: string;
}): React.JSX.Element {
  if (type === "success") {
    return (
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
        <Circle cx={12} cy={12} r={9.25} stroke={color} strokeWidth={1.9} />
        <Path
          d="M8.5 12.2L10.8 14.5L15.8 9.5"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  if (type === "error") {
    return (
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
        <Circle cx={12} cy={12} r={9.25} stroke={color} strokeWidth={1.9} />
        <Path
          d="M9.5 9.5L14.5 14.5M14.5 9.5L9.5 14.5"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9.25} stroke={color} strokeWidth={1.9} />
      <Path
        d="M12 11.2V16"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Circle cx={12} cy={8.2} r={1.1} fill={color} />
    </Svg>
  );
}

/**
 * Individual minimal floating pill toast with blurred translucent surface
 * and type-associated accent tint and border.
 */
export function ToastStandardPill({
  toast,
  onDismiss,
}: {
  toast: ApplicationToastItem;
  onDismiss: (id: string) => void;
}): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const theme = TOAST_THEME_BY_TYPE[toast.type];

  return (
    <Animated.View
      entering={
        reducedMotion
          ? undefined
          : FadeInUp.springify().damping(22).stiffness(260)
      }
      exiting={reducedMotion ? undefined : FadeOutUp.duration(180)}
      layout={
        reducedMotion
          ? undefined
          : LinearTransition.springify().damping(22).stiffness(260)
      }
      style={styles.pillShadowWrapper}
    >
      <Pressable
        onPress={() => onDismiss(toast.id)}
        accessibilityRole="alert"
        accessibilityLabel={toast.message}
        style={[styles.pillContainer, { borderColor: theme.borderColor }]}
      >
        <BlurView
          intensity={65}
          tint="dark"
          style={StyleSheet.absoluteFill}
        />
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: theme.tintColor },
          ]}
        />
        <View style={styles.pillContent}>
          <ToastIcon type={toast.type} color={theme.iconColor} />
          <Text
            numberOfLines={2}
            style={{ fontFamily: "Inter_500Medium" }}
            className="flex-1 text-[14px] leading-[18px] text-white"
          >
            {toast.message}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

/**
 * Global stackable floating top toast host. Mount once near the app root.
 */
export default function ToastStandardComponent(): React.JSX.Element | null {
  const insets = useSafeAreaInsets();
  const toasts = useApplicationToastStore((state) => state.toasts);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.hostContainer,
        {
          top: insets.top + 8,
          zIndex: ApplicationZIndexConstants.TOAST_INDEX,
        },
      ]}
    >
      {toasts.map((toast) => (
        <ToastStandardPill
          key={toast.id}
          toast={toast}
          onDismiss={(id) => ApplicationToastService.Current.Dismiss(id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hostContainer: {
    position: "absolute",
    left: 16,
    right: 16,
    gap: 8,
  },
  pillShadowWrapper: {
    width: "100%",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.38,
    shadowRadius: 18,
    elevation: 12,
  },
  pillContainer: {
    width: "100%",
    minHeight: 48,
    borderRadius: 999,
    borderWidth: 1,
    overflow: "hidden",
    backgroundColor: "rgba(14, 15, 18, 0.84)",
  },
  pillContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});
