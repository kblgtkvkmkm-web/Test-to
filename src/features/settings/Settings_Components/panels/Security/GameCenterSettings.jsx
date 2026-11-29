import React, { useState, useEffect } from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

const GC_KEY = "macweb_gamecenter_v1";

export const GameCenterSettings = () => {
  const { userProfile } = useSystemPreferences();
  const [gc, setGc] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(GC_KEY) || "null");
      if (saved) return saved;
    } catch {}
    return { enabled: true, nickname: userProfile?.username || "alex", nearbyPlayers: true };
  });

  useEffect(() => {
    try {
      localStorage.setItem(GC_KEY, JSON.stringify(gc));
    } catch {}
  }, [gc]);

  return (
    <SettingsPanel
      title="Game Center"
      description="Manage your local Game Center profile, nickname, and multiplayer preferences."
      icon="gamecenter"
    >
      <SettingsGroup label="Game Center">
        <ToggleSwitch
          label="Game Center"
          description={gc.enabled ? `Signed in locally as @${gc.nickname}` : "Sign in to track simulated achievements"}
          checked={Boolean(gc.enabled)}
          onChange={(e) => {
            soundEngine.playClick();
            setGc((prev) => ({ ...prev, enabled: e.target.checked }));
          }}
        />
        {gc.enabled && (
          <>
            <SettingsRow label="Nickname">
              <input
                type="text"
                className="ctrl-select"
                style={{ minWidth: "9rem", backgroundImage: "none", paddingRight: "0.65rem" }}
                value={gc.nickname}
                onChange={(e) => setGc((prev) => ({ ...prev, nickname: e.target.value }))}
              />
            </SettingsRow>
            <ToggleSwitch
              label="Nearby Players"
              description="Allow local multiplayer discovery on the same network"
              checked={Boolean(gc.nearbyPlayers)}
              onChange={(e) => {
                soundEngine.playClick();
                setGc((prev) => ({ ...prev, nearbyPlayers: e.target.checked }));
              }}
            />
          </>
        )}
      </SettingsGroup>
    </SettingsPanel>
  );
};
