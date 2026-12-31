import React, { useCallback, useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleProp,
  useWindowDimensions,
  View,
  ViewStyle,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import ApplicationSurfaceElevationConstants from "../GlobalConstants/ApplicationSurfaceElevationConstants";
import SidePageHeaderStandardComponent, {
  SidePageHeaderActionItem,
  SidePageHeaderElevationSurface,
  SidePageHeaderStandardComponentProps,
} from "./SidePageHeaderStandardComponent";

/**
 * Full surface palette supported by {@link BottomSheetStandardComponent}.
 */
export interface BottomSheetElevationSurface
  extends SidePageHeaderElevationSurface {
  SCREEN_BACKGROUND: string;
}

/**
 * Props for {@link BottomSheetStandardComponent}.
 */
export interface BottomSheetStandardComponentProps {
  visible: boolean;
  onDismiss: () => void;
  title?: string;
  subtitle?: string;
  titleAlignment?: "center" | "left";
  showDismissButton?: boolean;
  dismissButtonName?: string;
  dismissButtonIcon?:
    | React.ReactNode
    | ((color: string, size: number) => React.ReactNode);
  leadingActions?: readonly SidePageHeaderActionItem[];
  trailingActions?: readonly SidePageHeaderActionItem[];
  headerProps?: Partial<SidePageHeaderStandardComponentProps>;
  elevationSurface?: BottomSheetElevationSurface;
  backgroundColor?: string;
  backdropColor?: string;
  heightRatio?: number;
  maxHeight?: number;
  borderTopRadius?: number;
  enableDragToDismiss?: boolean;
  dismissOnBackdropPress?: boolean;
  showDragHandle?: boolean;
  scrollable?: boolean;
  animationDurationMs?: number;
  contentContainerStyle?: StyleProp<ViewStyle>;
  sheetStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  testID?: string;
}

const SHEET_EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

function DefaultCloseIcon({
  color,
  size,
}: {
  color: string;
  size: number;
}): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18 6L6 18M6 6L18 18"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * Global reusable, customizable bottom sheet with Z1 elevated surface styling,
 * drag-to-dismiss gesture, backdrop fade, and a floating
 * {@link SidePageHeaderStandardComponent} featuring an "X" dismiss button.
 */
export default function BottomSheetStandardComponent({
  visible,
  onDismiss,
  title,
  subtitle,
  titleAlignment = "center",
  showDismissButton = true,
  dismissButtonName = "Close",
  dismissButtonIcon,
  leadingActions = [],
  trailingActions = [],
  headerProps,
  elevationSurface = ApplicationSurfaceElevationConstants.Z1_ELEVATED,
  backgroundColor,
  backdropColor = "rgba(0, 0, 0, 0.68)",
  heightRatio = 0.85,
  maxHeight,
  borderTopRadius = 28,
  enableDragToDismiss = true,
  dismissOnBackdropPress = true,
  showDragHandle = true,
  scrollable = true,
  animationDurationMs = 340,
  contentContainerStyle,
  sheetStyle,
  children,
  testID,
}: BottomSheetStandardComponentProps): React.JSX.Element | null {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const reducedMotion = useReducedMotion();

  const resolvedHeight = Math.min(
    maxHeight ?? windowHeight * heightRatio,
    windowHeight * 0.94
  );
  const resolvedBackground =
    backgroundColor ?? elevationSurface.SCREEN_BACKGROUND;

  const [isMounted, setIsMounted] = useState(visible);
  const translateY = useSharedValue(resolvedHeight);
  const backdropOpacity = useSharedValue(0);

  const finishClose = useCallback((): void => {
    setIsMounted(false);
    onDismiss();
  }, [onDismiss]);

  const animateClose = useCallback((): void => {
    if (reducedMotion) {
      translateY.set(resolvedHeight);
      backdropOpacity.set(0);
      finishClose();
      return;
    }

    backdropOpacity.set(
      withTiming(0, { duration: animationDurationMs * 0.85, easing: SHEET_EASE_OUT })
    );
    translateY.set(
      withTiming(
        resolvedHeight,
        { duration: animationDurationMs, easing: SHEET_EASE_OUT },
        (finished) => {
          if (finished) {
            scheduleOnRN(finishClose);
          }
        }
      )
    );
  }, [
    reducedMotion,
    resolvedHeight,
    animationDurationMs,
    translateY,
    backdropOpacity,
    finishClose,
  ]);

  useEffect(() => {
    if (visible) {
      setIsMounted(true);
      if (reducedMotion) {
        translateY.set(0);
        backdropOpacity.set(1);
        return;
      }
      translateY.set(resolvedHeight);
      backdropOpacity.set(0);
      translateY.set(
        withTiming(0, { duration: animationDurationMs, easing: SHEET_EASE_OUT })
      );
      backdropOpacity.set(
        withTiming(1, { duration: animationDurationMs, easing: SHEET_EASE_OUT })
      );
    } else if (isMounted) {
      if (reducedMotion) {
        translateY.set(resolvedHeight);
        backdropOpacity.set(0);
        setIsMounted(false);
        return;
      }
      backdropOpacity.set(
        withTiming(0, { duration: animationDurationMs * 0.85, easing: SHEET_EASE_OUT })
      );
      translateY.set(
        withTiming(
          resolvedHeight,
          { duration: animationDurationMs, easing: SHEET_EASE_OUT },
          (finished) => {
            if (finished) {
              scheduleOnRN(setIsMounted, false);
            }
          }
        )
      );
    }
  }, [
    visible,
    isMounted,
    reducedMotion,
    resolvedHeight,
    animationDurationMs,
    translateY,
    backdropOpacity,
  ]);

  const panGesture = Gesture.Pan()
    .enabled(enableDragToDismiss)
    .onUpdate((event) => {
      translateY.set(Math.max(0, event.translationY));
    })
    .onEnd((event) => {
      const shouldDismiss =
        event.translationY > Math.min(resolvedHeight * 0.28, 140) ||
        event.velocityY > 900;
      if (shouldDismiss) {
        scheduleOnRN(animateClose);
      } else {
        translateY.set(
          withTiming(0, {
            duration: animationDurationMs * 0.75,
            easing: SHEET_EASE_OUT,
          })
        );
      }
    });

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.get(),
  }));

  if (!isMounted) {
    return null;
  }

  return (
    <Modal
      testID={testID}
      visible={isMounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={animateClose}
    >
      <GestureHandlerRootView style={{ flex: 1, justifyContent: "flex-end" }}>
        {/* Dimmed backdrop */}
        <Animated.View
          style={[
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: backdropColor,
            },
            backdropAnimatedStyle,
          ]}
        >
          <Pressable
            style={{ flex: 1 }}
            onPress={dismissOnBackdropPress ? animateClose : undefined}
          />
        </Animated.View>

        {/* Elevated sheet surface */}
        <Animated.View
          style={[
            {
              height: resolvedHeight,
              backgroundColor: resolvedBackground,
              borderTopLeftRadius: borderTopRadius,
              borderTopRightRadius: borderTopRadius,
              borderTopWidth: 1,
              borderLeftWidth: 1,
              borderRightWidth: 1,
              borderColor: elevationSurface.CARD_BORDER,
              overflow: "hidden",
            },
            sheetAnimatedStyle,
            sheetStyle,
          ]}
        >
          {/* Full-bleed sheet body */}
          {scrollable ? (
            <ScrollView
              style={{ flex: 1, backgroundColor: resolvedBackground }}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[
                {
                  paddingHorizontal: 16,
                  paddingTop: 88,
                  paddingBottom: insets.bottom + 24,
                  gap: 16,
                },
                contentContainerStyle,
              ]}
            >
              {children}
            </ScrollView>
          ) : (
            <View
              style={[
                {
                  flex: 1,
                  backgroundColor: resolvedBackground,
                  paddingHorizontal: 16,
                  paddingTop: 88,
                  paddingBottom: insets.bottom + 24,
                },
                contentContainerStyle,
              ]}
            >
              {children}
            </View>
          )}

          {/* Floating header with default "X" dismiss button + drag handle */}
          <GestureDetector gesture={panGesture}>
            <View
              pointerEvents="box-none"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 92,
              }}
            >
              <SidePageHeaderStandardComponent
                title={title}
                subtitle={subtitle}
                titleAlignment={titleAlignment}
                showBackButton={showDismissButton}
                onBackPress={animateClose}
                backButtonName={dismissButtonName}
                backButtonIcon={
                  dismissButtonIcon ??
                  ((color, size) => (
                    <DefaultCloseIcon color={color} size={Math.max(size - 2, 16)} />
                  ))
                }
                leadingActions={leadingActions}
                trailingActions={trailingActions}
                elevationSurface={elevationSurface}
                topOffset={20}
                gradientHeight={88}
                {...headerProps}
              />

              {showDragHandle && (
                <View
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    top: 9,
                    left: 0,
                    right: 0,
                    alignItems: "center",
                    zIndex: 999,
                  }}
                >
                  <View
                    style={{
                      width: 38,
                      height: 4,
                      borderRadius: 999,
                      backgroundColor: "rgba(255, 255, 255, 0.22)",
                    }}
                  />
                </View>
              )}
            </View>
          </GestureDetector>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}
