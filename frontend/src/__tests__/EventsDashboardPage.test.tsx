import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { eventsApi } from '../api/eventsApi';
import * as AuthModule from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { EventsDashboardPage } from '../pages/EventsDashboardPage';
import { EventItem } from '../types';

vi.mock('../api/eventsApi', () => ({
  eventsApi: {
    list: vi.fn(),
    search: vi.fn()
  }
}));

const futureIso = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();

const mockEvents: EventItem[] = [
  {
    id: 'e1',
    eventCode: 'MUSIC-01',
    name: 'Indie Horizon Live',
    venue: 'Mumbai Dome',
    category: 'Music',
    description: 'Live concert',
    dateTime: futureIso,
    ticketPrice: 1200,
    totalSeats: 100,
    availableSeats: 40,
    createdAt: futureIso,
    updatedAt: futureIso
  },
  {
    id: 'e2',
    eventCode: 'SOLD-02',
    name: 'Sold Out Tech Day',
    venue: 'Delhi Hall',
    category: 'Technology',
    description: 'Full house',
    dateTime: futureIso,
    ticketPrice: 1500,
    totalSeats: 50,
    availableSeats: 0,
    createdAt: futureIso,
    updatedAt: futureIso
  }
];

describe('EventsDashboardPage interactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(AuthModule, 'useAuth').mockReturnValue({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
      isAdmin: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn()
    });
    vi.mocked(eventsApi.search).mockResolvedValue(mockEvents);
  });

  it('displays events, disables sold-out button, and searches by query', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <ToastProvider>
          <EventsDashboardPage />
        </ToastProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Indie Horizon Live')).toBeInTheDocument();
    expect(screen.getByText('Sold Out Tech Day')).toBeInTheDocument();

    const soldOutButtons = screen.getAllByRole('button', { name: /sold out/i });
    expect(soldOutButtons[0]).toBeDisabled();

    vi.mocked(eventsApi.search).mockResolvedValue([mockEvents[0]]);
    const searchInput = screen.getByLabelText(/search event name or code/i);
    await user.type(searchInput, 'Horizon');

    await waitFor(() => {
      expect(eventsApi.search).toHaveBeenCalledWith(
        expect.objectContaining({ q: 'Horizon' })
      );
    });
  });
});
