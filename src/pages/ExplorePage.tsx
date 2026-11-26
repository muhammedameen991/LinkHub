import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { EGYPTIAN_THEMES, THEME_LIST } from '../shared/themes';
import type { ThemeId, UserProfile } from '../shared/types';
import { AnkhMark, AvatarMedallion, LotusOrnament } from '../components/EgyptianMotifs';

interface ExploreCreator extends UserProfile {
  linkCount: number;
  viewCount: number;
}

export default function ExplorePage() {
  const { user } = useAuth();
  const [creators, setCreators] = useState<ExploreCreator[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [themeFilter, setThemeFilter] = useState<ThemeId | ''>('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (themeFilter) params.set('theme', themeFilter);

    apiRequest<{ creators: ExploreCreator[] }>(`/api/explore?${params.toString()}`)
      .then((res) => {
        if (active) setCreators(res.creators);
      })
      .catch(() => {
        if (active) setCreators([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, themeFilter]);

  return (
    <div className="min-h-screen bg-[#F4ECD8] text-[#1C1812] dark:bg-[#0C0B09] dark:text-[#E8D8B5] flex flex-col">
      {/* Top Bar Contract */}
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
            <Link to="/" className="hover:text-[#8C6239] dark:hover:text-[#E2C16B] transition-colors whitespace-nowrap shrink-0">
              Home
            </Link>
            <Link to="/#features" className="hover:text-[#8C6239] dark:hover:text-[#E2C16B] transition-colors whitespace-nowrap shrink-0">
              Features
            </Link>
            <Link to="/#themes" className="hover:text-[#8C6239] dark:hover:text-[#E2C16B] transition-colors whitespace-nowrap shrink-0">
              Themes
            </Link>
            <Link to="/explore" className="text-[#8C6239] dark:text-[#E2C16B] font-semibold whitespace-nowrap shrink-0">
              Explore
            </Link>
          </nav>

          <div className="shrink-0">
            <Link
              to={user ? '/dashboard' : '/auth?mode=signup'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{user ? 'Dashboard' : 'Get Started'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#8C6239]/20 dark:border-[#C9A44C]/20">
          <div>
            <LotusOrnament className="w-24 h-6 mb-2" color="#C9A44C" />
            <h1
              className="text-3xl sm:text-4xl font-bold text-[#8C6239] dark:text-[#E2C16B]"
              style={{ fontFamily: `'Cinzel', Georgia, serif` }}
            >
              Explore Creator Portals
            </h1>
            <p className="mt-2 text-sm text-[#5E4E38] dark:text-[#A79578]">
              Discover real creator temples published on LinkHub.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C6239] dark:text-[#A79578]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search creators..."
                className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-lg text-sm bg-[#EFE4CC] dark:bg-[#171512] border border-[#8C6239]/30 dark:border-[#C9A44C]/25 focus:outline-none focus:border-[#C9A44C]"
              />
            </div>

            <select
              value={themeFilter}
              onChange={(e) => setThemeFilter(e.target.value as ThemeId | '')}
              aria-label="Filter by theme"
              className="px-3 py-2 rounded-lg text-sm bg-[#EFE4CC] dark:bg-[#171512] border border-[#8C6239]/30 dark:border-[#C9A44C]/25 focus:outline-none focus:border-[#C9A44C]"
            >
              <option value="">All Themes</option>
              {THEME_LIST.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 rounded-xl bg-[#EFE4CC]/60 dark:bg-[#171512]/60 border border-[#C9A44C]/15 animate-pulse"
              />
            ))}
          </div>
        ) : creators.length === 0 ? (
          <div className="mt-12 text-center py-14 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
            <p className="text-base font-medium">No creator profiles matched your search.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setThemeFilter('');
              }}
              className="mt-4 px-4 py-2 rounded-lg text-xs font-semibold bg-[#C9A44C] text-[#0C0B09] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
            {creators.map((creator) => {
              const theme = EGYPTIAN_THEMES[creator.themeId] || EGYPTIAN_THEMES['pharaoh-gold'];
              return (
                <Link
                  key={creator.id}
                  to={`/@${creator.username}`}
                  className="group p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold hover:border-[#C9A44C]/70 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      <AvatarMedallion
                        avatarUrl={creator.avatarUrl}
                        displayName={creator.displayName}
                        accentColor={theme.accentColor}
                        sizeClass="w-14 h-14"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h2 className="text-base font-bold truncate" style={{ fontFamily: `'Cinzel', Georgia, serif` }}>
                            {creator.displayName}
                          </h2>
                          {creator.verified && (
                            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#C9A44C] text-[#0C0B09] shrink-0">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-mono text-[#8C6239] dark:text-[#C9A44C]">
                          /@{creator.username}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm text-[#5E4E38] dark:text-[#A79578] line-clamp-2 leading-relaxed">
                      {creator.bio || 'Creator portal on LinkHub'}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#8C6239]/15 dark:border-[#C9A44C]/15 flex items-center justify-between text-xs text-[#5E4E38] dark:text-[#A79578]">
                    <div className="flex items-center gap-2 font-tabular">
                      <span>{theme.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{creator.linkCount} links</span>
                      <span aria-hidden="true">·</span>
                      <span>{creator.viewCount} views</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#C9A44C] transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
