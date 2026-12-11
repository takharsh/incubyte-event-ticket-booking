import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { EventFormValues } from '../types';
import { EVENT_CATEGORIES } from '../utilities/formatters';

interface EventFormProps {
  initialValues: EventFormValues;
  submitLabel: string;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmit: (values: EventFormValues) => Promise<void>;
  onCancel: () => void;
}

export const EventForm: React.FC<EventFormProps> = ({
  initialValues,
  submitLabel,
  isSubmitting,
  serverError,
  onSubmit,
  onCancel
}) => {
  const [eventCode, setEventCode] = useState(initialValues.eventCode);
  const [name, setName] = useState(initialValues.name);
  const [venue, setVenue] = useState(initialValues.venue);
  const [category, setCategory] = useState(initialValues.category);
  const [description, setDescription] = useState(initialValues.description);
  const [dateTime, setDateTime] = useState(initialValues.dateTime);
  const [ticketPrice, setTicketPrice] = useState(String(initialValues.ticketPrice));
  const [totalSeats, setTotalSeats] = useState(String(initialValues.totalSeats));
  const [clientError, setClientError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setClientError(null);

    if (eventCode.trim().length < 2) {
      setClientError('Event code must be at least 2 characters.');
      return;
    }
    if (name.trim().length < 3) {
      setClientError('Event name must be at least 3 characters.');
      return;
    }
    if (venue.trim().length < 2) {
      setClientError('Venue is required.');
      return;
    }
    if (description.trim().length < 10) {
      setClientError('Description must be at least 10 characters.');
      return;
    }
    if (!dateTime || Number.isNaN(Date.parse(dateTime))) {
      setClientError('Please provide a valid date and time.');
      return;
    }

    const parsedPrice = Number(ticketPrice);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setClientError('Ticket price must be 0 or greater.');
      return;
    }

    const parsedSeats = Number(totalSeats);
    if (!Number.isInteger(parsedSeats) || parsedSeats < 1) {
      setClientError('Total seats must be a whole number of at least 1.');
      return;
    }

    await onSubmit({
      eventCode: eventCode.trim().toUpperCase(),
      name: name.trim(),
      venue: venue.trim(),
      category: category.trim(),
      description: description.trim(),
      dateTime: new Date(dateTime).toISOString(),
      ticketPrice: parsedPrice,
      totalSeats: parsedSeats
    });
  };

  const activeError = clientError ?? serverError;

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-2xl border border-slate-800 bg-[#0d1323] p-6 sm:p-8 space-y-6"
      noValidate
    >
      {activeError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {activeError}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="evt-code" className="block text-sm font-medium text-slate-200">
            Event Code
          </label>
          <input
            id="evt-code"
            type="text"
            required
            value={eventCode}
            onChange={(e) => setEventCode(e.target.value)}
            placeholder="TECH-SUMMIT-27"
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm uppercase text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>

        <div>
          <label htmlFor="evt-category" className="block text-sm font-medium text-slate-200">
            Category
          </label>
          <select
            id="evt-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          >
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="evt-name" className="block text-sm font-medium text-slate-200">
            Event Name
          </label>
          <input
            id="evt-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Distributed Systems Summit"
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>

        <div>
          <label htmlFor="evt-venue" className="block text-sm font-medium text-slate-200">
            Venue
          </label>
          <input
            id="evt-venue"
            type="text"
            required
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="Bengaluru Convention Centre"
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>

        <div>
          <label htmlFor="evt-datetime" className="block text-sm font-medium text-slate-200">
            Date & Time
          </label>
          <input
            id="evt-datetime"
            type="datetime-local"
            required
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>

        <div>
          <label htmlFor="evt-price" className="block text-sm font-medium text-slate-200">
            Ticket Price (₹)
          </label>
          <input
            id="evt-price"
            type="number"
            min={0}
            step="0.01"
            required
            value={ticketPrice}
            onChange={(e) => setTicketPrice(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm tabular-nums text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>

        <div>
          <label htmlFor="evt-seats" className="block text-sm font-medium text-slate-200">
            Total Seats
          </label>
          <input
            id="evt-seats"
            type="number"
            min={1}
            step={1}
            required
            value={totalSeats}
            onChange={(e) => setTotalSeats(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm tabular-nums text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="evt-description" className="block text-sm font-medium text-slate-200">
            Description
          </label>
          <textarea
            id="evt-description"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the schedule, speakers, and venue details..."
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-5">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors"
        >
          <Save className="h-4 w-4" />
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};
