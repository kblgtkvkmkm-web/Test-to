import React from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

export const LockscreenSettings = ({ onNavigateTab }) => {
  const {
    lockWallpaper,
    userProfile,
    updateUserProfile,
    lockScreen,
    sleepScreen,
  } = useSystemPreferences();

  return (
    <SettingsPanel title="Lock Screen" description="Configure lock screen wallpaper, hints, and quick actions" icon="lockscreen">
      <SettingsGroup label="Appearance & Security">
        <SettingsRow label="Lock Screen Wallpaper">
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            {lockWallpaper?.value && (
              <img
                src={lockWallpaper.value}
                alt={lockWallpaper.name}
                style={{ width: "3.2rem", height: "2rem", objectFit: "cover", borderRadius: "0.35rem" }}
              />
            )}
            <button
              type="button"
              onClick={() => onNavigateTab?.("wallpaper")}
              style={{
                padding: "0.32rem 0.65rem",
                borderRadius: "0.45rem",
                border: "1px solid rgba(255,255,255,0.16)",
                background: "rgba(255,255,255,0.08)",
                color: "inherit",
                fontSize: "0.76rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Change in Wallpaper…
            </button>
          </div>
        </SettingsRow>

        <ToggleSwitch
          label="Show unlock hint on Lock Screen"
          checked={userProfile.showPasswordHint !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateUserProfile({ showPasswordHint: e.target.checked });
          }}
        />
      </SettingsGroup>

      <SettingsGroup label="Power & Session Actions">
        <SettingsRow label="Lock Session Now">
          <button
            type="button"
            onClick={lockScreen}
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
            Lock Screen
          </button>
        </SettingsRow>
        <SettingsRow label="Put Display to Sleep">
          <button
            type="button"
            onClick={sleepScreen}
            style={{
              padding: "0.38rem 0.78rem",
              borderRadius: "0.5rem",
              border: "1px solid rgba(255,255,255,0.16)",
              background: "rgba(255,255,255,0.08)",
              color: "inherit",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Sleep Display
          </button>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};
