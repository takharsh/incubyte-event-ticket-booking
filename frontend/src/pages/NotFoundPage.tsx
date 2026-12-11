import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-400">
        <Compass className="h-7 w-7" />
      </div>
      <p className="mt-6 font-mono text-sm font-semibold text-indigo-400">404 • PAGE NOT FOUND</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
        This stage isn’t on the schedule
      </h1>
      <p className="mt-3 text-sm text-slate-400">
        The route you requested does not exist or may have moved. Head back to explore upcoming
        events.
      </p>
      <div className="mt-7 flex items-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Home
        </Link>
        <Link
          to="/events"
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Explore Events
        </Link>
      </div>
    </div>
  );
};
