import React, { memo, useState, useEffect, useCallback, useMemo } from "react";
import { useDesktopViewport, useSystemPreferences } from "@/core/providers";
import { useLongPress } from "@/core/hooks";

export const Desktop = memo(function Desktop({
  children,
  wallpaper,
  onContextMenu,
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const { stageRef } = useDesktopViewport();
  const { desktopPrefs, hardwarePrefs } = useSystemPreferences();

  useEffect(() => {
    if (!wallpaper) return;

    const img = new Image();
    img.src = wallpaper;

    const handleLoad = () => {
      setIsLoaded(true);
      img.onload = null;
      img.onerror = null;
    };

    const handleError = () => {
      setIsLoaded(true);
      img.onload = null;
      img.onerror = null;
    };

    img.onload = handleLoad;
    img.onerror = handleError;

    if (img.complete) {
      handleLoad();
    }

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [wallpaper]);

  const brightnessValue = Math.max(0.3, Math.min(1, (desktopPrefs?.brightness ?? 100) / 100));
  const nightShift = Boolean(hardwarePrefs?.display?.nightShift);

  const backdropStyle = useMemo(() => {
    const filters = [];
    if (brightnessValue < 0.99) filters.push(`brightness(${brightnessValue})`);
    if (nightShift) filters.push("sepia(0.24) saturate(1.08)");
    return {
      backgroundImage: `url(${wallpaper})`,
      opacity: isLoaded ? 1 : 0,
      filter: filters.length ? filters.join(" ") : undefined,
      transition: "opacity 0.3s ease, filter 0.25s ease",
    };
  }, [wallpaper, isLoaded, brightnessValue, nightShift]);

  const handleContextMenu = useCallback(
    (e) => {
      if (onContextMenu && typeof onContextMenu === "function") {
        onContextMenu(e);
      }
    },
    [onContextMenu]
  );

  const longPressDelay = hardwarePrefs?.mouse?.longPressDelay || 480;
  const { handlers: desktopLongPress, consumeLongPress } = useLongPress(
    (fakeEvt) => {
      const target = fakeEvt.target;
      if (
        target?.closest?.(".app-window, .dock, .menuBar, .mac-desktop-icon, .mac-widget-host, .mac-nc-drawer")
      ) {
        return;
      }
      onContextMenu?.(fakeEvt);
    },
    { delay: longPressDelay }
  );

  const handleDesktopContextMenu = useCallback(
    (e) => {
      const target = e.target;
      if (
        target?.closest?.(".context-menu-backdrop, .context-menu, .app-window, .dock, .menuBar, .mac-nc-drawer, .cc-panel, .mac-spotlight-backdrop, .launchpad-overlay")
      ) {
        return;
      }
      if (consumeLongPress()) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      handleContextMenu(e);
    },
    [consumeLongPress, handleContextMenu]
  );

  return (
    <div
      className="desktop-backdrop"
      style={backdropStyle}
      onContextMenu={handleDesktopContextMenu}
      onTouchStart={desktopLongPress.onTouchStart}
      onTouchMove={desktopLongPress.onTouchMove}
      onTouchEnd={desktopLongPress.onTouchEnd}
      onTouchCancel={desktopLongPress.onTouchCancel}
    >
      <div ref={stageRef} className="desktop">
        {children}
      </div>
    </div>
  );
});