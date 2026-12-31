/**
 * Z-elevation surface lighting tokens.
 *
 * A virtual light source sits at the top of the Z-axis: base screens (Z0)
 * remain pitch black while screens pushed on top step closer to the light
 * with progressively lighter charcoal backgrounds, cards, and controls.
 */
export default class ApplicationSurfaceElevationConstants {
  public static readonly Z0_BASE = {
    SCREEN_BACKGROUND: "#000000",
    CARD_GRADIENT: ["#18181B", "#151518", "#121214"] as const,
    CONTROL_SURFACE: "#141416",
    TOP_GRADIENT_COLORS: [
      "#000000",
      "rgba(0, 0, 0, 0.86)",
      "rgba(0, 0, 0, 0)",
    ] as const,
    CARD_BORDER: "rgba(255, 255, 255, 0.12)",
  } as const;

  public static readonly Z1_ELEVATED = {
    SCREEN_BACKGROUND: "#0B0B0D",
    CARD_GRADIENT: ["#1E1E22", "#1B1B1F", "#18181C"] as const,
    CONTROL_SURFACE: "#1C1C20",
    TOP_GRADIENT_COLORS: [
      "#0B0B0D",
      "rgba(11, 11, 13, 0.88)",
      "rgba(11, 11, 13, 0)",
    ] as const,
    CARD_BORDER: "rgba(255, 255, 255, 0.12)",
  } as const;

  public static readonly Z2_ELEVATED = {
    SCREEN_BACKGROUND: "#121215",
    CARD_GRADIENT: ["#25252A", "#212126", "#1D1D22"] as const,
    CONTROL_SURFACE: "#222227",
    TOP_GRADIENT_COLORS: [
      "#121215",
      "rgba(18, 18, 21, 0.88)",
      "rgba(18, 18, 21, 0)",
    ] as const,
    CARD_BORDER: "rgba(255, 255, 255, 0.14)",
  } as const;
}
