import React, { useState, useEffect, useRef, useMemo, memo } from "react";
import {
  FiSettings,
  FiX,
  FiMaximize2,
  FiPlus,
  FiCheck,
  FiCloud,
  FiBatteryCharging,
  FiCpu,
  FiChevronRight,
  FiClock,
  FiCalendar,
  FiImage,
  FiCheckSquare,
  FiFileText,
  FiMusic,
  FiTrendingUp,
  FiActivity,
  FiHardDrive,
  FiWifi,
  FiBluetooth,
  FiMoon,
  FiLock,
  FiGrid,
  FiFolder,
  FiDownload,
  FiPlay,
  FiPause,
  FiSkipForward,
  FiSun,
} from "react-icons/fi";
import { useSystemPreferences, useTheme, useDesktopViewport } from "@/core/providers";
import { useLongPress } from "@/core/hooks";
import { WALLPAPERS } from "@/core/constants/wallpapers";
import { APPS } from "@/core/constants/apps";
import { AppGlyph } from "@/ui/AppGlyph";
import { getLocaleCode } from "@/core/i18n/translations";
import { soundEngine } from "@/core/audio/soundEngine";
import "./WidgetSystem.scss";

export const WIDGET_WEATHER_CITIES = [
  { city: "Cupertino", tempC: 21, cond: "Sunny", highC: 24, lowC: 14 },
  { city: "New York", tempC: 17, cond: "Clear", highC: 20, lowC: 11 },
  { city: "London", tempC: 14, cond: "Partly Cloudy", highC: 16, lowC: 9 },
  { city: "Cairo", tempC: 28, cond: "Warm Sun", highC: 31, lowC: 19 },
  { city: "Tokyo", tempC: 19, cond: "Breezy", highC: 22, lowC: 13 },
];

export const WIDGET_CLOCK_CITIES = [
  { label: "Local", tz: undefined },
  { label: "Cupertino", tz: "America/Los_Angeles" },
  { label: "New York", tz: "America/New_York" },
  { label: "London", tz: "Europe/London" },
  { label: "Cairo", tz: "Africa/Cairo" },
  { label: "Tokyo", tz: "Asia/Tokyo" },
];

const STOCK_SYMBOLS = [
  { ticker: "AAPL", name: "Apple Inc.", price: 228.42, change: "+1.84%", up: true, bars: [42, 46, 44, 52, 58, 63, 68] },
  { ticker: "NVDA", name: "NVIDIA Corp.", price: 138.9, change: "+2.41%", up: true, bars: [35, 42, 40, 48, 55, 60, 72] },
  { ticker: "MSFT", name: "Microsoft", price: 424.15, change: "+0.62%", up: true, bars: [50, 52, 49, 54, 56, 55, 59] },
  { ticker: "TSLA", name: "Tesla Inc.", price: 251.3, change: "-0.78%", up: false, bars: [64, 60, 58, 61, 53, 49, 46] },
];

const MUSIC_WIDGET_TRACKS = [
  { title: "Midnight Tahoe", artist: "Ambient Waves", album: "Sequoia Sessions" },
  { title: "Silicon Dawn", artist: "Glass Harmonics", album: "Cupertino Focus" },
  { title: "Coastal Highway", artist: "Pacific Lo-Fi", album: "Big Sur" },
];

export const WIDGET_CATALOG = [
  { type: "calendar", category: "Time & Weather", name: "Calendar", desc: "Current day, month, and quick Calendar launch.", defaultSize: "small" },
  { type: "clock", category: "Time & Weather", name: "World Clock", desc: "Live analog dial & digital time by city.", defaultSize: "small" },
  { type: "digitalclock", category: "Time & Weather", name: "Digital Clock", desc: "Large tabular clock with date & live seconds.", defaultSize: "medium" },
  { type: "analogclock", category: "Time & Weather", name: "Analog Watch", desc: "Classic Swiss-style macOS watch dial.", defaultSize: "small" },
  { type: "weather", category: "Time & Weather", name: "Weather", desc: "Offline-ready city forecast with °C / °F toggle.", defaultSize: "small" },
  { type: "reminders", category: "Productivity", name: "Reminders", desc: "Interactive checklist with add & check items.", defaultSize: "large" },
  { type: "notes", category: "Productivity", name: "Quick Note", desc: "Instant desktop scratchpad persisted locally.", defaultSize: "medium" },
  { type: "stocks", category: "Productivity", name: "Stocks", desc: "Offline market watchlist with mini sparklines.", defaultSize: "medium" },
  { type: "screentime", category: "Productivity", name: "Screen Time", desc: "Daily Mac usage breakdown & focus goal.", defaultSize: "medium" },
  { type: "photos", category: "Media & Quick", name: "Photos", desc: "Cycles curated local Tahoe & Sequoia scenes.", defaultSize: "medium" },
  { type: "music", category: "Media & Quick", name: "Now Playing", desc: "Interactive Music player controls on desktop.", defaultSize: "medium" },
  { type: "quickactions", category: "Media & Quick", name: "Quick Actions", desc: "Toggle Wi-Fi, Bluetooth, Dark Mode, Focus, Lock.", defaultSize: "medium" },
  { type: "applauncher", category: "Media & Quick", name: "App Shortcuts", desc: "Fast launch grid for favorite Mac apps.", defaultSize: "medium" },
  { type: "battery", category: "System & Files", name: "Batteries", desc: "MacBook & accessory charge status.", defaultSize: "medium" },
  { type: "sysinfo", category: "System & Files", name: "System Monitor", desc: "Apple M3 Max CPU & memory health snapshot.", defaultSize: "small" },
  { type: "cpumemory", category: "System & Files", name: "CPU & Memory", desc: "Live utilization gauges and core graph.", defaultSize: "medium" },
  { type: "storage", category: "System & Files", name: "Storage", desc: "Macintosh HD & Finder local file usage.", defaultSize: "small" },
  { type: "recentfiles", category: "System & Files", name: "Recent Files", desc: "Quick access to imported Finder documents.", defaultSize: "medium" },
  { type: "downloads", category: "System & Files", name: "Downloads", desc: "Jump directly to your Downloads stack.", defaultSize: "small" },
];

