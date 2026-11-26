import React, { useState } from 'react';
import { ArrowRight, Check, Share2 } from 'lucide-react';
import { EGYPTIAN_THEMES } from '../shared/themes';
import type { LinkItem, SocialLinkItem, UserProfile } from '../shared/types';
import { AvatarMedallion, ProfileOrnament, WingedSunDisk } from './EgyptianMotifs';
import { LinkItemIcon, SocialPlatformIcon } from './SocialAndLinkIcons';

interface ProfileRendererProps {
  profile: UserProfile;
  links: LinkItem[];
  socials: SocialLinkItem[];
  onLinkClick?: (link: LinkItem) => void;
  previewMode?: boolean;
  onShare?: () => void;
  shareCopied?: boolean;
}

export function ProfileRenderer({
  profile,
  links,
  socials,
  onLinkClick,
  previewMode = false,
  onShare,
  shareCopied = false,
}: ProfileRendererProps) {
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});
  const theme = EGYPTIAN_THEMES[profile.themeId] || EGYPTIAN_THEMES['pharaoh-gold'];

  const backgroundStyle = profile.customBg
    ? { background: profile.customBg }
    : { background: theme.bgGradient };

  const accent = profile.customAccent || theme.accentColor;
  const textColor = profile.customText || theme.textColor;
  const mutedColor = profile.customText ? `${profile.customText}B3` : theme.mutedTextColor;

  const buttonRadiusClass =
    profile.buttonStyle === 'pill'
      ? 'rounded-full'
      : profile.buttonStyle === 'sharp'
        ? 'rounded-sm'
        : profile.buttonStyle === 'carved'
          ? 'rounded-md'
          : 'rounded-xl';

  const getButtonBorderStyle = (): React.CSSProperties => {
    if (profile.buttonBorder === 'glow') {
      return {
        border: `1px solid ${accent}`,
        boxShadow: `0 0 18px ${accent}33`,
      };
    }
    if (profile.buttonBorder === 'double') {
      return {
        border: `2px double ${accent}`,
      };
    }
    if (profile.buttonBorder === 'subtle') {
      return {
        border: `1px solid ${theme.isLight ? 'rgba(30,25,18,0.16)' : 'rgba(255,255,255,0.12)'}`,
      };
    }
    return {
      border: `1px solid ${accent}66`,
    };
  };

  const isCompact = profile.layoutStyle === 'compact';
  const isCards = profile.layoutStyle === 'cards';

  return (
    <div
      className="w-full min-h-full relative overflow-hidden flex flex-col items-center justify-between"
      style={{
        ...backgroundStyle,
        color: textColor,
        fontFamily: `'${profile.fontFamily || 'Plus Jakarta Sans'}', sans-serif`,
      }}
    >
      {/* Subtle Egyptian radial header glow */}
      <div
        className="absolute inset-x-0 top-0 h-56 pointer-events-none opacity-45"
        style={{
          background: `radial-gradient(circle at 50% 0%, ${accent}40 0%, transparent 72%)`,
        }}
      />

      <div
        className={`relative z-10 w-full ${previewMode ? 'px-4 py-6' : 'max-w-lg px-5 py-10 sm:py-14'} flex flex-col items-center`}
      >
        {/* Top Action Row (only on full public page) */}
        {!previewMode && onShare && (
          <div className="w-full flex items-center justify-end mb-4">
            <button
              type="button"
              onClick={onShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: `${accent}18`,
                color: textColor,
                border: `1px solid ${accent}45`,
              }}
            >
              {shareCopied ? <Check className="w-3.5 h-3.5" style={{ color: accent }} /> : <Share2 className="w-3.5 h-3.5" style={{ color: accent }} />}
              <span>{shareCopied ? 'Link Copied' : 'Share'}</span>
            </button>
          </div>
        )}

        {/* Ornament */}
        {profile.ornament !== 'none' && (
          <div className="mb-3 flex items-center justify-center">
            <ProfileOrnament type={profile.ornament} color={accent} />
          </div>
        )}

        {/* Avatar */}
        <AvatarMedallion
          avatarUrl={profile.avatarUrl}
          displayName={profile.displayName}
          accentColor={accent}
          sizeClass={previewMode ? 'w-16 h-16' : 'w-22 h-22'}
        />

        {/* Name & Bio */}
        <div className="mt-4 text-center max-w-md">
          <div className="inline-flex items-center justify-center gap-1.5">
            <h1
              className={`${previewMode ? 'text-lg' : 'text-2xl sm:text-3xl'} font-bold tracking-tight`}
              style={{ fontFamily: `'Cinzel', Georgia, serif` }}
            >
              {profile.displayName}
            </h1>
            {profile.verified && (
              <span
                title="Verified Creator"
                className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px]"
                style={{ backgroundColor: accent, color: theme.isLight ? '#FFF' : '#0C0B09' }}
              >
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
            )}
          </div>
          <p className="text-xs mt-1 opacity-75 font-mono">@{profile.username}</p>
          {profile.bio && (
            <p
              className={`${previewMode ? 'text-xs' : 'text-sm'} mt-2.5 leading-relaxed`}
              style={{ color: mutedColor }}
            >
              {profile.bio}
            </p>
          )}
        </div>

        {/* Social Links Row */}
        {socials.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {socials.map((s) => (
              <a
                key={s.id}
                href={previewMode ? undefined : s.url}
                target={previewMode ? undefined : '_blank'}
                rel={previewMode ? undefined : 'noopener noreferrer'}
                onClick={(e) => {
                  if (previewMode) e.preventDefault();
                }}
                aria-label={s.label || s.platform}
                title={s.label || s.platform}
                className="w-9 h-9 rounded-full flex items-center justify-center transition-transform duration-150 hover:-translate-y-0.5"
                style={{
                  backgroundColor: theme.surfaceBg,
                  color: accent,
                  border: `1px solid ${accent}4D`,
                }}
              >
                <SocialPlatformIcon platform={s.platform} className="w-4 h-4" />
              </a>
            ))}
          </div>
        )}

        {/* Custom Link Cards */}
        <div className={`w-full mt-6 ${isCompact ? 'space-y-2.5' : 'space-y-3.5'}`}>
          {links.length === 0 ? (
            <div
              className="w-full py-8 px-4 text-center rounded-xl text-sm"
              style={{
                backgroundColor: theme.surfaceBg,
                border: `1px dashed ${accent}40`,
                color: mutedColor,
              }}
            >
              No active links published yet.
            </div>
          ) : (
            links.map((link) => {
              const showThumb = Boolean(link.thumbnailUrl && !failedThumbIds[link.id]);
              return (
                <a
                  key={link.id}
                  href={previewMode ? undefined : link.url}
                  target={previewMode ? undefined : '_blank'}
                  rel={previewMode ? undefined : 'noopener noreferrer'}
                  onClick={(e) => {
                    if (previewMode) {
                      e.preventDefault();
                      return;
                    }
                    onLinkClick?.(link);
                  }}
                  className={`group block w-full ${buttonRadiusClass} transition-all duration-150 hover:-translate-y-0.5 ${
                    isCompact ? 'px-4 py-3' : isCards ? 'p-4' : 'px-4 py-3.5'
                  }`}
                  style={{
                    backgroundColor: theme.surfaceBg,
                    color: textColor,
                    ...getButtonBorderStyle(),
                  }}
                >
                  <div className="flex items-center gap-3.5">
                    {showThumb ? (
                      <img
                        src={link.thumbnailUrl}
                        alt={link.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedThumbIds((prev) => ({
                            ...prev,
                            [link.id]: true,
                          }))
                        }
                        className="w-10 h-10 rounded-lg object-cover shrink-0 border"
                        style={{ borderColor: `${accent}45` }}
                      />
                    ) : (
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${accent}1F`,
                          color: accent,
                        }}
                      >
                        <LinkItemIcon icon={link.icon} className="w-4 h-4" />
                      </div>
                    )}

                    <div className="flex-1 min-w-0 text-left">
                      <div className={`${previewMode ? 'text-xs' : 'text-sm'} font-semibold truncate`}>
                        {link.title}
                      </div>
                      {!isCompact && link.description && (
                        <div
                          className="text-xs mt-0.5 line-clamp-1"
                          style={{ color: mutedColor }}
                        >
                          {link.description}
                        </div>
                      )}
                    </div>

                    <ArrowRight
                      className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                      style={{ color: accent }}
                    />
                  </div>
                </a>
              );
            })
          )}
        </div>
      </div>

      {/* Footer Winged Sun Crest */}
      <div className={`relative z-10 w-full flex flex-col items-center ${previewMode ? 'pb-4 pt-2' : 'pb-8 pt-6'}`}>
        <WingedSunDisk className={previewMode ? 'w-28 h-7 opacity-80' : 'w-36 h-9 opacity-85'} color={accent} />
        {!previewMode && (
          <a
            href="/"
            className="mt-2 text-xs opacity-65 hover:opacity-100 transition-opacity"
            style={{ color: mutedColor }}
          >
            Powered by LinkHub
          </a>
        )}
      </div>
    </div>
  );
}
