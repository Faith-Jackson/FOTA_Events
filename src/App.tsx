import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, Heart, Info, Clock, MapPin, Church, Calendar, Users, 
  Cpu, ArrowRight, ShieldCheck, RefreshCw, AlertCircle, Sparkles,
  BookOpen, Flame, HeartHandshake, ShieldAlert, MessageCircleQuestion, MessageSquare
} from 'lucide-react';

import Navbar from './components/Navbar';
import EventCard from './components/EventCard';
import CalendarView from './components/CalendarView';
import JoinForm from './components/JoinForm';
import EnquiryForm from './components/EnquiryForm';
import AIAssistant from './components/AIAssistant';
import AdminPanel from './components/AdminPanel';
import AdminLogin from './components/AdminLogin';
import EventWidget from './components/EventWidget';

import { FOTAEvent, RSVP, JoiningMember } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState('events');
  const [events, setEvents] = useState<FOTAEvent[]>([]);
  const [rsvps, setRsvps] = useState<RSVP[]>([]);
  const [members, setMembers] = useState<JoiningMember[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEventForWidget, setSelectedEventForWidget] = useState<FOTAEvent | null>(null);

  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // States for universal Floating AI assistant
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [aiTriggerEvent, setAiTriggerEvent] = useState<FOTAEvent | null>(null);

  // Load all telemetry from Express endpoints
  const loadData = async () => {
    setLoading(true);
    try {
      const [eventsRes, rsvpsRes, membersRes, enquiriesRes] = await Promise.all([
        fetch('/api/events'),
        fetch('/api/rsvps'),
        fetch('/api/members'),
        fetch('/api/enquiries')
      ]);

      let eventsData = [];
      let rsvpsData = [];
      let membersData = [];
      let enquiriesData = [];

      if (eventsRes.ok && eventsRes.headers.get("content-type")?.includes("application/json")) {
        eventsData = await eventsRes.json();
      } else if (eventsRes.status === 503) {
        setError("Database offline. Please configure SUPABASE_URL and SUPABASE_ANON_KEY in Server Settings.");
      }
      
      if (rsvpsRes.ok && rsvpsRes.headers.get("content-type")?.includes("application/json")) {
        rsvpsData = await rsvpsRes.json();
      }
      
      if (membersRes.ok && membersRes.headers.get("content-type")?.includes("application/json")) {
        membersData = await membersRes.json();
      }

      if (enquiriesRes.ok && enquiriesRes.headers.get("content-type")?.includes("application/json")) {
        enquiriesData = await enquiriesRes.json();
      }

      setEvents(eventsData);
      setRsvps(rsvpsData);
      setMembers(membersData);
      setEnquiries(enquiriesData);
      if (eventsRes.ok) setError(null);
    } catch (err: any) {
      console.error(err);
      setError("Routing connection offline or API unreachable.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Check parameters on start
    const savedToken = localStorage.getItem('fota_admin_token');
    if (savedToken) {
      setIsAdminUnlocked(true);
      setAdminToken(savedToken);
    }
  }, []);

  // Automatically trigger the widget view if ?event=id or ?event=token is passed
  useEffect(() => {
    if (!loading && events.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const eventParam = params.get('event');
      if (eventParam) {
        const found = events.find(e => e.id === eventParam || e.title.toLowerCase().includes(eventParam.toLowerCase()));
        if (found) {
          setSelectedEventForWidget(found);
        }
      }
    }
  }, [loading, events]);

  // Handle Event RSVP Submissions
  const handleRSVPSubmit = async (
    eventId: string,
    rsvpPayload: { name: string; email: string; phone?: string; status: 'Attending' | 'Maybe' | 'Declined'; comment?: string }
  ) => {
    try {
      const res = await fetch('/api/rsvps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, ...rsvpPayload })
      });

      if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) throw new Error("Register failed");
      
      const newRsvp = await res.json();
      setRsvps(prev => [newRsvp, ...prev]);
    } catch (e) {
      console.error(e);
      // fallback mock update in case server is reloading or offline
      const mockRsvp: RSVP = {
        id: `mock-r-${Date.now()}`,
        eventId,
        name: rsvpPayload.name,
        email: rsvpPayload.email,
        phone: rsvpPayload.phone,
        status: rsvpPayload.status,
        comment: rsvpPayload.comment,
        createdAt: new Date().toISOString()
      };
      setRsvps(prev => [mockRsvp, ...prev]);
    }
  };

  // Handle Connecting Member Submissions
  const handleJoinSubmit = async (formData: { name: string; email: string; phone: string; interests: string[]; notes?: string }) => {
    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) throw new Error("Join submit failed");

      const newMember = await res.json();
      setMembers(prev => [newMember, ...prev]);
    } catch (e) {
      console.error(e);
      // fallback mock
      const mockMember: JoiningMember = {
        id: `mock-m-${Date.now()}`,
        ...formData,
        status: 'Pending',
        createdAt: new Date().toISOString()
      };
      setMembers(prev => [mockMember, ...prev]);
    }
  };

  // Handle Admin Add Event
  const handleAddEvent = async (evtPayload: Partial<FOTAEvent>) => {
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(evtPayload)
      });

      if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) throw new Error("Create failed");

      const newEvt = await res.json();
      setEvents(prev => [newEvt, ...prev]);
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  // Handle Admin Edit Event
  const handleEditEvent = async (id: string, evtPayload: Partial<FOTAEvent>) => {
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(evtPayload)
      });

      if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) throw new Error("Update failed");

      const updatedEvt = await res.json();
      setEvents(prev => prev.map(e => e.id === id ? updatedEvt : e));
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  // Handle Admin Delete Event
  const handleDeleteEvent = async (id: string) => {
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });

      if (!res.ok) throw new Error("Delete failed");

      setEvents(prev => prev.filter(e => e.id !== id));
      setRsvps(prev => prev.filter(r => r.eventId !== id));
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  // Handle Update Member Status
  const handleUpdateMemberStatus = async (id: string, status: JoiningMember['status']) => {
    try {
      const res = await fetch(`/api/members/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status })
      });

      if (!res.ok) throw new Error("Status update failed");

      setMembers(prev => prev.map(m => m.id === id ? { ...m, status } : m));
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#020805] select-none flex flex-col justify-between text-slate-900 dark:text-slate-100 overflow-x-hidden" id="app_root_container">
      
      {/* Animated Background Mesh (Thematic blue & gold glows) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-5%] left-[-10%] w-[50%] h-[50%] bg-blue-600/15 rounded-full blur-[130px]"></div>
        <div className="absolute bottom-[-5%] right-[-10%] w-[50%] h-[50%] bg-amber-600/10 rounded-full blur-[130px]"></div>
        <div className="absolute top-[25%] right-[15%] w-[35%] h-[35%] bg-cyan-500/10 rounded-full blur-[110px]"></div>
      </div>

      {/* Dynamic Animated Notification Header if offline fallback */}
      {error && (
        <div className="relative z-50 bg-amber-600 text-slate-900 dark:text-white py-2 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm text-center select-none" id="offline-fallback-banner">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
          <button 
            type="button" 
            onClick={loadData} 
            className="underline flex items-center gap-0.5 hover:text-stone-100 uppercase text-[10px] pl-3 shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reconnect
          </button>
        </div>
      )}

      {/* Modern sticky header Nav */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} isAdminUnlocked={isAdminUnlocked} />

      {/* Hero Header Presentation - Conditionally shown and heavily optimized for mobile */}
      {activeTab === 'events' && (
        <div className="relative z-10 px-4 pt-6 pb-2 sm:pt-12 sm:pb-6 text-center" id="app-hero-welcome-board">
          <div className="max-w-4xl mx-auto backdrop-blur-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl sm:rounded-[32px] p-5 sm:p-12 space-y-4 shadow-2xl">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-[10px] sm:text-xs font-bold text-blue-400 border border-blue-500/20 uppercase tracking-widest"
            >
              <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 animate-pulse" />
              Discover &bull; Preserve &bull; Declare
            </motion.div>
            
            <h1 className="font-display text-xl sm:text-5xl font-black tracking-tight leading-tight text-slate-900 dark:text-white">
              Discover Firm Foundations <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-amber-300">In Uncompromising Truth</span>
            </h1>
            
            <p className="text-slate-600 dark:text-slate-300 font-medium text-[11px] sm:text-sm max-w-2xl mx-auto leading-relaxed">
              Step into a fellowship anchored in profound scriptural depth. Join Reverend Yomi Kasali and the FOTA community as we explore uncompromising biblical teachings and ignite real spiritual growth.
            </p>

            {/* Call to fast actions */}
            <div className="flex justify-center items-center gap-2 sm:gap-3 pt-2 flex-wrap" id="hero_activities_nav">
              <button 
                onClick={() => {
                  setActiveTab('events');
                  if (events.length > 0) {
                    setSelectedEventForWidget(events[0]);
                  }
                }}
                className="px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl bg-gradient-to-r from-blue-600 to-amber-500 hover:from-blue-700 hover:to-amber-600 text-slate-900 dark:text-white font-bold text-[10px] sm:text-xs shadow-lg uppercase tracking-widest cursor-pointer transition-transform hover:scale-[1.02]"
              >
                Get Integrated Today
              </button>
              <button
                onClick={() => {
                  setAiTriggerEvent(null);
                  setIsAIOpen(true);
                }}
                className="px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 text-slate-600 dark:text-slate-300 font-bold text-[10px] sm:text-xs hover:border-blue-500/50 hover:bg-black/10 dark:bg-white/10 hover:text-slate-900 dark:text-white uppercase tracking-widest cursor-pointer transition"
              >
                Connect to FOTA AI
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Tab Workspace Switcher */}
      <main className="relative z-10 flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8" id="main-active-workbench">
        <AnimatePresence mode="wait">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-slate-400 font-medium text-xs space-y-3" key="loader">
              <RefreshCw className="h-8 w-8 text-blue-400 animate-spin" />
              <span>Gathering church registries & scriptural data...</span>
            </div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              
              {/* TAB: Main Assemblies Card list with Filter */}
              {activeTab === 'events' && (
                <div className="space-y-8" id="assemblies-tab-workbench">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/5 dark:border-white/10 pb-5">
                    <div>
                      <h2 className="font-display text-2xl font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Church className="h-6 w-6 text-blue-400" />
                        Upcoming Events
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Explore our sacred programs and confirm your attendance in real-time.</p>
                    </div>
                  </div>

                  {/* Assemblies Cards lists */}
                  {events.length === 0 ? (
                    <div className="text-center py-20 bg-black/5 dark:bg-white/5 backdrop-blur-xl rounded-3xl border border-black/5 dark:border-white/10 max-w-xl mx-auto space-y-3 shadow-xl">
                      <Compass className="h-12 w-12 text-blue-400 mx-auto stroke-1 animate-pulse" />
                      <h4 className="font-display font-extrabold text-slate-900 dark:text-white text-sm">No scheduled assemblies found</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">No events scheduled. Check back shortly!</p>
                    </div>
                  ) : (
                    <motion.div 
                      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="events-grid-panel"
                      initial="hidden"
                      animate="show"
                      variants={{
                        hidden: { opacity: 0 },
                        show: {
                          opacity: 1,
                          transition: { staggerChildren: 0.1 }
                        }
                      }}
                    >
                      {events.map((evt) => (
                        <motion.div key={evt.id} variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
                          <EventCard 
                            event={evt} 
                            rsvps={rsvps} 
                            onSelect={(selectedEvt) => setSelectedEventForWidget(selectedEvt)} 
                            onAskAI={(selectedEvt) => {
                              setAiTriggerEvent(selectedEvt);
                              setIsAIOpen(true);
                            }}
                          />
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </div>
              )}

              {/* TAB: Shared Monthly grid Calendar */}
              {activeTab === 'calendar' && (
                <div id="calendar-tab-workbench">
                  <CalendarView events={events} />
                </div>
              )}

              {/* TAB: Short connecting form */}
              {activeTab === 'join' && (
                <div id="join-tab-workbench" className="py-6">
                  <JoinForm onSubmitJoin={handleJoinSubmit} />
                </div>
              )}

              {/* TAB: Enquiry Form */}
              {activeTab === 'enquiries' && (
                <div id="enquiries-tab-workbench" className="py-6">
                  <EnquiryForm />
                </div>
              )}

              {/* TAB: Pastor Admin Desk control panel */}
              {activeTab === 'admin' && (
                <div id="admin-tab-workbench">
                  {!isAdminUnlocked ? (
                    <AdminLogin 
                      onSuccess={(token) => {
                        setAdminToken(token);
                        setIsAdminUnlocked(true);
                        localStorage.setItem('fota_admin_token', token);
                      }}
                      onCancel={() => setActiveTab('events')}
                    />
                  ) : (
                    <AdminPanel 
                      events={events}
                      rsvps={rsvps}
                      members={members}
                      enquiries={enquiries}
                      onAddEvent={handleAddEvent}
                      onEditEvent={handleEditEvent}
                      onDeleteEvent={handleDeleteEvent}
                      onUpdateMemberStatus={handleUpdateMemberStatus}
                      onReload={loadData}
                    />
                  )}
                </div>
              )}

            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Event selection popup widget with sliding picture rotator and registration */}
      <AnimatePresence>
        {selectedEventForWidget && (
          <EventWidget
            event={selectedEventForWidget}
            onClose={() => setSelectedEventForWidget(null)}
            onSubmitRSVP={async (eventId, rsvpPayload) => {
              await handleRSVPSubmit(eventId, {
                name: rsvpPayload.name,
                email: rsvpPayload.email,
                phone: rsvpPayload.phone,
                status: rsvpPayload.status,
                comment: rsvpPayload.comment
              });
            }}
          />
        )}
      </AnimatePresence>

      {/* Global Floating FOTA AI Assistant Widget */}
      <AIAssistant 
        isOpen={isAIOpen} 
        onClose={() => setIsAIOpen(false)} 
        triggerEvent={aiTriggerEvent} 
      />



      {/* Mobile Sticky Main View Navigation Rail - Root-positioned to guarantee absolute coordinates safety */}
      <div 
        className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-black/5 dark:border-white/10 bg-slate-100 dark:bg-[#070c15]/95 backdrop-blur-xl py-2 flex justify-around text-slate-800 dark:text-slate-100 shadow-2xl" 
        id="nav_links_mobile_root"
      >
        {[
          { id: 'events', label: 'Events', icon: Church },
          { id: 'calendar', label: 'Calendar', icon: Calendar },
          { id: 'join', label: 'Join', icon: Users },
          { id: 'enquiries', label: 'Enquiry', icon: MessageSquare }
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={`root-nav-mob-${item.id}`}
              onClick={() => {
                setActiveTab(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-lg text-[9px] font-bold tracking-wider uppercase transition-all duration-200 cursor-pointer ${
                isActive ? 'text-amber-400 bg-black/10 dark:bg-white/10' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Floating Sparkles FAB to trigger FOTA AI - safely pushed higher on mobile to avoid overlap */}
      {!isAIOpen && (
        <motion.button
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={() => {
            setAiTriggerEvent(null);
            setIsAIOpen(true);
          }}
          className="fixed bottom-36 sm:bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-indigo-600 to-amber-500 text-slate-900 dark:text-white shadow-lg hover:scale-110 active:scale-95 transition cursor-pointer group"
          id="fota-ai-floating-fab"
        >
          <MessageCircleQuestion className="h-5 w-5 text-slate-900 dark:text-white group-hover:rotate-12 transition-transform duration-300" />
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
          </span>
        </motion.button>
      )}

      {/* Pure, elegant humblest page credit margins & structural warnings (No unrequested systems telemetry) */}
      <footer className="border-t border-black/5 dark:border-white/10 bg-slate-200/50 dark:bg-black/20 pt-8 pb-32 sm:pb-8 select-none text-center relative z-10" id="fota_footer">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">&copy; 2026 Foundation of Truth Assembly. FOTA Secretariat. All rights reserved.</p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 max-w-2xl mx-auto italic">
            Connecting our assembly globally. Designed for structural scriptural instructions, occasional special events, fellowship retreats, and active member onboarding.
          </p>
          
          <div className="mt-4 flex justify-center">
            <button
              onClick={() => {
                setActiveTab('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-[10px] text-slate-500 hover:text-blue-400 uppercase tracking-widest font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              id="footer-admin-unlocked-trigger"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-slate-500 group-hover:text-blue-400" />
              <span>Secretariat &amp; Staff Administration Login</span>
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
}
