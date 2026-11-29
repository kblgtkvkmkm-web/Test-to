import React, { useRef, useState } from "react";
import { useSystemPreferences, AVATAR_PRESETS } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow } from "../../SettingsPanel";

export const UsersgroupsSettings = () => {
  const { userProfile, updateUserProfile, lockScreen } = useSystemPreferences();
  const [nameInput, setNameInput] = useState(userProfile.displayName || "Alex Rivera");
  const fileRef = useRef(null);

  const activePreset =
    AVATAR_PRESETS.find((a) => a.id === userProfile.avatarId) || AVATAR_PRESETS[0];

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateUserProfile({ customAvatarUrl: String(reader.result || "") });
      soundEngine.playClick();
    };
    reader.readAsDataURL(file);
  };

  return (
    <SettingsPanel title="Users & Groups" description="Customize your display name and profile picture shown on the Lock Screen" icon="users">
      <SettingsGroup label="Current User">
        <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", padding: "0.85rem" }}>
          <div
            style={{
              width: "3.4rem",
              height: "3.4rem",
              borderRadius: "50%",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: activePreset.bg,
              fontSize: "1.6rem",
              flexShrink: 0,
            }}
          >
            {userProfile.customAvatarUrl ? (
              <img
                src={userProfile.customAvatarUrl}
                alt={userProfile.displayName}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              activePreset.emoji
            )}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{userProfile.displayName}</div>
            <div style={{ fontSize: "0.78rem", opacity: 0.68 }}>Administrator · @{userProfile.username || "user"}</div>
          </div>
          <button
            type="button"
            onClick={lockScreen}
            style={{
              padding: "0.35rem 0.7rem",
              borderRadius: "0.45rem",
              border: "1px solid rgba(255,255,255,0.16)",
              background: "rgba(255,255,255,0.08)",
              color: "inherit",
              fontSize: "0.75rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Test on Lock Screen
          </button>
        </div>

        <SettingsRow label="Display Name">
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <input
              type="text"
              className="ctrl-select"
              style={{ minWidth: "10rem" }}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
            />
            <button
              type="button"
              onClick={() => {
                const clean = nameInput.trim();
                if (!clean) return;
                updateUserProfile({ displayName: clean });
                soundEngine.playClick();
              }}
              style={{
                padding: "0.32rem 0.7rem",
                borderRadius: "0.45rem",
                border: "none",
                background: "var(--accent-color, #0a84ff)",
                color: "#fff",
                fontSize: "0.76rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Save
            </button>
          </div>
        </SettingsRow>

        <SettingsRow label="Avatar">
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
            {AVATAR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                title={preset.label}
                onClick={() => {
                  soundEngine.playClick();
                  updateUserProfile({ avatarId: preset.id, customAvatarUrl: "" });
                }}
                style={{
                  width: "2rem",
                  height: "2rem",
                  borderRadius: "50%",
                  border:
                    !userProfile.customAvatarUrl && userProfile.avatarId === preset.id
                      ? "2px solid var(--accent-color, #0a84ff)"
                      : "1px solid rgba(255,255,255,0.2)",
                  background: preset.bg,
                  cursor: "pointer",
                  fontSize: "1rem",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {preset.emoji}
              </button>
            ))}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              style={{ display: "none" }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              style={{
                padding: "0.28rem 0.6rem",
                borderRadius: "0.45rem",
                border: "1px solid rgba(255,255,255,0.16)",
                background: "rgba(255,255,255,0.08)",
                color: "inherit",
                fontSize: "0.74rem",
                cursor: "pointer",
              }}
            >
              Upload…
            </button>
          </div>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};
