import React, { useState, useCallback, useRef, useEffect, memo, forwardRef, useMemo } from "react";
import { APPS } from "@/core/constants/apps";
import { useDesktopViewport, useSystemPreferences } from "@/core/providers";
import { useLongPress } from "@/core/hooks";
import { AppGlyph } from "@/ui/AppGlyph";
import { soundEngine } from "@/core/audio/soundEngine";

const MAX_SCALE = 1.28;
const SIGMA = 68;
const LIFT = 18;

function useDockMagnification(containerRef, disabled) {
  const itemsRef = useRef([]);
  const centersRef = useRef([]);
  const mouseXRef = useRef(null);
  const rafRef = useRef(null);

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    centersRef.current = itemsRef.current.map((el) => {
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      return (r.left + r.right) / 2 - containerRect.left;
    });
  }, [containerRef]);

  const apply = useCallback(() => {
    rafRef.current = null;
    const mouseX = mouseXRef.current;

    itemsRef.current.forEach((el, i) => {
      if (!el) return;

      if (mouseX == null) {
        el.style.transform = "";
        el.style.zIndex = "";
        return;
      }

      const center = centersRef.current[i] ?? 0;
      const d = mouseX - center;
      const magScale = 1 + (MAX_SCALE - 1) * Math.exp(-(d * d) / (2 * SIGMA * SIGMA));
      const lift = (LIFT * (magScale - 1)) / (MAX_SCALE - 1);

      el.style.transform = `scale(${magScale.toFixed(3)}) translateY(${-lift.toFixed(2)}px)`;
      el.style.zIndex = magScale > 1.02 ? "50" : "";
    });
  }, []);

  const scheduleApply = useCallback(() => {
    if (rafRef.current != null) return;
    rafRef.current = requestAnimationFrame(apply);
  }, [apply]);

  const onMouseEnter = useCallback(() => {
    if (disabled) return;
    measure();
    containerRef.current?.classList.add("dock--interacting");
  }, [measure, containerRef, disabled]);

  const onMouseMove = useCallback(
    (e) => {
      if (disabled) return;
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      mouseXRef.current = e.clientX - rect.left;
      scheduleApply();
    },
    [containerRef, scheduleApply, disabled]
  );

  const onMouseLeave = useCallback(() => {
    mouseXRef.current = null;
    scheduleApply();
    containerRef.current?.classList.remove("dock--interacting");
  }, [containerRef, scheduleApply]);

  const registerItem = useCallback(
    (index) => (el) => {
      itemsRef.current[index] = el;
    },
    []
  );

  useEffect(
    () => () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    },
    []
  );

  return { onMouseEnter, onMouseMove, onMouseLeave, registerItem };
}

const DockItem = memo(
  forwardRef(function DockItem(
    {
      app,
      onOpen,
      onContextMenuItem,
      isOpen,
      isMinimized,
      isBouncing,
      onBounce,
      isLightTheme,
      trashEmpty,
      longPressDelay = 480,
      draggable = false,
      isDragOver = false,
      onDragStartApp,
      onDragOverApp,
      onDropApp,
      onDragEndApp,
    },
    ref
  ) {
    const { handlers: lpHandlers, consumeLongPress } = useLongPress(
      (fakeEvt) => {
        onContextMenuItem?.(fakeEvt, app, { isOpen, isMinimized });
      },
      { delay: longPressDelay }
    );

    const handleClick = useCallback(() => {
      if (consumeLongPress()) return;
      soundEngine.playClick();
      if (!isOpen || isMinimized) {
        onBounce?.(app.id);
      }
      onOpen(app.id, app.name);
    }, [app.id, app.name, isOpen, isMinimized, onBounce, onOpen, consumeLongPress]);

    const handleKeyDown = useCallback(
      (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      },
      [handleClick]
    );

    const handleContextMenu = useCallback(
      (e) => {
        if (!onContextMenuItem) return;
        e.preventDefault();
        e.stopPropagation();
        if (consumeLongPress()) return;
        onContextMenuItem(e, app, { isOpen, isMinimized });
      },
      [onContextMenuItem, app, isOpen, isMinimized, consumeLongPress]
    );

    return (
      <div
        className={`dock__item-wrapper${isDragOver ? " dock__item-wrapper--drag-over" : ""}`}
        draggable={draggable}
        onDragStart={(e) => draggable && onDragStartApp?.(e, app.id)}
        onDragOver={(e) => draggable && onDragOverApp?.(e, app.id)}
        onDrop={(e) => draggable && onDropApp?.(e, app.id)}
        onDragEnd={() => draggable && onDragEndApp?.()}
      >
        <div
          ref={ref}
          data-dock-app={app.id}
          className={`dock__item${isBouncing ? " dock__item--bouncing" : ""}`}
          onClick={handleClick}
          onContextMenu={handleContextMenu}
          onTouchStart={lpHandlers.onTouchStart}
          onTouchMove={lpHandlers.onTouchMove}
          onTouchEnd={lpHandlers.onTouchEnd}
          onTouchCancel={lpHandlers.onTouchCancel}
          onKeyDown={handleKeyDown}
          role="button"
          aria-label={`Launch ${app.name} app`}
          tabIndex={0}
        >
          <div className="dock__tooltip" role="tooltip">
            {app.name}
          </div>

          <div className="dock__icon-wrapper dock__icon-wrapper--app">
            <AppGlyph
              app={app}
              size="100%"
              isLightTheme={isLightTheme}
              trashEmpty={trashEmpty}
            />
          </div>

          <div className="dock__indicator">
            {isOpen && (
              <div
                className={`dock__indicator-dot ${
                  isMinimized ? "dock__indicator-dot--minimized" : ""
                }`}
              />
            )}
          </div>
        </div>
      </div>
    );
  })
);

