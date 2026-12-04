import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import type {
  AccentPalette,
  ColorMode,
  DensityMode,
  DesignSystemState,
  ElevationLevel,
  SkinId,
} from '../contracts';

export interface DesignSystemProviderProps {
  initialSkin?: SkinId;
  initialMode?: ColorMode;
  initialPalette?: AccentPalette;
  initialElevation?: ElevationLevel;
  initialDensity?: DensityMode;
  initialReducedMotion?: boolean;
  /** When true, applies theme attributes on a scoped wrapper element instead of documentElement. */
  scoped?: boolean;
  children: ReactNode;
}

const DesignSystemContext = createContext<DesignSystemState | null>(null);

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function DesignSystemProvider({
  initialSkin = 'next',
  initialMode = 'light',
  initialPalette = 'mist',
  initialElevation = 'flat',
  initialDensity = 'default',
  initialReducedMotion,
  scoped = false,
  children,
}: DesignSystemProviderProps) {
  const [skin, setSkin] = useState<SkinId>(initialSkin);
  const [mode, setMode] = useState<ColorMode>(initialMode);
  const [palette, setPalette] = useState<AccentPalette>(initialPalette);
  const [elevation, setElevation] = useState<ElevationLevel>(initialElevation);
  const [density, setDensity] = useState<DensityMode>(initialDensity);
  const [reducedMotion, setReducedMotion] = useState<boolean>(
    () => initialReducedMotion ?? detectReducedMotion(),
  );

  useEffect(() => {
    if (scoped || typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    root.setAttribute('data-skin', skin);
    root.setAttribute('data-design-skin', skin);
    root.setAttribute('data-mode', mode);
    root.setAttribute('data-theme', mode);
    root.setAttribute('data-pal', palette);
    root.setAttribute('data-elev', elevation);
    root.setAttribute('data-density', density);
    root.setAttribute('data-reduced-motion', reducedMotion ? 'true' : 'false');
    root.classList.toggle('dark', mode === 'dark');
  }, [scoped, skin, mode, palette, elevation, density, reducedMotion]);

  const value = useMemo<DesignSystemState>(
    () => ({
      skin,
      mode,
      palette,
      elevation,
      density,
      reducedMotion,
      setSkin,
      setMode,
      setPalette,
      setElevation,
      setDensity,
      setReducedMotion,
    }),
    [skin, mode, palette, elevation, density, reducedMotion],
  );

  return (
    <DesignSystemContext.Provider value={value}>
      {scoped ? (
        <div
          data-sfnxt-scope="true"
          data-skin={skin}
          data-design-skin={skin}
          data-mode={mode}
          data-theme={mode}
          data-pal={palette}
          data-elev={elevation}
          data-density={density}
          data-reduced-motion={reducedMotion ? 'true' : 'false'}
        >
          {children}
        </div>
      ) : (
        children
      )}
    </DesignSystemContext.Provider>
  );
}

export function useDesignSystem(): DesignSystemState {
  const ctx = useContext(DesignSystemContext);
  if (!ctx) {
    throw new Error(
      'useDesignSystem must be used within a DesignSystemProvider.',
    );
  }
  return ctx;
}

/**
 * Optional variant of useDesignSystem() returning null when outside a provider.
 * Used by portaled overlays (Dialog, Sheet, Drawer, CommandPalette) to inherit
 * scoped dark mode, skin, palette, elevation, and density attributes.
 */
export function useDesignSystemOptional(): DesignSystemState | null {
  return useContext(DesignSystemContext);
}

/**
 * Computes canonical data-* theme attributes for a scoped container or portal root.
 */
export function getThemeScopeAttributes(
  ctx: Pick<
    DesignSystemState,
    'skin' | 'mode' | 'palette' | 'elevation' | 'density' | 'reducedMotion'
  > | null,
): Record<string, string> {
  if (ctx) {
    return {
      'data-sfnxt-scope': 'true',
      'data-skin': ctx.skin,
      'data-design-skin': ctx.skin,
      'data-mode': ctx.mode,
      'data-theme': ctx.mode,
      'data-pal': ctx.palette,
      'data-elev': ctx.elevation,
      'data-density': ctx.density,
      'data-reduced-motion': ctx.reducedMotion ? 'true' : 'false',
    };
  }
  if (typeof document !== 'undefined') {
    const el = document.documentElement;
    const attrs: Record<string, string> = { 'data-sfnxt-scope': 'true' };
    for (const key of [
      'data-skin',
      'data-design-skin',
      'data-mode',
      'data-theme',
      'data-pal',
      'data-elev',
      'data-density',
      'data-reduced-motion',
    ]) {
      const val = el.getAttribute(key);
      if (val) attrs[key] = val;
    }
    return attrs;
  }
  return { 'data-sfnxt-scope': 'true' };
}

export interface SchemeIslandProps extends HTMLAttributes<HTMLDivElement> {
  mode: ColorMode;
  skin?: SkinId;
  palette?: AccentPalette;
  padding?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

/**
 * Local theme inversion island (ported from aiforce-ui SchemeIsland).
 * Lets a dark preview or light card sit cleanly inside an opposite-mode page.
 */
export function SchemeIsland({
  mode,
  skin,
  palette,
  padding = 'md',
  className,
  style,
  children,
  ...rest
}: SchemeIslandProps) {
  const ctx = useContext(DesignSystemContext);
  const resolvedSkin = skin ?? ctx?.skin ?? 'next';
  const resolvedPalette = palette ?? ctx?.palette ?? 'mist';
  const padMap = {
    sm: 'var(--sfnxt-s-12)',
    md: 'var(--sfnxt-s-16)',
    lg: 'var(--sfnxt-s-24)',
  };

  return (
    <div
      data-scheme-island="true"
      data-skin={resolvedSkin}
      data-design-skin={resolvedSkin}
      data-mode={mode}
      data-theme={mode}
      data-pal={resolvedPalette}
      className={className}
      style={{ padding: padMap[padding], ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}
