import React, { useState } from 'react';
import { ShieldCheck, Lock } from 'lucide-react';
import { motion } from 'motion/react';

interface AdminLoginProps {
  onSuccess: (token: string) => void;
  onCancel: () => void;
}

export default function AdminLogin({ onSuccess, onCancel }: AdminLoginProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ password })
      });

      if (!res.ok) {
        throw new Error('Invalid password');
      }

      const data = await res.json();
      onSuccess(data.token);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-black/5 dark:bg-white/5 backdrop-blur-xl border border-black/5 dark:border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-amber-500"></div>
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 bg-slate-800/50 rounded-full flex items-center justify-center border border-white/5 shadow-inner">
            <Lock className="h-8 w-8 text-amber-400" />
          </div>
        </div>
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight font-display flex items-center justify-center gap-2">
            <ShieldCheck className="h-6 w-6 text-blue-400" />
            Secretariat Login
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">Enter credentials to access the administrative desk.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center py-2 px-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-widest mb-2" htmlFor="admin-pass">Password</label>
            <input
              id="admin-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-300/50 dark:bg-black/50 border border-black/5 dark:border-white/10 rounded-xl px-4 py-3 text-slate-900 dark:text-white placeholder-white/20 focus:outline-none focus:border-blue-500 transition-colors"
              autoFocus
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:bg-white/10 text-slate-900 dark:text-white transition-colors rounded-xl py-3 text-sm font-bold uppercase tracking-widest cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !password}
              className="flex-1 bg-gradient-to-r from-blue-600 to-amber-600 hover:from-blue-500 hover:to-amber-500 text-slate-900 dark:text-white rounded-xl py-3 text-sm font-bold uppercase tracking-widest shadow-lg active:scale-95 transition-all outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Verifying...' : 'Login'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
