import type { CSSProperties } from "react";

// Cor principal da página pública de cada clínica. Sem dependências de servidor.
// Usada pela página pública (schedule-content), pelo editor de aparência e pela validação do perfil.

/** Cor usada quando a clínica ainda não escolheu uma. É o verde que o sistema já usava. */
export const DEFAULT_BRAND_COLOR = "#10b981";

export const BRAND_PRESETS = [
  { id: "emerald", name: "Esmeralda", color: "#10b981" },
  { id: "blue", name: "Azul", color: "#2563eb" },
  { id: "violet", name: "Roxo", color: "#7c3aed" },
  { id: "wine", name: "Vinho", color: "#9f1239" },
  { id: "orange", name: "Laranja", color: "#ea580c" },
  { id: "graphite", name: "Grafite", color: "#334155" },
] as const;

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

const INK = "#0f172a";
const PAPER = "#ffffff";

/** Contraste mínimo para texto normal (WCAG AA). */
const MIN_TEXT_CONTRAST = 4.5;

export function isValidHexColor(value: string): boolean {
  return HEX_COLOR.test(value);
}

function channelToLinear(value: number): number {
  const srgb = value / 255;

  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/** Luminância relativa (WCAG), de 0 (preto) a 1 (branco). */
export function relativeLuminance(hex: string): number {
  const red = parseInt(hex.slice(1, 3), 16);
  const green = parseInt(hex.slice(3, 5), 16);
  const blue = parseInt(hex.slice(5, 7), 16);

  return (
    0.2126 * channelToLinear(red) +
    0.7152 * channelToLinear(green) +
    0.0722 * channelToLinear(blue)
  );
}

export function contrastRatio(a: string, b: string): number {
  const first = relativeLuminance(a);
  const second = relativeLuminance(b);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);

  return (lighter + 0.05) / (darker + 0.05);
}

/** Texto sobre a cor da marca: branco ou tinta escura, o que tiver mais contraste. */
export function getForegroundColor(brand: string): string {
  return contrastRatio(brand, PAPER) >= contrastRatio(brand, INK) ? PAPER : INK;
}

/** Botões e destaques com texto sobre a cor da marca precisam passar do mínimo de leitura. */
export function hasReadableForeground(brand: string): boolean {
  const foreground = getForegroundColor(brand);

  return contrastRatio(brand, foreground) >= MIN_TEXT_CONTRAST;
}

/** Quando a cor é clara demais para texto colorido sobre fundo branco (links, títulos). */
export function isTooLightForWhiteBackground(brand: string): boolean {
  return contrastRatio(brand, PAPER) < 3;
}

/**
 * Variáveis CSS da marca para o wrapper da página pública.
 * Os componentes usam bg-brand, text-brand-foreground etc. (ver tailwind.config.ts).
 */
export function buildBrandStyle(brand: string): CSSProperties {
  // CSS custom properties não estão no tipo CSSProperties do React; a chave é válida em runtime.
  const variables = {
    "--brand": brand,
    "--brand-foreground": getForegroundColor(brand),
  };

  return variables as CSSProperties;
}
