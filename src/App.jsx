import React, { useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { Menu, Wallet, X } from 'lucide-react';
import Home from './pages/Home.jsx';
import PaycheckPage from './pages/PaycheckPage.jsx';
import CompareOffersPage from './pages/CompareOffersPage.jsx';
import HourlyPage from './pages/HourlyPage.jsx';
import { AboutPage, PrivacyPage } from './pages/InfoPages.jsx';

const NAV = [
  ['/paycheck-calculator', 'Paycheck'],
  ['/compare-offers', 'Compare Offers'],
  ['/hourly-to-salary', 'Hourly ↔ Salary'],
];

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen overflow-x-clip bg-[#f6f7fb] text-[#111827]">
      <header className="sticky top-0 z-40 border-b border-[#111827]/10 bg-[#f6f7fb]/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-bold text-[#111827]">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#111827] text-indigo-400">
              <Wallet size={15} />
            </span>
            <span>TakeHome Pay Studio</span>
          </Link>
          <nav className="hidden items-center gap-1 sm:flex">
            {NAV.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-1.5 text-xs font-semibold ${isActive ? 'bg-[#111827] text-white' : 'text-[#475569] hover:bg-black/5'}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#111827]/12 bg-white sm:hidden"
            aria-label="Menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        {open && (
          <div className="border-t border-[#111827]/10 bg-white px-4 py-2 sm:hidden">
            {NAV.map(([to, label]) => (
              <Link key={to} to={to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-[#111827]">
                {label}
              </Link>
            ))}
          </div>
        )}
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/paycheck-calculator" element={<PaycheckPage />} />
          <Route path="/paycheck/:country" element={<PaycheckPage />} />
          <Route path="/compare-offers" element={<CompareOffersPage />} />
          <Route path="/hourly-to-salary" element={<HourlyPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <footer className="border-t border-[#111827]/10 bg-white py-6 text-xs text-[#64748b]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <span>© {new Date().getFullYear()} TakeHome Pay Studio · Planning estimates only · 100% browser-local.</span>
          <div className="flex flex-wrap gap-4 font-medium">
            <a href="https://payoff-plan-studio.dahalsandesh55.workers.dev" className="hover:text-[#111827]">Payoff Studio</a>
            <a href="https://freelance-bill-studio.dahalsandesh55.workers.dev" className="hover:text-[#111827]">Invoice Studio</a>
            <Link to="/about" className="hover:text-[#111827]">About</Link>
            <Link to="/privacy" className="hover:text-[#111827]">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
