import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { eventsApi } from '../api/eventsApi';
import { EventForm } from '../components/EventForm';
import { useToast } from '../context/ToastContext';
import { EventFormValues } from '../types';
import { extractApiError, toDateTimeLocalValue } from '../utilities/formatters';

export const AddEventPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 7);
  defaultDate.setHours(18, 0, 0, 0);

  const initialValues: EventFormValues = {
    eventCode: '',
    name: '',
    venue: '',
    category: 'Technology',
    description: '',
    dateTime: toDateTimeLocalValue(defaultDate.toISOString()),
    ticketPrice: 999,
    totalSeats: 100
  };

  const handleCreate = async (values: EventFormValues) => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      await eventsApi.create(values);
      showToast(`Created event "${values.name}"`, 'success');
      navigate('/admin/events');
    } catch (err) {
      setServerError(extractApiError(err, 'Failed to create event'));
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
        <h1 className="text-3xl font-bold tracking-tight text-white">Create New Event</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Add a new event with a unique code and initial ticket capacity.
        </p>
      </div>

      <EventForm
        initialValues={initialValues}
        submitLabel="Publish Event"
        isSubmitting={isSubmitting}
        serverError={serverError}
        onSubmit={handleCreate}
        onCancel={() => navigate('/admin/events')}
      />
    </div>
  );
};
