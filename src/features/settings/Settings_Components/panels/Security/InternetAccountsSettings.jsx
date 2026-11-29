import React, { useState, useEffect } from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow } from "../../SettingsPanel";

const ACCOUNTS_KEY = "macweb_internet_accounts_v1";

export const InternetAccountsSettings = () => {
  const { userProfile } = useSystemPreferences();
  const [accounts, setAccounts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "null");
      if (Array.isArray(saved)) return saved;
    } catch {}
    return [
      { id: "acc-icloud", provider: "iCloud", email: `${userProfile?.username || "alex"}@icloud.local`, enabled: true },
    ];
  });
  const [adding, setAdding] = useState(false);
  const [provider, setProvider] = useState("Exchange");
  const [email, setEmail] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch {}
  }, [accounts]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    soundEngine.playClick();
    setAccounts((prev) => [
      ...prev,
      { id: `acc-${Date.now()}`, provider, email: email.trim(), enabled: true },
    ]);
    setEmail("");
    setAdding(false);
  };

  return (
    <SettingsPanel
      title="Internet Accounts"
      description="Manage local Mail, Calendar, Contacts, and Notes account integrations."
      icon="internetaccounts"
    >
      <SettingsGroup label="Accounts">
        {accounts.map((acc) => (
          <SettingsRow
            key={acc.id}
            label={acc.provider}
            description={acc.id === "acc-icloud" ? `${userProfile?.username || "alex"}@icloud.local` : acc.email}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
              <input
                type="checkbox"
                checked={acc.enabled}
                onChange={(e) => {
                  soundEngine.playClick();
                  setAccounts((prev) => prev.map((a) => (a.id === acc.id ? { ...a, enabled: e.target.checked } : a)));
                }}
              />
              {acc.id !== "acc-icloud" && (
                <button
                  type="button"
                  className="ctrl-button"
                  style={{ color: "#ff453a" }}
                  onClick={() => {
                    soundEngine.playClick();
                    setAccounts((prev) => prev.filter((a) => a.id !== acc.id));
                  }}
                >
                  Remove
                </button>
              )}
            </div>
          </SettingsRow>
        ))}
        <SettingsRow label="Add Account…" chevron onClick={() => { soundEngine.playClick(); setAdding((v) => !v); }} />
        {adding && (
          <form onSubmit={handleAdd} style={{ padding: "0.75rem 0.9rem", display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
            <select className="ctrl-select" value={provider} onChange={(e) => setProvider(e.target.value)}>
              <option value="Exchange">Microsoft Exchange</option>
              <option value="Google">Google</option>
              <option value="Yahoo">Yahoo!</option>
              <option value="CalDAV">Other Mail / CalDAV</option>
            </select>
            <input
              type="email"
              className="ctrl-select"
              style={{ flex: 1, minWidth: "10rem", backgroundImage: "none", paddingRight: "0.65rem" }}
              placeholder="account@domain.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="ctrl-button" style={{ background: "var(--accent-color, #0a84ff)", color: "#fff", borderColor: "transparent" }}>
              Add
            </button>
          </form>
        )}
      </SettingsGroup>
    </SettingsPanel>
  );
};
