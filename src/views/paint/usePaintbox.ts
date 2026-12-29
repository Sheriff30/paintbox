'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';

import type { Mode } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { FIRST_COLORS, HISTORY_MAX } from '@constants';
import { mix, readAddress, writeAddress } from '@utils';

import type { NoticeState } from './useNotice';

type Step = { mode: Mode; colors: string[] };
/** One pour: every well's old and new colour, and when each starts. A well that doesn't change has no turn. */
type Pour = { id: number; from: string[]; turns: (number | null)[] };

const STAGGER = 60;
const POUR = 380;
/** When the wiping edge passes a hex code, as a part of the pour: near its end down a column, sooner across a row. */
const EDGE = { column: 0.7, row: 0.35 };

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && !!target.closest('input:not([type=radio]), textarea, select, [contenteditable]');
const isBusy = (target: EventTarget | null) => target instanceof HTMLElement && !!target.closest('button, a, [role=dialog], [role=menu]');

/** The palette, what came before it, and how one becomes the next. */
export const usePaintbox = (notice: NoticeState) => {
  const { t } = useAppTranslation('paintbox');
  const [params, setParams] = useSearchParams();
  const [history, setHistory] = useState<{ steps: Step[]; at: number }>(() => ({
    steps: [readAddress(params.toString()) ?? { mode: 'analogous', colors: FIRST_COLORS }],
    at: 0,
  }));
  const step = history.steps[history.at];
  const [picked, setPicked] = useState<Mode>(step.mode);
  const [locks, setLocks] = useState<boolean[]>(() => step.colors.map(() => false));
  const [pour, setPour] = useState<Pour>({ id: 0, from: step.colors, turns: step.colors.map(() => null) });
  /** The colour each label is written for. It changes as the new colour reaches it, never before. */
  const [labels, setLabels] = useState(step.colors);
  /** The colours that have all landed: what the jobs under the strip are named after. */
  const [landed, setLanded] = useState(step.colors);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pourIn = (next: Step) => {
    const from = step.colors;
    timers.current.forEach(clearTimeout);
    let turn = 0;
    const turns = next.colors.map((hex, well) => (hex === from[well] ? null : turn++));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !turn) {
      setLabels(next.colors);
      setLanded(next.colors);
      setPour({ id: pour.id + 1, from: next.colors, turns: turns.map(() => null) });
    } else {
      const edge = window.matchMedia('(width >= 64rem)').matches ? EDGE.column : EDGE.row;
      setLabels(from);
      setPour({ id: pour.id + 1, from, turns });
      timers.current = [
        ...turns.flatMap((each, well) =>
          each === null
            ? []
            : [window.setTimeout(() => setLabels((then) => then.with(well, next.colors[well])), each * STAGGER + edge * POUR)],
        ),
        window.setTimeout(() => setLanded(next.colors), (turn - 1) * STAGGER + POUR),
      ];
    }
    setPicked(next.mode);
    setParams(new URLSearchParams(writeAddress(next.mode, next.colors)), { replace: true, preventScrollReset: true });
  };

  /** A new palette after this one: whatever was undone is let go of. */
  const add = (next: Step) => {
    const steps = [...history.steps.slice(0, history.at + 1), next].slice(-HISTORY_MAX);
    setHistory({ steps, at: steps.length - 1 });
    pourIn(next);
  };

  const generate = () => {
    if (locks.every(Boolean)) {
      notice.show(t('allLocked'), true);
      return;
    }
    const colors = mix(picked, step.colors, locks);
    add({ mode: picked, colors });
    const locked = locks.filter(Boolean).length;
    notice.say(`${t('newColors', { colors: colors.join(', ') })}${locked ? ` ${t('lockedCount', { count: locked })}` : ''}`);
  };

  /** Back or forward in history. What is locked stays as it is. */
  const travel = (by: 1 | -1) => {
    const at = history.at + by;
    const target = history.steps[at];
    if (!target) return;
    const colors = target.colors.map((hex, well) => (locks[well] ? step.colors[well] : hex));
    setHistory({ steps: history.steps.with(at, { ...target, colors }), at });
    pourIn({ ...target, colors });
    notice.say(t(by < 0 ? 'undone' : 'redone'));
  };

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    const { target, code, key, repeat, metaKey, ctrlKey, shiftKey } = event;
    if (isTyping(target)) return;
    if (code === 'Space' && !isBusy(target)) {
      event.preventDefault();
      if (!repeat) generate();
    }
    if (key.toLowerCase() === 'z' && (metaKey || ctrlKey)) {
      event.preventDefault();
      travel(shiftKey ? 1 : -1);
    }
  });
  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return {
    mode: step.mode,
    colors: step.colors,
    labels,
    landed,
    pour,
    locks,
    picked,
    isWaiting: picked !== step.mode,
    canUndo: history.at > 0,
    canRedo: history.at < history.steps.length - 1,
    generate,
    travel,
    pick: (mode: Mode) => {
      setPicked(mode);
      if (mode !== step.mode) notice.say(t('picked', { mode: t(`modes.${mode}`) }));
    },
    toggleLock: (well: number) => setLocks((then) => then.with(well, !then[well])),
    /** Five colours from somewhere else: a photo, or a colour made easier to read. */
    replace: (colors: string[], mode: Mode = step.mode) => add({ mode, colors }),
  };
};
export type PaintboxState = ReturnType<typeof usePaintbox>;
