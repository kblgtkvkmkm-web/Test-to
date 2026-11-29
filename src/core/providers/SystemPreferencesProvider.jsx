import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { WALLPAPERS } from "@/core/constants/wallpapers";
import { soundEngine } from "@/core/audio/soundEngine";
import { translateOS } from "@/core/i18n/translations";
import {
  getAllStoredFinderEntries,
  saveFinderEntry,
  deleteFinderEntry,
  clearAllFinderEntries,
} from "@/core/storage/finderDb";
import defaultWallpaperDark from "@/assets/images/wallpapers/Tahoe/Tahoe Dark.webp";
import defaultWallpaperLight from "@/assets/images/wallpapers/Tahoe/Tahoe Light.webp";

export const STORAGE_KEYS = {
  SETUP_COMPLETED: "macweb_setup_completed_v1",
  WALLPAPER_DESKTOP: "macweb_wallpaper_desktop_v1",
  WALLPAPER_LOCK: "macweb_wallpaper_lock_v1",
  PROFILE: "macweb_user_profile_v1",
  DEMO_AUTH: "macweb_demo_auth_v1",
  LANGUAGE_REGION: "macweb_language_region_v1",
  ACCENT: "macweb_accent_color_v1",
  APPEARANCE: "macweb_appearance_prefs_v1",
  DOCK: "macweb_dock_prefs_v1",
  DESKTOP: "macweb_desktop_prefs_v1",
  DESKTOP_ICON_POSITIONS: "macweb_desktop_icon_pos_v1",
  WIDGETS: "macweb_desktop_widgets_v1",
  REMINDERS: "macweb_widget_reminders_v1",
  SOUND: "macweb_sound_prefs_v1",
  WEB_APPS: "macweb_custom_webapps_v1",
  TRASH: "macweb_trash_items_v1",
  DESKTOP_FOLDERS: "macweb_desktop_folders_v1",
  ACCESSIBILITY: "macweb_accessibility_v1",
  CONNECTIVITY: "macweb_connectivity_v1",
  FOCUS: "macweb_focus_v1",
  NOTIFICATIONS_ENABLED: "macweb_notif_enabled_v1",
  STAGE_MANAGER: "macweb_stage_manager_v1",
  RECENT_APPS: "macweb_recent_apps_v1",
  HARDWARE: "macweb_hardware_prefs_v1",
  MENUBAR: "macweb_menubar_prefs_v1",
  BATTERY: "macweb_battery_prefs_v1",
  SHARING: "macweb_sharing_prefs_v1",
  LOGIN_ITEMS: "macweb_login_items_v1",
  SCREEN_TIME: "macweb_screentime_prefs_v1",
  SOFTWARE_UPDATE: "macweb_software_update_v1",
  WINDOW_GEOMETRY: "macweb_window_geometry_v1",
  VFS_FOLDERS: "macweb_vfs_folders_v1",
};

export const ACCENT_COLORS = [
  { id: "blue", hex: "#0a84ff", soft: "rgba(10, 132, 255, 0.22)", label: "Blue" },
  { id: "purple", hex: "#af52de", soft: "rgba(175, 82, 222, 0.22)", label: "Purple" },
  { id: "pink", hex: "#ff375f", soft: "rgba(255, 55, 95, 0.22)", label: "Pink" },
  { id: "red", hex: "#ff3b30", soft: "rgba(255, 59, 48, 0.22)", label: "Red" },
  { id: "orange", hex: "#ff9500", soft: "rgba(255, 149, 0, 0.22)", label: "Orange" },
  { id: "yellow", hex: "#ffcc00", soft: "rgba(255, 204, 0, 0.22)", label: "Yellow" },
  { id: "green", hex: "#34c759", soft: "rgba(52, 199, 89, 0.22)", label: "Green" },
  { id: "gray", hex: "#8e8e93", soft: "rgba(142, 142, 147, 0.22)", label: "Graphite" },
];

export const AVATAR_PRESETS = [
  { id: "astronaut", label: "Astronaut", emoji: "🧑‍🚀", bg: "linear-gradient(135deg, #2563eb, #7c3aed)" },
  { id: "mac", label: "Developer", emoji: "🧑‍💻", bg: "linear-gradient(135deg, #0ea5e9, #14b8a6)" },
  { id: "cat", label: "Cat", emoji: "🐱", bg: "linear-gradient(135deg, #f97316, #ec4899)" },
  { id: "fox", label: "Fox", emoji: "🦊", bg: "linear-gradient(135deg, #ea580c, #eab308)" },
  { id: "panda", label: "Panda", emoji: "🐼", bg: "linear-gradient(135deg, #475569, #1e293b)" },
  { id: "spark", label: "Creator", emoji: "✨", bg: "linear-gradient(135deg, #8b5cf6, #ec4899)" },
];

export const DEFAULT_WIDGETS = [
  { id: "w-calendar", type: "calendar", size: "small", x: 14, y: 44, config: {} },
  { id: "w-weather", type: "weather", size: "small", x: 178, y: 44, config: { city: "Cupertino", unit: "C" } },
  { id: "w-photos", type: "photos", size: "medium", x: 14, y: 204, config: { index: 0 } },
];

const DEFAULT_REMINDERS = [
  { id: "rem-1", text: "Explore Finder & Spotlight", done: true },
  { id: "rem-2", text: "Try System Settings > Appearance", done: false },
  { id: "rem-3", text: "Customize Desktop Widgets", done: false },
];

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || "Storage quota exceeded" };
  }
}

function resolveWallpaperFromSaved(saved, fallbackImage) {
  if (!saved) {
    return { id: "tahoe_default", type: "image", value: fallbackImage, name: "Tahoe" };
  }
  if (saved.id === "custom" && saved.value) {
    return saved;
  }
  const found = WALLPAPERS.find((w) => w.id === saved.id);
  if (found) {
    return { id: found.id, type: "image", value: found.image, name: found.name };
  }
  return { id: "tahoe_default", type: "image", value: fallbackImage, name: "Tahoe" };
}

const DEFAULT_DOCK_PREFS = {
  size: 56,
  position: "bottom",
  autoHide: false,
  magnification: true,
  pinnedApps: [
    "finder",
    "launchpad",
    "safari",
    "messages",
    "mail",
    "maps",
    "photos",
    "calendar",
    "notes",
    "music",
    "spotify",
    "vscode",
    "weather",
    "clock",
    "appstore",
    "webappstudio",
    "terminal",
    "settings",
  ],
};

const DEFAULT_DESKTOP_PREFS = {
  showIcons: true,
  showWidgets: true,
  showStacks: false,
  iconSize: "medium", // small | medium | large
  sortBy: "name",
  brightness: 100,
};

const DEFAULT_SOUND_PREFS = {
  enabled: true,
  muted: false,
  masterVolume: 0.65,
  outputDevice: "MacBook Pro Speakers",
  categories: {
    system: true,
    windows: true,
    alerts: true,
    ui: true,
  },
};

const DEFAULT_PROFILE = {
  displayName: "Alex Rivera",
  username: "alex",
  avatarId: "astronaut",
  customAvatarUrl: "",
  showPasswordHint: true,
  passwordHint: "Tap Unlock or press Return",
};

const DEFAULT_DEMO_AUTH = {
  passcode: "",
  requireOnLock: true,
  touchIdDemo: true,
};

const DEFAULT_LANGUAGE_REGION = {
  language: "English",
  region: "United States",
  timezone:
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone || "America/New_York"
      : "America/New_York",
  autoTimezone: true,
  use24Hour: false,
  firstDayOfWeek: "Sunday",
  temperatureUnit: "C",
};

