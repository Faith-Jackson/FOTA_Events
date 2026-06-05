import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Mail, Phone, User, Compass, HelpCircle, Heart, Star, Sparkles } from 'lucide-react';
import { JoiningMember } from '../types';

interface JoinFormProps {
  onSubmitJoin: (formData: { name: string; email: string; phone: string; interests: string[]; notes?: string }) => Promise<void>;
}

export default function JoinForm({ onSubmitJoin }: JoinFormProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [complete, setComplete] = useState(false);

  const availableInterests = [
    { value: 'Bible Study', label: 'Bible Study circles', desc: 'Digging deep into foundational truths' },
    { value: 'Worship Team', label: 'Worship Team & Choir', desc: 'Exalting truth with melody and music' },
    { value: 'Youth Ministry', label: 'Youth Ministry (Ignite)', desc: 'Guiding adolescents and students' },
    { value: 'Outreach', label: 'Community Outreaches', desc: 'Spreading food, care, and the gospel' },
    { value: 'Media Team', label: 'Sound, Video & Media', desc: 'Amplifying the sound of Truth' },
    { value: 'Hospitality', label: 'Welcoming & Greeters', desc: 'Assuring everyone feels right at home' }
  ];

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter(i => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  const handleNext = () => {
    if (step === 1 && (!name || !email || !phone)) return;
    setStep(step + 1);
  };

  const handlePrev = () => {
    setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmitJoin({ name, email, phone, interests, notes });
      setComplete(true);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  // Quick reset helper
  const handleReset = () => {
    setName('');
    setEmail('');
    setPhone('');
    setInterests([]);
    setNotes('');
    setStep(1);
    setComplete(false);
  };

  return (
    <div className="max-w-xl mx-auto backdrop-blur-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-3xl overflow-hidden shadow-2xl text-slate-900 dark:text-white" id="joining_form_root">
      
      {/* Visual top border styling */}
      <div className="h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 w-full" />

      {/* Progress header */}
      {!complete && (
        <div className="p-5 border-b border-black/5 dark:border-white/10 flex items-center justify-between">
          <div className="text-left">
            <h2 className="font-display font-extrabold text-slate-900 dark:text-white text-lg">Foundation Fellowship</h2>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Join Foundation of Truth Assembly</div>
          </div>
          <div className="flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400 font-bold select-none">
            <span className={step >= 1 ? 'text-blue-400' : ''}>Profile</span>
            <span>&bull;</span>
            <span className={step >= 2 ? 'text-blue-400' : ''}>Interests</span>
            <span>&bull;</span>
            <span className={step >= 3 ? 'text-blue-400' : ''}>Review</span>
          </div>
        </div>
      )}

      <div className="p-6">
        <AnimatePresence mode="wait">
          {complete ? (
            <motion.div
              key="complete"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="text-center py-8"
              id="join-form-completed"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-500/20 text-blue-400 mb-4 animate-bounce">
                <Check className="h-6 w-6" />
              </div>
              <h3 className="font-display font-black text-2xl text-slate-900 dark:text-white">Welcome to FOTA family!</h3>
              <p className="text-slate-350 text-xs max-w-sm mx-auto mt-2.5 leading-relaxed">
                Dear <strong className="text-slate-900 dark:text-white">{name}</strong>, your connection has been successfully received by our Welcoming Board. An elder will reach out to you within 48 hours to share your welcome pack and team introductions.
              </p>

              {/* simulated invite welcome letter */}
              <div className="mt-6 border border-blue-500/20 rounded-xl bg-blue-500/10 p-4 text-left border-l-4 border-l-blue-500">
                <span className="flex items-center gap-1.5 text-[9px] font-bold text-blue-300 uppercase tracking-wider">
                  <Sparkles className="h-3 w-3" />
                  Your Devotional Path Set
                </span>
                <p className="text-xs font-semibold text-slate-900 dark:text-white mt-1">"For I know the plans I have for you..." &bull; Jeremiah 29:11</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">We look forward to seeing you at our next Sunday Worship Sanctuary at 9:30 AM!</p>
              </div>

              <button
                onClick={handleReset}
                className="mt-6 rounded-xl border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:bg-white/10 text-slate-700 dark:text-slate-200 font-semibold px-4 py-2 text-xs transition cursor-pointer"
              >
                Register Another Submission
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" id="fota_main_joining_form">
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="space-y-4 text-left"
                  >
                    <div>
                      <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-base">Tell us about yourself</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Provide your basic contact information so we can connect you to FOTA pastors and community circles.</p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Your Full Name</label>
                        <div className="relative">
                          <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
                          <input
                            type="text"
                            placeholder="e.g. Samuel Jackson"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            id="join-form-name"
                            className="w-full rounded-xl bg-slate-200/50 dark:bg-black/20 border border-black/5 dark:border-white/10 pl-10 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Email Address</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
                          <input
                            type="email"
                            placeholder="e.g. samuel@fota-hope.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            id="join-form-email"
                            className="w-full rounded-xl bg-slate-200/50 dark:bg-black/20 border border-black/5 dark:border-white/10 pl-10 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Mobile Number</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
                          <input
                            type="tel"
                            placeholder="e.g. +44 7911 123456"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            required
                            id="join-form-phone"
                            className="w-full rounded-xl bg-slate-200/50 dark:bg-black/20 border border-black/5 dark:border-white/10 pl-10 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="space-y-4 text-left"
                  >
                    <div>
                      <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-base">Select Your Ministry / Growth Interests</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Which FOTA team or fellowship sphere are you interested or passioned about? (Select all that apply)</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" id="interests_badge_selector">
                      {availableInterests.map((interest) => {
                        const isSelected = interests.includes(interest.value);
                        return (
                          <div
                            key={interest.value}
                            onClick={() => toggleInterest(interest.value)}
                            className={`p-3 rounded-xl border cursor-pointer select-none transition-all duration-200 ${
                              isSelected 
                                ? 'bg-blue-550/20 bg-blue-500/10 border-blue-500/50 shadow-md ring-1 ring-blue-500/20' 
                                : 'bg-black/5 dark:bg-white/5 border-black/5 dark:border-white/10 hover:bg-black/10 dark:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <div className={`h-4 w-4 rounded flex items-center justify-center border text-slate-900 dark:text-white transition-colors duration-150 ${
                                isSelected ? 'bg-blue-500 border-blue-500' : 'bg-black/25 border-black/5 dark:border-white/10'
                              }`}>
                                {isSelected && <Check className="h-3 w-3" />}
                              </div>
                              <span className="text-xs font-bold text-slate-900 dark:text-white">{interest.label}</span>
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 ml-6">{interest.desc}</p>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="space-y-4 text-left"
                  >
                    <div>
                      <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-base">Tell us a bit about your heart</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Optionally detail your spiritual background, or write down any prayer requests you'd like the FOTA Intercessor team to support you with.</p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <textarea
                          placeholder="Your message, prayer goals, spiritual milestones or questions..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          rows={4}
                          className="w-full rounded-xl bg-slate-200/50 dark:bg-black/20 border border-black/5 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 resize-none"
                        />
                      </div>

                      {/* Summary recap validation */}
                      <div className="rounded-xl border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 p-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                        <div className="font-bold text-slate-900 dark:text-white">Registration Summary:</div>
                        <div className="grid grid-cols-3 gap-1 grid-rows-auto">
                          <span className="text-slate-450 text-slate-500 dark:text-slate-400">Name:</span>
                          <span className="col-span-2 font-semibold text-slate-900 dark:text-white">{name}</span>
                          <span className="text-slate-450 text-slate-500 dark:text-slate-400">Email/Phone:</span>
                          <span className="col-span-2 font-semibold text-slate-900 dark:text-white">{email} &bull; {phone}</span>
                          <span className="text-slate-450 text-slate-500 dark:text-slate-400">Commitments:</span>
                          <span className="col-span-2 font-semibold text-blue-400">
                            {interests.length > 0 ? interests.join(', ') : 'General Congregation Member'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Form Navigation Controls */}
              <div className="flex justify-between items-center border-t border-black/5 dark:border-white/10 pt-4" id="form-nav-controls">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="rounded-xl border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 px-4 py-2 text-xs font-semibold hover:bg-black/10 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Back
                  </button>
                ) : (
                  <div />
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={step === 1 && (!name || !email || !phone)}
                    className="rounded-xl bg-white/15 text-slate-900 dark:text-white font-semibold px-4.5 py-2 text-xs disabled:opacity-30 hover:bg-slate-200/50 dark:bg-black/20 dark:bg-white/20 transition cursor-pointer"
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-slate-900 dark:text-white font-semibold px-5 py-2 text-xs transition cursor-pointer shadow-lg"
                  >
                    {submitting ? 'Registering...' : 'Submit Connecting Card'}
                  </button>
                )}
              </div>
            </form>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
