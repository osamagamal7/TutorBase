export const formats = {
  dateTime: {
    booking: {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    },
  },
  number: {
    decimal: {
      maximumFractionDigits: 0,
    },
  },
} as const;
