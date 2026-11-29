import React from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, ToggleSwitch } from "../../SettingsPanel";

const FOCUS_PROFILES = ["Do Not Disturb", "Personal", "Work", "Sleep"];

export const FocusSettings = () => {
  const { focusMode, updateFocusMode } = useSystemPreferences();
  const enabled = Boolean(focusMode?.enabled);
  const activeProfile = focusMode?.activeProfile || "Do Not Disturb";

  const handleToggleProfile = (profileName) => {
    soundEngine.playClick();
    if (enabled && activeProfile === profileName) {
      updateFocusMode({ enabled: false });
    } else {
      updateFocusMode({ enabled: true, activeProfile: profileName });
    }
  };

  return (
    <SettingsPanel
      title="Focus"
      description="Silence alerts and notification banners when you need to concentrate."
      icon="focus"
    >
      <SettingsGroup label="Focus Modes" footer="When a Focus is active, notifications are delivered quietly to Notification Center.">
        {FOCUS_PROFILES.map((profile) => (
          <ToggleSwitch
            key={profile}
            label={profile}
            checked={enabled && activeProfile === profile}
            onChange={() => handleToggleProfile(profile)}
          />
        ))}
      </SettingsGroup>
    </SettingsPanel>
  );
};
