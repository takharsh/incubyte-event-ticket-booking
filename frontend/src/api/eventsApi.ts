import { EventFormValues, EventItem, EventSearchFilters } from '../types';
import { apiClient } from './client';

export const eventsApi = {
  async list(includePast = false): Promise<EventItem[]> {
    const res = await apiClient.get<{ success: true; data: { events: EventItem[] } }>('/events', {
      params: includePast ? { includePast: 'true' } : undefined
    });
    return res.data.data.events;
  },

  async search(filters: EventSearchFilters): Promise<EventItem[]> {
    const params: Record<string, string> = {};
    if (filters.q?.trim()) params.q = filters.q.trim();
    if (filters.venue?.trim()) params.venue = filters.venue.trim();
    if (filters.category?.trim()) params.category = filters.category.trim();
    if (filters.startDate) params.startDate = new Date(filters.startDate).toISOString();
    if (filters.endDate) {
      const end = new Date(filters.endDate);
      end.setHours(23, 59, 59, 999);
      params.endDate = end.toISOString();
    }
    if (filters.minPrice !== undefined && filters.minPrice !== '') params.minPrice = filters.minPrice;
    if (filters.maxPrice !== undefined && filters.maxPrice !== '') params.maxPrice = filters.maxPrice;
    if (filters.sortBy) params.sortBy = filters.sortBy;
    if (filters.sortOrder) params.sortOrder = filters.sortOrder;
    if (filters.includePast) params.includePast = 'true';

    const res = await apiClient.get<{ success: true; data: { events: EventItem[] } }>(
      '/events/search',
      { params }
    );
    return res.data.data.events;
  },

  async getById(id: string): Promise<EventItem> {
    const res = await apiClient.get<{ success: true; data: { event: EventItem } }>(`/events/${id}`);
    return res.data.data.event;
  },

  async create(payload: EventFormValues): Promise<EventItem> {
    const res = await apiClient.post<{ success: true; data: { event: EventItem } }>(
      '/events',
      payload
    );
    return res.data.data.event;
  },

  async update(id: string, payload: Partial<EventFormValues>): Promise<EventItem> {
    const res = await apiClient.put<{ success: true; data: { event: EventItem } }>(
      `/events/${id}`,
      payload
    );
    return res.data.data.event;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/events/${id}`);
  },

  async addSeats(id: string, seats: number): Promise<EventItem> {
    const res = await apiClient.post<{ success: true; data: { event: EventItem } }>(
      `/events/${id}/add-seats`,
      { seats }
    );
    return res.data.data.event;
  }
};
