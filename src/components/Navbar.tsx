import React from 'react';
import { Calendar, Users, Cpu, ShieldAlert, Church, Compass } from 'lucide-react';
import { motion } from 'motion/react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAdminUnlocked: boolean;
}

export default function Navbar({ activeTab, setActiveTab, isAdminUnlocked }: NavbarProps) {
  const baseItems = [
    { id: 'events', label: 'Events', icon: Church },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'join', label: 'Join', icon: Users },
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
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-cyan-600 to-amber-500 shadow-lg shadow-blue-900/30">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-900 dark:text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
              <path d="M12 2C8 4 4 6 4 11C4 16.5 8.2 20.2 12 22C15.8 20.2 20 16.5 20 11C20 6 16 4 12 2Z" fill="rgba(6, 78, 59, 0.45)" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 6V17" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/>
              <path d="M9 9H15" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/>
              <path d="M12 6C13.5 7.5 14 9.5 12.5 11.5C11.5 10 11 8.5 12 6Z" fill="#ffb000" opacity="0.8"/>
            </svg>
          </div>
          <div>
            <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-none block">
              FOTA <span className="text-amber-400">Events</span>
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
 
        {/* Action Button: Fast Invitation Highlight */}
        <div className="flex items-center space-x-2">
          <button
            id="nav_quick_join_btn"
            onClick={() => setActiveTab('join')}
            className="flex items-center space-x-1 rounded-xl bg-white px-2.5 sm:px-4 py-2 text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-[#0f172a] hover:bg-slate-100 transition-colors duration-200 shadow-lg"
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
