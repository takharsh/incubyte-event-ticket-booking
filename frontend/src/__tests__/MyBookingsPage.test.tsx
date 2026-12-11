import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bookingsApi } from '../api/bookingsApi';
import { ToastProvider } from '../context/ToastContext';
import { MyBookingsPage } from '../pages/MyBookingsPage';
import { BookingItem } from '../types';

vi.mock('../api/bookingsApi', () => ({
  bookingsApi: {
    getMyBookings: vi.fn(),
    cancel: vi.fn()
  }
}));

const futureIso = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
const pastIso = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

const bookingsFixture: BookingItem[] = [
  {
    id: 'bk-upcoming',
    userId: 'u1',
    eventId: 'e1',
    tickets: 2,
    ticketPrice: 500,
    totalPrice: 1000,
    status: 'CONFIRMED',
    bookedAt: futureIso,
    updatedAt: futureIso,
    event: {
      id: 'e1',
      eventCode: 'TECH-01',
      name: 'Future Tech Conf',
      venue: 'Bengaluru',
      category: 'Technology',
      dateTime: futureIso,
      ticketPrice: 500,
      availableSeats: 10
    }
  },
  {
    id: 'bk-past',
    userId: 'u1',
    eventId: 'e2',
    tickets: 1,
    ticketPrice: 700,
    totalPrice: 700,
    status: 'CONFIRMED',
    bookedAt: pastIso,
    updatedAt: pastIso,
    event: {
      id: 'e2',
      eventCode: 'OLD-02',
      name: 'Past Summit',
      venue: 'Delhi',
      category: 'Technology',
      dateTime: pastIso,
      ticketPrice: 700,
      availableSeats: 5
    }
  }
];

describe('MyBookingsPage interactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(bookingsApi.getMyBookings).mockResolvedValue(bookingsFixture);
  });

  it('allows cancellation only for upcoming confirmed bookings and updates status on confirm', async () => {
    const user = userEvent.setup();
    vi.mocked(bookingsApi.cancel).mockResolvedValue({
      ...bookingsFixture[0],
      status: 'CANCELLED'
    });

    render(
      <MemoryRouter>
        <ToastProvider>
          <MyBookingsPage />
        </ToastProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Future Tech Conf')).toBeInTheDocument();
    expect(screen.getByText('Past Summit')).toBeInTheDocument();
    expect(screen.getByText(/cancellation closed/i)).toBeInTheDocument();

    const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(cancelButtons[0]);
    await user.click(screen.getByRole('button', { name: /yes, cancel booking/i }));

    await waitFor(() => {
      expect(bookingsApi.cancel).toHaveBeenCalledWith('bk-upcoming');
    });
    expect(await screen.findByText(/cancelled — seats restored/i)).toBeInTheDocument();
  });
});
