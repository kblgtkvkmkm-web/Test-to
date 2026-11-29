import React from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

export const MouseSettings = () => {
  const { hardwarePrefs, updateHardwarePrefs } = useSystemPreferences();
  const mouse = hardwarePrefs?.mouse || {};

  return (
    <SettingsPanel
      title="Trackpad & Mouse"
      description="Adjust tracking speed, scrolling, secondary click, and touch long-press timing."
      icon="mouse"
    >
      <SettingsGroup label="Tracking">
        <SettingsRow label={`Tracking Speed (${mouse.speed ?? 55})`}>
          <input
            type="range"
            min="1"
            max="100"
            value={mouse.speed ?? 55}
            onChange={(e) => updateHardwarePrefs("mouse", { speed: Number(e.target.value) })}
            className="ctrl-range"
          />
        </SettingsRow>
        <ToggleSwitch
          label="Pointer Acceleration"
          checked={mouse.acceleration !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateHardwarePrefs("mouse", { acceleration: e.target.checked });
          }}
        />
      </SettingsGroup>

      <SettingsGroup label="Touch & Context Click">
        <SettingsRow label="Touch Long-Press Timing" description="Hold duration to open desktop & Dock context menus on phone/tablet">
          <select
            className="ctrl-select"
            value={String(mouse.longPressDelay || 480)}
            onChange={(e) => {
              soundEngine.playClick();
              updateHardwarePrefs("mouse", { longPressDelay: Number(e.target.value) });
            }}
          >
            <option value="350">Fast (350 ms)</option>
            <option value="480">Default (480 ms)</option>
            <option value="650">Relaxed (650 ms)</option>
          </select>
        </SettingsRow>
        <ToggleSwitch
          label="Natural Scroll Direction"
          description="Scroll content in the direction of finger movement"
          checked={mouse.naturalScroll !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateHardwarePrefs("mouse", { naturalScroll: e.target.checked });
          }}
        />
        <ToggleSwitch
          label="Secondary Click"
          checked={mouse.secondaryClick !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateHardwarePrefs("mouse", { secondaryClick: e.target.checked });
          }}
        />
      </SettingsGroup>
    </SettingsPanel>
  );
};