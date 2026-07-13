import { useState } from 'react';
import { Sprout, Mail, Lock, User, Loader2 } from 'lucide-react';

const API_BASE = 'http://localhost:8000';

export default function Auth({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isSignup = mode === 'signup';

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isSignup ? '/api/register' : '/api/login';
      const body = isSignup ? form : { email: form.email, password: form.password };
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Something went wrong.');
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md bg-[#16241a] border border-[#1e2f22] rounded-3xl p-8 shadow-2xl">
        <div className="flex flex-col items-center mb-6">
          <span className="w-12 h-12 rounded-full bg-[#8bc34a]/15 flex items-center justify-center mb-3">
            <Sprout size={22} className="text-[#8bc34a]" />
          </span>
          <h2 className="font-display text-2xl font-semibold">{isSignup ? 'Create your account' : 'Welcome back'}</h2>
          <p className="text-sm text-[#a9b8a9] mt-1">{isSignup ? 'Join the SproutSync community' : 'Log in to keep tending your garden'}</p>
        </div>

        <div className="flex bg-[#0e1912] rounded-full p-1 mb-6">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-2 rounded-full text-sm font-medium transition-colors ${mode === 'login' ? 'bg-[#8bc34a] text-[#0e1912]' : 'text-[#a9b8a9]'}`}
          >
            Log In
          </button>
          <button
            onClick={() => setMode('signup')}
            className={`flex-1 py-2 rounded-full text-sm font-medium transition-colors ${mode === 'signup' ? 'bg-[#8bc34a] text-[#0e1912]' : 'text-[#a9b8a9]'}`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div className="relative">
              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a9b8a9]" />
              <input
                type="text"
                required
                placeholder="Full name"
                value={form.name}
                onChange={handleChange('name')}
                className="w-full bg-[#0e1912] border border-[#1e2f22] rounded-xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:border-[#8bc34a] transition-colors"
              />
            </div>
          )}
          <div className="relative">
            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a9b8a9]" />
            <input
              type="email"
              required
              placeholder="Email address"
              value={form.email}
              onChange={handleChange('email')}
              className="w-full bg-[#0e1912] border border-[#1e2f22] rounded-xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:border-[#8bc34a] transition-colors"
            />
          </div>
          <div className="relative">
            <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a9b8a9]" />
            <input
              type="password"
              required
              placeholder="Password"
              value={form.password}
              onChange={handleChange('password')}
              className="w-full bg-[#0e1912] border border-[#1e2f22] rounded-xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:border-[#8bc34a] transition-colors"
            />
          </div>

          {error && <p className="text-sm text-[#e07856]">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#8bc34a] text-[#0e1912] font-semibold hover:bg-[#9ccc65] transition-colors disabled:opacity-60"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {isSignup ? 'Create Account' : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
}