'use client';

import { useFormatter } from 'next-intl';

export function useAppFormatter() {
  const format = useFormatter();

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
  };
}
