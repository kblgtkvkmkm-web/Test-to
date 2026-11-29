import React, { useLayoutEffect, Suspense, memo, useCallback, useMemo, useRef } from "react";
import { useWindowManager, useSystemPreferences, useDesktopViewport, useTheme } from "@/core/providers";
import { APPS } from "@/core/constants/apps";
import { AppWindow } from "./AppWindow/AppWindow";
import { renderAppContent } from "@/utils/renderAppContent";
import { WindowLoading, AppGlyph } from "@/ui";
import { soundEngine } from "@/core/audio/soundEngine";

const WindowItem = memo(
  function WindowItem({ winId, setWallpaper, stageOffset }) {
    const {
      windows,
      activeWin,
      minimizedApps,
      closingApps,
      closeWindow,
      minimizeWindow,
      maximizeWindow,
      focusWindow,
      updateWindowPosition,
      updateWindowSize,
      updateWindowRect,
      openApp,
    } = useWindowManager();

    const win = windows.find((w) => w.id === winId);
    if (!win) return null;

    const isActive = activeWin === winId;
    const isMinimized =
      minimizedApps instanceof Set ? minimizedApps.has(winId) : minimizedApps.includes?.(winId);
    const isClosing =
      closingApps instanceof Set ? closingApps.has(winId) : closingApps?.includes?.(winId);

    const fixedSizeApps = ["calculator"];
    const allowResize = !fixedSizeApps.includes(winId);

    const handleClose = useCallback(() => closeWindow(winId), [closeWindow, winId]);
    const handleMinimize = useCallback(() => minimizeWindow(winId), [minimizeWindow, winId]);
    const handleFocus = useCallback(() => focusWindow(winId), [focusWindow, winId]);
    const handleZoom = useCallback(() => maximizeWindow(winId), [maximizeWindow, winId]);
    const handleUpdatePosition = useCallback(
      (x, y) => updateWindowPosition(winId, x, y),
      [updateWindowPosition, winId]
    );
    const handleUpdateSize = useCallback(
      (width, height) => updateWindowSize(winId, width, height),
      [updateWindowSize, winId]
    );
    const handleUpdateRect = useCallback(
      (rect) => updateWindowRect(winId, rect),
      [updateWindowRect, winId]
    );

    const appContent = useMemo(
      () => (
        <Suspense fallback={<WindowLoading />}>
          {renderAppContent(winId, {
            closeWindow: handleClose,
            minimizeWindow: handleMinimize,
            maximizeWindow: handleZoom,
            setWallpaper,
            openApp,
          })}
        </Suspense>
      ),
      [winId, handleClose, handleMinimize, handleZoom, setWallpaper, openApp]
    );

    return (
      <AppWindow
        win={win}
        isActive={isActive}
        isMinimized={isMinimized}
        isClosing={isClosing}
        onClose={handleClose}
        onMinimize={handleMinimize}
        onFocus={handleFocus}
        onZoom={handleZoom}
        onUpdatePosition={handleUpdatePosition}
        onUpdateSize={handleUpdateSize}
        onUpdateRect={handleUpdateRect}
        stageOffset={stageOffset}
        allowResize={allowResize}
      >
        {appContent}
      </AppWindow>
    );
  },
  (prev, next) =>
    prev.winId === next.winId &&
    prev.setWallpaper === next.setWallpaper &&
    prev.stageOffset === next.stageOffset
);

export const WindowList = memo(function WindowList({ setWallpaper }) {
  const { windows, activeWin, minimizedApps, openApp } = useWindowManager();
  const { stageManager, webApps } = useSystemPreferences();
  const { desktopWidth } = useDesktopViewport();
  const { isLightTheme } = useTheme();
  const windowItemsRef = useRef(new Map());

  useLayoutEffect(() => {
    return () => windowItemsRef.current.clear();
  }, []);

  const stageApps = useMemo(() => {
    if (!stageManager) return [];
    return windows.filter((w) => w.id !== activeWin);
  }, [stageManager, windows, activeWin]);

  const stageOffset = stageManager && stageApps.length > 0 && desktopWidth >= 640 ? 106 : 0;

  const windowItems = useMemo(() => {
    const items = [];
    const currentIds = new Set(windows.map((w) => w.id));
    const cachedIds = new Set(windowItemsRef.current.keys());

    windows.forEach((win) => {
      const existingEl = windowItemsRef.current.get(win.id);
      if (!existingEl || existingEl.props.stageOffset !== stageOffset) {
        windowItemsRef.current.set(
          win.id,
          <WindowItem
            key={win.id}
            winId={win.id}
            setWallpaper={setWallpaper}
            stageOffset={stageOffset}
          />
        );
      }
      items.push(windowItemsRef.current.get(win.id));
    });

    cachedIds.forEach((id) => {
      if (!currentIds.has(id)) {
        windowItemsRef.current.delete(id);
      }
    });

    return items;
  }, [windows, setWallpaper, stageOffset]);

  return (
    <>
      {stageManager && stageApps.length > 0 && (
        <aside className="stage-manager-strip" aria-label="Stage Manager">
          {stageApps.map((w) => {
            const meta =
              APPS.find((a) => a.id === w.id) || (webApps || []).find((a) => a.id === w.id);
            const isMin =
              minimizedApps instanceof Set
                ? minimizedApps.has(w.id)
                : minimizedApps?.includes?.(w.id);

            return (
              <button
                key={w.id}
                type="button"
                className={`stage-manager-card${isMin ? " is-minimized" : ""}`}
                onClick={() => {
                  soundEngine.playClick();
                  openApp(w.id, w.title);
                }}
                title={`Switch to ${w.title}`}
              >
                <div className="stage-manager-card__icon">
                  {meta ? <AppGlyph app={meta} size={28} isLightTheme={isLightTheme} /> : "⌘"}
                </div>
                <span className="stage-manager-card__title">{w.title}</span>
              </button>
            );
          })}
        </aside>
      )}
      {windowItems}
    </>
  );
});
