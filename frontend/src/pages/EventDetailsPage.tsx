import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, MapPin, Minus, Plus, ShieldCheck, Ticket, Users } from 'lucide-react';
import { bookingsApi } from '../api/bookingsApi';
import { eventsApi } from '../api/eventsApi';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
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

export const EventDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [quantityInput, setQuantityInput] = useState('1');
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [latestBooking, setLatestBooking] = useState<BookingItem | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadEvent = async () => {
      if (!id) return;
      setIsLoading(true);
      setError(null);
      try {
        const data = await eventsApi.getById(id);
        if (isMounted) setEvent(data);
      } catch (err) {
        if (isMounted) setError(extractApiError(err, 'Event could not be loaded'));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    void loadEvent();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return <LoadingSpinner fullPage label="Loading event details..." />;
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <p className="text-lg font-semibold text-rose-300">{error ?? 'Event not found'}</p>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Link>
      </div>
    );
  }

  const past = isEventPast(event.dateTime);
  const soldOut = event.availableSeats <= 0;
  const qtyError = past
    ? 'This event has already started.'
    : soldOut
      ? 'Sold out — no seats remaining.'
      : validateTicketQuantity(quantityInput, event.availableSeats);

  const numericQty = Number(quantityInput);
  const totalAmount = !Number.isNaN(numericQty) && numericQty > 0 ? numericQty * event.ticketPrice : 0;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (qtyError || !isAuthenticated) return;

    setIsBooking(true);
    setBookingError(null);
    try {
      const booking = await bookingsApi.book(event.id, numericQty);
      setLatestBooking(booking);
      setEvent((prev) =>
        prev ? { ...prev, availableSeats: prev.availableSeats - booking.tickets } : prev
      );
      setQuantityInput('1');
      showToast(`Successfully booked ${booking.tickets} ticket(s)!`, 'success');
    } catch (err) {
      const msg = extractApiError(err, 'Booking failed');
      setBookingError(msg);
      showToast(msg, 'error');
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Upcoming Events
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-[#0d1323] p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="rounded-md border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                  {event.category}
                </span>
                <span className="font-mono text-xs text-slate-400">{event.eventCode}</span>
              </div>
              <StatusBadge
                status={
                  past
                    ? 'ENDED'
                    : soldOut
                      ? 'SOLD_OUT'
                      : event.availableSeats <= 10
                        ? 'LOW_SEATS'
                        : 'AVAILABLE'
                }
              />
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white">{event.name}</h1>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800/80 bg-slate-950/60 p-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-5 w-5 text-indigo-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Date & Time</p>
                  <p className="text-sm font-medium text-white">{formatEventDate(event.dateTime)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-indigo-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Venue</p>
                  <p className="text-sm font-medium text-white">{event.venue}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-5 w-5 text-indigo-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Availability</p>
                  <p className="text-sm font-medium tabular-nums text-white">
                    {event.availableSeats} of {event.totalSeats} seats left
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Booking Policy</p>
                  <p className="text-sm font-medium text-slate-200">Free cancel before start</p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-base font-semibold text-white">About this event</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                {event.description}
              </p>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-slate-800 bg-[#0d1323] p-6 shadow-xl space-y-5">
            <div className="flex items-baseline justify-between border-b border-slate-800 pb-4">
              <span className="text-sm text-slate-400">Ticket Price</span>
              <span className="text-2xl font-bold tabular-nums text-white">
                {formatCurrency(event.ticketPrice)}
              </span>
            </div>

            {latestBooking ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2 text-sm">
                <div className="flex items-center gap-2 font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Last booking confirmed ({latestBooking.tickets} ticket(s))
                </div>
                <p className="text-xs text-emerald-200/80">
                  Total charged: {formatCurrency(latestBooking.totalPrice)} •{' '}
                  <Link to="/bookings" className="underline hover:text-white">
                    Manage in My Bookings
                  </Link>
                </p>
              </div>
            ) : null}

            {!isAuthenticated ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-300">
                  Sign in with your EventVault account to lock seats and receive instant booking
                  confirmation.
                </p>
                <div className="flex flex-col gap-2.5">
                  <Link
                    to="/login"
                    state={{ from: `/events/${event.id}` }}
                    className="rounded-xl bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-500"
                  >
                    Sign in to Book
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-xl border border-slate-700 px-4 py-2.5 text-center text-sm font-medium text-slate-200 hover:bg-slate-800"
                  >
                    Create Account
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-4">
                <div>
                  <label htmlFor="detail-ticket-qty" className="block text-sm font-medium text-slate-200">
                    Select Quantity
                  </label>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      disabled={past || soldOut || numericQty <= 1}
                      onClick={() =>
                        setQuantityInput(String(Math.max(1, (Number(quantityInput) || 1) - 1)))
                      }
                      aria-label="Decrease quantity"
                      className="rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      id="detail-ticket-qty"
                      type="number"
                      min={1}
                      max={Math.max(1, event.availableSeats)}
                      step={1}
                      disabled={past || soldOut}
                      value={quantityInput}
                      onChange={(e) => {
                        setQuantityInput(e.target.value);
                        setBookingError(null);
                      }}
                      className="w-24 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-center text-base font-semibold tabular-nums text-white focus:border-indigo-500 focus:outline-none disabled:opacity-40"
                    />
                    <button
                      type="button"
                      disabled={past || soldOut || numericQty >= event.availableSeats}
                      onClick={() =>
                        setQuantityInput(
                          String(Math.min(event.availableSeats, (Number(quantityInput) || 0) + 1))
                        )
                      }
                      aria-label="Increase quantity"
                      className="rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  {qtyError ? (
                    <p role="alert" className="mt-2 text-xs font-medium text-rose-400">
                      {qtyError}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                  <span className="text-sm text-slate-400">Total Price</span>
                  <span className="text-xl font-bold tabular-nums text-white">
                    {formatCurrency(qtyError ? 0 : totalAmount)}
                  </span>
                </div>

                {bookingError ? (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300"
                  >
                    {bookingError}
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={Boolean(qtyError) || isBooking}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                >
                  <Ticket className="h-4 w-4" />
                  {past
                    ? 'Event Already Started'
                    : soldOut
                      ? 'Sold Out'
                      : isBooking
                        ? 'Confirming Reservation...'
                        : 'Confirm Ticket Booking'}
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