const GALLERY_CATEGORIES = ["All", "Time & Weather", "Productivity", "Media & Quick", "System & Files"];
const SIZE_ORDER = ["small", "medium", "large"];

function renderCatalogIcon(type) {
  switch (type) {
    case "calendar": return <FiCalendar size={18} color="#ff453a" />;
    case "clock":
    case "digitalclock":
    case "analogclock": return <FiClock size={18} color="#ff9f0a" />;
    case "weather": return <FiCloud size={18} color="#38bdf8" />;
    case "reminders": return <FiCheckSquare size={18} color="#0a84ff" />;
    case "notes": return <FiFileText size={18} color="#facc15" />;
    case "stocks": return <FiTrendingUp size={18} color="#34c759" />;
    case "screentime": return <FiActivity size={18} color="#af52de" />;
    case "photos": return <FiImage size={18} color="#ec4899" />;
    case "music": return <FiMusic size={18} color="#ff375f" />;
    case "quickactions": return <FiWifi size={18} color="#0a84ff" />;
    case "applauncher": return <FiGrid size={18} color="#60a5fa" />;
    case "battery": return <FiBatteryCharging size={18} color="#34c759" />;
    case "sysinfo":
    case "cpumemory": return <FiCpu size={18} color="#60a5fa" />;
    case "storage": return <FiHardDrive size={18} color="#94a3b8" />;
    case "recentfiles": return <FiFolder size={18} color="#38bdf8" />;
    case "downloads": return <FiDownload size={18} color="#34c759" />;
    default: return <FiGrid size={18} />;
  }
}

