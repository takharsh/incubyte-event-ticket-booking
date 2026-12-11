import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { useBookings } from '../hooks/useBookings';
import { BookingItem } from '../types';
import {
  extractApiError,
  formatCurrency,
  formatEventDate,
  isEventPast
} from '../utilities/formatters';

export const MyBookingsPage: React.FC = () => {
  const { bookings, isLoading, error, cancelUserBooking, refetch } = useBookings();
  const { showToast } = useToast();
  const [targetBooking, setTargetBooking] = useState<BookingItem | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const canCancelBooking = (booking: BookingItem): boolean => {
    if (booking.status !== 'CONFIRMED') return false;
    if (!booking.event) return false;
    return !isEventPast(booking.event.dateTime);
  };

  const handleConfirmCancel = async () => {
    if (!targetBooking) return;
    setIsCancelling(true);
    try {
      await cancelUserBooking(targetBooking.id);
      showToast('Booking cancelled and seats restored.', 'success');
      setTargetBooking(null);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to cancel booking'), 'error');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">My Bookings</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Review your reservations, historical ticket prices, and cancel eligible upcoming bookings.
          </p>
        </div>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
        >
          <Ticket className="h-4 w-4" />
          Browse More Events
        </Link>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading your booking history..." />
      ) : error ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-300 flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-lg border border-rose-400/40 px-3 py-1.5 text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          description="You haven’t reserved any tickets yet. Explore upcoming events to book your first pass."
          action={
            <Link
              to="/events"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Discover Events
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eligibleToCancel = canCancelBooking(booking);
            const eventStarted = booking.event ? isEventPast(booking.event.dateTime) : false;

            return (
              <article
                key={booking.id}
                className="rounded-2xl border border-slate-800 bg-[#0d1323] p-6 transition-colors hover:border-slate-700"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <StatusBadge status={booking.status} />
                      {booking.event ? (
                        <span className="font-mono text-xs text-indigo-400">
                          {booking.event.eventCode}
                        </span>
                      ) : null}
                      <span className="font-mono text-[11px] text-slate-500">
                        #{booking.id.slice(0, 8)}
                      </span>
                    </div>

                    {booking.event ? (
                      <Link
                        to={`/events/${booking.event.id}`}
                        className="block text-xl font-bold text-white hover:text-indigo-300 transition-colors"
                      >
                        {booking.event.name}
                      </Link>
                    ) : (
                      <p className="text-lg font-bold text-white">Event Unavailable</p>
                    )}

                    {booking.event ? (
                      <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-indigo-400" />
                          {formatEventDate(booking.event.dateTime)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-indigo-400" />
                          {booking.event.venue}
                        </span>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-col sm:items-end gap-2">
                    <p className="text-2xl font-bold tabular-nums text-white">
                      {formatCurrency(booking.totalPrice)}
                    </p>
                    <p className="text-xs text-slate-400 tabular-nums">
                      {booking.tickets} ticket(s) × {formatCurrency(booking.ticketPrice)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-3 border-t border-slate-800/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500">
                    Booked on {formatEventDate(booking.bookedAt)}
                  </p>

                  <div>
                    {booking.status === 'CANCELLED' ? (
                      <span className="text-xs font-medium text-slate-500">
                        Cancelled — seats restored
                      </span>
                    ) : eventStarted ? (
                      <span className="text-xs font-medium text-amber-400/80">
                        Cancellation closed (event started)
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!eligibleToCancel}
                        onClick={() => setTargetBooking(booking)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-40 transition-colors"
                      >
                        <XCircle className="h-4 w-4" />
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(targetBooking)}
        title="Cancel Booking?"
        message={
          targetBooking
            ? `Are you sure you want to cancel your reservation for ${targetBooking.tickets} ticket(s) to "${
                targetBooking.event?.name ?? 'this event'
              }"? Your seats will be released immediately.`
            : ''
        }
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Tickets"
        isLoading={isCancelling}
        onConfirm={() => void handleConfirmCancel()}
        onCancel={() => setTargetBooking(null)}
      />
    </div>
  );
};
