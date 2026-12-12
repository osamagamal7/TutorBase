'use client';

import { useFormatter, useLocale } from 'next-intl';

function formatRelative(value: string, locale: string) {
  const date = new Date(value);
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const startOfDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const diffInDays = Math.round(
    (startOfDate.getTime() - startOfToday.getTime()) / 86_400_000,
  );
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  if (Math.abs(diffInDays) < 7) return rtf.format(diffInDays, 'day');

  const diffInWeeks = Math.round(diffInDays / 7);
  if (Math.abs(diffInWeeks) < 4) return rtf.format(diffInWeeks, 'week');

  const diffInMonths = Math.round(diffInDays / 30);
  if (Math.abs(diffInMonths) < 12) return rtf.format(diffInMonths, 'month');

  return rtf.format(Math.round(diffInDays / 365), 'year');
}

export function useAppFormatter() {
  const format = useFormatter();
  const locale = useLocale();

  return {
    booking(value: string, timeZone: string) {
      return format.dateTime(new Date(value), 'booking', { timeZone });
    },
    bookingRange(start: string, end: string, timeZone: string) {
      return format.dateTimeRange(new Date(start), new Date(end), 'booking', {
        timeZone,
      });
    },
    number(value: number) {
      return format.number(value, 'decimal');
    },
    relative(value: string) {
      return formatRelative(value, locale);
    },
  };
}
