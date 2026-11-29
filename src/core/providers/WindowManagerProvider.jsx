import {
  createContext,
  useContext,
  useMemo,
  useCallback,
  useRef,
  useReducer,
  useLayoutEffect,
  useEffect,
} from "react";
import { INITIAL_POSITIONS, MIN_WINDOW_SIZES } from "@/core/constants/apps";
import { useDesktopViewport } from "./DesktopViewportProvider";
import { useSystemPreferences, STORAGE_KEYS } from "./SystemPreferencesProvider";
import { soundEngine } from "@/core/audio/soundEngine";

const WindowManagerContext = createContext(null);

const WINDOW_CLOSE_DURATION = 185;

function readSavedGeometry() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WINDOW_GEOMETRY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveAppGeometry(appId, rect) {
  if (!appId || !rect) return;
  try {
    const map = readSavedGeometry();
    map[appId] = rect;
    localStorage.setItem(STORAGE_KEYS.WINDOW_GEOMETRY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

const WINDOW_ACTIONS = {
  OPEN: "OPEN",
  START_CLOSE: "START_CLOSE",
  CLOSE: "CLOSE",
  MINIMIZE: "MINIMIZE",
  MAXIMIZE: "MAXIMIZE",
  FOCUS: "FOCUS",
  UPDATE_POSITION: "UPDATE_POSITION",
  UPDATE_SIZE: "UPDATE_SIZE",
  UPDATE_RECT: "UPDATE_RECT",
  RESET_ALL: "RESET_ALL",
};

// Reducer для управления состоянием окон
function windowReducer(state, action) {
  switch (action.type) {
    case WINDOW_ACTIONS.OPEN: {
      const {
        appId,
        appName,
        position,
        desktopWidth = 1280,
        desktopHeight = 800,
      } = action.payload;
      const newClosingApps = new Set(state.closingApps);
      newClosingApps.delete(appId);

      const existing = state.windows.find((w) => w.id === appId);
      if (existing) {
        const newMinimizedApps = new Set(state.minimizedApps);
        newMinimizedApps.delete(appId);
        const newZIndex = state.zCounter + 1;
        return {
          ...state,
          windows: state.windows.map((w) =>
            w.id === appId ? { ...w, zIndex: newZIndex } : w
          ),
          activeWin: appId,
          minimizedApps: newMinimizedApps,
          closingApps: newClosingApps,
          zCounter: newZIndex,
        };
      }

      const savedMap = readSavedGeometry();
      const savedRect = savedMap[appId];
      const basePos = INITIAL_POSITIONS[appId] || { x: 120, y: 74, w: 720, h: 480 };
      const raw = position || (savedRect ? { ...basePos, ...savedRect } : basePos);
      const mins = MIN_WINDOW_SIZES[appId] || { minW: 340, minH: 260 };

      const isCompact = desktopWidth < 768;
      const menuBarH = 30;
      const dockClearance = desktopWidth <= 480 ? 58 : isCompact ? 72 : 92;
      const sideMargin = isCompact ? 8 : 16;

      const maxW = Math.max(260, desktopWidth - sideMargin * 2);
      const maxH = Math.max(260, desktopHeight - menuBarH - dockClearance);

      const isFixedSize = appId === "calculator";
      const minW = Math.min(mins.minW, maxW);
      const minH = Math.min(mins.minH, maxH);
      const width = isFixedSize ? undefined : Math.max(minW, Math.min(raw.w ?? 720, maxW));
      const height = isFixedSize ? undefined : Math.max(minH, Math.min(raw.h ?? 480, maxH));

      const effectiveW = width ?? 260;
      const effectiveH = height ?? 380;

      const x = isCompact
        ? Math.max(sideMargin, Math.round((desktopWidth - effectiveW) / 2))
        : Math.max(8, Math.min(raw.x ?? 80, Math.max(8, desktopWidth - effectiveW - 8)));

      const y = isCompact
        ? menuBarH + 6
        : Math.max(menuBarH + 4, Math.min(raw.y ?? 56, Math.max(menuBarH + 4, desktopHeight - effectiveH - dockClearance)));

      const newZIndex = state.zCounter + 1;

      return {
        ...state,
        windows: [
          ...state.windows,
          {
            id: appId,
            title: appName || appId,
            x,
            y,
            width,
            height,
            minW,
            minH,
            zIndex: newZIndex,
          },
        ],
        openApps: state.openApps.includes(appId) ? state.openApps : [...state.openApps, appId],
        closingApps: newClosingApps,
        activeWin: appId,
        zCounter: newZIndex,
      };
    }

    case WINDOW_ACTIONS.START_CLOSE: {
      const { appId } = action.payload;
      if (!state.windows.some((w) => w.id === appId)) return state;
      const newClosingApps = new Set(state.closingApps);
      newClosingApps.add(appId);

      const remainingVisible = state.windows.filter(
        (w) => w.id !== appId && !newClosingApps.has(w.id) && !state.minimizedApps.has(w.id)
      );
      const nextActive =
        state.activeWin === appId
          ? remainingVisible.sort((a, b) => b.zIndex - a.zIndex)[0]?.id ?? null
          : state.activeWin;

      return {
        ...state,
        closingApps: newClosingApps,
        activeWin: nextActive,
      };
    }

    case WINDOW_ACTIONS.CLOSE: {
      const { appId } = action.payload;
      const newMinimizedApps = new Set(state.minimizedApps);
      newMinimizedApps.delete(appId);
      const newClosingApps = new Set(state.closingApps);
      newClosingApps.delete(appId);

      const remainingVisible = state.windows.filter(
        (w) => w.id !== appId && !newClosingApps.has(w.id) && !newMinimizedApps.has(w.id)
      );
      const nextActive =
        state.activeWin === appId
          ? remainingVisible.sort((a, b) => b.zIndex - a.zIndex)[0]?.id ?? null
          : state.activeWin;

      return {
        ...state,
        windows: state.windows.filter((w) => w.id !== appId),
        openApps: state.openApps.filter((id) => id !== appId),
        minimizedApps: newMinimizedApps,
        closingApps: newClosingApps,
        activeWin: nextActive,
      };
    }

    case WINDOW_ACTIONS.MINIMIZE: {
      const { appId } = action.payload;
      const newMinimizedApps = new Set(state.minimizedApps);
      newMinimizedApps.add(appId);

      const remainingVisible = state.windows.filter(
        (w) => w.id !== appId && !newMinimizedApps.has(w.id) && !state.closingApps.has(w.id)
      );
      const nextActive =
        state.activeWin === appId
          ? remainingVisible.sort((a, b) => b.zIndex - a.zIndex)[0]?.id ?? null
          : state.activeWin;

      return {
        ...state,
        minimizedApps: newMinimizedApps,
        activeWin: nextActive,
      };
    }

    case WINDOW_ACTIONS.MAXIMIZE: {
      const { appId, windowStates, desktopWidth, desktopHeight } = action.payload;
      const win = state.windows.find((w) => w.id === appId);
      if (!win) return state;

      const DOCK_HEIGHT = desktopWidth <= 480 ? 54 : desktopWidth < 768 ? 68 : 80;
      const MENUBAR_HEIGHT = 30;
      const isMaximized = win.x === 0 && win.y === MENUBAR_HEIGHT;

      if (isMaximized) {
        const saved = windowStates[appId];
        if (!saved) return state;

        return {
          ...state,
          windows: state.windows.map((w) =>
            w.id === appId
              ? { ...w, x: saved.x, y: saved.y, width: saved.w, height: saved.h }
              : w
          ),
        };
      } else {
        const newWindowStates = {
          ...windowStates,
          [appId]: { x: win.x, y: win.y, w: win.width, h: win.height },
        };

        return {
          ...state,
          windowStates: newWindowStates,
          windows: state.windows.map((w) =>
            w.id === appId
              ? {
                  ...w,
                  x: 0,
                  y: MENUBAR_HEIGHT,
                  width: desktopWidth,
                  height: Math.max(240, desktopHeight - MENUBAR_HEIGHT - DOCK_HEIGHT),
                }
              : w
          ),
        };
      }
    }

    case WINDOW_ACTIONS.FOCUS: {
      const { appId } = action.payload;
      if (state.activeWin === appId) return state;

      const target = state.windows.find((w) => w.id === appId);
      if (!target || target.zIndex === state.zCounter + 1) return state;

      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === appId ? { ...w, zIndex: state.zCounter + 1 } : w
        ),
        activeWin: appId,
        zCounter: state.zCounter + 1,
      };
    }

    case WINDOW_ACTIONS.UPDATE_POSITION: {
      const { appId, x, y } = action.payload;
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === appId ? { ...w, x, y } : w
        ),
      };
    }

    case WINDOW_ACTIONS.UPDATE_SIZE: {
      const { appId, width, height } = action.payload;
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === appId ? { ...w, width, height } : w
        ),
      };
    }

    case WINDOW_ACTIONS.UPDATE_RECT: {
      const { appId, x, y, width, height } = action.payload;
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === appId
            ? {
                ...w,
                x: x !== undefined ? x : w.x,
                y: y !== undefined ? y : w.y,
                width: width !== undefined ? width : w.width,
                height: height !== undefined ? height : w.height,
              }
            : w
        ),
      };
    }

    case WINDOW_ACTIONS.RESET_ALL: {
      return getInitialState();
    }

    case "BATCH_UPDATE": {
      const { windows } = action.payload;
      return {
        ...state,
        windows,
      };
    }

    default:
      return state;
  }
}