const DEFAULT_ACCESSIBILITY = {
  reduceMotion: false,
  increaseContrast: false,
  largerText: false,
  reduceTransparency: false,
  showScrollbars: "automatic",
  voiceOverHint: false,
  cursorSize: 1,
};

const DEFAULT_APPEARANCE_PREFS = {
  highlightColor: "#0a84ff",
  iconStyle: "default", // default | light | dark | glass | tinted
  folderColor: "#0a84ff",
  widgetStyle: "glass", // glass | monochrome | tinted
  transparencyLevel: 82, // 30..100
  liquidGlassIntensity: 78, // 20..100
  sidebarIconSize: "medium", // small | medium | large
  windowRadius: 18, // 10..24 px
  fontSizeScale: 1, // 0.92..1.14
  menuBarStyle: "translucent", // translucent | solid
};

const DEFAULT_MENUBAR_PREFS = {
  showBatteryPercent: true,
  showSeconds: false,
  showAmPm: true,
  showDayOfWeek: true,
  showWifi: true,
  showBluetooth: true,
  showFocus: true,
  showSearch: true,
  showControlCenter: true,
};

const DEFAULT_BATTERY_PREFS = {
  lowPowerMode: false,
  optimizedCharging: true,
  wakeForNetwork: true,
  dimOnBattery: true,
};

const DEFAULT_SHARING_PREFS = {
  computerName: "Alex's MacBook Pro",
  localHostname: "alexs-macbook-pro.local",
  fileSharing: false,
  screenSharing: false,
  airplayReceiver: true,
  remoteLogin: false,
};

const DEFAULT_SCREEN_TIME = {
  enabled: true,
  dailyGoalMinutes: 240,
  downtimeEnabled: false,
  downtimeStart: "22:00",
  downtimeEnd: "07:00",
  appUsageMinutes: {
    safari: 48,
    vscode: 62,
    notes: 24,
    finder: 19,
    music: 35,
    messages: 16,
  },
  appLimits: {
    safari: 120,
    spotify: 90,
  },
};

const DEFAULT_SOFTWARE_UPDATE = {
  autoDownload: true,
  autoInstallMacOS: true,
  autoInstallSecurity: true,
  betaUpdates: "Off",
  lastChecked: "Today",
};

const DEFAULT_HARDWARE_PREFS = {
  keyboard: {
    keyRepeat: "fast",
    delay: "short",
    showInputMenu: true,
    inputSource: "ABC",
  },
  mouse: {
    speed: 55,
    naturalScroll: true,
    secondaryClick: true,
    acceleration: true,
    longPressDelay: 480,
  },
  privacy: {
    firewall: true,
    locationServices: true,
    analyticsOptOut: false,
  },
  display: {
    nightShift: false,
    trueTone: true,
    resolution: "Default (2880 × 1800)",
    refreshRate: "ProMotion (120 Hz)",
  },
  controlCenter: {
    showWifi: true,
    showBattery: true,
    showFocus: true,
    showBluetooth: true,
  },
};

const DEFAULT_CONNECTIVITY = {
  wifi: true,
  wifiNetwork: "Home Fiber 6E",
  knownNetworks: [
    { id: "net-1", name: "Home Fiber 6E", secured: true, signal: 3 },
    { id: "net-2", name: "Studio 5G", secured: true, signal: 2 },
    { id: "net-3", name: "Apple Store Free Wi-Fi", secured: false, signal: 2 },
  ],
  bluetooth: true,
  bluetoothDevices: [
    { id: "bt-1", name: "AirPods Pro", type: "headphones", connected: false },
    { id: "bt-2", name: "Magic Keyboard", type: "keyboard", connected: true },
    { id: "bt-3", name: "Magic Trackpad", type: "mouse", connected: true },
  ],
  airdrop: "contacts",
  screenMirror: false,
};

const DEFAULT_FOCUS = {
  enabled: false,
  activeProfile: "Do Not Disturb",
};

const WIDGET_DIMS = {
  small: { w: 160, h: 156 },
  medium: { w: 320, h: 156 },
  large: { w: 320, h: 264 },
};

function findNonOverlappingWidgetPos(existing, size = "small") {
  const dims = WIDGET_DIMS[size] || WIDGET_DIMS.small;
  const maxW = typeof window !== "undefined" ? Math.max(400, window.innerWidth) : 1280;
  const maxH = typeof window !== "undefined" ? Math.max(400, window.innerHeight) : 800;
  const stepX = 172;
  const stepY = 168;
  const startX = 14;
  const startY = 44;

  const overlaps = (x, y) =>
    existing.some((w) => {
      const wd = WIDGET_DIMS[w.size || "small"] || WIDGET_DIMS.small;
      const wx = w.x ?? 14;
      const wy = w.y ?? 44;
      return x < wx + wd.w + 10 && x + dims.w + 10 > wx && y < wy + wd.h + 10 && y + dims.h + 10 > wy;
    });

  for (let col = 0; col < 5; col++) {
    const x = startX + col * stepX;
    if (x + dims.w > maxW - 140) break;
    for (let row = 0; row < 6; row++) {
      const y = startY + row * stepY;
      if (y + dims.h > maxH - 96) break;
      if (!overlaps(x, y)) return { x, y };
    }
  }

  return {
    x: Math.min(Math.max(14, maxW - dims.w - 140), 14 + ((existing.length * 24) % 160)),
    y: Math.min(Math.max(44, maxH - dims.h - 110), 44 + ((existing.length * 28) % 200)),
  };
}

const DEFAULT_TRASH_ITEMS = [
  {
    id: "trash-old-notes",
    name: "Old Drafts.txt",
    kind: "Text Document",
    size: "4 KB",
    deletedAt: "Yesterday",
    sourceFolder: "documents",
    preview: "Archived notes from earlier sprint.",
  },
  {
    id: "trash-installer",
    name: "Install macOS Helper.dmg",
    kind: "Disk Image",
    size: "14.8 MB",
    deletedAt: "2 days ago",
    sourceFolder: "downloads",
    preview: "Mounted installer package.",
  },
];

const SystemPreferencesContext = createContext(null);

