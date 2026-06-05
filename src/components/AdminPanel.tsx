import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FOTAEvent, RSVP, JoiningMember } from '../types';
import { 
  Plus, Edit2, Trash2, Mail, Phone, Calendar, Heart, ShieldCheck, 
  Database, Copy, CheckCircle, BarChart3, Clock, AlertCircle, RefreshCcw 
} from 'lucide-react';

interface AdminPanelProps {
  events: FOTAEvent[];
  rsvps: RSVP[];
  members: JoiningMember[];
  enquiries?: any[];
  onAddEvent: (evtData: Partial<FOTAEvent>) => Promise<void>;
  onEditEvent: (id: string, evtData: Partial<FOTAEvent>) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
  onUpdateMemberStatus: (id: string, status: JoiningMember['status']) => Promise<void>;
  onReload: () => void;
}

interface DbStatus {
  useSupabase: boolean;
  supabaseConfigured: boolean;
  supabaseUrl: string | null;
  schemaInstructions: string;
}

export default function AdminPanel({
  events,
  rsvps,
  members,
  enquiries = [],
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
  onUpdateMemberStatus,
  onReload
}: AdminPanelProps) {
  const [activeAdminTab, setActiveAdminTab] = useState<'events' | 'rsvps' | 'members' | 'enquiries' | 'supabase'>('events');
  const [dbStatus, setDbStatus] = useState<DbStatus | null>(null);
  const [copied, setCopied] = useState(false);

  // Form states for creating/editing event
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [galleryImg1, setGalleryImg1] = useState('');
  const [galleryImg2, setGalleryImg2] = useState('');
  const [galleryImg3, setGalleryImg3] = useState('');
  const [maxCapacity, setMaxCapacity] = useState('100');
  const [tagsString, setTagsString] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Load db status from server
  useEffect(() => {
    fetch('/api/db/status')
      .then(async res => {
        if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) throw new Error("DB Status fetch failed");
        return res.json();
      })
      .then(data => setDbStatus(data))
      .catch(err => console.error(err));
  }, []);

  const openCreateForm = () => {
    setEditingEventId(null);
    setTitle('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setTime('09:30');
    setEndDate('');
    setEndTime('');
    setLocation('Main Auditorium, FOTA Center, 16 Rasaq Balogun Street, Surulere, Lagos, Nigeria');
    setImageUrl('https://images.unsplash.com/photo-1438032005730-c779502df39b?auto=format&fit=crop&w=800&q=80');
    setGalleryImg1('https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80');
    setGalleryImg2('https://images.unsplash.com/photo-1438032005730-c779502df39b?auto=format&fit=crop&w=600&q=80');
    setGalleryImg3('https://images.unsplash.com/photo-1544427920-c49ccfb85579?auto=format&fit=crop&w=600&q=80');
    setMaxCapacity('200');
    setTagsString('');
    setShowEventForm(true);
  };

  const openEditForm = (evt: FOTAEvent) => {
    setEditingEventId(evt.id);
    setTitle(evt.title);
    setDescription(evt.description);
    setDate(evt.date);
    setTime(evt.time);
    setEndDate(evt.endDate || '');
    setEndTime(evt.endTime || '');
    setLocation(evt.location);
    setImageUrl(evt.imageUrl || '');
    setGalleryImg1(evt.galleryImages?.[0] || '');
    setGalleryImg2(evt.galleryImages?.[1] || '');
    setGalleryImg3(evt.galleryImages?.[2] || '');
    setMaxCapacity(String(evt.maxCapacity || 100));
    setTagsString(evt.tags ? evt.tags.join(', ') : '');
    setShowEventForm(true);
  };

  const handleEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !time) return;

    setSubmitting(true);
    const tags = tagsString 
      ? tagsString.split(',').map(s => s.trim()).filter(Boolean) 
      : [];

    const evtPayload = {
      title,
      description,
      date,
      time,
      endDate: endDate || undefined,
      endTime: endTime || undefined,
      location,
      imageUrl,
      galleryImages: [galleryImg1, galleryImg2, galleryImg3].filter(Boolean),
      maxCapacity: Number(maxCapacity),
      tags
    };

    try {
      if (editingEventId) {
        await onEditEvent(editingEventId, evtPayload);
      } else {
        await onAddEvent(evtPayload);
      }
      setShowEventForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this event? This will also remove associated RSVPs.")) {
      try {
        await onDeleteEvent(id);
      } catch (err) {
        console.error("Delete failed", err);
        alert("Failed to delete event. Make sure the database is configured.");
      }
    }
  };

  const handleCopySql = () => {
    if (!dbStatus) return;
    navigator.clipboard.writeText(dbStatus.schemaInstructions);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Compute stats metrics
  const totalRsvps = rsvps.length;
  const totalAttending = rsvps.filter(r => r.status === 'Attending').length;
  const totalJoinedMembers = members.length;
  const pendingMembers = members.filter(m => m.status === 'Pending').length;

  return (
    <div className="space-y-6 text-slate-900 dark:text-white" id="admin_control_desk_root">
      
      {/* Metrics Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in" id="admin_telemetry_grid">
        <div className="backdrop-blur-xl bg-black/5 dark:bg-white/5 rounded-2xl border border-black/5 dark:border-white/10 p-4.5 text-left shadow-lg">
          <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Total RSVPs</span>
          <div className="flex items-baseline mt-1 space-x-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-display">{totalRsvps}</span>
            <span className="text-xs text-blue-400 font-bold">Registers</span>
          </div>
        </div>

        <div className="backdrop-blur-xl bg-black/5 dark:bg-white/5 rounded-2xl border border-black/5 dark:border-white/10 p-4.5 text-left shadow-lg">
          <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Confirmed Attendees</span>
          <div className="flex items-baseline mt-1 space-x-2">
            <span className="text-2xl font-black text-blue-400 font-display">{totalAttending}</span>
            <span className="text-[10px] font-semibold text-slate-350">Committed</span>
          </div>
        </div>

        <div className="backdrop-blur-xl bg-black/5 dark:bg-white/5 rounded-2xl border border-black/5 dark:border-white/10 p-4.5 text-left shadow-lg">
          <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Event Connecting Forms</span>
          <div className="flex items-baseline mt-1 space-x-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-display">{totalJoinedMembers}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Submissions</span>
          </div>
        </div>

        <div className="backdrop-blur-xl bg-black/5 dark:bg-white/5 rounded-2xl border border-black/5 dark:border-white/10 p-4.5 text-left shadow-lg">
          <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">Awaiting Outreach</span>
          <div className="flex items-baseline mt-1 space-x-2">
            <span className="text-2xl font-black text-purple-400 font-display">{pendingMembers}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Pending contacts</span>
          </div>
        </div>
      </div>

      <div className="backdrop-blur-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row text-slate-900 dark:text-white">
        
        {/* Sidebar Nav */}
        <div className="w-full md:w-56 border-r border-black/5 dark:border-white/10 bg-white/[0.02] p-3 flex flex-row md:flex-col gap-1.5 justify-between md:justify-start overflow-x-auto shrink-0 select-none" id="admin_sub_nav_tab">
          <div className="flex flex-row md:flex-col gap-1 w-full">
            <button
              onClick={() => setActiveAdminTab('events')}
              className={`w-full text-left rounded-xl px-3.5 py-2.5 text-xs font-semibold cursor-pointer select-none transition ${
                activeAdminTab === 'events' ? 'bg-black/10 dark:bg-white/10 text-slate-900 dark:text-white border border-black/5 dark:border-white/10 shadow-md' : 'text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:bg-white/5 hover:text-slate-900 dark:text-white'
              }`}
            >
              🛠️ FOTA Event Planner
            </button>
            <button
              onClick={() => setActiveAdminTab('rsvps')}
              className={`w-full text-left rounded-xl px-3.5 py-2.5 text-xs font-semibold cursor-pointer select-none transition ${
                activeAdminTab === 'rsvps' ? 'bg-black/10 dark:bg-white/10 text-slate-900 dark:text-white border border-black/5 dark:border-white/10 shadow-md' : 'text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:bg-white/5 hover:text-slate-900 dark:text-white'
              }`}
            >
              📈 RSVP Telemetry Ledger
            </button>
            <button
              onClick={() => setActiveAdminTab('members')}
              className={`w-full text-left rounded-xl px-3.5 py-2.5 text-xs font-semibold cursor-pointer select-none transition ${
                activeAdminTab === 'members' ? 'bg-black/10 dark:bg-white/10 text-slate-900 dark:text-white border border-black/5 dark:border-white/10 shadow-md' : 'text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:bg-white/5 hover:text-slate-900 dark:text-white'
              }`}
            >
              📋 Connecting Members
            </button>
            <button
              onClick={() => setActiveAdminTab('enquiries')}
              className={`w-full text-left rounded-xl px-3.5 py-2.5 text-xs font-semibold cursor-pointer select-none transition ${
                activeAdminTab === 'enquiries' ? 'bg-black/10 dark:bg-white/10 text-slate-900 dark:text-white border border-black/5 dark:border-white/10 shadow-md' : 'text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:bg-white/5 hover:text-slate-900 dark:text-white'
              }`}
            >
              ✉️ Enquiries
            </button>
            <button
              onClick={() => setActiveAdminTab('supabase')}
              className={`w-full text-left rounded-xl px-3.5 py-2.5 text-xs font-semibold cursor-pointer select-none transition flex items-center justify-between ${
                activeAdminTab === 'supabase' ? 'bg-black/10 dark:bg-white/10 text-slate-900 dark:text-white border border-black/5 dark:border-white/10 shadow-md' : 'text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:bg-white/5 hover:text-slate-900 dark:text-white'
              }`}
            >
              <span>💾 Supabase Setup</span>
              <Database className="h-3.5 w-3.5 text-slate-405 text-slate-500 dark:text-slate-400 shrink-0 ml-1" />
            </button>
          </div>

          <div className="hidden md:block mt-auto p-2" id="admin_credentials_box">
            <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-4">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-400 shrink-0 animate-pulse" />
              Pastor Desk Active
            </div>
          </div>
        </div>

        {/* Dynamic Display Board */}
        <div className="flex-1 p-6" id="admin_workspace_terminal">
          
          {/* TAB: Event Organizer */}
          {activeAdminTab === 'events' && (
            <div className="space-y-4" id="admin_events_manager">
              <div className="flex justify-between items-center bg-black/5 dark:bg-white/5 p-3.5 rounded-2xl border border-black/5 dark:border-white/10 text-left">
                <div>
                  <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-sm">FOTA Event Calendar Sessions</h3>
                  <p className="text-[11px] text-slate-350 mt-0.5">Plan and modify divine programs and outreach services.</p>
                </div>
                <button
                  onClick={openCreateForm}
                  id="btn-add-event-opener"
                  className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-slate-900 dark:text-white text-xs font-semibold px-3 py-2 flex items-center space-x-1.5 cursor-pointer shadow-md transition"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Insert Event</span>
                </button>
              </div>

              {/* Event Editor Form (Modallike or expanding flow) */}
              <AnimatePresence>
                {showEventForm && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="rounded-2xl border border-black/5 dark:border-white/10 p-5 space-y-4 bg-black/5 dark:bg-white/5 text-left"
                    id="admin_event_editor_panel"
                  >
                    <h4 className="font-display font-extrabold text-slate-900 dark:text-white text-xs border-b border-black/5 dark:border-white/10 pb-2 flex justify-between items-center mb-2">
                      <span>{editingEventId ? `Modifying Event Session ID: ${editingEventId}` : 'Create Brand New Event Session'}</span>
                      <button 
                        type="button" 
                        onClick={() => setShowEventForm(false)} 
                        className="text-slate-450 hover:text-slate-900 dark:text-white font-semibold cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </h4>

                    <form onSubmit={handleEventSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-700 dark:text-slate-200">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Session Title</label>
                        <input
                          type="text"
                          required
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="e.g. Sunday Youth Sanctification Anointing"
                          className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-blue-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Start Date</label>
                          <input
                            type="date"
                            required
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Start Time</label>
                          <input
                            type="time"
                            required
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">End Date (Optional)</label>
                          <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">End Time (Optional)</label>
                          <input
                            type="time"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div className="md:col-span-2 text-left">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Narrative Description</label>
                        <textarea
                          rows={3}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Provide the theological topics detail, speaker introductions, and outreach schedules..."
                          className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-blue-500 resize-none"
                        />
                      </div>

                      <div className="md:col-span-2 text-left">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Tags (comma-separated)</label>
                        <input
                          type="text"
                          value={tagsString}
                          onChange={(e) => setTagsString(e.target.value)}
                          placeholder="e.g. Leadership, Faith, Mentorship"
                          className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-blue-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Maximum Seats limit</label>
                          <input
                            type="number"
                            required
                            value={maxCapacity}
                            onChange={(e) => setMaxCapacity(e.target.value)}
                            className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Unsplash visual landscape URL</label>
                          <input
                            type="text"
                            value={imageUrl}
                            onChange={(e) => setImageUrl(e.target.value)}
                            placeholder="https://images.unsplash..."
                            className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">assembly Location Address</label>
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="Main Ground, FOTA Center, 12 Truth Ave"
                          className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                        />
                      </div>

                      <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-3 border-t border-white/5 pt-2">
                        <div className="md:col-span-3">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-400">At Least 3 Event Feature/Gallery Pictures</span>
                          <span className="block text-[9px] text-slate-500 dark:text-slate-400 mt-0.5 mb-1">Provide 3 picture URLs that display inside the animated selected-event flyer popup.</span>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Feature Picture 1</label>
                          <input
                            type="text"
                            required
                            value={galleryImg1}
                            onChange={(e) => setGalleryImg1(e.target.value)}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Feature Picture 2</label>
                          <input
                            type="text"
                            required
                            value={galleryImg2}
                            onChange={(e) => setGalleryImg2(e.target.value)}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Feature Picture 3</label>
                          <input
                            type="text"
                            required
                            value={galleryImg3}
                            onChange={(e) => setGalleryImg3(e.target.value)}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full rounded-xl bg-black/25 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div className="md:col-span-2 flex justify-end space-x-2">
                        <button
                          type="button"
                          onClick={() => setShowEventForm(false)}
                          className="px-4 py-2.5 rounded-xl border border-black/5 dark:border-white/10 text-slate-700 dark:text-slate-200 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:bg-white/10 cursor-pointer text-xs"
                        >
                          Dismiss
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          id="btn-admin-submit-event"
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-slate-900 dark:text-white font-semibold cursor-pointer text-xs shadow-lg"
                        >
                          {submitting ? 'Synchronizing...' : (editingEventId ? 'Sync Up Changes' : 'Launch Session')}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Event Planners Card List Grid */}
              <div className="space-y-2.5" id="admin_events_table_list">
                {events.length === 0 ? (
                  <div className="text-center py-10 bg-black/5 dark:bg-white/5 rounded-xl border border-dashed border-black/5 dark:border-white/10 text-slate-500 dark:text-slate-400">
                    <p className="text-xs">No assembly sessions in planner. Set up your first FOTA service now!</p>
                  </div>
                ) : (
                  events.map((evt) => (
                    <div 
                      key={evt.id} 
                      className="p-3.5 bg-black/5 dark:bg-white/5 rounded-2xl border border-black/5 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-left"
                      id={`admin-event-row-${evt.id}`}
                    >
                      <div className="flex gap-3">
                        <img 
                          src={evt.imageUrl || 'https://images.unsplash.com/photo-1438032005730-c779502df39b?auto=format&fit=crop&w=80&q=80'} 
                          className="h-10 w-14 object-cover rounded-lg shrink-0 border border-black/5 dark:border-white/10" 
                          alt={evt.title}
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-extrabold text-slate-900 dark:text-white font-display text-sm">{evt.title}</span>
                            {evt.tags && evt.tags.map((t) => (
                              <span key={t} className="text-[9px] font-bold text-slate-600 dark:text-slate-300 bg-black/5 dark:bg-white/5 rounded border border-black/5 dark:border-white/10 px-1.5 py-0.5">#{t}</span>
                            ))}
                          </div>
                          <div className="text-slate-500 dark:text-slate-400 mt-1 font-medium flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span>📅 {evt.date} &bull; {evt.time}</span>
                            <span className="text-slate-500 hidden sm:inline">&bull;</span>
                            <span>📍 {evt.location}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-1.5 shrink-0 self-end sm:self-auto">
                        <button
                          onClick={() => openEditForm(evt)}
                          title="Edit Event details"
                          id={`btn-edit-evt-${evt.id}`}
                          className="p-2 border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:text-white hover:bg-black/10 dark:bg-white/10 hover:border-black/10 dark:border-white/20 rounded-lg transition cursor-pointer"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(evt.id)}
                          title="Delete Event"
                          id={`btn-delete-evt-${evt.id}`}
                          className="p-2 border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:text-red-400 hover:bg-black/10 dark:bg-white/10 hover:border-red-500/30 rounded-lg transition cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>
          )}

          {/* TAB: RSVPs Registry Ledger */}
          {activeAdminTab === 'rsvps' && (
            <div className="space-y-4 animate-fade-in" id="admin_rsvps_ledger_manager">
              <div className="text-left">
                <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-sm">RSVP Registents Telemetry Registry</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Below is the real-time attending registers submitted by visitors and members.</p>
              </div>

              <div className="border border-black/5 dark:border-white/10 rounded-2xl overflow-x-auto bg-black/5 dark:bg-white/5 shadow-inner">
                <table className="w-full text-xs text-left text-slate-700 dark:text-slate-200 leading-normal" id="rsvps-admin-table">
                  <thead className="bg-[#0c111e]/60 border-b border-black/5 dark:border-white/10 uppercase tracking-wider text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="px-4.5 py-3.5">Register Name</th>
                      <th className="px-4.5 py-3.5">Event Session</th>
                      <th className="px-4.5 py-3.5">Email Details</th>
                      <th className="px-4.5 py-3.5">Phone Number</th>
                      <th className="px-4.5 py-3.5">Commit Status</th>
                      <th className="px-4.5 py-3.5">Guest Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {rsvps.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-10 text-slate-500 dark:text-slate-400">No RSVPs registered so far. Allow users to submit from events.</td>
                      </tr>
                    ) : (
                      rsvps.map((rsvp) => {
                        const relatedEvent = events.find(e => e.id === rsvp.eventId);
                        return (
                          <tr key={rsvp.id} className="hover:bg-black/5 dark:bg-white/5 transition duration-150">
                            <td className="px-4.5 py-3.5 font-bold text-slate-900 dark:text-white">{rsvp.name}</td>
                            <td className="px-4.5 py-3.5 text-slate-600 dark:text-slate-300 font-medium max-w-44 truncate" title={relatedEvent?.title || rsvp.eventId}>
                              {relatedEvent?.title || 'Unknown Event'}
                            </td>
                            <td className="px-4.5 py-3.5 font-mono text-slate-500 dark:text-slate-400">{rsvp.email}</td>
                            <td className="px-4.5 py-3.5 font-mono text-blue-400 font-bold">{rsvp.phone || '—'}</td>
                            <td className="px-4.5 py-3.5">
                              <span className={`px-2.5 py-0.5 font-bold rounded-full text-[9px] uppercase tracking-wider ${
                                rsvp.status === 'Attending' ? 'bg-blue-500/20 text-blue-300' : 'bg-amber-500/20 text-amber-300'
                              }`}>
                                {rsvp.status}
                              </span>
                            </td>
                            <td className="px-4.5 py-3.5 italic text-slate-500 dark:text-slate-400">{rsvp.comment || '—'}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: Connecting Members Submissions */}
          {activeAdminTab === 'members' && (
            <div className="space-y-4 animate-fade-in" id="admin_connections_ledger">
              <div className="text-left">
                <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-sm">Assemble Connection Request forms</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Seekers and newcomers wanting to affiliate or integrate with FOTA family teams.</p>
              </div>

              <div className="space-y-3.5" id="members-list-cards">
                {members.length === 0 ? (
                  <div className="text-center py-10 bg-black/5 dark:bg-white/5 rounded-2xl border border-dashed border-black/5 dark:border-white/10 text-slate-500 dark:text-slate-400">No connection cards logged yet.</div>
                ) : (
                  members.map((m) => (
                    <div 
                      key={m.id} 
                      className="p-4 border border-black/5 dark:border-white/10 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:bg-white/10 transition flex flex-col md:flex-row gap-4 items-start text-xs text-left grow"
                      id={`member-row-${m.id}`}
                    >
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <strong className="font-bold text-slate-900 dark:text-white text-sm font-display">{m.name}</strong>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">{new Date(m.createdAt).toLocaleDateString()}</span>
                          <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[8px] border shrink-0 ${
                            m.status === 'Welcome Pack Sent' 
                              ? 'bg-blue-500/20 border-blue-500/30 text-blue-300' 
                              : m.status === 'Contacted' 
                                ? 'bg-blue-500/20 border-blue-500/30 text-blue-350 text-blue-300' 
                                : 'bg-red-500/20 border-red-500/30 text-red-300 animate-pulse'
                          }`}>
                            {m.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-4 text-slate-500 dark:text-slate-400 font-medium">
                          <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-slate-405" /> {m.email}</span>
                          <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-slate-405" /> {m.phone}</span>
                        </div>

                        {/* Interests tags */}
                        {m.interests && m.interests.length > 0 && (
                          <div className="flex flex-wrap gap-1 items-center">
                            <span className="text-slate-450 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[9px] mr-1">Interests:</span>
                            {m.interests.map((it) => (
                              <span key={it} className="px-2 py-0.5 bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 text-slate-700 dark:text-slate-200 font-semibold text-[9px] rounded-lg">
                                {it}
                              </span>
                            ))}
                          </div>
                        )}

                        {m.notes && (
                          <p className="bg-slate-200/50 dark:bg-black/20 border border-white/5 p-2.5 rounded-xl text-slate-600 dark:text-slate-300 leading-relaxed italic">
                            &ldquo;{m.notes}&rdquo;
                          </p>
                        )}
                      </div>

                      {/* Dropdown status selector */}
                      <div className="shrink-0 self-end md:self-center text-left">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Onboard Action</label>
                        <select
                          value={m.status}
                          id={`change-member-status-${m.id}`}
                          onChange={(e) => onUpdateMemberStatus(m.id, e.target.value as JoiningMember['status']).catch(err => {
                            console.error(err);
                            alert("Failed to update status. Check database connection.");
                          })}
                          className="bg-black/45 border border-black/5 dark:border-white/10 rounded-lg px-2 py-1 text-xs text-slate-800 dark:text-slate-100 font-bold focus:border-blue-500 outline-none"
                        >
                          <option value="Pending">🔴 Mark as Pending</option>
                          <option value="Contacted">🔵 Mark as Contacted</option>
                          <option value="Welcome Pack Sent">🟢 Welcome Pack Sent</option>
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: Enquiries List */}
          {activeAdminTab === 'enquiries' && (
            <div className="space-y-4 animate-fade-in" id="admin_enquiries_ledger">
              <div className="text-left">
                <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-sm">General Enquiries</h3>
              </div>
              <div className="bg-slate-50 dark:bg-black/20 rounded-2xl border border-black/5 dark:border-white/10 p-4 overflow-x-auto text-left min-h-[250px]">
                {enquiries.length === 0 ? (
                  <div className="flex flex-col items-center justify-center pt-10 text-slate-500">
                    <p className="text-xs font-semibold">No enquiries found</p>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {enquiries.map(enq => (
                      <div key={enq.id} className="bg-white dark:bg-white/5 border border-black/5 dark:border-white/10 p-3 rounded-lg text-sm text-slate-700 dark:text-slate-300">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <strong className="text-slate-900 dark:text-white">{enq.name}</strong> 
                            <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">{enq.email}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 bg-black/5 dark:bg-black/30 px-2 py-0.5 rounded">{new Date(enq.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-xs whitespace-pre-wrap">{enq.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: Supabase Connection Setup */}
          {activeAdminTab === 'supabase' && (
            <div className="space-y-4 animate-fade-in text-left" id="admin_supabase_center">
              <div>
                <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-sm">Supabase Integration Pipeline</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Connect your FOTA Events deployment with robust Supabase relational databases.</p>
              </div>

              {/* Configure status card */}
              {dbStatus ? (
                <div className={`p-4 rounded-xl border flex items-start gap-3.5 ${
                  dbStatus.useSupabase 
                    ? 'bg-blue-500/10 border-blue-500/30 text-blue-200' 
                    : 'bg-blue-500/10 border-blue-500/30 text-slate-700 dark:text-slate-200'
                }`}>
                  <Database className={`h-8 w-8 mt-0.5 shrink-0 ${dbStatus.useSupabase ? 'text-blue-400' : 'text-blue-400 animate-pulse'}`} />
                  <div>
                    <h4 className="font-display font-bold text-xs uppercase">
                      {dbStatus.useSupabase ? 'CONNECTED TO REAL SUPABASE' : 'LOCAL CACHED FALLBACK STATE'}
                    </h4>
                    <p className="text-xs text-slate-350 mt-1 max-w-xl">
                      {dbStatus.useSupabase 
                        ? `The app is fetching and persisting records live in your Supabase project instance at Url: ${dbStatus.supabaseUrl}`
                        : "The app is running offline in the sandboxed local storage files (fota_data.json) as the secrets (SUPABASE_URL and SUPABASE_ANON_KEY) are not registered yet. This guarantees a fast, crash-proof testing environment out-of-the-box!"
                      }
                    </p>
                    
                    {!dbStatus.useSupabase && (
                      <div className="mt-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 border-l-2 border-l-blue-400 pl-2">
                        To activate: Add <code className="bg-black/10 dark:bg-white/10 font-mono text-[10px] px-1 py-0.5 rounded border border-black/5 dark:border-white/10">SUPABASE_URL</code> and <code className="bg-black/10 dark:bg-white/10 font-mono text-[10px] px-1 py-0.5 rounded border border-black/5 dark:border-white/10">SUPABASE_ANON_KEY</code> to your secrets inside the Settings tab!
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-5 text-center text-xs text-slate-500 dark:text-slate-400">Verifying storage state...</div>
              )}

              {/* Instructions on copy-paste bootstrap SQL schema */}
              <div className="rounded-xl border border-black/5 dark:border-white/10 p-5 bg-black/35 text-slate-800 dark:text-slate-100 font-mono text-[11px] space-y-3 shadow-2xl">
                <div className="flex justify-between items-center text-slate-405 text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5 text-[9px] tracking-widest uppercase font-bold text-blue-400">
                    <Database className="h-3.5 w-3.5" />
                    Supabase SQL Editor Code
                  </span>
                  <button
                    onClick={handleCopySql}
                    className="flex items-center gap-1 hover:text-slate-900 dark:text-white px-2 py-1 rounded bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {copied ? <CheckCircle className="h-3 w-3 text-blue-400" /> : <Copy className="h-3 w-3" />}
                    <span>{copied ? 'Copied' : 'Copy Schema SQL'}</span>
                  </button>
                </div>
                
                <pre className="overflow-x-auto p-3.5 rounded bg-black/55 max-h-56 select-all font-mono leading-relaxed text-slate-350 border border-white/5">
                  {dbStatus ? dbStatus.schemaInstructions : '# Schematics Loading...'}
                </pre>
                
                <p className="font-sans text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1 select-none">
                  💡 <strong>How to Initialize Supabase:</strong> Copy the code block above, open your project inside <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-blue-400 font-semibold hover:underline">Supabase.com Console Dashboard</a>, enter the <strong>SQL Editor</strong> menu, click New Query, paste the schema, and click <strong>Run</strong>. That is it, tables will be provisioned in 3 seconds!
                </p>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
