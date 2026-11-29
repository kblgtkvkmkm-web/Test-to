import React, { useState, useMemo, useEffect, useRef, memo } from "react";
import {
  FiSearch,
  FiX,
  FiBell,
  FiHardDrive,
  FiFileText,
  FiImage,
  FiFolder,
  FiDownload,
  FiSettings,
  FiWifi,
  FiPlus,
  FiCheck,
} from "react-icons/fi";
import { APPS } from "@/core/constants/apps";
import { useSystemPreferences, useTheme, useDesktopViewport } from "@/core/providers";
import { useLongPress } from "@/core/hooks";
import { AppGlyph } from "@/ui/AppGlyph";
import { soundEngine } from "@/core/audio/soundEngine";
import { InteractiveWidgetCard } from "@/features/widgets/WidgetSystem";
import folderIconPng from "@/assets/icons/desktop/folder_icon.png";
import "./DesktopWorkspaceUI.scss";

const ICON_CELL_METRICS = {
  small: { colW: 76, rowH: 82 },
  medium: { colW: 86, rowH: 92 },
  large: { colW: 96, rowH: 102 },
};

export function allocateDesktopIconSlots(entries, savedPositions, desktopWidth, desktopHeight, iconSize = "medium") {
  const { colW, rowH } = ICON_CELL_METRICS[iconSize] || ICON_CELL_METRICS.medium;
  const topStart = 42;
  const bottomReserve = 96;
  const rightEdge = Math.max(colW + 16, desktopWidth - 12);
  const maxX = Math.max(8, desktopWidth - colW - 8);
  const maxY = Math.max(topStart, desktopHeight - bottomReserve - rowH);
  const rowsPerCol = Math.max(1, Math.floor((desktopHeight - topStart - bottomReserve) / rowH));

  const placed = [];
  const positions = {};

  const overlapsAny = (x, y) =>
    placed.some((p) => Math.abs(x - p.x) < colW - 8 && Math.abs(y - p.y) < rowH - 8);

  // Pass 1: honor valid non-colliding saved positions first
  entries.forEach((entry) => {
    const saved = savedPositions?.[entry.id];
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      const clampedX = Math.max(8, Math.min(maxX, Math.round(saved.x)));
      const clampedY = Math.max(topStart, Math.min(maxY, Math.round(saved.y)));
      if (!overlapsAny(clampedX, clampedY)) {
        positions[entry.id] = { x: clampedX, y: clampedY };
        placed.push(positions[entry.id]);
      }
    }
  });

  // Pass 2: assign deterministic non-overlapping right-to-left column slots to remaining icons
  entries.forEach((entry) => {
    if (positions[entry.id]) return;
    let assigned = null;
    for (let col = 0; col < 12 && !assigned; col++) {
      const x = Math.max(8, rightEdge - colW - col * colW);
      if (x < 8) break;
      for (let row = 0; row < rowsPerCol; row++) {
        const y = topStart + row * rowH;
        if (y > maxY) break;
        if (!overlapsAny(x, y)) {
          assigned = { x, y };
          break;
        }
      }
    }
    if (!assigned) {
      const idx = placed.length;
      assigned = {
        x: Math.max(8, rightEdge - colW - ((idx % 4) * colW)),
        y: Math.min(maxY, topStart + (Math.floor(idx / 4) * rowH)),
      };
    }
    positions[entry.id] = assigned;
    placed.push(assigned);
  });

  return positions;
}

