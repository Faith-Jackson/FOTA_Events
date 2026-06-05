import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Clock, MapPin, Users, Phone, Mail, User, CheckCircle2, HeartHandshake, Share2, Check } from 'lucide-react';
import { FOTAEvent } from '../types';

interface EventWidgetProps {
  event: FOTAEvent;
  onClose: () => void;
  onSubmitRSVP: (eventId: string, rsvpData: { name: string; email: string; phone: string; status: 'Attending' | 'Maybe'; comment?: string }) => Promise<void>;
}

export default function EventWidget({ event, onClose, onSubmitRSVP }: EventWidgetProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<'Attending' | 'Maybe'>('Attending');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShare = () => {
    const shareUrl = `${window.location.origin}?event=${event.id}`;
    if (navigator.share) {
      navigator.share({
        title: event.title,
        text: `Check out this event: ${event.title}`,
        url: shareUrl,
      }).catch((err) => {
        console.log("Error sharing", err);
      });
    } else {
      navigator.clipboard.writeText(shareUrl).then(() => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      });
    }
  };

  // Combine Flyer and Gallery images
  const baseImages = [
    event.imageUrl,
    ...(event.galleryImages || [])
  ].filter(Boolean) as string[];

  // Fallback to rich images if less than 3
  const fallbackPictures = [
    "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1438032005730-c779502df39b?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1544427920-c49ccfb85579?auto=format&fit=crop&w=600&q=80"
  ];

  const images = baseImages.length >= 3 
    ? baseImages 
    : [...baseImages, ...fallbackPictures.slice(0, 3 - baseImages.length)];

  // Auto-playing pictures crossfade cycle
  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [images.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) return;

    setSubmitting(true);
    try {
      await onSubmitRSVP(event.id, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        status,
        comment: comment.trim() || undefined
      });
      setSuccess(true);
    } catch (err) {
      console.error("Widget register error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-100 overflow-y-auto" id="event-rsvp-portal-root">
      {/* Backdrop backdrop blur */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-neutral-950/85 backdrop-blur-xl transition-opacity"
      />

      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: "spring", duration: 0.5, bounce: 0.15 }}
          className="relative transform overflow-hidden rounded-[32px] border border-black/5 dark:border-white/10 bg-[#061009]/95 text-left shadow-2xl transition-all w-full max-w-lg flex flex-col"
          id="event-flyer-widget-card"
        >
          {/* Dismiss button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-50 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 border border-black/5 dark:border-white/10 text-slate-900 dark:text-white backdrop-blur-md hover:bg-slate-50/90 dark:bg-black/90 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Top Section: Beautiful Animated Image Frame */}
          <div className="relative aspect-[16/10] w-full bg-neutral-900 overflow-hidden border-b border-black/5 dark:border-white/10 select-none">
            {/* Carousel Images */}
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImageIndex}
                src={images[currentImageIndex]}
                alt={`Slide ${currentImageIndex}`}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.6 }}
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </AnimatePresence>

            {/* Glowing bottom gradient to display Title seamlessly */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061009] via-[#061009]/40 to-transparent p-5 pt-10" />

            {/* Top Indicator Pills */}
            <div className="absolute top-4 left-4 flex gap-1 bg-slate-200/70 dark:bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-black/5 dark:border-white/10">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    currentImageIndex === idx ? 'w-4.5 bg-blue-400' : 'w-1.5 bg-white/40'
                  }`}
                  title={`View image ${idx + 1}`}
                />
              ))}
            </div>

          </div>

          {/* Event Metadata */}
          <div className="px-6 pt-3 pb-2 text-left">
            <h3 className="font-display text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
              {event.title}
            </h3>
            
            {/* Tag labels in flyer */}
            {event.tags && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2 mb-1 select-none text-[9px] font-extrabold">
                {event.tags.map(tag => (
                  <span key={tag} className="text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md uppercase tracking-wider">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <p className="mt-2 text-xs sm:text-sm text-slate-305 text-slate-600 dark:text-slate-300 leading-relaxed max-h-20 overflow-y-auto pr-1">
              {event.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 border-t border-b border-black/5 dark:border-white/10 my-4 py-3 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-400 shrink-0" />
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {new Date(event.date).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  {event.endDate && event.endDate !== event.date && (
                    <> - {new Date(event.endDate).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</>
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-400 shrink-0" />
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  At {event.time}
                  {event.endTime && (
                    <> to {event.endTime}</>
                  )}
                </span>
              </div>
              <div className="flex items-start gap-2 sm:col-span-2">
                <MapPin className="h-4.5 w-4.5 text-blue-400 shrink-0 mt-0.5" />
                <span className="leading-tight text-slate-700 dark:text-slate-200">{event.location}</span>
              </div>
            </div>
          </div>

          {/* Form Workspace Area */}
          <div className="px-6 pb-6 text-left">
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="flex flex-col items-center justify-center py-6 text-center bg-blue-950/40 p-5 rounded-2xl border border-blue-500/20"
                  id="rsvp-success-banner"
                >
                  <CheckCircle2 className="h-12 w-12 text-blue-400 mb-3 animate-bounce" />
                  <h4 className="font-display font-black text-slate-900 dark:text-white text-lg">Seat Confirmed!</h4>
                  <p className="text-xs text-slate-305 text-slate-600 dark:text-slate-300 mt-1 max-w-sm leading-relaxed">
                    Welcome, <span className="text-slate-900 dark:text-white font-bold">{name}</span>! Your attendance details have been securely logged in our database registry. We look forward to fellowshiping together!
                  </p>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={onClose}
                      className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-slate-900 dark:text-white hover:bg-blue-500 shadow-lg cursor-pointer max-w-xs uppercase tracking-wider"
                    >
                      Awesome, Dismiss
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" id="rsvp-collection-form">
                  <div className="flex items-center justify-between gap-2 bg-black/5 dark:bg-white/5 p-2 rounded-xl border border-white/5 mb-3">
                    <div className="flex items-center gap-1.5">
                      <HeartHandshake className="h-4 w-4 text-blue-400" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 font-display">Confirm Reservation</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const formatDate = (dateStr: string, timeStr: string) => {
                            if (!dateStr) return '';
                            const d = new Date(`${dateStr}T${timeStr || '00:00'}`);
                            return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
                          };
                          const dtStart = formatDate(event.date, event.time);
                          const dtEnd = event.endDate 
                            ? formatDate(event.endDate, event.endTime || event.time) 
                            : dtStart;
                          
                          const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:${event.title}
DTSTART:${dtStart}
DTEND:${dtEnd}
LOCATION:${event.location || ''}
DESCRIPTION:${event.description || ''}
END:VEVENT
END:VCALENDAR`;
                          
                          const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
                          const link = document.createElement('a');
                          link.href = window.URL.createObjectURL(blob);
                          link.setAttribute('download', `${event.title.replace(/\\s+/g, '_')}.ics`);
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                        }}
                        className="flex items-center gap-1 px-2 py-1 rounded bg-slate-200/70 dark:bg-black/40 border border-black/5 dark:border-white/10 hover:border-blue-550 hover:bg-blue-950/20 text-[9px] font-bold uppercase text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:text-white transition cursor-pointer"
                        title="Download .ics Calendar File"
                      >
                        <Calendar className="h-3 w-3 text-slate-500 dark:text-slate-400" />
                        <span>Add to Calendar</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleShare}
                        className="flex items-center gap-1 px-2 py-1 rounded bg-slate-200/70 dark:bg-black/40 border border-black/5 dark:border-white/10 hover:border-blue-550 hover:bg-blue-950/20 text-[9px] font-bold uppercase text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:text-white transition cursor-pointer"
                      >
                        {copiedLink ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-blue-400 animate-pulse" strokeWidth={3} />
                            <span className="text-blue-400 font-bold font-mono">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="h-3 w-3 text-slate-500 dark:text-slate-400" />
                            <span>Share invite</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Input form fields */}
                  <div className="grid grid-cols-1 gap-3.5">
                    
                    {/* Full Name field */}
                    <div className="relative">
                      <label className="block text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Full Name</label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 dark:text-slate-400 select-none">
                          <User className="h-4 w-4" />
                        </span>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Brother Samuel Lawson"
                          id="rsvp-field-name"
                          className="w-full rounded-xl bg-slate-200/70 dark:bg-black/40 border border-black/5 dark:border-white/10 pl-9.5 pr-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                        />
                      </div>
                    </div>

                    {/* Email and Phone grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Email Address</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 dark:text-slate-400 select-none">
                            <Mail className="h-4 w-4" />
                          </span>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="e.g. samuel@gmail.com"
                            id="rsvp-field-email"
                            className="w-full rounded-xl bg-slate-200/70 dark:bg-black/40 border border-black/5 dark:border-white/10 pl-9.5 pr-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Phone Number</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-405 text-slate-500 dark:text-slate-400 select-none">
                            <Phone className="h-4 w-4" />
                          </span>
                          <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="e.g. +234 803 456 7890"
                            id="rsvp-field-phone"
                            className="w-full rounded-xl bg-slate-200/70 dark:bg-black/40 border border-black/5 dark:border-white/10 pl-9.5 pr-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Choice of attendance status */}
                    <div className="grid grid-cols-5 gap-3.5 items-center">
                      <div className="col-span-2">
                        <label className="block text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5 font-sans">Commitment</label>
                        <div className="flex bg-slate-200/70 dark:bg-black/40 border border-black/5 dark:border-white/10 rounded-xl p-0.5 justify-around w-full">
                          {(['Attending', 'Maybe'] as const).map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setStatus(s)}
                              className={`flex-1 text-[10px] font-bold rounded-lg py-1.5 transition-all cursor-pointer ${
                                status === s 
                                  ? 'bg-blue-600/35 text-slate-900 dark:text-white shadow-md' 
                                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="col-span-3">
                        <label className="block text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Remarks / Remarks note</label>
                        <input
                          type="text"
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="e.g. coming with my spouse (optional)"
                          id="rsvp-field-comment"
                          className="w-full rounded-xl bg-slate-200/70 dark:bg-black/40 border border-black/5 dark:border-white/10 px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                        />
                      </div>
                    </div>

                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    id="btn-rsvp-submit-execute"
                    className="w-full mt-4 flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-amber-500 hover:from-blue-700 hover:to-amber-600 text-slate-900 dark:text-white font-bold py-3 text-xs shadow-lg uppercase tracking-widest cursor-pointer transition-transform hover:scale-[1.01]"
                  >
                    {submitting ? 'Registering Attendance...' : 'Reserve My Seat Now'}
                  </button>
                </form>
              )}
            </AnimatePresence>
          </div>

        </motion.div>
      </div>

    </div>
  );
}