const DockSeparator = memo(() => <div className="dock__separator" aria-hidden="true" />);

export default function Dock({
  onOpen,
  onContextMenuItem,
  openApps,
  minimizedApps = new Set(),
  isLightTheme = false,
  isReady = true,
}) {
  const mainDockRef = useRef(null);
  const bounceTimerRef = useRef(null);
  const [bouncingApp, setBouncingApp] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);

  const { isCoarsePointer, prefersReducedMotion, desktopWidth } = useDesktopViewport();
  const {
    dockPrefs,
    updateDockPrefs,
    webApps,
    trashItems,
    accessibility,
    hardwarePrefs,
    setLaunchpadOpen,
  } = useSystemPreferences();
  const longPressDelay = hardwarePrefs?.mouse?.longPressDelay || 480;

  const position = dockPrefs?.position || "bottom";
  const autoHide = Boolean(dockPrefs?.autoHide);
  const magnificationEnabled = dockPrefs?.magnification !== false;
  const effectiveReducedMotion = Boolean(prefersReducedMotion || accessibility?.reduceMotion);
  const disableMagnification =
    isCoarsePointer || effectiveReducedMotion || !magnificationEnabled || position !== "bottom";

  const mainMag = useDockMagnification(mainDockRef, disableMagnification);

  const triggerBounce = useCallback(
    (appId) => {
      if (effectiveReducedMotion || appId === "launchpad") return;
      if (bounceTimerRef.current) clearTimeout(bounceTimerRef.current);
      setBouncingApp(appId);
      bounceTimerRef.current = setTimeout(() => {
        setBouncingApp(null);
        bounceTimerRef.current = null;
      }, 480);
    },
    [effectiveReducedMotion]
  );

  useEffect(
    () => () => {
      if (bounceTimerRef.current) clearTimeout(bounceTimerRef.current);
    },
    []
  );

  const handleDockAppOpen = useCallback(
    (appId, appName) => {
      if (appId === "launchpad") {
        setLaunchpadOpen((prev) => !prev);
        return;
      }
      setLaunchpadOpen(false);
      onOpen?.(appId, appName);
    },
    [onOpen, setLaunchpadOpen]
  );

  const allAppsList = useMemo(() => {
    return [...APPS, ...(webApps || [])];
  }, [webApps]);

  const resolvedDockApps = useMemo(() => {
    const pinned = dockPrefs?.pinnedApps || [];
    const customWebApps = webApps || [];
    const isNarrow = desktopWidth < 540;

    const mobileDefaults = [
      "finder",
      "launchpad",
      "safari",
      "messages",
      "spotify",
      "vscode",
      "notes",
      "webappstudio",
      "settings",
    ];

    const baseIds = isNarrow
      ? mobileDefaults.filter((id) => pinned.includes(id) || id === "finder" || id === "settings")
      : pinned;

    const seen = new Set();
    const list = [];

    baseIds.forEach((id) => {
      if (id === "trash") return;
      const found = allAppsList.find((a) => a.id === id);
      if (found && !seen.has(found.id)) {
        seen.add(found.id);
        list.push(found);
      }
    });

    customWebApps.forEach((wa) => {
      if (!seen.has(wa.id)) {
        seen.add(wa.id);
        list.push(wa);
      }
    });

    (openApps || []).forEach((id) => {
      if (id === "trash" || seen.has(id)) return;
      const found = allAppsList.find((a) => a.id === id);
      if (found) {
        seen.add(id);
        list.push(found);
      }
    });

    const minimizedList = Array.from(minimizedApps || [])
      .map((id) => allAppsList.find((a) => a.id === id))
      .filter(Boolean);

    const trashApp = APPS.find((a) => a.id === "trash");
    return { main: list, minimizedList, trashApp };
  }, [dockPrefs?.pinnedApps, webApps, desktopWidth, allAppsList, openApps, minimizedApps]);

  const handleDragStartApp = useCallback((e, appId) => {
    setDraggingId(appId);
    try {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", appId);
    } catch {
      // ignore
    }
  }, []);

  const handleDragOverApp = useCallback((e, appId) => {
    e.preventDefault();
    setDragOverId(appId);
  }, []);

  const handleDropApp = useCallback(
    (e, targetAppId) => {
      e.preventDefault();
      const sourceId = draggingId;
      setDraggingId(null);
      setDragOverId(null);
      if (!sourceId || sourceId === targetAppId) return;

      const currentPinned = [...(dockPrefs?.pinnedApps || [])];
      if (!currentPinned.includes(sourceId) || !currentPinned.includes(targetAppId)) return;
      const fromIdx = currentPinned.indexOf(sourceId);
      const toIdx = currentPinned.indexOf(targetAppId);
      if (fromIdx < 0 || toIdx < 0) return;
      currentPinned.splice(fromIdx, 1);
      currentPinned.splice(toIdx, 0, sourceId);
      updateDockPrefs({ pinnedApps: currentPinned });
      soundEngine.playClick();
    },
    [draggingId, dockPrefs?.pinnedApps, updateDockPrefs]
  );

  const handleDragEndApp = useCallback(() => {
    setDraggingId(null);
    setDragOverId(null);
  }, []);

  const dockSizeRem = useMemo(() => {
    const raw = dockPrefs?.size || 56;
    if (desktopWidth <= 420) return `${Math.min(2.35, Math.max(1.85, raw / 24)).toFixed(2)}rem`;
    if (desktopWidth <= 768) return `${Math.min(3.1, Math.max(2.15, raw / 19)).toFixed(2)}rem`;
    return `${(raw / 16).toFixed(3)}rem`;
  }, [dockPrefs?.size, desktopWidth]);

  const containerClasses = [
    "dock-container",
    position !== "bottom" ? `dock-container--${position}` : "",
    autoHide ? "dock-container--autohide" : "",
    !isReady ? "dock-container--hidden" : "",
  ]
    .filter(Boolean)
    .join(" ");

  let itemIdx = 0;

  return (
    <div className={containerClasses} style={{ "--dock-item-size": dockSizeRem }}>
      <div
        className="dock"
        ref={mainDockRef}
        onMouseEnter={mainMag.onMouseEnter}
        onMouseMove={mainMag.onMouseMove}
        onMouseLeave={mainMag.onMouseLeave}
      >
        {resolvedDockApps.main.map((app) => {
          const isOpen = openApps?.includes(app.id);
          const isMinimized =
            minimizedApps instanceof Set
              ? minimizedApps.has(app.id)
              : minimizedApps?.includes?.(app.id);
          const idx = itemIdx++;
          const canReorder =
            !isCoarsePointer && (dockPrefs?.pinnedApps || []).includes(app.id) && app.id !== "finder";

          return (
            <DockItem
              key={app.id}
              ref={mainMag.registerItem(idx)}
              app={app}
              onOpen={handleDockAppOpen}
              onContextMenuItem={onContextMenuItem}
              isOpen={isOpen}
              isMinimized={isMinimized}
              isBouncing={bouncingApp === app.id}
              onBounce={triggerBounce}
              isLightTheme={isLightTheme}
              longPressDelay={longPressDelay}
              draggable={canReorder}
              isDragOver={dragOverId === app.id && draggingId !== app.id}
              onDragStartApp={handleDragStartApp}
              onDragOverApp={handleDragOverApp}
              onDropApp={handleDropApp}
              onDragEndApp={handleDragEndApp}
            />
          );
        })}

        {resolvedDockApps.minimizedList.length > 0 && (
          <>
            <DockSeparator />
            {resolvedDockApps.minimizedList.map((minApp) => (
              <button
                key={`min-${minApp.id}`}
                type="button"
                className="dock__minimized-tile"
                onClick={() => {
                  soundEngine.playClick();
                  handleDockAppOpen(minApp.id, minApp.name);
                }}
                title={`Restore ${minApp.name}`}
                aria-label={`Restore minimized ${minApp.name}`}
              >
                <div className="dock__minimized-tile-preview">
                  <span className="dock__minimized-tile-bar">
                    <i />
                    <i />
                    <i />
                  </span>
                  <div className="dock__minimized-tile-badge">
                    <AppGlyph app={minApp} size={18} isLightTheme={isLightTheme} />
                  </div>
                </div>
                <span className="dock__tooltip" role="tooltip">
                  {minApp.name} (Minimized)
                </span>
              </button>
            ))}
          </>
        )}

        {resolvedDockApps.trashApp && (
          <>
            <DockSeparator />
            <DockItem
              key="trash"
              ref={mainMag.registerItem(itemIdx++)}
              app={resolvedDockApps.trashApp}
              onOpen={handleDockAppOpen}
              onContextMenuItem={onContextMenuItem}
              isOpen={openApps?.includes("trash")}
              isMinimized={
                minimizedApps instanceof Set
                  ? minimizedApps.has("trash")
                  : minimizedApps?.includes?.("trash")
              }
              isBouncing={bouncingApp === "trash"}
              onBounce={triggerBounce}
              isLightTheme={isLightTheme}
              trashEmpty={!trashItems?.length}
              longPressDelay={longPressDelay}
            />
          </>
        )}
      </div>
    </div>
  );
}