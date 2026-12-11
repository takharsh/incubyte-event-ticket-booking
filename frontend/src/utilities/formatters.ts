import axios from 'axios';

export const EVENT_CATEGORIES = [
  'Technology',
  'Music',
  'Design',
  'Sports',
  'Workshop',
  'Arts',
  'Business'
] as const;

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatEventDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

export const formatShortDate = (isoDate: string): string => {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date(isoDate));
};

export const isEventPast = (isoDate: string): boolean => {
  return new Date(isoDate).getTime() <= Date.now();
};

export const toDateTimeLocalValue = (isoDate: string): string => {
  const date = new Date(isoDate);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
};

export const validateTicketQuantity = (
  rawValue: string | number,
  availableSeats: number
): string | null => {
  const num = typeof rawValue === 'number' ? rawValue : Number(rawValue);
  if (rawValue === '' || Number.isNaN(num)) {
    return 'Please enter a ticket quantity.';
  }
  if (!Number.isInteger(num)) {
    return 'Ticket quantity must be a whole number.';
  }
  if (num < 1) {
    return 'You must book at least 1 ticket.';
  }
  if (num > availableSeats) {
    return `Only ${availableSeats} seat(s) available.`;
  }
  return null;
};

export const extractApiError = (error: unknown, fallback = 'Something went wrong'): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: { message?: string }; message?: string }
      | undefined;
    if (data?.error?.message) {
      return data.error.message;
    }
    if (data?.message) {
      return data.message;
    }
    if (error.message) {
      return error.message;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};
