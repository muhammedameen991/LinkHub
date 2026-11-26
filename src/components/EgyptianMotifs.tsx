import React, { useState } from 'react';
import type { OrnamentType } from '../shared/types';

export function AnkhMark({ className = 'w-6 h-6', color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 6C24.8 6 20 11.4 20 18.2C20 24.4 26.8 30.8 32 34C37.2 30.8 44 24.4 44 18.2C44 11.4 39.2 6 32 6Z"
        stroke={color}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 34H50"
        stroke={color}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M32 34V58"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="18" r="3" fill={color} opacity="0.65" />
    </svg>
  );
}

export function EyeOfHorusMark({
  className = 'w-12 h-8',
  color = '#C9A44C',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 120 72" fill="none" className={className} aria-hidden="true">
      {/* Eyebrow */}
      <path
        d="M16 20C36 8 76 8 106 20"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Eye outline */}
      <path
        d="M16 36C34 21 76 21 98 36C76 50 34 50 16 36Z"
        stroke={color}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Iris & Pupil */}
      <circle cx="57" cy="36" r="10" fill={color} />
      <circle cx="57" cy="36" r="4" fill="#0C0B09" />
      {/* Tail */}
      <path
        d="M98 36L112 31"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Drop line */}
      <path
        d="M54 47L51 64"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Spiral cheek */}
      <path
        d="M66 46C74 52 84 62 74 66C67 68 64 62 68 58"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WingedSunDisk({
  className = 'w-44 h-12',
  color = '#C9A44C',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 280 64" fill="none" className={className} aria-hidden="true">
      <circle cx="140" cy="30" r="13" fill={color} />
      <circle cx="140" cy="30" r="17" stroke={color} strokeWidth="1.5" opacity="0.65" />
      {/* Left wing tiers */}
      <path d="M118 26C92 16 54 14 14 20C38 25 78 27 118 30Z" fill={color} opacity="0.92" />
      <path d="M118 33C92 31 62 31 32 34C56 38 86 38 118 36Z" fill={color} opacity="0.72" />
      <path d="M120 38C98 40 74 42 52 44C76 47 98 45 122 41Z" fill={color} opacity="0.52" />
      {/* Right wing tiers */}
      <path d="M162 26C188 16 226 14 266 20C242 25 202 27 162 30Z" fill={color} opacity="0.92" />
      <path d="M162 33C188 31 218 31 248 34C224 38 194 38 162 36Z" fill={color} opacity="0.72" />
      <path d="M160 38C182 40 206 42 228 44C204 47 182 45 158 41Z" fill={color} opacity="0.52" />
    </svg>
  );
}