export function SystemPreferencesProvider({ children, isLightTheme }) {
  // ─── First-Boot Setup State ─────────────────────────────────────────
  const [setupCompleted, setSetupCompletedState] = useState(() =>
    Boolean(safeReadJson(STORAGE_KEYS.SETUP_COMPLETED, false))
  );

  // ─── Lock Screen & Power State ─────────────────────────────────────
  const [isLocked, setIsLocked] = useState(() =>
    Boolean(safeReadJson(STORAGE_KEYS.SETUP_COMPLETED, false))
  );
  const [isSleeping, setIsSleeping] = useState(false);
  const [hasUnlockedOnce, setHasUnlockedOnce] = useState(() =>
    !Boolean(safeReadJson(STORAGE_KEYS.SETUP_COMPLETED, false))
  );

  // ─── Wallpapers ────────────────────────────────────────────────────
  const [desktopWallpaper, setDesktopWallpaperState] = useState(() =>
    resolveWallpaperFromSaved(
      safeReadJson(STORAGE_KEYS.WALLPAPER_DESKTOP, null),
      isLightTheme ? defaultWallpaperLight : defaultWallpaperDark
    )
  );

  const [lockWallpaper, setLockWallpaperState] = useState(() => {
    const savedLock = safeReadJson(STORAGE_KEYS.WALLPAPER_LOCK, null);
    if (savedLock) {
      return resolveWallpaperFromSaved(savedLock, defaultWallpaperDark);
    }
    const sequoiaForest = WALLPAPERS.find((w) => w.id === "sequoia_2");
    return sequoiaForest
      ? { id: sequoiaForest.id, type: "image", value: sequoiaForest.image, name: sequoiaForest.name }
      : { id: "tahoe_default", type: "image", value: defaultWallpaperDark, name: "Tahoe Dark" };
  });

  useEffect(() => {
    if (desktopWallpaper.id === "tahoe_default") {
      setDesktopWallpaperState({
        id: "tahoe_default",
        type: "image",
        value: isLightTheme ? defaultWallpaperLight : defaultWallpaperDark,
        name: isLightTheme ? "Tahoe Light" : "Tahoe Dark",
      });
    }
  }, [isLightTheme, desktopWallpaper.id]);

  // ─── User Profile & Simulated Local Demo Passcode ──────────────────
  const [userProfile, setUserProfileState] = useState(() => ({
    ...DEFAULT_PROFILE,
    ...safeReadJson(STORAGE_KEYS.PROFILE, {}),
  }));

  const [demoAuth, setDemoAuthState] = useState(() => ({
    ...DEFAULT_DEMO_AUTH,
    ...safeReadJson(STORAGE_KEYS.DEMO_AUTH, {}),
  }));

  const [languageRegion, setLanguageRegionState] = useState(() => ({
    ...DEFAULT_LANGUAGE_REGION,
    ...safeReadJson(STORAGE_KEYS.LANGUAGE_REGION, {}),
  }));

  // ─── Accent Color & Accessibility ──────────────────────────────────
  const [accentColorId, setAccentColorIdState] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.ACCENT) || "blue";
    } catch {
      return "blue";
    }
  });

  const [accessibility, setAccessibilityState] = useState(() => ({
    ...DEFAULT_ACCESSIBILITY,
    ...safeReadJson(STORAGE_KEYS.ACCESSIBILITY, {}),
  }));

  const [appearancePrefs, setAppearancePrefsState] = useState(() => ({
    ...DEFAULT_APPEARANCE_PREFS,
    ...safeReadJson(STORAGE_KEYS.APPEARANCE, {}),
  }));

  const [menuBarPrefs, setMenuBarPrefsState] = useState(() => ({
    ...DEFAULT_MENUBAR_PREFS,
    ...safeReadJson(STORAGE_KEYS.MENUBAR, {}),
  }));

  const [batteryPrefs, setBatteryPrefsState] = useState(() => ({
    ...DEFAULT_BATTERY_PREFS,
    ...safeReadJson(STORAGE_KEYS.BATTERY, {}),
  }));

  const [sharingPrefs, setSharingPrefsState] = useState(() => ({
    ...DEFAULT_SHARING_PREFS,
    ...safeReadJson(STORAGE_KEYS.SHARING, {}),
  }));

  const [loginItems, setLoginItemsState] = useState(() =>
    safeReadJson(STORAGE_KEYS.LOGIN_ITEMS, ["finder", "notes"])
  );

  const [screenTimePrefs, setScreenTimePrefsState] = useState(() => ({
    ...DEFAULT_SCREEN_TIME,
    ...safeReadJson(STORAGE_KEYS.SCREEN_TIME, {}),
  }));

  const [softwareUpdatePrefs, setSoftwareUpdatePrefsState] = useState(() => ({
    ...DEFAULT_SOFTWARE_UPDATE,
    ...safeReadJson(STORAGE_KEYS.SOFTWARE_UPDATE, {}),
  }));

  useEffect(() => {
    const accent = ACCENT_COLORS.find((c) => c.id === accentColorId) || ACCENT_COLORS[0];
    document.documentElement.style.setProperty("--accent-color", accent.hex);
    document.documentElement.style.setProperty("--accent-color-soft", accent.soft);
    try {
      localStorage.setItem(STORAGE_KEYS.ACCENT, accent.id);
    } catch {
      // ignore storage errors
    }
  }, [accentColorId]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("reduce-motion-enabled", Boolean(accessibility.reduceMotion));
    root.classList.toggle("increase-contrast-enabled", Boolean(accessibility.increaseContrast));
    root.classList.toggle("larger-text-enabled", Boolean(accessibility.largerText));
    root.classList.toggle("reduce-transparency-enabled", Boolean(accessibility.reduceTransparency));
    root.style.setProperty("--cursor-scale", String(accessibility.cursorSize || 1));
    safeWriteJson(STORAGE_KEYS.ACCESSIBILITY, accessibility);
  }, [accessibility]);

  useEffect(() => {
    const root = document.documentElement;
    const transparency = appearancePrefs.transparencyLevel ?? 82;
    const glassIntensity = appearancePrefs.liquidGlassIntensity ?? 78;
    const blurPx = Math.round((transparency / 100) * 28);
    const alpha = Math.max(0.54, Math.min(0.98, 1 - (transparency - 35) * 0.0052));
    const specular = Math.max(0.08, Math.min(0.55, (glassIntensity / 100) * 0.44));
    root.style.setProperty("--highlight-color", appearancePrefs.highlightColor || "#0a84ff");
    root.style.setProperty("--folder-color", appearancePrefs.folderColor || "#0a84ff");
    root.style.setProperty("--window-radius", `${appearancePrefs.windowRadius ?? 18}px`);
    root.style.setProperty("--glass-blur", `${blurPx}px`);
    root.style.setProperty("--glass-opacity", alpha.toFixed(2));
    root.style.setProperty("--glass-specular", specular.toFixed(2));
    root.style.setProperty("--ui-font-scale", String(appearancePrefs.fontSizeScale ?? 1));
    root.dataset.iconStyle = appearancePrefs.iconStyle || "default";
    root.dataset.widgetStyle = appearancePrefs.widgetStyle || "glass";
    root.dataset.sidebarIcons = appearancePrefs.sidebarIconSize || "medium";
    root.dataset.menubarStyle = appearancePrefs.menuBarStyle || "translucent";
    safeWriteJson(STORAGE_KEYS.APPEARANCE, appearancePrefs);
  }, [appearancePrefs]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.MENUBAR, menuBarPrefs);
  }, [menuBarPrefs]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.BATTERY, batteryPrefs);
  }, [batteryPrefs]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.SHARING, sharingPrefs);
  }, [sharingPrefs]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.LOGIN_ITEMS, loginItems);
  }, [loginItems]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.SCREEN_TIME, screenTimePrefs);
  }, [screenTimePrefs]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.SOFTWARE_UPDATE, softwareUpdatePrefs);
  }, [softwareUpdatePrefs]);

  // ─── Dock, Desktop, Widgets, Hardware, Sound, Connectivity, Focus ──
  const [dockPrefs, setDockPrefsState] = useState(() => ({
    ...DEFAULT_DOCK_PREFS,
    ...safeReadJson(STORAGE_KEYS.DOCK, {}),
  }));

  const [desktopPrefs, setDesktopPrefsState] = useState(() => ({
    ...DEFAULT_DESKTOP_PREFS,
    ...safeReadJson(STORAGE_KEYS.DESKTOP, {}),
  }));

  const [desktopIconPositions, setDesktopIconPositionsState] = useState(() =>
    safeReadJson(STORAGE_KEYS.DESKTOP_ICON_POSITIONS, {})
  );

  const [desktopWidgets, setDesktopWidgetsState] = useState(() => {
    const saved = safeReadJson(STORAGE_KEYS.WIDGETS, null);
    return Array.isArray(saved) && saved.length ? saved : DEFAULT_WIDGETS;
  });

  const [widgetReminders, setWidgetRemindersState] = useState(() =>
    safeReadJson(STORAGE_KEYS.REMINDERS, DEFAULT_REMINDERS)
  );

  const [hardwarePrefs, setHardwarePrefsState] = useState(() => {
    const loaded = safeReadJson(STORAGE_KEYS.HARDWARE, {});
    return {
      keyboard: { ...DEFAULT_HARDWARE_PREFS.keyboard, ...(loaded?.keyboard || {}) },
      mouse: { ...DEFAULT_HARDWARE_PREFS.mouse, ...(loaded?.mouse || {}) },
      privacy: { ...DEFAULT_HARDWARE_PREFS.privacy, ...(loaded?.privacy || {}) },
      display: { ...DEFAULT_HARDWARE_PREFS.display, ...(loaded?.display || {}) },
      controlCenter: { ...DEFAULT_HARDWARE_PREFS.controlCenter, ...(loaded?.controlCenter || {}) },
    };
  });

  const [soundPrefs, setSoundPrefsState] = useState(() => {
    const loaded = safeReadJson(STORAGE_KEYS.SOUND, {});
    return {
      ...DEFAULT_SOUND_PREFS,
      ...loaded,
      categories: {
        ...DEFAULT_SOUND_PREFS.categories,
        ...(loaded?.categories || {}),
      },
    };
  });

  const [connectivity, setConnectivityState] = useState(() => {
    const loaded = safeReadJson(STORAGE_KEYS.CONNECTIVITY, {});
    return {
      ...DEFAULT_CONNECTIVITY,
      ...loaded,
      knownNetworks: loaded?.knownNetworks?.length ? loaded.knownNetworks : DEFAULT_CONNECTIVITY.knownNetworks,
      bluetoothDevices: loaded?.bluetoothDevices?.length ? loaded.bluetoothDevices : DEFAULT_CONNECTIVITY.bluetoothDevices,
    };
  });

  const [focusMode, setFocusModeState] = useState(() => ({
    ...DEFAULT_FOCUS,
    ...safeReadJson(STORAGE_KEYS.FOCUS, {}),
  }));

  const [notificationsEnabled, setNotificationsEnabledState] = useState(() => {
    const saved = safeReadJson(STORAGE_KEYS.NOTIFICATIONS_ENABLED, true);
    return saved !== false;
  });

  const [stageManager, setStageManagerState] = useState(() =>
    Boolean(safeReadJson(STORAGE_KEYS.STAGE_MANAGER, false))
  );

  const [recentApps, setRecentApps] = useState(() =>
    safeReadJson(STORAGE_KEYS.RECENT_APPS, ["finder", "safari", "notes", "terminal"])
  );

  useEffect(() => {
    soundEngine.updatePrefs(soundPrefs);
    safeWriteJson(STORAGE_KEYS.SOUND, soundPrefs);
  }, [soundPrefs]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.CONNECTIVITY, connectivity);
  }, [connectivity]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.FOCUS, focusMode);
  }, [focusMode]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.NOTIFICATIONS_ENABLED, notificationsEnabled);
  }, [notificationsEnabled]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.STAGE_MANAGER, stageManager);
  }, [stageManager]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.LANGUAGE_REGION, languageRegion);
  }, [languageRegion]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.DEMO_AUTH, demoAuth);
  }, [demoAuth]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.HARDWARE, hardwarePrefs);
  }, [hardwarePrefs]);

  // ─── Notifications, Overlays, Cross-App Routing ────────────────────
  const [notifications, setNotifications] = useState([
    {
      id: "notif-welcome-1",
      app: "macOS Tahoe",
      title: "Welcome to your Mac Desktop",
      body: "Right-click or long-press Desktop to customize Widgets and Folders.",
      icon: "🖥️",
      time: "Now",
    },
    {
      id: "notif-welcome-2",
      app: "System Settings",
      title: "Offline Mode Ready",
      body: "Core OS apps, wallpapers, and sounds work seamlessly offline.",
      icon: "⚙️",
      time: "Now",
    },
  ]);
  const [toasts, setToasts] = useState([]);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [launchpadOpen, setLaunchpadOpen] = useState(false);
  const [notificationCenterOpen, setNotificationCenterOpen] = useState(false);
  const [widgetGalleryOpen, setWidgetGalleryOpen] = useState(false);
  const [widgetEditMode, setWidgetEditMode] = useState(false);
  const [widgetEditSnapshot, setWidgetEditSnapshot] = useState(null);
  const [finderRequest, setFinderRequest] = useState(null);
  const [finderViewRequest, setFinderViewRequest] = useState(null);
  const [settingsInitialTab, setSettingsInitialTab] = useState(null);
  const [openedFilePayload, setOpenedFilePayload] = useState(null);

  // ─── Custom Web Apps (Web App Studio) ──────────────────────────────
  const [webApps, setWebApps] = useState(() => safeReadJson(STORAGE_KEYS.WEB_APPS, []));

  // ─── Trash & Virtual Folders + IndexedDB Finder Files ──────────────
  const [trashItems, setTrashItems] = useState(() =>
    safeReadJson(STORAGE_KEYS.TRASH, DEFAULT_TRASH_ITEMS)
  );
  const [desktopFolders, setDesktopFolders] = useState(() =>
    safeReadJson(STORAGE_KEYS.DESKTOP_FOLDERS, [])
  );
  const [vfsExtraFolders, setVfsExtraFolders] = useState(() =>
    safeReadJson(STORAGE_KEYS.VFS_FOLDERS, {})
  );
  const [finderImportedFiles, setFinderImportedFiles] = useState([]);

  useEffect(() => {
    let active = true;
    getAllStoredFinderEntries().then((entries) => {
      if (active) setFinderImportedFiles(entries);
    });
    return () => {
      active = false;
    };
  }, []);

  // ─── Actions ───────────────────────────────────────────────────────
  const t = useCallback(
    (key, fallback) => translateOS(languageRegion?.language || "English", key, fallback),
    [languageRegion?.language]
  );

  const pushNotification = useCallback(
    ({ app = "macOS", title, body, icon = "🔔" }) => {
      if (!notificationsEnabled) return;
      const item = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        app,
        title,
        body,
        icon,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setNotifications((prev) => [item, ...prev].slice(0, 25));

      if (focusMode?.enabled) return;

      setToasts((prev) => [item, ...prev].slice(0, 3));
      soundEngine.playNotification();

      setTimeout(() => {
        setToasts((prev) => prev.filter((tItem) => tItem.id !== item.id));
      }, 4200);
    },
    [notificationsEnabled, focusMode?.enabled]
  );

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const dismissNotificationGroup = useCallback((appName) => {
    setNotifications((prev) => prev.filter((n) => n.app !== appName));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const updateLanguageRegion = useCallback((patch) => {
    setLanguageRegionState((prev) =>
      typeof patch === "function" ? patch(prev) : { ...prev, ...patch }
    );
  }, []);

  const updateDemoAuth = useCallback((patch) => {
    setDemoAuthState((prev) =>
      typeof patch === "function" ? patch(prev) : { ...prev, ...patch }
    );
  }, []);

  const updateHardwarePrefs = useCallback((section, patch) => {
    setHardwarePrefsState((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        ...(typeof patch === "function" ? patch(prev[section] || {}) : patch),
      },
    }));
  }, []);

  const updateDesktopIconPosition = useCallback((id, coords) => {
    setDesktopIconPositionsState((prev) => {
      const next = { ...prev, [id]: coords };
      safeWriteJson(STORAGE_KEYS.DESKTOP_ICON_POSITIONS, next);
      return next;
    });
  }, []);

  const resetDesktopIconPositions = useCallback(() => {
    setDesktopIconPositionsState({});
    safeWriteJson(STORAGE_KEYS.DESKTOP_ICON_POSITIONS, {});
  }, []);

  // ─── Widget Management & Edit Mode ─────────────────────────────────
  const enterWidgetEditMode = useCallback(() => {
    setWidgetEditSnapshot(JSON.parse(JSON.stringify(desktopWidgets || [])));
    setNotificationCenterOpen(false);
    setSpotlightOpen(false);
    setLaunchpadOpen(false);
    setWidgetEditMode(true);
    soundEngine.playClick();
  }, [desktopWidgets]);

  const confirmWidgetEditMode = useCallback(() => {
    setWidgetEditMode(false);
    setWidgetGalleryOpen(false);
    setWidgetEditSnapshot(null);
    soundEngine.playClick();
  }, []);

  const cancelWidgetEditMode = useCallback(() => {
    if (Array.isArray(widgetEditSnapshot)) {
      setDesktopWidgetsState(widgetEditSnapshot);
      safeWriteJson(STORAGE_KEYS.WIDGETS, widgetEditSnapshot);
    }
    setWidgetEditMode(false);
    setWidgetGalleryOpen(false);
    setWidgetEditSnapshot(null);
    soundEngine.playClick();
  }, [widgetEditSnapshot]);

  const addWidget = useCallback((type, size = "small", config = {}) => {
    let created = null;
    setDesktopWidgetsState((prev) => {
      const pos = findNonOverlappingWidgetPos(prev, size);
      created = {
        id: `w-${type}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        type,
        size,
        x: pos.x,
        y: pos.y,
        config,
      };
      const next = [...prev, created];
      safeWriteJson(STORAGE_KEYS.WIDGETS, next);
      return next;
    });
    soundEngine.playClick();
    return created;
  }, []);

  const updateWidget = useCallback((id, patch) => {
    setDesktopWidgetsState((prev) => {
      const next = prev.map((w) =>
        w.id === id
          ? {
              ...w,
              ...patch,
              config: patch.config ? { ...(w.config || {}), ...patch.config } : w.config,
            }
          : w
      );
      safeWriteJson(STORAGE_KEYS.WIDGETS, next);
      return next;
    });
  }, []);

  const removeWidget = useCallback((id) => {
    setDesktopWidgetsState((prev) => {
      const next = prev.filter((w) => w.id !== id);
      safeWriteJson(STORAGE_KEYS.WIDGETS, next);
      return next;
    });
    soundEngine.playTrash();
  }, []);

  const toggleWidgetReminder = useCallback((id) => {
    setWidgetRemindersState((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r));
      safeWriteJson(STORAGE_KEYS.REMINDERS, next);
      return next;
    });
    soundEngine.playClick();
  }, []);

  const addWidgetReminder = useCallback((text) => {
    const clean = text?.trim();
    if (!clean) return;
    setWidgetRemindersState((prev) => {
      const next = [...prev, { id: `rem-${Date.now()}`, text: clean, done: false }];
      safeWriteJson(STORAGE_KEYS.REMINDERS, next);
      return next;
    });
    soundEngine.playClick();
  }, []);

  const removeWidgetReminder = useCallback((id) => {
    setWidgetRemindersState((prev) => {
      const next = prev.filter((r) => r.id !== id);
      safeWriteJson(STORAGE_KEYS.REMINDERS, next);
      return next;
    });
  }, []);

  // ─── Setup Completion & System Factory Reset ───────────────────────
  const completeSetup = useCallback(
    (payload = {}) => {
      if (payload.languageRegion) {
        setLanguageRegionState((prev) => {
          const next = { ...prev, ...payload.languageRegion };
          safeWriteJson(STORAGE_KEYS.LANGUAGE_REGION, next);
          return next;
        });
      }
      if (payload.accessibility) {
        setAccessibilityState((prev) => {
          const next = { ...prev, ...payload.accessibility };
          safeWriteJson(STORAGE_KEYS.ACCESSIBILITY, next);
          return next;
        });
      }
      if (payload.userProfile) {
        setUserProfileState((prev) => {
          const next = { ...prev, ...payload.userProfile };
          safeWriteJson(STORAGE_KEYS.PROFILE, next);
          return next;
        });
      }
      if (payload.demoAuth) {
        setDemoAuthState((prev) => {
          const next = { ...prev, ...payload.demoAuth };
          safeWriteJson(STORAGE_KEYS.DEMO_AUTH, next);
          return next;
        });
      }
      if (payload.dockPrefs) {
        setDockPrefsState((prev) => {
          const next = { ...prev, ...payload.dockPrefs };
          safeWriteJson(STORAGE_KEYS.DOCK, next);
          return next;
        });
      }
      if (payload.desktopPrefs) {
        setDesktopPrefsState((prev) => {
          const next = { ...prev, ...payload.desktopPrefs };
          safeWriteJson(STORAGE_KEYS.DESKTOP, next);
          return next;
        });
      }
      if (typeof payload.notificationsEnabled === "boolean") {
        setNotificationsEnabledState(payload.notificationsEnabled);
        safeWriteJson(STORAGE_KEYS.NOTIFICATIONS_ENABLED, payload.notificationsEnabled);
      }
      if (payload.privacy) {
        setHardwarePrefsState((prev) => {
          const next = { ...prev, privacy: { ...prev.privacy, ...payload.privacy } };
          safeWriteJson(STORAGE_KEYS.HARDWARE, next);
          return next;
        });
      }

      if (payload.keyboard) {
        setHardwarePrefsState((prev) => {
          const next = { ...prev, keyboard: { ...prev.keyboard, ...payload.keyboard } };
          safeWriteJson(STORAGE_KEYS.HARDWARE, next);
          return next;
        });
      }

      if (payload.computerName) {
        setSharingPrefsState((prev) => {
          const cleanHost = payload.computerName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") || "mac";
          const next = {
            ...prev,
            computerName: payload.computerName,
            localHostname: `${cleanHost}.local`,
          };
          safeWriteJson(STORAGE_KEYS.SHARING, next);
          return next;
        });
      }

      safeWriteJson(STORAGE_KEYS.SETUP_COMPLETED, true);
      setSetupCompletedState(true);
      setIsLocked(false);
      setIsSleeping(false);
      setHasUnlockedOnce(true);
      soundEngine.playUnlock();
    },
    []
  );

  const resetSystemPreferences = useCallback(() => {
    try {
      const toRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (
          k &&
          (k.startsWith("macweb_") ||
            k === "theme" ||
            k === "theme_mode" ||
            k === "calendar-lists" ||
            k === "calendar-events" ||
            k === "safari_bookmarks" ||
            k === "safari_reading_list")
        ) {
          toRemove.push(k);
        }
      }
      toRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore
    }
    clearAllFinderEntries().catch(() => {});

    setUserProfileState(DEFAULT_PROFILE);
    setDemoAuthState(DEFAULT_DEMO_AUTH);
    setLanguageRegionState(DEFAULT_LANGUAGE_REGION);
    setAccentColorIdState("blue");
    setAppearancePrefsState(DEFAULT_APPEARANCE_PREFS);
    setAccessibilityState(DEFAULT_ACCESSIBILITY);
    setDockPrefsState(DEFAULT_DOCK_PREFS);
    setDesktopPrefsState(DEFAULT_DESKTOP_PREFS);
    setDesktopIconPositionsState({});
    setDesktopWidgetsState(DEFAULT_WIDGETS);
    setWidgetRemindersState(DEFAULT_REMINDERS);
    setHardwarePrefsState(DEFAULT_HARDWARE_PREFS);
    setSoundPrefsState(DEFAULT_SOUND_PREFS);
    setConnectivityState(DEFAULT_CONNECTIVITY);
    setFocusModeState(DEFAULT_FOCUS);
    setMenuBarPrefsState(DEFAULT_MENUBAR_PREFS);
    setBatteryPrefsState(DEFAULT_BATTERY_PREFS);
    setSharingPrefsState(DEFAULT_SHARING_PREFS);
    setLoginItemsState(["finder", "notes"]);
    setScreenTimePrefsState(DEFAULT_SCREEN_TIME);
    setSoftwareUpdatePrefsState(DEFAULT_SOFTWARE_UPDATE);
    setNotificationsEnabledState(true);
    setStageManagerState(false);
    setRecentApps(["finder", "safari", "notes", "terminal"]);
    setWebApps([]);
    setDesktopFolders([]);
    setVfsExtraFolders({});
    setFinderImportedFiles([]);
    setTrashItems(DEFAULT_TRASH_ITEMS);
    setSpotlightOpen(false);
    setLaunchpadOpen(false);
    setNotificationCenterOpen(false);
    setWidgetGalleryOpen(false);
    setWidgetEditMode(false);
    setWidgetEditSnapshot(null);

    setSetupCompletedState(false);
    setIsLocked(false);
    setIsSleeping(false);
    setHasUnlockedOnce(false);
    soundEngine.playLock();
  }, []);

  const updateConnectivity = useCallback((patch) => {
    setConnectivityState((prev) =>
      typeof patch === "function" ? patch(prev) : { ...prev, ...patch }
    );
  }, []);

  const toggleWifi = useCallback(() => {
    setConnectivityState((prev) => ({ ...prev, wifi: !prev.wifi }));
  }, []);

  const toggleBluetooth = useCallback(() => {
    setConnectivityState((prev) => ({ ...prev, bluetooth: !prev.bluetooth }));
  }, []);

  const cycleAirdrop = useCallback(() => {
    setConnectivityState((prev) => {
      const order = ["off", "contacts", "everyone"];
      const idx = order.indexOf(prev.airdrop || "off");
      return { ...prev, airdrop: order[(idx + 1) % order.length] };
    });
  }, []);

  const connectWifiNetwork = useCallback((networkName) => {
    setConnectivityState((prev) => ({
      ...prev,
      wifi: true,
      wifiNetwork: networkName,
    }));
  }, []);

  const toggleBluetoothDevice = useCallback((deviceId) => {
    setConnectivityState((prev) => ({
      ...prev,
      bluetooth: true,
      bluetoothDevices: (prev.bluetoothDevices || []).map((d) =>
        d.id === deviceId ? { ...d, connected: !d.connected } : d
      ),
    }));
  }, []);

  const updateFocusMode = useCallback((patch) => {
    setFocusModeState((prev) =>
      typeof patch === "function" ? patch(prev) : { ...prev, ...patch }
    );
  }, []);

  const toggleFocus = useCallback(() => {
    setFocusModeState((prev) => ({ ...prev, enabled: !prev.enabled }));
  }, []);

  const recordRecentApp = useCallback((appId) => {
    if (!appId || appId === "launchpad") return;
    setRecentApps((prev) => {
      const next = [appId, ...prev.filter((id) => id !== appId)].slice(0, 8);
      safeWriteJson(STORAGE_KEYS.RECENT_APPS, next);
      return next;
    });
  }, []);

  const clearRecentApps = useCallback(() => {
    setRecentApps([]);
    safeWriteJson(STORAGE_KEYS.RECENT_APPS, []);
  }, []);

  const navigateFinderTo = useCallback((folder) => {
    setFinderRequest({ folder, ts: Date.now() });
  }, []);

  const requestFinderView = useCallback((mode) => {
    setFinderViewRequest({ mode, ts: Date.now() });
  }, []);

  const setDesktopWallpaper = useCallback((wp) => {
    if (!wp) return { ok: false, error: "Invalid wallpaper" };
    const normalized = {
      id: wp.id || "custom",
      type: wp.type || "image",
      value: wp.value || wp.image,
      name: wp.name || "Wallpaper",
    };
    setDesktopWallpaperState(normalized);
    const persistPayload =
      normalized.id === "custom"
        ? normalized
        : { id: normalized.id, type: "image", name: normalized.name };
    const res = safeWriteJson(STORAGE_KEYS.WALLPAPER_DESKTOP, persistPayload);
    if (!res.ok) {
      soundEngine.playError();
    }
    return res;
  }, []);

  const setLockWallpaper = useCallback((wp) => {
    if (!wp) return { ok: false, error: "Invalid wallpaper" };
    const normalized = {
      id: wp.id || "custom",
      type: wp.type || "image",
      value: wp.value || wp.image,
      name: wp.name || "Lock Wallpaper",
    };
    setLockWallpaperState(normalized);
    const persistPayload =
      normalized.id === "custom"
        ? normalized
        : { id: normalized.id, type: "image", name: normalized.name };
    return safeWriteJson(STORAGE_KEYS.WALLPAPER_LOCK, persistPayload);
  }, []);

  const updateUserProfile = useCallback((patch) => {
    setUserProfileState((prev) => {
      const next = { ...prev, ...patch };
      safeWriteJson(STORAGE_KEYS.PROFILE, next);
      return next;
    });
  }, []);

  const updateDockPrefs = useCallback((patch) => {
    setDockPrefsState((prev) => {
      const next = typeof patch === "function" ? patch(prev) : { ...prev, ...patch };
      safeWriteJson(STORAGE_KEYS.DOCK, next);
      return next;
    });
  }, []);

  const updateDesktopPrefs = useCallback((patch) => {
    setDesktopPrefsState((prev) => {
      const next = typeof patch === "function" ? patch(prev) : { ...prev, ...patch };
      safeWriteJson(STORAGE_KEYS.DESKTOP, next);
      return next;
    });
  }, []);

  const updateSoundPrefs = useCallback((patch) => {
    setSoundPrefsState((prev) => {
      const next =
        typeof patch === "function"
          ? patch(prev)
          : {
              ...prev,
              ...patch,
              categories: patch.categories
                ? { ...prev.categories, ...patch.categories }
                : prev.categories,
            };
      return next;
    });
  }, []);

  const lockScreen = useCallback(() => {
    setSpotlightOpen(false);
    setLaunchpadOpen(false);
    setNotificationCenterOpen(false);
    setWidgetGalleryOpen(false);
    setIsSleeping(false);
    setIsLocked(true);
    soundEngine.playLock();
  }, []);

  const unlockScreen = useCallback(() => {
    setIsSleeping(false);
    setIsLocked(false);
    setHasUnlockedOnce(true);
    soundEngine.playUnlock();
  }, []);

  const sleepScreen = useCallback(() => {
    setIsSleeping(true);
    setIsLocked(true);
    soundEngine.playLock();
  }, []);

  const wakeScreen = useCallback(() => {
    setIsSleeping(false);
  }, []);

  // ─── Web App Studio CRUD ───────────────────────────────────────────
  const saveWebApp = useCallback((appData) => {
    let savedEntry = null;
    setWebApps((prev) => {
      const existing = prev.find((a) => a.id === appData.id);
      const id = appData.id || `webapp-${Date.now()}`;
      savedEntry = {
        ...existing,
        ...appData,
        id,
        isCustomWebApp: true,
        updatedAt: new Date().toISOString(),
        createdAt: existing?.createdAt || new Date().toISOString(),
      };
      const next = existing
        ? prev.map((a) => (a.id === id ? savedEntry : a))
        : [...prev, savedEntry];
      safeWriteJson(STORAGE_KEYS.WEB_APPS, next);
      return next;
    });
    return savedEntry;
  }, []);

  const deleteWebApp = useCallback((appId) => {
    setWebApps((prev) => {
      const next = prev.filter((a) => a.id !== appId);
      safeWriteJson(STORAGE_KEYS.WEB_APPS, next);
      return next;
    });
    setDockPrefsState((prev) => {
      const next = {
        ...prev,
        pinnedApps: (prev.pinnedApps || []).filter((id) => id !== appId),
      };
      safeWriteJson(STORAGE_KEYS.DOCK, next);
      return next;
    });
    soundEngine.playTrash();
  }, []);

  const toggleDockPin = useCallback((appId) => {
    setDockPrefsState((prev) => {
      const list = prev.pinnedApps || [];
      const exists = list.includes(appId);
      const nextList = exists ? list.filter((id) => id !== appId) : [...list, appId];
      const next = { ...prev, pinnedApps: nextList };
      safeWriteJson(STORAGE_KEYS.DOCK, next);
      return next;
    });
  }, []);

  // ─── Trash & Desktop/VFS Folder Operations ─────────────────────────
  const moveToTrash = useCallback((item) => {
    const trashEntry = {
      id: item.id || `trash-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: item.name,
      kind: item.kind || (item.type === "folder" ? "Folder" : "Document"),
      size: item.size || "2 KB",
      deletedAt: "Just now",
      sourceFolder: item.sourceFolder || "desktop",
      preview: item.preview || "",
      desktopFolderId: item.desktopFolderId,
      vfsFolderId: item.vfsFolderId,
    };
    setTrashItems((prev) => {
      const next = [trashEntry, ...prev];
      safeWriteJson(STORAGE_KEYS.TRASH, next);
      return next;
    });
    if (item.desktopFolderId) {
      setDesktopFolders((prev) => {
        const next = prev.filter((f) => f.id !== item.desktopFolderId);
        safeWriteJson(STORAGE_KEYS.DESKTOP_FOLDERS, next);
        return next;
      });
    }
    if (item.vfsFolderId && item.sourceFolder) {
      setVfsExtraFolders((prev) => {
        const next = {
          ...prev,
          [item.sourceFolder]: (prev[item.sourceFolder] || []).filter(
            (f) => f.id !== item.vfsFolderId
          ),
        };
        safeWriteJson(STORAGE_KEYS.VFS_FOLDERS, next);
        return next;
      });
    }
    soundEngine.playTrash();
  }, []);

  const restoreFromTrash = useCallback((trashId) => {
    setTrashItems((prev) => {
      const target = prev.find((tItem) => tItem.id === trashId);
      const next = prev.filter((tItem) => tItem.id !== trashId);
      safeWriteJson(STORAGE_KEYS.TRASH, next);
      if (target && target.sourceFolder === "desktop" && target.desktopFolderId) {
        setDesktopFolders((folders) => {
          const restored = {
            id: `folder-${Date.now()}`,
            name: target.name,
            kind: target.kind,
            createdAt: "Restored",
          };
          const nextFolders = [...folders, restored];
          safeWriteJson(STORAGE_KEYS.DESKTOP_FOLDERS, nextFolders);
          return nextFolders;
        });
      } else if (target && target.vfsFolderId && target.sourceFolder) {
        setVfsExtraFolders((map) => {
          const nextMap = {
            ...map,
            [target.sourceFolder]: [
              ...(map[target.sourceFolder] || []),
              {
                id: `vfolder-${Date.now()}`,
                name: target.name,
                createdAt: "Restored",
              },
            ],
          };
          safeWriteJson(STORAGE_KEYS.VFS_FOLDERS, nextMap);
          return nextMap;
        });
      }
      return next;
    });
    soundEngine.playClick();
  }, []);

  const emptyTrash = useCallback(() => {
    setTrashItems([]);
    safeWriteJson(STORAGE_KEYS.TRASH, []);
    soundEngine.playTrash();
  }, []);

  const createDesktopFolder = useCallback(
    (name) => {
      const folderName = name?.trim() || `Untitled Folder ${desktopFolders.length + 1}`;
      const entry = {
        id: `dfolder-${Date.now()}`,
        name: folderName,
        kind: "Folder",
        createdAt: "Just now",
      };
      setDesktopFolders((prev) => {
        const next = [...prev, entry];
        safeWriteJson(STORAGE_KEYS.DESKTOP_FOLDERS, next);
        return next;
      });
      soundEngine.playClick();
      return entry;
    },
    [desktopFolders.length]
  );

  const createFolderInDirectory = useCallback(
    (dirKey = "desktop", name) => {
      if (dirKey === "desktop") {
        return createDesktopFolder(name);
      }
      const existing = vfsExtraFolders[dirKey] || [];
      const folderName = name?.trim() || `Untitled Folder ${existing.length + 1}`;
      const entry = {
        id: `vfolder-${Date.now()}`,
        name: folderName,
        createdAt: "Just now",
      };
      setVfsExtraFolders((prev) => {
        const next = {
          ...prev,
          [dirKey]: [...(prev[dirKey] || []), entry],
        };
        safeWriteJson(STORAGE_KEYS.VFS_FOLDERS, next);
        return next;
      });
      soundEngine.playClick();
      return entry;
    },
    [createDesktopFolder, vfsExtraFolders]
  );

  const updateAppearancePrefs = useCallback((patch) => {
    setAppearancePrefsState((prev) =>
      typeof patch === "function" ? patch(prev) : { ...prev, ...patch }
    );
  }, []);

  const updateMenuBarPrefs = useCallback((patch) => {
    setMenuBarPrefsState((prev) =>
      typeof patch === "function" ? patch(prev) : { ...prev, ...patch }
    );
  }, []);

  const updateBatteryPrefs = useCallback((patch) => {
    setBatteryPrefsState((prev) =>
      typeof patch === "function" ? patch(prev) : { ...prev, ...patch }
    );
  }, []);

  const updateSharingPrefs = useCallback((patch) => {
    setSharingPrefsState((prev) =>
      typeof patch === "function" ? patch(prev) : { ...prev, ...patch }
    );
  }, []);

  const toggleLoginItem = useCallback((appId) => {
    setLoginItemsState((prev) =>
      prev.includes(appId) ? prev.filter((id) => id !== appId) : [...prev, appId]
    );
  }, []);

  const updateScreenTimePrefs = useCallback((patch) => {
    setScreenTimePrefsState((prev) =>
      typeof patch === "function" ? patch(prev) : { ...prev, ...patch }
    );
  }, []);

  const updateSoftwareUpdatePrefs = useCallback((patch) => {
    setSoftwareUpdatePrefsState((prev) =>
      typeof patch === "function" ? patch(prev) : { ...prev, ...patch }
    );
  }, []);

  const renameDesktopFolder = useCallback((folderId, nextName) => {
    const clean = nextName?.trim();
    if (!clean) return;
    setDesktopFolders((prev) => {
      const next = prev.map((f) => (f.id === folderId ? { ...f, name: clean } : f));
      safeWriteJson(STORAGE_KEYS.DESKTOP_FOLDERS, next);
      return next;
    });
  }, []);

  const addFinderImportedEntry = useCallback(async (entry) => {
    if (!entry) return null;
    await saveFinderEntry(entry);
    setFinderImportedFiles((prev) => {
      const idx = prev.findIndex((f) => f.id === entry.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = entry;
        return next;
      }
      return [entry, ...prev];
    });
    return entry;
  }, []);

  const updateFinderImportedEntry = useCallback(async (id, patch) => {
    let updated = null;
    setFinderImportedFiles((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          updated = { ...item, ...patch };
          return updated;
        }
        return item;
      })
    );
    if (updated) {
      await saveFinderEntry(updated);
    }
    return updated;
  }, []);

  const removeFinderImportedEntry = useCallback(async (id) => {
    await deleteFinderEntry(id);
    setFinderImportedFiles((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      setupCompleted,
      completeSetup,
      resetSystemPreferences,

      isLocked,
      isSleeping,
      hasUnlockedOnce,
      lockScreen,
      unlockScreen,
      sleepScreen,
      wakeScreen,

      desktopWallpaper,
      setDesktopWallpaper,
      lockWallpaper,
      setLockWallpaper,

      userProfile,
      updateUserProfile,
      demoAuth,
      updateDemoAuth,

      languageRegion,
      updateLanguageRegion,
      t,

      accentColorId,
      setAccentColorId: setAccentColorIdState,
      appearancePrefs,
      updateAppearancePrefs,
      accessibility,
      setAccessibility: setAccessibilityState,

      dockPrefs,
      updateDockPrefs,
      toggleDockPin,

      desktopPrefs,
      updateDesktopPrefs,
      desktopIconPositions,
      updateDesktopIconPosition,
      resetDesktopIconPositions,

      desktopWidgets,
      addWidget,
      updateWidget,
      removeWidget,
      widgetReminders,
      toggleWidgetReminder,
      addWidgetReminder,
      removeWidgetReminder,
      widgetGalleryOpen,
      setWidgetGalleryOpen,
      widgetEditMode,
      enterWidgetEditMode,
      confirmWidgetEditMode,
      cancelWidgetEditMode,

      hardwarePrefs,
      updateHardwarePrefs,
      menuBarPrefs,
      updateMenuBarPrefs,
      batteryPrefs,
      updateBatteryPrefs,
      sharingPrefs,
      updateSharingPrefs,
      loginItems,
      toggleLoginItem,
      screenTimePrefs,
      updateScreenTimePrefs,
      softwareUpdatePrefs,
      updateSoftwareUpdatePrefs,

      soundPrefs,
      updateSoundPrefs,

      connectivity,
      updateConnectivity,
      toggleWifi,
      toggleBluetooth,
      cycleAirdrop,
      connectWifiNetwork,
      toggleBluetoothDevice,

      focusMode,
      updateFocusMode,
      toggleFocus,

      notificationsEnabled,
      setNotificationsEnabled: setNotificationsEnabledState,

      stageManager,
      setStageManager: setStageManagerState,

      recentApps,
      recordRecentApp,
      clearRecentApps,

      notifications,
      toasts,
      pushNotification,
      dismissToast,
      dismissNotification,
      dismissNotificationGroup,
      clearNotifications,

      spotlightOpen,
      setSpotlightOpen,
      launchpadOpen,
      setLaunchpadOpen,
      notificationCenterOpen,
      setNotificationCenterOpen,

      finderRequest,
      navigateFinderTo,
      finderViewRequest,
      requestFinderView,
      settingsInitialTab,
      setSettingsInitialTab,
      openedFilePayload,
      setOpenedFilePayload,

      webApps,
      saveWebApp,
      deleteWebApp,

      trashItems,
      moveToTrash,
      restoreFromTrash,
      emptyTrash,

      desktopFolders,
      createDesktopFolder,
      renameDesktopFolder,
      vfsExtraFolders,
      createFolderInDirectory,
      finderImportedFiles,
      addFinderImportedEntry,
      updateFinderImportedEntry,
      removeFinderImportedEntry,
    }),
    [
      setupCompleted,
      completeSetup,
      resetSystemPreferences,
      isLocked,
      isSleeping,
      hasUnlockedOnce,
      lockScreen,
      unlockScreen,
      sleepScreen,
      wakeScreen,
      desktopWallpaper,
      setDesktopWallpaper,
      lockWallpaper,
      setLockWallpaper,
      userProfile,
      updateUserProfile,
      demoAuth,
      updateDemoAuth,
      languageRegion,
      updateLanguageRegion,
      t,
      accentColorId,
      appearancePrefs,
      updateAppearancePrefs,
      accessibility,
      dockPrefs,
      updateDockPrefs,
      toggleDockPin,
      desktopPrefs,
      updateDesktopPrefs,
      desktopIconPositions,
      updateDesktopIconPosition,
      resetDesktopIconPositions,
      desktopWidgets,
      addWidget,
      updateWidget,
      removeWidget,
      widgetReminders,
      toggleWidgetReminder,
      addWidgetReminder,
      removeWidgetReminder,
      widgetGalleryOpen,
      widgetEditMode,
      enterWidgetEditMode,
      confirmWidgetEditMode,
      cancelWidgetEditMode,
      hardwarePrefs,
      updateHardwarePrefs,
      menuBarPrefs,
      updateMenuBarPrefs,
      batteryPrefs,
      updateBatteryPrefs,
      sharingPrefs,
      updateSharingPrefs,
      loginItems,
      toggleLoginItem,
      screenTimePrefs,
      updateScreenTimePrefs,
      softwareUpdatePrefs,
      updateSoftwareUpdatePrefs,
      soundPrefs,
      updateSoundPrefs,
      connectivity,
      updateConnectivity,
      toggleWifi,
      toggleBluetooth,
      cycleAirdrop,
      connectWifiNetwork,
      toggleBluetoothDevice,
      focusMode,
      updateFocusMode,
      toggleFocus,
      notificationsEnabled,
      stageManager,
      recentApps,
      recordRecentApp,
      clearRecentApps,
      notifications,
      toasts,
      pushNotification,
      dismissToast,
      dismissNotification,
      dismissNotificationGroup,
      clearNotifications,
      spotlightOpen,
      launchpadOpen,
      notificationCenterOpen,
      finderRequest,
      navigateFinderTo,
      finderViewRequest,
      requestFinderView,
      settingsInitialTab,
      openedFilePayload,
      webApps,
      saveWebApp,
      deleteWebApp,
      trashItems,
      moveToTrash,
      restoreFromTrash,
      emptyTrash,
      desktopFolders,
      createDesktopFolder,
      renameDesktopFolder,
      vfsExtraFolders,
      createFolderInDirectory,
      finderImportedFiles,
      addFinderImportedEntry,
      updateFinderImportedEntry,
      removeFinderImportedEntry,
    ]
  );

  return (
    <SystemPreferencesContext.Provider value={value}>
      {children}
    </SystemPreferencesContext.Provider>
  );
}

export function useSystemPreferences() {
  const ctx = useContext(SystemPreferencesContext);
  if (!ctx) {
    throw new Error("useSystemPreferences must be used within SystemPreferencesProvider");
  }
  return ctx;
}
