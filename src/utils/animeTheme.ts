export interface AnimeGlassPalette {
  primary: string;
  secondary: string;
  accent: string;
}

export interface AnimeGlassTheme {
  enabled: boolean;
  image: string;
  palette: AnimeGlassPalette;
  blur: number;
  dim: number;
  saturation: number;
  glassOpacity: number;
  glow: number;
  radius: number;
}

const STORAGE_KEY = 'time-master:anime-glass-theme';
const DEFAULT_IMAGE = '/themes/anime-glass-default.png';

export const defaultAnimeGlassTheme: AnimeGlassTheme = {
  enabled: true,
  image: DEFAULT_IMAGE,
  palette: {
    primary: '#d946ef',
    secondary: '#22d3ee',
    accent: '#f472b6'
  },
  blur: 18,
  dim: 58,
  saturation: 126,
  glassOpacity: 16,
  glow: 42,
  radius: 16
};

export function loadAnimeGlassTheme(): AnimeGlassTheme {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaultAnimeGlassTheme;
    }

    return {
      ...defaultAnimeGlassTheme,
      ...JSON.parse(raw)
    };
  } catch {
    return defaultAnimeGlassTheme;
  }
}

export function saveAnimeGlassTheme(theme: AnimeGlassTheme) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
}

export function resetAnimeGlassTheme() {
  localStorage.removeItem(STORAGE_KEY);
  applyAnimeGlassTheme(defaultAnimeGlassTheme);
  return defaultAnimeGlassTheme;
}

export function applyAnimeGlassTheme(theme: AnimeGlassTheme) {
  const root = document.documentElement;

  root.dataset.visualTheme = theme.enabled ? 'anime-glass' : 'default';
  syncAnimeGlassBackground(theme);
  root.style.setProperty('--anime-bg-image', `url("${theme.image}")`);
  root.style.setProperty('--anime-bg-blur', `${theme.blur}px`);
  root.style.setProperty('--anime-bg-dim', `${theme.dim / 100}`);
  root.style.setProperty('--anime-bg-saturation', `${theme.saturation}%`);
  root.style.setProperty('--anime-glass-opacity', `${theme.glassOpacity / 100}`);
  root.style.setProperty('--anime-glow-opacity', `${theme.glow / 100}`);
  root.style.setProperty('--radius-md', `${theme.radius}px`);
  root.style.setProperty('--radius-lg', `${Math.round(theme.radius * 1.35)}px`);
  root.style.setProperty('--radius-xl', `${Math.round(theme.radius * 1.7)}px`);

  root.style.setProperty('--accent-primary', theme.palette.primary);
  root.style.setProperty('--accent-primary-hover', mixHex(theme.palette.primary, '#ffffff', 0.16));
  root.style.setProperty('--accent-primary-light', hexToRgb(theme.palette.primary, 0.18));
  root.style.setProperty('--accent-primary-glow', hexToRgb(theme.palette.primary, theme.glow / 100));
  root.style.setProperty('--accent-secondary', theme.palette.secondary);
  root.style.setProperty('--accent-secondary-hover', mixHex(theme.palette.secondary, '#ffffff', 0.16));
  root.style.setProperty('--accent-secondary-light', hexToRgb(theme.palette.secondary, 0.16));
  root.style.setProperty('--color-info', theme.palette.secondary);
  root.style.setProperty('--color-warning', theme.palette.accent);
}

function syncAnimeGlassBackground(theme: AnimeGlassTheme) {
  const id = 'anime-glass-background';
  let background = document.getElementById(id);

  if (!theme.enabled) {
    background?.remove();
    return;
  }

  if (!background) {
    background = document.createElement('div');
    background.id = id;
    background.setAttribute('aria-hidden', 'true');
    document.body.prepend(background);
  }

  background.style.backgroundImage = `url("${theme.image}")`;
}

export async function createThemeFromFile(file: File, current: AnimeGlassTheme): Promise<AnimeGlassTheme> {
  const image = await readFileAsDataUrl(file);
  const palette = await extractPalette(image);

  return {
    ...current,
    enabled: true,
    image,
    palette
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function extractPalette(src: string): Promise<AnimeGlassPalette> {
  return new Promise(resolve => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      const canvas = document.createElement('canvas');
      const size = 72;
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext('2d', { willReadFrequently: true });

      if (!context) {
        resolve(defaultAnimeGlassTheme.palette);
        return;
      }

      context.drawImage(image, 0, 0, size, size);
      const data = context.getImageData(0, 0, size, size).data;
      const swatches: Array<{ hex: string; score: number; hue: number }> = [];

      for (let index = 0; index < data.length; index += 16) {
        const r = data[index];
        const g = data[index + 1];
        const b = data[index + 2];
        const a = data[index + 3];

        if (a < 200) {
          continue;
        }

        const hsl = rgbToHsl(r, g, b);
        if (hsl.l < 0.16 || hsl.l > 0.88 || hsl.s < 0.22) {
          continue;
        }

        swatches.push({
          hex: rgbToHex(r, g, b),
          hue: hsl.h,
          score: hsl.s * 1.45 + Math.min(hsl.l, 0.72)
        });
      }

      const sorted = swatches.sort((a, b) => b.score - a.score);
      const primary = sorted[0]?.hex ?? defaultAnimeGlassTheme.palette.primary;
      const secondary = sorted.find(color => Math.abs(color.hue - sorted[0]?.hue) > 42)?.hex
        ?? defaultAnimeGlassTheme.palette.secondary;
      const accent = sorted.find(color => Math.abs(color.hue - sorted[0]?.hue) > 86)?.hex
        ?? defaultAnimeGlassTheme.palette.accent;

      resolve({ primary, secondary, accent });
    };
    image.onerror = () => resolve(defaultAnimeGlassTheme.palette);
    image.src = src;
  });
}

function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b].map(value => value.toString(16).padStart(2, '0')).join('')}`;
}

function hexToRgb(hex: string, alpha: number) {
  const normalized = hex.replace('#', '');
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mixHex(hex: string, mixWith: string, amount: number) {
  const base = hexToTuple(hex);
  const mix = hexToTuple(mixWith);

  return rgbToHex(
    Math.round(base[0] * (1 - amount) + mix[0] * amount),
    Math.round(base[1] * (1 - amount) + mix[1] * amount),
    Math.round(base[2] * (1 - amount) + mix[2] * amount)
  );
}

function hexToTuple(hex: string): [number, number, number] {
  const normalized = hex.replace('#', '');
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16)
  ];
}

function rgbToHsl(r: number, g: number, b: number) {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const delta = max - min;
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

    switch (max) {
      case red:
        h = (green - blue) / delta + (green < blue ? 6 : 0);
        break;
      case green:
        h = (blue - red) / delta + 2;
        break;
      default:
        h = (red - green) / delta + 4;
        break;
    }

    h *= 60;
  }

  return { h, s, l };
}
