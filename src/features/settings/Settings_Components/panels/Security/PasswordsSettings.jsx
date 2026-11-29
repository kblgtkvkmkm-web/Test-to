import React, { useState, useEffect } from "react";
import { soundEngine } from "@/core/audio/soundEngine";
import { useSystemPreferences } from "@/core/providers";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

const PASSWORDS_KEY = "macweb_passwords_prefs_v1";

export const PasswordsSettings = () => {
  const { pushNotification } = useSystemPreferences();
  const [state, setState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PASSWORDS_KEY) || "null");
      if (saved) return saved;
    } catch {}
    return {
      autoFill: true,
      touchId: true,
      strong: true,
      monitor: true,
      entries: [
        { id: "pw-1", site: "icloud.local", username: "alex@icloud.local", password: "••••••••••••" },
        { id: "pw-2", site: "github.local", username: "developer", password: "••••••••••••" },
      ],
    };
  });
  const [showVault, setShowVault] = useState(false);
  const [revealedId, setRevealedId] = useState(null);
  const [newSite, setNewSite] = useState("");
  const [newUser, setNewUser] = useState("");
  const [newPass, setNewPass] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(PASSWORDS_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const togglePref = (key) => (e) => {
    soundEngine.playClick();
    setState((prev) => ({ ...prev, [key]: e.target.checked }));
  };

  const handleAddEntry = (e) => {
    e.preventDefault();
    if (!newSite.trim() || !newUser.trim() || !newPass.trim()) return;
    soundEngine.playClick();
    setState((prev) => ({
      ...prev,
      entries: [
        ...prev.entries,
        { id: `pw-${Date.now()}`, site: newSite.trim(), username: newUser.trim(), password: newPass },
      ],
    }));
    setNewSite("");
    setNewUser("");
    setNewPass("");
  };

  return (
    <SettingsPanel
      title="Passwords"
      description="Manage saved local demo credentials and AutoFill security preferences."
      icon="passwords"
    >
      <SettingsGroup>
        <SettingsRow label="Saved Passwords" chevron onClick={() => { soundEngine.playClick(); setShowVault((v) => !v); }}>
          <span className="sr-badge sr-badge--gray">{showVault ? "Hide" : `${state.entries.length} Saved`}</span>
        </SettingsRow>
        {showVault && (
          <div style={{ padding: "0.75rem 0.9rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            {state.entries.map((entry) => (
              <div key={entry.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", padding: "0.45rem 0.6rem", borderRadius: "0.5rem", background: "rgba(128,128,128,0.12)" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.82rem" }}>{entry.site}</div>
                  <div style={{ fontSize: "0.74rem", opacity: 0.72 }}>
                    {entry.username} · {revealedId === entry.id ? entry.password : "••••••••"}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.35rem" }}>
                  <button
                    type="button"
                    className="ctrl-button"
                    onClick={() => {
                      soundEngine.playClick();
                      setRevealedId(revealedId === entry.id ? null : entry.id);
                    }}
                  >
                    {revealedId === entry.id ? "Hide" : "Reveal"}
                  </button>
                  <button
                    type="button"
                    className="ctrl-button"
                    onClick={() => {
                      soundEngine.playClick();
                      navigator.clipboard?.writeText(entry.password);
                      pushNotification({ app: "Passwords", title: "Copied", body: `${entry.site} password copied.`, icon: "🔑" });
                    }}
                  >
                    Copy
                  </button>
                  <button
                    type="button"
                    className="ctrl-button"
                    style={{ color: "#ff453a" }}
                    onClick={() => {
                      soundEngine.playClick();
                      setState((prev) => ({ ...prev, entries: prev.entries.filter((x) => x.id !== entry.id) }));
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <form onSubmit={handleAddEntry} style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "0.25rem" }}>
              <input type="text" className="ctrl-select" style={{ flex: 1, minWidth: "7rem", backgroundImage: "none", paddingRight: "0.6rem" }} placeholder="Website (e.g. site.local)" value={newSite} onChange={(e) => setNewSite(e.target.value)} />
              <input type="text" className="ctrl-select" style={{ flex: 1, minWidth: "7rem", backgroundImage: "none", paddingRight: "0.6rem" }} placeholder="Username" value={newUser} onChange={(e) => setNewUser(e.target.value)} />
              <input type="password" className="ctrl-select" style={{ flex: 1, minWidth: "7rem", backgroundImage: "none", paddingRight: "0.6rem" }} placeholder="Demo Password" value={newPass} onChange={(e) => setNewPass(e.target.value)} />
              <button type="submit" className="ctrl-button" style={{ background: "var(--accent-color, #0a84ff)", color: "#fff", borderColor: "transparent" }}>Add</button>
            </form>
          </div>
        )}
      </SettingsGroup>
      <SettingsGroup label="AutoFill & Security">
        <ToggleSwitch label="AutoFill Passwords" checked={Boolean(state.autoFill)} onChange={togglePref("autoFill")} />
        <ToggleSwitch label="Use Touch ID for Passwords" checked={Boolean(state.touchId)} onChange={togglePref("touchId")} />
        <ToggleSwitch label="Suggest Strong Passwords" checked={Boolean(state.strong)} onChange={togglePref("strong")} />
        <ToggleSwitch label="Detect Compromised Passwords" description="Alerts you locally if a saved demo password is weak or reused" checked={Boolean(state.monitor)} onChange={togglePref("monitor")} />
      </SettingsGroup>
    </SettingsPanel>
  );
};