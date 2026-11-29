import React, { useContext, useState, useCallback, useMemo, useEffect, memo } from "react";
import { WindowContext } from "@/windows";
import { useSystemPreferences } from "@/core/providers";
import {
  FiArrowLeft,
  FiArrowRight,
  FiRefreshCw,
  FiShare2,
  FiPlus,
  FiSearch,
  FiBookmark,
  FiTrash2,
  FiCheck,
  FiBookOpen,
} from "react-icons/fi";
import { HiOutlineLockClosed, HiOutlineShieldCheck } from "react-icons/hi";
import { TbLayoutSidebarLeftExpand } from "react-icons/tb";
import { BsSliders2 } from "react-icons/bs";

import safariBg from "@/assets/images/Safari_Wallpapers/Safari_Background.webp";
import {
  AboutPage,
  HackintoshPage,
  CatsPage,
  SurprisePage,
  AppleShowcasePage,
  OfflineSearchPage,
} from "./Local_Pages/LocalPages";
import { MemoryGame } from "./Local_Pages/MemoryGame";

const AppleFavicon = memo(() => (
  <svg viewBox="0 0 60 60" width="30" height="30" fill="#1d1d1f">
    <path d="M42.56 46.5c-1.93 2.87-3.97 5.67-7.05 5.73-3.1.07-4.1-1.84-7.61-1.84-3.55 0-4.63 1.79-7.57 1.91-3.03.11-5.33-3.06-7.27-5.87C9.83 39.37 6.86 28.84 10.87 21.7c2.01-3.52 5.63-5.74 9.54-5.81 2.97-.05 5.78 2.01 7.62 2.01 1.8 0 5.23-2.48 8.82-2.1 1.5.06 5.71.6 8.42 4.58-.2.14-5.02 2.97-4.97 8.83.06 6.99 6.14 9.32 6.2 9.35-.06.16-.98 3.34-3.2 6.54M30.15 8.1c1.7-1.92 4.49-3.38 6.81-3.47.3 2.7-.78 5.44-2.4 7.38-1.6 1.97-4.24 3.5-6.83 3.29-.35-2.65.96-5.43 2.42-7.2" />
  </svg>
));

const YandexFavicon = memo(() => (
  <svg viewBox="0 0 60 60" width="28" height="28" fill="white">
    <text x="12" y="44" fontFamily="Georgia,serif" fontSize="44" fontWeight="700">
      Y
    </text>
  </svg>
));

const BingFavicon = memo(() => (
  <svg viewBox="0 0 60 60" width="28" height="28" fill="white">
    <text x="10" y="46" fontFamily="Segoe UI,sans-serif" fontSize="46" fontWeight="700">
      B
    </text>
  </svg>
));

const GoogleFavicon = memo(() => (
  <svg viewBox="0 0 60 60" width="30" height="30">
    <text x="6" y="46" fontFamily="Product Sans,sans-serif" fontSize="46" fontWeight="700" fill="#4285f4">
      G
    </text>
    <circle cx="44" cy="35" r="4" fill="#34a853" />
    <circle cx="44" cy="22" r="4" fill="#ea4335" />
    <circle cx="33" cy="16" r="4" fill="#fbbc05" />
  </svg>
));

const TahoeFavicon = memo(() => (
  <svg viewBox="0 0 60 60" width="28" height="28" fill="none">
    <circle cx="30" cy="30" r="22" stroke="white" strokeWidth="3.5" />
    <polygon points="30,14 35,30 30,46 25,30" fill="white" />
  </svg>
));

const FAVORITES = [
  { title: "Apple", icon: AppleFavicon, bg: "#fff", url: "apple" },
  { title: "Web Search", icon: GoogleFavicon, bg: "#fff", url: "search" },
  { title: "Tahoe Guide", icon: BingFavicon, bg: "#008373", url: "hackintosh" },
  { title: "Cat Gallery", icon: YandexFavicon, bg: "#FC3F1D", url: "cats" },
  { title: "About Tahoe", icon: TahoeFavicon, bg: "#0a84ff", url: "about" },
];

