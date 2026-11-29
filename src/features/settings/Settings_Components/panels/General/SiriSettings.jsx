import React, { useState, useEffect } from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

const SIRI_KEY = "macweb_siri_spotlight_v1";

export const SiriSettings = () => {
  const { setSpotlightOpen } = useSystemPreferences();
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SIRI_KEY) || "null");
      if (saved) return saved;
    } catch {}
    return {
      askSiri: true,
      language: "English",
      voice: "Voice 1",
      searchApps: true,
      searchFiles: true,
      searchCalculator: true,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIRI_KEY, JSON.stringify(prefs));
    } catch {}
  }, [prefs]);

  const toggle = (key) => (e) => {
    soundEngine.playClick();
    setPrefs((prev) => ({ ...prev, [key]: e.target.checked }));
  };

  return (
    <SettingsPanel
      title="Siri & Spotlight"
      description="Configure simulated Siri voice preferences and Spotlight search categories."
      icon="siri"
    >
      <SettingsGroup label="Siri">
        <ToggleSwitch
          label="Ask Siri"
          description="Enable Siri assistant shortcuts"
          checked={Boolean(prefs.askSiri)}
          onChange={toggle("askSiri")}
        />
        <SettingsRow label="Language">
          <select
            className="ctrl-select"
            value={prefs.language}
            onChange={(e) => {
              soundEngine.playClick();
              setPrefs((prev) => ({ ...prev, language: e.target.value }));
            }}
          >
            <option>English</option>
            <option>Español</option>
            <option>Deutsch</option>
            <option>Français</option>
            <option>日本語</option>
          </select>
        </SettingsRow>
        <SettingsRow label="Siri Voice">
          <select
            className="ctrl-select"
            value={prefs.voice}
            onChange={(e) => {
              soundEngine.playClick();
              setPrefs((prev) => ({ ...prev, voice: e.target.value }));
            }}
          >
            <option>Voice 1</option>
            <option>Voice 2</option>
            <option>Voice 3</option>
            <option>Voice 4</option>
          </select>
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup label="Spotlight">
        <ToggleSwitch label="Applications & System Settings" checked={Boolean(prefs.searchApps)} onChange={toggle("searchApps")} />
        <ToggleSwitch label="Finder Files & Folders" checked={Boolean(prefs.searchFiles)} onChange={toggle("searchFiles")} />
        <ToggleSwitch label="Quick Math & Conversions" checked={Boolean(prefs.searchCalculator)} onChange={toggle("searchCalculator")} />
        <SettingsRow label="Open Spotlight Search">
          <button
            type="button"
            className="ctrl-button"
            onClick={() => {
              soundEngine.playClick();
              setSpotlightOpen(true);
            }}
          >
            Launch Spotlight (⌘Space)
          </button>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};
