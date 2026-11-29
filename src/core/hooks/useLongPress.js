import { useRef, useCallback } from "react";

/**
 * Unified long-press detector for touch devices (Android/iOS) so holding a finger
 * cleanly synthesizes a context-menu event without triggering native selection or click.
 */
export function useLongPress(onLongPress, { delay = 480, moveThreshold = 10, disabled = false } = {}) {
  const timerRef = useRef(null);
  const startPointRef = useRef(null);
  const suppressUntilRef = useRef(0);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    startPointRef.current = null;
  }, []);

  const onTouchStart = useCallback(
    (e) => {
      if (disabled || !onLongPress) return;
      if (e.touches && e.touches.length > 1) {
        clear();
        return;
      }
      const touch = e.touches?.[0];
      if (!touch) return;

      suppressUntilRef.current = 0;
      const clientX = touch.clientX;
      const clientY = touch.clientY;
      const target = e.target;
      const currentTarget = e.currentTarget;
      startPointRef.current = { x: clientX, y: clientY };

      clear();
      timerRef.current = setTimeout(() => {
        suppressUntilRef.current = Date.now() + 750;
        try {
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            navigator.vibrate(14);
          }
        } catch {
          // ignore vibration permission errors
        }
        onLongPress({
          clientX,
          clientY,
          target,
          currentTarget,
          preventDefault: () => {},
          stopPropagation: () => {},
          isLongPress: true,
        });
      }, delay);
    },
    [disabled, onLongPress, delay, clear]
  );

  const onTouchMove = useCallback(
    (e) => {
      if (!startPointRef.current || !timerRef.current) return;
      const touch = e.touches?.[0];
      if (!touch) return;
      const dx = touch.clientX - startPointRef.current.x;
      const dy = touch.clientY - startPointRef.current.y;
      if (dx * dx + dy * dy > moveThreshold * moveThreshold) {
        clear();
      }
    },
    [moveThreshold, clear]
  );

  const onTouchEnd = useCallback(
    (e) => {
      if (Date.now() < suppressUntilRef.current) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
      }
      clear();
    },
    [clear]
  );

  const consumeLongPress = useCallback(() => {
    return Date.now() < suppressUntilRef.current;
  }, []);

  return {
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel: clear,
    },
    consumeLongPress,
  };
}
