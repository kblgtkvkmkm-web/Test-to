import React, { useState } from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

export const PrivacySettings = ({ onNavigateTab }) => {
  const { hardwarePrefs, updateHardwarePrefs } = useSystemPreferences();
  const privacy = hardwarePrefs?.privacy || {};

  return (
    <SettingsPanel
      title="Privacy & Security"
      description="Manage local firewall, location preferences, and browser-stored OS state."
      icon="security"
    >
      <SettingsGroup label="Security">
        <ToggleSwitch
          label="Application Firewall"
          description="Blocks unauthorized incoming connections in simulated mode"
          checked={privacy.firewall !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateHardwarePrefs("privacy", { firewall: e.target.checked });
          }}
        />
        <SettingsRow
          label="Lock Screen & Local Passcode"
          chevron
          onClick={() => onNavigateTab?.("loginpassword")}
        />
      </SettingsGroup>

      <SettingsGroup label="Privacy">
        <ToggleSwitch
          label="Location Services"
          description="Allow simulated Weather and Maps apps to detect saved region"
          checked={privacy.locationServices !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateHardwarePrefs("privacy", { locationServices: e.target.checked });
          }}
        />
        <ToggleSwitch
          label="Keep Analytics Local"
          description="All desktop preferences and sessions remain strictly in local browser storage"
          checked={privacy.analyticsOptOut !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateHardwarePrefs("privacy", { analyticsOptOut: e.target.checked });
          }}
        />
      </SettingsGroup>
    </SettingsPanel>
  );
};