export function LotusOrnament({
  className = 'w-28 h-8',
  color = '#C9A44C',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 160 44" fill="none" className={className} aria-hidden="true">
      <path d="M10 24H58" stroke={color} strokeWidth="1.2" opacity="0.5" />
      <path d="M102 24H150" stroke={color} strokeWidth="1.2" opacity="0.5" />
      <path d="M80 6C74 16 74 26 80 34C86 26 86 16 80 6Z" fill={color} />
      <path d="M80 34C70 28 65 19 67 11C73 16 77 24 80 34Z" fill={color} opacity="0.75" />
      <path d="M80 34C90 28 95 19 93 11C87 16 83 24 80 34Z" fill={color} opacity="0.75" />
      <path d="M80 34C66 32 58 26 57 18C64 21 72 26 80 34Z" fill={color} opacity="0.5" />
      <path d="M80 34C94 32 102 26 103 18C96 21 88 26 80 34Z" fill={color} opacity="0.5" />
      <path d="M72 37H88" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ProfileOrnament({
  type,
  color,
  className = '',
}: {
  type: OrnamentType;
  color: string;
  className?: string;
}) {
  if (type === 'none') return null;
  if (type === 'eye_of_horus') return <EyeOfHorusMark className={`w-12 h-7 ${className}`} color={color} />;
  if (type === 'ankh') return <AnkhMark className={`w-7 h-7 ${className}`} color={color} />;
  if (type === 'winged_sun') return <WingedSunDisk className={`w-40 h-9 ${className}`} color={color} />;
  if (type === 'lotus') return <LotusOrnament className={`w-28 h-7 ${className}`} color={color} />;
  return null;
}

export function HieroglyphicBorder({ className = '', color = '#C9A44C' }: { className?: string; color?: string }) {
  return (
    <div
      className={`w-full overflow-hidden select-none pointer-events-none opacity-35 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1200 22" preserveAspectRatio="none" className="w-full h-4">
        <line x1="0" y1="2" x2="1200" y2="2" stroke={color} strokeWidth="1" />
        <line x1="0" y1="20" x2="1200" y2="20" stroke={color} strokeWidth="1" />
        {Array.from({ length: 30 }).map((_, i) => {
          const x = i * 40 + 12;
          const kind = i % 4;
          if (kind === 0) {
            return (
              <g key={i} transform={`translate(${x}, 4)`} stroke={color} strokeWidth="1.2" fill="none">
                <circle cx="8" cy="4" r="3" />
                <line x1="3" y1="9" x2="13" y2="9" />
                <line x1="8" y1="7" x2="8" y2="14" />
              </g>
            );
          }
          if (kind === 1) {
            return (
              <g key={i} transform={`translate(${x}, 4)`} stroke={color} strokeWidth="1.2" fill="none">
                <polygon points="8,1 15,13 1,13" />
              </g>
            );
          }
          if (kind === 2) {
            return (
              <g key={i} transform={`translate(${x}, 4)`} stroke={color} strokeWidth="1.2" fill="none">
                <path d="M1 7C4 3 12 3 15 7C12 11 4 11 1 7Z" />
                <circle cx="8" cy="7" r="1.5" fill={color} />
              </g>
            );
          }
          return (
            <g key={i} transform={`translate(${x}, 4)`} stroke={color} strokeWidth="1.2" fill="none">
              <rect x="2" y="2" width="12" height="10" rx="5" />
              <line x1="8" y1="4" x2="8" y2="10" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function AvatarMedallion({
  avatarUrl,
  displayName,
  accentColor = '#C9A44C',
  sizeClass = 'w-20 h-20',
}: {
  avatarUrl: string;
  displayName: string;
  accentColor?: string;
  sizeClass?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (avatarUrl && !avatarUrl.startsWith('preset:') && !imgError) {
    return (
      <div
        className={`${sizeClass} rounded-full overflow-hidden shrink-0 border-2 shadow-lg`}
        style={{ borderColor: accentColor }}
      >
        <img
          src={avatarUrl}
          alt={displayName}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const preset = avatarUrl.replace('preset:', '') || 'anubis';

  return (
    <div
      className={`${sizeClass} rounded-full shrink-0 border-2 flex items-center justify-center relative overflow-hidden shadow-lg`}
      style={{
        borderColor: accentColor,
        background: 'radial-gradient(circle at 35% 30%, #2B2214 0%, #14100B 70%, #090806 100%)',
      }}
    >
      <svg viewBox="0 0 80 80" fill="none" className="w-[82%] h-[82%]" aria-hidden="true">
        <circle cx="40" cy="40" r="35" stroke={accentColor} strokeWidth="1.2" opacity="0.4" />
        {preset === 'anubis' && (
          <g>
            {/* Jackal ears & silhouette */}
            <path d="M29 30L25 11L36 25Z" fill={accentColor} />
            <path d="M51 30L55 11L44 25Z" fill={accentColor} />
            <path d="M28 32C28 24 33 20 40 20C47 20 52 24 52 32L56 44L44 48L40 62L24 52L28 32Z" fill={accentColor} opacity="0.92" />
            <path d="M24 56H56L52 66H28L24 56Z" fill={accentColor} opacity="0.65" />
            <circle cx="38" cy="34" r="2.2" fill="#0C0B09" />
          </g>
        )}
        {preset === 'pharaoh' && (
          <g>
            <path d="M20 58L26 24C28 17 34 14 40 14C46 14 52 17 54 24L60 58H20Z" fill={accentColor} opacity="0.88" />
            <ellipse cx="40" cy="37" rx="10" ry="12" fill="#17130C" stroke={accentColor} strokeWidth="1.5" />
            <path d="M38 14L40 8L42 14" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="25" y1="30" x2="30" y2="30" stroke="#17130C" strokeWidth="2" />
            <line x1="50" y1="30" x2="55" y2="30" stroke="#17130C" strokeWidth="2" />
            <line x1="23" y1="38" x2="29" y2="38" stroke="#17130C" strokeWidth="2" />
            <line x1="51" y1="38" x2="57" y2="38" stroke="#17130C" strokeWidth="2" />
          </g>
        )}
        {preset === 'horus' && (
          <g>
            <circle cx="40" cy="18" r="7" fill={accentColor} />
            <path d="M28 34C30 26 35 23 40 23C45 23 50 26 52 34L48 48L54 58H26L32 48L28 34Z" fill={accentColor} opacity="0.9" />
            <path d="M40 33L47 38L40 41Z" fill="#0C0B09" />
            <circle cx="36" cy="33" r="2" fill="#0C0B09" />
          </g>
        )}
        {preset === 'lotus' && (
          <g>
            <path d="M40 16C34 28 34 44 40 56C46 44 46 28 40 16Z" fill={accentColor} />
            <path d="M40 56C28 46 23 33 26 22C33 29 37 40 40 56Z" fill={accentColor} opacity="0.78" />
            <path d="M40 56C52 46 57 33 54 22C47 29 43 40 40 56Z" fill={accentColor} opacity="0.78" />
            <path d="M40 56C24 52 17 42 17 31C25 36 33 44 40 56Z" fill={accentColor} opacity="0.52" />
            <path d="M40 56C56 52 63 42 63 31C55 36 47 44 40 56Z" fill={accentColor} opacity="0.52" />
          </g>
        )}
        {preset === 'scarab' && (
          <g>
            <circle cx="40" cy="22" r="7" fill={accentColor} opacity="0.85" />
            <ellipse cx="40" cy="44" rx="12" ry="15" fill={accentColor} />
            <line x1="40" y1="30" x2="40" y2="59" stroke="#14100B" strokeWidth="2" />
            <path d="M27 36L16 30M26 44L14 44M27 52L17 58" stroke={accentColor} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M53 36L64 30M54 44L66 44M53 52L63 58" stroke={accentColor} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
        {preset === 'pyramid' && (
          <g>
            <circle cx="52" cy="24" r="6" fill={accentColor} opacity="0.8" />
            <polygon points="36,22 14,58 58,58" fill={accentColor} opacity="0.92" />
            <polygon points="36,22 36,58 58,58" fill="#14100B" opacity="0.28" />
            <polygon points="54,32 39,58 68,58" fill={accentColor} opacity="0.65" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function PyramidTempleScene({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 520"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="templeSunGlow" cx="76%" cy="42%" r="48%">
          <stop offset="0%" stopColor="#F5D37E" stopOpacity="0.62" />
          <stop offset="35%" stopColor="#C9A44C" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#0C0B09" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pyramidFaceLight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D7B25C" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#5C4420" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id="pyramidFaceShadow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#261D11" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#0F0D09" stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id="nileWater" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#243B53" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#8C6239" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0C0B09" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Atmospheric solar glow */}
      <rect width="1440" height="520" fill="url(#templeSunGlow)" />

      {/* Distant desert ridges */}
      <path
        d="M0 370 Q280 340 520 365 T1040 355 T1440 365 L1440 520 L0 520 Z"
        fill="#19140E"
        opacity="0.7"
      />

      {/* Sun disk */}
      <circle cx="1100" cy="215" r="52" fill="#F3D17A" opacity="0.55" />
      <circle cx="1100" cy="215" r="78" stroke="#C9A44C" strokeWidth="1" opacity="0.3" />

      {/* Great Pyramid */}
      <polygon points="940,145 735,380 1070,380" fill="url(#pyramidFaceLight)" />
      <polygon points="940,145 1070,380 1165,380" fill="url(#pyramidFaceShadow)" />

      {/* Second Pyramid */}
      <polygon points="1180,195 1020,380 1280,380" fill="url(#pyramidFaceLight)" opacity="0.85" />
      <polygon points="1180,195 1280,380 1355,380" fill="url(#pyramidFaceShadow)" />

      {/* Third smaller Pyramid */}
      <polygon points="755,255 645,380 830,380" fill="url(#pyramidFaceLight)" opacity="0.65" />
      <polygon points="755,255 830,380 885,380" fill="url(#pyramidFaceShadow)" opacity="0.8" />

      {/* Nile river reflection band */}
      <path
        d="M0 390 Q460 376 890 388 T1440 380 L1440 520 L0 520 Z"
        fill="url(#nileWater)"
      />
      <ellipse cx="1100" cy="435" rx="180" ry="12" fill="#E2C16B" opacity="0.16" />

      {/* Left temple silhouette & palm trees */}
      <g fill="#0E0C09" opacity="0.9">
        <rect x="0" y="90" width="90" height="430" />
        <rect x="90" y="130" width="38" height="390" />
        <path d="M195 395 L202 250 L209 395 Z" />
        <path d="M202 252 Q165 235 140 258 Q170 252 202 258" />
        <path d="M202 252 Q238 232 262 256 Q234 250 202 258" />
        <path d="M202 252 Q175 215 150 222 Q180 228 202 252" />
        <path d="M202 252 Q226 212 254 220 Q226 226 202 252" />
      </g>
    </svg>
  );
}

export function TempleGuardianArtwork({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 520" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="guardianGlow" cx="65%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#E2C16B" stopOpacity="0.32" />
          <stop offset="65%" stopColor="#8C6239" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#0C0B09" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="goldRelief" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3DC96" />
          <stop offset="50%" stopColor="#C9A44C" />
          <stop offset="100%" stopColor="#7C5926" />
        </linearGradient>
      </defs>

      <rect width="420" height="520" fill="url(#guardianGlow)" />

      {/* Distant pyramids */}
      <polygon points="315,240 215,390 385,390" fill="#2A2013" opacity="0.85" />
      <polygon points="315,240 385,390 420,390" fill="#14100B" opacity="0.95" />
      <circle cx="340" cy="215" r="24" fill="#C9A44C" opacity="0.35" />

      {/* Temple columns */}
      <rect x="24" y="40" width="22" height="440" fill="#1D1812" stroke="#C9A44C" strokeOpacity="0.25" />
      <rect x="374" y="40" width="22" height="440" fill="#1D1812" stroke="#C9A44C" strokeOpacity="0.25" />

      {/* Stylised Horus / Guardian Crown & Collar */}
      <g transform="translate(88, 92)">
        {/* Sun Disk */}
        <circle cx="110" cy="40" r="22" fill="url(#goldRelief)" />
        <circle cx="110" cy="40" r="28" stroke="#C9A44C" strokeOpacity="0.45" strokeWidth="1.5" />
        {/* Nemes headdress */}
        <path d="M62 128 L78 72 C84 56 136 56 142 72 L158 128 L138 206 L82 206 Z" fill="#1E2C42" stroke="url(#goldRelief)" strokeWidth="2.5" />
        {/* Gold stripes */}
        <line x1="72" y1="98" x2="148" y2="98" stroke="#C9A44C" strokeWidth="2" opacity="0.7" />
        <line x1="67" y1="118" x2="153" y2="118" stroke="#C9A44C" strokeWidth="2" opacity="0.7" />
        <line x1="72" y1="138" x2="148" y2="138" stroke="#C9A44C" strokeWidth="2" opacity="0.7" />
        {/* Falcon profile */}
        <path d="M88 112 C88 86 132 86 132 114 L144 126 L132 132 L130 154 L90 154 Z" fill="url(#goldRelief)" />
        <circle cx="117" cy="112" r="4" fill="#0C0B09" />
        {/* Usekh royal collar */}
        <path d="M60 206 Q110 264 160 206 L176 248 Q110 318 44 248 Z" fill="#243B53" stroke="url(#goldRelief)" strokeWidth="2.5" />
        <path d="M68 222 Q110 274 152 222" stroke="#C9A44C" strokeWidth="2" fill="none" />
        <path d="M56 238 Q110 294 164 238" stroke="#E2C16B" strokeWidth="1.8" fill="none" />
        {/* Staff & Ankh */}
        <line x1="110" y1="274" x2="110" y2="386" stroke="url(#goldRelief)" strokeWidth="4" />
        <circle cx="110" cy="310" r="10" stroke="#C9A44C" strokeWidth="3" />
      </g>
    </svg>
  );
}
