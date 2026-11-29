import React, { useState, useEffect, useRef, useMemo, memo } from "react";
import { FiSearch, FiMoon } from "react-icons/fi";
import { AppleIcon } from "@/ui";
import { APPS } from "@/core/constants/apps";
import { useTheme, useSystemPreferences, useWindowManager } from "@/core/providers";

import { MenuBarClock } from "./MenuBar/MenuBarClock";
import { ControlCenter } from "./MenuBar/ControlCenter";
import { APPLE_MENU_OPTIONS, getAppMenuConfig } from "./MenuBar/constants";

import batteryIcon from "./../../assets/icons/menuBar/battery_charge.png";
import wifiIcon from "./../../assets/icons/menuBar/wi-fi.png";
import controlCenterIcon from "./../../assets/icons/menuBar/control_center.svg";

import AboutThisMac from "./AboutThisMac/ATM";
import { soundEngine } from "@/core/audio/soundEngine";

export const MenuBar = memo(function MenuBar({
  activeApp,
  openApp,
  onCloseWindow,
  onMinimizeWindow,
  onZoomWindow,
  onRestart,
}) {
  const [activeMenu, setActiveMenu] = useState(null);
  const [showRecentSubmenu, setShowRecentSubmenu] = useState(false);
  const [showCC, setShowCC] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const { isLightTheme, toggleTheme } = useTheme();
  const { windows, minimizeAll, bringAllToFront, focusWindow } = useWindowManager();
  const {
    userProfile,
    lockScreen,
    sleepScreen,
    setSpotlightOpen,
    setLaunchpadOpen,
    notificationCenterOpen,
    setNotificationCenterOpen,
    notifications,
    desktopPrefs,
    updateDesktopPrefs,
    soundPrefs,
    updateSoundPrefs,
    createDesktopFolder,
    pushNotification,
    connectivity,
    toggleWifi,
    toggleBluetooth,
    cycleAirdrop,
    updateConnectivity,
    focusMode,
    toggleFocus,
    stageManager,
    setStageManager,
    recentApps,
    clearRecentApps,
    navigateFinderTo,
    requestFinderView,
    setSettingsInitialTab,
    emptyTrash,
    webApps,
    hardwarePrefs,
    menuBarPrefs,
    t,
  } = useSystemPreferences();

  const ccVis = hardwarePrefs?.controlCenter || { showWifi: true, showBattery: true, showFocus: true };
  const showWifiIcon = ccVis.showWifi !== false && menuBarPrefs?.showWifi !== false;
  const showBatteryIcon = ccVis.showBattery !== false;
  const showBatteryPct = menuBarPrefs?.showBatteryPercent !== false;
  const showFocusIcon = ccVis.showFocus !== false && menuBarPrefs?.showFocus !== false;
  const showSearchIcon = menuBarPrefs?.showSearch !== false;
  const showCCIcon = menuBarPrefs?.showControlCenter !== false;

  const wifi = connectivity?.wifi !== false;
  const bluetooth = connectivity?.bluetooth !== false;
  const airdrop = connectivity?.airdrop && connectivity.airdrop !== "off";
  const screenMirror = Boolean(connectivity?.screenMirror);
  const focus = Boolean(focusMode?.enabled);

  const barRef = useRef(null);
  const ccBtnRef = useRef(null);

  useEffect(() => {
    if (!activeMenu) {
      setShowRecentSubmenu(false);
      return;
    }
    const h = (e) => {
      if (barRef.current && !barRef.current.contains(e.target)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener("mousedown", h);
    document.addEventListener("touchstart", h, { passive: true });
    return () => {
      document.removeEventListener("mousedown", h);
      document.removeEventListener("touchstart", h);
    };
  }, [activeMenu]);

  // Global OS shortcuts: Lock Screen & Escape dismissal
  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        (e.ctrlKey && e.metaKey && e.key.toLowerCase() === "q") ||
        (e.altKey && e.shiftKey && e.key.toLowerCase() === "l")
      ) {
        e.preventDefault();
        lockScreen();
        return;
      }
      if (e.key === "Escape") {
        setActiveMenu(null);
        setShowCC(false);
        setShowAbout(false);
        setNotificationCenterOpen(false);
        setLaunchpadOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lockScreen, setNotificationCenterOpen, setLaunchpadOpen]);

  const handleAppleClick = (e) => {
    e.stopPropagation();
    setShowCC(false);
    setNotificationCenterOpen(false);
    soundEngine.playClick();
    setActiveMenu((p) => (p === " " ? null : " "));
  };

  const handleMenuItemClick = (item) => {
    setShowCC(false);
    setNotificationCenterOpen(false);
    soundEngine.playClick();
    setActiveMenu((p) => (p === item ? null : item));
  };

  const resolveAppMeta = (id) =>
    APPS.find((a) => a.id === id) || (webApps || []).find((w) => w.id === id);

  const activeAppMeta = resolveAppMeta(activeApp);
  const appName = activeAppMeta?.name || (activeApp ? activeApp.charAt(0).toUpperCase() + activeApp.slice(1) : "Finder");

  const menuConfig = useMemo(
    () => getAppMenuConfig(activeApp, { desktopPrefs, isLightTheme }),
    [activeApp, desktopPrefs, isLightTheme]
  );

  const handleAppleMenuSelect = (opt) => {
    soundEngine.playClick();
    switch (opt.id) {
      case "about":
        setShowAbout(true);
        break;
      case "settings":
        setSettingsInitialTab?.("general");
        openApp?.("settings", "Settings");
        break;
      case "appstore":
        openApp?.("appstore", "App Store");
        break;
      case "force":
        onCloseWindow?.();
        break;
      case "sleep":
        sleepScreen();
        break;
      case "restart":
        onRestart?.();
        break;
      case "shutdown":
        sleepScreen();
        break;
      case "lock":
      case "logout":
        lockScreen();
        break;
      case "recent":
        setShowRecentSubmenu((v) => !v);
        return;
      default:
        break;
    }
    setActiveMenu(null);
  };

  const handleMenuAction = (item) => {
    soundEngine.playClick();
    switch (item.id) {
      case "about-mac":
        setShowAbout(true);
        break;
      case "spotlight":
        setSpotlightOpen(true);
        break;
      case "new-finder":
        openApp?.("finder", "Finder");
        break;
      case "new-safari":
        openApp?.("safari", "Safari");
        break;
      case "open-studio":
        openApp?.("webappstudio", "Web App Studio");
        break;
      case "open-notes":
        openApp?.("notes", "Notes");
        break;
      case "open-terminal":
        openApp?.("terminal", "Terminal");
        break;
      case "new-folder":
        createDesktopFolder();
        pushNotification({ app: "Finder", title: "New Folder Created", body: "Added to Desktop", icon: "📁" });
        break;
      case "open-trash":
        openApp?.("trash", "Trash");
        break;
      case "empty-trash":
        emptyTrash();
        break;
      case "view-icons":
        openApp?.("finder", "Finder");
        requestFinderView("grid");
        break;
      case "view-list":
        openApp?.("finder", "Finder");
        requestFinderView("list");
        break;
      case "view-columns":
        openApp?.("finder", "Finder");
        requestFinderView("columns");
        break;
      case "go-recents":
        openApp?.("finder", "Finder");
        navigateFinderTo("recents");
        break;
      case "go-desktop":
        openApp?.("finder", "Finder");
        navigateFinderTo("desktop");
        break;
      case "go-documents":
        openApp?.("finder", "Finder");
        navigateFinderTo("documents");
        break;
      case "go-downloads":
        openApp?.("finder", "Finder");
        navigateFinderTo("downloads");
        break;
      case "go-applications":
        openApp?.("finder", "Finder");
        navigateFinderTo("applications");
        break;
      case "go-macos":
        openApp?.("finder", "Finder");
        navigateFinderTo("macos");
        break;
      case "settings-general":
      case "settings-appearance":
      case "settings-wallpaper":
      case "settings-dock":
      case "settings-sound": {
        const tabMap = {
          "settings-general": "general",
          "settings-appearance": "appearance",
          "settings-wallpaper": "wallpaper",
          "settings-dock": "desktopdock",
          "settings-sound": "sound",
        };
        setSettingsInitialTab?.(tabMap[item.id]);
        openApp?.("settings", "Settings");
        break;
      }
      case "toggle-widgets":
        updateDesktopPrefs({ showWidgets: desktopPrefs.showWidgets === false });
        break;
      case "toggle-icons":
        updateDesktopPrefs({ showIcons: desktopPrefs.showIcons === false });
        break;
      case "toggle-theme":
        toggleTheme();
        break;
      case "minimize":
        onMinimizeWindow?.();
        break;
      case "zoom":
        onZoomWindow?.();
        break;
      case "minimize-all":
        minimizeAll?.();
        break;
      case "bring-front":
        bringAllToFront?.();
        break;
      case "close":
        onCloseWindow?.();
        break;
      case "select-all":
        document.execCommand?.("selectAll");
        break;
      case "copy":
        document.execCommand?.("copy");
        break;
      case "paste":
        document.execCommand?.("paste");
        break;
      default:
        if (item.windowAppId) {
          focusWindow?.(item.windowAppId);
        }
        break;
    }
    setActiveMenu(null);
  };

  const handleCCClick = () => {
    setActiveMenu(null);
    setNotificationCenterOpen(false);
    soundEngine.playClick();
    setShowCC((p) => !p);
  };

  const menuSectionKeys = Object.keys(menuConfig);
  const leftItems = [" ", appName, ...menuSectionKeys];

  const brightness = desktopPrefs?.brightness ?? 100;
  const volumePct = Math.round((soundPrefs?.masterVolume ?? 0.65) * 100);

  return (
    <>
      <div ref={barRef} className="menuBar">
        <div className="menuBar__left">
          {leftItems.map((item, i) => {
            const isApple = i === 0;
            const isAppLabel = i === 1;
            const clickable = isApple || i > 1;
            const isBold = i <= 1;
            const isActive = activeMenu === item;
            const isSecondary = !isApple && !isAppLabel && item !== "File" && item !== "Window";

            const baseEntries = menuConfig[item];
            const menuEntries =
              item === "Window" && windows.length > 0
                ? [
                    ...baseEntries,
                    { type: "divider" },
                    ...windows.map((w) => ({
                      id: `win-${w.id}`,
                      label: `${w.id === activeApp ? "✓ " : ""}${w.title}`,
                      windowAppId: w.id,
                    })),
                  ]
                : baseEntries;

            return (
              <div
                key={`${item}-${i}`}
                className={`menuBar__itemWrapper${isSecondary ? " menuBar__itemWrapper--secondary" : ""}`}
              >
                <span
                  className={`menuBar__item ${clickable ? "isClickable" : ""} ${isActive ? "isActive" : ""} ${
                    isBold ? "isBold" : ""
                  } ${isApple ? "isApple" : ""}`}
                >
                  {isApple ? <AppleIcon /> : item}
                </span>

                {clickable && (
                  <div
                    className="menuBar__item-click-overlay"
                    onClick={isApple ? handleAppleClick : () => handleMenuItemClick(item)}
                  />
                )}

                {activeMenu === " " && isApple && (
                  <div className="menuBar__dropdown apple-menu">
                    {APPLE_MENU_OPTIONS.map((opt, idx) =>
                      opt.type === "divider" ? (
                        <div key={idx} className="menuBar__dropdownDivider" />
                      ) : (
                        <div
                          key={opt.id || idx}
                          className="menuBar__dropdownItem"
                          onMouseEnter={() => opt.submenu && setShowRecentSubmenu(true)}
                          onMouseLeave={() => opt.submenu && setShowRecentSubmenu(false)}
                          onClick={() => handleAppleMenuSelect(opt)}
                        >
                          <span className="menuBar__dropdownLabel">
                            {opt.dynamicApp
                              ? `${t(`apple.${opt.id}`, opt.label)} ${appName}…`
                              : opt.dynamicUser
                                ? `${t(`apple.${opt.id}`, opt.label)} ${userProfile.displayName}…`
                                : t(`apple.${opt.id}`, opt.label)}
                          </span>
                          {opt.shortcut && <span className="menuBar__dropdownShortcut">{opt.shortcut}</span>}
                          {opt.submenu && <span className="menuBar__dropdownIcon">›</span>}

                          {opt.submenu && showRecentSubmenu && (
                            <div
                              className="menuBar__submenu"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {recentApps.length === 0 ? (
                                <div className="menuBar__dropdownItem menuBar__dropdownItem--muted">
                                  No Recent Applications
                                </div>
                              ) : (
                                <>
                                  {recentApps.map((rid) => {
                                    const meta = resolveAppMeta(rid);
                                    return (
                                      <div
                                        key={rid}
                                        className="menuBar__dropdownItem"
                                        onClick={() => {
                                          soundEngine.playClick();
                                          openApp?.(rid, meta?.name || rid);
                                          setActiveMenu(null);
                                        }}
                                      >
                                        <span className="menuBar__dropdownLabel">{meta?.name || rid}</span>
                                      </div>
                                    );
                                  })}
                                  <div className="menuBar__dropdownDivider" />
                                  <div
                                    className="menuBar__dropdownItem"
                                    onClick={() => {
                                      soundEngine.playClick();
                                      clearRecentApps();
                                      setActiveMenu(null);
                                    }}
                                  >
                                    <span className="menuBar__dropdownLabel">Clear Menu</span>
                                  </div>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    )}
                  </div>
                )}

                {activeMenu === item && menuEntries && (
                  <div className="menuBar__dropdown">
                    {menuEntries.map((entry, idx) =>
                      entry.type === "divider" ? (
                        <div key={`div-${idx}`} className="menuBar__dropdownDivider" />
                      ) : (
                        <div
                          key={entry.id || idx}
                          className="menuBar__dropdownItem"
                          onClick={() => handleMenuAction(entry)}
                        >
                          <span className="menuBar__dropdownLabel">{entry.label}</span>
                          {entry.shortcut && (
                            <span className="menuBar__dropdownShortcut">{entry.shortcut}</span>
                          )}
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="menuBar__right">
          {showFocusIcon && focus && (
            <button
              type="button"
              className="menuBar__iconBtn is-active"
              onClick={() => {
                soundEngine.playClick();
                toggleFocus();
              }}
              title={`${focusMode?.activeProfile || "Focus"} On (Click to turn off)`}
              aria-label="Focus mode active"
            >
              <FiMoon size={12} />
            </button>
          )}

          {showSearchIcon && (
            <button
              type="button"
              className="menuBar__iconBtn"
              onClick={() => {
                soundEngine.playClick();
                setLaunchpadOpen(false);
                setSpotlightOpen(true);
              }}
              title="Spotlight Search (Ctrl/Cmd + K)"
              aria-label="Spotlight Search"
            >
              <FiSearch size={13} />
            </button>
          )}

          {showCCIcon && (
            <div ref={ccBtnRef} className="menuBar__controlCenterBtn" onClick={handleCCClick}>
              <img src={controlCenterIcon} alt="Control Center" className="menuBar__iconImg" />
            </div>
          )}

          {showBatteryIcon && (
            <span className="menuBar__batteryWrap" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              {showBatteryPct && (
                <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.9 }}>100%</span>
              )}
              <img src={batteryIcon} alt="Battery" className="menuBar__iconImg menuBar__iconImg--battery" />
            </span>
          )}
          {showWifiIcon && (
            <img
              src={wifiIcon}
              alt="Wi-Fi"
              title={wifi ? `Wi-Fi: ${connectivity?.wifiNetwork}` : "Wi-Fi: Off"}
              className="menuBar__iconImg menuBar__iconImg--wifi"
              style={{ opacity: wifi ? 0.95 : 0.32, cursor: "pointer" }}
              onClick={() => {
                soundEngine.playClick();
                toggleWifi();
              }}
            />
          )}

          <button
            type="button"
            className="menuBar__clockBtn"
            onClick={() => {
              soundEngine.playClick();
              setShowCC(false);
              setActiveMenu(null);
              setNotificationCenterOpen((v) => !v);
            }}
            title="Notification Center"
          >
            <MenuBarClock />
            {notifications.length > 0 && <span className="menuBar__notifDot" />}
          </button>
        </div>
      </div>

      {showCC && (
        <ControlCenter
          wifi={wifi}
          wifiNetwork={connectivity?.wifiNetwork}
          setWifi={toggleWifi}
          bluetooth={bluetooth}
          setBluetooth={toggleBluetooth}
          airdrop={airdrop}
          airdropMode={connectivity?.airdrop}
          setAirdrop={cycleAirdrop}
          focus={focus}
          focusProfile={focusMode?.activeProfile}
          setFocus={toggleFocus}
          stageManager={stageManager}
          setStageManager={() => setStageManager((s) => !s)}
          screenMirror={screenMirror}
          setScreenMirror={() => updateConnectivity({ screenMirror: !screenMirror })}
          brightness={brightness}
          setBrightness={(val) =>
            updateDesktopPrefs({
              brightness: typeof val === "function" ? val(brightness) : val,
            })
          }
          volume={volumePct}
          setVolume={(val) => {
            const nextPct = typeof val === "function" ? val(volumePct) : val;
            updateSoundPrefs({
              masterVolume: Math.max(0, Math.min(1, nextPct / 100)),
              muted: nextPct <= 0,
            });
          }}
          isLightTheme={isLightTheme}
          toggleTheme={toggleTheme}
          openApp={openApp}
          onOpenSettingsTab={(tab) => {
            setSettingsInitialTab?.(tab);
            openApp?.("settings", "Settings");
          }}
          onClose={() => setShowCC(false)}
        />
      )}

      {showAbout && (
        <AboutThisMac
          onOpenSettings={(tab = "about") => {
            setSettingsInitialTab?.(tab);
            openApp?.("settings", "Settings");
          }}
          onClose={() => setShowAbout(false)}
        />
      )}
    </>
  );
});

export default MenuBar;
