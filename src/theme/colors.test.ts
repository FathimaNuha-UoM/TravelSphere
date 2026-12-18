import { darkColors, lightColors, type ThemeColors } from './colors';

function luminance(color: string): number {
  const channels = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const linearChannels = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return (
    0.2126 * linearChannels[0] +
    0.7152 * linearChannels[1] +
    0.0722 * linearChannels[2]
  );
}

function contrastRatio(foreground: string, background: string): number {
  const foregroundLuminance = luminance(foreground);
  const backgroundLuminance = luminance(background);
  return (
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
  );
}

function getTextContrastRatios(colors: ThemeColors): number[] {
  const bodyText = ['secondary', 'mutedText', 'primaryText'] as const;
  const surfaces = ['background', 'card'] as const;
  const textSurfaceRatios = bodyText.flatMap((textColor) =>
    surfaces.map((surface) => contrastRatio(colors[textColor], colors[surface])),
  );

  return [
    ...textSurfaceRatios,
    contrastRatio(colors.onPrimary, colors.primaryAction),
    contrastRatio(colors.onSecondarySurface, colors.secondarySurface),
    contrastRatio(colors.danger, colors.dangerSoft),
    contrastRatio(colors.success, colors.successSoft),
  ];
}

describe('theme color contrast', () => {
  it.each([
    ['light', lightColors],
    ['dark', darkColors],
  ])('%s palette meets WCAG AA contrast for small text', (_name, colors) => {
    expect(Math.min(...getTextContrastRatios(colors))).toBeGreaterThanOrEqual(4.5);
  });
});
