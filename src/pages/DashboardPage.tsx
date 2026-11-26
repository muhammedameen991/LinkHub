import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Eye,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Moon,
  MousePointerClick,
  Palette,
  Settings,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import type { AnalyticsSummary, LinkItem, SocialLinkItem, UserProfile } from '../shared/types';
import { AnkhMark, AvatarMedallion, HieroglyphicBorder, PyramidTempleScene } from '../components/EgyptianMotifs';
import { AnalyticsChart } from '../components/AnalyticsChart';
import { LinkItemIcon } from '../components/SocialAndLinkIcons';
import { LinksManagerTab } from '../components/dashboard/LinksManagerTab';
import { AppearanceTab } from '../components/dashboard/AppearanceTab';
import { AnalyticsTab } from '../components/dashboard/AnalyticsTab';
import { SettingsTab } from '../components/dashboard/SettingsTab';

type DashboardTab = 'overview' | 'links' | 'appearance' | 'analytics' | 'settings';

export default function DashboardPage() {
  const { user, loading: authLoading, logout, siteMode, toggleSiteMode, setUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = (searchParams.get('tab') as DashboardTab) || 'overview';
  const [activeTab, setActiveTab] = useState<DashboardTab>(
    ['overview', 'links', 'appearance', 'analytics', 'settings'].includes(initialTab)
      ? initialTab
      : 'overview'
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [socials, setSocials] = useState<SocialLinkItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [analyticsRange, setAnalyticsRange] = useState<'7d' | '30d' | 'all'>('7d');
  const [loadingData, setLoadingData] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth?mode=login', { replace: true });
    }
  }, [authLoading, user, navigate]);

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await apiRequest<{
        profile: UserProfile;
        links: LinkItem[];
        socials: SocialLinkItem[];
      }>('/api/profile');
      setProfile(res.profile);
      setLinks(res.links);
      setSocials(res.socials);
    } finally {
      setLoadingData(false);
    }
  }, []);

  const loadAnalytics = useCallback(async (range: '7d' | '30d' | 'all') => {
    setLoadingAnalytics(true);
    try {
      const res = await apiRequest<AnalyticsSummary>(`/api/analytics/summary?range=${range}`);
      setAnalytics(res);
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user, loadDashboardData]);

  useEffect(() => {
    if (user) {
      loadAnalytics(analyticsRange);
    }
  }, [user, analyticsRange, loadAnalytics]);

  const selectTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
    setMobileMenuOpen(false);
  };

  const handleCopyProfileUrl = async () => {
    if (!profile) return;
    const url = `${window.location.origin}/@${profile.username}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleProfileUpdated = (updated: UserProfile) => {
    setProfile(updated);
    setUser(updated);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  if (authLoading || (!user && loadingData)) {
    return (
      <div className="min-h-screen bg-[#0C0B09] text-[#E8D8B5] flex items-center justify-center">
        <AnkhMark className="w-8 h-8 text-[#C9A44C] animate-pulse" />
      </div>
    );
  }

  if (!user) return null;

  const activeProfile = profile || user;

  const navItems: Array<{ id: DashboardTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'links', label: 'Links', icon: <Link2 className="w-4 h-4" /> },
    { id: 'appearance', label: 'Appearance', icon: <Palette className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div>
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3 py-2.5 mb-5 text-lg font-bold text-[#8C6239] dark:text-[#C9A44C]"
          style={{ fontFamily: `'Cinzel', Georgia, serif` }}
        >
          <AnkhMark className="w-6 h-6 text-[#C9A44C]" />
          <span>LinkHub</span>
        </Link>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#C9A44C] text-[#0C0B09] font-semibold shadow-sm'
                    : 'text-[#5E4E38] dark:text-[#D8C3A5] hover:bg-[#C9A44C]/12'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-[#8C6239]/20 dark:border-[#C9A44C]/20 space-y-1">
        <Link
          to={`/@${activeProfile.username}`}
          target="_blank"
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-[#5E4E38] dark:text-[#D8C3A5] hover:bg-[#C9A44C]/12 transition-colors"
        >
          <span>View Profile</span>
          <ExternalLink className="w-4 h-4 text-[#C9A44C]" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-[#5E4E38] dark:text-[#D8C3A5] hover:bg-red-500/12 hover:text-red-500 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4ECD8] text-[#1C1812] dark:bg-[#0C0B09] dark:text-[#E8D8B5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#8C6239]/20 dark:border-[#C9A44C]/20 bg-[#EFE4CC] dark:bg-[#12100C]">
        <div className="sticky top-0 h-screen flex flex-col">
          {SidebarContent}
          <HieroglyphicBorder className="pb-2 px-2" />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/65" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 w-64 bg-[#EFE4CC] dark:bg-[#12100C] border-r border-[#C9A44C]/25 h-full">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-[#C9A44C]/15"
            >
              <X className="w-4 h-4" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 px-4 sm:px-8 border-b border-[#8C6239]/20 dark:border-[#C9A44C]/20 bg-[#EFE4CC]/80 dark:bg-[#12100C]/80 backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg hover:bg-[#C9A44C]/15 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-medium text-[#5E4E38] dark:text-[#A79578] truncate">
              Dashboard <span aria-hidden="true">/</span>{' '}
              <span className="text-[#1C1812] dark:text-[#E8D8B5] capitalize font-semibold">
                {activeTab}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleSiteMode}
              aria-label={siteMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg bg-[#F6EEDB] dark:bg-[#171512] border border-[#8C6239]/25 dark:border-[#C9A44C]/25 hover:border-[#C9A44C] cursor-pointer"
            >
              {siteMode === 'dark' ? (
                <Sun className="w-4 h-4 text-[#E2C16B]" />
              ) : (
                <Moon className="w-4 h-4 text-[#8C6239]" />
              )}
            </button>

            <Link
              to={`/@${activeProfile.username}`}
              className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#F6EEDB] dark:bg-[#171512] border border-[#8C6239]/25 dark:border-[#C9A44C]/25 hover:border-[#C9A44C] transition-colors"
            >
              <AvatarMedallion
                avatarUrl={activeProfile.avatarUrl}
                displayName={activeProfile.displayName}
                sizeClass="w-7 h-7"
              />
              <span className="text-xs font-medium max-w-[110px] truncate">
                {activeProfile.displayName}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Welcome Temple Banner */}
              <div className="relative overflow-hidden rounded-2xl bg-[#14110D] text-[#E8D8B5] temple-border-gold p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <PyramidTempleScene className="absolute inset-0 w-full h-full opacity-45 pointer-events-none" />
                <div className="relative z-10">
                  <h1
                    className="text-2xl sm:text-3xl font-bold text-[#E2C16B]"
                    style={{ fontFamily: `'Cinzel', Georgia, serif` }}
                  >
                    Welcome back, {activeProfile.displayName}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#D8C3A5]/85 mt-1">
                    Here is your LinkHub portal performance and quick profile link.
                  </p>
                </div>

                <div className="relative z-10 flex items-center gap-3 bg-[#0C0B09]/85 backdrop-blur-sm px-4 py-3 rounded-xl border border-[#C9A44C]/35 shrink-0">
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#A79578]">Your Profile</div>
                    <div className="text-xs font-mono text-[#E2C16B] truncate max-w-[190px]">
                      /@{activeProfile.username}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyProfileUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
                  <div className="flex items-center justify-between text-xs text-[#5E4E38] dark:text-[#A79578]">
                    <span>Total Views</span>
                    <Eye className="w-4 h-4 text-[#C9A44C]" />
                  </div>
                  <div className="mt-3 text-2xl font-bold font-mono tabular-nums">
                    {loadingAnalytics ? '—' : (analytics?.totalViews ?? 0).toLocaleString()}
                  </div>
                  <div className="mt-1 text-xs text-[#5E4E38] dark:text-[#A79578]">
                    Last {analyticsRange === '7d' ? '7 days' : analyticsRange === '30d' ? '30 days' : '90 days'}
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
                  <div className="flex items-center justify-between text-xs text-[#5E4E38] dark:text-[#A79578]">
                    <span>Link Clicks</span>
                    <MousePointerClick className="w-4 h-4 text-[#C9A44C]" />
                  </div>
                  <div className="mt-3 text-2xl font-bold font-mono tabular-nums">
                    {loadingAnalytics ? '—' : (analytics?.totalClicks ?? 0).toLocaleString()}
                  </div>
                  <div className="mt-1 text-xs text-[#5E4E38] dark:text-[#A79578]">
                    Across {links.length} configured links
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
                  <div className="flex items-center justify-between text-xs text-[#5E4E38] dark:text-[#A79578]">
                    <span>CTR</span>
                    <TrendingUp className="w-4 h-4 text-[#C9A44C]" />
                  </div>
                  <div className="mt-3 text-2xl font-bold font-mono tabular-nums">
                    {loadingAnalytics ? '—' : `${analytics?.ctr ?? 0}%`}
                  </div>
                  <div className="mt-1 text-xs text-[#5E4E38] dark:text-[#A79578]">
                    Click-through ratio
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
                  <div className="flex items-center justify-between text-xs text-[#5E4E38] dark:text-[#A79578]">
                    <span>Period Growth</span>
                    <Calendar className="w-4 h-4 text-[#C9A44C]" />
                  </div>
                  <div className="mt-3 text-2xl font-bold font-mono tabular-nums text-[#8C6239] dark:text-[#E2C16B]">
                    {loadingAnalytics
                      ? '—'
                      : `${(analytics?.weekDeltaPercent ?? 0) >= 0 ? '+' : ''}${analytics?.weekDeltaPercent ?? 0}%`}
                  </div>
                  <div className="mt-1 text-xs text-[#5E4E38] dark:text-[#A79578]">
                    vs previous period
                  </div>
                </div>
              </div>

              {/* Activity Chart + Top Links Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <h2 className="text-sm font-semibold">Your Profile Activity</h2>
                    <select
                      value={analyticsRange}
                      onChange={(e) => setAnalyticsRange(e.target.value as '7d' | '30d' | 'all')}
                      aria-label="Analytics range"
                      className="px-2.5 py-1 rounded-lg text-xs bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25"
                    >
                      <option value="7d">Last 7 Days</option>
                      <option value="30d">Last 30 Days</option>
                      <option value="all">Last 90 Days</option>
                    </select>
                  </div>
                  <AnalyticsChart data={analytics?.dailySeries || []} showClicks />
                </div>

                <div className="lg:col-span-5 p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-sm font-semibold">Top Links</h2>
                      <button
                        type="button"
                        onClick={() => selectTab('links')}
                        className="text-xs text-[#8C6239] dark:text-[#C9A44C] hover:underline cursor-pointer"
                      >
                        Manage
                      </button>
                    </div>

                    {!analytics || analytics.topLinks.length === 0 ? (
                      <div className="py-10 text-center text-xs text-[#5E4E38] dark:text-[#A79578]">
                        No link clicks tracked yet.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {analytics.topLinks.slice(0, 4).map((l) => (
                          <div key={l.id} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="w-6 h-6 rounded bg-[#C9A44C]/15 text-[#8C6239] dark:text-[#C9A44C] flex items-center justify-center shrink-0">
                                  <LinkItemIcon icon={l.icon} className="w-3.5 h-3.5" />
                                </span>
                                <span className="font-medium truncate">{l.title}</span>
                              </div>
                              <span className="font-mono tabular-nums text-[#5E4E38] dark:text-[#A79578] shrink-0">
                                {l.clicks} clicks
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[#8C6239]/15 dark:bg-[#0C0B09] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#C9A44C]"
                                style={{ width: `${Math.max(4, l.sharePercent)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => selectTab('appearance')}
                    className="mt-6 w-full py-2 rounded-lg text-xs font-semibold border border-[#C9A44C]/40 hover:bg-[#C9A44C]/12 transition-colors cursor-pointer"
                  >
                    Customize Temple Theme
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'links' && (
            <LinksManagerTab
              links={links}
              socials={socials}
              onLinksChange={setLinks}
              onSocialsChange={setSocials}
            />
          )}

          {activeTab === 'appearance' && (
            <AppearanceTab
              profile={activeProfile}
              links={links}
              socials={socials}
              onProfileUpdated={handleProfileUpdated}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsTab
              analytics={analytics}
              loading={loadingAnalytics}
              range={analyticsRange}
              onRangeChange={setAnalyticsRange}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsTab
              profile={activeProfile}
              onProfileUpdated={handleProfileUpdated}
              onAccountDeleted={handleLogout}
            />
          )}
        </main>
      </div>
    </div>
  );
}
