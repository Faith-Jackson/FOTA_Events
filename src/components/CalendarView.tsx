import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FOTAEvent } from '../types';
import { CalendarCheck, ChevronLeft, ChevronRight, PlusCircle, HelpCircle, BookOpen, Heart, Info, Clock, MapPin, Printer } from 'lucide-react';

interface CalendarViewProps {
  events: FOTAEvent[];
}

interface GuestEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  notes?: string;
  type: 'personal';
}

export default function CalendarView({ events }: CalendarViewProps) {
  // Anchoring on current date or June 2026 which is the local context
  const [currentDate, setCurrentDate] = useState(() => {
    return new Date(2026, 5, 5); // June 5, 2026
  });

  const [selectedDate, setSelectedDate] = useState<string>('2026-06-07');
  const [allEvents, setAllEvents] = useState<FOTAEvent[]>(events);
  const [guestEvents, setGuestEvents] = useState<GuestEvent[]>([]);
  const [showAddGuestEvent, setShowAddGuestEvent] = useState(false);
  
  // Guest event values
  const [guestTitle, setGuestTitle] = useState('');
  const [guestTime, setGuestTime] = useState('08:00');
  const [guestNotes, setGuestNotes] = useState('');

  // Sync incoming events
  useEffect(() => {
    setAllEvents(events);
  }, [events]);

  // Load guest events from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('fota_guest_events');
      if (stored) {
        setGuestEvents(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const saveGuestEvents = (updated: GuestEvent[]) => {
    setGuestEvents(updated);
    localStorage.setItem('fota_guest_events', JSON.stringify(updated));
  };

  const handleAddGuestEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestTitle) return;

    const newGuestEvt: GuestEvent = {
      id: `guest-${Date.now()}`,
      title: guestTitle,
      date: selectedDate,
      time: guestTime,
      notes: guestNotes,
      type: 'personal'
    };

    saveGuestEvents([...guestEvents, newGuestEvt]);
    setGuestTitle('');
    setGuestTime('08:00');
    setGuestNotes('');
    setShowAddGuestEvent(false);
  };

  const deleteGuestEvent = (id: string) => {
    const filtered = guestEvents.filter(e => e.id !== id);
    saveGuestEvents(filtered);
  };

  // Days in month calculation
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const prevDaysInMonth = new Date(year, month, 0).getDate();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Helper date tagger
  const formatDateString = (y: number, m: number, d: number) => {
    const mm = String(m + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    return `${y}-${mm}-${dd}`;
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleDayClick = (dateStr: string) => {
    setSelectedDate(dateStr);
  };

  // Get combined scheduled matches
  const getFotaEventsForDate = (dateStr: string) => {
    return allEvents.filter(e => e.date === dateStr);
  };

  const getGuestEventsForDate = (dateStr: string) => {
    return guestEvents.filter(e => e.date === dateStr);
  };

  // Selected date events
  const selectedFotaEvents = getFotaEventsForDate(selectedDate);
  const selectedGuestEvents = getGuestEventsForDate(selectedDate);

  // Trigger browser print for easy shared calendar offline printouts
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-slate-900 dark:text-white" id="calendar_grid_layout">
      
      {/* Printable instructions panel for church noticeboard */}
      <div className="lg:col-span-8 space-y-6">
        <div className="backdrop-blur-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl p-5 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarCheck className="h-6 w-6 text-blue-400" />
              Shared Event Guest Calendar
            </h2>
            <p className="text-xs text-slate-350 mt-1 max-w-xl">
              Harmonize church event gatherings alongside your private devotional tasks. Click any day cell below to select, view agendas, or insert guest planners.
            </p>
          </div>
          <button 
            type="button"
            onClick={handlePrint}
            className="shrink-0 flex items-center justify-center space-x-1.5 rounded-xl border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-black/10 dark:bg-white/10 hover:text-slate-900 dark:text-white transition cursor-pointer"
          >
            <Printer className="h-4 w-4 text-blue-400" />
            <span>Print Event Schedule</span>
          </button>
        </div>

        {/* The Matrix Month Calendar block */}
        <div className="backdrop-blur-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden p-5">
          {/* Calendar Header Nav */}
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-lg">
              {monthNames[month]} <span className="text-blue-400 font-semibold">{year}</span>
            </h3>
            <div className="flex items-center space-x-2">
              <button 
                onClick={handlePrevMonth} 
                className="p-2 border border-white/5 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:bg-white/10 rounded-lg shrink-0 transition cursor-pointer"
                id="btn-calendar-prev"
              >
                <ChevronLeft className="h-5 w-5 text-slate-600 dark:text-slate-300" />
              </button>
              <button 
                onClick={() => setCurrentDate(new Date(2026, 5, 5))}
                className="px-3 py-1.5 text-xs font-semibold border border-white/5 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:bg-white/10 rounded-lg transition text-slate-205 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Today
              </button>
              <button 
                onClick={handleNextMonth} 
                className="p-2 border border-white/5 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:bg-white/10 rounded-lg shrink-0 transition cursor-pointer"
                id="btn-calendar-next"
              >
                <ChevronRight className="h-5 w-5 text-slate-600 dark:text-slate-300" />
              </button>
            </div>
          </div>

          {/* Days Week Headers */}
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider sm:tracking-widest mb-2">
            {daysOfWeek.map(d => (
              <div key={d} className="py-0.5">{d}</div>
            ))}
          </div>

          {/* Day Cells Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2" id="calendar_grid_cells">
            {/* Prev month offsets */}
            {Array.from({ length: firstDayIndex }).map((_, i) => {
              const dayNum = prevDaysInMonth - firstDayIndex + i + 1;
              const prevDateStr = formatDateString(year, month - 1, dayNum);
              return (
                <div 
                  key={`prev-${i}`} 
                  onClick={() => handleDayClick(prevDateStr)}
                  className={`aspect-square sm:aspect-auto sm:h-18 p-1 sm:p-1.5 border border-dashed border-white/5 bg-white/2 rounded-lg sm:rounded-xl cursor-pointer hover:bg-black/5 dark:bg-white/5 transition flex flex-col justify-between text-slate-700 ${
                    selectedDate === prevDateStr ? 'ring-1 sm:ring-2 ring-blue-500 bg-blue-500/10' : ''
                  }`}
                >
                  <span className="text-[10px] sm:text-[11px] font-mono">{dayNum}</span>
                </div>
              );
            })}

            {/* Current month days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const dateStr = formatDateString(year, month, dayNum);
              const hasFota = getFotaEventsForDate(dateStr);
              const hasGuest = getGuestEventsForDate(dateStr);
              const isSelected = selectedDate === dateStr;

              // highlight style if special assemblies exist (Frosted Glass equivalents)
              let badgeColor = '';
              if (hasFota.length > 0) {
                const primaryCat = hasFota[0].tags && hasFota[0].tags.length > 0 ? hasFota[0].tags[0] : '';
                if (primaryCat === 'Leadership') badgeColor = 'bg-amber-500/15 border-amber-500/30 text-amber-200';
                else if (primaryCat === 'Theology') badgeColor = 'bg-blue-500/15 border-blue-500/30 text-blue-250 text-blue-200';
                else if (primaryCat === 'YouthIgnite') badgeColor = 'bg-blue-500/15 border-blue-500/30 text-blue-250 text-blue-200';
                else if (primaryCat === 'Outreach') badgeColor = 'bg-fuchsia-500/15 border-fuchsia-500/30 text-fuchsia-250 text-fuchsia-200';
                else badgeColor = 'bg-slate-500/15 border-slate-500/30 text-slate-700 dark:text-slate-200';
              }

              return (
                <div
                  key={dayNum}
                  onClick={() => handleDayClick(dateStr)}
                  id={`calc-cell-${dateStr}`}
                  className={`aspect-square sm:aspect-auto sm:h-18 p-1 sm:p-1.5 border rounded-lg sm:rounded-xl cursor-pointer flex flex-col justify-between transition-all duration-150 ${
                    isSelected 
                      ? 'border-blue-500 bg-blue-500/20 text-slate-900 dark:text-white shadow-lg ring-1 sm:ring-2 ring-blue-500' 
                      : badgeColor 
                        ? `border-black/5 dark:border-white/10 ${badgeColor}`
                        : 'border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {/* Day Number */}
                  <div className="flex justify-between items-center w-full">
                    <span className="text-xs font-mono font-bold">{dayNum}</span>
                    {hasFota.length > 0 && !isSelected && (
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse" />
                    )}
                  </div>

                  {/* Desktop Bullet Lists / Labels (truncated) */}
                  <div className="hidden sm:block space-y-0.5 mt-1 overflow-hidden max-h-11 text-left">
                    {hasFota.slice(0, 2).map(evt => (
                      <div 
                        key={evt.id} 
                        className={`text-[8px] font-semibold px-1 rounded-sm line-clamp-1 border ${
                          isSelected 
                            ? 'bg-blue-600/40 text-slate-900 dark:text-white border-blue-600/60' 
                            : 'bg-slate-200/50 dark:bg-black/20 text-slate-700 dark:text-slate-200 border-white/5'
                        }`}
                      >
                        {evt.title}
                      </div>
                    ))}
                    {hasGuest.slice(0, 1).map(g => (
                      <div 
                        key={g.id} 
                        className="text-[8px] font-medium bg-black/10 dark:bg-white/10 text-slate-600 dark:text-slate-300 border border-white/5 rounded-sm line-clamp-1"
                      >
                        💎 {g.title}
                      </div>
                    ))}
                  </div>

                  {/* Mobile Indicator dots */}
                  <div className="flex justify-center space-x-0.5 sm:hidden mt-auto">
                    {hasFota.map(e => (
                      <div key={e.id} className="h-1 w-1 rounded-full bg-blue-400" />
                    ))}
                    {hasGuest.map(g => (
                      <div key={g.id} className="h-1 w-1 rounded-full bg-purple-400" />
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Next Month offsets to complete grid */}
            {Array.from({ length: 42 - (daysInMonth + firstDayIndex) }).map((_, i) => {
              const dayNum = i + 1;
              const nextDateStr = formatDateString(year, month + 1, dayNum);
              return (
                <div 
                  key={`next-${i}`}
                  onClick={() => handleDayClick(nextDateStr)}
                  className={`aspect-square sm:aspect-auto sm:h-18 p-1 sm:p-1.5 border border-dashed border-white/5 bg-white/2 rounded-lg sm:rounded-xl cursor-pointer hover:bg-black/5 dark:bg-white/5 transition flex flex-col justify-between text-slate-700 ${
                    selectedDate === nextDateStr ? 'ring-1 sm:ring-2 ring-blue-500 bg-blue-500/10' : ''
                  }`}
                >
                  <span className="text-[10px] sm:text-[11px] font-mono">{dayNum}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Date Agenda Sidebar Detail Panel */}
      <div className="lg:col-span-4 space-y-6">
        <div className="backdrop-blur-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl p-5 shadow-2xl">
          <h4 className="font-display font-extrabold text-slate-900 dark:text-white text-base border-b border-black/5 dark:border-white/10 pb-3 text-left">
            Agenda for {new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </h4>

          {/* Agenda Scroll area */}
          <div className="mt-4 space-y-4">
            
            {/* FOTA Scheduled Events */}
            {selectedFotaEvents.length === 0 && selectedGuestEvents.length === 0 ? (
              <div className="text-center py-10">
                <HelpCircle className="h-10 w-10 text-slate-500 mx-auto stroke-1" />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">No events scheduled for this date.</p>
                <button
                  type="button"
                  onClick={() => setShowAddGuestEvent(true)}
                  className="mt-3.5 inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>Insert Guest Event</span>
                </button>
              </div>
            ) : (
              <>
                {/* Genuine FOTA events */}
                {selectedFotaEvents.map(evt => (
                  <div key={evt.id} className="relative rounded-xl border border-black/5 dark:border-white/10 p-3.5 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:bg-white/10 transition text-left">
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-bold tracking-widest text-amber-300 uppercase bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30">
                        {evt.tags && evt.tags.length > 0 ? evt.tags[0] : 'Event'}
                      </span>
                      <div className="flex items-center text-slate-500 dark:text-slate-400 font-mono text-[10px]">
                        <Clock className="h-3 w-3 mr-1" />
                        {evt.time}
                      </div>
                    </div>
                    <h5 className="font-display font-extrabold text-slate-900 dark:text-white text-sm mt-2">{evt.title}</h5>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{evt.description}</p>
                    
                    <div className="flex items-center text-slate-600 dark:text-slate-300 text-[11px] mt-2.5 bg-slate-200/50 dark:bg-black/20 border border-white/5 p-1.5 rounded-md">
                      <MapPin className="h-3.5 w-3.5 text-blue-400 shrink-0 mr-1.5" />
                      <span className="line-clamp-1">{evt.location}</span>
                    </div>
                  </div>
                ))}

                {/* Personal Guest items */}
                {selectedGuestEvents.map(g => (
                  <div key={g.id} className="relative rounded-xl border border-black/5 dark:border-white/10 p-3.5 bg-black/5 dark:bg-white/5 border-l-4 border-l-blue-500 text-left">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-[9px] font-bold tracking-widest text-blue-300 uppercase bg-blue-500/20 px-2 py-0.5 rounded">
                        Guest Note
                      </span>
                      <button 
                        onClick={() => deleteGuestEvent(g.id)}
                        className="text-slate-500 dark:text-slate-400 hover:text-red-400 text-[10px] font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <h5 className="font-display font-bold text-slate-900 dark:text-white text-sm mt-1.5">{g.title}</h5>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{g.notes || 'No extra notes recorded.'}</p>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Create Private Guest devotions form */}
        <AnimatePresence>
          {showAddGuestEvent ? (
            <motion.form 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleAddGuestEvent}
              className="backdrop-blur-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl p-5 shadow-2xl space-y-3 text-left"
              id="add_guest_event_form"
            >
              <div className="flex justify-between items-center mb-1">
                <h4 className="font-display font-extrabold text-slate-900 dark:text-white text-sm">Add Devotional Reminder</h4>
                <button 
                  type="button" 
                  onClick={() => setShowAddGuestEvent(false)}
                  className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Devotional Title</label>
                <input
                  type="text"
                  placeholder="e.g. Morning Prayer, Fasting, Reading Psalm 23"
                  value={guestTitle}
                  onChange={(e) => setGuestTitle(e.target.value)}
                  required
                  className="w-full rounded-xl bg-slate-200/50 dark:bg-black/20 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Target time</label>
                  <input
                    type="time"
                    value={guestTime}
                    onChange={(e) => setGuestTime(e.target.value)}
                    required
                    className="w-full rounded-xl bg-slate-200/50 dark:bg-black/20 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Target Date</label>
                  <input
                    type="date"
                    disabled
                    value={selectedDate}
                    className="w-full rounded-xl border border-white/5 bg-black/5 dark:bg-white/5 px-3 py-2 text-xs text-slate-500 dark:text-slate-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Devoted comment / prayer goal</label>
                <textarea
                  placeholder="Write down scriptures details or prayer goal..."
                  value={guestNotes}
                  onChange={(e) => setGuestNotes(e.target.value)}
                  rows={2}
                  className="w-full rounded-xl bg-slate-200/50 dark:bg-black/20 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-slate-900 dark:text-white font-semibold py-2 text-xs transition cursor-pointer shadow-md"
              >
                Insert onto My Guest Calendar
              </button>
            </motion.form>
          ) : (
            <motion.button 
              layout
              onClick={() => setShowAddGuestEvent(true)}
              className="w-full flex items-center justify-center space-x-2 border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:bg-white/10 rounded-xl px-4 py-3 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition"
            >
              <PlusCircle className="h-4 w-4 text-blue-400" />
              <span>Record Personal Guest Reflection</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
