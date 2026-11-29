import React from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

const APP_LABELS = {
  safari: "Safari",
  vscode: "VS Code",
  notes: "Notes",
  finder: "Finder",
  music: "Music",
  messages: "Messages",
};

export const ScreentimeSettings = () => {
  const { screenTimePrefs, updateScreenTimePrefs } = useSystemPreferences();
  const enabled = screenTimePrefs?.enabled !== false;
  const usage = screenTimePrefs?.appUsageMinutes || {};
  const limits = screenTimePrefs?.appLimits || {};
  const entries = Object.entries(usage).sort((a, b) => b[1] - a[1]);
  const totalMinutes = entries.reduce((sum, [, m]) => sum + m, 0);
  const goalMinutes = screenTimePrefs?.dailyGoalMinutes || 240;

  return (
    <SettingsPanel
      title="Screen Time"
      description="Monitor daily app usage, configure downtime schedules, and manage app time limits."
      icon="screentime"
    >
      <SettingsGroup label="Activity Summary">
        <ToggleSwitch
          label="App & Website Activity"
          description="Track simulated daily usage across macOS Tahoe applications"
          checked={enabled}
          onChange={(e) => {
            soundEngine.playClick();
            updateScreenTimePrefs({ enabled: e.target.checked });
          }}
        />
        {enabled && (
          <div style={{ padding: "0.9rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "0.55rem" }}>
              <span style={{ fontSize: "0.78rem", opacity: 0.72 }}>Daily Average</span>
              <span style={{ fontSize: "1.15rem", fontWeight: 700 }}>
                {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
                <span style={{ fontSize: "0.74rem", fontWeight: 500, opacity: 0.65, marginLeft: "0.45rem" }}>
                  / {Math.floor(goalMinutes / 60)}h goal
                </span>
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
              {entries.map(([appId, mins]) => {
                const pct = Math.min(100, Math.round((mins / Math.max(60, totalMinutes)) * 100));
                return (
                  <div key={appId} style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <span style={{ width: "5.25rem", fontSize: "0.78rem", fontWeight: 500 }}>
                      {APP_LABELS[appId] || appId}
                    </span>
                    <div style={{ flex: 1, height: "0.45rem", borderRadius: "999px", background: "rgba(128,128,128,0.22)", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: "var(--accent-color, #0a84ff)", borderRadius: "999px" }} />
                    </div>
                    <span style={{ width: "3.25rem", textAlign: "right", fontSize: "0.74rem", opacity: 0.75 }}>
                      {mins}m
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </SettingsGroup>

      <SettingsGroup label="Downtime & Limits">
        <SettingsRow label={`Daily Usage Goal (${Math.round(goalMinutes / 60)}h)`}>
          <input
            type="range"
            className="ctrl-range"
            min="60"
            max="480"
            step="30"
            value={goalMinutes}
            onChange={(e) => updateScreenTimePrefs({ dailyGoalMinutes: Number(e.target.value) })}
          />
        </SettingsRow>
        <ToggleSwitch
          label="Scheduled Downtime"
          description="Limit distractions during quiet evening hours"
          checked={Boolean(screenTimePrefs?.downtimeEnabled)}
          onChange={(e) => {
            soundEngine.playClick();
            updateScreenTimePrefs({ downtimeEnabled: e.target.checked });
          }}
        />
        {screenTimePrefs?.downtimeEnabled && (
          <>
            <SettingsRow label="Start Time">
              <input
                type="time"
                className="ctrl-select"
                style={{ backgroundImage: "none", paddingRight: "0.65rem" }}
                value={screenTimePrefs?.downtimeStart || "22:00"}
                onChange={(e) => updateScreenTimePrefs({ downtimeStart: e.target.value })}
              />
            </SettingsRow>
            <SettingsRow label="End Time">
              <input
                type="time"
                className="ctrl-select"
                style={{ backgroundImage: "none", paddingRight: "0.65rem" }}
                value={screenTimePrefs?.downtimeEnd || "07:00"}
                onChange={(e) => updateScreenTimePrefs({ downtimeEnd: e.target.value })}
              />
            </SettingsRow>
          </>
        )}
        <SettingsRow label="Safari Daily Limit">
          <select
            className="ctrl-select"
            value={String(limits.safari ?? 120)}
            onChange={(e) => {
              soundEngine.playClick();
              updateScreenTimePrefs({
                appLimits: { ...limits, safari: Number(e.target.value) },
              });
            }}
          >
            <option value="0">No Limit</option>
            <option value="60">1 hour</option>
            <option value="120">2 hours</option>
            <option value="180">3 hours</option>
          </select>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};
