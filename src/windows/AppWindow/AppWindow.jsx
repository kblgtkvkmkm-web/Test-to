import React, { useState, useRef, useLayoutEffect, useEffect, memo, useMemo, useCallback } from "react";
import { useDesktopViewport } from "@/core/providers";

const defaultWindowContextValue = {
  onClose: () => {},
  onMinimize: () => {},
  onZoom: () => {},
  onFocus: () => {},
  onTitleMouseDown: () => {},
  isActive: true,
  windowId: null,
};

export const WindowContext = React.createContext(defaultWindowContextValue);

function getEventPoint(e) {
  if (e.touches && e.touches.length > 0) return e.touches[0];
  if (e.changedTouches && e.changedTouches.length > 0) return e.changedTouches[0];
  return e;
}

function appWindowShouldMemo(prevProps, nextProps) {
  return (
    prevProps.win.id === nextProps.win.id &&
    prevProps.win.x === nextProps.win.x &&
    prevProps.win.y === nextProps.win.y &&
    prevProps.win.width === nextProps.win.width &&
    prevProps.win.height === nextProps.win.height &&
    prevProps.win.zIndex === nextProps.win.zIndex &&
    prevProps.isActive === nextProps.isActive &&
    prevProps.isMinimized === nextProps.isMinimized &&
    prevProps.isClosing === nextProps.isClosing &&
    prevProps.stageOffset === nextProps.stageOffset &&
    prevProps.children === nextProps.children
  );
}

