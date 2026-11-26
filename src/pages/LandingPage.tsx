import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Check,
  Compass,
  Crown,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { THEME_LIST } from '../shared/themes';
import type { LinkItem, SocialLinkItem, ThemeId, UserProfile } from '../shared/types';
import {
  AnkhMark,
  EyeOfHorusMark,
  HieroglyphicBorder,
  LotusOrnament,
  PyramidTempleScene,
  WingedSunDisk,
} from '../components/EgyptianMotifs';
import { ProfileRenderer } from '../components/ProfileRenderer';

const PREVIEW_LINKS: LinkItem[] = [
  {
    id: 'p1',
    userId: 'preview',
    title: 'My YouTube Channel',
    url: 'https://youtube.com',
    description: 'Engineering, design & ancient architecture essays',
    thumbnailUrl: '',
    icon: 'youtube',
    enabled: true,
    sortOrder: 0,
    scheduleStart: null,
    scheduleEnd: null,
    clicksCount: 320,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'p2',
    userId: 'preview',
    title: 'GitHub Portfolio',
    url: 'https://github.com',
    description: 'Open-source tooling & TypeScript systems',
    thumbnailUrl: '',
    icon: 'github',
    enabled: true,
    sortOrder: 1,
    scheduleStart: null,
    scheduleEnd: null,
    clicksCount: 184,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'p3',
    userId: 'preview',
    title: 'Visit My Website',
    url: 'https://example.com',
    description: 'Essays, studio notes & collaborations',
    thumbnailUrl: '',
    icon: 'globe',
    enabled: true,
    sortOrder: 2,
    scheduleStart: null,
    scheduleEnd: null,
    clicksCount: 126,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'p4',
    userId: 'preview',
    title: 'Join Discord Guild',
    url: 'https://discord.com',
    description: 'Connect with builders & designers',
    thumbnailUrl: '',
    icon: 'discord',
    enabled: true,
    sortOrder: 3,
    scheduleStart: null,
    scheduleEnd: null,
    clicksCount: 94,
    createdAt: '',
    updatedAt: '',
  },
];