const DesktopIconTile = memo(function DesktopIconTile({
  entry,
  isSelected,
  isLightTheme,
  iconSize,
  slotPos,
  useExplicitCoords,
  longPressDelay,
  onSelect,
  onOpen,
  onContextMenuItem,
  onSavePosition,
}) {
  const dragRef = useRef(null);
  const { desktopWidth, desktopHeight } = useDesktopViewport();

  const { handlers: lpHandlers, consumeLongPress } = useLongPress(
    (fakeEvt) => {
      onContextMenuItem?.(fakeEvt, entry.contextPayload);
    },
    { delay: longPressDelay }
  );

  const dragCleanupRef = useRef(null);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  const handlePointerDown = (e) => {
    if (!useExplicitCoords || desktopWidth < 540) return;
    if (e.type === "mousedown" && e.button !== 0) return;
    const pt = e.touches ? e.touches[0] : e;
    if (!pt) return;

    dragCleanupRef.current?.();

    const rect = e.currentTarget.getBoundingClientRect();
    const startLeft = slotPos?.x ?? rect.left;
    const startTop = slotPos?.y ?? rect.top;

    dragRef.current = {
      startX: pt.clientX,
      startY: pt.clientY,
      startLeft,
      startTop,
      moved: false,
    };

    const el = e.currentTarget;

    const cleanup = () => {
      dragRef.current = null;
      if (el) el.style.zIndex = "";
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
      const ds = dragRef.current;
      if (!ds) return;
      if (ev.type === "mousemove" && typeof ev.buttons === "number" && (ev.buttons & 1) === 0) {
        onUp();
        return;
      }
      const movePt = ev.touches ? ev.touches[0] : ev;
      if (!movePt) return;
      const dx = movePt.clientX - ds.startX;
      const dy = movePt.clientY - ds.startY;
      if (!ds.moved && dx * dx + dy * dy < 64) return;
      ds.moved = true;
      const nextX = Math.max(8, Math.min(desktopWidth - 88, Math.round(ds.startLeft + dx)));
      const nextY = Math.max(36, Math.min(desktopHeight - 150, Math.round(ds.startTop + dy)));
      ds.latest = { x: nextX, y: nextY };
      el.style.left = `${nextX}px`;
      el.style.top = `${nextY}px`;
      el.style.zIndex = "30";
    };

    const onUp = () => {
      const ds = dragRef.current;
      cleanup();
      dragCleanupRef.current = null;
      if (ds?.moved && ds.latest) {
        onSavePosition(entry.id, ds.latest);
      }
    };

    dragCleanupRef.current = cleanup;

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseup", onUp, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onUp, { passive: true });
    window.addEventListener("touchcancel", onUp, { passive: true });
    window.addEventListener("blur", onUp);
  };

  return (
    <button
      type="button"
      className={`mac-desktop-icon mac-desktop-icon--${iconSize}${isSelected ? " is-selected" : ""}`}
      style={
        useExplicitCoords && slotPos
          ? {
              position: "absolute",
              left: `${slotPos.x}px`,
              top: `${slotPos.y}px`,
              zIndex: isSelected ? 9 : 6,
            }
          : undefined
      }
      onMouseDown={handlePointerDown}
      onTouchStart={(e) => {
        lpHandlers.onTouchStart(e);
        handlePointerDown(e);
      }}
      onTouchMove={lpHandlers.onTouchMove}
      onTouchEnd={(e) => {
        lpHandlers.onTouchEnd(e);
        if (consumeLongPress()) return;
        if (isSelected) {
          e.stopPropagation();
          onOpen();
        }
      }}
      onTouchCancel={lpHandlers.onTouchCancel}
      onClick={(e) => {
        e.stopPropagation();
        if (consumeLongPress()) return;
        onSelect(entry.id);
        soundEngine.playClick();
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (consumeLongPress()) return;
        onContextMenuItem?.(e, entry.contextPayload);
      }}
    >
      <div className="mac-desktop-icon__thumb">
        {entry.thumb}
      </div>
      <span className="mac-desktop-icon__label">{entry.name}</span>
    </button>
  );
});

