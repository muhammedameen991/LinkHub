import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CalendarClock,
  Check,
  Edit3,
  ExternalLink,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import { LINK_ICON_OPTIONS, SOCIAL_PLATFORMS } from '../../shared/themes';
import type { LinkIconType, LinkItem, SocialLinkItem, SocialPlatform } from '../../shared/types';
import { LinkItemIcon, SocialPlatformIcon } from '../SocialAndLinkIcons';

interface LinksManagerTabProps {
  links: LinkItem[];
  socials: SocialLinkItem[];
  onLinksChange: (links: LinkItem[]) => void;
  onSocialsChange: (socials: SocialLinkItem[]) => void;
}

interface LinkFormState {
  title: string;
  url: string;
  description: string;
  thumbnailUrl: string;
  icon: LinkIconType;
  enabled: boolean;
  scheduleStart: string;
  scheduleEnd: string;
}

const EMPTY_FORM: LinkFormState = {
  title: '',
  url: '',
  description: '',
  thumbnailUrl: '',
  icon: 'globe',
  enabled: true,
  scheduleStart: '',
  scheduleEnd: '',
};

function toLocalDatetimeValue(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function LinksManagerTab({
  links,
  socials,
  onLinksChange,
  onSocialsChange,
}: LinksManagerTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<LinkFormState>(EMPTY_FORM);
  const [savingLink, setSavingLink] = useState(false);
  const [linkError, setLinkError] = useState('');

  // Social links draft state
  const [socialDrafts, setSocialDrafts] = useState<Record<SocialPlatform, { url: string; enabled: boolean }>>(() => {
    const map = {} as Record<SocialPlatform, { url: string; enabled: boolean }>;
    for (const p of SOCIAL_PLATFORMS) {
      const existing = socials.find((s) => s.platform === p.id);
      map[p.id] = {
        url: existing?.url || '',
        enabled: existing ? existing.enabled : true,
      };
    }
    return map;
  });
  const [savingSocials, setSavingSocials] = useState(false);
  const [socialsMessage, setSocialsMessage] = useState('');
  const [socialsError, setSocialsError] = useState('');

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setLinkError('');
    setModalOpen(true);
  };

  const openEditModal = (link: LinkItem) => {
    setEditingId(link.id);
    setForm({
      title: link.title,
      url: link.url,
      description: link.description,
      thumbnailUrl: link.thumbnailUrl,
      icon: link.icon,
      enabled: link.enabled,
      scheduleStart: toLocalDatetimeValue(link.scheduleStart),
      scheduleEnd: toLocalDatetimeValue(link.scheduleEnd),
    });
    setLinkError('');
    setModalOpen(true);
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkError('');
    setSavingLink(true);

    const payload = {
      title: form.title.trim(),
      url: form.url.trim(),
      description: form.description.trim(),
      thumbnailUrl: form.thumbnailUrl.trim(),
      icon: form.icon,
      enabled: form.enabled,
      scheduleStart: form.scheduleStart ? new Date(form.scheduleStart).toISOString() : null,
      scheduleEnd: form.scheduleEnd ? new Date(form.scheduleEnd).toISOString() : null,
    };

    try {
      if (editingId) {
        const res = await apiRequest<{ link: LinkItem }>(`/api/links/${editingId}`, {
          method: 'PATCH',
          body: payload,
        });
        onLinksChange(links.map((l) => (l.id === editingId ? res.link : l)));
      } else {
        const res = await apiRequest<{ link: LinkItem }>('/api/links', {
          method: 'POST',
          body: payload,
        });
        onLinksChange([...links, res.link]);
      }
      setModalOpen(false);
    } catch (err) {
      setLinkError(err instanceof ApiError ? err.message : 'Failed to save link.');
    } finally {
      setSavingLink(false);
    }
  };

  const handleToggleEnabled = async (link: LinkItem) => {
    try {
      const res = await apiRequest<{ link: LinkItem }>(`/api/links/${link.id}`, {
        method: 'PATCH',
        body: { enabled: !link.enabled },
      });
      onLinksChange(links.map((l) => (l.id === link.id ? res.link : l)));
    } catch {
      // Keep previous state on failure
    }
  };

  const handleDeleteLink = async (id: string) => {
    try {
      await apiRequest(`/api/links/${id}`, { method: 'DELETE' });
      onLinksChange(links.filter((l) => l.id !== id));
    } catch {
      // Ignore error
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= links.length) return;
    const reordered = [...links];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    onLinksChange(reordered);

    try {
      const res = await apiRequest<{ links: LinkItem[] }>('/api/links/reorder', {
        method: 'PATCH',
        body: { orderedIds: reordered.map((l) => l.id) },
      });
      onLinksChange(res.links);
    } catch {
      // Keep optimistic order or refresh
    }
  };

  const handleSaveSocials = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSocials(true);
    setSocialsMessage('');
    setSocialsError('');

    const payload = SOCIAL_PLATFORMS.map((p) => ({
      platform: p.id,
      url: socialDrafts[p.id]?.url.trim() || '',
      label: p.label,
      enabled: socialDrafts[p.id]?.enabled ?? true,
    })).filter((s) => s.url !== '');

    try {
      const res = await apiRequest<{ socials: SocialLinkItem[] }>('/api/socials', {
        method: 'PUT',
        body: { socials: payload },
      });
      onSocialsChange(res.socials);
      setSocialsMessage('Social links saved.');
      setTimeout(() => setSocialsMessage(''), 2500);
    } catch (err) {
      setSocialsError(err instanceof ApiError ? err.message : 'Failed to save social links.');
    } finally {
      setSavingSocials(false);
    }
  };

  const getScheduleBadge = (link: LinkItem) => {
    const now = Date.now();
    if (!link.enabled) return 'Hidden';
    if (link.scheduleStart && Date.parse(link.scheduleStart) > now) return 'Scheduled';
    if (link.scheduleEnd && Date.parse(link.scheduleEnd) < now) return 'Expired';
    if (link.scheduleStart || link.scheduleEnd) return 'Active window';
    return 'Live';
  };

  return (
    <div className="space-y-8">
      {/* Custom Links Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#8C6239] dark:text-[#E2C16B]" style={{ fontFamily: `'Cinzel', Georgia, serif` }}>
            Manage Links
          </h2>
          <p className="text-xs text-[#5E4E38] dark:text-[#A79578] mt-1">
            Add, reorder, schedule, or customize link cards displayed on your profile.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Link</span>
        </button>
      </div>

      {/* Links List */}
      {links.length === 0 ? (
        <div className="p-10 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold text-center">
          <p className="text-sm font-medium">You have not added any links yet.</p>
          <p className="text-xs text-[#5E4E38] dark:text-[#A79578] mt-1">
            Create your first link card to populate your public portal.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#C9A44C] text-[#0C0B09] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add First Link</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {links.map((link, idx) => (
            <div
              key={link.id}
              className="p-4 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label="Move link up"
                    className="p-1 rounded hover:bg-[#C9A44C]/15 disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === links.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label="Move link down"
                    className="p-1 rounded hover:bg-[#C9A44C]/15 disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="w-10 h-10 rounded-lg bg-[#C9A44C]/15 text-[#8C6239] dark:text-[#C9A44C] flex items-center justify-center shrink-0">
                  <LinkItemIcon icon={link.icon} className="w-5 h-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold truncate">{link.title}</h3>
                    <span className="text-xs text-[#5E4E38] dark:text-[#A79578]">·</span>
                    <span className="text-xs text-[#8C6239] dark:text-[#C9A44C] font-tabular shrink-0">
                      {getScheduleBadge(link)}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-[#5E4E38] dark:text-[#A79578] truncate mt-0.5">
                    {link.url}
                  </p>
                  {link.description && (
                    <p className="text-xs text-[#5E4E38]/80 dark:text-[#A79578]/80 truncate mt-0.5">
                      {link.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 shrink-0">
                <span className="text-xs font-mono tabular-nums text-[#5E4E38] dark:text-[#A79578] mr-1">
                  {link.clicksCount} clicks
                </span>

                <button
                  type="button"
                  onClick={() => handleToggleEnabled(link)}
                  aria-label={link.enabled ? 'Disable link' : 'Enable link'}
                  className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                    link.enabled ? 'bg-[#C9A44C]' : 'bg-[#8C6239]/30 dark:bg-[#2B261E]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-[#0C0B09] transition-transform ${
                      link.enabled ? 'left-5' : 'left-0.5'
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => openEditModal(link)}
                  aria-label="Edit link"
                  className="p-2 rounded-lg hover:bg-[#C9A44C]/15 text-[#5E4E38] dark:text-[#D8C3A5] cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open link in new tab"
                  className="p-2 rounded-lg hover:bg-[#C9A44C]/15 text-[#5E4E38] dark:text-[#D8C3A5]"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() => handleDeleteLink(link.id)}
                  aria-label="Delete link"
                  className="p-2 rounded-lg hover:bg-red-500/15 text-red-600 dark:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Social Links Section */}
      <form
        onSubmit={handleSaveSocials}
        className="p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#8C6239] dark:text-[#E2C16B]" style={{ fontFamily: `'Cinzel', Georgia, serif` }}>
              Social Links Bar
            </h3>
            <p className="text-xs text-[#5E4E38] dark:text-[#A79578] mt-0.5">
              Add your social profiles to render quick circular medallions below your bio.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingSocials}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{savingSocials ? 'Saving...' : 'Save Socials'}</span>
          </button>
        </div>

        {socialsError && <p className="text-xs text-red-500">{socialsError}</p>}
        {socialsMessage && <p className="text-xs text-emerald-500">{socialsMessage}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SOCIAL_PLATFORMS.map((p) => {
            const draft = socialDrafts[p.id] || { url: '', enabled: true };
            return (
              <div key={p.id} className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#C9A44C]/15 text-[#8C6239] dark:text-[#C9A44C] flex items-center justify-center shrink-0">
                  <SocialPlatformIcon platform={p.id} className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <input
                    type="url"
                    value={draft.url}
                    onChange={(e) =>
                      setSocialDrafts((prev) => ({
                        ...prev,
                        [p.id]: { ...draft, url: e.target.value },
                      }))
                    }
                    placeholder={`${p.label} — ${p.placeholder}`}
                    className="w-full px-3 py-2 rounded-lg text-xs bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25 focus:outline-none focus:border-[#C9A44C]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </form>

      {/* Add / Edit Link Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#F4ECD8] dark:bg-[#171512] temple-border-gold shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#8C6239]/20 dark:border-[#C9A44C]/20 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#8C6239] dark:text-[#E2C16B]" style={{ fontFamily: `'Cinzel', Georgia, serif` }}>
                {editingId ? 'Edit Link' : 'Add New Link'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg hover:bg-[#C9A44C]/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveLink} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              {linkError && (
                <div className="p-3 rounded-lg bg-red-950/50 border border-red-500/40 text-red-200 text-xs">
                  {linkError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium mb-1">Title</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="My YouTube Channel"
                  className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/30 dark:border-[#C9A44C]/30 focus:outline-none focus:border-[#C9A44C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Destination URL</label>
                <input
                  type="url"
                  required
                  value={form.url}
                  onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
                  placeholder="https://youtube.com/@yourchannel"
                  className="w-full px-3 py-2 rounded-lg text-sm font-mono bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/30 dark:border-[#C9A44C]/30 focus:outline-none focus:border-[#C9A44C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Description (Optional)</label>
                <input
                  type="text"
                  maxLength={180}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Short subtitle shown under the link title"
                  className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/30 dark:border-[#C9A44C]/30 focus:outline-none focus:border-[#C9A44C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium mb-1">Icon</label>
                  <select
                    value={form.icon}
                    onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value as LinkIconType }))}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/30 dark:border-[#C9A44C]/30 focus:outline-none focus:border-[#C9A44C]"
                  >
                    {LINK_ICON_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Thumbnail Image URL (Optional)</label>
                  <input
                    type="url"
                    value={form.thumbnailUrl}
                    onChange={(e) => setForm((f) => ({ ...f, thumbnailUrl: e.target.value }))}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/30 dark:border-[#C9A44C]/30 focus:outline-none focus:border-[#C9A44C]"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-[#8C6239]/15 dark:border-[#C9A44C]/15">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8C6239] dark:text-[#C9A44C] mb-2">
                  <CalendarClock className="w-3.5 h-3.5" />
                  <span>Link Scheduling (Optional)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
                      Visible From
                    </label>
                    <input
                      type="datetime-local"
                      value={form.scheduleStart}
                      onChange={(e) => setForm((f) => ({ ...f, scheduleStart: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg text-xs bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/30 dark:border-[#C9A44C]/30 focus:outline-none focus:border-[#C9A44C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
                      Visible Until
                    </label>
                    <input
                      type="datetime-local"
                      value={form.scheduleEnd}
                      onChange={(e) => setForm((f) => ({ ...f, scheduleEnd: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg text-xs bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/30 dark:border-[#C9A44C]/30 focus:outline-none focus:border-[#C9A44C]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#8C6239]/30 dark:border-[#C9A44C]/30 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingLink}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B] cursor-pointer"
                >
                  {savingLink ? 'Saving...' : editingId ? 'Save Changes' : 'Create Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