function getInitialState() {
  return {
    windows: [],
    openApps: [],
    activeWin: null,
    minimizedApps: Object.freeze(new Set()),
    closingApps: Object.freeze(new Set()),
    windowStates: {},
    zCounter: 100,
  };
}

export function WindowManagerProvider({ children }) {
  const [state, dispatch] = useReducer(windowReducer, null, getInitialState);
  const { desktopWidth, desktopHeight, prefersReducedMotion } = useDesktopViewport();
  const { accessibility, recordRecentApp, setupCompleted } = useSystemPreferences();
  const effectiveReducedMotion = Boolean(prefersReducedMotion || accessibility?.reduceMotion);

  useEffect(() => {
    if (!setupCompleted) {
      dispatch({ type: WINDOW_ACTIONS.RESET_ALL });
    }
  }, [setupCompleted]);

  const focusTimeoutRef = useRef(null);
  const closeTimersRef = useRef(new Map());
  const windowsRef = useRef(state.windows);
  const activeWinRef = useRef(state.activeWin);
  const openAppsRef = useRef(state.openApps);
  const minimizedAppsRef = useRef(state.minimizedApps);
  const desktopSizeRef = useRef({ desktopWidth, desktopHeight });
  const reducedMotionRef = useRef(effectiveReducedMotion);

  windowsRef.current = state.windows;
  activeWinRef.current = state.activeWin;
  openAppsRef.current = state.openApps;
  minimizedAppsRef.current = state.minimizedApps;
  desktopSizeRef.current = { desktopWidth, desktopHeight };
  reducedMotionRef.current = effectiveReducedMotion;

  useEffect(() => {
    const timers = closeTimersRef.current;
    return () => {
      if (focusTimeoutRef.current) cancelAnimationFrame(focusTimeoutRef.current);
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const focusWindow = useCallback((appId) => {
    if (!appId || activeWinRef.current === appId) return;
    if (focusTimeoutRef.current) {
      cancelAnimationFrame(focusTimeoutRef.current);
      focusTimeoutRef.current = null;
    }
    activeWinRef.current = appId;
    dispatch({ type: WINDOW_ACTIONS.FOCUS, payload: { appId } });
  }, []);

  const openApp = useCallback(
    (appId, appName) => {
      const pendingClose = closeTimersRef.current.get(appId);
      if (pendingClose) {
        clearTimeout(pendingClose);
        closeTimersRef.current.delete(appId);
      }

      const wasOpen = openAppsRef.current.includes(appId);
      const wasMinimized =
        minimizedAppsRef.current instanceof Set
          ? minimizedAppsRef.current.has(appId)
          : Boolean(minimizedAppsRef.current?.includes?.(appId));

      if (!wasOpen) {
        soundEngine.playAppOpen();
      } else if (wasMinimized) {
        soundEngine.playUnlock();
      }

      recordRecentApp?.(appId);

      dispatch({
        type: WINDOW_ACTIONS.OPEN,
        payload: {
          appId,
          appName,
          desktopWidth: desktopSizeRef.current.desktopWidth,
          desktopHeight: desktopSizeRef.current.desktopHeight,
        },
      });

      focusWindow(appId);
    },
    [focusWindow, recordRecentApp]
  );

  const closeWindow = useCallback((appId) => {
    if (!appId) return;
    soundEngine.playAppClose();
    const existingTimer = closeTimersRef.current.get(appId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      closeTimersRef.current.delete(appId);
    }

    if (reducedMotionRef.current) {
      dispatch({ type: WINDOW_ACTIONS.CLOSE, payload: { appId } });
      return;
    }

    dispatch({ type: WINDOW_ACTIONS.START_CLOSE, payload: { appId } });
    const timerId = setTimeout(() => {
      closeTimersRef.current.delete(appId);
      dispatch({ type: WINDOW_ACTIONS.CLOSE, payload: { appId } });
    }, WINDOW_CLOSE_DURATION);

    closeTimersRef.current.set(appId, timerId);
  }, []);

  const minimizeWindow = useCallback((appId) => {
    if (!appId) return;
    soundEngine.playMinimize();
    dispatch({ type: WINDOW_ACTIONS.MINIMIZE, payload: { appId } });
  }, []);

  const minimizeAll = useCallback(() => {
    openAppsRef.current.forEach((id) => {
      const isMin =
        minimizedAppsRef.current instanceof Set
          ? minimizedAppsRef.current.has(id)
          : Boolean(minimizedAppsRef.current?.includes?.(id));
      if (!isMin) {
        dispatch({ type: WINDOW_ACTIONS.MINIMIZE, payload: { appId: id } });
      }
    });
    soundEngine.playMinimize();
  }, []);

  const bringAllToFront = useCallback(() => {
    openAppsRef.current.forEach((id) => {
      const isMin =
        minimizedAppsRef.current instanceof Set
          ? minimizedAppsRef.current.has(id)
          : Boolean(minimizedAppsRef.current?.includes?.(id));
      if (isMin) {
        dispatch({
          type: WINDOW_ACTIONS.OPEN,
          payload: {
            appId: id,
            desktopWidth: desktopSizeRef.current.desktopWidth,
            desktopHeight: desktopSizeRef.current.desktopHeight,
          },
        });
      }
    });
    soundEngine.playClick();
  }, []);

  const windowStatesRef = useRef(state.windowStates);
  useLayoutEffect(() => {
    windowStatesRef.current = state.windowStates;
  }, [state.windowStates]);

  const maximizeWindow = useCallback((appId) => {
    if (!appId) return;
    soundEngine.playClick();
    dispatch({
      type: WINDOW_ACTIONS.MAXIMIZE,
      payload: {
        appId,
        windowStates: windowStatesRef.current,
        desktopWidth: desktopSizeRef.current.desktopWidth,
        desktopHeight: desktopSizeRef.current.desktopHeight,
      },
    });
  }, []);

  const updateWindowPosition = useCallback((appId, x, y) => {
    dispatch({ type: WINDOW_ACTIONS.UPDATE_POSITION, payload: { appId, x, y } });
    const win = windowsRef.current.find((w) => w.id === appId);
    if (win) {
      saveAppGeometry(appId, { x, y, w: win.width, h: win.height });
    }
  }, []);

  const updateWindowSize = useCallback((appId, width, height) => {
    dispatch({ type: WINDOW_ACTIONS.UPDATE_SIZE, payload: { appId, width, height } });
    const win = windowsRef.current.find((w) => w.id === appId);
    if (win) {
      saveAppGeometry(appId, { x: win.x, y: win.y, w: width, h: height });
    }
  }, []);

  const updateWindowRect = useCallback((appId, rect) => {
    dispatch({ type: WINDOW_ACTIONS.UPDATE_RECT, payload: { appId, ...rect } });
    saveAppGeometry(appId, {
      x: rect.x,
      y: rect.y,
      w: rect.width,
      h: rect.height,
    });
  }, []);

  const value = useMemo(
    () => ({
      windows: state.windows,
      openApps: state.openApps,
      activeWin: state.activeWin,
      minimizedApps: state.minimizedApps,
      closingApps: state.closingApps,
      windowStates: state.windowStates,
      openApp,
      closeWindow,
      minimizeWindow,
      minimizeAll,
      bringAllToFront,
      maximizeWindow,
      focusWindow,
      updateWindowPosition,
      updateWindowSize,
      updateWindowRect,
      setActiveWin: (id) => dispatch({ type: WINDOW_ACTIONS.FOCUS, payload: { appId: id } }),
      setWindows: (updater) => {
        if (typeof updater === "function") {
          const newWindows = updater(state.windows);
          dispatch({
            type: "BATCH_UPDATE",
            payload: { windows: newWindows },
          });
        }
      },
    }),
    [
      state.windows,
      state.openApps,
      state.activeWin,
      state.minimizedApps,
      state.closingApps,
      state.windowStates,
      openApp,
      closeWindow,
      minimizeWindow,
      minimizeAll,
      bringAllToFront,
      maximizeWindow,
      focusWindow,
      updateWindowPosition,
      updateWindowSize,
      updateWindowRect,
    ]
  );

  return (
    <WindowManagerContext.Provider value={value}>
      {children}
    </WindowManagerContext.Provider>
  );
}

export const useWindowManager = () => {
  const context = useContext(WindowManagerContext);
  if (!context) {
    throw new Error("useWindowManager must be used within WindowManagerProvider");
  }
  return context;
};
