import React from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, ToggleSwitch, SettingsRow } from "../../SettingsPanel";

export const EnergySaverSettings = () => {
  const { batteryPrefs, updateBatteryPrefs, desktopPrefs, updateDesktopPrefs } = useSystemPreferences();

  return (
    <SettingsPanel
      title="Battery & Energy"
      description="Optimize battery health, Low Power Mode, and display sleep intervals."
      icon="energysaver"
    >
      <SettingsGroup label="Battery Health & Usage">
        <div style={{ padding: "0.85rem 0.9rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>Battery Health: Normal</div>
            <div style={{ fontSize: "0.75rem", opacity: 0.72, marginTop: "0.15rem" }}>
              Maximum Capacity: 98% · Power Source: Power Adapter
            </div>
          </div>
          <span className="sr-badge sr-badge--green">100%</span>
        </div>
        <ToggleSwitch
          label="Low Power Mode"
          description="Reduces energy usage to maximize battery life"
          checked={Boolean(batteryPrefs?.lowPowerMode)}
          onChange={(e) => {
            soundEngine.playClick();
            updateBatteryPrefs({ lowPowerMode: e.target.checked });
          }}
        />
        <ToggleSwitch
          label="Optimized Battery Charging"
          description="Learns your daily charging routine to reduce battery aging"
          checked={batteryPrefs?.optimizedCharging !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateBatteryPrefs({ optimizedCharging: e.target.checked });
          }}
        />
      </SettingsGroup>

      <SettingsGroup label="Display & Wake Options">
        <SettingsRow label="Turn display off after">
          <select
            className="ctrl-select"
            value={String(batteryPrefs?.displaySleepMinutes ?? 10)}
            onChange={(e) => {
              soundEngine.playClick();
              updateBatteryPrefs({ displaySleepMinutes: Number(e.target.value) });
            }}
          >
            <option value="2">2 minutes</option>
            <option value="5">5 minutes</option>
            <option value="10">10 minutes</option>
            <option value="15">15 minutes</option>
            <option value="0">Never</option>
          </select>
        </SettingsRow>
        <ToggleSwitch
          label="Slightly dim the display on battery"
          checked={batteryPrefs?.dimOnBattery !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateBatteryPrefs({ dimOnBattery: e.target.checked });
            if (e.target.checked && (desktopPrefs?.brightness ?? 100) > 85) {
              updateDesktopPrefs({ brightness: 85 });
            }
          }}
        />
        <ToggleSwitch
          label="Wake for network access"
          checked={batteryPrefs?.wakeForNetwork !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateBatteryPrefs({ wakeForNetwork: e.target.checked });
          }}
        />
      </SettingsGroup>
    </SettingsPanel>
  );
};
