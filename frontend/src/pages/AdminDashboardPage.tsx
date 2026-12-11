import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, IndianRupee, PlusCircle, Settings2, Ticket, Users } from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { AdminStats } from '../types';
import { extractApiError, formatCurrency } from '../utilities/formatters';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadStats = async () => {
      try {
        const data = await adminApi.getStats();
        if (isMounted) setStats(data);
      } catch (err) {
        if (isMounted) setError(extractApiError(err, 'Unable to load admin metrics'));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    void loadStats();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Admin Dashboard</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Monitor event inventory, confirmed bookings, and platform revenue.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
          >
            <Settings2 className="h-4 w-4 text-indigo-400" />
            Manage Events
          </Link>
          <Link
            to="/admin/events/new"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <PlusCircle className="h-4 w-4" />
            Create Event
          </Link>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading platform metrics..." />
      ) : error || !stats ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-300">
          {error ?? 'Failed to load metrics'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0d1323] p-6">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">Total Events</span>
              <CalendarDays className="h-5 w-5 text-indigo-400" />
            </div>
            <p className="mt-3 text-3xl font-bold tabular-nums text-white">{stats.totalEvents}</p>
            <p className="mt-1 text-xs text-slate-400">{stats.upcomingEvents} upcoming</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0d1323] p-6">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">Total Bookings</span>
              <Ticket className="h-5 w-5 text-indigo-400" />
            </div>
            <p className="mt-3 text-3xl font-bold tabular-nums text-white">{stats.totalBookings}</p>
            <p className="mt-1 text-xs text-slate-400">
              {stats.confirmedBookings} confirmed • {stats.cancelledBookings} cancelled
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0d1323] p-6">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">Tickets Sold</span>
              <Users className="h-5 w-5 text-indigo-400" />
            </div>
            <p className="mt-3 text-3xl font-bold tabular-nums text-indigo-300">
              {stats.totalTicketsSold}
            </p>
            <p className="mt-1 text-xs text-slate-400">Active confirmed passes</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0d1323] p-6">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">Confirmed Revenue</span>
              <IndianRupee className="h-5 w-5 text-emerald-400" />
            </div>
            <p className="mt-3 text-3xl font-bold tabular-nums text-emerald-300">
              {formatCurrency(stats.totalRevenue)}
            </p>
            <p className="mt-1 text-xs text-slate-400">Snapshot pricing preserved</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-[#0d1323] p-6 space-y-3">
          <h2 className="text-lg font-semibold text-white">Event Catalog & Capacity</h2>
          <p className="text-sm text-slate-400">
            Update event schedules, adjust ticket prices without altering past bookings, or add
            additional seats to high-demand venues.
          </p>
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-400 hover:text-indigo-300"
          >
            Go to Manage Events →
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0d1323] p-6 space-y-3">
          <h2 className="text-lg font-semibold text-white">Publish New Event</h2>
          <p className="text-sm text-slate-400">
            Launch a new event with a unique event code, category classification, and initial seat
            capacity.
          </p>
          <Link
            to="/admin/events/new"
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-400 hover:text-indigo-300"
          >
            Create Event →
          </Link>
        </div>
      </div>
    </div>
  );
};
