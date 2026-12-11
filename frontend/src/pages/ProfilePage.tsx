import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, LayoutDashboard, Mail, ShieldCheck, Ticket, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../hooks/useBookings';
import { formatCurrency, formatShortDate } from '../utilities/formatters';

export const ProfilePage: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const { bookings } = useBookings();

  if (!user) return null;

  const confirmedBookings = bookings.filter((b) => b.status === 'CONFIRMED');
  const totalTickets = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);
  const totalSpent = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="rounded-2xl border border-slate-800 bg-[#0d1323] p-8 shadow-xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-300">
              <UserIcon className="h-8 w-8" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-bold text-white">{user.name}</h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-indigo-300">
                  {isAdmin ? <ShieldCheck className="h-3.5 w-3.5" /> : null}
                  {user.role}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
                <Mail className="h-4 w-4 text-slate-500" />
                {user.email}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Member since {formatShortDate(user.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/bookings"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
            >
              <Ticket className="h-4 w-4 text-indigo-400" />
              My Bookings
            </Link>
            {isAdmin ? (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                <LayoutDashboard className="h-4 w-4" />
                Admin Console
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-[#0d1323] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Active Bookings
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-white">
            {confirmedBookings.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0d1323] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Active Tickets Held
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-indigo-300">{totalTickets}</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0d1323] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Confirmed Spend
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-emerald-300">
            {formatCurrency(totalSpent)}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#0d1323] p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CalendarDays className="h-5 w-5 text-indigo-400" />
          <div>
            <p className="text-sm font-semibold text-white">Looking for your next event?</p>
            <p className="text-xs text-slate-400">Browse live seat availability across all categories.</p>
          </div>
        </div>
        <Link
          to="/events"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Browse Events
        </Link>
      </div>
    </div>
  );
};