export const DesktopIcons = memo(function DesktopIcons({ onOpenApp, onContextMenuItem }) {
  const {
    desktopPrefs,
    webApps,
    desktopFolders,
    navigateFinderTo,
    desktopIconPositions,
    updateDesktopIconPosition,
    hardwarePrefs,
  } = useSystemPreferences();
  const { isLightTheme } = useTheme();
  const { desktopWidth, desktopHeight } = useDesktopViewport();
  const [selectedId, setSelectedId] = useState(null);

  const sortBy = desktopPrefs?.sortBy || "name";
  const iconSize = desktopPrefs?.iconSize || "medium";
  const longPressDelay = hardwarePrefs?.mouse?.longPressDelay || 480;

  const builtInShortcuts = useMemo(
    () => [
      {
        id: "hd",
        name: "Macintosh HD",
        type: "drive",
        kind: "APFS Volume",
        size: "500.1 GB (342 GB available)",
        location: "/Volumes/Macintosh HD",
        order: 1,
        onOpen: () => {
          navigateFinderTo("macos");
          onOpenApp?.("finder", "Finder");
        },
      },
      {
        id: "studio",
        name: "Web App Studio",
        type: "app",
        kind: "Application",
        size: "42.6 MB",
        location: "/Applications/Web App Studio.app",
        order: 2,
        appId: "webappstudio",
        onOpen: () => onOpenApp?.("webappstudio", "Web App Studio"),
      },
      {
        id: "vscode",
        name: "VS Code",
        type: "app",
        kind: "Application",
        size: "184.2 MB",
        location: "/Applications/Visual Studio Code.app",
        order: 3,
        appId: "vscode",
        onOpen: () => onOpenApp?.("vscode", "VS Code"),
      },
      {
        id: "todo",
        name: "todo.txt",
        type: "file",
        kind: "Plain Text Document",
        size: "4 KB",
        location: "~/Desktop/todo.txt",
        previewContent: "1. Explore Finder local IndexedDB storage\n2. Customize Tahoe Widgets\n3. Try Web App Studio",
        order: 4,
        onOpen: () => onOpenApp?.("notes", "Notes"),
      },
      {
        id: "photos",
        name: "Wallpapers",
        type: "image",
        kind: "Folder",
        size: "148.4 MB (12 items)",
        location: "~/Pictures/Wallpapers",
        order: 5,
        onOpen: () => onOpenApp?.("photos", "Photos"),
      },
    ],
    [navigateFinderTo, onOpenApp]
  );

  const allEntries = useMemo(() => {
    return [
      ...builtInShortcuts.map((item) => {
        const appMeta = item.appId ? APPS.find((a) => a.id === item.appId) : null;
        return {
          ...item,
          entryKind: "builtin",
          contextPayload: item,
          thumb: appMeta ? (
            <AppGlyph app={appMeta} size="100%" isLightTheme={isLightTheme} />
          ) : item.type === "drive" ? (
            <div className="mac-desktop-icon__badge mac-desktop-icon__badge--drive">
              <FiHardDrive size={22} />
            </div>
          ) : item.type === "image" ? (
            <div className="mac-desktop-icon__badge mac-desktop-icon__badge--image">
              <FiImage size={22} />
            </div>
          ) : (
            <div className="mac-desktop-icon__badge mac-desktop-icon__badge--file">
              <FiFileText size={22} />
            </div>
          ),
          openFn: item.onOpen,
        };
      }),
      ...(desktopFolders || []).map((f, idx) => ({
        id: f.id,
        name: f.name,
        kind: "Folder",
        order: 10 + idx,
        entryKind: "folder",
        contextPayload: {
          ...f,
          kind: "Folder",
          size: "--",
          location: `~/Desktop/${f.name}`,
          isDesktopFolder: true,
        },
        thumb: <img src={folderIconPng} alt={f.name} draggable={false} />,
        openFn: () => {
          navigateFinderTo("desktop");
          onOpenApp?.("finder", "Finder");
        },
      })),
      ...(webApps || []).map((wa, idx) => ({
        id: wa.id,
        name: wa.name,
        kind: "Web App",
        order: 50 + idx,
        entryKind: "webapp",
        contextPayload: {
          ...wa,
          kind: "Web Application",
          size: "1.2 MB",
          location: `~/Applications/${wa.name}.app`,
        },
        thumb: <AppGlyph app={wa} size="100%" isLightTheme={isLightTheme} />,
        openFn: () => onOpenApp?.(wa.id, wa.name),
      })),
    ].sort((a, b) => {
      if (sortBy === "kind") return (a.kind || "").localeCompare(b.kind || "") || a.name.localeCompare(b.name);
      if (sortBy === "date") return (b.order || 0) - (a.order || 0);
      return a.name.localeCompare(b.name);
    });
  }, [builtInShortcuts, desktopFolders, webApps, isLightTheme, navigateFinderTo, onOpenApp, sortBy]);

  const useExplicitCoords = desktopWidth >= 540;
  const allocatedPositions = useMemo(() => {
    if (!useExplicitCoords) return {};
    return allocateDesktopIconSlots(allEntries, desktopIconPositions, desktopWidth, desktopHeight, iconSize);
  }, [useExplicitCoords, allEntries, desktopIconPositions, desktopWidth, desktopHeight, iconSize]);

  if (!desktopPrefs?.showIcons) return null;

  return (
    <div
      className={`mac-desktop-icons${useExplicitCoords ? " mac-desktop-icons--absolute" : ""}`}
      onClick={() => setSelectedId(null)}
    >
      {allEntries.map((entry) => (
        <DesktopIconTile
          key={entry.id}
          entry={entry}
          isSelected={selectedId === entry.id}
          isLightTheme={isLightTheme}
          iconSize={iconSize}
          slotPos={allocatedPositions[entry.id]}
          useExplicitCoords={useExplicitCoords}
          longPressDelay={longPressDelay}
          onSelect={setSelectedId}
          onOpen={entry.openFn}
          onContextMenuItem={onContextMenuItem}
          onSavePosition={updateDesktopIconPosition}
        />
      ))}
    </div>
  );
});

