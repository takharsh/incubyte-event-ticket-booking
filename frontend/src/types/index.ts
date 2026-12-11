export type UserRole = 'USER' | 'ADMIN';
export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthPayload {
  user: User;
  token: string;
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  description: string;
  dateTime: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  createdAt: string;
  updatedAt: string;
}

export interface EventBookingSummary {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  availableSeats: number;
}

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  ticketPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  updatedAt: string;
  event?: EventBookingSummary;
}

export interface AdminStats {
  totalEvents: number;
  upcomingEvents: number;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  totalTicketsSold: number;
}

export interface EventSearchFilters {
  q?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
  sortBy?: 'dateTime' | 'ticketPrice' | 'name' | 'availableSeats';
  sortOrder?: 'asc' | 'desc';
  includePast?: boolean;
}

export interface EventFormValues {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  description: string;
  dateTime: string;
  ticketPrice: number;
  totalSeats: number;
}
