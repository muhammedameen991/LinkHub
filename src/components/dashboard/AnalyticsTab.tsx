import React from 'react';
import { Download, Monitor, Smartphone } from 'lucide-react';
import type { AnalyticsSummary } from '../../shared/types';
import { AnalyticsChart } from '../AnalyticsChart';
import { LinkItemIcon } from '../SocialAndLinkIcons';

interface AnalyticsTabProps {
  analytics: AnalyticsSummary | null;
  loading: boolean;
  range: '7d' | '30d' | 'all';
  onRangeChange: (range: '7d' | '30d' | 'all') => void;
}

export function AnalyticsTab({ analytics, loading, range, onRangeChange }: AnalyticsTabProps) {
  const handleDownloadCsv = () => {
    if (!analytics) return;
    const rows = [
      ['Date', 'Profile Views', 'Link Clicks'],
      ...analytics.dailySeries.map((d) => [d.day, String(d.views), String(d.clicks)]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `linkhub-analytics-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalDevices =
    (analytics?.deviceBreakdown.mobile || 0) + (analytics?.deviceBreakdown.desktop || 0);
  const mobilePct =
    totalDevices > 0 ? Math.round(((analytics?.deviceBreakdown.mobile || 0) / totalDevices) * 100) : 0;
  const desktopPct = totalDevices > 0 ? 100 - mobilePct : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2
            className="text-xl font-bold text-[#8C6239] dark:text-[#E2C16B]"
            style={{ fontFamily: `'Cinzel', Georgia, serif` }}
          >
            Analytics & Performance
          </h2>
          <p className="text-xs text-[#5E4E38] dark:text-[#A79578] mt-1">
            Live profile visits, click-through rate, referrers, and link performance.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EFE4CC] dark:bg-[#171512] border border-[#8C6239]/25 dark:border-[#C9A44C]/25">
            {(['7d', '30d', 'all'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onRangeChange(r)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  range === r
                    ? 'bg-[#C9A44C] text-[#0C0B09]'
                    : 'text-[#5E4E38] dark:text-[#A79578] hover:text-[#1C1812] dark:hover:text-[#E8D8B5]'
                }`}
              >
                {r === '7d' ? 'Last 7 Days' : r === '30d' ? 'Last 30 Days' : '90 Days'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={!analytics}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#EFE4CC] dark:bg-[#171512] border border-[#8C6239]/25 dark:border-[#C9A44C]/25 hover:border-[#C9A44C] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-[#C9A44C]" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* Main Views + Clicks Chart */}
      <div className="p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h3 className="text-sm font-semibold">Daily Views & Link Clicks</h3>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#C9A44C] inline-block" />
              <span>Views</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#5D87B4] inline-block" />
              <span>Clicks</span>
            </span>
          </div>
        </div>

        {loading ? (
          <div className="h-[220px] rounded-lg bg-[#C9A44C]/10 animate-pulse" />
        ) : (
          <AnalyticsChart data={analytics?.dailySeries || []} showClicks height={240} />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Links Table */}
        <div className="lg:col-span-7 p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
          <h3 className="text-sm font-semibold mb-4">Link Click Breakdown</h3>
          {!analytics || analytics.topLinks.length === 0 ? (
            <p className="text-xs text-[#5E4E38] dark:text-[#A79578] py-8 text-center">
              Share your profile to start collecting click metrics.
            </p>
          ) : (
            <div className="space-y-3.5">
              {analytics.topLinks.map((item) => (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded bg-[#C9A44C]/15 text-[#8C6239] dark:text-[#C9A44C] flex items-center justify-center shrink-0">
                        <LinkItemIcon icon={item.icon} className="w-3.5 h-3.5" />
                      </span>
                      <span className="font-medium truncate">{item.title}</span>
                    </div>
                    <div className="font-mono tabular-nums text-[#5E4E38] dark:text-[#D8C3A5] shrink-0">
                      {item.clicks} clicks · {item.sharePercent}%
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#8C6239]/15 dark:bg-[#0C0B09] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C9A44C]"
                      style={{ width: `${Math.max(4, item.sharePercent)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Devices & Referrers */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
            <h3 className="text-sm font-semibold mb-4">Visitor Devices</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#C9A44C]" />
                  <span>Mobile</span>
                </span>
                <span className="font-mono tabular-nums">
                  {analytics?.deviceBreakdown.mobile || 0} ({mobilePct}%)
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-[#5D87B4]" />
                  <span>Desktop</span>
                </span>
                <span className="font-mono tabular-nums">
                  {analytics?.deviceBreakdown.desktop || 0} ({desktopPct}%)
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold">
            <h3 className="text-sm font-semibold mb-4">Top Referrers</h3>
            {!analytics || analytics.recentReferrers.length === 0 ? (
              <p className="text-xs text-[#5E4E38] dark:text-[#A79578]">No referrer data yet.</p>
            ) : (
              <div className="space-y-2.5">
                {analytics.recentReferrers.map((r) => (
                  <div key={r.referrer} className="flex items-center justify-between text-xs">
                    <span className="font-mono truncate">{r.referrer}</span>
                    <span className="font-mono tabular-nums text-[#8C6239] dark:text-[#C9A44C]">
                      {r.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
