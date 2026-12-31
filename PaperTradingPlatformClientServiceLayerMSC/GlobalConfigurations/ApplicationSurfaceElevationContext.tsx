import React, { createContext, useContext, useMemo } from "react";
import ApplicationSurfaceElevationConstants, {
  SurfaceElevationSurface,
} from "../GlobalConstants/ApplicationSurfaceElevationConstants";

interface SurfaceElevationContextValue {
  level: number;
  surface: SurfaceElevationSurface;
  nextLevel: number;
  nextSurface: SurfaceElevationSurface;
}

const DEFAULT_VALUE: SurfaceElevationContextValue = {
  level: 0,
  surface: ApplicationSurfaceElevationConstants.Z0_BASE,
  nextLevel: 1,
  nextSurface: ApplicationSurfaceElevationConstants.Z1_ELEVATED,
};

const SurfaceElevationContext =
  createContext<SurfaceElevationContextValue>(DEFAULT_VALUE);

/**
 * Provides the active Z-elevation surface level to descendants.
 * When `stepUp` is true, automatically increments the parent's level by 1.
 */
export function SurfaceElevationProvider({
  level,
  stepUp = false,
  children,
}: {
  level?: number;
  stepUp?: boolean;
  children: React.ReactNode;
}): React.JSX.Element {
  const parent = useContext(SurfaceElevationContext);
  const maxLevel =
    ApplicationSurfaceElevationConstants.ELEVATION_LADDER.length - 1;

  const resolvedLevel =
    level !== undefined
      ? Math.max(0, Math.min(level, maxLevel))
      : stepUp
        ? Math.min(parent.level + 1, maxLevel)
        : parent.level;

  const value = useMemo<SurfaceElevationContextValue>(() => {
    const nextLevel = Math.min(resolvedLevel + 1, maxLevel);
    return {
      level: resolvedLevel,
      surface: ApplicationSurfaceElevationConstants.getSurfaceForLevel(
        resolvedLevel
      ),
      nextLevel,
      nextSurface:
        ApplicationSurfaceElevationConstants.getSurfaceForLevel(nextLevel),
    };
  }, [resolvedLevel, maxLevel]);

  return (
    <SurfaceElevationContext.Provider value={value}>
      {children}
    </SurfaceElevationContext.Provider>
  );
}

/**
 * Returns the current Z-elevation level and surface tokens, plus the
 * stepped-up `nextSurface` for overlays/sheets presented on top of it.
 */
export function useSurfaceElevation(): SurfaceElevationContextValue {
  return useContext(SurfaceElevationContext);
}

/**
 * Wraps a pushed screen component so it automatically steps up one Z-elevation
 * level closer to the top light source.
 */
export function withElevatedSurface<P extends object>(
  Component: React.ComponentType<P>
): React.FC<P> {
  return function ElevatedSurfaceScreen(props: P): React.JSX.Element {
    return (
      <SurfaceElevationProvider stepUp>
        <Component {...props} />
      </SurfaceElevationProvider>
    );
  };
}
