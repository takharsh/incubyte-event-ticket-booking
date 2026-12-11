import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { bookingsApi } from '../api/bookingsApi';
import { BookingModal } from '../components/BookingModal';
import * as AuthModule from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { EventItem } from '../types';

vi.mock('../api/bookingsApi', () => ({
  bookingsApi: {
    book: vi.fn(),
    getMyBookings: vi.fn(),
    cancel: vi.fn()
  }
}));

const futureIso = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();

const sampleEvent: EventItem = {
  id: 'evt-1',
  eventCode: 'TECH-101',
  name: 'Architecture Summit',
  venue: 'Bengaluru Arena',
  category: 'Technology',
  description: 'Systems engineering conference.',
  dateTime: futureIso,
  ticketPrice: 500,
  totalSeats: 20,
  availableSeats: 5,
  createdAt: futureIso,
  updatedAt: futureIso
};

describe('BookingModal interactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(AuthModule, 'useAuth').mockReturnValue({
      user: { id: 'u1', name: 'Harsh', email: 'harsh@test.com', role: 'USER', createdAt: futureIso },
      token: 'jwt-token',
      isLoading: false,
      isAuthenticated: true,
      isAdmin: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn()
    });
  });

  const renderModal = (event: EventItem = sampleEvent, onBookingSuccess = vi.fn()) =>
    render(
      <MemoryRouter>
        <ToastProvider>
          <BookingModal event={event} onClose={vi.fn()} onBookingSuccess={onBookingSuccess} />
        </ToastProvider>
      </MemoryRouter>
    );

  it('computes live total price and rejects quantities exceeding available seats', async () => {
    const user = userEvent.setup();
    renderModal();

    const input = screen.getByLabelText(/number of tickets/i);
    await user.clear(input);
    await user.type(input, '3');

    expect(screen.getByText(/1,500/)).toBeInTheDocument();
    const confirmBtn = screen.getByRole('button', { name: /confirm booking/i });
    expect(confirmBtn).toBeEnabled();

    await user.clear(input);
    await user.type(input, '8');

    expect(screen.getByRole('alert')).toHaveTextContent(/only 5 seat\(s\) available/i);
    expect(confirmBtn).toBeDisabled();
  });

  it('rejects zero and decimal quantities', async () => {
    const user = userEvent.setup();
    renderModal();

    const input = screen.getByLabelText(/number of tickets/i);
    const confirmBtn = screen.getByRole('button', { name: /confirm booking/i });

    await user.clear(input);
    await user.type(input, '0');
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 1 ticket/i);
    expect(confirmBtn).toBeDisabled();

    await user.clear(input);
    await user.type(input, '1.5');
    expect(screen.getByRole('alert')).toHaveTextContent(/whole number/i);
    expect(confirmBtn).toBeDisabled();
  });

  it('submits valid booking and calls onBookingSuccess with updated seat count', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    vi.mocked(bookingsApi.book).mockResolvedValue({
      id: 'bk-1',
      userId: 'u1',
      eventId: 'evt-1',
      tickets: 2,
      ticketPrice: 500,
      totalPrice: 1000,
      status: 'CONFIRMED',
      bookedAt: futureIso,
      updatedAt: futureIso
    });

    renderModal(sampleEvent, onSuccess);

    const input = screen.getByLabelText(/number of tickets/i);
    await user.clear(input);
    await user.type(input, '2');
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(bookingsApi.book).toHaveBeenCalledWith('evt-1', 2);
      expect(onSuccess).toHaveBeenCalledWith('evt-1', 3, expect.objectContaining({ id: 'bk-1' }));
    });
    expect(screen.getByText(/booking confirmed/i)).toBeInTheDocument();
  });
});
