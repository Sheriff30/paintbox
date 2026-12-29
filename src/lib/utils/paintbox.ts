import type { Blindness, ColorScale, Mode, Role } from '@app-types';

/** Lightness from 0 to 1, chroma (how strong the colour is), and hue in degrees: OKLCH, where equal steps look equal. */
type Lch = { l: number; c: number; h: number };
type Triple = [number, number, number];

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const turn = (hue: number) => ((hue % 360) + 360) % 360;

// ---------------------------------------------------------------- one colour, in and out

const toLinear = (channel: number) => (channel <= 0.040_45 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
const fromLinear = (channel: number) => (channel <= 0.003_130_8 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055);

const toRgb = (hex: string): Triple => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255) as Triple;
const fromRgb = (rgb: Triple) =>
  `#${rgb
    .map((channel) =>
      Math.round(clamp(channel) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`.toUpperCase();

const linearToLab = ([r, g, b]: Triple): Triple => {
  const l = Math.cbrt(0.412_221_470_8 * r + 0.536_332_536_3 * g + 0.051_445_994_9 * b);
  const m = Math.cbrt(0.211_903_498_2 * r + 0.680_699_545_1 * g + 0.107_396_956_6 * b);
  const s = Math.cbrt(0.088_302_461_9 * r + 0.281_718_837_6 * g + 0.629_978_700_5 * b);
  return [
    0.210_454_255_3 * l + 0.793_617_785 * m - 0.004_072_046_8 * s,
    1.977_998_495_1 * l - 2.428_592_205 * m + 0.450_593_709_9 * s,
    0.025_904_037_1 * l + 0.782_771_766_2 * m - 0.808_675_766 * s,
  ];
};
const labToLinear = ([lightness, a, b]: Triple): Triple => {
  const l = (lightness + 0.396_337_777_4 * a + 0.215_803_757_3 * b) ** 3;
  const m = (lightness - 0.105_561_345_8 * a - 0.063_854_172_8 * b) ** 3;
  const s = (lightness - 0.089_484_177_5 * a - 1.291_485_548 * b) ** 3;
  return [
    4.076_741_662_1 * l - 3.307_711_591_3 * m + 0.230_969_929_2 * s,
    -1.268_438_004_6 * l + 2.609_757_401_1 * m - 0.341_319_396_5 * s,
    -0.004_196_086_3 * l - 0.703_418_614_7 * m + 1.707_614_701 * s,
  ];
};
const labOf = (hex: string) => linearToLab(toRgb(hex).map(toLinear) as Triple);

export const toLch = (hex: string): Lch => {
  const [l, a, b] = labOf(hex);
  return { l, c: Math.hypot(a, b), h: turn((Math.atan2(b, a) * 180) / Math.PI) };
};

/** The nearest colour a screen can show: the hue and the lightness stay, and the chroma gives way. */
export const toHex = ({ l, c, h }: Lch): string => {
  const angle = (h * Math.PI) / 180;
  const at = (chroma: number) => labToLinear([clamp(l), chroma * Math.cos(angle), chroma * Math.sin(angle)]);
  const isShown = (rgb: Triple) => rgb.every((channel) => channel >= -0.0005 && channel <= 1.0005);
  let [low, high] = [0, c];
  if (isShown(at(c))) low = c;
  else
    for (let step = 0; step < 14; step += 1) {
      const middle = (low + high) / 2;
      if (isShown(at(middle))) low = middle;
      else high = middle;
    }
  return fromRgb(at(low).map((channel) => fromLinear(clamp(channel))) as Triple);
};

