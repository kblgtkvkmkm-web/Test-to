import React, { useState, useEffect } from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

const SCREENSAVER_KEY = "macweb_screensaver_v1";

export const ScreenSaverSettings = () => {
  const { lockScreen } = useSystemPreferences();
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SCREENSAVER_KEY) || "null");
      if (saved) return saved;
    } catch {}
    return { screenSaver: "tahoe-horizon", delay: "5", showClock: true };
  });

  useEffect(() => {
    try {
      localStorage.setItem(SCREENSAVER_KEY, JSON.stringify(prefs));
    } catch {}
  }, [prefs]);

  return (
    <SettingsPanel
      title="Screen Saver"
      description="Choose a screen saver style, activation delay, and clock display."
      icon="screensaver"
    >
      <SettingsGroup label="Screen Saver">
        <SettingsRow label="Style">
          <select
            className="ctrl-select"
            value={prefs.screenSaver}
            onChange={(e) => {
              soundEngine.playClick();
              setPrefs((prev) => ({ ...prev, screenSaver: e.target.value }));
            }}
          >
            <option value="tahoe-horizon">Tahoe Horizon</option>
            <option value="sequoia-drift">Sequoia Drift</option>
            <option value="flurry">Flurry</option>
            <option value="photos">Wallpaper Shuffle</option>
            <option value="none">None</option>
          </select>
        </SettingsRow>
        <SettingsRow label="Start after">
          <select
            className="ctrl-select"
            value={prefs.delay}
            onChange={(e) => {
              soundEngine.playClick();
              setPrefs((prev) => ({ ...prev, delay: e.target.value }));
            }}
          >
            <option value="1">1 minute</option>
            <option value="5">5 minutes</option>
            <option value="10">10 minutes</option>
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="60">1 hour</option>
            <option value="never">Never</option>
          </select>
        </SettingsRow>
        <ToggleSwitch
          label="Show with clock"
          description="Display large Tahoe clock over Lock Screen & Screen Saver"
          checked={Boolean(prefs.showClock)}
          onChange={(e) => {
            soundEngine.playClick();
            setPrefs((prev) => ({ ...prev, showClock: e.target.checked }));
          }}
        />
        <SettingsRow label="Preview Lock & Screen Saver">
          <button
            type="button"
            className="ctrl-button"
            onClick={() => {
              soundEngine.playClick();
              lockScreen();
            }}
          >
            Preview Now
          </button>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};