export const DesktopWidgets = memo(function DesktopWidgets({ onOpenApp, onContextMenuWidget }) {
  const {
    desktopPrefs,
    desktopWidgets,
    widgetEditMode,
    setWidgetGalleryOpen,
    confirmWidgetEditMode,
    cancelWidgetEditMode,
  } = useSystemPreferences();

  const showBar = widgetEditMode;
  const hasWidgets = Boolean(desktopPrefs?.showWidgets && desktopWidgets?.length);

  if (!hasWidgets && !showBar) return null;

  return (
    <>
      {showBar && (
        <div className="mac-widget-edit-toolbar" role="toolbar" aria-label="Edit Desktop Widgets">
          <span className="mac-widget-edit-toolbar__label">Editing Widgets</span>
          <button
            type="button"
            className="mac-widget-edit-toolbar__btn mac-widget-edit-toolbar__btn--add"
            onClick={() => {
              soundEngine.playClick();
              setWidgetGalleryOpen(true);
            }}
          >
            <FiPlus size={13} />
            <span>Add Widget</span>
          </button>
          <button
            type="button"
            className="mac-widget-edit-toolbar__btn"
            onClick={cancelWidgetEditMode}
          >
            Cancel
          </button>
          <button
            type="button"
            className="mac-widget-edit-toolbar__btn mac-widget-edit-toolbar__btn--done"
            onClick={confirmWidgetEditMode}
          >
            <FiCheck size={13} />
            <span>Done</span>
          </button>
        </div>
      )}

      {hasWidgets && (
        <div className={`mac-desktop-widgets mac-desktop-widgets--freeform${widgetEditMode ? " is-edit-mode" : ""}`}>
          {desktopWidgets.map((w) => (
            <InteractiveWidgetCard
              key={w.id}
              widget={w}
              onOpenApp={onOpenApp}
              onContextMenuWidget={onContextMenuWidget}
            />
          ))}
        </div>
      )}
    </>
  );
});

