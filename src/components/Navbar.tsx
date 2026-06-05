import React, { useState, useEffect } from 'react';
import { Calendar, Users, Cpu, ShieldAlert, Church, Compass, Moon, Sun, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAdminUnlocked: boolean;
}

export default function Navbar({ activeTab, setActiveTab, isAdminUnlocked }: NavbarProps) {
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    // Check initial state
    if (document.documentElement.classList.contains('dark')) {
      setIsDarkMode(true);
    } else {
      setIsDarkMode(false);
    }
  }, []);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    }
  };

  const baseItems = [
    { id: 'events', label: 'Events', icon: Church },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'join', label: 'Join', icon: Users },
    { id: 'enquiries', label: 'Enquiry', icon: MessageSquare },
  ];

  const navItems = baseItems;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-black/5 dark:border-white/10 bg-[#0f172a]/50 backdrop-blur-md text-slate-800 dark:text-slate-100">
      <div className="mx-auto flex max-w-7xl h-18 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand/Logo */}
        <div 
          className="flex cursor-pointer items-center space-x-2.5" 
          onClick={() => setActiveTab('events')}
          id="nav_brand"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-transparent sm:bg-white dark:sm:bg-transparent shadow-none sm:shadow-sm dark:sm:shadow-none p-0.5">
            <svg viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 drop-shadow-sm">
              {/* Flame */}
              <path d="M50 15 C50 15 42 27 42 35 C42 40 45 44 50 44 C55 44 58 40 58 35 C58 27 50 15 50 15 Z" fill="#FFC107"/>
              {/* Left Book Page */}
              <path d="M50 47 L25 35 C25 35 32 45 50 54 Z" fill="#F97316"/>
              {/* Right Book Page */}
              <path d="M50 47 L75 35 C75 35 68 45 50 54 Z" fill="#F97316"/>
              {/* T-Stand / Pillar */}
              <path d="M50 56 L24 43 L26 55 L44 63 L44 86 L56 86 L56 63 L74 55 L76 43 Z" fill="#3B4995"/>
              {/* Base Lines */}
              <rect x="18" y="88" width="64" height="3" fill="#3B4995"/>
              <rect x="18" y="93" width="64" height="6" fill="#3B4995"/>
            </svg>
          </div>
          <div>
            <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#3B4995] dark:text-white leading-none block uppercase">
              FOTA <span className="text-amber-500">Events</span>
            </span>
            <div className="text-[8px] font-bold tracking-wider text-blue-400 uppercase">
              All your events in one place
            </div>
          </div>
        </div>
 
        {/* Navigation Elements */}
        <nav className="hidden md:flex items-center space-x-1" id="nav_links_desktop">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`tab-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center space-x-2 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive 
                    ? 'text-amber-400 bg-black/5 dark:bg-white/5' 
                    : 'text-slate-600 dark:text-slate-300 hover:bg-black/10 dark:bg-white/10 hover:text-slate-900 dark:text-white'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="active-nav-indicator"
                    className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-amber-500"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>
 
        {/* Action Button: Fast Invitation Highlight & Theme Toggle */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center rounded-xl bg-black/5 dark:bg-white/5 p-2 text-slate-600 dark:text-slate-300 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
            title="Toggle theme"
          >
            {isDarkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>

          <button
            id="nav_quick_join_btn"
            onClick={() => setActiveTab('join')}
            className="flex items-center space-x-1 rounded-xl bg-blue-600 dark:bg-white px-2.5 sm:px-4 py-2 text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-white dark:text-[#0f172a] hover:bg-blue-700 dark:hover:bg-slate-100 transition-colors duration-200 shadow-lg"
          >
            <Compass className="h-3.5 w-3.5 text-blue-600" />
            <span className="hidden sm:inline">Connect Now</span>
            <span className="inline sm:hidden">Connect</span>
          </button>
        </div>
      </div>
    </header>
  );
}
