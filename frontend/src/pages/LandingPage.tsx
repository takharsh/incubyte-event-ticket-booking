import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Cpu,
  Lock,
  Music,
  Palette,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  Wrench
} from 'lucide-react';
import { BookingModal } from '../components/BookingModal';
import { EventCard } from '../components/EventCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../hooks/useEvents';
import { EventItem } from '../types';

const CATEGORY_CARDS = [
  { name: 'Technology', icon: Cpu, description: 'Engineering summits & systems conferences' },
  { name: 'Music', icon: Music, description: 'Live concerts, symphonies & dome sessions' },
  { name: 'Design', icon: Palette, description: 'Product craft & design systems workshops' },
  { name: 'Sports', icon: Trophy, description: 'Arena fixtures & championship fan fests' },
  { name: 'Workshop', icon: Wrench, description: 'Hands-on coding & architecture labs' },
  { name: 'Arts', icon: Sparkles, description: 'Contemporary theatre & curated exhibitions' }
];

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { events, isLoading, error, updateEventLocally } = useEvents();
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const navigate = useNavigate();

  const featuredEvents = events.slice(0, 3);

  return (
    <div className="space-y-20 pb-20">
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/40 via-[#070b14] to-[#070b14]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl animate-fade-slide-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Transactional Seat Locking • Zero Overselling Guarantee
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Reserve tickets for events built around{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-violet-300 to-sky-300 bg-clip-text text-transparent">
                precision & reliability.
              </span>
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-slate-300">
              Discover live concerts, engineering summits, and curated workshops. Every reservation
              is protected by PostgreSQL row-level transactions so your seats and booking prices are
              locked the instant you confirm.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 transition-colors"
              >
                Explore Upcoming Events
                <ArrowRight className="h-4 w-4" />
              </Link>

              {!isAuthenticated ? (
                <>
                  <Link
                    to="/register"
                    className="rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-slate-100 hover:border-slate-600 hover:bg-slate-800 transition-colors"
                  >
                    Create Account
                  </Link>
                  <Link
                    to="/login"
                    className="px-4 py-3 text-sm font-semibold text-indigo-300 hover:text-indigo-200 transition-colors"
                  >
                    Sign in →
                  </Link>
                </>
              ) : (
                <Link
                  to="/bookings"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-slate-100 hover:bg-slate-800 transition-colors"
                >
                  <Ticket className="h-4 w-4 text-indigo-400" />
                  My Bookings
                </Link>
              )}
            </div>

            <div className="mt-12 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-8 sm:grid-cols-3">
              <div className="flex items-center gap-3">
                <Lock className="h-5 w-5 text-indigo-400 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">Atomic Seat Locks</p>
                  <p className="text-xs text-slate-400">Safe under concurrent demand</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Ticket className="h-5 w-5 text-indigo-400 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">Price Snapshot</p>
                  <p className="text-xs text-slate-400">Booking rates locked forever</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <CalendarDays className="h-5 w-5 text-indigo-400 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">Instant Cancellation</p>
                  <p className="text-xs text-slate-400">Restores seats before kickoff</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Browse by Category
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Jump directly to events curated around your interests.
            </p>
          </div>
          <Link
            to="/events"
            className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            All categories →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => navigate(`/events?category=${encodeURIComponent(cat.name)}`)}
                className="flex items-start gap-4 rounded-2xl border border-slate-800/80 bg-[#0d1323] p-5 text-left transition-all hover:border-indigo-500/40 hover:bg-[#11192e]"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-400">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{cat.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{cat.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Featured Upcoming Events
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Live availability synced directly from PostgreSQL.
            </p>
          </div>
          <Link
            to="/events"
            className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            View all events →
          </Link>
        </div>

        <div className="mt-8">
          {isLoading ? (
            <LoadingSpinner label="Loading featured events..." />
          ) : error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
              {error}
            </div>
          ) : featuredEvents.length === 0 ? (
            <p className="text-sm text-slate-400">No upcoming events scheduled yet.</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredEvents.map((event) => (
                <EventCard key={event.id} event={event} onBookClick={setSelectedEvent} />
              ))}
            </div>
          )}
        </div>
      </section>

      <BookingModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onBookingSuccess={(eventId, nextSeats) => {
          const target = events.find((e) => e.id === eventId);
          if (target) {
            updateEventLocally({ ...target, availableSeats: nextSeats });
            setSelectedEvent((prev) =>
              prev && prev.id === eventId ? { ...prev, availableSeats: nextSeats } : prev
            );
          }
        }}
      />
    </div>
  );
};
