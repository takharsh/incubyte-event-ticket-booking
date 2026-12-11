import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { BookingModal } from '../components/BookingModal';
import { EmptyState } from '../components/EmptyState';
import { EventCard } from '../components/EventCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useDebounce } from '../hooks/useDebounce';
import { useEvents } from '../hooks/useEvents';
import { EventItem, EventSearchFilters } from '../types';
import { EVENT_CATEGORIES } from '../utilities/formatters';

export const EventsDashboardPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') ?? '';

  const [queryText, setQueryText] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<EventSearchFilters['sortBy']>('dateTime');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [showFilters, setShowFilters] = useState(Boolean(initialCategory));
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const debouncedQ = useDebounce(queryText, 250);
  const debouncedVenue = useDebounce(venue, 250);

  const filters = useMemo<EventSearchFilters>(
    () => ({
      q: debouncedQ || undefined,
      venue: debouncedVenue || undefined,
      category: category || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      sortBy,
      sortOrder
    }),
    [debouncedQ, debouncedVenue, category, startDate, endDate, minPrice, maxPrice, sortBy, sortOrder]
  );

  const { events, isLoading, error, updateEventLocally, refetch } = useEvents(filters);

  const resetFilters = () => {
    setQueryText('');
    setVenue('');
    setCategory('');
    setStartDate('');
    setEndDate('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('dateTime');
    setSortOrder('asc');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Upcoming Events</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Search by event name or venue, filter by category, date, and price range.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((prev) => !prev)}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <SlidersHorizontal className="h-4 w-4 text-indigo-400" />
          {showFilters ? 'Hide Filters' : 'Advanced Filters'}
        </button>
      </div>

      <section className="rounded-2xl border border-slate-800 bg-[#0d1323] p-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label htmlFor="search-events-input" className="block text-xs font-medium text-slate-400">
              Search Event Name or Code
            </label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="search-events-input"
                type="search"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="e.g. Summit, Symphony, TECH..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="search-venue-input" className="block text-xs font-medium text-slate-400">
              Venue
            </label>
            <input
              id="search-venue-input"
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="City or arena..."
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="filter-category" className="block text-xs font-medium text-slate-400">
              Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              <option value="">All Categories</option>
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="sort-events" className="block text-xs font-medium text-slate-400">
              Sort By
            </label>
            <select
              id="sort-events"
              value={`${sortBy}:${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split(':') as [
                  EventSearchFilters['sortBy'],
                  'asc' | 'desc'
                ];
                setSortBy(field);
                setSortOrder(order);
              }}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              <option value="dateTime:asc">Soonest Date</option>
              <option value="dateTime:desc">Latest Date</option>
              <option value="ticketPrice:asc">Price: Low to High</option>
              <option value="ticketPrice:desc">Price: High to Low</option>
              <option value="availableSeats:desc">Most Seats Available</option>
              <option value="name:asc">Name (A–Z)</option>
            </select>
          </div>
        </div>

        {showFilters ? (
          <div className="grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="filter-start-date" className="block text-xs font-medium text-slate-400">
                From Date
              </label>
              <input
                id="filter-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="filter-end-date" className="block text-xs font-medium text-slate-400">
                To Date
              </label>
              <input
                id="filter-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="filter-min-price" className="block text-xs font-medium text-slate-400">
                Min Price (₹)
              </label>
              <input
                id="filter-min-price"
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="filter-max-price" className="block text-xs font-medium text-slate-400">
                Max Price (₹)
              </label>
              <input
                id="filter-max-price"
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="5000"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Filters
              </button>
            </div>
          </div>
        ) : null}
      </section>

      {isLoading ? (
        <LoadingSpinner label="Searching events..." />
      ) : error ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-300 flex items-center justify-between gap-4">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-lg border border-rose-400/40 px-3 py-1.5 text-xs font-semibold hover:bg-rose-500/20"
          >
            Retry
          </button>
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={<Filter className="h-6 w-6" />}
          title="No matching upcoming events"
          description="Try broadening your search terms, clearing date filters, or selecting another category."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBookClick={setSelectedEvent} />
          ))}
        </div>
      )}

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
