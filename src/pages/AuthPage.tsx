import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest, ApiError } from '../lib/api';
import { AnkhMark, HieroglyphicBorder, TempleGuardianArtwork } from '../components/EgyptianMotifs';

export default function AuthPage() {
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';

  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available: boolean | null;
    message: string;
  }>({ checking: false, available: null, message: '' });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'signup' || paramMode === 'login') {
      setMode(paramMode);
    }
  }, [searchParams]);

  // Real-time username availability check during signup
  useEffect(() => {
    if (mode !== 'signup') return;
    const clean = username.trim().toLowerCase();
    if (!clean) {
      setUsernameStatus({ checking: false, available: null, message: '' });
      return;
    }

    const timer = setTimeout(() => {
      setUsernameStatus({ checking: true, available: null, message: 'Checking...' });
      apiRequest<{ available: boolean; error?: string }>(
        `/api/auth/username-available?username=${encodeURIComponent(clean)}`
      )
        .then((res) => {
          if (res.available) {
            setUsernameStatus({ checking: false, available: true, message: `@${clean} is available` });
          } else {
            setUsernameStatus({
              checking: false,
              available: false,
              message: res.error || 'Already claimed',
            });
          }
        })
        .catch(() => {
          setUsernameStatus({ checking: false, available: null, message: '' });
        });
    }, 300);

    return () => clearTimeout(timer);
  }, [username, mode]);

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setError('');
    setSearchParams({ mode: next });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(identifier, password);
      } else {
        await signup({
          username: username.trim().toLowerCase(),
          email: email.trim().toLowerCase(),
          password,
          displayName: displayName.trim() || undefined,
        });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0C0B09] text-[#E8D8B5] flex flex-col justify-between">
      <HieroglyphicBorder className="pt-2" />

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl rounded-2xl overflow-hidden bg-[#14120E] temple-border-gold shadow-2xl grid grid-cols-1 md:grid-cols-12">
          {/* Left Egyptian Guardian Inscription Panel */}
          <div className="hidden md:flex md:col-span-5 relative bg-[#0F0D0A] border-r border-[#C9A44C]/25 flex-col justify-between p-6 overflow-hidden">
            <TempleGuardianArtwork className="absolute inset-0 w-full h-full object-cover opacity-90" />
            <div className="relative z-10">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs text-[#D8C3A5] hover:text-[#E2C16B] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </Link>
            </div>
            <div className="relative z-10 bg-[#0C0B09]/80 backdrop-blur-sm p-4 rounded-xl border border-[#C9A44C]/25">
              <p
                className="text-sm font-semibold text-[#E2C16B]"
                style={{ fontFamily: `'Cinzel', Georgia, serif` }}
              >
                Your Link. Your Empire.
              </p>
              <p className="text-xs text-[#B8A88A] mt-1 leading-relaxed">
                Claim your custom <span className="font-mono text-[#E8D8B5]">/@username</span> temple and track every visit in real time.
              </p>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            <div className="flex items-center justify-between md:justify-center mb-6">
              <Link to="/" className="md:hidden text-xs text-[#A79578] hover:text-[#E2C16B] inline-flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                Home
              </Link>
              <div className="flex flex-col items-center">
                <AnkhMark className="w-8 h-8 text-[#C9A44C] mb-1.5" />
                <span
                  className="text-2xl font-bold text-gold-gradient"
                  style={{ fontFamily: `'Cinzel', Georgia, serif` }}
                >
                  LinkHub
                </span>
              </div>
              <div className="w-10 md:hidden" />
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0C0B09] border border-[#C9A44C]/20 mb-6">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#C9A44C] text-[#0C0B09]'
                    : 'text-[#A79578] hover:text-[#E8D8B5]'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#C9A44C] text-[#0C0B09]'
                    : 'text-[#A79578] hover:text-[#E8D8B5]'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-5 text-center">
              <h1
                className="text-xl font-bold text-[#E8D8B5]"
                style={{ fontFamily: `'Cinzel', Georgia, serif` }}
              >
                {mode === 'login' ? 'Welcome Back' : 'Claim Your Portal'}
              </h1>
              <p className="text-xs text-[#A79578] mt-1">
                {mode === 'login'
                  ? 'Sign in with your email or username'
                  : 'Choose a unique handle and secure password'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 px-3.5 py-2.5 rounded-lg bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'login' ? (
                <div>
                  <label className="block text-xs font-medium text-[#D8C3A5] mb-1.5">
                    Email or Username
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A79578]" />
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="you@example.com or username"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm bg-[#0C0B09] border border-[#C9A44C]/30 text-[#E8D8B5] placeholder-[#7A6B54] focus:outline-none focus:border-[#C9A44C]"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#D8C3A5] mb-1.5">
                      Username
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 text-xs font-mono text-[#C9A44C]">
                        linkhub/@
                      </span>
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={24}
                        value={username}
                        onChange={(e) =>
                          setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))
                        }
                        placeholder="pharaoh_creator"
                        className="w-full pl-[5.6rem] pr-3.5 py-2.5 rounded-xl text-sm font-mono bg-[#0C0B09] border border-[#C9A44C]/30 text-[#E8D8B5] placeholder-[#7A6B54] focus:outline-none focus:border-[#C9A44C]"
                      />
                    </div>
                    {usernameStatus.message && (
                      <p
                        className={`mt-1 text-xs flex items-center gap-1 ${
                          usernameStatus.available === true
                            ? 'text-emerald-400'
                            : usernameStatus.available === false
                              ? 'text-red-400'
                              : 'text-[#A79578]'
                        }`}
                      >
                        {usernameStatus.available === true && <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>{usernameStatus.message}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#D8C3A5] mb-1.5">
                      Display Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A79578]" />
                      <input
                        type="text"
                        maxLength={60}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Your name or studio title"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm bg-[#0C0B09] border border-[#C9A44C]/30 text-[#E8D8B5] placeholder-[#7A6B54] focus:outline-none focus:border-[#C9A44C]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#D8C3A5] mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A79578]" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm bg-[#0C0B09] border border-[#C9A44C]/30 text-[#E8D8B5] placeholder-[#7A6B54] focus:outline-none focus:border-[#C9A44C]"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-[#D8C3A5] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A79578]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'Minimum 8 characters' : 'Enter your password'}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm bg-[#0C0B09] border border-[#C9A44C]/30 text-[#E8D8B5] placeholder-[#7A6B54] focus:outline-none focus:border-[#C9A44C]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A79578] hover:text-[#E2C16B] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || (mode === 'signup' && usernameStatus.available === false)}
                className="w-full py-2.5 rounded-xl text-sm font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Processing...'
                  : mode === 'login'
                    ? 'Log In'
                    : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <HieroglyphicBorder className="pb-2" />
    </div>
  );
}