export const InteractiveWidgetCard = memo(function InteractiveWidgetCard({
  widget,
  compact = false,
  onOpenApp,
  onContextMenuWidget,
}) {
  const {
    updateWidget,
    removeWidget,
    widgetEditMode,
    widgetReminders,
    toggleWidgetReminder,
    addWidgetReminder,
    languageRegion,
    hardwarePrefs,
    connectivity,
    toggleWifi,
    toggleBluetooth,
    focusMode,
    toggleFocus,
    lockScreen,
    screenTimePrefs,
    finderImportedFiles,
    navigateFinderTo,
    setSettingsInitialTab,
  } = useSystemPreferences();
  const { isLightTheme, toggleTheme } = useTheme();
  const { desktopWidth, desktopHeight } = useDesktopViewport();

  const [now, setNow] = useState(() => new Date());
  const [configuring, setConfiguring] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [newReminderText, setNewReminderText] = useState("");
  const [batteryLevel, setBatteryLevel] = useState({ pct: 94, charging: true });
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicTrackIdx, setMusicTrackIdx] = useState(0);
  const [quickNoteText, setQuickNoteText] = useState(() => {
    try {
      return localStorage.getItem("macweb_widget_quicknote_v1") || "Tap to jot down a quick Mac note...";
    } catch {
      return "Tap to jot down a quick Mac note...";
    }
  });

  const cardRef = useRef(null);
  const dragStateRef = useRef(null);

  useEffect(() => {
    if (!widgetEditMode) setConfiguring(false);
  }, [widgetEditMode]);

  useEffect(() => {
    const tickFast = widget.type === "clock" || widget.type === "digitalclock" || widget.type === "analogclock";
    const id = setInterval(() => setNow(new Date()), tickFast ? 1000 : 30000);
    return () => clearInterval(id);
  }, [widget.type]);

  useEffect(() => {
    if (widget.type !== "battery" || typeof navigator === "undefined" || !navigator.getBattery) return;
    let mounted = true;
    navigator
      .getBattery()
      .then((b) => {
        if (!mounted) return;
        const sync = () =>
          setBatteryLevel({ pct: Math.round((b.level ?? 0.94) * 100), charging: Boolean(b.charging) });
        sync();
        b.addEventListener?.("levelchange", sync);
        b.addEventListener?.("chargingchange", sync);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [widget.type]);

  const delay = hardwarePrefs?.mouse?.longPressDelay || 480;
  const { handlers: longPressHandlers, consumeLongPress } = useLongPress(
    (fakeEvt) => {
      onContextMenuWidget?.(fakeEvt, widget);
    },
    { delay, disabled: compact }
  );

  const dragCleanupRef = useRef(null);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  const startDrag = (e) => {
    if (compact || !widgetEditMode || desktopWidth < 540) return;
    if (e.target.closest("button, input, textarea, select, form")) return;

    const pt = e.touches ? e.touches[0] : e;
    if (!pt) return;
    if (e.type === "mousedown" && e.button !== 0) return;

    dragCleanupRef.current?.();

    dragStateRef.current = {
      startX: pt.clientX,
      startY: pt.clientY,
      origX: widget.x ?? 14,
      origY: widget.y ?? 44,
      moved: false,
    };

    const cleanup = () => {
      dragStateRef.current = null;
      setDragging(false);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
      window.removeEventListener("touchcancel", onUp);
      window.removeEventListener("blur", onUp);
    };

    const onMove = (ev) => {
      const ds = dragStateRef.current;
      if (!ds) return;
      if (ev.type === "mousemove" && typeof ev.buttons === "number" && (ev.buttons & 1) === 0) {
        onUp();
        return;
      }
      const movePt = ev.touches ? ev.touches[0] : ev;
      if (!movePt) return;
      const dx = movePt.clientX - ds.startX;
      const dy = movePt.clientY - ds.startY;
      if (!ds.moved && dx * dx + dy * dy < 36) return;
      ds.moved = true;
      setDragging(true);
      if (ev.cancelable) ev.preventDefault();

      const wRect = cardRef.current?.getBoundingClientRect();
      const wWidth = wRect?.width || 160;
      const wHeight = wRect?.height || 152;
      const nextX = Math.max(8, Math.min(desktopWidth - wWidth - 8, ds.origX + dx));
      const nextY = Math.max(36, Math.min(desktopHeight - wHeight - 76, ds.origY + dy));
      if (cardRef.current) {
        cardRef.current.style.left = `${Math.round(nextX)}px`;
        cardRef.current.style.top = `${Math.round(nextY)}px`;
      }
      ds.latestX = Math.round(nextX);
      ds.latestY = Math.round(nextY);
    };

    const onUp = () => {
      const ds = dragStateRef.current;
      cleanup();
      dragCleanupRef.current = null;
      if (ds?.moved && ds.latestX !== undefined) {
        updateWidget(widget.id, { x: ds.latestX, y: ds.latestY });
      }
    };

    dragCleanupRef.current = cleanup;

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseup", onUp, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp, { passive: true });
    window.addEventListener("touchcancel", onUp, { passive: true });
    window.addEventListener("blur", onUp);
  };

  const size = widget.size || "small";
  const locale = getLocaleCode(languageRegion?.language, languageRegion?.region);

  const cycleSize = (e) => {
    e.stopPropagation();
    soundEngine.playClick();
    const nextIdx = (SIZE_ORDER.indexOf(size) + 1) % SIZE_ORDER.length;
    updateWidget(widget.id, { size: SIZE_ORDER[nextIdx] });
  };

  const getCityTime = (tz) => {
    let d = now;
    try {
      if (tz) d = new Date(now.toLocaleString("en-US", { timeZone: tz }));
    } catch {
      d = now;
    }
    return d;
  };

  const renderAnalogSvg = (cityDate, dim = 56) => {
    const secs = cityDate.getSeconds();
    const mins = cityDate.getMinutes();
    const hrs = cityDate.getHours() % 12;
    const secAngle = secs * 6;
    const minAngle = mins * 6 + secs * 0.1;
    const hourAngle = hrs * 30 + mins * 0.5;
    return (
      <svg width={dim} height={dim} viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="29" fill="rgba(255,255,255,0.08)" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line
            key={deg}
            x1="32"
            y1="6"
            x2="32"
            y2={deg % 90 === 0 ? "10" : "8.2"}
            stroke="currentColor"
            strokeOpacity={deg % 90 === 0 ? "0.7" : "0.35"}
            strokeWidth={deg % 90 === 0 ? "1.6" : "1"}
            transform={`rotate(${deg} 32 32)`}
          />
        ))}
        <line x1="32" y1="32" x2="32" y2="17" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${hourAngle} 32 32)`} />
        <line x1="32" y1="32" x2="32" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" transform={`rotate(${minAngle} 32 32)`} />
        <line x1="32" y1="36" x2="32" y2="9" stroke="#ff9500" strokeWidth="1.2" strokeLinecap="round" transform={`rotate(${secAngle} 32 32)`} />
        <circle cx="32" cy="32" r="2.2" fill="#ff9500" />
      </svg>
    );
  };

  const renderBody = () => {
    switch (widget.type) {
      case "calendar": {
        const month = now.toLocaleDateString(locale, { month: "short" }).toUpperCase();
        const dayNum = now.getDate();
        const weekday = now.toLocaleDateString(locale, { weekday: "long" });
        return (
          <div
            className="mac-widget-inner"
            style={{ cursor: "pointer" }}
            onClick={() => {
              if (widgetEditMode || consumeLongPress() || dragging) return;
              soundEngine.playClick();
              onOpenApp?.("calendar", "Calendar");
            }}
          >
            <div>
              <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#ff453a", letterSpacing: "0.05em" }}>
                {month}
              </div>
              <div style={{ fontSize: "2.15rem", fontWeight: 700, lineHeight: 1.04 }}>{dayNum}</div>
            </div>
            <div style={{ fontSize: "0.72rem", opacity: 0.78 }}>
              {weekday} · {size !== "small" ? "Open Calendar" : "Today"}
            </div>
          </div>
        );
      }

      case "clock": {
        const tz = widget.config?.tz || (languageRegion?.autoTimezone ? undefined : languageRegion?.timezone);
        const cityDate = getCityTime(tz);
        const digital = now.toLocaleTimeString(locale, {
          hour: "2-digit",
          minute: "2-digit",
          hour12: !languageRegion?.use24Hour,
          timeZone: tz,
        });

        return (
          <div
            className="mac-widget-inner"
            onClick={() => {
              if (widgetEditMode || consumeLongPress() || dragging) return;
              soundEngine.playClick();
              onOpenApp?.("clock", "Clock");
            }}
            style={{ cursor: "pointer" }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
              {renderAnalogSvg(cityDate, 54)}
              {size !== "small" && (
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "1.35rem", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                    {digital}
                  </div>
                  <div style={{ fontSize: "0.7rem", opacity: 0.7 }}>{widget.config?.city || "Local Time"}</div>
                </div>
              )}
            </div>
            <div>
              <div style={{ fontSize: "0.8rem", fontWeight: 600 }}>{widget.config?.city || "Local"}</div>
              {size === "small" && (
                <div style={{ fontSize: "0.72rem", opacity: 0.76, fontVariantNumeric: "tabular-nums" }}>
                  {digital}
                </div>
              )}
            </div>
          </div>
        );
      }

      case "digitalclock": {
        const tz = widget.config?.tz || undefined;
        const digital = now.toLocaleTimeString(locale, {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: !languageRegion?.use24Hour,
          timeZone: tz,
        });
        const dateLine = now.toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric" });
        return (
          <div
            className="mac-widget-inner"
            style={{ cursor: "pointer", justifyContent: "center", gap: "0.25rem" }}
            onClick={() => {
              if (widgetEditMode || consumeLongPress() || dragging) return;
              soundEngine.playClick();
              onOpenApp?.("clock", "Clock");
            }}
          >
            <div style={{ fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.06em", opacity: 0.72 }}>
              {widget.config?.city || "Digital Time"}
            </div>
            <div style={{ fontSize: size === "small" ? "1.35rem" : "2.1rem", fontWeight: 700, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
              {digital}
            </div>
            <div style={{ fontSize: "0.74rem", opacity: 0.78 }}>{dateLine}</div>
          </div>
        );
      }

      case "analogclock": {
        const tz = widget.config?.tz || undefined;
        const cityDate = getCityTime(tz);
        return (
          <div
            className="mac-widget-inner"
            style={{ alignItems: "center", justifyContent: "center", cursor: "pointer", gap: "0.3rem" }}
            onClick={() => {
              if (widgetEditMode || consumeLongPress() || dragging) return;
              soundEngine.playClick();
              onOpenApp?.("clock", "Clock");
            }}
          >
            {renderAnalogSvg(cityDate, size === "large" ? 112 : 84)}
            <div style={{ fontSize: "0.72rem", fontWeight: 600, opacity: 0.85 }}>{widget.config?.city || "Cupertino"}</div>
          </div>
        );
      }

      case "weather": {
        const cityMeta =
          WIDGET_WEATHER_CITIES.find((c) => c.city === widget.config?.city) || WIDGET_WEATHER_CITIES[0];
        const unit = widget.config?.unit || languageRegion?.temperatureUnit || "C";
        const fmt = (c) => `${Math.round(unit === "F" ? (c * 9) / 5 + 32 : c)}°`;
        return (
          <div
            className="mac-widget-inner"
            style={{ cursor: "pointer" }}
            onClick={() => {
              if (widgetEditMode || consumeLongPress() || dragging) return;
              soundEngine.playClick();
              onOpenApp?.("weather", "Weather");
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.74rem", fontWeight: 600 }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.32rem" }}>
                <FiCloud size={14} />
                {cityMeta.city}
              </span>
              <FiSun size={15} color="#facc15" />
            </div>
            <div style={{ fontSize: "2rem", fontWeight: 600 }}>{fmt(cityMeta.tempC)}</div>
            <div style={{ fontSize: "0.7rem", opacity: 0.78 }}>
              {cityMeta.cond} · H:{fmt(cityMeta.highC)} L:{fmt(cityMeta.lowC)}
            </div>
          </div>
        );
      }

      case "battery":
        return (
          <div className="mac-widget-inner">
            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.74rem", fontWeight: 600 }}>
              <FiBatteryCharging size={14} color="#34c759" />
              <span>Batteries</span>
            </div>
            <div className="mac-widget-battery-bars">
              <div className="mac-widget-battery-cell">
                <div className="mac-widget-battery-cell__val">{batteryLevel.pct}%</div>
                <div>MacBook Pro</div>
              </div>
              <div className="mac-widget-battery-cell">
                <div className="mac-widget-battery-cell__val">88%</div>
                <div>AirPods Pro</div>
              </div>
            </div>
            {size !== "small" && (
              <div style={{ fontSize: "0.68rem", opacity: 0.72, marginTop: "0.3rem" }}>
                {batteryLevel.charging ? "Power Adapter Connected" : "On Battery"}
              </div>
            )}
          </div>
        );

      case "photos": {
        const idx = Math.abs(widget.config?.index || 0) % WALLPAPERS.length;
        const photo = WALLPAPERS[idx];
        return (
          <div className="mac-widget-inner">
            <div
              className="mac-widget-photo"
              onClick={() => {
                if (widgetEditMode || consumeLongPress() || dragging) return;
                soundEngine.playClick();
                updateWidget(widget.id, { config: { index: (idx + 1) % WALLPAPERS.length } });
              }}
              style={{ cursor: "pointer" }}
              title="Tap to cycle photo"
            >
              <img src={photo.image} alt={photo.name} draggable={false} />
              <div className="mac-widget-photo__cap">
                <span>{photo.name}</span>
                <FiChevronRight size={13} />
              </div>
            </div>
          </div>
        );
      }

      case "reminders":
        return (
          <div className="mac-widget-inner">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.76rem", fontWeight: 700 }}>
              <span>Reminders</span>
              <span style={{ color: "var(--accent-color, #0a84ff)" }}>
                {(widgetReminders || []).filter((r) => !r.done).length} left
              </span>
            </div>
            <div className="mac-widget-reminders">
              {(widgetReminders || []).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`mac-widget-reminders__row${item.done ? " is-done" : ""}`}
                  onClick={() => toggleWidgetReminder(item.id)}
                >
                  <span
                    style={{
                      width: "0.95rem",
                      height: "0.95rem",
                      borderRadius: "50%",
                      border: `1.5px solid ${item.done ? "#0a84ff" : "rgba(255,255,255,0.45)"}`,
                      background: item.done ? "#0a84ff" : "transparent",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {item.done && <FiCheck size={10} color="#fff" />}
                  </span>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {item.text}
                  </span>
                </button>
              ))}
            </div>
            <form
              className="mac-widget-reminders__form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newReminderText.trim()) return;
                addWidgetReminder(newReminderText);
                setNewReminderText("");
              }}
            >
              <input
                type="text"
                placeholder="New reminder..."
                value={newReminderText}
                onChange={(e) => setNewReminderText(e.target.value)}
              />
              <button type="submit" aria-label="Add reminder">
                <FiPlus size={12} />
              </button>
            </form>
          </div>
        );

      case "notes":
        return (
          <div className="mac-widget-inner" style={{ gap: "0.35rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.74rem", fontWeight: 700 }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#facc15" }}>
                <FiFileText size={13} /> Quick Note
              </span>
              <button
                type="button"
                style={{ background: "none", border: "none", color: "inherit", fontSize: "0.68rem", opacity: 0.75, cursor: "pointer" }}
                onClick={() => onOpenApp?.("notes", "Notes")}
              >
                Open
              </button>
            </div>
            <textarea
              className="mac-widget-note-input"
              value={quickNoteText}
              onChange={(e) => {
                const v = e.target.value;
                setQuickNoteText(v);
                try {
                  localStorage.setItem("macweb_widget_quicknote_v1", v);
                } catch {
                  // ignore
                }
              }}
              aria-label="Quick note text"
            />
          </div>
        );

      case "music": {
        const track = MUSIC_WIDGET_TRACKS[musicTrackIdx % MUSIC_WIDGET_TRACKS.length];
        return (
          <div className="mac-widget-inner" style={{ gap: "0.45rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div
                style={{ display: "flex", alignItems: "center", gap: "0.5rem", minWidth: 0, cursor: "pointer" }}
                onClick={() => onOpenApp?.("music", "Music")}
              >
                <div className="mac-widget-music-art">
                  <FiMusic size={16} color="#fff" />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {track.title}
                  </div>
                  <div style={{ fontSize: "0.68rem", opacity: 0.72, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {track.artist}
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                <button
                  type="button"
                  className="mac-widget-round-btn"
                  onClick={() => {
                    soundEngine.playClick();
                    setMusicPlaying((v) => !v);
                  }}
                  aria-label={musicPlaying ? "Pause" : "Play"}
                >
                  {musicPlaying ? <FiPause size={13} /> : <FiPlay size={13} />}
                </button>
                <button
                  type="button"
                  className="mac-widget-round-btn"
                  onClick={() => {
                    soundEngine.playClick();
                    setMusicTrackIdx((i) => (i + 1) % MUSIC_WIDGET_TRACKS.length);
                  }}
                  aria-label="Next track"
                >
                  <FiSkipForward size={13} />
                </button>
              </div>
            </div>
            <div className="mac-widget-progress-bar">
              <div className="mac-widget-progress-bar__fill" style={{ width: musicPlaying ? "68%" : "34%" }} />
            </div>
          </div>
        );
      }

      case "stocks": {
        const visibleStocks = size === "small" ? STOCK_SYMBOLS.slice(0, 2) : STOCK_SYMBOLS.slice(0, size === "large" ? 4 : 3);
        return (
          <div className="mac-widget-inner" style={{ gap: "0.3rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.72rem", fontWeight: 700 }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                <FiTrendingUp size={13} color="#34c759" /> Stocks
              </span>
              <span style={{ fontSize: "0.64rem", opacity: 0.65 }}>Offline Watchlist</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.28rem", flex: 1, justifyContent: "space-around" }}>
              {visibleStocks.map((st) => (
                <div key={st.ticker} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.72rem" }}>
                  <span style={{ fontWeight: 700 }}>{st.ticker}</span>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: "2px", height: "14px" }}>
                    {st.bars.map((h, i) => (
                      <span
                        key={i}
                        style={{
                          width: "2px",
                          height: `${Math.round(h / 5.5)}px`,
                          background: st.up ? "#34c759" : "#ff453a",
                          borderRadius: "1px",
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ fontVariantNumeric: "tabular-nums", color: st.up ? "#34c759" : "#ff453a", fontWeight: 600 }}>
                    {st.change}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case "screentime": {
        const usage = screenTimePrefs?.appUsageMinutes || {};
        const totalMins = Object.values(usage).reduce((acc, v) => acc + v, 0);
        const hrs = Math.floor(totalMins / 60);
        const mins = totalMins % 60;
        return (
          <div
            className="mac-widget-inner"
            style={{ cursor: "pointer", gap: "0.35rem" }}
            onClick={() => {
              if (widgetEditMode || consumeLongPress() || dragging) return;
              setSettingsInitialTab?.("screentime");
              onOpenApp?.("settings", "Settings");
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", fontWeight: 700 }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#c084fc" }}>
                <FiActivity size={13} /> Screen Time
              </span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{hrs}h {mins}m</span>
            </div>
            <div className="mac-widget-bars-row">
              {Object.entries(usage).slice(0, 4).map(([appName, m]) => (
                <div key={appName} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "0.2rem" }}>
                  <div style={{ width: "100%", height: "2.6rem", background: "rgba(255,255,255,0.08)", borderRadius: "0.3rem", display: "flex", alignItems: "flex-end", overflow: "hidden" }}>
                    <div style={{ width: "100%", height: `${Math.min(100, Math.round((m / 70) * 100))}%`, background: "var(--accent-color, #0a84ff)" }} />
                  </div>
                  <span style={{ fontSize: "0.6rem", opacity: 0.72, textTransform: "capitalize" }}>{appName}</span>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case "cpumemory":
        return (
          <div className="mac-widget-inner" style={{ gap: "0.38rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", fontWeight: 700 }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#60a5fa" }}>
                <FiCpu size={13} /> CPU & Memory
              </span>
              <span style={{ fontSize: "0.66rem", opacity: 0.7 }}>Apple M3 Max</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", marginBottom: "0.15rem" }}>
                  <span>CPU Load (12 cores)</span>
                  <strong>14%</strong>
                </div>
                <div className="mac-widget-progress-bar">
                  <div className="mac-widget-progress-bar__fill" style={{ width: "14%", background: "#34c759" }} />
                </div>
              </div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", marginBottom: "0.15rem" }}>
                  <span>Unified Memory</span>
                  <strong>11.4 / 36 GB</strong>
                </div>
                <div className="mac-widget-progress-bar">
                  <div className="mac-widget-progress-bar__fill" style={{ width: "32%", background: "#0a84ff" }} />
                </div>
              </div>
            </div>
          </div>
        );

      case "storage": {
        const importedCount = finderImportedFiles?.length || 0;
        return (
          <div
            className="mac-widget-inner"
            style={{ cursor: "pointer" }}
            onClick={() => {
              if (widgetEditMode || consumeLongPress() || dragging) return;
              setSettingsInitialTab?.("storage");
              onOpenApp?.("settings", "Settings");
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.74rem", fontWeight: 600 }}>
              <FiHardDrive size={14} color="#94a3b8" />
              <span>Macintosh HD</span>
            </div>
            <div>
              <div style={{ fontSize: "1.15rem", fontWeight: 700 }}>342 GB Free</div>
              <div className="mac-widget-progress-bar" style={{ marginTop: "0.3rem" }}>
                <div className="mac-widget-progress-bar__fill" style={{ width: "33%", background: "#a855f7" }} />
              </div>
            </div>
            <div style={{ fontSize: "0.68rem", opacity: 0.72 }}>
              170 GB of 512 GB · {importedCount} Local Files
            </div>
          </div>
        );
      }

      case "quickactions":
        return (
          <div className="mac-widget-inner" style={{ gap: "0.35rem" }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, opacity: 0.85 }}>Quick Actions</div>
            <div className="mac-widget-actions-grid">
              <button
                type="button"
                className={connectivity?.wifi ? "is-on" : ""}
                onClick={() => {
                  soundEngine.playClick();
                  toggleWifi();
                }}
              >
                <FiWifi size={14} />
                <span>Wi-Fi</span>
              </button>
              <button
                type="button"
                className={connectivity?.bluetooth ? "is-on" : ""}
                onClick={() => {
                  soundEngine.playClick();
                  toggleBluetooth();
                }}
              >
                <FiBluetooth size={14} />
                <span>BT</span>
              </button>
              <button
                type="button"
                className={focusMode?.enabled ? "is-on" : ""}
                onClick={() => {
                  soundEngine.playClick();
                  toggleFocus();
                }}
              >
                <FiMoon size={14} />
                <span>Focus</span>
              </button>
              <button
                type="button"
                className={!isLightTheme ? "is-on" : ""}
                onClick={() => {
                  soundEngine.playClick();
                  toggleTheme?.();
                }}
              >
                <FiSun size={14} />
                <span>{isLightTheme ? "Light" : "Dark"}</span>
              </button>
              <button
                type="button"
                onClick={() => lockScreen()}
              >
                <FiLock size={14} />
                <span>Lock</span>
              </button>
            </div>
          </div>
        );

      case "applauncher": {
        const shortcutIds = ["finder", "safari", "notes", "terminal", "photos", "settings"];
        const shortcutApps = shortcutIds
          .map((id) => APPS.find((a) => a.id === id))
          .filter(Boolean);
        return (
          <div className="mac-widget-inner" style={{ gap: "0.3rem" }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, opacity: 0.85 }}>App Shortcuts</div>
            <div className="mac-widget-app-grid">
              {shortcutApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    if (widgetEditMode) return;
                    soundEngine.playClick();
                    onOpenApp?.(app.id, app.name);
                  }}
                >
                  <AppGlyph app={app} size={26} isLightTheme={isLightTheme} />
                  <span>{app.name}</span>
                </button>
              ))}
            </div>
          </div>
        );
      }

      case "recentfiles": {
        const files = (finderImportedFiles || []).slice(0, 3);
        const fallbackDocs = [
          { id: "rf-1", name: "Welcome to Tahoe.txt", folder: "documents" },
          { id: "rf-2", name: "System Architecture.md", folder: "documents" },
        ];
        const items = files.length ? files : fallbackDocs;
        return (
          <div className="mac-widget-inner" style={{ gap: "0.3rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", fontWeight: 700 }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#38bdf8" }}>
                <FiFolder size={13} /> Recent Files
              </span>
              <span style={{ opacity: 0.65 }}>{items.length}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.24rem" }}>
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="mac-widget-file-row"
                  onClick={() => {
                    if (widgetEditMode) return;
                    navigateFinderTo?.(item.folder || "recents");
                    onOpenApp?.("finder", "Finder");
                  }}
                >
                  <FiFileText size={12} />
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          </div>
        );
      }

      case "downloads": {
        const dlCount = (finderImportedFiles || []).filter((f) => f.folder === "downloads").length + 2;
        return (
          <div
            className="mac-widget-inner"
            style={{ cursor: "pointer" }}
            onClick={() => {
              if (widgetEditMode || consumeLongPress() || dragging) return;
              soundEngine.playClick();
              navigateFinderTo?.("downloads");
              onOpenApp?.("finder", "Finder");
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.74rem", fontWeight: 600 }}>
              <FiDownload size={14} color="#34c759" />
              <span>Downloads</span>
            </div>
            <div style={{ fontSize: "1.55rem", fontWeight: 700 }}>{dlCount} items</div>
            <div style={{ fontSize: "0.68rem", opacity: 0.72 }}>Tap to open in Finder</div>
          </div>
        );
      }

      case "sysinfo":
      default:
        return (
          <div className="mac-widget-inner">
            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.74rem", fontWeight: 600 }}>
              <FiCpu size={14} color="#60a5fa" />
              <span>Apple M3 Max</span>
            </div>
            <div style={{ fontSize: "0.74rem", display: "flex", flexDirection: "column", gap: "0.28rem" }}>
              <div>CPU Load: <strong>14%</strong></div>
              <div>Memory: <strong>11.4 / 36 GB</strong></div>
              <div>Disk: <strong>342 GB Free</strong></div>
            </div>
            <div style={{ fontSize: "0.68rem", opacity: 0.65 }}>Simulated System Health</div>
          </div>
        );
    }
  };

  const positioningStyle = compact
    ? undefined
    : {
        position: "absolute",
        left: `${widget.x ?? 14}px`,
        top: `${widget.y ?? 44}px`,
      };

  const showEditChrome = Boolean(widgetEditMode && !compact);

  return (
    <div
      ref={cardRef}
      className={`mac-widget-host mac-widget-host--${size}${compact ? " mac-widget-host--compact" : ""}${
        showEditChrome ? " is-edit-mode" : ""
      }${configuring && showEditChrome ? " is-configuring" : ""}${dragging ? " is-dragging" : ""}`}
      style={positioningStyle}
      onMouseDown={startDrag}
      onTouchStart={(e) => {
        longPressHandlers.onTouchStart(e);
        startDrag(e);
      }}
      onTouchMove={longPressHandlers.onTouchMove}
      onTouchEnd={longPressHandlers.onTouchEnd}
      onTouchCancel={longPressHandlers.onTouchCancel}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (consumeLongPress()) return;
        onContextMenuWidget?.(e, widget);
      }}
    >
      {showEditChrome && (
        <div className="mac-widget-controls">
          <button type="button" onClick={cycleSize} title="Resize Widget" aria-label="Resize widget">
            <FiMaximize2 size={10} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playClick();
              setConfiguring((v) => !v);
            }}
            title="Customize Widget"
            aria-label="Customize widget"
          >
            <FiSettings size={10} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              removeWidget(widget.id);
            }}
            title="Remove Widget"
            aria-label="Remove widget"
          >
            <FiX size={10} />
          </button>
        </div>
      )}

      {showEditChrome && configuring && (
        <div className="mac-widget-popover" onClick={(e) => e.stopPropagation()}>
          <label>Widget Size</label>
          <div className="mac-widget-sizes">
            {SIZE_ORDER.map((sz) => (
              <button
                key={sz}
                type="button"
                className={size === sz ? "is-active" : ""}
                onClick={() => updateWidget(widget.id, { size: sz })}
              >
                {sz.charAt(0).toUpperCase() + sz.slice(1)}
              </button>
            ))}
          </div>

          {widget.type === "weather" && (
            <>
              <label>City</label>
              <select
                value={widget.config?.city || "Cupertino"}
                onChange={(e) => updateWidget(widget.id, { config: { city: e.target.value } })}
              >
                {WIDGET_WEATHER_CITIES.map((c) => (
                  <option key={c.city} value={c.city}>
                    {c.city}
                  </option>
                ))}
              </select>
              <label>Temperature Unit</label>
              <div className="mac-widget-sizes">
                {["C", "F"].map((u) => (
                  <button
                    key={u}
                    type="button"
                    className={(widget.config?.unit || "C") === u ? "is-active" : ""}
                    onClick={() => updateWidget(widget.id, { config: { unit: u } })}
                  >
                    °{u}
                  </button>
                ))}
              </div>
            </>
          )}

          {(widget.type === "clock" || widget.type === "digitalclock" || widget.type === "analogclock") && (
            <>
              <label>Time Zone City</label>
              <select
                value={widget.config?.city || "Local"}
                onChange={(e) => {
                  const found = WIDGET_CLOCK_CITIES.find((c) => c.label === e.target.value);
                  updateWidget(widget.id, {
                    config: { city: found?.label || "Local", tz: found?.tz },
                  });
                }}
              >
                {WIDGET_CLOCK_CITIES.map((c) => (
                  <option key={c.label} value={c.label}>
                    {c.label}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      )}

      {renderBody()}
    </div>
  );
});

export const WidgetGalleryModal = memo(function WidgetGalleryModal() {
  const {
    widgetGalleryOpen,
    setWidgetGalleryOpen,
    desktopWidgets,
    addWidget,
    updateDesktopPrefs,
    confirmWidgetEditMode,
  } = useSystemPreferences();
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredWidgets = useMemo(() => {
    if (selectedCategory === "All") return WIDGET_CATALOG;
    return WIDGET_CATALOG.filter((w) => w.category === selectedCategory);
  }, [selectedCategory]);

  if (!widgetGalleryOpen) return null;

  return (
    <div className="mac-wg-backdrop" onClick={() => setWidgetGalleryOpen(false)}>
      <div
        className="mac-wg-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Desktop Widget Gallery"
      >
        <div className="mac-wg-modal__head">
          <div>
            <h3>Widget Gallery ({WIDGET_CATALOG.length})</h3>
            <span className="mac-wg-modal__sub">{desktopWidgets.length} active on desktop</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <button
              type="button"
              className="mac-wg-modal__done"
              onClick={() => {
                setWidgetGalleryOpen(false);
                confirmWidgetEditMode();
              }}
            >
              Done
            </button>
            <button type="button" onClick={() => setWidgetGalleryOpen(false)} aria-label="Close">
              <FiX size={15} />
            </button>
          </div>
        </div>

        <div className="mac-wg-tabs">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={selectedCategory === cat ? "is-active" : ""}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mac-wg-modal__grid">
          {filteredWidgets.map((item) => {
            const count = desktopWidgets.filter((w) => w.type === item.type).length;
            return (
              <div key={item.type} className="mac-wg-card">
                <div>
                  <div className="mac-wg-card__top">
                    <span className="mac-wg-card__icon">{renderCatalogIcon(item.type)}</span>
                    {count > 0 && <span className="mac-wg-card__count">{count} added</span>}
                  </div>
                  <h4>{item.name}</h4>
                  <p>{item.desc}</p>
                </div>
                <button
                  type="button"
                  className="mac-wg-card__add"
                  onClick={() => {
                    updateDesktopPrefs({ showWidgets: true });
                    addWidget(item.type, item.defaultSize, {});
                  }}
                >
                  + Add Widget
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});
