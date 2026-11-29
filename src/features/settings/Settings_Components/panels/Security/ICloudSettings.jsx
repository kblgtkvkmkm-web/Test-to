import React, { useState, useEffect } from "react";
import { useSystemPreferences, AVATAR_PRESETS } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

const ICLOUD_STORAGE_KEY = "macweb_icloud_prefs_v1";

export const ICloudSettings = ({ onNavigateTab }) => {
  const { userProfile, sharingPrefs, pushNotification } = useSystemPreferences();
  const preset = AVATAR_PRESETS.find((a) => a.id === userProfile?.avatarId) || AVATAR_PRESETS[0];

  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ICLOUD_STORAGE_KEY) || "null");
      if (saved) return saved;
    } catch {}
    return {
      icloudDrive: true,
      icloudPhotos: true,
      icloudBackup: true,
      findMyMac: true,
      keychain: true,
      mail: true,
      notes: true,
      reminders: true,
      safari: true,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(ICLOUD_STORAGE_KEY, JSON.stringify(prefs));
    } catch {}
  }, [prefs]);

  const toggle = (key, label) => (e) => {
    soundEngine.playClick();
    const checked = e.target.checked;
    setPrefs((prev) => ({ ...prev, [key]: checked }));
    pushNotification({
      app: "Apple Account",
      title: `${label} ${checked ? "Enabled" : "Paused"}`,
      body: "Simulated local iCloud preference updated.",
      icon: "☁️",
    });
  };

  const storageUsed = 14.2;
  const storageTotal = 50;
  const storagePercent = (storageUsed / storageTotal) * 100;
  const handleEmail = `${userProfile?.username || "alex"}@icloud.local`;

  return (
    <SettingsPanel
      title="Apple Account"
      description="Manage your simulated local Apple Account, iCloud storage, and synced macOS apps."
    >
      <SettingsGroup>
        <div className="apple-id-card">
          <div
            className="apple-id-avatar-large"
            style={{
              background: userProfile?.customAvatarUrl ? "transparent" : preset.bg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.8rem",
              borderRadius: "50%",
              overflow: "hidden",
            }}
          >
            {userProfile?.customAvatarUrl ? (
              <img
                src={userProfile.customAvatarUrl}
                alt={userProfile.displayName}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <span>{preset.emoji}</span>
            )}
          </div>
          <div className="apple-id-info-card">
            <span className="apple-id-name">{userProfile?.displayName || "Alex Rivera"}</span>
            <span className="apple-id-email">{handleEmail} · Local Simulation</span>
          </div>
        </div>
        <SettingsRow label="Personal Information & Sign-In" chevron onClick={() => onNavigateTab?.("usersgroups")}>
          <span className="sr-value">@{userProfile?.username || "alex"}</span>
        </SettingsRow>
        <SettingsRow label="This Device" chevron onClick={() => onNavigateTab?.("about")}>
          <span className="sr-value">{sharingPrefs?.computerName || "MacBook Pro"}</span>
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup label="iCloud+ Storage">
        <div className="storage-card">
          <div className="storage-bar-container">
            <div className="storage-bar" style={{ width: `${storagePercent}%` }}></div>
          </div>
          <div className="storage-info">
            <span className="storage-used">{storageUsed} GB of {storageTotal} GB used</span>
            <button
              type="button"
              className="manage-storage-btn"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab?.("storage");
              }}
            >
              Manage…
            </button>
          </div>
        </div>
      </SettingsGroup>

      <SettingsGroup label="Saved to iCloud">
        <ToggleSwitch
          label="iCloud Drive"
          description="Access your Finder folders and documents locally"
          checked={Boolean(prefs.icloudDrive)}
          onChange={toggle("icloudDrive", "iCloud Drive")}
        />
        <ToggleSwitch
          label="Photos"
          description="Sync local Photos library albums"
          checked={Boolean(prefs.icloudPhotos)}
          onChange={toggle("icloudPhotos", "iCloud Photos")}
        />
        <ToggleSwitch
          label="iCloud Backup"
          description="Automatically snapshot browser state"
          checked={Boolean(prefs.icloudBackup)}
          onChange={toggle("icloudBackup", "iCloud Backup")}
        />
        <ToggleSwitch
          label="Find My Mac"
          description="Simulated device protection active"
          checked={Boolean(prefs.findMyMac)}
          onChange={toggle("findMyMac", "Find My Mac")}
        />
      </SettingsGroup>

      <SettingsGroup label="App Sync">
        <ToggleSwitch label="Passwords & Keychain" checked={Boolean(prefs.keychain)} onChange={toggle("keychain", "Passwords & Keychain")} />
        <ToggleSwitch label="Mail" checked={Boolean(prefs.mail)} onChange={toggle("mail", "Mail")} />
        <ToggleSwitch label="Notes" checked={Boolean(prefs.notes)} onChange={toggle("notes", "Notes")} />
        <ToggleSwitch label="Reminders" checked={Boolean(prefs.reminders)} onChange={toggle("reminders", "Reminders")} />
        <ToggleSwitch label="Safari Tabs & Bookmarks" checked={Boolean(prefs.safari)} onChange={toggle("safari", "Safari Sync")} />
      </SettingsGroup>
    </SettingsPanel>
  );
};

export const iCloudSettings = ICloudSettings;