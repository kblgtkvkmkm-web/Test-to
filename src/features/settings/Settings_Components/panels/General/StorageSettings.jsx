import React, { useMemo } from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow } from "../../SettingsPanel";

function computeLocalStorageKB() {
  try {
    let totalChars = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (
        k &&
        (k.startsWith("macweb_") ||
          k.startsWith("theme") ||
          k.startsWith("calendar-") ||
          k.startsWith("safari_"))
      ) {
        totalChars += k.length + (localStorage.getItem(k)?.length || 0);
      }
    }
    return Math.max(4, Math.round((totalChars * 2) / 1024));
  } catch {
    return 12;
  }
}

export const StorageSettings = () => {
  const {
    webApps,
    desktopFolders,
    desktopWidgets,
    trashItems,
    emptyTrash,
    resetDesktopIconPositions,
    pushNotification,
  } = useSystemPreferences();

  const localKB = useMemo(
    () => computeLocalStorageKB(),
    [webApps.length, desktopFolders.length, desktopWidgets.length, trashItems.length]
  );

  return (
    <SettingsPanel
      title="Storage"
      description="View simulated Macintosh HD capacity and local browser storage usage."
      icon="storage"
    >
      <SettingsGroup label="Macintosh HD (Simulated 512 GB)">
        <div style={{ padding: "0.9rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.45rem" }}>
            <span>Macintosh HD</span>
            <span>342 GB Available of 512 GB</span>
          </div>
          <div style={{ height: "0.55rem", borderRadius: "999px", background: "rgba(128,128,128,0.24)", overflow: "hidden", display: "flex" }}>
            <div style={{ width: "22%", background: "#0a84ff" }} title="macOS System" />
            <div style={{ width: "8%", background: "#af52de" }} title="Applications" />
            <div style={{ width: "3%", background: "#34c759" }} title="Browser Data" />
          </div>
          <div style={{ fontSize: "0.72rem", opacity: 0.7, marginTop: "0.5rem" }}>
            Active Local Persistence Footprint: {localKB} KB stored offline in this browser.
          </div>
        </div>
      </SettingsGroup>

      <SettingsGroup label="Stored Items">
        <SettingsRow label="Desktop Folders">
          <span className="sr-value">{desktopFolders.length} folders</span>
        </SettingsRow>
        <SettingsRow label="Desktop Widgets">
          <span className="sr-value">{desktopWidgets.length} active</span>
        </SettingsRow>
        <SettingsRow label="Custom Web Apps">
          <span className="sr-value">{webApps.length} apps</span>
        </SettingsRow>
        <SettingsRow label="Trash">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span className="sr-value">{trashItems.length} items</span>
            {trashItems.length > 0 && (
              <button
                type="button"
                className="ctrl-button"
                onClick={() => {
                  emptyTrash();
                  pushNotification({
                    app: "Finder",
                    title: "Trash Emptied",
                    body: "Removed trashed items from local storage.",
                    icon: "🗑️",
                  });
                }}
              >
                Empty Trash
              </button>
            )}
          </div>
        </SettingsRow>
        <SettingsRow label="Clean Up Icon Coordinates">
          <button
            type="button"
            className="ctrl-button"
            onClick={() => {
              soundEngine.playClick();
              resetDesktopIconPositions();
              pushNotification({
                app: "Finder",
                title: "Desktop Layout Reset",
                body: "Desktop icons snapped back to default grid.",
                icon: "✨",
              });
            }}
          >
            Reset Grid
          </button>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};
