import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";

const DesktopViewportContext = createContext({
  viewportWidth: typeof window !== "undefined" ? window.innerWidth : 1280,
  viewportHeight: typeof window !== "undefined" ? window.innerHeight : 800,
  desktopWidth: typeof window !== "undefined" ? window.innerWidth : 1280,
  desktopHeight: typeof window !== "undefined" ? window.innerHeight : 800,
  isCoarsePointer: false,
  prefersReducedMotion: false,
  stageRef: { current: null },
  clientToDesktop: (x, y) => ({ x, y }),
});

function isTextInputFocused() {
  if (typeof document === "undefined") return false;
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable) return true;
  if (tag === "INPUT") {
    const type = (el.getAttribute("type") || "text").toLowerCase();
    return !["checkbox", "radio", "range", "button", "submit", "file"].includes(type);
  }
  return false;
}

function isEditableElement(el) {
  if (!el || el.nodeType !== 1) return false;
  const tag = el.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable) return true;
  if (tag === "INPUT") {
    const type = (el.getAttribute("type") || "text").toLowerCase();
    return !["checkbox", "radio", "range", "button", "submit", "file"].includes(type);
  }
  return false;
}

export function DesktopViewportProvider({ children }) {
  const stageRef = useRef(null);
  const keyboardGuardUntilRef = useRef(0);

  const [size, setSize] = useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 1280,
    height: typeof window !== "undefined" ? window.innerHeight : 800,
  }));

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const [isCoarsePointer, setIsCoarsePointer] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(pointer: coarse)").matches;
  });

  const previewScale = useMemo(() => {
    if (typeof window === "undefined" || !isCoarsePointer) return 1;
    const screenW = Math.min(window.screen?.width || size.width, window.screen?.availWidth || size.width);
    if (screenW > 0 && size.width > screenW + 80) {
      return Math.max(0.32, Math.min(1, screenW / size.width));
    }
    return 1;
  }, [isCoarsePointer, size.width]);

  // Keep CSS --stable-vh, --stable-vw, and --mobile-safe-input-px synchronized strictly with non-keyboard viewport state
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.style.setProperty("--stable-vw", `${size.width}px`);
    document.documentElement.style.setProperty("--stable-vh", `${size.height}px`);
    const safeInputPx = previewScale < 1 ? Math.min(28, Math.ceil(16 / previewScale)) : 16;
    document.documentElement.style.setProperty("--mobile-safe-input-px", `${safeInputPx}px`);
    document.documentElement.classList.toggle("is-scaled-mobile-frame", previewScale < 1);
  }, [size.width, size.height, previewScale]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const resetRootScroll = () => {
      if (window.scrollX !== 0 || window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }
      if (document.documentElement.scrollTop !== 0 || document.documentElement.scrollLeft !== 0) {
        document.documentElement.scrollTop = 0;
        document.documentElement.scrollLeft = 0;
      }
      if (document.body.scrollTop !== 0 || document.body.scrollLeft !== 0) {
        document.body.scrollTop = 0;
        document.body.scrollLeft = 0;
      }
    };

    const handleFocusIn = (e) => {
      if (isEditableElement(e.target)) {
        keyboardGuardUntilRef.current = Date.now() + 900;
        requestAnimationFrame(resetRootScroll);
        setTimeout(resetRootScroll, 90);
        setTimeout(resetRootScroll, 260);
      }
    };

    const handleFocusOut = () => {
      keyboardGuardUntilRef.current = Date.now() + 600;
      setTimeout(() => {
        resetRootScroll();
        if (!isTextInputFocused()) {
          const nextW = window.innerWidth;
          const nextH = window.innerHeight;
          setSize((prev) => (prev.width === nextW && prev.height === nextH ? prev : { width: nextW, height: nextH }));
        }
      }, 220);
    };

    const handlePointerDown = (e) => {
      if (isEditableElement(e.target)) {
        keyboardGuardUntilRef.current = Date.now() + 900;
      }
    };

    const handleResize = () => {
      resetRootScroll();
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      const keyboardLikelyOpen = isTextInputFocused() || Date.now() < keyboardGuardUntilRef.current;

      setSize((prev) => {
        // Never shrink or grow desktop height in response to soft keyboard transitions when width is unchanged
        if (prev.width === nextW && keyboardLikelyOpen && nextH !== prev.height) {
          return prev;
        }
        // Also ignore vertical-only shrinkage (>120px) on touch devices when visualViewport shrinks for soft keyboard
        if (
          prev.width === nextW &&
          isCoarsePointer &&
          nextH < prev.height - 120 &&
          (isTextInputFocused() || Date.now() < keyboardGuardUntilRef.current)
        ) {
          return prev;
        }
        if (prev.width === nextW && prev.height === nextH) {
          return prev;
        }
        return { width: nextW, height: nextH };
      });
    };

    const handleOrientation = () => {
      keyboardGuardUntilRef.current = 0;
      setTimeout(() => {
        resetRootScroll();
        setSize({ width: window.innerWidth, height: window.innerHeight });
      }, 180);
    };

    const handleVisualViewportChange = () => {
      resetRootScroll();
    };

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("scroll", resetRootScroll, { passive: true });
    window.addEventListener("orientationchange", handleOrientation, { passive: true });
    document.addEventListener("focusin", handleFocusIn, { passive: true });
    document.addEventListener("focusout", handleFocusOut, { passive: true });
    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.visualViewport?.addEventListener("resize", handleVisualViewportChange, { passive: true });
    window.visualViewport?.addEventListener("scroll", handleVisualViewportChange, { passive: true });

    let motionMql;
    let pointerMql;
    const onMotionChange = (e) => setPrefersReducedMotion(e.matches);
    const onPointerChange = (e) => setIsCoarsePointer(e.matches);

    if (window.matchMedia) {
      motionMql = window.matchMedia("(prefers-reduced-motion: reduce)");
      pointerMql = window.matchMedia("(pointer: coarse)");
      motionMql.addEventListener?.("change", onMotionChange);
      pointerMql.addEventListener?.("change", onPointerChange);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", resetRootScroll);
      window.removeEventListener("orientationchange", handleOrientation);
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
      document.removeEventListener("pointerdown", handlePointerDown);
      window.visualViewport?.removeEventListener("resize", handleVisualViewportChange);
      window.visualViewport?.removeEventListener("scroll", handleVisualViewportChange);
      motionMql?.removeEventListener?.("change", onMotionChange);
      pointerMql?.removeEventListener?.("change", onPointerChange);
    };
  }, [isCoarsePointer]);

  const clientToDesktop = useCallback((clientX, clientY) => {
    const el = stageRef.current;
    if (!el) return { x: clientX, y: clientY };
    const rect = el.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }, []);

  const value = useMemo(
    () => ({
      viewportWidth: size.width,
      viewportHeight: size.height,
      desktopWidth: size.width,
      desktopHeight: size.height,
      previewScale,
      isCoarsePointer,
      prefersReducedMotion,
      stageRef,
      clientToDesktop,
    }),
    [
      size.width,
      size.height,
      previewScale,
      isCoarsePointer,
      prefersReducedMotion,
      clientToDesktop,
    ]
  );

  return (
    <DesktopViewportContext.Provider value={value}>
      {children}
    </DesktopViewportContext.Provider>
  );
}

export function useDesktopViewport() {
  return useContext(DesktopViewportContext);
}
