import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Ticket } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-[#060911] py-10 mt-auto">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-400 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Ticket className="h-4 w-4 text-indigo-400" />
          <span className="font-semibold text-slate-200">EventVault</span>
          <span className="text-slate-600">•</span>
          <span>Transactional PostgreSQL Ticketing</span>
        </div>

        <div className="flex items-center gap-6">
          <Link to="/events" className="hover:text-slate-200 transition-colors">
            Browse Events
          </Link>
          <Link to="/bookings" className="hover:text-slate-200 transition-colors">
            My Bookings
          </Link>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Atomic Seat Protection
          </span>
        </div>
      </div>
    </footer>
  );
};
