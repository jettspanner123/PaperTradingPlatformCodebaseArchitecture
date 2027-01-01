import React, { forwardRef, useState } from "react";
import {
  NativeSyntheticEvent,
  Pressable,
  StyleProp,
  TargetedEvent,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { useSurfaceElevation } from "../GlobalConfigurations/ApplicationSurfaceElevationContext";
import { SurfaceElevationSurface } from "../GlobalConstants/ApplicationSurfaceElevationConstants";

/**
 * Props for {@link TextFieldStandardComponent}.
 */
export interface TextFieldStandardComponentProps
  extends Omit<TextInputProps, "style"> {
  label?: string;
  helperText?: string;
  errorText?: string;
  prefix?: string;
  suffix?: string;
  leadingSlot?: React.ReactNode;
  trailingSlot?: React.ReactNode;
  showClearButton?: boolean;
  showErrorMessage?: boolean;
  onClear?: () => void;
  elevationSurface?: SurfaceElevationSurface;
  height?: number;
  borderRadius?: number;
  borderWidth?: number;
  backgroundColor?: string;
  borderColor?: string;
  focusedBorderColor?: string;
  errorBorderColor?: string;
  horizontalPadding?: number;
  gap?: number;
  fontSize?: number;
  fontFamily?: string;
  textColor?: string;
  prefixColor?: string;
  labelColor?: string;
  helperColor?: string;
  errorColor?: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputWrapperStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  labelStyle?: StyleProp<TextStyle>;
  helperStyle?: StyleProp<TextStyle>;
  errorStyle?: StyleProp<TextStyle>;
}

/**
 * Global reusable, customizable text field that adapts to the active
 * Z-elevation surface and supports labels, prefixes/suffixes, slots,
 * focus highlights, clear action, and validation states.
 */
const TextFieldStandardComponent = forwardRef<
  React.ComponentRef<typeof TextInput>,
  TextFieldStandardComponentProps
>(function TextFieldStandardComponent(
  {
    label,
    helperText,
    errorText,
    prefix,
    suffix,
    leadingSlot,
    trailingSlot,
    showClearButton = false,
    showErrorMessage = true,
    onClear,
    elevationSurface,
    height = 56,
    borderRadius = 20,
    borderWidth = 1,
    backgroundColor,
    borderColor,
    focusedBorderColor = "rgba(255, 255, 255, 0.34)",
    errorBorderColor = "#FF6B6B",
    horizontalPadding = 18,
    gap = 8,
    fontSize = 18,
    fontFamily = "Inter_500Medium",
    textColor = "#FFFFFF",
    prefixColor = "#8D929C",
    labelColor = "#8D929C",
    helperColor = "#7D828C",
    errorColor = "#FF6B6B",
    placeholderTextColor = "#6B707A",
    containerStyle,
    inputWrapperStyle,
    inputStyle,
    labelStyle,
    helperStyle,
    errorStyle,
    value,
    onChangeText,
    onFocus,
    onBlur,
    editable = true,
    ...rest
  },
  ref
): React.JSX.Element {
  const { surface: contextSurface } = useSurfaceElevation();
  const resolvedSurface = elevationSurface ?? contextSurface;
  const [isFocused, setIsFocused] = useState(false);

  const hasError = Boolean(errorText && errorText.trim().length > 0);
  const resolvedBg = backgroundColor ?? resolvedSurface.CONTROL_SURFACE;
  const resolvedBorderColor = hasError
    ? errorBorderColor
    : isFocused
      ? focusedBorderColor
      : (borderColor ?? resolvedSurface.CARD_BORDER);

  const handleFocus = (e: NativeSyntheticEvent<TargetedEvent>): void => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: NativeSyntheticEvent<TargetedEvent>): void => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const handleClear = (): void => {
    onChangeText?.("");
    onClear?.();
  };

  const showClear =
    showClearButton && editable && typeof value === "string" && value.length > 0;

  return (
    <View style={[{ gap: 8 }, containerStyle]}>
      {Boolean(label) && (
        <Text
          style={[
            {
              fontFamily: "Inter_500Medium",
              fontSize: 13,
              lineHeight: 17,
              color: hasError ? errorColor : labelColor,
            },
            labelStyle,
          ]}
        >
          {label}
        </Text>
      )}

      <View
        style={[
          {
            height,
            borderRadius,
            borderWidth,
            borderColor: resolvedBorderColor,
            backgroundColor: resolvedBg,
            paddingHorizontal: horizontalPadding,
            flexDirection: "row",
            alignItems: "center",
            gap,
            opacity: editable ? 1 : 0.6,
          },
          inputWrapperStyle,
        ]}
      >
        {leadingSlot}

        {Boolean(prefix) && (
          <Text
            style={{
              fontFamily,
              fontSize,
              color: prefixColor,
            }}
          >
            {prefix}
          </Text>
        )}

        <TextInput
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          editable={editable}
          placeholderTextColor={placeholderTextColor}
          style={[
            {
              flex: 1,
              fontFamily,
              fontSize,
              color: textColor,
              paddingVertical: 0,
            },
            inputStyle,
          ]}
          {...rest}
        />

        {Boolean(suffix) && (
          <Text
            style={{
              fontFamily,
              fontSize: Math.max(fontSize - 2, 13),
              color: prefixColor,
            }}
          >
            {suffix}
          </Text>
        )}

        {showClear && (
          <Pressable
            onPress={handleClear}
            accessibilityRole="button"
            accessibilityLabel="Clear input"
            hitSlop={8}
            className="items-center justify-center active:opacity-70"
          >
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path
                d="M18 6L6 18M6 6L18 18"
                stroke="#8D929C"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
        )}

        {trailingSlot}
      </View>

      {hasError && showErrorMessage ? (
        <Text
          style={[
            {
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              lineHeight: 16,
              color: errorColor,
            },
            errorStyle,
          ]}
        >
          {errorText}
        </Text>
      ) : Boolean(helperText) ? (
        <Text
          style={[
            {
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              lineHeight: 16,
              color: helperColor,
            },
            helperStyle,
          ]}
        >
          {helperText}
        </Text>
      ) : null}
    </View>
  );
});

export default TextFieldStandardComponent;
