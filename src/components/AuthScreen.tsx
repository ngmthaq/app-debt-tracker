import { FormEvent, useState } from 'react';
import { HandCoins, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuthStore } from '../hooks/useAuthStore';
import { useDebtStore } from '../hooks/useDebtStore';

const inputClass =
  'w-full px-3.5 py-3 text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium';

export default function AuthScreen() {
  const signIn = useAuthStore((state) => state.signIn);
  const resetPassword = useAuthStore((state) => state.resetPassword);
  const showToast = useDebtStore((state) => state.showToast);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    if (!email.trim()) {
      setError('Enter your email first.');
      return;
    }
    try {
      await resetPassword(email);
      showToast('Password reset email sent.', 'info');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        id="auth-card"
        className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <HandCoins className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold text-slate-800 leading-none">
              Debt Tracker
            </h1>
            <p className="text-xs text-slate-500 mt-1">Sign in to see your records</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            style={{ fontSize: '16px' }}
          />
          <input
            id="auth-password"
            type="password"
            autoComplete={'current-password'}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            style={{ fontSize: '16px' }}
          />

          {error && (
            <p id="auth-error" className="text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <button
            id="auth-submit"
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Sign in
          </button>
        </form>

        <div className="flex items-center justify-end text-xs font-semibold">
          <button
            id="auth-forgot-password"
            type="button"
            onClick={handleForgotPassword}
            className="text-slate-500 hover:text-slate-700"
          >
            Forgot password?
          </button>
        </div>
      </motion.div>
    </div>
  );
}
