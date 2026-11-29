import React, { useState, useCallback, useEffect } from "react";
import { useContextMenu } from "@/core/hooks";
import {
  DesktopViewportProvider,
  useDesktopViewport,
  WindowManagerProvider,
  useWindowManager,
  ThemeProvider,
  useTheme,
  SystemPreferencesProvider,
  useSystemPreferences,
} from "@/core/providers";
import { APPS } from "@/core/constants/apps";
import { soundEngine } from "@/core/audio/soundEngine";
import { BootScreen, ContextMenu, LockScreen, SetupAssistant } from "@/ui";
import { Desktop, Dock, WindowList } from "@/windows";
import { MenuBar } from "@/features/menubar/MenuBar";
import { LaunchpadOverlay } from "@/features/launchpad/LaunchpadOverlay";
import { WidgetGalleryModal } from "@/features/widgets/WidgetSystem";
import {
  DesktopIcons,
  DesktopWidgets,
  SpotlightSearch,
  NotificationUI,
  DesktopSheetModals,
} from "@/features/desktop/DesktopWorkspaceUI";

function AppContent({ onRestart }) {
  const windowManager = useWindowManager();
  const { isLightTheme } = useTheme();
  const { clientToDesktop } = useDesktopViewport();
  const { contextMenu, openContextMenu, closeContextMenu } = useContextMenu();
  const {
    desktopWallpaper,
    setDesktopWallpaper,
    desktopPrefs,
    updateDesktopPrefs,
    dockPrefs,
    toggleDockPin,
    createDesktopFolder,
    renameDesktopFolder,
    moveToTrash,
    trashItems,
    emptyTrash,
    lockScreen,
    isLocked,
    hasUnlockedOnce,
    spotlightOpen,
    launchpadOpen,
    notificationCenterOpen,
    widgetGalleryOpen,
    widgetEditMode,
    setLaunchpadOpen,
    setSpotlightOpen,
    setSettingsInitialTab,
    navigateFinderTo,
    webApps,
    t,
    resetDesktopIconPositions,
    setWidgetGalleryOpen,
    enterWidgetEditMode,
    updateWidget,
    removeWidget,
    loginItems,
    toggleLoginItem,
  } = useSystemPreferences();

  const [renamingItem, setRenamingItem] = useState(null);
  const [infoItem, setInfoItem] = useState(null);
  const [quickLookItem, setQuickLookItem] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && contextMenu) {
        closeContextMenu();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [contextMenu, closeContextMenu]);

  // Prevent Desktop Context Menu from appearing simultaneously with Widget Gallery, Edit Mode, Spotlight, Launchpad, or Notification Center
  useEffect(() => {
    if (
      widgetGalleryOpen ||
      widgetEditMode ||
      spotlightOpen ||
      launchpadOpen ||
      notificationCenterOpen ||
      renamingItem ||
      infoItem ||
      quickLookItem
    ) {
      closeContextMenu();
    }
  }, [
    widgetGalleryOpen,
    widgetEditMode,
    spotlightOpen,
    launchpadOpen,
    notificationCenterOpen,
    renamingItem,
    infoItem,
    quickLookItem,
    closeContextMenu,
  ]);

  const handleOpenApp = useCallback(
    (appId, title) => {
      if (!appId) return;
      if (appId === "launchpad") {
        setLaunchpadOpen((prev) => !prev);
        return;
      }
      setLaunchpadOpen(false);
      const customApp = webApps.find((w) => w.id === appId);
      const builtInApp = APPS.find((a) => a.id === appId);
      const resolvedTitle = title || customApp?.name || builtInApp?.name || appId;
      windowManager.openApp?.(appId, resolvedTitle);
    },
    [windowManager, setLaunchpadOpen, webApps]
  );

  const openDesktopItem = useCallback(
    (item) => {
      if (!item) return;
      if (item.onOpen) item.onOpen();
      else if (item.isCustomWebApp) handleOpenApp(item.id, item.name);
      else {
        navigateFinderTo("desktop");
        handleOpenApp("finder", "Finder");
      }
    },
    [handleOpenApp, navigateFinderTo]
  );

  const handleDesktopContextMenu = useCallback(
    (e) => {
      const coords = clientToDesktop(e.clientX, e.clientY);
      const sortBy = desktopPrefs.sortBy || "name";
      const iconSize = desktopPrefs.iconSize || "medium";
      openContextMenu(
        e,
        [
          {
            label: t("ctx.newFolder", "New Folder"),
            action: () => createDesktopFolder(),
          },
          {
            label: "Open Web App Studio...",
            action: () => handleOpenApp("webappstudio", "Web App Studio"),
          },
          { type: "divider" },
          {
            label: t("ctx.changeWallpaper", "Change Wallpaper..."),
            action: () => {
              setSettingsInitialTab("wallpaper");
              handleOpenApp("settings", "Settings");
            },
          },
          {
            label: t("ctx.editWidgets", "Edit Widgets..."),
            action: () => enterWidgetEditMode(),
          },
          {
            label: "Add Widgets...",
            action: () => {
              enterWidgetEditMode();
              setWidgetGalleryOpen(true);
            },
          },
          { type: "divider" },
          {
            label: t("ctx.sortBy", "Sort By"),
            submenu: [
              {
                label: t("ctx.sortName", "Name"),
                checked: sortBy === "name",
                action: () => updateDesktopPrefs({ sortBy: "name" }),
              },
              {
                label: t("ctx.sortKind", "Kind"),
                checked: sortBy === "kind",
                action: () => updateDesktopPrefs({ sortBy: "kind" }),
              },
              {
                label: t("ctx.sortDate", "Date Added"),
                checked: sortBy === "date",
                action: () => updateDesktopPrefs({ sortBy: "date" }),
              },
              { type: "divider" },
              {
                label: t("ctx.cleanUp", "Clean Up Layout"),
                action: () => {
                  resetDesktopIconPositions();
                  soundEngine.playClick();
                },
              },
            ],
          },
          {
            label: t("ctx.viewOptions", "View Options"),
            submenu: [
              {
                label: "Small Icons",
                checked: iconSize === "small",
                action: () => updateDesktopPrefs({ iconSize: "small" }),
              },
              {
                label: "Medium Icons",
                checked: iconSize === "medium",
                action: () => updateDesktopPrefs({ iconSize: "medium" }),
              },
              {
                label: "Large Icons",
                checked: iconSize === "large",
                action: () => updateDesktopPrefs({ iconSize: "large" }),
              },
            ],
          },
          {
            label: desktopPrefs.showWidgets
              ? t("ctx.hideWidgets", "Hide Desktop Widgets")
              : t("ctx.showWidgets", "Show Desktop Widgets"),
            action: () => updateDesktopPrefs({ showWidgets: !desktopPrefs.showWidgets }),
          },
          {
            label: desktopPrefs.showIcons
              ? t("ctx.hideIcons", "Hide Desktop Icons")
              : t("ctx.showIcons", "Show Desktop Icons"),
            action: () => updateDesktopPrefs({ showIcons: !desktopPrefs.showIcons }),
          },
          {
            label: t("ctx.refresh", "Refresh Desktop"),
            action: () => {
              resetDesktopIconPositions();
              soundEngine.playClick();
            },
          },
          { type: "divider" },
          {
            label: t("ctx.spotlight", "Spotlight Search"),
            shortcut: "⌘Space",
            action: () => setSpotlightOpen(true),
          },
          {
            label: t("ctx.lock", "Lock Screen"),
            shortcut: "⌃⌘Q",
            action: lockScreen,
          },
        ],
        coords
      );
    },
    [
      clientToDesktop,
      desktopPrefs.sortBy,
      desktopPrefs.iconSize,
      desktopPrefs.showWidgets,
      desktopPrefs.showIcons,
      openContextMenu,
      t,
      createDesktopFolder,
      handleOpenApp,
      setSettingsInitialTab,
      enterWidgetEditMode,
      setWidgetGalleryOpen,
      updateDesktopPrefs,
      resetDesktopIconPositions,
      setSpotlightOpen,
      lockScreen,
    ]
  );

  const handleWidgetContextMenu = useCallback(
    (e, widget) => {
      const coords = clientToDesktop(e.clientX, e.clientY);
      const currentSize = widget?.size || "medium";
      openContextMenu(
        e,
        [
          {
            label: t("ctx.editWidgets", "Edit Widgets..."),
            action: () => enterWidgetEditMode(),
          },
          {
            label: "Add Widgets...",
            action: () => {
              enterWidgetEditMode();
              setWidgetGalleryOpen(true);
            },
          },
          { type: "divider" },
          {
            label: "Small Widget",
            checked: currentSize === "small",
            action: () => updateWidget(widget.id, { size: "small" }),
          },
          {
            label: "Medium Widget",
            checked: currentSize === "medium",
            action: () => updateWidget(widget.id, { size: "medium" }),
          },
          {
            label: "Large Widget",
            checked: currentSize === "large",
            action: () => updateWidget(widget.id, { size: "large" }),
          },
          { type: "divider" },
          {
            label: "Remove Widget",
            action: () => removeWidget(widget.id),
          },
        ],
        coords
      );
    },
    [clientToDesktop, openContextMenu, t, enterWidgetEditMode, setWidgetGalleryOpen, updateWidget, removeWidget]
  );

  const handleDesktopItemContextMenu = useCallback(
    (e, item) => {
      const coords = clientToDesktop(e.clientX, e.clientY);
      const targetAppId = item.appId || (item.isCustomWebApp ? item.id : null);
      const isPinned = targetAppId ? (dockPrefs?.pinnedApps || []).includes(targetAppId) : false;

      const menuItems = [
        {
          label: "Open",
          action: () => openDesktopItem(item),
        },
        {
          label: "Quick Look",
          shortcut: "Space",
          action: () => setQuickLookItem(item),
        },
        {
          label: "Show in Finder",
          action: () => {
            navigateFinderTo(item.type === "image" ? "pictures" : item.type === "drive" ? "macos" : "desktop");
            handleOpenApp("finder", "Finder");
          },
        },
        { type: "divider" },
        {
          label: "Get Info",
          shortcut: "⌘I",
          action: () => setInfoItem(item),
        },
      ];

      if (item.isDesktopFolder) {
        menuItems.push({
          label: "Rename...",
          action: () => setRenamingItem(item),
        });
      }

      if (targetAppId && !item.isCustomWebApp) {
        menuItems.push({ type: "divider" });
        menuItems.push({
          label: isPinned ? "Remove from Dock" : "Keep in Dock",
          action: () => toggleDockPin(targetAppId),
        });
      }

      if (item.isDesktopFolder || item.type === "file") {
        menuItems.push({ type: "divider" });
        menuItems.push({
          label: "Move to Trash",
          action: () =>
            moveToTrash({
              name: item.name,
              kind: item.kind || "Item",
              size: item.size || "--",
              sourceFolder: "desktop",
              desktopFolderId: item.isDesktopFolder ? item.id : undefined,
            }),
        });
      }

      openContextMenu(e, menuItems, coords);
    },
    [
      clientToDesktop,
      dockPrefs?.pinnedApps,
      openContextMenu,
      openDesktopItem,
      navigateFinderTo,
      handleOpenApp,
      toggleDockPin,
      moveToTrash,
    ]
  );

  const handleDockItemContextMenu = useCallback(
    (e, app, { isOpen, isMinimized }) => {
      const coords = clientToDesktop(e.clientX, e.clientY);
      const isPinned = (dockPrefs?.pinnedApps || []).includes(app.id);
      const canTogglePin = app.id !== "finder" && app.id !== "trash" && !app.isCustomWebApp;
      const opensAtLogin = (loginItems || []).includes(app.id);

      const items = [];
      if (app.id === "launchpad") {
        items.push({
          label: "Open Launchpad",
          action: () => setLaunchpadOpen(true),
        });
      } else if (isOpen && !isMinimized) {
        items.push({
          label: t("dock.minimize", "Minimize"),
          action: () => windowManager.minimizeWindow(app.id),
        });
      } else {
        items.push({
          label: isMinimized ? t("dock.show", "Show") : t("dock.open", "Open"),
          action: () => handleOpenApp(app.id, app.name),
        });
      }

      if (app.id === "finder") {
        items.push({
          label: "New Finder Window",
          action: () => {
            navigateFinderTo("recents");
            handleOpenApp("finder", "Finder");
          },
        });
        items.push({
          label: "Go to Downloads",
          action: () => {
            navigateFinderTo("downloads");
            handleOpenApp("finder", "Finder");
          },
        });
      } else if (app.id === "settings") {
        items.push({
          label: "Change Wallpaper...",
          action: () => {
            setSettingsInitialTab("wallpaper");
            handleOpenApp("settings", "Settings");
          },
        });
        items.push({
          label: "Appearance...",
          action: () => {
            setSettingsInitialTab("appearance");
            handleOpenApp("settings", "Settings");
          },
        });
      }

      if (app.id !== "trash" && app.id !== "launchpad") {
        items.push({ type: "divider" });
        const optionsSubmenu = [
          {
            label: "Open at Login",
            checked: opensAtLogin,
            action: () => toggleLoginItem(app.id),
          },
          {
            label: "Show in Finder",
            action: () => {
              navigateFinderTo("applications");
              handleOpenApp("finder", "Finder");
            },
          },
        ];
        if (canTogglePin) {
          optionsSubmenu.unshift({
            label: isPinned ? t("dock.remove", "Remove from Dock") : t("dock.keep", "Keep in Dock"),
            action: () => toggleDockPin(app.id),
          });
        }
        items.push({
          label: "Options",
          submenu: optionsSubmenu,
        });
      }

      if (app.id === "trash" && trashItems.length > 0) {
        items.push({ type: "divider" });
        items.push({
          label: t("dock.emptyTrash", "Empty Trash"),
          action: emptyTrash,
        });
      }

      if (isOpen) {
        items.push({ type: "divider" });
        items.push({
          label: t("dock.quit", "Quit"),
          shortcut: "⌘Q",
          action: () => windowManager.closeWindow(app.id),
        });
      }

      openContextMenu(e, items, coords);
    },
    [
      clientToDesktop,
      dockPrefs?.pinnedApps,
      loginItems,
      windowManager,
      handleOpenApp,
      setLaunchpadOpen,
      navigateFinderTo,
      setSettingsInitialTab,
      toggleLoginItem,
      toggleDockPin,
      trashItems.length,
      emptyTrash,
      openContextMenu,
      t,
    ]
  );

  const shellReady = hasUnlockedOnce && !isLocked;

  return (
    <Desktop wallpaper={desktopWallpaper.value} onContextMenu={handleDesktopContextMenu}>
      <MenuBar
        activeApp={windowManager.activeWin}
        openApp={handleOpenApp}
        onCloseWindow={() =>
          windowManager.activeWin && windowManager.closeWindow(windowManager.activeWin)
        }
        onMinimizeWindow={() =>
          windowManager.activeWin && windowManager.minimizeWindow(windowManager.activeWin)
        }
        onZoomWindow={() =>
          windowManager.activeWin && windowManager.maximizeWindow(windowManager.activeWin)
        }
        onRestart={onRestart}
      />

      <DesktopWidgets
        onOpenApp={handleOpenApp}
        onContextMenuWidget={handleWidgetContextMenu}
      />

      <DesktopIcons
        onOpenApp={handleOpenApp}
        onContextMenuItem={handleDesktopItemContextMenu}
      />

      <WindowList setWallpaper={setDesktopWallpaper} />

      <Dock
        onOpen={handleOpenApp}
        openApps={windowManager.openApps}
        minimizedApps={windowManager.minimizedApps}
        isLightTheme={isLightTheme}
        isReady={shellReady}
        onContextMenuItem={handleDockItemContextMenu}
      />

      <LaunchpadOverlay onOpenApp={handleOpenApp} />
      <SpotlightSearch onOpenApp={handleOpenApp} />
      <NotificationUI onOpenApp={handleOpenApp} />
      <WidgetGalleryModal />

      <DesktopSheetModals
        renamingItem={renamingItem}
        onCloseRename={() => setRenamingItem(null)}
        onSubmitRename={(item, nextName) => {
          if (item.isDesktopFolder) renameDesktopFolder(item.id, nextName);
        }}
        infoItem={infoItem}
        onCloseInfo={() => setInfoItem(null)}
        quickLookItem={quickLookItem}
        onCloseQuickLook={() => setQuickLookItem(null)}
        onOpenItem={openDesktopItem}
      />

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenu.items}
          onClose={closeContextMenu}
        />
      )}

      <LockScreen onRestart={onRestart} />
      <SetupAssistant />
    </Desktop>
  );
}

function ProvidersBridge({ onRestart }) {
  const { isLightTheme } = useTheme();
  return (
    <SystemPreferencesProvider isLightTheme={isLightTheme}>
      <DesktopViewportProvider>
        <WindowManagerProvider>
          <main role="main" aria-label="macOS Desktop Environment">
            <AppContent onRestart={onRestart} />
          </main>
        </WindowManagerProvider>
      </DesktopViewportProvider>
    </SystemPreferencesProvider>
  );
}

function AppInner() {
  const [bootComplete, setBootComplete] = useState(false);

  const handleBootComplete = useCallback(() => {
    setBootComplete(true);
    soundEngine.playStartup();
  }, []);

  const handleRestart = useCallback(() => {
    setBootComplete(false);
  }, []);

  if (!bootComplete) {
    return <BootScreen onComplete={handleBootComplete} />;
  }

  return (
    <ThemeProvider>
      <ProvidersBridge onRestart={handleRestart} />
    </ThemeProvider>
  );
}

export default AppInner;