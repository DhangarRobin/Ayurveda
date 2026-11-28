import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3, Building2, LayoutDashboard, LogOut, Menu, Network, Receipt, Settings, ShieldCheck, ShoppingCart,
  Users, UsersRound, Wallet, X, ArrowDownToLine, Shuffle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Logo from './Logo';
import LanguageToggle from './LanguageToggle';

const NAV = {
  user: [
    ['/user/dashboard', 'Dashboard', LayoutDashboard],
    ['/user/team', 'My Team Tree', Network],
    ['/user/wallet', 'My Wallet', Wallet],
    ['/user/kyc', 'KYC and Documents', ShieldCheck],
  ],
  franchise: [
    ['/franchise/dashboard', 'Dashboard', LayoutDashboard],
    ['/franchise/sale', 'New Sale', ShoppingCart],
    ['/franchise/sales', 'Sales History', Receipt],
    ['/franchise/wallet', 'My Wallet', Wallet],
    ['/franchise/family', 'Family / Second ID', UsersRound],
    ['/franchise/kyc', 'KYC and Documents', ShieldCheck],
  ],
  admin: [
    ['/admin/dashboard', 'Dashboard', LayoutDashboard],
    ['/admin/users', 'Users', Users],
    ['/admin/franchises', 'Franchises', Building2],
    ['/admin/team-adjust', 'Team Adjustment', Shuffle],
    ['/admin/withdrawals', 'Withdrawals', ArrowDownToLine],
    ['/admin/sales', 'All Sales', Receipt],
    ['/admin/reports', 'Monthly Report', BarChart3],
    ['/admin/settings', 'Commission Settings', Settings],
  ],
};
const TITLE = { user: 'User Panel', franchise: 'Franchise Partner Panel', admin: 'Main Admin Panel' };

export default function Layout() {
  const { session, logout } = useAuth();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const items = NAV[session.role];

  const menu = (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {items.map(([to, label, Icon]) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-gold-400 text-navy-900' : 'text-navy-100 hover:bg-white/10'}`
          }
        >
          <Icon className="h-[18px] w-[18px]" /> {t(label)}
        </NavLink>
      ))}
    </nav>
  );

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-800">
      <div className="border-b border-white/10 px-5 py-5">
        <Logo light />
        <p className="mt-0.5 text-xs text-gold-300">{t(TITLE[session.role])}</p>
      </div>
      {menu}
      <div className="border-t border-white/10 p-3">
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-100 hover:bg-white/10"
        >
          <LogOut className="h-[18px] w-[18px]" /> {t('Logout')}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy-900/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64">{sidebar}</aside>
        </div>
      )}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-8">
        <button className="rounded-lg p-2 text-navy-800 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(!open)} aria-label={t('Menu')}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <p className="hidden text-sm text-slate-500 lg:block">{t('Welcome back')}</p>
        <div className="flex items-center gap-3">
          <LanguageToggle />
          <div className="text-right">
            <p className="text-sm font-bold text-navy-800">{session.name}</p>
            <p className="text-xs text-slate-500">{session.id}</p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-800 text-sm font-bold text-gold-400">{session.name[0]}</span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
