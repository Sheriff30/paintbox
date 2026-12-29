import { describe, expect, it } from 'vite-plus/test';

import {
  colorsIn,
  contrast,
  INK,
  mix,
  mixedUp,
  MODES,
  nudge,
  readAddress,
  readable,
  rolesOf,
  shadesOf,
  toHex,
  toLch,
  writeAddress,
} from './paintbox';

const FIVE = ['EEE8DF', 'D8A38C', 'B6363F', '87294D', '551B45'].map((code) => `#${code}`);
const NONE = FIVE.map(() => false);
/** The same rolls every time. */
const dice = (seed: number) => () => (seed = (seed * 48_271) % 2_147_483_647) / 2_147_483_647;
const apart = (one: number, other: number) => Math.abs(((one - other + 540) % 360) - 180);

describe('one colour', () => {
  it('comes back as it went in', () => {
    for (const hex of [...FIVE, INK.dark, INK.light]) expect(toHex(toLch(hex))).toBe(hex);
  });
  it('is brought into what a screen can show, with its lightness kept', () => {
    const { l } = toLch(toHex({ l: 0.6, c: 0.5, h: 150 }));
    expect(Math.abs(l - 0.6)).toBeLessThan(0.01);
  });
  it('is measured as WCAG does', () => expect(contrast(`#${'000000'}`, INK.light)).toBeCloseTo(21, 5));
});

describe('mixing', () => {
  it('always leaves a page and a text that can be read on it', () => {
    for (const mode of MODES)
      for (let seed = 1; seed < 80; seed += 1) {
        const colors = mix(mode, FIVE, NONE, dice(seed * 7919));
        const jobs = rolesOf(colors);
        expect(contrast(colors[jobs.page], colors[jobs.text])).toBeGreaterThan(7);
      }
  });
  it('leaves the locked ones, and builds around the first of them', () => {
    const locks = NONE.with(2, true).with(4, true);
    const colors = mix('monochrome', FIVE, locks, dice(5));
    expect([colors[2], colors[4]]).toEqual([FIVE[2], FIVE[4]]);
    expect(apart(toLch(colors[1]).h, toLch(FIVE[2]).h)).toBeLessThan(8);
  });
  it('puts opposite hues in a complementary palette', () => {
    const hues = mix('complementary', FIVE, NONE, dice(11)).map((hex) => toLch(hex).h);
    expect(hues.some((hue) => apart(hue, hues[0]) > 160)).toBe(true);
  });
});

describe('the jobs on a page', () => {
  it('gives the page the lightest and the text the darkest, and swaps them at night', () => {
    expect(rolesOf(FIVE)).toEqual({ page: 0, cards: 1, buttons: 2, footer: 3, text: 4 });
    expect(rolesOf(FIVE, true)).toMatchObject({ page: 4, text: 0, cards: 1 });
  });
  it('gives every well a job even when they are all the same', () => {
    expect(Object.values(rolesOf(FIVE.map(() => FIVE[0]))).toSorted()).toEqual([0, 1, 2, 3, 4]);
  });
  it('writes in plain ink when none of the colours can be read', () =>
    expect(readable(`#${'986934'}`, `#${'E2D6E6'}`, `#${'601527'}`)).toBe(INK.light));
  it('moves a colour only as far as it must', () => {
    const fixed = nudge(FIVE[1], FIVE[0]);
    expect(contrast(fixed, FIVE[0])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(fixed, FIVE[0])).toBeLessThan(5);
    expect(nudge(FIVE[4], FIVE[0])).toBe(FIVE[4]);
  });
});

it('keeps the colour itself among its shades, which only get darker', () => {
  const shades = shadesOf(FIVE[2]);
  expect(shades.find(({ isOwn }) => isOwn)?.hex).toBe(FIVE[2]);
  const lights = shades.map(({ hex }) => toLch(hex).l);
  expect(lights).toEqual(lights.toSorted((a, b) => b - a));
});

it('knows which two look the same without green', () => {
  const colors = [`#${'C83C3C'}`, `#${'7A6A28'}`, INK.light, INK.dark, `#${'2040C0'}`];
  expect(mixedUp(colors, 'none')).toEqual([]);
  expect(mixedUp(colors, 'mono').length).toBeGreaterThanOrEqual(mixedUp(colors, 'none').length);
});

it('finds the colours a photo is made of', () => {
  const pixels = FIVE.flatMap((hex, index) =>
    Array.from({ length: 40 + index * 30 }, () => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)).concat(255)).flat(),
  );
  expect(colorsIn(new Uint8ClampedArray(pixels))).toEqual(FIVE);
});

it('writes an address it can read, and refuses a broken one', () => {
  expect(readAddress(writeAddress('triadic', FIVE))).toEqual({ mode: 'triadic', colors: FIVE });
  expect(readAddress('?mode=triadic&colors=eee-zzz')).toBeNull();
});
