import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, Clock, MapPin, Users, HeartHandshake, Share2, Check, Sparkles } from 'lucide-react';
import { FOTAEvent, RSVP } from '../types';

interface EventCardProps {
  key?: React.Key;
  event: FOTAEvent;
  rsvps: RSVP[];
  onSelect: (event: FOTAEvent) => void;
  onAskAI: (event: FOTAEvent) => void;
}

export default function EventCard({ event, rsvps, onSelect, onAskAI }: EventCardProps) {
  const [timeRemaining, setTimeRemaining] = useState('');
  const [copied, setCopied] = useState(false);

  // Filter RSVPs for this specific event
  const currentEventRsvps = rsvps.filter(r => r.eventId === event.id);
  const attendingCount = currentEventRsvps.filter(r => r.status === 'Attending').length;
  const maybeCount = currentEventRsvps.filter(r => r.status === 'Maybe').length;

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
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
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }).catch((err) => {
        console.error("Failed to copy direct event link: ", err);
      });
    }
  };

  // Compute countdown timer
  useEffect(() => {
    const calculateTimeRemaining = () => {
      const eventDateTime = new Date(`${event.date}T${event.time}:00`);
      const now = new Date();
      const diff = eventDateTime.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeRemaining('Happening Now / Concluded');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      if (days > 0) {
        setTimeRemaining(`In ${days} day${days > 1 ? 's' : ''} & ${hours} hour${hours > 1 ? 's' : ''}`);
      } else if (hours > 0) {
        setTimeRemaining(`In ${hours} hour${hours > 1 ? 's' : ''} & ${minutes} minute${minutes > 1 ? 's' : ''}`);
      } else {
        setTimeRemaining(`In ${minutes} minute${minutes > 1 ? 's' : ''}`);
      }
    };

    calculateTimeRemaining();
    const interval = setInterval(calculateTimeRemaining, 60000);
    return () => clearInterval(interval);
  }, [event.date, event.time]);

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2 }}
      onClick={() => onSelect(event)}
      className="overflow-hidden rounded-[24px] border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 backdrop-blur-xl shadow-2xl hover:border-blue-500/30 cursor-pointer flex flex-col h-full text-slate-900 dark:text-white text-left transition-all duration-300 group"
      id={`event-card-${event.id}`}
    >
      {/* Aspect visual frame */}
      <div className="relative aspect-video w-full overflow-hidden bg-black/5 dark:bg-white/5">
        <img
          src={event.imageUrl || 'https://images.unsplash.com/photo-1438032005730-c779502df39b?auto=format&fit=crop&w=800&q=80'}
          alt={event.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-103"
        />
        <div className="absolute bottom-3 right-3 rounded-lg bg-black/60 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold text-slate-900 dark:text-white">
          {timeRemaining}
        </div>
      </div>

      {/* Card Content body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="mb-4">
          <h3 className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-snug group-hover:text-blue-400 transition-colors line-clamp-2">
            {event.title}
          </h3>
          
          {/* Tag labels on card */}
          {event.tags && event.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5 mb-1.5 select-none text-[9px] font-bold">
              {event.tags.map(tag => (
                <span key={tag} className="text-amber-300 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <p className="mt-2 text-slate-600 dark:text-slate-300 text-xs leading-relaxed line-clamp-3">
            {event.description}
          </p>
        </div>

        <div>
          {/* Logistics specs */}
          <div className="space-y-2 border-t border-black/5 dark:border-white/10 pt-3 text-slate-600 dark:text-slate-300 text-[11px] mb-3.5">
            <div className="flex items-center space-x-2.5">
              <Calendar className="h-3.5 w-3.5 text-blue-400 shrink-0" />
              <span className="font-semibold text-slate-250">
                {new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                {event.endDate && event.endDate !== event.date && (
                  <> - {new Date(event.endDate).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</>
                )}
              </span>
            </div>
            <div className="flex items-center space-x-2.5">
              <Clock className="h-3.5 w-3.5 text-blue-400 shrink-0" />
              <span>
                At <span className="font-semibold text-slate-900 dark:text-white">{event.time}</span>
                {event.endTime && (
                   <> to <span className="font-semibold text-slate-900 dark:text-white">{event.endTime}</span></>
                )}
              </span>
            </div>
            <div className="flex items-start space-x-2.5">
              <MapPin className="h-3.5 w-3.5 text-blue-400 shrink-0 mt-0.5" />
              <span className="line-clamp-1">{event.location}</span>
            </div>
          </div>

          {/* Seat details & simple RSVP indicator */}
          <div className="border-t border-white/5 pt-3">
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-2">
              <div className="flex items-center space-x-1.5">
                <Users className="h-3.5 w-3.5 text-blue-400" />
                <span className="font-bold text-slate-900 dark:text-white">
                  {attendingCount} Attending
                </span>
              </div>
              {event.maxCapacity && (
                <span className="text-slate-500 dark:text-slate-400 font-mono text-[10px]">
                  {attendingCount}/{event.maxCapacity} seats
                </span>
              )}
            </div>

            {/* Attendance indicator seats gauge */}
            {event.maxCapacity && (
              <div className="w-full bg-black/5 dark:bg-white/5 rounded-full h-1 overflow-hidden mb-3">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-amber-500 h-1 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (attendingCount / event.maxCapacity) * 100)}%` }}
                />
              </div>
            )}

             {/* Bottom Three-way Action Buttons Layout */}
            <div className="flex items-center gap-2 mt-1.5">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(event);
                }}
                className="flex-1 flex items-center justify-center space-x-1 rounded-xl border border-blue-500/30 bg-blue-600/10 py-2.5 hover:bg-blue-600/25 hover:text-slate-900 dark:text-white hover:border-blue-500 transition cursor-pointer"
              >
                <HeartHandshake className="h-4 w-4 text-blue-400 shrink-0" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300">Register</span>
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAskAI(event);
                }}
                className="flex-1 flex items-center justify-center space-x-1 rounded-xl border border-blue-500/30 bg-blue-600/10 py-2.5 hover:bg-blue-600/25 hover:text-slate-900 dark:text-white hover:border-blue-500 transition cursor-pointer text-blue-300"
              >
                <Sparkles className="h-4 w-4 text-blue-400 shrink-0" />
                <span className="text-[11px] font-bold uppercase tracking-wider">FOTA AI</span>
              </button>

              <button
                onClick={handleShare}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 hover:border-black/10 dark:hover:border-white/20 hover:text-slate-900 dark:hover:text-white text-slate-600 dark:text-slate-300 transition cursor-pointer shrink-0"
                title="Share Event"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-blue-400 animate-pulse" />
                ) : (
                  <Share2 className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                )}
              </button>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
