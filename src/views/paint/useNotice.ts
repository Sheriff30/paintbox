'use client';

import { useState } from 'react';

export type NoticeText = { id: number; text: string; isBad?: boolean };

/** What is said out loud to a screen reader, and what is also shown for a moment. */
export const useNotice = () => {
  const [shown, setShown] = useState<NoticeText | null>(null);
  const [spoken, setSpoken] = useState('');
  return {
    shown,
    spoken,
    /** Said, not shown: what a person who sees the page has already seen. */
    say: setSpoken,
    show: (text: string, isBad = false) => {
      setShown((last) => ({ id: (last?.id ?? 0) + 1, text, isBad }));
      setSpoken(text);
    },
  };
};
export type NoticeState = ReturnType<typeof useNotice>;
