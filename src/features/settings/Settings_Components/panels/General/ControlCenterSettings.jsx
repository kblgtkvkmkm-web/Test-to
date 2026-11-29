import React from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

export const ControlCenterSettings = ({ mode = "controlcenter" }) => {
  const {
    hardwarePrefs,
    updateHardwarePrefs,
    menuBarPrefs,
    updateMenuBarPrefs,
    appearancePrefs,
    updateAppearancePrefs,
  } = useSystemPreferences();
  const cc = hardwarePrefs?.controlCenter || {};

  const toggle = (key) => (e) => {
    soundEngine.playClick();
    updateHardwarePrefs("controlCenter", { [key]: e.target.checked });
  };

  const toggleMenuBar = (key) => (e) => {
    soundEngine.playClick();
    updateMenuBarPrefs({ [key]: e.target.checked });
  };

  return (
    <SettingsPanel
      title={mode === "menubar" ? "Menu Bar" : "Control Center"}
      description="Choose which status modules, clock options, and glass style appear in the top Menu Bar."
      icon="controlcenter"
    >
      <SettingsGroup label="Control Center & Status Modules">
        <ToggleSwitch
          label="Show Wi-Fi in Menu Bar"
          checked={cc.showWifi !== false}
          onChange={toggle("showWifi")}
        />
        <ToggleSwitch
          label="Show Battery Status in Menu Bar"
          checked={cc.showBattery !== false}
          onChange={toggle("showBattery")}
        />
        <ToggleSwitch
          label="Show Battery Percentage"
          checked={menuBarPrefs?.showBatteryPercent !== false}
          onChange={toggleMenuBar("showBatteryPercent")}
        />
        <ToggleSwitch
          label="Show Active Focus Indicator"
          checked={cc.showFocus !== false}
          onChange={toggle("showFocus")}
        />
        <ToggleSwitch
          label="Show Spotlight Search Icon"
          checked={menuBarPrefs?.showSearch !== false}
          onChange={toggleMenuBar("showSearch")}
        />
      </SettingsGroup>

      <SettingsGroup label="Menu Bar Clock & Style">
        <ToggleSwitch
          label="Show Day of Week"
          checked={menuBarPrefs?.showDayOfWeek !== false}
          onChange={toggleMenuBar("showDayOfWeek")}
        />
        <ToggleSwitch
          label="Display Time with Seconds"
          checked={Boolean(menuBarPrefs?.showSeconds)}
          onChange={toggleMenuBar("showSeconds")}
        />
        <ToggleSwitch
          label="Show AM/PM Indicator"
          checked={menuBarPrefs?.showAmPm !== false}
          onChange={toggleMenuBar("showAmPm")}
        />
        <SettingsRow label="Menu Bar Background">
          <select
            className="ctrl-select"
            value={appearancePrefs?.menuBarStyle || "translucent"}
            onChange={(e) => {
              soundEngine.playClick();
              updateAppearancePrefs({ menuBarStyle: e.target.value });
            }}
          >
            <option value="translucent">Translucent Glass</option>
            <option value="solid">Solid Bar</option>
          </select>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};
