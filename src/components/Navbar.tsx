import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Search, 
  Bell, 
  Sun, 
  Moon, 
  User,
  Home, 
  Users, 
  Truck, 
  Box, 
  Tag, 
  CreditCard, 
  Calendar, 
  Settings as SettingsIcon,
  ShoppingCart,
  FileText,
  BarChart3,
  Package
} from 'lucide-react';
import { useTheme } from '../ThemeContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { db, AppSettings } from '../lib/db';

const navItems = [
  { icon: Home, label: 'Start', path: '/' },
  { icon: Users, label: 'Clienti', path: '/clienti' },
  { icon: Truck, label: 'Fornitori', path: '/fornitori' },
  { icon: Tag, label: 'Prodotti', path: '/prodotti' },
  { icon: Box, label: 'Magazzino', path: '/magazzino' },
  { icon: ShoppingCart, label: 'Ordini', path: '/ordini' },
  { icon: Package, label: 'Movimenti', path: '/movimenti' },
  { icon: FileText, label: 'Fatture', path: '/fatturazione' },
  { icon: CreditCard, label: 'Pagamenti', path: '/pagamenti' },
  { icon: BarChart3, label: 'Report', path: '/report' },
  { icon: Calendar, label: 'Agenda', path: '/agenda' },
  { icon: SettingsIcon, label: 'Setup', path: '/settings' },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = useState<AppSettings>(db.getSettings());
  const [logoLoadingError, setLogoLoadingError] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      setSettings(db.getSettings());
      setLogoLoadingError(false);
    };
    window.addEventListener('tonerflow_settings_updated', handleUpdate);
    return () => window.removeEventListener('tonerflow_settings_updated', handleUpdate);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-[var(--header-bg)] border-b border-[var(--border-color)] z-40 px-6 flex items-center justify-between">
      <div className="flex items-center gap-4 w-1/4">
        {/* Branding Logo Container */}
        <div className="flex items-center gap-4 ml-[15px]">
          {settings.logoUrl && !logoLoadingError ? (
            <img 
              src={settings.logoUrl} 
              alt={settings.companyName}
              style={{ height: '45px' }}
              className="w-auto object-contain transition-all duration-300"
              onError={() => setLogoLoadingError(true)}
            />
          ) : (
            <div className="flex flex-col">
              <span className="text-xl font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-tighter leading-none italic serif">
                {settings.companyName || 'INK & PRINT'}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                Management System
              </span>
            </div>
          )}
        </div>
      </div>

      <nav className="flex items-center gap-1.5 px-4 py-1.5 bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-[var(--border-color)] shadow-inner">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "w-10 h-10 rounded-xl transition-all flex items-center justify-center relative group/item",
                isActive 
                  ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 shadow-sm" 
                  : "text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className="w-5 h-5" strokeWidth={1.5} />
                
                {/* Tooltip */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all pointer-events-none z-50">
                  <div className="bg-slate-900 dark:bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-xl whitespace-nowrap uppercase tracking-widest border border-slate-700 dark:border-slate-600">
                    {item.label}
                  </div>
                </div>

                {/* Active Indicator Dot */}
                <div className={cn(
                  "absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-600 transition-all scale-0",
                  isActive && "scale-100"
                )} />
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center justify-end gap-4 w-1/4">
        <div className="relative group hidden 2xl:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
          <input 
            type="text" 
            placeholder="Cerca..." 
            className="w-32 focus:w-48 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg py-1.5 pl-9 pr-3 text-[10px] font-bold outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
          />
        </div>

        <div className="flex items-center bg-[var(--input-bg)] border border-[var(--border-color)] rounded-2xl p-1 gap-1">
          <button 
            onClick={() => theme !== 'light' && toggleTheme()}
            className={cn(
              "p-2 rounded-xl transition-all relative group/theme",
              theme === 'light' 
                ? "bg-white text-amber-500 shadow-sm border border-amber-100" 
                : "text-slate-500 hover:text-slate-300"
            )}
          >
            <Sun className="w-4 h-4" />
          </button>
          <button 
            onClick={() => theme !== 'dark' && toggleTheme()}
            className={cn(
              "p-2 rounded-xl transition-all relative group/theme",
              theme === 'dark' 
                ? "bg-slate-800 text-indigo-400 shadow-sm border border-slate-700" 
                : "text-slate-500 hover:text-slate-600"
            )}
          >
            <Moon className="w-4 h-4" />
          </button>
        </div>

        <div className="h-4 w-px bg-[var(--border-color)] hidden sm:block"></div>

        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center text-slate-400 font-bold overflow-hidden shadow-sm">
             <User className="w-5 h-5" />
          </div>
        </div>
      </div>
    </header>
  );
}
