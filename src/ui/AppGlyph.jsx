import React, { memo } from "react";
import { AssetIcon } from "@/ui/AssetIcon";
import { useSystemPreferences, ACCENT_COLORS } from "@/core/providers";

const SQUIRCLE_SVG = {
  vscode: ({ isDarkIcon }) => (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="g-vscode" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isDarkIcon ? "#161a24" : "#1e293b"} />
          <stop offset="100%" stopColor={isDarkIcon ? "#0b0e14" : "#0f172a"} />
        </linearGradient>
        <linearGradient id="g-vsc-rib" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="14" fill="url(#g-vscode)" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
      <path d="M44 14L23 32l-7-5.5-4 3 7.5 6L12 41.5l4 3 7-5.5L44 50l8-3.8V17.8L44 14zm0 9v18L31.5 32 44 23z" fill="url(#g-vsc-rib)" />
    </svg>
  ),
  spotify: ({ isDarkIcon }) => (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="g-spot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDarkIcon ? "#181a1f" : "#22c55e"} />
          <stop offset="100%" stopColor={isDarkIcon ? "#101216" : "#15803d"} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="14" fill="url(#g-spot)" stroke={isDarkIcon ? "rgba(255,255,255,0.14)" : "none"} strokeWidth="1.5" />
      <circle cx="32" cy="32" r="20" fill={isDarkIcon ? "#22c55e" : "#111827"} opacity={isDarkIcon ? "0.22" : "0.22"} />
      <path d="M19 25c9-2.8 19-2.2 27 2.2M21 33c7.5-2.1 15.8-1.6 22.5 2M23 40.5c6-1.6 12.5-1.1 18 1.8" stroke={isDarkIcon ? "#4ade80" : "#ffffff"} strokeWidth="3.6" strokeLinecap="round" fill="none" />
    </svg>
  ),
  messages: ({ isDarkIcon }) => (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="g-msg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDarkIcon ? "#1b1d22" : "#5ef576"} />
          <stop offset="100%" stopColor={isDarkIcon ? "#101216" : "#16a34a"} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="14" fill="url(#g-msg)" stroke={isDarkIcon ? "rgba(255,255,255,0.14)" : "none"} strokeWidth="1.5" />
      <path d="M32 16c-10.5 0-19 6.9-19 15.5 0 4.8 2.6 9.1 6.8 12l-2 6.8 7.5-3.8c2.1.6 4.4.9 6.7.9 10.5 0 19-6.9 19-15.4S42.5 16 32 16z" fill={isDarkIcon ? "#4ade80" : "#ffffff"} />
    </svg>
  ),
  whatsapp: ({ isDarkIcon }) => (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="g-wa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDarkIcon ? "#1b1d22" : "#4ade80"} />
          <stop offset="100%" stopColor={isDarkIcon ? "#101216" : "#15803d"} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="14" fill="url(#g-wa)" stroke={isDarkIcon ? "rgba(255,255,255,0.14)" : "none"} strokeWidth="1.5" />
      <path d="M32 15c-9.4 0-17 7.4-17 16.6 0 3.2.9 6.2 2.6 8.8L15 49l9-2.4c2.4 1.3 5.1 2 8 2 9.4 0 17-7.4 17-16.6S41.4 15 32 15zm0 29.8c-2.5 0-4.9-.7-7-2l-.5-.3-5.2 1.4 1.4-5-.3-.5c-1.5-2.1-2.3-4.6-2.3-7.2 0-7.1 6.1-13 13.8-13 7.6 0 13.8 5.9 13.8 13s-6.1 13.6-13.7 13.6z" fill={isDarkIcon ? "#4ade80" : "#ffffff"} />
      <path d="M39.5 35.6c-.4-.2-2.4-1.2-2.8-1.3-.4-.2-.6-.2-.9.2-.3.4-1 1.3-1.3 1.5-.2.2-.5.3-.9.1-2.2-1.1-3.8-2.6-5.2-4.7-.2-.4 0-.6.2-.8.2-.2.4-.5.6-.7.2-.3.2-.5.3-.8.1-.2 0-.5-.1-.7-.2-.2-.9-2.2-1.3-3-.3-.8-.7-.7-.9-.7h-.8c-.3 0-.8.1-1.2.6-.4.5-1.5 1.5-1.5 3.6s1.5 4.2 1.7 4.5c.2.3 3 4.7 7.4 6.5 2.7 1.1 3.8 1.2 5.2 1 .8-.1 2.4-1 2.8-1.9.3-.9.3-1.7.2-1.9-.1-.2-.4-.3-.8-.5z" fill={isDarkIcon ? "#4ade80" : "#ffffff"} />
    </svg>
  ),
  mail: ({ isDarkIcon }) => (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="g-mail" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDarkIcon ? "#1a1e28" : "#38bdf8"} />
          <stop offset="100%" stopColor={isDarkIcon ? "#10131a" : "#2563eb"} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="14" fill="url(#g-mail)" stroke={isDarkIcon ? "rgba(255,255,255,0.14)" : "none"} strokeWidth="1.5" />
      <rect x="13" y="19" width="38" height="26" rx="4" fill={isDarkIcon ? "#38bdf8" : "#ffffff"} />
      <path d="M14 21l18 14 18-14" stroke={isDarkIcon ? "#0f172a" : "#2563eb"} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  photos: ({ isDarkIcon }) => (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <rect x="3" y="3" width="58" height="58" rx="14" fill={isDarkIcon ? "#18191e" : "#ffffff"} stroke={isDarkIcon ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.08)"} strokeWidth="1.2" />
      <ellipse cx="32" cy="18" rx="6" ry="10" fill="#fb923c" opacity="0.92" />
      <ellipse cx="42" cy="22" rx="6" ry="10" transform="rotate(45 42 22)" fill="#facc15" opacity="0.92" />
      <ellipse cx="46" cy="32" rx="10" ry="6" fill="#4ade80" opacity="0.92" />
      <ellipse cx="42" cy="42" rx="6" ry="10" transform="rotate(-45 42 42)" fill="#2dd4bf" opacity="0.92" />
      <ellipse cx="32" cy="46" rx="6" ry="10" fill="#38bdf8" opacity="0.92" />
      <ellipse cx="22" cy="42" rx="6" ry="10" transform="rotate(45 22 42)" fill="#818cf8" opacity="0.92" />
      <ellipse cx="18" cy="32" rx="10" ry="6" fill="#c084fc" opacity="0.92" />
      <ellipse cx="22" cy="22" rx="6" ry="10" transform="rotate(-45 22 22)" fill="#f472b6" opacity="0.92" />
      <circle cx="32" cy="32" r="4.5" fill={isDarkIcon ? "#18191e" : "#ffffff"} />
    </svg>
  ),
  maps: ({ isDarkIcon }) => (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <rect x="3" y="3" width="58" height="58" rx="14" fill={isDarkIcon ? "#1e2430" : "#e2e8f0"} />
      <path d="M3 20h58v24H3z" fill={isDarkIcon ? "#14532d" : "#bbf7d0"} />
      <path d="M22 3h14v58H22z" fill={isDarkIcon ? "#78350f" : "#fde68a"} />
      <path d="M3 28h58v8H3z" fill="#3b82f6" />
      <circle cx="44" cy="20" r="10" fill="#ef4444" stroke="#ffffff" strokeWidth="2.5" />
      <circle cx="44" cy="20" r="3.5" fill="#ffffff" />
    </svg>
  ),
  clock: ({ isDarkIcon }) => (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <rect x="3" y="3" width="58" height="58" rx="14" fill={isDarkIcon ? "#141418" : "#f4f4f6"} stroke={isDarkIcon ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.12)"} strokeWidth="1.4" />
      <circle cx="32" cy="32" r="21" fill={isDarkIcon ? "#27272e" : "#ffffff"} />
      <line x1="32" y1="32" x2="32" y2="18" stroke={isDarkIcon ? "#f4f4f5" : "#18181b"} strokeWidth="3" strokeLinecap="round" />
      <line x1="32" y1="32" x2="43" y2="36" stroke={isDarkIcon ? "#f4f4f5" : "#18181b"} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="32" y1="35" x2="23" y2="41" stroke="#ef4444" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="32" cy="32" r="2.2" fill="#ef4444" />
    </svg>
  ),
  weather: ({ isDarkIcon }) => (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="g-wx" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDarkIcon ? "#162032" : "#38bdf8"} />
          <stop offset="100%" stopColor={isDarkIcon ? "#0f172a" : "#1d4ed8"} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="14" fill="url(#g-wx)" stroke={isDarkIcon ? "rgba(255,255,255,0.14)" : "none"} strokeWidth="1.5" />
      <circle cx="24" cy="25" r="9.5" fill="#facc15" />
      <path d="M25 44h21a7.5 7.5 0 0 0 1-14.9A10.5 10.5 0 0 0 26.5 27a8.5 8.5 0 0 0-1.5 17z" fill="#ffffff" />
    </svg>
  ),
  appstore: ({ isDarkIcon }) => (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="g-as" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDarkIcon ? "#172033" : "#38bdf8"} />
          <stop offset="100%" stopColor={isDarkIcon ? "#0f172a" : "#1d4ed8"} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="14" fill="url(#g-as)" stroke={isDarkIcon ? "rgba(255,255,255,0.14)" : "none"} strokeWidth="1.5" />
      <path d="M32 16L19 41M32 16l13 25M17 36h30" stroke={isDarkIcon ? "#60a5fa" : "#ffffff"} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  ),
  webappstudio: ({ isDarkIcon }) => (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="g-studio" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isDarkIcon ? "#2e1a4a" : "#8b5cf6"} />
          <stop offset="50%" stopColor={isDarkIcon ? "#3d1633" : "#ec4899"} />
          <stop offset="100%" stopColor={isDarkIcon ? "#3c1f0e" : "#f97316"} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="14" fill="url(#g-studio)" stroke={isDarkIcon ? "rgba(255,255,255,0.16)" : "none"} strokeWidth="1.5" />
      <rect x="12" y="14" width="40" height="36" rx="7" fill="rgba(15, 23, 42, 0.72)" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
      <circle cx="18" cy="20" r="1.8" fill="#ff5f57" />
      <circle cx="24" cy="20" r="1.8" fill="#febc2e" />
      <circle cx="30" cy="20" r="1.8" fill="#28c840" />
      <path d="M25 28l-5 5 5 5M39 28l5 5-5 5M34 26l-4 14" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  ),
  trash: ({ empty }) => (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="g-trash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e5e7eb" />
          <stop offset="100%" stopColor="#9ca3af" />
        </linearGradient>
      </defs>
      <path d="M16 18h32l-4 35a4 4 0 0 1-4 3.5H24a4 4 0 0 1-4-3.5L16 18z" fill="url(#g-trash)" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" />
      <ellipse cx="32" cy="18" rx="16.5" ry="4" fill="#d1d5db" stroke="rgba(0,0,0,0.22)" strokeWidth="1" />
      {!empty && (
        <>
          <polygon points="22,17 28,11 33,16 25,19" fill="#ffffff" />
          <polygon points="32,16 39,10 43,17 34,18" fill="#f3f4f6" />
        </>
      )}
    </svg>
  ),
};

