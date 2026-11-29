import React from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

export const SoundSettings = () => {
  const { soundPrefs, updateSoundPrefs } = useSystemPreferences();

  const toggleCategory = (cat) => (e) => {
    updateSoundPrefs({
      categories: {
        [cat]: e.target.checked,
      },
    });
  };

  return (
    <SettingsPanel title="Sound" description="Manage system sound effects and master volume" icon="sound">
      <SettingsGroup label="Output">
        <SettingsRow label="Output Device">
          <select
            className="ctrl-select"
            value={soundPrefs.outputDevice || "MacBook Pro Speakers"}
            onChange={(e) => updateSoundPrefs({ outputDevice: e.target.value })}
          >
            <option>MacBook Pro Speakers</option>
            <option>External Headphones</option>
            <option>Browser Web Audio</option>
          </select>
        </SettingsRow>

        <SettingsRow label={`Output Volume (${Math.round((soundPrefs.masterVolume ?? 0.65) * 100)}%)`}>
          <input
            type="range"
            className="ctrl-range"
            min="0"
            max="1"
            step="0.02"
            value={soundPrefs.muted ? 0 : soundPrefs.masterVolume ?? 0.65}
            onChange={(e) => {
              const v = Number(e.target.value);
              updateSoundPrefs({ masterVolume: v, muted: v === 0 });
            }}
          />
        </SettingsRow>

        <ToggleSwitch
          label="Mute All System Sounds"
          checked={Boolean(soundPrefs.muted)}
          onChange={(e) => updateSoundPrefs({ muted: e.target.checked })}
        />
      </SettingsGroup>

      <SettingsGroup label="Sound Effects">
        <ToggleSwitch
          label="Enable System Sound Engine"
          checked={soundPrefs.enabled !== false}
          onChange={(e) => updateSoundPrefs({ enabled: e.target.checked })}
        />
        <ToggleSwitch
          label="System Chimes (Lock, Unlock, Startup)"
          checked={soundPrefs.categories?.system !== false}
          onChange={toggleCategory("system")}
        />
        <ToggleSwitch
          label="Window Actions (Open, Close, Minimize)"
          checked={soundPrefs.categories?.windows !== false}
          onChange={toggleCategory("windows")}
        />
        <ToggleSwitch
          label="Alerts & Notifications"
          checked={soundPrefs.categories?.alerts !== false}
          onChange={toggleCategory("alerts")}
        />
        <ToggleSwitch
          label="User Interface Clicks & Trash"
          checked={soundPrefs.categories?.ui !== false}
          onChange={toggleCategory("ui")}
        />
        <SettingsRow label="Preview">
          <button
            type="button"
            onClick={() => soundEngine.playNotification()}
            style={{
              padding: "0.38rem 0.78rem",
              borderRadius: "0.5rem",
              border: "none",
              background: "var(--accent-color, #0a84ff)",
              color: "#fff",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Test Alert Sound
          </button>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};
