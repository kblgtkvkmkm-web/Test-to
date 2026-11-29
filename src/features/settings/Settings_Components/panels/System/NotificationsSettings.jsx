import React from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

export const NotificationsSettings = () => {
  const {
    notificationsEnabled,
    setNotificationsEnabled,
    focusMode,
    pushNotification,
  } = useSystemPreferences();

  return (
    <SettingsPanel
      title="Notifications"
      description="Control how banners and alerts appear across macOS."
      icon="notifications"
    >
      <SettingsGroup
        label="Notification Delivery"
        footer={
          focusMode?.enabled
            ? `${focusMode.activeProfile} Focus is currently active — banners are silenced.`
            : "Notification banners appear in the top-right corner and collect in Notification Center."
        }
      >
        <ToggleSwitch
          label="Allow Notifications"
          description="Display alerts and banners from apps and system services"
          checked={notificationsEnabled}
          onChange={(e) => {
            soundEngine.playClick();
            setNotificationsEnabled(e.target.checked);
          }}
        />
        <SettingsRow label="Preview Notification">
          <button
            type="button"
            className="ctrl-button"
            onClick={() => {
              soundEngine.playClick();
              pushNotification({
                app: "System Settings",
                title: "Notifications Working",
                body: focusMode?.enabled
                  ? "Delivered silently to Notification Center"
                  : "Banners and system alerts are active.",
                icon: "🔔",
              });
            }}
          >
            Send Test
          </button>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};