export const AppGlyph = memo(function AppGlyph({
  app,
  size = "100%",
  isLightTheme = false,
  trashEmpty = false,
  style,
}) {
  const { appearancePrefs, accentColorId } = useSystemPreferences();
  const iconStyle = appearancePrefs?.iconStyle || "default";
  const accentHex = (ACCENT_COLORS.find((c) => c.id === accentColorId) || ACCENT_COLORS[0]).hex;

  if (!app) return null;

  const effectiveLightAsset =
    iconStyle === "light"
      ? true
      : iconStyle === "dark" || iconStyle === "tinted"
        ? false
        : isLightTheme;

  const isDarkIcon = iconStyle === "dark" || (iconStyle === "default" && !isLightTheme);

  const wrapGlassShell = (inner) => {
    if (iconStyle === "glass") {
      return (
        <div
          className="tahoe-glyph-shell tahoe-glyph-shell--glass"
          style={{
            width: size,
            height: size,
            borderRadius: "24%",
            background: "linear-gradient(145deg, rgba(255,255,255,0.42), rgba(255,255,255,0.12))",
            boxShadow:
              "0 4px 12px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.72), inset 0 -1px 0 rgba(255,255,255,0.18)",
            border: "1px solid rgba(255,255,255,0.48)",
            padding: "8%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxSizing: "border-box",
            overflow: "hidden",
            ...style,
          }}
        >
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {inner}
          </div>
        </div>
      );
    }

    if (iconStyle === "tinted") {
      return (
        <div
          className="tahoe-glyph-shell tahoe-glyph-shell--tinted"
          style={{
            width: size,
            height: size,
            borderRadius: "24%",
            background: `linear-gradient(145deg, color-mix(in srgb, ${accentHex} 38%, #16181f), #111319)`,
            boxShadow: `0 4px 12px rgba(0,0,0,0.32), inset 0 1px 0 color-mix(in srgb, ${accentHex} 65%, #ffffff)`,
            border: `1px solid color-mix(in srgb, ${accentHex} 45%, rgba(255,255,255,0.18))`,
            padding: "7%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxSizing: "border-box",
            overflow: "hidden",
            ...style,
          }}
        >
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {inner}
          </div>
        </div>
      );
    }

    return inner;
  };

  if (app.customIconUrl) {
    return wrapGlassShell(
      <img
        src={app.customIconUrl}
        alt={app.name}
        draggable={false}
        style={{
          width: iconStyle === "glass" || iconStyle === "tinted" ? "100%" : size,
          height: iconStyle === "glass" || iconStyle === "tinted" ? "100%" : size,
          objectFit: "cover",
          borderRadius: "22%",
          display: "block",
          ...(iconStyle === "glass" || iconStyle === "tinted" ? {} : style),
        }}
      />
    );
  }

  if (app.glyphColor && app.glyphEmoji) {
    return wrapGlassShell(
      <div
        style={{
          width: iconStyle === "glass" || iconStyle === "tinted" ? "100%" : size,
          height: iconStyle === "glass" || iconStyle === "tinted" ? "100%" : size,
          borderRadius: "22%",
          background: isDarkIcon ? "#1b1d23" : app.glyphColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: typeof size === "number" ? `${Math.round(size * 0.52)}px` : "1.45rem",
          boxShadow: "0 4px 12px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.35)",
          ...(iconStyle === "glass" || iconStyle === "tinted" ? {} : style),
        }}
      >
        <span>{app.glyphEmoji}</span>
      </div>
    );
  }

  if (app.iconPath) {
    const assetEl = (
      <AssetIcon
        path={app.iconPath}
        pathLight={app.iconPathLight}
        fallback={app.icon || app.name?.slice(0, 2) || "App"}
        size={iconStyle === "glass" || iconStyle === "tinted" ? "100%" : size}
        alt={app.name}
        isLightTheme={effectiveLightAsset}
        style={iconStyle === "glass" || iconStyle === "tinted" ? { width: "100%", height: "100%" } : { width: size, height: size, ...style }}
        imgStyle={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    );
    return wrapGlassShell(assetEl);
  }

  const SvgRenderer = SQUIRCLE_SVG[app.id];
  if (SvgRenderer) {
    const svgEl = (
      <div
        style={{
          width: iconStyle === "glass" || iconStyle === "tinted" ? "100%" : size,
          height: iconStyle === "glass" || iconStyle === "tinted" ? "100%" : size,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...(iconStyle === "glass" || iconStyle === "tinted" ? {} : style),
        }}
      >
        <SvgRenderer empty={trashEmpty} isDarkIcon={isDarkIcon} />
      </div>
    );
    return wrapGlassShell(svgEl);
  }

  return wrapGlassShell(
    <div
      style={{
        width: iconStyle === "glass" || iconStyle === "tinted" ? "100%" : size,
        height: iconStyle === "glass" || iconStyle === "tinted" ? "100%" : size,
        borderRadius: "22%",
        background: app.color || "linear-gradient(135deg, #3b82f6, #8b5cf6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "1.1rem",
        fontWeight: 700,
        color: "#ffffff",
        ...(iconStyle === "glass" || iconStyle === "tinted" ? {} : style),
      }}
    >
      {app.name?.slice(0, 2).toUpperCase() || "APP"}
    </div>
  );
});
