import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, MapPin, Minus, Plus, Ticket, X } from 'lucide-react';
import { bookingsApi } from '../api/bookingsApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BookingItem, EventItem } from '../types';
import {
  extractApiError,
  formatCurrency,
  formatEventDate,
  isEventPast,
  validateTicketQuantity
} from '../utilities/formatters';

interface BookingModalProps {
  event: EventItem | null;
  onClose: () => void;
  onBookingSuccess: (eventId: string, updatedAvailableSeats: number, booking: BookingItem) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  event,
  onClose,
  onBookingSuccess
}) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [quantityInput, setQuantityInput] = useState<string>('1');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);

  useEffect(() => {
    setQuantityInput('1');
    setServerError(null);
    setConfirmedBooking(null);
  }, [event?.id]);

  if (!event) return null;

  const past = isEventPast(event.dateTime);
  const soldOut = event.availableSeats <= 0;
  const validationError =
    past
      ? 'This event has already started and can no longer be booked.'
      : soldOut
        ? 'This event is currently sold out.'
        : validateTicketQuantity(quantityInput, event.availableSeats);

  const numericQty = Number(quantityInput);
  const estimatedTotal =
    !Number.isNaN(numericQty) && numericQty > 0 ? numericQty * event.ticketPrice : 0;

  const adjustQty = (delta: number) => {
    const current = Number.isInteger(numericQty) && numericQty >= 1 ? numericQty : 1;
    const next = Math.max(1, Math.min(event.availableSeats, current + delta));
    setQuantityInput(String(next));
    setServerError(null);
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validationError || !isAuthenticated) return;

    setIsSubmitting(true);
    setServerError(null);
    try {
      const booking = await bookingsApi.book(event.id, numericQty);
      const nextSeats = event.availableSeats - booking.tickets;
      setConfirmedBooking(booking);
      onBookingSuccess(event.id, nextSeats, booking);
      showToast(`Confirmed ${booking.tickets} ticket(s) for ${event.name}`, 'success');
    } catch (err) {
      const msg = extractApiError(err, 'Unable to complete booking');
      setServerError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0d1323] p-6 shadow-2xl animate-fade-slide-up">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="font-mono text-xs text-indigo-400">{event.eventCode}</span>
            <h2 id="booking-modal-title" className="mt-1 text-xl font-bold text-white">
              {confirmedBooking ? 'Booking Confirmed' : 'Reserve Your Tickets'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-200">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
              <div>
                <p className="font-semibold">Tickets secured!</p>
                <p className="text-xs text-emerald-300/80">
                  Booking ID: <span className="font-mono">{confirmedBooking.id}</span>
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Event</span>
                <span className="font-medium text-white">{event.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tickets</span>
                <span className="font-medium tabular-nums text-white">{confirmedBooking.tickets}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Paid</span>
                <span className="font-bold tabular-nums text-indigo-300">
                  {formatCurrency(confirmedBooking.totalPrice)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Link
                to="/bookings"
                onClick={onClose}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                View My Bookings
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="mt-5 space-y-5">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
              <p className="font-semibold text-white">{event.name}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                  {formatEventDate(event.dateTime)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-indigo-400" />
                  {event.venue}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Available seats:{' '}
                <span className="font-semibold tabular-nums text-indigo-300">
                  {event.availableSeats}
                </span>
              </p>
            </div>

            {!isAuthenticated ? (
              <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 text-sm text-indigo-200">
                Please{' '}
                <Link to="/login" className="font-semibold underline hover:text-white">
                  sign in
                </Link>{' '}
                or{' '}
                <Link to="/register" className="font-semibold underline hover:text-white">
                  create an account
                </Link>{' '}
                to book tickets.
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="ticket-quantity-input"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Number of Tickets
                  </label>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => adjustQty(-1)}
                      disabled={past || soldOut || numericQty <= 1}
                      aria-label="Decrease ticket quantity"
                      className="rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      id="ticket-quantity-input"
                      type="number"
                      min={1}
                      max={Math.max(1, event.availableSeats)}
                      step={1}
                      value={quantityInput}
                      onChange={(e) => {
                        setQuantityInput(e.target.value);
                        setServerError(null);
                      }}
                      className="w-28 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-center text-base font-semibold tabular-nums text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    />
                    <button
                      type="button"
                      onClick={() => adjustQty(1)}
                      disabled={past || soldOut || numericQty >= event.availableSeats}
                      aria-label="Increase ticket quantity"
                      className="rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  {validationError ? (
                    <p role="alert" className="mt-2 text-xs font-medium text-rose-400">
                      {validationError}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                  <div className="text-xs text-slate-400">
                    <span>{formatCurrency(event.ticketPrice)}</span>
                    <span className="mx-1">×</span>
                    <span className="tabular-nums">{validationError ? 0 : numericQty}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[11px] uppercase tracking-wider text-slate-500">
                      Total Amount
                    </span>
                    <span className="text-xl font-bold tabular-nums text-white">
                      {formatCurrency(validationError ? 0 : estimatedTotal)}
                    </span>
                  </div>
                </div>

                {serverError ? (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300"
                  >
                    {serverError}
                  </div>
                ) : null}

                <div className="flex items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={Boolean(validationError) || isSubmitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                  >
                    <Ticket className="h-4 w-4" />
                    {isSubmitting ? 'Confirming...' : 'Confirm Booking'}
                  </button>
                </div>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