const luminance = (hex: string) => {
  const [r, g, b] = toRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** WCAG's contrast between two colours, from 1 to 21. */
export const contrast = (one: string, other: string) => {
  const [dark, light] = [luminance(one), luminance(other)].toSorted((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
};
/** A contrast as it is written: rounded down, so what just misses the line never looks as if it reached it. */
export const writeRatio = (ratio: number) => (Math.floor(ratio * 10) / 10).toFixed(1);
/** The two inks every label is written in. */
export const INK = { dark: `#${'1B1F24'}`, light: `#${'FFFFFF'}` };
export const inkOn = (hex: string): keyof typeof INK => (contrast(hex, INK.dark) >= contrast(hex, INK.light) ? 'dark' : 'light');

/** How far apart two colours look. Under about 0.05 they are hard to tell from each other. */
export const distance = (one: string, other: string) => {
  const [a, b] = [labOf(one), labOf(other)];
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
};

// ---------------------------------------------------------------- five colours that go together

const LIGHTS = [0.93, 0.76, 0.54, 0.42, 0.28];
type Dice = () => number;
const between = (dice: Dice, low: number, high: number) => low + dice() * (high - low);
const shuffle = <T>(dice: Dice, list: T[]) => {
  const left = [...list];
  return list.map(() => left.splice(Math.floor(dice() * left.length), 1)[0]);
};

/** What each well adds to the anchor's hue. The well at `at` is the anchor, so it adds nothing. */
const HUES: Record<Mode, (dice: Dice, at: number) => number[]> = {
  random: (dice) => LIGHTS.map(() => dice() * 360),
  monochrome: (dice) => LIGHTS.map(() => between(dice, -4, 4)),
  analogous: (dice, at) => {
    const step = between(dice, 13, 24) * (dice() < 0.5 ? 1 : -1);
    return LIGHTS.map((_light, well) => (well - at) * step);
  },
  complementary: (dice, at) => {
    const others = shuffle(dice, [180, 180, 0, 0]).map((hue) => hue + between(dice, -9, 9));
    return LIGHTS.map((_light, well) => (well === at ? 0 : (others.pop() ?? 0)));
  },
  triadic: (dice, at) => {
    const others = shuffle(dice, [120, 240, 0, dice() < 0.5 ? 120 : 240]).map((hue) => hue + between(dice, -6, 6));
    return LIGHTS.map((_light, well) => (well === at ? 0 : (others.pop() ?? 0)));
  },
};

/**
 * Five new colours. The locked ones stay, and the first of them gives the hue the rest are built around. The five
 * always run from a light one to a dark one, so there is a page and a text among them whatever the hues are.
 */
export const mix = (mode: Mode, colors: string[], locks: boolean[], dice: Dice = Math.random): string[] => {
  const at = locks.indexOf(true);
  const first = at < 0 ? null : toLch(colors[at]);
  const anchor = first && first.c > 0.02 ? first.h : dice() * 360;
  const hues = HUES[mode](dice, Math.max(at, 0));
  const strength = between(dice, 0.55, 1.15);

  // Each locked colour takes the place in the run from light to dark that it is nearest to.
  const lights = [...LIGHTS];
  for (const [well, hex] of colors.entries()) {
    if (!locks[well]) continue;
    const { l } = toLch(hex);
    const nearest = lights.reduce((best, light, index) => (Math.abs(light - l) < Math.abs(lights[best] - l) ? index : best), 0);
    lights.splice(nearest, 1);
  }
  const order = mode === 'random' ? shuffle(dice, lights) : lights;

  return colors.map((hex, well) => {
    if (locks[well]) return hex;
    const l = (order.shift() ?? 0.5) + between(dice, -0.035, 0.035);
    // The middle of the run is the strongest; the lightest and the darkest are nearly quiet.
    const c = (0.035 + 0.15 * Math.sin(Math.PI * clamp((l - 0.12) / 0.86)) ** 1.6) * strength;
    return toHex({ l, c, h: turn(anchor + hues[well]) });
  });
};

// ---------------------------------------------------------------- the jobs on a page

export const ROLES: Role[] = ['page', 'cards', 'buttons', 'footer', 'text'];

/** Which colour does which job: the lightest is the page and the darkest the text, or the other way round at night. */
export const rolesOf = (colors: string[], isDark = false) => {
  const byLight = colors.toSorted((a, b) => luminance(b) - luminance(a));
  const [lightest, darkest] = [byLight[0], byLight[4]];
  const wells = colors.map((_hex, well) => well);
  const take = (hex: string) =>
    wells.splice(
      wells.findIndex((well) => colors[well] === hex),
      1,
    )[0];
  const jobs = {} as Record<Role, number>;
  jobs[isDark ? 'text' : 'page'] = take(lightest);
  jobs[isDark ? 'page' : 'text'] = take(darkest);
  jobs.cards = take(byLight[1]);
  [jobs.buttons, jobs.footer] = wells;
  return jobs;
};
export const roleOf = (jobs: Record<Role, number>, well: number) => ROLES.find((role) => jobs[role] === well) ?? 'page';

/** The first of the page's own colours that can be read on `ground`; failing that, plain ink. */
export const readable = (ground: string, ...choices: string[]) => {
  const all = [...choices, INK.light, INK.dark];
  return all.find((hex) => contrast(hex, ground) >= 4.5) ?? all.toSorted((a, b) => contrast(b, ground) - contrast(a, ground))[0];
};

/** The nearest lightness at which `hex` can be read on `ground`, with its hue kept. */
export const nudge = (hex: string, ground: string, wanted = 4.5): string => {
  if (contrast(hex, ground) >= wanted) return hex;
  const color = toLch(hex);
  for (let by = 0.01; by <= 1; by += 0.01)
    for (const l of [color.l - by, color.l + by]) {
      if (l < 0 || l > 1) continue;
      const tried = toHex({ ...color, l });
      if (contrast(tried, ground) >= wanted) return tried;
    }
  return INK[inkOn(ground)];
};

// ---------------------------------------------------------------- from light to dark

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const STEP_LIGHTS = [0.975, 0.945, 0.89, 0.815, 0.72, 0.63, 0.545, 0.465, 0.39, 0.325, 0.245];

/** One colour from nearly white to nearly black. The colour itself is one of the steps, untouched. */
export const shadesOf = (hex: string): ColorScale => {
  const { l, c, h } = toLch(hex);
  const own = STEP_LIGHTS.reduce((best, light, index) => (Math.abs(light - l) < Math.abs(STEP_LIGHTS[best] - l) ? index : best), 0);
  return STEPS.map((step, index) => {
    if (index === own) return { step, hex, isOwn: true };
    const light = STEP_LIGHTS[index];
    const quiet = Math.min(1, (1 - light) * 3.2, light * 2.6);
    return { step, hex: toHex({ l: light, c: c * quiet, h }), isOwn: false };
  });
};

export type ShadesFormat = 'css' | 'tailwind' | 'json' | 'design';
export const writeShades = (colors: string[], format: ShadesFormat): string => {
  const scales = colors.map((hex, well) => ({ name: `paint-${well + 1}`, hex, steps: shadesOf(hex) }));
  if (format === 'json')
    return JSON.stringify(
      Object.fromEntries(scales.map(({ name, steps }) => [name, Object.fromEntries(steps.map(({ step, hex }) => [step, hex]))])),
      null,
      2,
    );
  if (format === 'design') return writeDesign(colors);
  const prefix = format === 'tailwind' ? '--color-' : '--';
  const lines = scales.flatMap(({ name, steps }) => steps.map(({ step, hex }) => `  ${prefix}${name}-${step}: ${hex};`));
  return `${format === 'tailwind' ? '@theme' : ':root'} {\n${lines.join('\n')}\n}\n`;
};

/** A note for whoever builds with the palette, a person or a program: which colour is for what, and what can be read. */
const writeDesign = (colors: string[]) => {
  const table = (isDark: boolean) => {
    const jobs = rolesOf(colors, isDark);
    return ROLES.map((role) => `| ${role} | ${colors[jobs[role]]} |`).join('\n');
  };
  const pairs = colors
    .flatMap((ground) =>
      colors
        .filter((hex) => hex !== ground && contrast(hex, ground) >= 4.5)
        .map((hex) => `- ${hex} on ${ground}: ${writeRatio(contrast(hex, ground))}:1`),
    )
    .join('\n');
  return `# Colours\n\n## Light\n\n| Job | Colour |\n| --- | --- |\n${table(false)}\n\n## Dark\n\n| Job | Colour |\n| --- | --- |\n${table(true)}\n\n## Text that can be read (WCAG AA)\n\n${pairs}\n\n## Shades\n\n\`\`\`css\n${writeShades(colors, 'css')}\`\`\`\n`;
};

// ---------------------------------------------------------------- as somebody else sees them

/** Machado, Oliveira and Fernandes (2009), for somebody who lacks one kind of cone. */
const SIGHT: Record<Exclude<Blindness, 'none'>, Triple[]> = {
  protan: [
    [0.152_286, 1.052_583, -0.204_868],
    [0.114_503, 0.786_281, 0.099_216],
    [-0.003_882, -0.048_116, 1.051_998],
  ],
  deutan: [
    [0.367_322, 0.860_646, -0.227_968],
    [0.280_085, 0.672_501, 0.047_413],
    [-0.011_82, 0.042_94, 0.968_881],
  ],
  tritan: [
    [1.255_528, -0.076_749, -0.178_779],
    [-0.078_411, 0.930_809, 0.147_602],
    [0.004_733, 0.691_367, 0.3039],
  ],
  mono: [
    [0.2126, 0.7152, 0.0722],
    [0.2126, 0.7152, 0.0722],
    [0.2126, 0.7152, 0.0722],
  ],
};
export const seenBy = (hex: string, sight: Blindness): string => {
  if (sight === 'none') return hex;
  const rgb = toRgb(hex).map(toLinear);
  return fromRgb(SIGHT[sight].map((row) => fromLinear(clamp(row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2]))) as Triple);
};
/** The pairs of wells that look the same to somebody. */
export const mixedUp = (colors: string[], sight: Blindness): [number, number][] => {
  const seen = colors.map((hex) => seenBy(hex, sight));
  return seen.flatMap((hex, one) =>
    seen.slice(one + 1).flatMap((other, by): [number, number][] => (distance(hex, other) < 0.05 ? [[one, one + 1 + by]] : [])),
  );
};

// ---------------------------------------------------------------- from a photo

/** The five colours a photo is made of: its pixels in five groups, each around the colour in its middle (k-means). */
export const colorsIn = (pixels: Uint8ClampedArray): string[] => {
  const points: Triple[] = [];
  for (let at = 0; at < pixels.length; at += 4)
    if (pixels[at + 3] > 128)
      points.push(linearToLab([pixels[at], pixels[at + 1], pixels[at + 2]].map((value) => toLinear(value / 255)) as Triple));
  if (!points.length) return [];
  const apart = (a: Triple, b: Triple) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const nearest = (point: Triple, centres: Triple[]) =>
    centres.reduce((best, centre, index) => (apart(point, centre) < apart(point, centres[best]) ? index : best), 0);

  // Starts far apart, so that a small bright thing in a big dull photo still gets a group.
  let centres: Triple[] = [points[Math.floor(points.length / 2)]];
  while (centres.length < 5)
    centres.push(
      points.reduce((far, point) =>
        apart(point, centres[nearest(point, centres)]) > apart(far, centres[nearest(far, centres)]) ? point : far,
      ),
    );
  for (let round = 0; round < 12; round += 1) {
    const sums = centres.map(() => [0, 0, 0, 0]);
    for (const point of points) {
      const sum = sums[nearest(point, centres)];
      point.forEach((value, axis) => (sum[axis] += value));
      sum[3] += 1;
    }
    centres = centres.map((centre, index) =>
      sums[index][3] ? (sums[index].slice(0, 3).map((total) => total / sums[index][3]) as Triple) : centre,
    );
  }
  return centres
    .toSorted((a, b) => b[0] - a[0])
    .map((lab) => fromRgb(labToLinear(lab).map((channel) => fromLinear(clamp(channel))) as Triple));
};

// ---------------------------------------------------------------- an address and a name

export const MODES: Mode[] = ['random', 'monochrome', 'analogous', 'complementary', 'triadic'];
const FIVE = /^[0-9a-f]{6}(?:-[0-9a-f]{6}){4}$/i;
export const writeAddress = (mode: Mode, colors: string[]) => `?mode=${mode}&colors=${colors.map((hex) => hex.slice(1)).join('-')}`;
export const readAddress = (search: string): { mode: Mode; colors: string[] } | null => {
  const params = new URLSearchParams(search);
  const colors = params.get('colors') ?? '';
  if (!FIVE.test(colors)) return null;
  return {
    mode: MODES.find((mode) => mode === params.get('mode')) ?? 'analogous',
    colors: colors.split('-').map((code) => `#${code.toUpperCase()}`),
  };
};

export const HUE_NAMES = ['pink', 'red', 'orange', 'amber', 'olive', 'green', 'teal', 'cyan', 'sky', 'blue', 'violet', 'magenta'] as const;
/** The word for a palette's strongest colour. */
export const hueName = (colors: string[]) => {
  const strongest = colors.map(toLch).toSorted((a, b) => b.c - a.c)[0];
  return strongest.c < 0.025 ? 'grey' : HUE_NAMES[Math.floor(turn(strongest.h + 15) / 30)];
};
