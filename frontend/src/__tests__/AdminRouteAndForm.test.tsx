import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminRoute } from '../components/AdminRoute';
import { EventForm } from '../components/EventForm';
import * as AuthModule from '../context/AuthContext';

describe('AdminRoute and EventForm validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects non-ADMIN user away from admin routes', () => {
    vi.spyOn(AuthModule, 'useAuth').mockReturnValue({
      user: {
        id: 'u1',
        name: 'Regular User',
        email: 'user@test.com',
        role: 'USER',
        createdAt: new Date().toISOString()
      },
      token: 'token',
      isLoading: false,
      isAuthenticated: true,
      isAdmin: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn()
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <div>Admin Secret Console</div>
              </AdminRoute>
            }
          />
          <Route path="/events" element={<div>Public Events Page</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByText('Admin Secret Console')).not.toBeInTheDocument();
    expect(screen.getByText('Public Events Page')).toBeInTheDocument();
  });

  it('validates event form inputs before calling onSubmit', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <EventForm
        initialValues={{
          eventCode: 'A',
          name: 'Valid Name',
          venue: 'Venue',
          category: 'Technology',
          description: 'Detailed description for event.',
          dateTime: '2027-05-01T18:00',
          ticketPrice: 500,
          totalSeats: 10
        }}
        submitLabel="Publish Event"
        isSubmitting={false}
        serverError={null}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: /publish event/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/event code must be at least 2 characters/i);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