const LOCAL_COMMANDS = new Set(["about", "hackintosh", "cats", "surprise", "games", "apple", "search"]);
const START_PREFS_KEY = "macweb_safari_prefs_v1";

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const Tab = memo(({ tab, isActive, onSelect, onClose, isOnlyTab }) => (
  <div className={`sf__tab ${isActive ? "active" : ""}`} onClick={() => onSelect(tab.id)}>
    <span className="sf__tab-title">{tab.title}</span>
    {!isOnlyTab && (
      <button className="sf__tab-close" onClick={(e) => onClose(tab.id, e)} title="Close">
        ×
      </button>
    )}
  </div>
));

const TabsBar = memo(({ tabs, activeTabId, onSelectTab, onCloseTab }) => (
  <div className="sf__tabs-bar">
    {tabs.map((tab) => (
      <Tab
        key={tab.id}
        tab={tab}
        isActive={tab.id === activeTabId}
        onSelect={onSelectTab}
        onClose={onCloseTab}
        isOnlyTab={tabs.length === 1}
      />
    ))}
    <button className="sf__new-tab-btn" onClick={() => onSelectTab(null)} title="New Tab">
      <FiPlus size={14} />
    </button>
  </div>
));

const StartPage = memo(({ bookmarks, startPrefs, onNavigate }) => (
  <div className="sf__start">
    <div className="sf__start-inner">
      {startPrefs.showFavorites !== false && (
        <section className="sf__section">
          <h3 className="sf__section-title">Favorites</h3>
          <div className="sf__favs">
            {FAVORITES.map((f, i) => {
              const IconComponent = f.icon;
              return (
                <button key={i} className="sf__fav" onClick={() => onNavigate(f.url)}>
                  <span className="sf__fav-icon" style={{ background: f.bg }}>
                    <IconComponent />
                  </span>
                  <span className="sf__fav-label">{f.title}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {startPrefs.showBookmarks !== false && bookmarks.length > 0 && (
        <section className="sf__section">
          <h3 className="sf__section-title">Bookmarks</h3>
          <div className="sf__bookmarks">
            {bookmarks.map((b, i) => (
              <button key={i} className="sf__bookmark-btn" onClick={() => onNavigate(b.url)}>
                {b.title}
              </button>
            ))}
          </div>
        </section>
      )}

      {startPrefs.showPrivacyReport !== false && (
        <section className="sf__section">
          <h3 className="sf__section-title">Privacy Report</h3>
          <div className="sf__privacy-card">
            <span className="sf__privacy-icon">
              <HiOutlineShieldCheck size={20} />
            </span>
            <p className="sf__privacy-text">
              Safari has not encountered any trackers in the last seven days. Safari hides your IP
              address from known trackers.
            </p>
          </div>
        </section>
      )}

      {startPrefs.showLocalApps !== false && (
        <section className="sf__section">
          <h3 className="sf__section-title">Quick Pages</h3>
          <div className="sf__iphone-grid">
            {[
              { label: "About This Mac", target: "about" },
              { label: "Tahoe Overview", target: "hackintosh" },
              { label: "Cat Gallery", target: "cats" },
              { label: "Memory Match", target: "games" },
            ].map((item) => (
              <button
                key={item.target}
                className="sf__iphone-tab"
                onClick={() => onNavigate(item.target)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>
      )}

      <button className="sf__surprise-btn" onClick={() => onNavigate("surprise")}>
        Surprise Me!
      </button>
    </div>
  </div>
));

const WebPageView = memo(({ url, onGoHome, onSaveAsWebApp }) => {
  const [reloadKey, setReloadKey] = useState(0);
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
          padding: "0.4rem 0.75rem",
          background: "rgba(28, 28, 34, 0.88)",
          color: "#f5f5f7",
          fontSize: "0.74rem",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          flexWrap: "wrap",
        }}
      >
        <span style={{ opacity: 0.82 }}>
          If a site blocks embedded frames (X-Frame-Options/CSP), open it in a browser tab.
        </span>
        <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            style={{
              padding: "0.22rem 0.55rem",
              borderRadius: "0.4rem",
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(255,255,255,0.08)",
              color: "#fff",
              fontSize: "0.72rem",
              cursor: "pointer",
            }}
          >
            Reload Frame
          </button>
          {onSaveAsWebApp && (
            <button
              type="button"
              onClick={() => onSaveAsWebApp(url)}
              style={{
                padding: "0.22rem 0.55rem",
                borderRadius: "0.4rem",
                border: "none",
                background: "#0a84ff",
                color: "#fff",
                fontSize: "0.72rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              + Save as Web App
            </button>
          )}
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: "0.22rem 0.55rem",
              borderRadius: "0.4rem",
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(255,255,255,0.12)",
              color: "#fff",
              fontSize: "0.72rem",
              textDecoration: "none",
            }}
          >
            Open External ↗
          </a>
          <button
            type="button"
            onClick={onGoHome}
            style={{
              padding: "0.22rem 0.55rem",
              borderRadius: "0.4rem",
              border: "1px solid rgba(255,255,255,0.2)",
              background: "transparent",
              color: "#fff",
              fontSize: "0.72rem",
              cursor: "pointer",
            }}
          >
            Home
          </button>
        </div>
      </div>
      <iframe
        key={`${url}-${reloadKey}`}
        title={`Safari view for ${url}`}
        src={url}
        sandbox="allow-scripts allow-forms allow-modals allow-popups"
        style={{
          flex: 1,
          width: "100%",
          minHeight: "16rem",
          border: "none",
          background: "#fff",
        }}
      />
    </div>
  );
});

const BlockedPage = memo(({ url, onGoHome }) => (
  <div className="sf__blocked">
    <div className="sf__blocked-icon" aria-hidden="true">
      <svg viewBox="0 0 64 64" width="54" height="54" fill="none">
        <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.65" />
        <polygon points="32,14 38,32 32,50 26,32" fill="#0a84ff" />
        <circle cx="32" cy="32" r="3" fill="#fff" />
      </svg>
    </div>
    <h2>Safari Can't Open the Page</h2>
    <p>
      Safari can't open <strong>"{url}"</strong> because it is not a valid local command or web
      URL.
    </p>
    <button className="sf__blocked-back" onClick={onGoHome}>
      Go to Start Page
    </button>
  </div>
));

function PageRenderer({ command, onNavigate }) {
  if (command.startsWith("search:")) {
    return <OfflineSearchPage initialQuery={command.slice(7)} onNavigate={onNavigate} />;
  }
  switch (command) {
    case "about":
      return <AboutPage />;
    case "hackintosh":
      return <HackintoshPage />;
    case "cats":
      return <CatsPage />;
    case "surprise":
      return <SurprisePage onNavigate={onNavigate} />;
    case "games":
      return <MemoryGame />;
    case "apple":
      return <AppleShowcasePage onNavigate={onNavigate} />;
    case "search":
      return <OfflineSearchPage initialQuery="" onNavigate={onNavigate} />;
    default:
      return <BlockedPage url={command} onGoHome={() => onNavigate("")} />;
  }
}

function resolveNavigationEntry(rawTarget) {
  const cleanTarget = (rawTarget || "").toLowerCase().trim();
  if (!cleanTarget) return { url: "", title: "Start Page", isStart: true };
  if (LOCAL_COMMANDS.has(cleanTarget)) {
    return {
      url: cleanTarget,
      title:
        cleanTarget === "apple"
          ? "Apple — macOS Tahoe"
          : cleanTarget === "search"
            ? "Web Search"
            : cleanTarget.charAt(0).toUpperCase() + cleanTarget.slice(1),
      isStart: false,
    };
  }
  if (cleanTarget.startsWith("search:")) {
    const q = rawTarget.trim().slice(7).trim();
    return {
      url: `search:${q}`,
      title: q ? `Search: ${q}` : "Web Search",
      isStart: false,
    };
  }
  const trimmed = rawTarget.trim();
  if (/^https?:\/\//i.test(trimmed) || (trimmed.includes(".") && !trimmed.includes(" "))) {
    const url = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    return {
      url,
      title: url.replace(/^https?:\/\//, "").split("/")[0],
      isStart: false,
    };
  }
  return {
    url: `search:${trimmed}`,
    title: `Search: ${trimmed}`,
    isStart: false,
  };
}

export function SafariContent({ onClose: onCloseProp, onMinimize: onMinimizeProp, onZoom: onZoomProp, onSaveAsWebApp }) {
  const winCtx = useContext(WindowContext);
  const onTitleMouseDown = winCtx.onTitleMouseDown;
  const onClose = onCloseProp || winCtx.onClose;
  const onMinimize = onMinimizeProp || winCtx.onMinimize;
  const onZoom = onZoomProp || winCtx.onZoom;
  const { pushNotification } = useSystemPreferences();

  const [tabs, setTabs] = useState(() => [
    {
      id: 1,
      title: "Start Page",
      url: "",
      isStart: true,
      history: [""],
      historyIdx: 0,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarTab, setSidebarTab] = useState("bookmarks");
  const [viewSettingsOpen, setViewSettingsOpen] = useState(false);
  const [sharedCopied, setSharedCopied] = useState(false);

  const [bookmarks, setBookmarks] = useState(() => safeReadJson("safari_bookmarks", []));
  const [readingList, setReadingList] = useState(() =>
    safeReadJson("safari_reading_list", [
      { title: "About This Mac", url: "about" },
      { title: "Memory Match", url: "games" },
    ])
  );
  const [startPrefs, setStartPrefs] = useState(() =>
    safeReadJson(START_PREFS_KEY, {
      showFavorites: true,
      showBookmarks: true,
      showPrivacyReport: true,
      showLocalApps: true,
    })
  );

  useEffect(() => {
    try {
      localStorage.setItem("safari_bookmarks", JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem("safari_reading_list", JSON.stringify(readingList));
    } catch {
      // ignore
    }
  }, [readingList]);

  useEffect(() => {
    try {
      localStorage.setItem(START_PREFS_KEY, JSON.stringify(startPrefs));
    } catch {
      // ignore
    }
  }, [startPrefs]);

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) || tabs[0],
    [tabs, activeTabId]
  );

  const addTab = useCallback((url = "", title = "Start Page") => {
    const entry = resolveNavigationEntry(url);
    const newTab = {
      id: Date.now(),
      title: url ? entry.title : title,
      url: entry.url,
      isStart: entry.isStart,
      history: [entry.url],
      historyIdx: 0,
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
  }, []);

  const closeTab = useCallback(
    (id, e) => {
      e?.stopPropagation();
      if (tabs.length === 1) return;
      setTabs((prev) => {
        const newTabs = prev.filter((t) => t.id !== id);
        if (activeTabId === id) setActiveTabId(newTabs[0].id);
        return newTabs;
      });
    },
    [tabs.length, activeTabId]
  );

  const updateTab = useCallback((id, updates) => {
    setTabs((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  }, []);

  const navigate = useCallback(
    (target) => {
      const trimmed = (target || "").trim();
      if (!trimmed) {
        updateTab(activeTab.id, {
          url: "",
          title: "Start Page",
          isStart: true,
          history: [...activeTab.history.slice(0, activeTab.historyIdx + 1), ""],
          historyIdx: activeTab.historyIdx + 1,
        });
        return;
      }
      const resolved = resolveNavigationEntry(trimmed);
      const nextHistory = [...activeTab.history.slice(0, activeTab.historyIdx + 1), resolved.url];
      updateTab(activeTab.id, {
        ...resolved,
        history: nextHistory,
        historyIdx: nextHistory.length - 1,
      });
      setViewSettingsOpen(false);
    },
    [activeTab, updateTab]
  );

  const canGoBack = activeTab.historyIdx > 0;
  const canGoForward = activeTab.historyIdx < activeTab.history.length - 1;

  const goBack = useCallback(() => {
    if (!canGoBack) return;
    const prevIdx = activeTab.historyIdx - 1;
    const resolved = resolveNavigationEntry(activeTab.history[prevIdx]);
    updateTab(activeTab.id, { ...resolved, historyIdx: prevIdx });
  }, [canGoBack, activeTab, updateTab]);

  const goForward = useCallback(() => {
    if (!canGoForward) return;
    const nextIdx = activeTab.historyIdx + 1;
    const resolved = resolveNavigationEntry(activeTab.history[nextIdx]);
    updateTab(activeTab.id, { ...resolved, historyIdx: nextIdx });
  }, [canGoForward, activeTab, updateTab]);

  const goHome = useCallback(() => {
    navigate("");
  }, [navigate]);

  const handleKey = useCallback(
    (e) => {
      if (e.key === "Enter") navigate(activeTab.url || "");
    },
    [activeTab.url, navigate]
  );

  const handleRefresh = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 450);
  }, []);

  const isBookmarked = useMemo(
    () => !activeTab.isStart && bookmarks.some((b) => b.url === activeTab.url),
    [activeTab.isStart, activeTab.url, bookmarks]
  );

  const toggleBookmark = useCallback(() => {
    if (!activeTab.url || activeTab.isStart) return;
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.url === activeTab.url);
      if (exists) return prev.filter((b) => b.url !== activeTab.url);
      return [...prev, { title: activeTab.title, url: activeTab.url }];
    });
  }, [activeTab.title, activeTab.url, activeTab.isStart]);

  const removeBookmark = useCallback((url) => {
    setBookmarks((prev) => prev.filter((b) => b.url !== url));
  }, []);

  const addToReadingList = useCallback(() => {
    if (!activeTab.url || activeTab.isStart) return;
    setReadingList((prev) => {
      if (prev.some((r) => r.url === activeTab.url)) return prev;
      return [{ title: activeTab.title, url: activeTab.url }, ...prev];
    });
    setViewSettingsOpen(false);
    pushNotification({
      app: "Safari",
      title: "Added to Reading List",
      body: activeTab.title,
    });
  }, [activeTab.title, activeTab.url, activeTab.isStart, pushNotification]);

  const removeFromReadingList = useCallback((url) => {
    setReadingList((prev) => prev.filter((r) => r.url !== url));
  }, []);

  const handleShare = useCallback(async () => {
    const shareTarget = activeTab.isStart ? "macOS Tahoe Safari" : activeTab.url;
    try {
      await navigator.clipboard?.writeText(shareTarget);
    } catch {
      // ignore clipboard errors
    }
    setSharedCopied(true);
    setTimeout(() => setSharedCopied(false), 1800);
    pushNotification({
      app: "Safari",
      title: "Link Copied",
      body: shareTarget,
    });
  }, [activeTab.isStart, activeTab.url, pushNotification]);

  const handleSelectTab = useCallback(
    (tabId) => {
      if (tabId === null) addTab();
      else setActiveTabId(tabId);
    },
    [addTab]
  );

  const renderContent = useMemo(() => {
    if (activeTab.isStart) {
      return (
        <StartPage bookmarks={bookmarks} startPrefs={startPrefs} onNavigate={navigate} />
      );
    }
    const lowerUrl = activeTab.url?.toLowerCase() || "";
    const isLocal = LOCAL_COMMANDS.has(lowerUrl) || lowerUrl.startsWith("search:");
    if (isLocal) return <PageRenderer command={lowerUrl} onNavigate={navigate} />;
    if (/^https?:\/\//i.test(activeTab.url || "")) {
      return (
        <WebPageView url={activeTab.url} onGoHome={goHome} onSaveAsWebApp={onSaveAsWebApp} />
      );
    }
    return <BlockedPage url={activeTab.url} onGoHome={goHome} />;
  }, [activeTab.isStart, activeTab.url, bookmarks, startPrefs, navigate, goHome, onSaveAsWebApp]);

  return (
    <div className="sf" style={{ backgroundImage: `url(${safariBg})` }}>
      <div className="sf__bg-overlay" />

      <div className="sf__toolbar">
        <div
          className="sf__toolbar-top"
          onMouseDown={(e) =>
            !e.target.closest(
              ".sf__tl, .sf__icon-btn, .sf__nav-btn, .sf__address-input, .sf__refresh-btn, .sf__popover"
            ) && onTitleMouseDown(e)
          }
          onTouchStart={(e) =>
            !e.target.closest(
              ".sf__tl, .sf__icon-btn, .sf__nav-btn, .sf__address-input, .sf__refresh-btn, .sf__popover"
            ) && onTitleMouseDown(e)
          }
        >
          <div className="sf__toolbar-left">
            <div className="sf__tl-group">
              <button className="sf__tl sf__tl--close" onClick={onClose} title="Close" />
              <button className="sf__tl sf__tl--minimize" onClick={onMinimize} title="Minimize" />
              <button className="sf__tl sf__tl--zoom" onClick={onZoom} title="Zoom" />
            </div>
            <button
              className={`sf__icon-btn${sidebarOpen ? " is-active" : ""}`}
              onClick={() => setSidebarOpen((v) => !v)}
              title="Toggle Sidebar"
            >
              <TbLayoutSidebarLeftExpand size={16} />
            </button>
          </div>

          <div className="sf__toolbar-center">
            <div className="sf__nav-buttons">
              <button
                className={`sf__nav-btn${canGoBack ? "" : " sf__nav-btn--disabled"}`}
                onClick={goBack}
                disabled={!canGoBack}
                title="Back"
              >
                <FiArrowLeft size={13} />
              </button>
              <button
                className={`sf__nav-btn${canGoForward ? "" : " sf__nav-btn--disabled"}`}
                onClick={goForward}
                disabled={!canGoForward}
                title="Forward"
              >
                <FiArrowRight size={13} />
              </button>
            </div>

            <div className="sf__address">
              {activeTab.isStart ? (
                <FiSearch size={12} className="sf__address-icon" />
              ) : (
                <HiOutlineLockClosed
                  size={12}
                  className="sf__address-icon sf__address-icon--lock"
                />
              )}
              <input
                className="sf__address-input"
                placeholder="Search or enter website name"
                value={activeTab.url || ""}
                onChange={(e) => updateTab(activeTab.id, { url: e.target.value })}
                onKeyDown={handleKey}
                onFocus={(e) => e.target.select()}
                spellCheck={false}
              />
              <button className="sf__refresh-btn" onClick={handleRefresh} title="Reload">
                <FiRefreshCw size={11} className={isLoading ? "sf--spin" : ""} />
              </button>
            </div>
          </div>

          <div className="sf__toolbar-right" style={{ position: "relative" }}>
            <button className="sf__icon-btn" onClick={handleShare} title="Share / Copy URL">
              {sharedCopied ? <FiCheck size={14} style={{ color: "#34c759" }} /> : <FiShare2 size={14} />}
            </button>
            <button
              className={`sf__icon-btn${isBookmarked ? " is-active" : ""}`}
              onClick={toggleBookmark}
              title={isBookmarked ? "Remove Bookmark" : "Add Bookmark"}
            >
              <FiBookmark size={14} fill={isBookmarked ? "currentColor" : "none"} />
            </button>
            <button
              className={`sf__icon-btn${viewSettingsOpen ? " is-active" : ""}`}
              onClick={() => setViewSettingsOpen((v) => !v)}
              title="Page & Start Page Settings"
            >
              <BsSliders2 size={14} />
            </button>

            {viewSettingsOpen && (
              <div className="sf__popover">
                <div className="sf__popover-title">Start Page & Page Actions</div>
                {[
                  { key: "showFavorites", label: "Show Favorites" },
                  { key: "showBookmarks", label: "Show Bookmarks" },
                  { key: "showPrivacyReport", label: "Show Privacy Report" },
                  { key: "showLocalApps", label: "Show Quick Pages" },
                ].map((opt) => (
                  <label key={opt.key} className="sf__popover-row">
                    <input
                      type="checkbox"
                      checked={startPrefs[opt.key] !== false}
                      onChange={() =>
                        setStartPrefs((prev) => ({ ...prev, [opt.key]: prev[opt.key] === false }))
                      }
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
                {!activeTab.isStart && (
                  <button type="button" className="sf__popover-btn" onClick={addToReadingList}>
                    <FiBookOpen size={12} /> Add to Reading List
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <TabsBar
          tabs={tabs}
          activeTabId={activeTabId}
          onSelectTab={handleSelectTab}
          onCloseTab={closeTab}
        />
      </div>

      <div className="sf__workspace">
        {sidebarOpen && (
          <aside className="sf__sidebar">
            <div className="sf__sidebar-tabs">
              <button
                type="button"
                className={sidebarTab === "bookmarks" ? "is-active" : ""}
                onClick={() => setSidebarTab("bookmarks")}
              >
                Bookmarks
              </button>
              <button
                type="button"
                className={sidebarTab === "reading" ? "is-active" : ""}
                onClick={() => setSidebarTab("reading")}
              >
                Reading List
              </button>
            </div>
            <div className="sf__sidebar-list">
              {(sidebarTab === "bookmarks" ? bookmarks : readingList).length === 0 ? (
                <div className="sf__sidebar-empty">
                  {sidebarTab === "bookmarks" ? "No bookmarks yet." : "Reading List is empty."}
                </div>
              ) : (
                (sidebarTab === "bookmarks" ? bookmarks : readingList).map((item) => (
                  <div key={item.url} className="sf__sidebar-row">
                    <button
                      type="button"
                      className="sf__sidebar-link"
                      onClick={() => navigate(item.url)}
                    >
                      {item.title}
                    </button>
                    <button
                      type="button"
                      className="sf__sidebar-del"
                      onClick={() =>
                        sidebarTab === "bookmarks"
                          ? removeBookmark(item.url)
                          : removeFromReadingList(item.url)
                      }
                      title="Remove"
                    >
                      <FiTrash2 size={12} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </aside>
        )}
        <div className="sf__body">{renderContent}</div>
      </div>
    </div>
  );
}