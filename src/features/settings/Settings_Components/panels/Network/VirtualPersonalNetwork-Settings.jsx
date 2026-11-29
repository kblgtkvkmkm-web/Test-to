import React, { useState, useEffect } from "react";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

const VPN_KEY = "macweb_vpn_prefs_v1";

export const VPNSettings = () => {
  const [vpn, setVpn] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(VPN_KEY) || "null");
      if (saved) return saved;
    } catch {}
    return { connected: false, server: "wireguard.local", encryption: "ChaCha20-Poly1305" };
  });
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(VPN_KEY, JSON.stringify(vpn));
    } catch {}
  }, [vpn]);

  return (
    <SettingsPanel title="VPN" description="Manage simulated WireGuard and IKEv2 VPN tunnels." icon="vpn">
      <SettingsGroup>
        <ToggleSwitch
          label="VPN Tunnel"
          description={vpn.connected ? `Connected to ${vpn.server}` : "Disconnected"}
          checked={Boolean(vpn.connected)}
          onChange={(e) => {
            soundEngine.playClick();
            setVpn((p) => ({ ...p, connected: e.target.checked }));
          }}
        />
      </SettingsGroup>
      <SettingsGroup label="Configuration">
        <SettingsRow label="Server" value={vpn.server || "Not configured"} />
        <SettingsRow label="Encryption" value={vpn.encryption} />
        <SettingsRow
          label="Configure VPN…"
          chevron
          onClick={() => {
            soundEngine.playClick();
            setEditing((v) => !v);
          }}
        />
        {editing && (
          <div style={{ padding: "0.75rem 0.9rem", display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
            <input
              type="text"
              className="ctrl-select"
              style={{ flex: 1, minWidth: "9rem", backgroundImage: "none", paddingRight: "0.65rem" }}
              value={vpn.server}
              onChange={(e) => setVpn((p) => ({ ...p, server: e.target.value }))}
              placeholder="vpn.example.local"
            />
            <select
              className="ctrl-select"
              value={vpn.encryption}
              onChange={(e) => setVpn((p) => ({ ...p, encryption: e.target.value }))}
            >
              <option value="ChaCha20-Poly1305">ChaCha20-Poly1305</option>
              <option value="AES-256-GCM">AES-256-GCM</option>
            </select>
          </div>
        )}
      </SettingsGroup>
    </SettingsPanel>
  );
};