const PREVIEW_SOCIALS: SocialLinkItem[] = [
  { id: 's1', userId: 'preview', platform: 'youtube', url: '#', label: 'YouTube', enabled: true, sortOrder: 0 },
  { id: 's2', userId: 'preview', platform: 'github', url: '#', label: 'GitHub', enabled: true, sortOrder: 1 },
  { id: 's3', userId: 'preview', platform: 'x', url: '#', label: 'X', enabled: true, sortOrder: 2 },
  { id: 's4', userId: 'preview', platform: 'discord', url: '#', label: 'Discord', enabled: true, sortOrder: 3 },
  { id: 's5', userId: 'preview', platform: 'telegram', url: '#', label: 'Telegram', enabled: true, sortOrder: 4 },
  { id: 's6', userId: 'preview', platform: 'whatsapp', url: '#', label: 'WhatsApp', enabled: true, sortOrder: 5 },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>('pharaoh-gold');

  const previewProfile: UserProfile = {
    id: 'preview',
    username: 'ameen',
    displayName: 'Ameen',
    bio: 'Developer · Creator · Dreamer. Building the future, inspired by the past.',
    avatarUrl: 'preset:anubis',
    verified: true,
    themeId: selectedTheme,
    customBg: '',
    customAccent: '',
    customText: '',
    fontFamily: selectedTheme === 'papyrus-scroll' ? 'Cormorant Garamond' : 'Cinzel',
    buttonStyle: selectedTheme === 'temple-stone' ? 'sharp' : 'rounded',
    buttonBorder: selectedTheme === 'cleopatra-jewel' ? 'double' : 'gold',
    ornament: selectedTheme === 'papyrus-scroll' ? 'lotus' : 'eye_of_horus',
    layoutStyle: 'classic',
    darkMode: selectedTheme !== 'papyrus-scroll',
    createdAt: '',
  };

  return (
    <div className="min-h-screen bg-[#F4ECD8] text-[#1C1812] dark:bg-[#0C0B09] dark:text-[#E8D8B5] flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-[#8C6239]/20 dark:border-[#C9A44C]/20 bg-[#F4ECD8]/90 dark:bg-[#0C0B09]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-xl font-bold tracking-wide text-[#8C6239] dark:text-[#C9A44C] whitespace-nowrap shrink-0"
            style={{ fontFamily: `'Cinzel', Georgia, serif` }}
          >
            <AnkhMark className="w-6 h-6 text-[#C9A44C]" />
            <span>LinkHub</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E4E38] dark:text-[#D8C3A5]">
            <a href="#hero" className="hover:text-[#8C6239] dark:hover:text-[#E2C16B] transition-colors whitespace-nowrap shrink-0">
              Home
            </a>
            <a href="#features" className="hover:text-[#8C6239] dark:hover:text-[#E2C16B] transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#themes" className="hover:text-[#8C6239] dark:hover:text-[#E2C16B] transition-colors whitespace-nowrap shrink-0">
              Themes
            </a>
            <Link to="/explore" className="hover:text-[#8C6239] dark:hover:text-[#E2C16B] transition-colors whitespace-nowrap shrink-0">
              Explore
            </Link>
          </nav>

          <div className="shrink-0">
            <Link
              to={user ? '/dashboard' : '/auth?mode=signup'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B] transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <span>{user ? 'Dashboard' : 'Get Started'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Temple Hero Section */}
      <section
        id="hero"
        className="relative overflow-hidden border-b border-[#8C6239]/20 dark:border-[#C9A44C]/20 bg-[#12100C] text-[#E8D8B5]"
      >
        <HieroglyphicBorder className="pt-2" />

        <div className="absolute inset-0 pointer-events-none">
          <PyramidTempleScene className="w-full h-full opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0C0B09]/65 via-[#0C0B09]/40 to-[#0C0B09]/92" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 py-20 sm:py-28 text-center flex flex-col items-center">
          <EyeOfHorusMark className="w-14 h-9 mb-5" color="#E2C16B" />

          <h1
            className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-gold-gradient leading-tight max-w-3xl text-balance"
            style={{ fontFamily: `'Cinzel', Georgia, serif` }}
          >
            LinkHub
          </h1>

          <p
            className="mt-2 text-lg sm:text-2xl font-semibold text-[#E2C16B] tracking-wide max-w-2xl text-balance"
            style={{ fontFamily: `'Cinzel', Georgia, serif` }}
          >
            Your Link. Your Empire.
          </p>

          <p className="mt-5 text-base sm:text-lg text-[#D8C3A5]/90 max-w-xl leading-relaxed">
            Craft a personal link-in-bio portal shaped by Ancient Egyptian architecture, gilded stone motifs, real-time analytics, and scheduled links.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={user ? '/dashboard' : '/auth?mode=signup'}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B] transition-colors whitespace-nowrap shrink-0 shadow-lg"
            >
              <Crown className="w-4 h-4" />
              <span>Create Your Profile</span>
            </Link>

            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#171512]/80 text-[#E8D8B5] border border-[#C9A44C]/45 hover:bg-[#241F17] transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="w-4 h-4 text-[#C9A44C]" />
              <span>Explore</span>
            </Link>
          </div>

          <div className="mt-10 flex items-center justify-center gap-4 text-xs text-[#A79578]">
            <Link to="/@ameen" className="hover:text-[#E2C16B] underline underline-offset-4 transition-colors">
              Preview /@ameen
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/@nefertari" className="hover:text-[#E2C16B] underline underline-offset-4 transition-colors">
              Preview /@nefertari
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/@imhotep" className="hover:text-[#E2C16B] underline underline-offset-4 transition-colors">
              Preview /@imhotep
            </Link>
          </div>
        </div>

        <HieroglyphicBorder className="pb-2" />
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto w-full px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <LotusOrnament className="w-28 h-7 mx-auto mb-3" color="#C9A44C" />
          <h2
            className="text-2xl sm:text-4xl font-bold text-[#8C6239] dark:text-[#E2C16B] text-balance"
            style={{ fontFamily: `'Cinzel', Georgia, serif` }}
          >
            Built for Modern Creators
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#5E4E38] dark:text-[#A79578]">
            Modern link management, scheduled campaigns, and real click tracking encased in timeless sandstone and gold.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
            <div className="w-10 h-10 rounded-lg bg-[#C9A44C]/15 flex items-center justify-center text-[#8C6239] dark:text-[#C9A44C] mb-4">
              <AnkhMark className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#1C1812] dark:text-[#E8D8B5]">
              Customizable Themes
            </h3>
            <p className="mt-2 text-sm text-[#5E4E38] dark:text-[#A79578] leading-relaxed">
              Six curated Egyptian themes plus custom colors, typography, button borders, and sacred ornaments.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
            <div className="w-10 h-10 rounded-lg bg-[#C9A44C]/15 flex items-center justify-center text-[#8C6239] dark:text-[#C9A44C] mb-4">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#1C1812] dark:text-[#E8D8B5]">
              Real Analytics
            </h3>
            <p className="mt-2 text-sm text-[#5E4E38] dark:text-[#A79578] leading-relaxed">
              Track genuine profile visits, individual link clicks, CTR, referrers, and device breakdown over 7 or 30 days.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
            <div className="w-10 h-10 rounded-lg bg-[#C9A44C]/15 flex items-center justify-center text-[#8C6239] dark:text-[#C9A44C] mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#1C1812] dark:text-[#E8D8B5]">
              Scheduled Links
            </h3>
            <p className="mt-2 text-sm text-[#5E4E38] dark:text-[#A79578] leading-relaxed">
              Launch time-windowed drops, reorder link cards effortlessly, and attach thumbnails or social badges.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
            <div className="w-10 h-10 rounded-lg bg-[#C9A44C]/15 flex items-center justify-center text-[#8C6239] dark:text-[#C9A44C] mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[#1C1812] dark:text-[#E8D8B5]">
              Secure & Private
            </h3>
            <p className="mt-2 text-sm text-[#5E4E38] dark:text-[#A79578] leading-relaxed">
              Server-hashed passwords, strict URL validation, session management, and isolated creator data.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Theme Preview Showcase */}
      <section
        id="themes"
        className="border-t border-b border-[#8C6239]/20 dark:border-[#C9A44C]/20 bg-[#EAE0C8]/60 dark:bg-[#12100C] py-20"
      >
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2
                className="text-2xl sm:text-4xl font-bold text-[#8C6239] dark:text-[#E2C16B] text-balance"
                style={{ fontFamily: `'Cinzel', Georgia, serif` }}
              >
                Six Temple Themes Ready to Claim
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#5E4E38] dark:text-[#A79578] max-w-xl">
                Select any theme below to preview how your public <span className="font-mono">/@username</span> portal adapts in real time.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {THEME_LIST.map((theme) => {
                const active = selectedTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setSelectedTheme(theme.id)}
                    className={`p-4 rounded-xl text-left transition-all cursor-pointer flex items-center gap-3.5 border ${
                      active
                        ? 'border-[#C9A44C] bg-[#F6EEDB] dark:bg-[#1D1912] shadow-md'
                        : 'border-[#8C6239]/20 dark:border-[#C9A44C]/18 bg-[#F4ECD8]/80 dark:bg-[#171512]/80 hover:border-[#C9A44C]/55'
                    }`}
                  >
                    {/* Theme Miniature Swatch */}
                    <div
                      className="w-12 h-12 rounded-lg shrink-0 relative overflow-hidden border border-[#C9A44C]/35 flex items-end justify-center"
                      style={{ background: theme.previewSky }}
                    >
                      <svg viewBox="0 0 48 32" className="w-full h-8">
                        <polygon points="24,6 6,32 42,32" fill={theme.previewPyramid} opacity="0.9" />
                      </svg>
                      {active && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#C9A44C] text-[#0C0B09] flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#1C1812] dark:text-[#E8D8B5] truncate">
                        {theme.name}
                      </div>
                      <div className="text-xs text-[#5E4E38] dark:text-[#A79578] truncate mt-0.5">
                        {theme.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <Link
                to={user ? '/dashboard?tab=appearance' : '/auth?mode=signup'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Customize Yours Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Live Mobile Artifact Frame */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[330px] rounded-[2.25rem] p-2.5 bg-[#1B1813] border-2 border-[#C9A44C]/45 shadow-2xl">
              <div className="rounded-[1.75rem] overflow-hidden h-[560px] overflow-y-auto">
                <ProfileRenderer
                  profile={previewProfile}
                  links={PREVIEW_LINKS}
                  socials={PREVIEW_SOCIALS}
                  previewMode
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Egyptian Footer */}
      <footer className="bg-[#EFE4CC] dark:bg-[#090807] border-t border-[#8C6239]/20 dark:border-[#C9A44C]/20">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <AnkhMark className="w-5 h-5 text-[#C9A44C]" />
            <span
              className="text-base font-bold text-[#8C6239] dark:text-[#C9A44C]"
              style={{ fontFamily: `'Cinzel', Georgia, serif` }}
            >
              LinkHub
            </span>
            <span className="text-xs text-[#5E4E38] dark:text-[#A79578]">
              · Built for creators, inspired by Ancient Egypt
            </span>
          </div>

          <WingedSunDisk className="w-32 h-8 hidden md:block opacity-70" color="#C9A44C" />

          <div className="flex items-center gap-5 text-xs text-[#5E4E38] dark:text-[#A79578]">
            <Link to="/explore" className="hover:text-[#C9A44C] transition-colors">
              Explore
            </Link>
            <Link to="/auth?mode=login" className="hover:text-[#C9A44C] transition-colors">
              Log In
            </Link>
            <Link to="/auth?mode=signup" className="hover:text-[#C9A44C] transition-colors">
              Sign Up
            </Link>
            <a href="/sitemap.xml" className="hover:text-[#C9A44C] transition-colors">
              Sitemap
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
