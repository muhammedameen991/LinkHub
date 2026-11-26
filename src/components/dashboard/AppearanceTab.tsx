import React, { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { AVATAR_PRESETS, FONT_OPTIONS, THEME_LIST } from '../../shared/themes';
import type {
  ButtonBorder,
  ButtonStyle,
  LayoutStyle,
  LinkItem,
  OrnamentType,
  SocialLinkItem,
  UserProfile,
} from '../../shared/types';
import { AvatarMedallion } from '../EgyptianMotifs';
import { ProfileRenderer } from '../ProfileRenderer';

interface AppearanceTabProps {
  profile: UserProfile;
  links: LinkItem[];
  socials: SocialLinkItem[];
  onProfileUpdated: (profile: UserProfile) => void;
}

export function AppearanceTab({
  profile,
  links,
  socials,
  onProfileUpdated,
}: AppearanceTabProps) {
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedMsg('');

    try {
      const res = await apiRequest<{ profile: UserProfile }>('/api/profile', {
        method: 'PATCH',
        body: {
          displayName: draft.displayName,
          bio: draft.bio,
          avatarUrl: draft.avatarUrl,
          themeId: draft.themeId,
          customBg: draft.customBg,
          customAccent: draft.customAccent,
          customText: draft.customText,
          fontFamily: draft.fontFamily,
          buttonStyle: draft.buttonStyle,
          buttonBorder: draft.buttonBorder,
          ornament: draft.ornament,
          layoutStyle: draft.layoutStyle,
        },
      });
      onProfileUpdated(res.profile);
      setDraft(res.profile);
      setSavedMsg('Appearance updated.');
      setTimeout(() => setSavedMsg(''), 2500);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save appearance.');
    } finally {
      setSaving(false);
    }
  };

  const activeLinks = links.filter((l) => l.enabled);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      <form onSubmit={handleSave} className="xl:col-span-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2
              className="text-xl font-bold text-[#8C6239] dark:text-[#E2C16B]"
              style={{ fontFamily: `'Cinzel', Georgia, serif` }}
            >
              Appearance & Themes
            </h2>
            <p className="text-xs text-[#5E4E38] dark:text-[#A79578] mt-1">
              Customize your Egyptian theme, typography, buttons, and ornaments.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Appearance'}</span>
          </button>
        </div>

        {error && <p className="text-xs text-red-500">{error}</p>}
        {savedMsg && <p className="text-xs text-emerald-500">{savedMsg}</p>}

        {/* Profile Identity */}
        <div className="p-5 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold space-y-4">
          <h3 className="text-sm font-semibold">Profile Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
                Display Name
              </label>
              <input
                type="text"
                maxLength={60}
                value={draft.displayName}
                onChange={(e) => setDraft((d) => ({ ...d, displayName: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25 focus:outline-none focus:border-[#C9A44C]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
                Custom Avatar Image URL
              </label>
              <input
                type="text"
                value={draft.avatarUrl.startsWith('preset:') ? '' : draft.avatarUrl}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    avatarUrl: e.target.value.trim() || 'preset:anubis',
                  }))
                }
                placeholder="https://... (or pick a medallion below)"
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25 focus:outline-none focus:border-[#C9A44C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1.5">
              Egyptian Medallion Avatars
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {AVATAR_PRESETS.map((preset) => {
                const selected = draft.avatarUrl === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, avatarUrl: preset }))}
                    className={`p-1 rounded-full border-2 transition-all cursor-pointer ${
                      selected ? 'border-[#C9A44C] scale-105' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <AvatarMedallion avatarUrl={preset} displayName={preset} sizeClass="w-11 h-11" />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">Bio</label>
            <textarea
              rows={2}
              maxLength={240}
              value={draft.bio}
              onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25 focus:outline-none focus:border-[#C9A44C]"
            />
          </div>
        </div>

        {/* Ready-Made Egyptian Themes */}
        <div className="p-5 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold space-y-4">
          <h3 className="text-sm font-semibold">Egyptian Themes</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {THEME_LIST.map((theme) => {
              const active = draft.themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, themeId: theme.id }))}
                  className={`p-3 rounded-xl text-left flex items-center gap-3 border transition-all cursor-pointer ${
                    active
                      ? 'border-[#C9A44C] bg-[#F6EEDB] dark:bg-[#211C14]'
                      : 'border-[#8C6239]/20 dark:border-[#C9A44C]/18 hover:border-[#C9A44C]/55'
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-lg shrink-0 border border-[#C9A44C]/35 flex items-end justify-center overflow-hidden"
                    style={{ background: theme.previewSky }}
                  >
                    <svg viewBox="0 0 40 28" className="w-full h-7">
                      <polygon points="20,4 4,28 36,28" fill={theme.previewPyramid} />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{theme.name}</div>
                    <div className="text-[11px] text-[#5E4E38] dark:text-[#A79578] truncate">
                      {theme.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Colors, Typography & Buttons */}
        <div className="p-5 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Typography, Buttons & Custom Colors</h3>
            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, customBg: '', customAccent: '', customText: '' }))}
              className="inline-flex items-center gap-1 text-xs text-[#8C6239] dark:text-[#C9A44C] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Custom Colors</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
                Background Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={draft.customBg || '#0C0B09'}
                  onChange={(e) => setDraft((d) => ({ ...d, customBg: e.target.value.toUpperCase() }))}
                  className="w-9 h-9 rounded cursor-pointer bg-transparent border-0"
                />
                <input
                  type="text"
                  value={draft.customBg}
                  onChange={(e) => setDraft((d) => ({ ...d, customBg: e.target.value }))}
                  placeholder="Theme default"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
                Accent Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={draft.customAccent || '#C9A44C'}
                  onChange={(e) => setDraft((d) => ({ ...d, customAccent: e.target.value.toUpperCase() }))}
                  className="w-9 h-9 rounded cursor-pointer bg-transparent border-0"
                />
                <input
                  type="text"
                  value={draft.customAccent}
                  onChange={(e) => setDraft((d) => ({ ...d, customAccent: e.target.value }))}
                  placeholder="Theme default"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
                Text Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={draft.customText || '#E8D8B5'}
                  onChange={(e) => setDraft((d) => ({ ...d, customText: e.target.value.toUpperCase() }))}
                  className="w-9 h-9 rounded cursor-pointer bg-transparent border-0"
                />
                <input
                  type="text"
                  value={draft.customText}
                  onChange={(e) => setDraft((d) => ({ ...d, customText: e.target.value }))}
                  placeholder="Theme default"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">Font</label>
              <select
                value={draft.fontFamily}
                onChange={(e) => setDraft((d) => ({ ...d, fontFamily: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label} ({f.sample})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
                Decorative Ornament
              </label>
              <select
                value={draft.ornament}
                onChange={(e) => setDraft((d) => ({ ...d, ornament: e.target.value as OrnamentType }))}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25"
              >
                <option value="eye_of_horus">Eye of Horus</option>
                <option value="ankh">Ankh Emblem</option>
                <option value="winged_sun">Winged Sun Disk</option>
                <option value="lotus">Sacred Lotus</option>
                <option value="none">None</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
                Button Shape
              </label>
              <select
                value={draft.buttonStyle}
                onChange={(e) => setDraft((d) => ({ ...d, buttonStyle: e.target.value as ButtonStyle }))}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25"
              >
                <option value="rounded">Rounded Tablet</option>
                <option value="pill">Pill Capsule</option>
                <option value="sharp">Sharp Stone</option>
                <option value="carved">Carved Frame</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
                Button Border
              </label>
              <select
                value={draft.buttonBorder}
                onChange={(e) => setDraft((d) => ({ ...d, buttonBorder: e.target.value as ButtonBorder }))}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25"
              >
                <option value="gold">Pharaoh Gold</option>
                <option value="subtle">Subtle Hairline</option>
                <option value="glow">Solar Glow</option>
                <option value="double">Double Temple Frame</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">Layout</label>
              <div className="grid grid-cols-3 gap-2">
                {(['classic', 'compact', 'cards'] as LayoutStyle[]).map((layout) => (
                  <button
                    key={layout}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, layoutStyle: layout }))}
                    className={`py-2 px-3 rounded-lg text-xs font-medium capitalize border cursor-pointer ${
                      draft.layoutStyle === layout
                        ? 'bg-[#C9A44C] text-[#0C0B09] border-[#C9A44C]'
                        : 'bg-[#F6EEDB] dark:bg-[#0C0B09] border-[#8C6239]/25 dark:border-[#C9A44C]/25'
                    }`}
                  >
                    {layout}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Live Interactive Phone Preview */}
      <div className="xl:col-span-5 flex flex-col items-center sticky top-24">
        <p className="text-xs font-medium text-[#5E4E38] dark:text-[#A79578] mb-3">
          Live Profile Preview
        </p>
        <div className="w-full max-w-[320px] rounded-[2.25rem] p-2.5 bg-[#1B1813] border-2 border-[#C9A44C]/45 shadow-2xl">
          <div className="rounded-[1.75rem] overflow-hidden h-[560px] overflow-y-auto">
            <ProfileRenderer
              profile={draft}
              links={activeLinks}
              socials={socials}
              previewMode
            />
          </div>
        </div>
      </div>
    </div>
  );
}
