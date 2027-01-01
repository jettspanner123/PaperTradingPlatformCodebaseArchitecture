import React from "react";
import {
  Pressable,
  StyleProp,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import MaskedView from "@react-native-masked-view/masked-view";
import { BlurTint, BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { useSurfaceElevation } from "../GlobalConfigurations/ApplicationSurfaceElevationContext";
import ApplicationZIndexConstants from "../GlobalConstants/ApplicationZIndexConstants";

/**
 * Single leading or trailing action button configuration for
 * {@link SidePageHeaderStandardComponent}.
 */
export interface SidePageHeaderActionItem {
  name: string;
  icon?: React.ReactNode | ((color: string, size: number) => React.ReactNode);
  onPress: () => void;
  showLabel?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  buttonStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  badgeDot?: boolean;
  badgeColor?: string;
  testID?: string;
}

/**
 * Surface lighting tokens consumed by {@link SidePageHeaderStandardComponent}.
 */
export interface SidePageHeaderElevationSurface {
  CONTROL_SURFACE: string;
  CARD_BORDER: string;
  TOP_GRADIENT_COLORS: readonly [string, string, ...string[]];
}

/**
 * Props for {@link SidePageHeaderStandardComponent}.
 */
export interface SidePageHeaderStandardComponentProps {
  title?: string;
  subtitle?: React.ReactNode;
  titleAlignment?: "center" | "left";
  showBackButton?: boolean;
  onBackPress?: () => void;
  backButtonName?: string;
  backButtonIcon?:
    | React.ReactNode
    | ((color: string, size: number) => React.ReactNode);
  leadingActions?: readonly SidePageHeaderActionItem[];
  trailingActions?: readonly SidePageHeaderActionItem[];
  elevationSurface?: SidePageHeaderElevationSurface;
  showTopGradient?: boolean;
  showBlur?: boolean;
  blurIntensity?: number;
  blurTint?: BlurTint;
  gradientColors?: readonly [string, string, ...string[]];
  gradientLocations?: readonly [number, number, ...number[]];
  gradientHeight?: number;
  buttonSize?: number;
  iconSize?: number;
  iconColor?: string;
  buttonBackgroundColor?: string;
  buttonBorderColor?: string;
  buttonBorderWidth?: number;
  titleColor?: string;
  subtitleColor?: string;
  horizontalPadding?: number;
  topOffset?: number;
  actionGap?: number;
  underlayZIndex?: number;
  headerZIndex?: number;
  containerStyle?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  subtitleStyle?: StyleProp<TextStyle>;
  renderCenter?: () => React.ReactNode;
  renderActionButton?: (
    action: SidePageHeaderActionItem,
    placement: "leading" | "trailing"
  ) => React.ReactNode;
  testID?: string;
}

const TypedMaskedView = MaskedView as unknown as React.ComponentType<{
  pointerEvents?: "none" | "box-none" | "box-only" | "auto";
  style?: StyleProp<ViewStyle>;
  maskElement: React.ReactElement;
  children?: React.ReactNode;
}>;

function DefaultBackChevron({
  color,
  size,
}: {
  color: string;
  size: number;
}): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 6L9 12L15 18"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * Global floating header for pushed/side pages with an inverted top gradient
 * underlay, centered or left-aligned title, default back button, and
 * customizable leading/trailing action buttons.
 */
export default function SidePageHeaderStandardComponent({
  title,
  subtitle,
  titleAlignment,
  showBackButton = true,
  onBackPress,
  backButtonName = "Go back",
  backButtonIcon,
  leadingActions = [],
  trailingActions = [],
  elevationSurface,
  showTopGradient = true,
  showBlur = true,
  blurIntensity = 45,
  blurTint = "dark",
  gradientColors,
  gradientLocations = [0, 0.55, 1],
  gradientHeight,
  buttonSize = 49,
  iconSize = 22,
  iconColor = "#FFFFFF",
  buttonBackgroundColor,
  buttonBorderColor,
  buttonBorderWidth = 1,
  titleColor = "#FFFFFF",
  subtitleColor = "#8D929C",
  horizontalPadding = 16,
  topOffset,
  actionGap = 8,
  underlayZIndex = ApplicationZIndexConstants.NAVIGATION_BAR_UNDERLAY_INDEX,
  headerZIndex = ApplicationZIndexConstants.NAVIGATION_BAR_INDEX,
  containerStyle,
  titleStyle,
  subtitleStyle,
  renderCenter,
  renderActionButton,
  testID,
}: SidePageHeaderStandardComponentProps): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { surface: contextElevationSurface } = useSurfaceElevation();
  const resolvedElevationSurface = elevationSurface ?? contextElevationSurface;

  const resolvedTitleAlignment =
    titleAlignment ?? (trailingActions.length > 1 ? "left" : "center");

  const resolvedGradientColors =
    gradientColors ?? resolvedElevationSurface.TOP_GRADIENT_COLORS;
  const resolvedGradientHeight = gradientHeight ?? insets.top + 96;
  const resolvedTopOffset = topOffset ?? insets.top + 8;
  const resolvedButtonBg =
    buttonBackgroundColor ?? resolvedElevationSurface.CONTROL_SURFACE;
  const resolvedButtonBorder =
    buttonBorderColor ?? resolvedElevationSurface.CARD_BORDER;

  const handleDefaultBack = (): void => {
    if (onBackPress) {
      onBackPress();
      return;
    }
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const resolvedLeadingActions: SidePageHeaderActionItem[] = showBackButton
    ? [
        {
          name: backButtonName,
          icon:
            backButtonIcon ??
            ((color, size) => <DefaultBackChevron color={color} size={size} />),
          onPress: handleDefaultBack,
          accessibilityLabel: backButtonName,
        },
        ...leadingActions,
      ]
    : [...leadingActions];

  const renderAction = (
    action: SidePageHeaderActionItem,
    placement: "leading" | "trailing"
  ): React.ReactNode => {
    if (renderActionButton) {
      return (
        <React.Fragment key={`${placement}-${action.name}`}>
          {renderActionButton(action, placement)}
        </React.Fragment>
      );
    }

    const resolvedIcon =
      typeof action.icon === "function"
        ? action.icon(iconColor, iconSize)
        : action.icon;

    const isPill = Boolean(action.showLabel);

    return (
      <Pressable
        key={`${placement}-${action.name}`}
        testID={action.testID}
        disabled={action.disabled}
        onPress={action.onPress}
        accessibilityRole="button"
        accessibilityLabel={action.accessibilityLabel ?? action.name}
        accessibilityState={{ disabled: Boolean(action.disabled) }}
        style={[
          {
            height: buttonSize,
            minWidth: buttonSize,
            width: isPill ? undefined : buttonSize,
            paddingHorizontal: isPill ? 16 : 0,
            borderRadius: 999,
            borderWidth: buttonBorderWidth,
            borderColor: resolvedButtonBorder,
            backgroundColor: resolvedButtonBg,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            opacity: action.disabled ? 0.45 : 1,
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.35,
            shadowRadius: 18,
            elevation: 10,
          },
          action.buttonStyle,
        ]}
        className="active:opacity-80"
      >
        {resolvedIcon}
        {action.badgeDot && (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 3,
              right: 3,
              width: 9,
              height: 9,
              borderRadius: 999,
              backgroundColor: action.badgeColor ?? "#26A165",
              borderWidth: 1.5,
              borderColor: "#0B0B0D",
            }}
          />
        )}
        {isPill && (
          <Text
            numberOfLines={1}
            style={[
              {
                fontFamily: "Inter_500Medium",
                fontSize: 14,
                color: iconColor,
              },
              action.labelStyle,
            ]}
          >
            {action.name}
          </Text>
        )}
      </Pressable>
    );
  };

  const titleContent = renderCenter ? (
    renderCenter()
  ) : title || subtitle ? (
    <View
      style={{
        alignItems:
          resolvedTitleAlignment === "center" ? "center" : "flex-start",
      }}
    >
      {Boolean(title) && (
        <Text
          numberOfLines={1}
          style={[
            {
              fontFamily: "Inter_500Medium",
              fontSize: 19,
              lineHeight: 24,
              letterSpacing: -0.3,
              color: titleColor,
              textAlign: resolvedTitleAlignment === "center" ? "center" : "left",
            },
            titleStyle,
          ]}
        >
          {title}
        </Text>
      )}
      {Boolean(subtitle) &&
        (typeof subtitle === "string" || typeof subtitle === "number" ? (
          <Text
            numberOfLines={1}
            style={[
              {
                fontFamily: "Inter_400Regular",
                fontSize: 12,
                lineHeight: 16,
                color: subtitleColor,
                textAlign:
                  resolvedTitleAlignment === "center" ? "center" : "left",
              },
              subtitleStyle,
            ]}
          >
            {subtitle}
          </Text>
        ) : (
          subtitle
        ))}
    </View>
  ) : null;

  return (
    <>
      {showTopGradient && showBlur && (
        <TypedMaskedView
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: resolvedGradientHeight,
            zIndex: underlayZIndex,
          }}
          maskElement={
            <LinearGradient
              colors={["#000000", "rgba(0, 0, 0, 0.78)", "rgba(0, 0, 0, 0)"]}
              locations={gradientLocations}
              style={{ flex: 1 }}
            />
          }
        >
          <BlurView
            intensity={blurIntensity}
            tint={blurTint}
            style={{ flex: 1 }}
          />
        </TypedMaskedView>
      )}

      {showTopGradient && (
        <LinearGradient
          pointerEvents="none"
          colors={resolvedGradientColors}
          locations={gradientLocations}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: resolvedGradientHeight,
            zIndex: underlayZIndex,
          }}
        />
      )}

      <View
        testID={testID}
        pointerEvents="box-none"
        style={[
          {
            position: "absolute",
            left: horizontalPadding,
            right: horizontalPadding,
            top: resolvedTopOffset,
            height: buttonSize,
            zIndex: headerZIndex,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          },
          containerStyle,
        ]}
      >
        <View
          pointerEvents="box-none"
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: actionGap,
            zIndex: 1,
          }}
        >
          {resolvedLeadingActions.map((action) =>
            renderAction(action, "leading")
          )}
        </View>

        {resolvedTitleAlignment === "left" && (
          <View
            pointerEvents="box-none"
            style={{ flex: 1, paddingHorizontal: 12 }}
          >
            {titleContent}
          </View>
        )}

        <View
          pointerEvents="box-none"
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: actionGap,
            zIndex: 1,
          }}
        >
          {trailingActions.map((action) => renderAction(action, "trailing"))}
        </View>

        {resolvedTitleAlignment === "center" && titleContent && (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: buttonSize + 12,
              right: buttonSize + 12,
              top: 0,
              bottom: 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {titleContent}
          </View>
        )}
      </View>
    </>
  );
}
