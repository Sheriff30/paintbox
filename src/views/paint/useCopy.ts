'use client';

import { useEffect, useRef, useState } from 'react';

import { useAppTranslation } from '@hooks/shared';

import type { NoticeState } from './useNotice';

const TICK = 1200;

/** Copies, and says so only when it is true. `copied` is what was copied a moment ago. */
export const useCopy = (notice: NoticeState) => {
  const { t } = useAppTranslation('paintbox');
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (text: string, name: string, done?: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      notice.show(t('notCopied', { name }), true);
      return false;
    }
    notice.show(done ?? t('copied', { name }));
    setCopied(text);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), TICK);
    return true;
  };
  return { copied, copy };
};
export type CopyState = ReturnType<typeof useCopy>;
