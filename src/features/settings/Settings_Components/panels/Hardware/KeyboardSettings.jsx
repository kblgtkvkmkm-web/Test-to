import React from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

export const KeyboardSettings = () => {
  const { hardwarePrefs, updateHardwarePrefs } = useSystemPreferences();
  const kb = hardwarePrefs?.keyboard || {};

  return (
    <SettingsPanel
      title="Keyboard"
      description="Adjust keyboard repeat rate, delay, and active text input source."
      icon="keyboard"
    >
      <SettingsGroup label="Key Repeat & Input">
        <SettingsRow label="Key Repeat">
          <select
            className="ctrl-select"
            value={kb.keyRepeat || "fast"}
            onChange={(e) => {
              soundEngine.playClick();
              updateHardwarePrefs("keyboard", { keyRepeat: e.target.value });
            }}
          >
            <option value="fast">Fast</option>
            <option value="medium-fast">Medium Fast</option>
            <option value="medium">Medium</option>
            <option value="slow">Slow</option>
            <option value="off">Off</option>
          </select>
        </SettingsRow>
        <SettingsRow label="Delay Until Repeat">
          <select
            className="ctrl-select"
            value={kb.delay || "short"}
            onChange={(e) => {
              soundEngine.playClick();
              updateHardwarePrefs("keyboard", { delay: e.target.value });
            }}
          >
            <option value="short">Short</option>
            <option value="medium-short">Medium Short</option>
            <option value="medium">Medium</option>
            <option value="long">Long</option>
          </select>
        </SettingsRow>
        <SettingsRow label="Active Input Source">
          <select
            className="ctrl-select"
            value={kb.inputSource || "ABC"}
            onChange={(e) => {
              soundEngine.playClick();
              updateHardwarePrefs("keyboard", { inputSource: e.target.value });
            }}
          >
            <option value="ABC">U.S. (ABC)</option>
            <option value="Arabic">Arabic</option>
            <option value="Spanish">Spanish</option>
            <option value="French">French</option>
            <option value="German">German</option>
            <option value="Romaji">Japanese – Romaji</option>
          </select>
        </SettingsRow>
        <ToggleSwitch
          label="Show Input badge on Lock Screen"
          checked={kb.showInputMenu !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateHardwarePrefs("keyboard", { showInputMenu: e.target.checked });
          }}
        />
      </SettingsGroup>
    </SettingsPanel>
  );
};
