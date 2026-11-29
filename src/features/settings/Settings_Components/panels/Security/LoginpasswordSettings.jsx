import React, { useState } from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

export const LoginpasswordSettings = () => {
  const { demoAuth, updateDemoAuth, userProfile, updateUserProfile, pushNotification } =
    useSystemPreferences();

  const [newPasscode, setNewPasscode] = useState("");
  const [hintInput, setHintInput] = useState(userProfile.passwordHint || "");
  const [savedFeedback, setSavedFeedback] = useState("");

  const hasPasscode = Boolean(demoAuth?.passcode);

  const handleSavePasscode = (e) => {
    e.preventDefault();
    soundEngine.playClick();
    updateDemoAuth({ passcode: newPasscode });
    updateUserProfile({
      passwordHint:
        hintInput.trim() ||
        (newPasscode ? "Enter your local demo passcode" : "Tap Unlock or press Return"),
    });
    setNewPasscode("");
    setSavedFeedback(newPasscode ? "Local demo passcode updated." : "Passcode cleared (one-tap unlock active).");
    pushNotification({
      app: "Login Password",
      title: newPasscode ? "Local Demo Passcode Set" : "Passcode Removed",
      body: "Stored locally inside browser storage only.",
      icon: "🔐",
    });
    setTimeout(() => setSavedFeedback(""), 2400);
  };

  return (
    <SettingsPanel
      title="Login Password"
      description="Configure an optional local demo passcode for your simulated Lock Screen."
      icon="loginpassword"
    >
      <SettingsGroup
        label="Local Demo Passcode"
        footer="Simulated browser lock only — never enter a real Apple Account or personal password."
      >
        <SettingsRow label="Status">
          <span className={`sr-badge ${hasPasscode ? "sr-badge--green" : "sr-badge--gray"}`}>
            {hasPasscode ? "Passcode Enabled" : "Instant Unlock"}
          </span>
        </SettingsRow>

        <form onSubmit={handleSavePasscode} style={{ padding: "0.75rem 0.9rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
          <input
            type="password"
            className="ctrl-select"
            style={{ width: "100%", paddingRight: "0.75rem", backgroundImage: "none" }}
            placeholder={hasPasscode ? "New demo passcode (leave blank to clear)" : "Set local demo passcode..."}
            value={newPasscode}
            onChange={(e) => setNewPasscode(e.target.value)}
            autoComplete="new-password"
          />
          <input
            type="text"
            className="ctrl-select"
            style={{ width: "100%", paddingRight: "0.75rem", backgroundImage: "none" }}
            placeholder="Optional unlock hint..."
            value={hintInput}
            onChange={(e) => setHintInput(e.target.value)}
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
            <span style={{ fontSize: "0.75rem", color: "#34c759" }}>{savedFeedback}</span>
            <div style={{ display: "flex", gap: "0.45rem" }}>
              {hasPasscode && (
                <button
                  type="button"
                  className="ctrl-button"
                  onClick={() => {
                    soundEngine.playClick();
                    updateDemoAuth({ passcode: "" });
                    updateUserProfile({ passwordHint: "Tap Unlock or press Return" });
                    setNewPasscode("");
                    setSavedFeedback("Passcode removed.");
                  }}
                >
                  Remove Passcode
                </button>
              )}
              <button
                type="submit"
                className="ctrl-button"
                style={{ background: "var(--accent-color, #0a84ff)", color: "#fff", borderColor: "transparent" }}
              >
                Save Passcode
              </button>
            </div>
          </div>
        </form>

        <ToggleSwitch
          label="Require Passcode on Lock Screen"
          checked={demoAuth?.requireOnLock !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateDemoAuth({ requireOnLock: e.target.checked });
          }}
        />
        <ToggleSwitch
          label="Touch ID Demo Indicator"
          checked={demoAuth?.touchIdDemo !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateDemoAuth({ touchIdDemo: e.target.checked });
          }}
        />
      </SettingsGroup>
    </SettingsPanel>
  );
};
