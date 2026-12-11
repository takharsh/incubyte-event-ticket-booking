import React from 'react';
import { BookingStatus } from '../types';

interface StatusBadgeProps {
  status: BookingStatus | 'AVAILABLE' | 'LOW_SEATS' | 'SOLD_OUT' | 'ENDED';
  label?: string;
}

const STYLES: Record<StatusBadgeProps['status'], string> = {
  CONFIRMED: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  CANCELLED: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  AVAILABLE: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  LOW_SEATS: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  SOLD_OUT: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  ENDED: 'border-slate-600/50 bg-slate-800/70 text-slate-400'
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => {
  const displayLabel =
    label ??
    {
      CONFIRMED: 'Confirmed',
      CANCELLED: 'Cancelled',
      AVAILABLE: 'Available',
      LOW_SEATS: 'Selling Fast',
      SOLD_OUT: 'Sold Out',
      ENDED: 'Started / Past'
    }[status];

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}
    >
      {displayLabel}
    </span>
  );
};
