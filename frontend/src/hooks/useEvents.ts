import { useCallback, useEffect, useState } from 'react';
import { eventsApi } from '../api/eventsApi';
import { EventItem, EventSearchFilters } from '../types';
import { extractApiError } from '../utilities/formatters';

export const useEvents = (filters?: EventSearchFilters) => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const serializedFilters = JSON.stringify(filters ?? {});

  const fetchEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const parsed = JSON.parse(serializedFilters) as EventSearchFilters;
      const hasSearchParams = Object.entries(parsed).some(
        ([, val]) => val !== undefined && val !== '' && val !== false
      );
      const data = hasSearchParams ? await eventsApi.search(parsed) : await eventsApi.list();
      setEvents(data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load events'));
    } finally {
      setIsLoading(false);
    }
  }, [serializedFilters]);

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  const updateEventLocally = useCallback((updated: EventItem) => {
    setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  }, []);

  return {
    events,
    isLoading,
    error,
    refetch: fetchEvents,
    updateEventLocally
  };
};
