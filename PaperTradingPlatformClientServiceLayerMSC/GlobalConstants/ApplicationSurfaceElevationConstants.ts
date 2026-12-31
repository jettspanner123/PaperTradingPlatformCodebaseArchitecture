/**
 * Surface lighting tokens for a single Z-elevation level.
 */
export interface SurfaceElevationSurface {
  readonly LEVEL: number;
  readonly SCREEN_BACKGROUND: string;
  readonly CARD_GRADIENT: readonly [string, string, ...string[]];
  readonly CONTROL_SURFACE: string;
  readonly TOP_GRADIENT_COLORS: readonly [string, string, ...string[]];
  readonly CARD_BORDER: string;
}

/**
 * Z-elevation surface lighting tokens.
 *
 * A virtual light source sits at the top of the Z-axis: base screens (Z0)
 * remain pitch black while screens and sheets pushed on top step closer to
 * the light with progressively lighter charcoal backgrounds, cards, and controls.
 */
export default class ApplicationSurfaceElevationConstants {
  public static readonly Z0_BASE: SurfaceElevationSurface = {
    LEVEL: 0,
    SCREEN_BACKGROUND: "#000000",
    CARD_GRADIENT: ["#18181B", "#151518", "#121214"] as const,
    CONTROL_SURFACE: "#141416",
    TOP_GRADIENT_COLORS: [
      "#000000",
      "rgba(0, 0, 0, 0.72)",
      "rgba(0, 0, 0, 0)",
    ] as const,
    CARD_BORDER: "rgba(255, 255, 255, 0.12)",
  };

  public static readonly Z1_ELEVATED: SurfaceElevationSurface = {
    LEVEL: 1,
    SCREEN_BACKGROUND: "#0B0B0D",
    CARD_GRADIENT: ["#1E1E22", "#1B1B1F", "#18181C"] as const,
    CONTROL_SURFACE: "#1C1C20",
    TOP_GRADIENT_COLORS: [
      "#0B0B0D",
      "rgba(11, 11, 13, 0.72)",
      "rgba(11, 11, 13, 0)",
    ] as const,
    CARD_BORDER: "rgba(255, 255, 255, 0.12)",
  };

  public static readonly Z2_ELEVATED: SurfaceElevationSurface = {
    LEVEL: 2,
    SCREEN_BACKGROUND: "#121215",
    CARD_GRADIENT: ["#25252A", "#212126", "#1D1D22"] as const,
    CONTROL_SURFACE: "#222227",
    TOP_GRADIENT_COLORS: [
      "#121215",
      "rgba(18, 18, 21, 0.72)",
      "rgba(18, 18, 21, 0)",
    ] as const,
    CARD_BORDER: "rgba(255, 255, 255, 0.14)",
  };

  public static readonly Z3_ELEVATED: SurfaceElevationSurface = {
    LEVEL: 3,
    SCREEN_BACKGROUND: "#19191D",
    CARD_GRADIENT: ["#2C2C32", "#28282E", "#232329"] as const,
    CONTROL_SURFACE: "#29292F",
    TOP_GRADIENT_COLORS: [
      "#19191D",
      "rgba(25, 25, 29, 0.72)",
      "rgba(25, 25, 29, 0)",
    ] as const,
    CARD_BORDER: "rgba(255, 255, 255, 0.15)",
  };

  public static readonly ELEVATION_LADDER: readonly SurfaceElevationSurface[] = [
    ApplicationSurfaceElevationConstants.Z0_BASE,
    ApplicationSurfaceElevationConstants.Z1_ELEVATED,
    ApplicationSurfaceElevationConstants.Z2_ELEVATED,
    ApplicationSurfaceElevationConstants.Z3_ELEVATED,
  ];

  public static getSurfaceForLevel(level: number): SurfaceElevationSurface {
    const maxIndex =
      ApplicationSurfaceElevationConstants.ELEVATION_LADDER.length - 1;
    const clampedIndex = Math.max(0, Math.min(Math.round(level), maxIndex));
    return ApplicationSurfaceElevationConstants.ELEVATION_LADDER[clampedIndex];
  }
}
