import React, { useState, useContext, useMemo, useCallback, useEffect, memo } from "react";
import { WindowContext } from "@/windows";
import { useSystemPreferences, useDesktopViewport } from "@/core/providers";
import { MENU_SECTIONS, PANELS } from "./SettingsContent/constants.jsx";
import { SettingsSidebar } from "./SettingsContent/components";
import { TrafficLights } from "./SettingsContent/components/TrafficLights";
import { AboutPanel } from "./SettingsContent/panels/AboutPanel";
import { WallpaperPanel } from "./SettingsContent/panels/WallpaperPanel";
import { soundEngine } from "@/core/audio/soundEngine";

const SettingsContent = memo(function SettingsContent({ currentWallpaper, onWallpaperChange }) {
  const {
    desktopWallpaper,
    setDesktopWallpaper,
    settingsInitialTab,
    setSettingsInitialTab,
    t,
  } = useSystemPreferences();
  const { desktopWidth } = useDesktopViewport();
  const isCompact = desktopWidth < 560;

  const [activeTab, setActiveTab] = useState("general");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  const { onClose, onMinimize, onZoom, onTitleMouseDown } = useContext(WindowContext);

  useEffect(() => {
    if (settingsInitialTab) {
      setActiveTab(settingsInitialTab);
      setMobileShowDetail(true);
      setSettingsInitialTab(null);
    }
  }, [settingsInitialTab, setSettingsInitialTab]);

  const filteredSections = useMemo(
    () =>
      MENU_SECTIONS.map((section) => ({
        ...section,
        items: section.items
          .map((item) => ({
            ...item,
            localizedLabel: t(`settings.${item.id}`, item.label),
          }))
          .filter((item) => {
            const q = searchQuery.toLowerCase();
            return (
              item.label.toLowerCase().includes(q) ||
              item.localizedLabel.toLowerCase().includes(q)
            );
          }),
      })).filter((section) => section.items.length > 0),
    [searchQuery, t]
  );

  const handleTabClick = useCallback((id) => {
    soundEngine.playClick();
    setActiveTab(id);
    setMobileShowDetail(true);
  }, []);

  const handleWallpaperChange = useCallback(
    (wp) => {
      setDesktopWallpaper(wp);
      onWallpaperChange?.(wp);
    },
    [onWallpaperChange, setDesktopWallpaper]
  );

  const activeLabel = useMemo(() => {
    if (activeTab === "about") return t("settings.about", "About This Mac");
    if (activeTab === "appleid") return "Apple Account";
    for (const sec of MENU_SECTIONS) {
      const found = sec.items.find((i) => i.id === activeTab);
      if (found) return t(`settings.${found.id}`, found.label);
    }
    return t("settings.title", "System Settings");
  }, [activeTab, t]);

  const tabContent = useMemo(() => {
    if (activeTab === "wallpaper") {
      return (
        <WallpaperPanel
          currentWallpaper={currentWallpaper || desktopWallpaper?.id}
          onWallpaperChange={handleWallpaperChange}
        />
      );
    }
    if (activeTab === "about") {
      return <AboutPanel onNavigateTab={handleTabClick} />;
    }
    const PanelComponent = PANELS[activeTab];
    return PanelComponent ? <PanelComponent onNavigateTab={handleTabClick} /> : null;
  }, [activeTab, currentWallpaper, desktopWallpaper?.id, handleWallpaperChange, handleTabClick]);

  return (
    <div
      className={`settings-container${
        isCompact ? (mobileShowDetail ? " is-mobile-detail" : " is-mobile-list") : ""
      }`}
    >
      <SettingsSidebar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeTab={activeTab}
        onTabClick={handleTabClick}
        filteredSections={filteredSections}
      />

      <div className="settings-content" role="tabpanel">
        {isCompact && (
          <div
            className="settings-mobile-bar"
            onMouseDown={(e) => {
              if (!e.target.closest("button")) onTitleMouseDown(e);
            }}
            onTouchStart={(e) => {
              if (!e.target.closest("button")) onTitleMouseDown(e);
            }}
          >
            <TrafficLights onClose={onClose} onMinimize={onMinimize} onZoom={onZoom} />
            <button
              type="button"
              className="settings-mobile-back"
              onClick={() => {
                soundEngine.playClick();
                setMobileShowDetail(false);
              }}
            >
              ‹ Settings
            </button>
            <span className="settings-mobile-title">{activeLabel}</span>
          </div>
        )}
        {tabContent}
      </div>
    </div>
  );
});

export default SettingsContent;