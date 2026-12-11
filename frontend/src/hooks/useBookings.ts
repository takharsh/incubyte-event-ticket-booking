import { useCallback, useEffect, useState } from 'react';
import { bookingsApi } from '../api/bookingsApi';
import { BookingItem } from '../types';
import { extractApiError } from '../utilities/formatters';

export const useBookings = () => {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await bookingsApi.getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load your bookings'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const cancelUserBooking = useCallback(async (bookingId: string): Promise<BookingItem> => {
    const updated = await bookingsApi.cancel(bookingId);
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
    return updated;
  }, []);

  return {
    bookings,
    isLoading,
    error,
    refetch: fetchBookings,
    cancelUserBooking
  };
};
