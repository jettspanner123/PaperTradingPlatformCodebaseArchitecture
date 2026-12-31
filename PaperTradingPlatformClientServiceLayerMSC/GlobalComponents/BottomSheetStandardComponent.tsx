import React, { useCallback, useEffect, useState } from "react";
import {
  Keyboard,
  Modal,
  Platform,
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
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import {
  SurfaceElevationProvider,
  useSurfaceElevation,
} from "../GlobalConfigurations/ApplicationSurfaceElevationContext";
import { SurfaceElevationSurface } from "../GlobalConstants/ApplicationSurfaceElevationConstants";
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
  subtitle?: React.ReactNode;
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
  avoidKeyboard?: boolean;
  animationDurationMs?: number;
  contentContainerStyle?: StyleProp<ViewStyle>;
  sheetStyle?: StyleProp<ViewStyle>;
  footer?: React.ReactNode;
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
  elevationSurface,
  backgroundColor,
  backdropColor = "rgba(0, 0, 0, 0.78)",
  heightRatio = 0.85,
  maxHeight,
  borderTopRadius = 38,
  enableDragToDismiss = true,
  dismissOnBackdropPress = true,
  showDragHandle = false,
  scrollable = true,
  avoidKeyboard = true,
  animationDurationMs = 340,
  contentContainerStyle,
  sheetStyle,
  footer,
  children,
  testID,
}: BottomSheetStandardComponentProps): React.JSX.Element | null {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const { nextLevel, nextSurface } = useSurfaceElevation();

  const resolvedElevation = elevationSurface ?? nextSurface;
  const resolvedLevel =
    (resolvedElevation as Partial<SurfaceElevationSurface>).LEVEL ?? nextLevel;

  const resolvedHeight = Math.min(
    maxHeight ?? windowHeight * heightRatio,
    windowHeight * 0.94
  );
  const maxExpandedHeight = Math.max(
    resolvedHeight,
    windowHeight - insets.top - 12
  );
  const baseFooterBottom = Math.max(insets.bottom, 16);
  const resolvedBackground =
    backgroundColor ?? resolvedElevation.SCREEN_BACKGROUND;

  const [isMounted, setIsMounted] = useState(visible);
  const translateY = useSharedValue(resolvedHeight);
  const backdropOpacity = useSharedValue(0);
  const keyboardHeight = useSharedValue(0);

  useEffect(() => {
    if (!avoidKeyboard || !visible) {
      keyboardHeight.set(0);
      return;
    }

    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (event) => {
      const nextKbHeight = event.endCoordinates?.height ?? 0;
      const duration = Math.max(event.duration || 260, 180);
      keyboardHeight.set(
        reducedMotion
          ? nextKbHeight
          : withTiming(nextKbHeight, { duration, easing: SHEET_EASE_OUT })
      );
    });

    const hideSub = Keyboard.addListener(hideEvent, (event) => {
      const duration = Math.max(event.duration || 240, 180);
      keyboardHeight.set(
        reducedMotion
          ? 0
          : withTiming(0, { duration, easing: SHEET_EASE_OUT })
      );
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [avoidKeyboard, visible, reducedMotion, keyboardHeight]);

  const finishClose = useCallback((): void => {
    setIsMounted(false);
    onDismiss();
  }, [onDismiss]);

  const animateCloseWithDuration = useCallback(
    (durationMs: number): void => {
      Keyboard.dismiss();
      const dismissDistance = Math.min(
        resolvedHeight + keyboardHeight.get(),
        maxExpandedHeight
      );
      if (reducedMotion) {
        translateY.set(dismissDistance);
        backdropOpacity.set(0);
        finishClose();
        return;
      }

      backdropOpacity.set(
        withTiming(0, {
          duration: Math.max(durationMs * 0.85, 100),
          easing: SHEET_EASE_OUT,
        })
      );
      translateY.set(
        withTiming(
          dismissDistance,
          { duration: durationMs, easing: SHEET_EASE_OUT },
          (finished) => {
            if (finished) {
              scheduleOnRN(finishClose);
            }
          }
        )
      );
    },
    [
      reducedMotion,
      resolvedHeight,
      maxExpandedHeight,
      keyboardHeight,
      translateY,
      backdropOpacity,
      finishClose,
    ]
  );

  const animateClose = useCallback((): void => {
    animateCloseWithDuration(animationDurationMs);
  }, [animateCloseWithDuration, animationDurationMs]);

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
    .activeOffsetY([-4, 4])
    .failOffsetX([-20, 20])
    .onUpdate((event) => {
      // Apply physical drag resistance so the sheet feels weighted rather than weightless.
      const nextY =
        event.translationY >= 0
          ? (event.translationY * 0.82) /
            (1 + event.translationY / (resolvedHeight * 2.2))
          : Math.max(-20, event.translationY * 0.1);
      translateY.set(nextY);
      backdropOpacity.set(
        Math.max(0, Math.min(1, 1 - Math.max(0, nextY) / resolvedHeight))
      );
    })
    .onEnd((event) => {
      const currentY = Math.max(0, translateY.get());
      const shouldDismiss =
        currentY > Math.min(resolvedHeight * 0.22, 115) ||
        event.velocityY > 520;
      if (shouldDismiss) {
        const remainingDistance = Math.max(resolvedHeight - currentY, 0);
        const dampedSpeed = Math.max(event.velocityY * 0.6, 480);
        const velocityDuration = Math.max(
          260,
          Math.min(animationDurationMs, (remainingDistance / dampedSpeed) * 1000)
        );
        scheduleOnRN(animateCloseWithDuration, velocityDuration);
      } else {
        translateY.set(
          withSpring(0, {
            mass: 1.5,
            damping: 22,
            stiffness: 190,
            velocity: event.velocityY,
          })
        );
        backdropOpacity.set(
          withTiming(1, {
            duration: animationDurationMs * 0.6,
            easing: SHEET_EASE_OUT,
          })
        );
      }
    });

  const sheetAnimatedStyle = useAnimatedStyle(() => {
    const expandedHeight = Math.min(
      resolvedHeight + keyboardHeight.get(),
      maxExpandedHeight
    );
    return {
      height: expandedHeight,
      transform: [{ translateY: translateY.get() }],
    };
  }, [resolvedHeight, maxExpandedHeight]);

  const footerAnimatedStyle = useAnimatedStyle(
    () => ({
      bottom: Math.max(keyboardHeight.get() + 12, baseFooterBottom),
    }),
    [baseFooterBottom]
  );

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

        {/* Elevated sheet surface (keep overflow: "hidden" inside so corner borders stay crisp) */}
        <Animated.View
          style={[
            {
              backgroundColor: resolvedBackground,
              borderTopLeftRadius: borderTopRadius,
              borderTopRightRadius: borderTopRadius,
              borderTopWidth: 1,
              borderLeftWidth: 1,
              borderRightWidth: 1,
              borderColor: resolvedElevation.CARD_BORDER,
            },
            sheetAnimatedStyle,
            sheetStyle,
          ]}
        >
          <SurfaceElevationProvider level={resolvedLevel}>
            <View
              style={{
                flex: 1,
                borderTopLeftRadius: Math.max(borderTopRadius - 1, 0),
                borderTopRightRadius: Math.max(borderTopRadius - 1, 0),
                overflow: "hidden",
              }}
            >
              {/* Full-bleed sheet body */}
              {scrollable ? (
                <ScrollView
                  style={{ flex: 1, backgroundColor: resolvedBackground }}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  keyboardDismissMode="interactive"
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

              {footer && (
                <Animated.View
                  pointerEvents="box-none"
                  style={[
                    {
                      position: "absolute",
                      left: 16,
                      right: 16,
                      zIndex: 20,
                    },
                    footerAnimatedStyle,
                  ]}
                >
                  {footer}
                </Animated.View>
              )}

              {/* Draggable floating header with default "X" dismiss button */}
              <GestureDetector gesture={panGesture}>
                <View
                  pointerEvents="auto"
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 92,
                    backgroundColor: "transparent",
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
                        <DefaultCloseIcon
                          color={color}
                          size={Math.max(size - 2, 16)}
                        />
                      ))
                    }
                    leadingActions={leadingActions}
                    trailingActions={trailingActions}
                    elevationSurface={resolvedElevation}
                    topOffset={18}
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
            </View>
          </SurfaceElevationProvider>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}
