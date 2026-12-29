'use client';

import { useMemo } from 'react';

import { useAppTranslation } from '@hooks/shared';

const DATES = {
  day: { day: '2-digit', month: 'long', year: 'numeric' },
  short: { day: 'numeric', month: 'short' },
  moment: { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

/** Dates and numbers as the page's language writes them. The digits are Latin in both. */
export const useFormats = () => {
  const { isRTL } = useAppTranslation('common');
  return useMemo(() => {
    const locale = isRTL ? 'ar-u-nu-latn' : 'en-GB';
    const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
    const ago = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    return {
      date: (value: string | number | Date, style: keyof typeof DATES = 'day') =>
        new Intl.DateTimeFormat(locale, DATES[style]).format(new Date(value)),
      number: (value: number) => number.format(value),
      /** "3 days ago". */
      ago: (value: string, now: number) => {
        const minutes = (Date.parse(value) - now) / 60_000;
        if (Math.abs(minutes) < 60) return ago.format(Math.round(minutes), 'minute');
        if (Math.abs(minutes) < 60 * 24) return ago.format(Math.round(minutes / 60), 'hour');
        return ago.format(Math.round(minutes / 60 / 24), 'day');
      },
    };
  }, [isRTL]);
};