export const AppWindow = memo(function AppWindow({
  win,
  onClose,
  onMinimize,
  onFocus,
  onUpdatePosition,
  onUpdateSize,
  onUpdateRect,
  stageOffset = 0,
  isActive,
  isMinimized = false,
  isClosing = false,
  children,
  onZoom = null,
  allowResize = true,
}) {
  const {
    desktopWidth,
    desktopHeight,
    prefersReducedMotion,
  } = useDesktopViewport();

  const [pos, setPos] = useState(() => ({ x: win.x, y: win.y }));

  const hasCustomSize =
    win.width !== undefined ||
    win.w !== undefined ||
    win.height !== undefined ||
    win.h !== undefined;

  const [size, setSize] = useState(() => {
    if (!hasCustomSize && !allowResize) {
      return { width: null, height: null };
    }
    return {
      width: win.width ?? win.w ?? 600,
      height: win.height ?? win.h ?? 420,
    };
  });

  const [isMaximized, setIsMaximized] = useState(false);
  const [prevRect, setPrevRect] = useState(null);
  const [isOpening, setIsOpening] = useState(() => !prefersReducedMotion);
  const [isZoomAnimating, setIsZoomAnimating] = useState(false);
  const [minimizePhase, setMinimizePhase] = useState(isMinimized ? "hidden" : "idle");
  const [dockOffset, setDockOffset] = useState(null);

  const windowRef = useRef(null);
  const contentRef = useRef(null);
  const dragging = useRef(false);
  const resizing = useRef(false);
  const activeInteractionCleanupRef = useRef(null);
  const lastTouchTimeRef = useRef(0);
  const offset = useRef({ x: 0, y: 0 });
  const startSize = useRef({ width: 0, height: 0 });

  const posRef = useRef(pos);
  const sizeRef = useRef(size);
  const isMaximizedRef = useRef(isMaximized);
  const prevRectRef = useRef(prevRect);
  const prevMinimizedRef = useRef(isMinimized);
  const viewportMetricsRef = useRef({ desktopWidth, desktopHeight, prefersReducedMotion });

  posRef.current = pos;
  sizeRef.current = size;
  viewportMetricsRef.current = { desktopWidth, desktopHeight, prefersReducedMotion };

  useLayoutEffect(() => {
    isMaximizedRef.current = isMaximized;
  }, [isMaximized]);

  useLayoutEffect(() => {
    prevRectRef.current = prevRect;
  }, [prevRect]);

  const onFocusRef = useRef(onFocus);
  const onUpdatePositionRef = useRef(onUpdatePosition);
  const onUpdateSizeRef = useRef(onUpdateSize);
  const onUpdateRectRef = useRef(onUpdateRect);
  useLayoutEffect(() => {
    onFocusRef.current = onFocus;
    onUpdatePositionRef.current = onUpdatePosition;
    onUpdateSizeRef.current = onUpdateSize;
    onUpdateRectRef.current = onUpdateRect;
  }, [onFocus, onUpdatePosition, onUpdateSize, onUpdateRect]);

  const zoomTimerRef = useRef(null);

  // Smooth opening animation on mount & ensure drag/resize listeners always clean up on unmount
  useEffect(() => {
    let timerId = null;
    let rafId = null;
    if (prefersReducedMotion) {
      setIsOpening(false);
    } else {
      rafId = requestAnimationFrame(() => {
        timerId = setTimeout(() => setIsOpening(false), 240);
      });
    }
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (timerId) clearTimeout(timerId);
      if (zoomTimerRef.current) clearTimeout(zoomTimerRef.current);
      if (activeInteractionCleanupRef.current) {
        activeInteractionCleanupRef.current();
        activeInteractionCleanupRef.current = null;
      }
      document.body.classList.remove("is-window-dragging");
    };
  }, [prefersReducedMotion]);

  // Keep windows fitted inside the real fullscreen viewport on resize/orientation change
  useLayoutEffect(() => {
    if (dragging.current || resizing.current) return;
    const menuBarH = 30;
    const dockClearance = desktopWidth <= 480 ? 58 : desktopWidth < 768 ? 72 : 96;
    const maxW = Math.max(240, desktopWidth - (desktopWidth < 768 ? 16 : 32));
    const maxH = Math.max(220, desktopHeight - menuBarH - dockClearance);

    if (isMaximizedRef.current) {
      setPos({ x: 0, y: menuBarH });
      setSize({ width: desktopWidth, height: Math.max(220, desktopHeight - menuBarH - (desktopWidth <= 480 ? 54 : 80)) });
      return;
    }

    const currW = sizeRef.current.width;
    const currH = sizeRef.current.height;
    let nextW = currW;
    let nextH = currH;

    if (currW !== null && currW > maxW) nextW = maxW;
    if (currH !== null && currH > maxH) nextH = maxH;

    if (nextW !== currW || nextH !== currH) {
      setSize({ width: nextW, height: nextH });
    }

    const effectiveW = nextW ?? windowRef.current?.offsetWidth ?? 250;
    const maxX = Math.max(0, desktopWidth - Math.min(effectiveW, desktopWidth));
    const maxY = Math.max(menuBarH, desktopHeight - 48);
    const clampedX = Math.max(0, Math.min(posRef.current.x, maxX));
    const clampedY = Math.max(menuBarH, Math.min(posRef.current.y, maxY));

    if (clampedX !== posRef.current.x || clampedY !== posRef.current.y) {
      setPos({ x: clampedX, y: clampedY });
    }
  }, [desktopWidth, desktopHeight]);

  // Compute Dock icon target delta for minimize/restore animation
  const computeDockOffset = useCallback(() => {
    const winEl = windowRef.current;
    const dockIconEl = document.querySelector(`[data-dock-app="${win.id}"]`);
    if (!winEl || !dockIconEl) return { dx: 0, dy: 280 };

    const dockRect = dockIconEl.getBoundingClientRect();
    const winW = sizeRef.current.width ?? winEl.offsetWidth ?? 520;
    const winH = sizeRef.current.height ?? winEl.offsetHeight ?? 380;

    const winCenterX = posRef.current.x + winW / 2;
    const winCenterY = posRef.current.y + winH / 2;

    const dockCenterX = dockRect.left + dockRect.width / 2;
    const dockCenterY = dockRect.top + dockRect.height / 2;

    return {
      dx: Math.round(dockCenterX - winCenterX),
      dy: Math.round(dockCenterY - winCenterY),
    };
  }, [win.id]);

  // Minimize & Restore animations toward Dock icon
  useLayoutEffect(() => {
    const wasMinimized = prevMinimizedRef.current;
    prevMinimizedRef.current = isMinimized;
    if (wasMinimized === isMinimized) return;

    if (viewportMetricsRef.current.prefersReducedMotion) {
      setDockOffset(null);
      setMinimizePhase(isMinimized ? "hidden" : "idle");
      return;
    }

    const delta = computeDockOffset();

    if (isMinimized) {
      setDockOffset(delta);
      setMinimizePhase("minimizing");
      const timer = setTimeout(() => {
        setMinimizePhase("hidden");
      }, 270);
      return () => clearTimeout(timer);
    } else {
      setDockOffset(delta);
      setMinimizePhase("restoring-start");
      let raf2 = null;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setMinimizePhase("restoring");
        });
      });
      const timer = setTimeout(() => {
        setMinimizePhase("idle");
        setDockOffset(null);
      }, 270);
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
        clearTimeout(timer);
      };
    }
  }, [isMinimized, computeDockOffset]);

  useLayoutEffect(() => {
    const targetMaximized =
      win.x === 0 &&
      win.y === 30 &&
      (win.width ?? 0) >= viewportMetricsRef.current.desktopWidth - 2;

    if ((win.x !== posRef.current.x || win.y !== posRef.current.y) && !dragging.current) {
      if (targetMaximized && !isMaximizedRef.current && !prevRectRef.current) {
        setPrevRect({
          x: posRef.current.x,
          y: posRef.current.y,
          width: sizeRef.current.width,
          height: sizeRef.current.height,
        });
      }
      setPos({ x: win.x, y: win.y });
      setIsMaximized(targetMaximized);
    }

    if (hasCustomSize && !resizing.current) {
      const winWidth = win.width ?? win.w ?? 600;
      const winHeight = win.height ?? win.h ?? 420;
      if (winWidth !== sizeRef.current.width || winHeight !== sizeRef.current.height) {
        setSize({ width: winWidth, height: winHeight });
        setIsMaximized(targetMaximized || winWidth >= viewportMetricsRef.current.desktopWidth - 2);
      }
    }
  }, [win.x, win.y, win.width, win.w, win.height, win.h, hasCustomSize]);

  const handleZoom = useCallback(() => {
    const wasMaximized = isMaximizedRef.current;
    const { desktopWidth: dw, desktopHeight: dh, prefersReducedMotion: reduced } = viewportMetricsRef.current;

    if (!reduced) {
      setIsZoomAnimating(true);
      if (zoomTimerRef.current) clearTimeout(zoomTimerRef.current);
      zoomTimerRef.current = setTimeout(() => {
        setIsZoomAnimating(false);
        zoomTimerRef.current = null;
      }, 280);
    }

    if (wasMaximized) {
      const rect = prevRectRef.current || {
        x: Math.max(12, Math.round((dw - 560) / 2)),
        y: 52,
        width: Math.min(600, dw - 24),
        height: Math.min(440, dh - 140),
      };
      setPos({ x: rect.x, y: rect.y });
      setSize({ width: rect.width, height: rect.height });
      onUpdatePositionRef.current?.(rect.x, rect.y);
      if (rect.width && rect.height) {
        onUpdateSizeRef.current?.(rect.width, rect.height);
      }
      setIsMaximized(false);
    } else {
      setPrevRect({
        x: posRef.current.x,
        y: posRef.current.y,
        width: sizeRef.current.width,
        height: sizeRef.current.height,
      });
      const dockH = dw <= 480 ? 54 : dw < 768 ? 68 : 80;
      const nextH = Math.max(220, dh - 30 - dockH);
      setPos({ x: 0, y: 30 });
      setSize({ width: dw, height: nextH });
      onUpdatePositionRef.current?.(0, 30);
      onUpdateSizeRef.current?.(dw, nextH);
      setIsMaximized(true);
    }
  }, []);

  const onTitleMouseDown = useCallback((e) => {
    const isTouch = e.type === "touchstart" || e.pointerType === "touch";
    if (isTouch) {
      lastTouchTimeRef.current = Date.now();
    } else {
      if (Date.now() - lastTouchTimeRef.current < 500) return;
      if (typeof e.button === "number" && e.button !== 0) return;
    }

    if (isMaximizedRef.current) return;
    if (e.target?.closest?.("button, input, textarea, select, a")) return;

    const pt = getEventPoint(e);
    if (!pt) return;

    if (activeInteractionCleanupRef.current) {
      activeInteractionCleanupRef.current();
      activeInteractionCleanupRef.current = null;
    }

    onFocusRef.current();
    dragging.current = true;

    offset.current = {
      x: pt.clientX - posRef.current.x,
      y: pt.clientY - posRef.current.y,
    };

    const winEl = windowRef.current;
    const rect = winEl?.getBoundingClientRect();
    const windowWidth = rect ? rect.width : (sizeRef.current.width ?? 400);

    document.body.classList.add("is-window-dragging");
    if (winEl) {
      winEl.classList.add("app-window--dragging");
      winEl.style.willChange = "transform";
      winEl.style.transition = "none";
    }

    let latestX = Math.round(posRef.current.x);
    let latestY = Math.round(posRef.current.y);

    const clampPosition = (clientX, clientY) => {
      const currDW = viewportMetricsRef.current.desktopWidth;
      const currDH = viewportMetricsRef.current.desktopHeight;

      const maxX = Math.max(0, currDW - Math.min(windowWidth, currDW));
      const maxY = Math.max(30, currDH - 48);

      const nextX = Math.round(Math.max(0, Math.min(maxX, clientX - offset.current.x)));
      const nextY = Math.round(Math.max(30, Math.min(maxY, clientY - offset.current.y)));
      return { nextX, nextY };
    };

    const cleanupListeners = () => {
      dragging.current = false;
      document.body.classList.remove("is-window-dragging");
      if (windowRef.current) {
        windowRef.current.classList.remove("app-window--dragging");
        windowRef.current.style.willChange = "";
        windowRef.current.style.transition = "";
      }
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
      window.removeEventListener("touchcancel", onUp);
      window.removeEventListener("blur", onUp);
    };

    const onUp = (ev) => {
      if (!dragging.current) return;
      if (ev && ev.clientX !== undefined && ev.clientY !== undefined && ev.type !== "blur") {
        const { nextX, nextY } = clampPosition(ev.clientX, ev.clientY);
        latestX = nextX;
        latestY = nextY;
      } else {
        const endPt = ev ? getEventPoint(ev) : null;
        if (endPt && endPt.clientX !== undefined) {
          const { nextX, nextY } = clampPosition(endPt.clientX, endPt.clientY);
          latestX = nextX;
          latestY = nextY;
        }
      }

      cleanupListeners();
      activeInteractionCleanupRef.current = null;

      setPos({ x: latestX, y: latestY });
      onUpdatePositionRef.current?.(latestX, latestY);
    };

    const onMove = (ev) => {
      if (!dragging.current) return;
      if (ev.type === "mousemove" && typeof ev.buttons === "number" && (ev.buttons & 1) === 0) {
        onUp(ev);
        return;
      }
      if (ev.type === "touchmove" && ev.cancelable) {
        ev.preventDefault();
      }
      const movePt = getEventPoint(ev);
      if (!movePt || movePt.clientX === undefined) return;

      const { nextX, nextY } = clampPosition(movePt.clientX, movePt.clientY);
      latestX = nextX;
      latestY = nextY;

      if (windowRef.current) {
        windowRef.current.style.transform = `translate3d(${nextX}px, ${nextY}px, 0)`;
      }
    };

    activeInteractionCleanupRef.current = cleanupListeners;

    if (isTouch) {
      window.addEventListener("touchmove", onMove, { passive: false });
      window.addEventListener("touchend", onUp, { passive: true });
      window.addEventListener("touchcancel", onUp, { passive: true });
      window.addEventListener("pointercancel", onUp, { passive: true });
      window.addEventListener("blur", onUp);
    } else {
      window.addEventListener("mousemove", onMove, { passive: true });
      window.addEventListener("mouseup", onUp, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onUp, { passive: true });
      window.addEventListener("blur", onUp);
      if (e.cancelable) e.preventDefault();
    }
  }, []);

  const startEdgeResize = useCallback((dir, e) => {
    if (isMaximizedRef.current) return;
    const isTouch = e.type === "touchstart" || e.pointerType === "touch";
    if (isTouch) {
      lastTouchTimeRef.current = Date.now();
    } else {
      if (Date.now() - lastTouchTimeRef.current < 500) return;
      if (typeof e.button === "number" && e.button !== 0) return;
    }

    if (!isTouch && e.cancelable) e.preventDefault();
    e.stopPropagation();

    if (activeInteractionCleanupRef.current) {
      activeInteractionCleanupRef.current();
      activeInteractionCleanupRef.current = null;
    }

    onFocusRef.current();

    const pt = getEventPoint(e);
    if (!pt) return;

    resizing.current = true;
    const winEl = windowRef.current;
    const startW = sizeRef.current.width ?? winEl?.offsetWidth ?? 600;
    const startH = sizeRef.current.height ?? winEl?.offsetHeight ?? 440;
    const startLeft = posRef.current.x;
    const startTop = posRef.current.y;
    const startX = pt.clientX;
    const startY = pt.clientY;
    startSize.current = { width: startW, height: startH };

    document.body.classList.add("is-window-dragging");
    if (winEl) {
      winEl.classList.add("app-window--resizing");
      winEl.style.willChange = "width, height, transform";
      winEl.style.transition = "none";
    }

    let latestRect = { x: Math.round(startLeft), y: Math.round(startTop), width: Math.round(startW), height: Math.round(startH) };

    const computeRect = (clientX, clientY) => {
      const currDW = viewportMetricsRef.current.desktopWidth;
      const currDH = viewportMetricsRef.current.desktopHeight;
      const minW = Math.min(win.minW || 280, Math.max(240, currDW - 16));
      const minH = Math.min(win.minH || 220, Math.max(200, currDH - 80));
      const dx = clientX - startX;
      const dy = clientY - startY;

      let nextX = startLeft;
      let nextY = startTop;
      let nextW = startW;
      let nextH = startH;

      if (dir.includes("e")) {
        nextW = Math.max(minW, Math.min(currDW - startLeft, startW + dx));
      }
      if (dir.includes("s")) {
        nextH = Math.max(minH, Math.min(currDH - startTop - 10, startH + dy));
      }
      if (dir.includes("w")) {
        const rightEdge = startLeft + startW;
        const proposedX = Math.max(0, Math.min(rightEdge - minW, startLeft + dx));
        nextX = proposedX;
        nextW = rightEdge - proposedX;
      }
      if (dir.includes("n")) {
        const bottomEdge = startTop + startH;
        const proposedY = Math.max(30, Math.min(bottomEdge - minH, startTop + dy));
        nextY = proposedY;
        nextH = bottomEdge - proposedY;
      }

      return {
        x: Math.round(nextX),
        y: Math.round(nextY),
        width: Math.round(nextW),
        height: Math.round(nextH),
      };
    };

    const cleanupListeners = () => {
      resizing.current = false;
      document.body.classList.remove("is-window-dragging");
      if (windowRef.current) {
        windowRef.current.classList.remove("app-window--resizing");
        windowRef.current.style.willChange = "";
        windowRef.current.style.transition = "";
      }
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
      window.removeEventListener("touchcancel", onUp);
      window.removeEventListener("blur", onUp);
    };

    const onUp = () => {
      if (!resizing.current) return;
      cleanupListeners();
      activeInteractionCleanupRef.current = null;

      setPos({ x: latestRect.x, y: latestRect.y });
      setSize({ width: latestRect.width, height: latestRect.height });
      if (onUpdateRectRef.current) {
        onUpdateRectRef.current(latestRect);
      } else {
        onUpdatePositionRef.current?.(latestRect.x, latestRect.y);
        onUpdateSizeRef.current?.(latestRect.width, latestRect.height);
      }
    };

    const onMove = (ev) => {
      if (!resizing.current) return;
      if (ev.type === "mousemove" && typeof ev.buttons === "number" && (ev.buttons & 1) === 0) {
        onUp();
        return;
      }
      if (ev.type === "touchmove" && ev.cancelable) {
        ev.preventDefault();
      }
      const movePt = getEventPoint(ev);
      if (!movePt || movePt.clientX === undefined) return;

      latestRect = computeRect(movePt.clientX, movePt.clientY);
      if (windowRef.current && resizing.current) {
        windowRef.current.style.width = `${latestRect.width}px`;
        windowRef.current.style.height = `${latestRect.height}px`;
        windowRef.current.style.transform = `translate3d(${latestRect.x}px, ${latestRect.y}px, 0)`;
      }
    };

    activeInteractionCleanupRef.current = cleanupListeners;

    if (isTouch) {
      window.addEventListener("touchmove", onMove, { passive: false });
      window.addEventListener("touchend", onUp, { passive: true });
      window.addEventListener("touchcancel", onUp, { passive: true });
      window.addEventListener("pointercancel", onUp, { passive: true });
      window.addEventListener("blur", onUp);
    } else {
      window.addEventListener("mousemove", onMove, { passive: true });
      window.addEventListener("mouseup", onUp, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onUp, { passive: true });
      window.addEventListener("blur", onUp);
    }
  }, [win.minW, win.minH]);

  const onResizeMouseDown = useCallback((e) => startEdgeResize("se", e), [startEdgeResize]);

  const contextValue = useMemo(() => ({
    onClose,
    onMinimize,
    onZoom: handleZoom,
    onFocus,
    onTitleMouseDown,
    isActive: Boolean(isActive),
    windowId: win.id,
  }), [onClose, onMinimize, handleZoom, onFocus, onTitleMouseDown, isActive, win.id]);

  const memoizedChildren = useMemo(() => children, [children]);

  const displayX =
    stageOffset > 0 && !isMaximized && isActive
      ? Math.max(pos.x, Math.min(stageOffset, Math.max(0, desktopWidth - (size.width ?? 420) - 12)))
      : pos.x;

  const computedWindowStyle = useMemo(() => {
    const base = {
      position: "absolute",
      top: 0,
      left: 0,
      width: size.width !== null ? size.width : "auto",
      height: size.height !== null ? size.height : "auto",
      zIndex: win.zIndex,
    };

    if (minimizePhase === "minimizing" && dockOffset) {
      return {
        ...base,
        transform: `translate3d(${displayX + dockOffset.dx}px, ${pos.y + dockOffset.dy}px, 0) scale(0.14)`,
        opacity: 0,
        pointerEvents: "none",
      };
    }

    if (minimizePhase === "restoring-start" && dockOffset) {
      return {
        ...base,
        transform: `translate3d(${displayX + dockOffset.dx}px, ${pos.y + dockOffset.dy}px, 0) scale(0.16)`,
        opacity: 0,
        transition: "none",
        pointerEvents: "none",
      };
    }

    if (minimizePhase === "hidden") {
      return {
        ...base,
        transform: `translate3d(${displayX}px, ${pos.y}px, 0)`,
        visibility: "hidden",
        opacity: 0,
        pointerEvents: "none",
      };
    }

    return {
      ...base,
      transform: `translate3d(${displayX}px, ${pos.y}px, 0)`,
    };
  }, [displayX, pos.y, size.width, size.height, win.zIndex, isActive, minimizePhase, dockOffset]);

  return (
    <WindowContext.Provider value={contextValue}>
      <div
        ref={windowRef}
        className={[
          "app-window",
          isActive ? "app-window--active" : "app-window--inactive",
          isOpening ? "app-window--opening" : "",
          isClosing ? "app-window--closing" : "",
          isZoomAnimating ? "app-window--animating" : "",
          minimizePhase === "minimizing" || minimizePhase === "restoring"
            ? "app-window--dock-animating"
            : "",
          minimizePhase === "hidden" ? "app-window--minimized" : "",
          !allowResize ? "app-window--fixed-size" : "",
        ].filter(Boolean).join(" ")}
        onContextMenu={(e) => e.stopPropagation()}
        onPointerDownCapture={onFocus}
        onMouseDownCapture={onFocus}
        onTouchStartCapture={onFocus}
        style={computedWindowStyle}
      >
        <div ref={contentRef} className="app-window__content">
          {memoizedChildren}
        </div>

        {allowResize && !isMaximized && (
          <>
            <div className="win-resize-edge win-resize-edge--n" onMouseDown={(e) => startEdgeResize("n", e)} />
            <div className="win-resize-edge win-resize-edge--s" onMouseDown={(e) => startEdgeResize("s", e)} />
            <div className="win-resize-edge win-resize-edge--e" onMouseDown={(e) => startEdgeResize("e", e)} />
            <div className="win-resize-edge win-resize-edge--w" onMouseDown={(e) => startEdgeResize("w", e)} />
            <div className="win-resize-edge win-resize-edge--nw" onMouseDown={(e) => startEdgeResize("nw", e)} />
            <div className="win-resize-edge win-resize-edge--ne" onMouseDown={(e) => startEdgeResize("ne", e)} />
            <div className="win-resize-edge win-resize-edge--sw" onMouseDown={(e) => startEdgeResize("sw", e)} />
            <div
              className="resize-handle"
              onMouseDown={onResizeMouseDown}
              onTouchStart={onResizeMouseDown}
              style={{ touchAction: "none" }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14">
                <path d="M14 0 L14 14 L0 14" fill="none" stroke="white" strokeWidth="1" opacity="0.55" />
                <path d="M10 14 L14 10" stroke="white" strokeWidth="1" opacity="0.55" />
                <path d="M6 14 L14 6" stroke="white" strokeWidth="1" opacity="0.35" />
              </svg>
            </div>
          </>
        )}
      </div>
    </WindowContext.Provider>
  );
}, appWindowShouldMemo);
