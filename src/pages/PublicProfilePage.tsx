import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { LinkItem, PublicProfilePayload } from '../shared/types';
import { AnkhMark } from '../components/EgyptianMotifs';
import { ProfileRenderer } from '../components/ProfileRenderer';

export default function PublicProfilePage() {
  const params = useParams();
  const rawHandle = params.username || '';
  const username = rawHandle.replace(/^@/, '').toLowerCase();

  const [data, setData] = useState<PublicProfilePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    if (!username) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setNotFound(false);

    apiRequest<PublicProfilePayload>(`/api/public/profile/${encodeURIComponent(username)}`)
      .then((res) => {
        if (!active) return;
        setData(res);

        // Dynamic SEO title & meta tags
        const title = `${res.profile.displayName} (@${res.profile.username}) — LinkHub`;
        const desc = res.profile.bio || `Explore ${res.profile.displayName}'s links on LinkHub.`;
        document.title = title;
        const setMeta = (selector: string, val: string) => {
          const el = document.querySelector(selector);
          if (el) el.setAttribute('content', val);
        };
        setMeta('meta[name="description"]', desc);
        setMeta('meta[property="og:title"]', title);
        setMeta('meta[property="og:description"]', desc);

        // Track profile view once per browser session for this username
        const dedupeKey = `lh_viewed_${res.profile.username}`;
        if (!sessionStorage.getItem(dedupeKey)) {
          sessionStorage.setItem(dedupeKey, '1');
          fetch('/api/analytics/track', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: res.profile.username,
              eventType: 'profile_view',
              referrer: document.referrer || '',
            }),
            keepalive: true,
          }).catch(() => {});
        }
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      document.title = 'LinkHub — Ancient Egyptian Art Link-in-Bio Platform';
    };
  }, [username]);

  const handleLinkClick = (link: LinkItem) => {
    if (!data) return;
    const payload = JSON.stringify({
      username: data.profile.username,
      eventType: 'link_click',
      linkId: link.id,
      referrer: document.referrer || '',
    });

    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics/track', blob);
    } else {
      fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share && data) {
      try {
        await navigator.share({
          title: `${data.profile.displayName} on LinkHub`,
          text: data.profile.bio || `Check out @${data.profile.username} on LinkHub`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0C0B09] text-[#E8D8B5] flex flex-col items-center justify-center p-6">
        <AnkhMark className="w-10 h-10 text-[#C9A44C] animate-pulse" />
        <p className="mt-3 text-sm text-[#A79578]">Opening portal...</p>
      </div>
    );
  }

  if (notFound || !data) {
    return (
      <div className="min-h-screen bg-[#0C0B09] text-[#E8D8B5] flex flex-col items-center justify-center p-6 text-center">
        <AnkhMark className="w-12 h-12 text-[#C9A44C] mb-4" />
        <h1 className="text-2xl font-bold text-[#E2C16B]" style={{ fontFamily: `'Cinzel', Georgia, serif` }}>
          Portal Not Found
        </h1>
        <p className="mt-2 text-sm text-[#A79578] max-w-sm">
          The handle <span className="font-mono text-[#E8D8B5]">/@{username}</span> has not been claimed yet.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-[#C9A44C]/40 text-[#E8D8B5] hover:bg-[#171512]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <Link
            to="/auth?mode=signup"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B]"
          >
            Claim /@{username}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <ProfileRenderer
        profile={data.profile}
        links={data.links}
        socials={data.socials}
        onLinkClick={handleLinkClick}
        onShare={handleShare}
        shareCopied={shareCopied}
      />
    </div>
  );
}
