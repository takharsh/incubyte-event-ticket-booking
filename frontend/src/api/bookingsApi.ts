import { BookingItem } from '../types';
import { apiClient } from './client';

export const bookingsApi = {
  async book(eventId: string, tickets: number): Promise<BookingItem> {
    const res = await apiClient.post<{ success: true; data: { booking: BookingItem } }>(
      `/events/${eventId}/book`,
      { tickets }
    );
    return res.data.data.booking;
  },

  async getMyBookings(): Promise<BookingItem[]> {
    const res = await apiClient.get<{ success: true; data: { bookings: BookingItem[] } }>(
      '/bookings/me'
    );
    return res.data.data.bookings;
  },

  async cancel(bookingId: string): Promise<BookingItem> {
    const res = await apiClient.post<{ success: true; data: { booking: BookingItem } }>(
      `/bookings/${bookingId}/cancel`
    );
    return res.data.data.booking;
  }
};