export const SpotlightSearch = memo(function SpotlightSearch({ onOpenApp }) {
  const {
    spotlightOpen,
    setSpotlightOpen,
    webApps,
    trashItems,
    desktopFolders,
    finderImportedFiles,
    navigateFinderTo,
    setSettingsInitialTab,
  } = useSystemPreferences();
  const { isLightTheme, isCoarsePointer } = useTheme();
  const viewport = useDesktopViewport();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      }
      if (e.key === "Escape" && spotlightOpen) {
        setSpotlightOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [spotlightOpen, setSpotlightOpen]);

  const results = useMemo(() => {
    const allApps = [...APPS, ...(webApps || [])];
    const vfsShortcuts = [
      { id: "vfs-macos", name: "Macintosh HD", kind: "Volume", finderFolder: "macos", icon: <FiHardDrive size={16} /> },
      { id: "vfs-desktop", name: "Desktop Folder", kind: "Folder", finderFolder: "desktop", icon: <FiFolder size={16} /> },
      { id: "vfs-documents", name: "Documents", kind: "Folder", finderFolder: "documents", icon: <FiFileText size={16} /> },
      { id: "vfs-downloads", name: "Downloads", kind: "Folder", finderFolder: "downloads", icon: <FiDownload size={16} /> },
      { id: "pref-wallpaper", name: "Wallpaper Settings", kind: "System Settings", settingsTab: "wallpaper", icon: <FiImage size={16} /> },
      { id: "pref-appearance", name: "Appearance Settings", kind: "System Settings", settingsTab: "appearance", icon: <FiSettings size={16} /> },
      { id: "pref-wifi", name: "Wi-Fi Settings", kind: "System Settings", settingsTab: "wifi", icon: <FiWifi size={16} /> },
      ...(desktopFolders || []).map((f) => ({
        id: `vfs-${f.id}`,
        name: f.name,
        kind: "Desktop Folder",
        finderFolder: "desktop",
        icon: <FiFolder size={16} />,
      })),
      ...(finderImportedFiles || []).map((f) => ({
        id: `vfs-file-${f.id}`,
        name: f.name,
        kind: `${f.kind} (${f.folder})`,
        finderFolder: f.folder || "recents",
        icon: <FiFileText size={16} />,
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) {
      return allApps.slice(0, 8).map((a) => ({ kindType: "app", app: a }));
    }

    const matchedApps = allApps
      .filter((a) => a.name.toLowerCase().includes(q))
      .map((a) => ({ kindType: "app", app: a }));
    const matchedVfs = vfsShortcuts
      .filter((v) => v.name.toLowerCase().includes(q) || v.kind.toLowerCase().includes(q))
      .map((v) => ({ kindType: "shortcut", shortcut: v }));

    return [...matchedApps, ...matchedVfs].slice(0, 10);
  }, [query, webApps, desktopFolders, finderImportedFiles]);

  if (!spotlightOpen) return null;

  const hasTouch = typeof navigator !== "undefined" && navigator.maxTouchPoints > 0;
  const allowAutoFocus = !viewport?.isCoarsePointer && !isCoarsePointer && !hasTouch;

  const handleClose = () => {
    setQuery("");
    setSpotlightOpen(false);
  };

  return (
    <div className="mac-spotlight-backdrop" onClick={handleClose}>
      <div className="mac-spotlight" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Spotlight Search">
        <div className="mac-spotlight__bar">
          <FiSearch size={18} className="mac-spotlight__icon" />
          <input
            type="text"
            className="mac-spotlight__input"
            placeholder="Spotlight Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus={allowAutoFocus}
          />
          {query && (
            <button type="button" className="mac-spotlight__clear" onClick={() => setQuery("")}>
              <FiX size={14} />
            </button>
          )}
        </div>

        <div className="mac-spotlight__list">
          {results.map((entry) => {
            if (entry.kindType === "app") {
              const app = entry.app;
              return (
                <button
                  key={app.id}
                  type="button"
                  className="mac-spotlight__row"
                  onClick={() => {
                    soundEngine.playClick();
                    if (app.id === "launchpad") {
                      handleClose();
                      onOpenApp?.("launchpad", "Launchpad");
                      return;
                    }
                    onOpenApp?.(app.id, app.name);
                    handleClose();
                  }}
                >
                  <span className="mac-spotlight__row-icon">
                    <AppGlyph app={app} size={26} isLightTheme={isLightTheme} trashEmpty={!trashItems?.length} />
                  </span>
                  <span className="mac-spotlight__row-name">{app.name}</span>
                  <span className="mac-spotlight__row-kind">{app.isCustomWebApp ? "Web App" : app.category || "Application"}</span>
                </button>
              );
            }

            const sc = entry.shortcut;
            return (
              <button
                key={sc.id}
                type="button"
                className="mac-spotlight__row"
                onClick={() => {
                  soundEngine.playClick();
                  if (sc.finderFolder) {
                    navigateFinderTo(sc.finderFolder);
                    onOpenApp?.("finder", "Finder");
                  } else if (sc.settingsTab) {
                    setSettingsInitialTab(sc.settingsTab);
                    onOpenApp?.("settings", "Settings");
                  }
                  handleClose();
                }}
              >
                <span className="mac-spotlight__row-icon">
                  {sc.icon}
                </span>
                <span className="mac-spotlight__row-name">{sc.name}</span>
                <span className="mac-spotlight__row-kind">{sc.kind}</span>
              </button>
            );
          })}
          {results.length === 0 && (
            <div className="mac-spotlight__empty">No results for "{query}"</div>
          )}
        </div>
      </div>
    </div>
  );
});

export const NotificationUI = memo(function NotificationUI({ onOpenApp }) {
  const {
    notifications,
    toasts,
    dismissToast,
    dismissNotification,
    dismissNotificationGroup,
    clearNotifications,
    notificationCenterOpen,
    setNotificationCenterOpen,
    desktopWidgets,
    enterWidgetEditMode,
    setSettingsInitialTab,
    t,
  } = useSystemPreferences();

  const groupedNotifications = useMemo(() => {
    const groups = new Map();
    (notifications || []).forEach((n) => {
      const appKey = n.app || "macOS";
      if (!groups.has(appKey)) groups.set(appKey, []);
      groups.get(appKey).push(n);
    });
    return Array.from(groups.entries());
  }, [notifications]);

  return (
    <>
      {toasts.length > 0 && !notificationCenterOpen && (
        <div className="mac-toast-stack">
          {toasts.map((toastItem) => (
            <div key={toastItem.id} className="mac-notif-card">
              <div className="mac-notif-card__icon">{toastItem.icon || <FiBell size={14} />}</div>
              <div className="mac-notif-card__body">
                <div className="mac-notif-card__head">
                  <span>{toastItem.app}</span>
                  <span>{toastItem.time}</span>
                </div>
                <div className="mac-notif-card__title">{toastItem.title}</div>
                {toastItem.body && <div className="mac-notif-card__text">{toastItem.body}</div>}
              </div>
              <button
                type="button"
                className="mac-notif-card__close"
                onClick={() => dismissToast(toastItem.id)}
                aria-label="Dismiss notification"
              >
                <FiX size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {notificationCenterOpen && (
        <div className="mac-nc-backdrop" onClick={() => setNotificationCenterOpen(false)}>
          <div className="mac-nc-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Notification Center">
            <div className="mac-nc-drawer__header">
              <span>{t("nc.title", "Notification Center")}</span>
              <div style={{ display: "flex", gap: "0.35rem" }}>
                <button
                  type="button"
                  onClick={() => {
                    enterWidgetEditMode();
                  }}
                >
                  {t("nc.editWidgets", "Edit Widgets")}
                </button>
                {notifications.length > 0 && (
                  <button type="button" onClick={clearNotifications}>
                    {t("nc.clearAll", "Clear All")}
                  </button>
                )}
              </div>
            </div>

            <div className="mac-nc-drawer__list">
              {groupedNotifications.length === 0 ? (
                <div className="mac-nc-drawer__empty">{t("nc.empty", "No New Notifications")}</div>
              ) : (
                groupedNotifications.map(([appName, list]) => (
                  <div key={appName} className="mac-nc-group">
                    <div className="mac-nc-group__head">
                      <span>{appName}</span>
                      <button
                        type="button"
                        onClick={() => dismissNotificationGroup(appName)}
                        aria-label={`Dismiss all ${appName} notifications`}
                      >
                        <FiX size={11} />
                      </button>
                    </div>
                    {list.map((n) => (
                      <div key={n.id} className="mac-notif-card">
                        <div className="mac-notif-card__icon">{n.icon || <FiBell size={14} />}</div>
                        <div className="mac-notif-card__body">
                          <div className="mac-notif-card__head">
                            <span>{n.app}</span>
                            <span>{n.time}</span>
                          </div>
                          <div className="mac-notif-card__title">{n.title}</div>
                          {n.body && <div className="mac-notif-card__text">{n.body}</div>}
                        </div>
                        <button
                          type="button"
                          className="mac-notif-card__close"
                          onClick={() => dismissNotification(n.id)}
                          aria-label="Remove notification"
                        >
                          <FiX size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                ))
              )}

              {(desktopWidgets || []).length > 0 && (
                <div className="mac-nc-widgets">
                  {desktopWidgets.slice(0, 3).map((w) => (
                    <InteractiveWidgetCard
                      key={`nc-${w.id}`}
                      widget={w}
                      compact
                      onOpenApp={(appId, title) => {
                        setNotificationCenterOpen(false);
                        onOpenApp?.(appId, title);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className="mac-nc-drawer__settings-btn"
              onClick={() => {
                soundEngine.playClick();
                setNotificationCenterOpen(false);
                setSettingsInitialTab?.("notifications");
                onOpenApp?.("settings", "Settings");
              }}
            >
              {t("nc.settings", "Notification Settings…")}
            </button>
          </div>
        </div>
      )}
    </>
  );
});

export const DesktopSheetModals = memo(function DesktopSheetModals({
  renamingItem,
  onCloseRename,
  onSubmitRename,
  infoItem,
  onCloseInfo,
  quickLookItem,
  onCloseQuickLook,
  onOpenItem,
}) {
  const [nameDraft, setNameDraft] = useState("");

  useEffect(() => {
    setNameDraft(renamingItem?.name || "");
  }, [renamingItem]);

  return (
    <>
      {renamingItem && (
        <div className="mac-sheet-backdrop" onClick={onCloseRename}>
          <form
            className="mac-sheet-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (nameDraft.trim()) {
                onSubmitRename(renamingItem, nameDraft.trim());
              }
              onCloseRename();
            }}
          >
            <h3>Rename Item</h3>
            <p className="mac-sheet-card__sub">Enter a new name for "{renamingItem.name}"</p>
            <input
              type="text"
              className="mac-sheet-card__input"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
            />
            <div className="mac-sheet-card__actions">
              <button type="button" onClick={onCloseRename}>Cancel</button>
              <button type="submit" className="is-primary">Save</button>
            </div>
          </form>
        </div>
      )}

      {infoItem && (
        <div className="mac-sheet-backdrop" onClick={onCloseInfo}>
          <div className="mac-sheet-card" onClick={(e) => e.stopPropagation()}>
            <div className="mac-sheet-card__head">
              <h3>{infoItem.name} Info</h3>
              <button type="button" onClick={onCloseInfo} aria-label="Close"><FiX size={14} /></button>
            </div>
            <div className="mac-info-rows">
              <div><span>Kind</span><strong>{infoItem.kind || "Item"}</strong></div>
              <div><span>Size</span><strong>{infoItem.size || "4 KB"}</strong></div>
              <div><span>Where</span><strong>{infoItem.location || "~/Desktop"}</strong></div>
              <div><span>Created</span><strong>{infoItem.createdAt ? new Date(infoItem.createdAt).toLocaleString() : "Today"}</strong></div>
              <div><span>Permissions</span><strong>Read & Write (Local)</strong></div>
            </div>
            <div className="mac-sheet-card__actions">
              <button type="button" className="is-primary" onClick={onCloseInfo}>Done</button>
            </div>
          </div>
        </div>
      )}

      {quickLookItem && (
        <div className="mac-sheet-backdrop" onClick={onCloseQuickLook}>
          <div className="mac-sheet-card mac-sheet-card--wide" onClick={(e) => e.stopPropagation()}>
            <div className="mac-sheet-card__head">
              <h3>Quick Look — {quickLookItem.name}</h3>
              <button type="button" onClick={onCloseQuickLook} aria-label="Close"><FiX size={14} /></button>
            </div>
            <div className="mac-quicklook-body">
              <div className="mac-quicklook-meta">{quickLookItem.kind || "Item"} · {quickLookItem.size || "--"}</div>
              <pre className="mac-quicklook-preview">
                {quickLookItem.previewContent ||
                  `Name: ${quickLookItem.name}\nLocation: ${quickLookItem.location || "~/Desktop"}\nType: ${quickLookItem.kind || "Desktop Item"}\n\nReady to open inside macOS Tahoe.`}
              </pre>
            </div>
            <div className="mac-sheet-card__actions">
              <button type="button" onClick={onCloseQuickLook}>Close</button>
              <button
                type="button"
                className="is-primary"
                onClick={() => {
                  onOpenItem?.(quickLookItem);
                  onCloseQuickLook();
                }}
              >
                Open
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
});
