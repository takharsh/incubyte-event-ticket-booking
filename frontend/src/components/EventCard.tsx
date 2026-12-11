import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, MapPin, Users } from 'lucide-react';
import { EventItem } from '../types';
import { formatCurrency, formatEventDate, isEventPast } from '../utilities/formatters';
import { StatusBadge } from './StatusBadge';

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onBookClick }) => {
  const past = isEventPast(event.dateTime);
  const soldOut = event.availableSeats <= 0;
  const disabled = past || soldOut;

  const availabilityStatus = past
    ? 'ENDED'
    : soldOut
      ? 'SOLD_OUT'
      : event.availableSeats <= 10
        ? 'LOW_SEATS'
        : 'AVAILABLE';

  const seatRatio =
    event.totalSeats > 0 ? Math.min(100, Math.round((event.availableSeats / event.totalSeats) * 100)) : 0;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0d1323] p-5 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-indigo-950/20">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-md border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
            {event.category}
          </span>
          <StatusBadge status={availabilityStatus} />
        </div>

        <Link to={`/events/${event.id}`} className="mt-3.5 block group-hover:text-indigo-300 transition-colors">
          <h3 className="line-clamp-2 text-lg font-bold tracking-tight text-white">
            {event.name}
          </h3>
        </Link>

        <p className="mt-1 font-mono text-xs text-slate-500">{event.eventCode}</p>

        <div className="mt-4 space-y-2 text-sm text-slate-300">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-indigo-400" />
            <span>{formatEventDate(event.dateTime)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-indigo-400" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-indigo-400" />
            <span className="tabular-nums">
              {event.availableSeats} / {event.totalSeats} seats left
            </span>
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full transition-all ${
              soldOut ? 'bg-rose-500' : event.availableSeats <= 10 ? 'bg-amber-400' : 'bg-indigo-500'
            }`}
            style={{ width: `${seatRatio}%` }}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
        <div>
          <span className="block text-[11px] uppercase tracking-wider text-slate-500">Ticket Price</span>
          <span className="text-lg font-bold tabular-nums text-white">
            {formatCurrency(event.ticketPrice)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/events/${event.id}`}
            aria-label={`View details for ${event.name}`}
            className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:border-slate-600 hover:text-white transition-colors"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onBookClick(event)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 transition-colors"
          >
            {past ? 'Ended' : soldOut ? 'Sold Out' : 'Book'}
          </button>
        </div>
      </div>
    </article>
  );
};
