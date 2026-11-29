import { useState, useEffect, useCallback } from "react";

let deferredInstallPrompt = null;
const listeners = new Set();

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    listeners.forEach((cb) => cb(true));
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    listeners.forEach((cb) => cb(false));
  });
}

export function usePWAInstall() {
  const [canInstall, setCanInstall] = useState(() => Boolean(deferredInstallPrompt));
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia?.("(display-mode: standalone)")?.matches ||
      window.navigator?.standalone === true
    );
  });

  const isIOS =
    typeof navigator !== "undefined" &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !window.MSStream;

  useEffect(() => {
    const onPromptChange = (available) => setCanInstall(available);
    listeners.add(onPromptChange);
    setCanInstall(Boolean(deferredInstallPrompt));

    const mql = window.matchMedia?.("(display-mode: standalone)");
    const onModeChange = (e) => setIsInstalled(e.matches);
    mql?.addEventListener?.("change", onModeChange);

    const onInstalled = () => setIsInstalled(true);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      listeners.delete(onPromptChange);
      mql?.removeEventListener?.("change", onModeChange);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredInstallPrompt) return { outcome: "unavailable" };
    deferredInstallPrompt.prompt();
    const result = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    setCanInstall(false);
    if (result?.outcome === "accepted") {
      setIsInstalled(true);
    }
    return result;
  }, []);

  return { canInstall, isInstalled, isIOS, promptInstall };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  return isOnline;
}
