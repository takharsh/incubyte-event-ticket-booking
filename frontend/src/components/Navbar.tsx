import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CalendarDays, LayoutDashboard, LogOut, Menu, ShieldCheck, Ticket, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-500/15 text-indigo-300'
        : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070b14]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
            <Ticket className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            Event<span className="text-indigo-400">Vault</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/events" className={navLinkClass}>
            <CalendarDays className="h-4 w-4" />
            Events
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/bookings" className={navLinkClass}>
                <Ticket className="h-4 w-4" />
                My Bookings
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                <User className="h-4 w-4" />
                Profile
              </NavLink>
            </>
          ) : null}

          {isAdmin ? (
            <NavLink to="/admin" className={navLinkClass}>
              <LayoutDashboard className="h-4 w-4" />
              Admin
            </NavLink>
          ) : null}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs">
                {isAdmin ? <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" /> : null}
                <span className="font-medium text-slate-200">{user.name}</span>
                <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-300">
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 px-3 py-1.5 text-sm font-medium text-slate-300 hover:border-slate-600 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden rounded-lg border border-slate-800 p-2 text-slate-300 hover:bg-slate-800"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-slate-800 bg-[#0a0f1c] px-4 py-4 md:hidden space-y-2">
          <NavLink to="/events" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <CalendarDays className="h-4 w-4" />
            Events
          </NavLink>
          {isAuthenticated ? (
            <>
              <NavLink to="/bookings" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <Ticket className="h-4 w-4" />
                My Bookings
              </NavLink>
              <NavLink to="/profile" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <User className="h-4 w-4" />
                Profile
              </NavLink>
              {isAdmin ? (
                <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  <LayoutDashboard className="h-4 w-4" />
                  Admin Dashboard
                </NavLink>
              ) : null}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-300 hover:bg-rose-500/10"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-center text-sm font-medium text-slate-200"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white"
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      ) : null}
    </header>
  );
};
