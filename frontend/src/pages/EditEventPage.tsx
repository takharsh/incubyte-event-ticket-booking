import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { eventsApi } from '../api/eventsApi';
import { EventForm } from '../components/EventForm';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { EventFormValues, EventItem } from '../types';
import { extractApiError, toDateTimeLocalValue } from '../utilities/formatters';

export const EditEventPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadEvent = async () => {
      if (!id) return;
      try {
        const data = await eventsApi.getById(id);
        if (isMounted) setEvent(data);
      } catch (err) {
        if (isMounted) setLoadError(extractApiError(err, 'Failed to load event'));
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
    return <LoadingSpinner fullPage label="Loading event for editing..." />;
  }

  if (loadError || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <p className="text-rose-300">{loadError ?? 'Event not found'}</p>
        <Link to="/admin/events" className="text-sm text-indigo-400 underline">
          Back to Manage Events
        </Link>
      </div>
    );
  }

  const initialValues: EventFormValues = {
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    description: event.description,
    dateTime: toDateTimeLocalValue(event.dateTime),
    ticketPrice: event.ticketPrice,
    totalSeats: event.totalSeats
  };

  const handleUpdate = async (values: EventFormValues) => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      await eventsApi.update(event.id, values);
      showToast(`Updated "${values.name}"`, 'success');
      navigate('/admin/events');
    } catch (err) {
      setServerError(extractApiError(err, 'Failed to update event'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Link
        to="/admin/events"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Manage Events
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Edit Event</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Updating ticket price will not affect historical bookings. Booked seats:{' '}
          <span className="font-semibold text-indigo-300">
            {event.totalSeats - event.availableSeats}
          </span>
          .
        </p>
      </div>

      <EventForm
        initialValues={initialValues}
        submitLabel="Save Changes"
        isSubmitting={isSubmitting}
        serverError={serverError}
        onSubmit={handleUpdate}
        onCancel={() => navigate('/admin/events')}
      />
    </div>
  );
};
