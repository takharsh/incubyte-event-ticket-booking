import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, PlusCircle, Search, Trash2, Users } from 'lucide-react';
import { eventsApi } from '../api/eventsApi';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { useEvents } from '../hooks/useEvents';
import { EventItem } from '../types';
import {
  extractApiError,
  formatCurrency,
  formatEventDate,
  isEventPast
} from '../utilities/formatters';

export const ManageEventsPage: React.FC = () => {
  const filters = useMemo(() => ({ includePast: true, sortBy: 'dateTime' as const, sortOrder: 'asc' as const }), []);
  const { events, isLoading, error, refetch, updateEventLocally } = useEvents(filters);
  const { showToast } = useToast();

  const [filterText, setFilterText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [seatTarget, setSeatTarget] = useState<EventItem | null>(null);
  const [seatsToAdd, setSeatsToAdd] = useState('10');
  const [isAddingSeats, setIsAddingSeats] = useState(false);

  const visibleEvents = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (evt) =>
        evt.name.toLowerCase().includes(q) ||
        evt.eventCode.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q)
    );
  }, [events, filterText]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await eventsApi.remove(deleteTarget.id);
      showToast(`Deleted "${deleteTarget.name}"`, 'success');
      setDeleteTarget(null);
      await refetch();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to delete event'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddSeats = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seatTarget) return;
    const count = Number(seatsToAdd);
    if (!Number.isInteger(count) || count < 1) {
      showToast('Enter a valid whole number of seats (at least 1).', 'error');
      return;
    }

    setIsAddingSeats(true);
    try {
      const updated = await eventsApi.addSeats(seatTarget.id, count);
      updateEventLocally(updated);
      showToast(`Added ${count} seat(s) to ${updated.name}`, 'success');
      setSeatTarget(null);
      setSeatsToAdd('10');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to add seats'), 'error');
    } finally {
      setIsAddingSeats(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Manage Events</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Create, edit, add seats, or remove events across the platform.
          </p>
        </div>

        <Link
          to="/admin/events/new"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Event
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Filter by code, name, or venue..."
          className="w-full rounded-xl border border-slate-700 bg-[#0d1323] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading events inventory..." />
      ) : error ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-300">
          {error}
        </div>
      ) : visibleEvents.length === 0 ? (
        <EmptyState
          title="No events found"
          description="Create your first event to start selling tickets."
          action={
            <Link
              to="/admin/events/new"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Create Event
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0d1323]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Event</th>
                <th className="px-5 py-3.5">Date & Venue</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Seats</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {visibleEvents.map((evt) => {
                const past = isEventPast(evt.dateTime);
                const status = past
                  ? 'ENDED'
                  : evt.availableSeats <= 0
                    ? 'SOLD_OUT'
                    : evt.availableSeats <= 10
                      ? 'LOW_SEATS'
                      : 'AVAILABLE';

                return (
                  <tr key={evt.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">{evt.name}</p>
                      <p className="mt-0.5 font-mono text-xs text-indigo-400">
                        {evt.eventCode} • {evt.category}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-slate-300">
                      <p>{formatEventDate(evt.dateTime)}</p>
                      <p className="text-xs text-slate-400">{evt.venue}</p>
                    </td>
                    <td className="px-5 py-4 font-semibold tabular-nums text-white">
                      {formatCurrency(evt.ticketPrice)}
                    </td>
                    <td className="px-5 py-4 tabular-nums text-slate-200">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-indigo-400" />
                        {evt.availableSeats} / {evt.totalSeats}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSeatTarget(evt);
                            setSeatsToAdd('10');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1.5 text-xs font-medium text-indigo-300 hover:bg-indigo-500/20"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Seats
                        </button>
                        <Link
                          to={`/admin/events/${evt.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(evt)}
                          aria-label={`Delete ${evt.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {seatTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={(e) => void handleAddSeats(e)}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0d1323] p-6 shadow-2xl space-y-4 animate-fade-slide-up"
          >
            <h2 className="text-lg font-bold text-white">Add Seats to {seatTarget.name}</h2>
            <p className="text-xs text-slate-400">
              Current capacity: {seatTarget.availableSeats} available / {seatTarget.totalSeats} total
            </p>
            <div>
              <label htmlFor="add-seats-input" className="block text-sm font-medium text-slate-200">
                Additional Seats
              </label>
              <input
                id="add-seats-input"
                type="number"
                min={1}
                step={1}
                value={seatsToAdd}
                onChange={(e) => setSeatsToAdd(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSeatTarget(null)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isAddingSeats}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {isAddingSeats ? 'Adding...' : 'Add Seats'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Event?"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.name}" (${deleteTarget.eventCode})? Associated bookings will also be removed.`
            : ''
        }
        confirmLabel="Delete Event"
        cancelLabel="Cancel"
        isLoading={isDeleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
