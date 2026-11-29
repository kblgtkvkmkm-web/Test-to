import React, { useState } from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, ToggleSwitch } from "../../SettingsPanel";
import { LockIcon, WifiSignalIcon, HotspotLinkIcon, CheckmarkIcon, MoreIcon } from "../../SettingsIcons";
import wifiIcon from "./../../../../../assets/icons/Settings_menuSections/Network/Wi-Fi.png";

const HelpIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />
  </svg>
);

const NetworkRow = ({ name, secured, signal, connected, onSelect, onMore, isHotspot }) => (
  <div
    className="apple-list-row"
    style={{ cursor: onSelect ? "pointer" : "default" }}
    onClick={onSelect}
  >
    <div className="row-left-content">
      <div className="checkmark-gutter">
        {connected && <CheckmarkIcon />}
      </div>
      <span className="apple-network-name">{name}</span>
    </div>
    <div className="row-right-content">
      {secured && <LockIcon />}
      {isHotspot ? <HotspotLinkIcon /> : <WifiSignalIcon level={signal} />}
      {onMore && (
        <button
          type="button"
          className="apple-icon-circle-btn"
          onClick={(e) => {
            e.stopPropagation();
            onMore();
          }}
        >
          <MoreIcon />
        </button>
      )}
    </div>
  </div>
);

const ToggleRow = ({ label, description, checked, onChange }) => (
  <div className="apple-system-toggle-row">
    <div className="toggle-text-block">
      <span className="toggle-main-label">{label}</span>
      {description && <p className="toggle-hint-desc">{description}</p>}
    </div>
    <div className="toggle-action-block">
      <ToggleSwitch checked={checked} onChange={onChange} />
    </div>
  </div>
);

export const WiFiSettings = () => {
  const { connectivity, toggleWifi, connectWifiNetwork, pushNotification } = useSystemPreferences();
  const [askToJoin, setAskToJoin] = useState(false);
  const [askToJoinHotspots, setAskToJoinHotspots] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const wifiEnabled = connectivity?.wifi !== false;
  const activeNetworkName = connectivity?.wifiNetwork || "Home Fiber 6E";
  const knownNetworks = connectivity?.knownNetworks || [];

  const handleConnect = (name) => {
    soundEngine.playClick();
    connectWifiNetwork(name);
    pushNotification({
      app: "Wi-Fi",
      title: `Connected to "${name}"`,
      body: "IP Address: 192.168.1.42 • Wi-Fi 6E",
      icon: "📶",
    });
  };

  return (
    <SettingsPanel
      title="Wi‑Fi"
      description="Connect to wireless networks and manage your Wi-Fi settings"
      icon="wifi"
    >
      <div className="wifi-settings-wrapper">
        <div className="apple-settings-block">
          <SettingsGroup>
            <div className="apple-wifi-header-row">
              <div className="wifi-title-wrapper">
                <div className={`wifi-status-icon-blue ${!wifiEnabled ? "disabled" : ""}`}>
                  <img src={wifiIcon} alt="Wi-Fi" />
                </div>
                <span className="apple-label-main">Wi‑Fi</span>
              </div>
              <ToggleSwitch
                checked={wifiEnabled}
                onChange={() => {
                  soundEngine.playClick();
                  toggleWifi();
                }}
              />
            </div>

            {wifiEnabled && (
              <div className="apple-wifi-connected-card">
                <div className="connected-card-left">
                  <span className="apple-status-dot-green" />
                  <div className="connected-meta">
                    <span className="network-title-bold">{activeNetworkName}</span>
                    <span className="network-subtitle-status">
                      {showDetails ? "192.168.1.42 • Router 192.168.1.1" : "Connected"}
                    </span>
                  </div>
                </div>
                <div className="connected-card-right">
                  <LockIcon />
                  <WifiSignalIcon level={3} />
                  <button
                    type="button"
                    className="apple-btn-secondary"
                    onClick={() => {
                      soundEngine.playClick();
                      setShowDetails((v) => !v);
                    }}
                  >
                    {showDetails ? "Hide" : "Details…"}
                  </button>
                </div>
              </div>
            )}
          </SettingsGroup>
        </div>

        {wifiEnabled && (
          <>
            <div className="apple-section-container">
              <div className="apple-section-header">Personal Hotspots</div>
              <SettingsGroup>
                <NetworkRow
                  name="iPhone"
                  secured={true}
                  signal={3}
                  connected={activeNetworkName === "iPhone"}
                  isHotspot={true}
                  onSelect={() => handleConnect("iPhone")}
                />
              </SettingsGroup>
            </div>

            <div className="apple-section-container">
              <div className="apple-section-header">Known Networks</div>
              <SettingsGroup>
                {knownNetworks.map((net) => (
                  <NetworkRow
                    key={net.id}
                    {...net}
                    connected={activeNetworkName === net.name}
                    onSelect={() => handleConnect(net.name)}
                    onMore={() => handleConnect(net.name)}
                  />
                ))}
              </SettingsGroup>
            </div>

            <div className="apple-section-container">
              <SettingsGroup>
                <ToggleRow
                  label="Ask to join networks"
                  description="Known networks will be joined automatically. If no known networks are available, you will have to manually select a network."
                  checked={askToJoin}
                  onChange={() => setAskToJoin(!askToJoin)}
                />
                <ToggleRow
                  label="Ask to join hotspots"
                  description="Allow this Mac to automatically discover nearby personal hotspots when no Wi‑Fi network is available."
                  checked={askToJoinHotspots}
                  onChange={() => setAskToJoinHotspots(!askToJoinHotspots)}
                />
              </SettingsGroup>
            </div>

            <div className="apple-footer-controls">
              <button type="button" className="apple-btn-help-circle" aria-label="Help">
                <HelpIcon />
              </button>
              <button
                type="button"
                className="apple-btn-action-panel"
                onClick={() => {
                  soundEngine.playClick();
                  setShowDetails((v) => !v);
                }}
              >
                Advanced…
              </button>
            </div>
          </>
        )}
      </div>
    </SettingsPanel>
  );
};