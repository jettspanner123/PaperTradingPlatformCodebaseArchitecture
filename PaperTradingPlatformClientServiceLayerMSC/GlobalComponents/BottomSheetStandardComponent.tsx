import React, { useCallback, useEffect, useRef, useState } from "react";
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
import ApplicationZIndexConstants from "../GlobalConstants/ApplicationZIndexConstants";
import ApplicationKeyboardHelper from "../GlobalHelpers/ApplicationKeyboardHelper";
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
  showKeyboardDismissAction?: boolean;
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

function KeyboardDismissIcon({
  color,
  size,
}: {
  color: string;
  size: number;
}): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 9L12 15L18 9"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M6 19H18"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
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
  showKeyboardDismissAction = true,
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
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;
  const wasVisibleRef = useRef(false);
  const isKeyboardVisibleRef = useRef(false);
  const pendingCloseRef = useRef<{
    durationMs: number;
    notifyOnDismiss: boolean;
  } | null>(null);
  const pendingCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const translateY = useSharedValue(resolvedHeight);
  const animatedBaseHeight = useSharedValue(resolvedHeight);
  const backdropOpacity = useSharedValue(0);
  const keyboardHeight = useSharedValue(0);
  const keyboardActionProgress = useSharedValue(0);

  useEffect(() => {
    animatedBaseHeight.set(
      reducedMotion
        ? resolvedHeight
        : withTiming(resolvedHeight, {
            duration: 280,
            easing: SHEET_EASE_OUT,
          })
    );
  }, [resolvedHeight, reducedMotion, animatedBaseHeight]);

  const finishClose = useCallback((): void => {
    setIsMounted(false);
    onDismissRef.current();
  }, []);

  const performSheetClose = useCallback(
    (durationMs: number, notifyOnDismiss: boolean): void => {
      const dismissDistance = Math.min(
        resolvedHeight + keyboardHeight.get(),
        maxExpandedHeight
      );
      if (reducedMotion) {
        translateY.set(dismissDistance);
        backdropOpacity.set(0);
        if (notifyOnDismiss) {
          finishClose();
        } else {
          setIsMounted(false);
        }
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
              scheduleOnRN(notifyOnDismiss ? finishClose : setIsMounted, false);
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

  const flushPendingClose = useCallback((): void => {
    if (pendingCloseTimerRef.current) {
      clearTimeout(pendingCloseTimerRef.current);
      pendingCloseTimerRef.current = null;
    }
    const pending = pendingCloseRef.current;
    if (pending) {
      pendingCloseRef.current = null;
      performSheetClose(pending.durationMs, pending.notifyOnDismiss);
    }
  }, [performSheetClose]);

  useEffect(() => {
    if (!avoidKeyboard || !isMounted) {
      isKeyboardVisibleRef.current = false;
      setIsKeyboardVisible(false);
      keyboardHeight.set(0);
      keyboardActionProgress.set(0);
      return;
    }

    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (event) => {
      const nextKbHeight = event.endCoordinates?.height ?? 0;
      const duration = Math.max(event.duration || 260, 180);
      isKeyboardVisibleRef.current = true;
      setIsKeyboardVisible(true);
      keyboardHeight.set(
        reducedMotion
          ? nextKbHeight
          : withTiming(nextKbHeight, { duration, easing: SHEET_EASE_OUT })
      );
      keyboardActionProgress.set(
        reducedMotion
          ? 1
          : withTiming(1, { duration: 240, easing: SHEET_EASE_OUT })
      );
    });

    const hideSub = Keyboard.addListener(hideEvent, (event) => {
      const duration = Math.max(event.duration || 240, 180);
      isKeyboardVisibleRef.current = false;
      setIsKeyboardVisible(false);
      keyboardHeight.set(
        reducedMotion
          ? 0
          : withTiming(0, { duration, easing: SHEET_EASE_OUT })
      );
      keyboardActionProgress.set(
        reducedMotion
          ? 0
          : withTiming(0, { duration: 220, easing: SHEET_EASE_OUT })
      );
    });

    const didHideSub = Keyboard.addListener("keyboardDidHide", () => {
      flushPendingClose();
    });

    return () => {
      showSub.remove();
      hideSub.remove();
      didHideSub.remove();
    };
  }, [
    avoidKeyboard,
    isMounted,
    reducedMotion,
    keyboardHeight,
    keyboardActionProgress,
    flushPendingClose,
  ]);

  const scheduleSheetClose = useCallback(
    (durationMs: number, notifyOnDismiss: boolean): void => {
      if (isKeyboardVisibleRef.current && !reducedMotion) {
        pendingCloseRef.current = { durationMs, notifyOnDismiss };
        ApplicationKeyboardHelper.Current.DismissKeyboard(true);
        if (pendingCloseTimerRef.current) {
          clearTimeout(pendingCloseTimerRef.current);
        }
        pendingCloseTimerRef.current = setTimeout(() => {
          flushPendingClose();
        }, 320);
        return;
      }
      performSheetClose(durationMs, notifyOnDismiss);
    },
    [reducedMotion, performSheetClose, flushPendingClose]
  );

  const animateCloseWithDuration = useCallback(
    (durationMs: number): void => {
      scheduleSheetClose(durationMs, true);
    },
    [scheduleSheetClose]
  );

  const animateClose = useCallback((): void => {
    animateCloseWithDuration(animationDurationMs);
  }, [animateCloseWithDuration, animationDurationMs]);

  useEffect(() => {
    if (visible === wasVisibleRef.current) {
      return;
    }
    wasVisibleRef.current = visible;

    if (visible) {
      pendingCloseRef.current = null;
      if (pendingCloseTimerRef.current) {
        clearTimeout(pendingCloseTimerRef.current);
        pendingCloseTimerRef.current = null;
      }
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
      scheduleSheetClose(animationDurationMs, false);
    }
  }, [
    visible,
    isMounted,
    reducedMotion,
    resolvedHeight,
    animationDurationMs,
    translateY,
    backdropOpacity,
    scheduleSheetClose,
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
      animatedBaseHeight.get() + keyboardHeight.get(),
      maxExpandedHeight
    );
    return {
      height: expandedHeight,
      transform: [{ translateY: translateY.get() }],
    };
  }, [maxExpandedHeight]);

  const footerAnimatedStyle = useAnimatedStyle(
    () => ({
      bottom: Math.max(keyboardHeight.get() + 12, baseFooterBottom),
    }),
    [baseFooterBottom]
  );

  const keyboardActionAnimatedStyle = useAnimatedStyle(() => ({
    opacity: keyboardActionProgress.get(),
    transform: [
      {
        scale: 0.4 + keyboardActionProgress.get() * 0.6,
      },
    ],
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

                  {showKeyboardDismissAction && avoidKeyboard && (
                    <Animated.View
                      pointerEvents={isKeyboardVisible ? "auto" : "none"}
                      style={[
                        {
                          position: "absolute",
                          top: 18,
                          right: 16,
                          zIndex: ApplicationZIndexConstants.NAVIGATION_BAR_INDEX + 1,
                        },
                        keyboardActionAnimatedStyle,
                      ]}
                    >
                      <Pressable
                        onPress={() =>
                          ApplicationKeyboardHelper.Current.DismissKeyboard(true)
                        }
                        accessibilityRole="button"
                        accessibilityLabel="Dismiss keyboard"
                        style={{
                          width: 49,
                          height: 49,
                          borderRadius: 999,
                          borderWidth: 1,
                          borderColor: resolvedElevation.CARD_BORDER,
                          backgroundColor: resolvedElevation.CONTROL_SURFACE,
                          alignItems: "center",
                          justifyContent: "center",
                          shadowColor: "#000000",
                          shadowOffset: { width: 0, height: 10 },
                          shadowOpacity: 0.35,
                          shadowRadius: 18,
                          elevation: 10,
                        }}
                        className="active:opacity-80"
                      >
                        <KeyboardDismissIcon color="#FFFFFF" size={20} />
                      </Pressable>
                    </Animated.View>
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
