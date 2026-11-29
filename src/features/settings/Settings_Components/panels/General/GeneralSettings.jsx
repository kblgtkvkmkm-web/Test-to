import React, { useState } from "react";
import { useSystemPreferences, AVATAR_PRESETS } from "@/core/providers";
import { PWAInstallButton } from "@/ui/PWAInstallButton";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow } from "../../SettingsPanel";

export const GeneralSettings = ({ onNavigateTab, initialSubView = "root" }) => {
  const {
    pushNotification,
    languageRegion,
    updateLanguageRegion,
    resetSystemPreferences,
    userProfile,
    demoAuth,
    sharingPrefs,
    updateSharingPrefs,
    loginItems,
    toggleLoginItem,
    softwareUpdatePrefs,
    updateSoftwareUpdatePrefs,
    menuBarPrefs,
    updateMenuBarPrefs,
  } = useSystemPreferences();

  const [subView, setSubView] = useState(initialSubView);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [eraseModalOpen, setEraseModalOpen] = useState(false);
  const [eraseStep, setEraseStep] = useState(1); // 1: Verify Password, 2: Final Erase Warning
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const expectedPasscode = demoAuth?.passcode || "";
  const avatarPreset =
    AVATAR_PRESETS.find((a) => a.id === userProfile?.avatarId) || AVATAR_PRESETS[0];

  const openEraseAssistant = () => {
    soundEngine.playClick();
    setPasswordInput("");
    setPasswordError("");
    setEraseStep(1);
    setEraseModalOpen(true);
  };

  const closeEraseAssistant = () => {
    setEraseModalOpen(false);
    setPasswordInput("");
    setPasswordError("");
    setEraseStep(1);
  };

  const handleVerifyPassword = (e) => {
    e.preventDefault();
    if (expectedPasscode && passwordInput !== expectedPasscode) {
      soundEngine.playError();
      setPasswordError("Incorrect password. Enter your current simulated user password.");
      return;
    }
    if (!expectedPasscode && passwordInput.trim() !== "") {
      soundEngine.playError();
      setPasswordError("No password is set for this local account. Leave the field blank to continue.");
      return;
    }
    soundEngine.playClick();
    setPasswordError("");
    setEraseStep(2);
  };

  const handleCheckForUpdates = () => {
    soundEngine.playClick();
    setCheckingUpdate(true);
    setTimeout(() => {
      const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      updateSoftwareUpdatePrefs({ lastChecked: `Today at ${nowLabel}` });
      setCheckingUpdate(false);
      pushNotification({
        app: "Software Update",
        title: "macOS Tahoe 26.0.1 is up to date",
        body: `Checked at ${nowLabel} · Build 26A344`,
        icon: "⚙️",
      });
    }, 550);
  };

  const BackToGeneral = () => (
    <div style={{ marginBottom: "0.75rem" }}>
      <button
        type="button"
        className="ctrl-button"
        onClick={() => {
          soundEngine.playClick();
          if (initialSubView !== "root") {
            onNavigateTab?.("general");
          } else {
            setSubView("root");
          }
        }}
      >
        ‹ General
      </button>
    </div>
  );

  if (subView === "softwareupdate") {
    return (
      <SettingsPanel
        title="Software Update"
        description="Keep macOS Tahoe up to date with simulated system releases and automatic update preferences."
        icon="settings"
      >
        <BackToGeneral />
        <SettingsGroup label="macOS Tahoe 26.0.1">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", padding: "0.9rem" }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>
                {checkingUpdate ? "Checking for updates..." : "Your Mac is up to date"}
              </div>
              <div style={{ fontSize: "0.76rem", opacity: 0.72, marginTop: "0.2rem" }}>
                macOS Tahoe 26.0.1 (Build 26A344) · Last checked: {softwareUpdatePrefs?.lastChecked || "Today"}
              </div>
            </div>
            <button
              type="button"
              className="ctrl-button"
              disabled={checkingUpdate}
              onClick={handleCheckForUpdates}
            >
              {checkingUpdate ? "Checking..." : "Check Now"}
            </button>
          </div>
        </SettingsGroup>

        <SettingsGroup label="Automatic Updates">
          <SettingsRow label="Download new updates when available">
            <input
              type="checkbox"
              checked={softwareUpdatePrefs?.autoDownload !== false}
              onChange={(e) => {
                soundEngine.playClick();
                updateSoftwareUpdatePrefs({ autoDownload: e.target.checked });
              }}
            />
          </SettingsRow>
          <SettingsRow label="Install macOS updates">
            <input
              type="checkbox"
              checked={softwareUpdatePrefs?.autoInstallMacOS !== false}
              onChange={(e) => {
                soundEngine.playClick();
                updateSoftwareUpdatePrefs({ autoInstallMacOS: e.target.checked });
              }}
            />
          </SettingsRow>
          <SettingsRow label="Install Security Responses & system files">
            <input
              type="checkbox"
              checked={softwareUpdatePrefs?.autoInstallSecurity !== false}
              onChange={(e) => {
                soundEngine.playClick();
                updateSoftwareUpdatePrefs({ autoInstallSecurity: e.target.checked });
              }}
            />
          </SettingsRow>
          <SettingsRow label="Beta Updates">
            <select
              className="ctrl-select"
              value={softwareUpdatePrefs?.betaUpdates || "Off"}
              onChange={(e) => {
                soundEngine.playClick();
                updateSoftwareUpdatePrefs({ betaUpdates: e.target.value });
              }}
            >
              <option value="Off">Off</option>
              <option value="macOS Tahoe Public Beta">macOS Tahoe Public Beta</option>
              <option value="macOS Tahoe Developer Beta">macOS Tahoe Developer Beta</option>
            </select>
          </SettingsRow>
        </SettingsGroup>
      </SettingsPanel>
    );
  }

  if (subView === "loginitems") {
    const candidateApps = [
      { id: "finder", name: "Finder", kind: "System File Manager" },
      { id: "notes", name: "Notes", kind: "Application" },
      { id: "calendar", name: "Calendar", kind: "Application" },
      { id: "music", name: "Music", kind: "Application" },
      { id: "safari", name: "Safari", kind: "Web Browser" },
      { id: "terminal", name: "Terminal", kind: "Developer Tool" },
    ];
    return (
      <SettingsPanel
        title="Login Items & Extensions"
        description="Choose apps that open automatically when you sign in to your Mac."
        icon="settings"
      >
        <BackToGeneral />
        <SettingsGroup label="Open at Login" footer="Enabled items launch automatically after unlocking your Mac.">
          {candidateApps.map((app) => {
            const active = (loginItems || []).includes(app.id);
            return (
              <SettingsRow key={app.id} label={app.name} description={app.kind}>
                <button
                  type="button"
                  className="ctrl-button"
                  style={
                    active
                      ? { background: "var(--accent-color, #0a84ff)", color: "#fff", borderColor: "transparent" }
                      : undefined
                  }
                  onClick={() => {
                    soundEngine.playClick();
                    toggleLoginItem(app.id);
                  }}
                >
                  {active ? "Enabled" : "Add"}
                </button>
              </SettingsRow>
            );
          })}
        </SettingsGroup>
      </SettingsPanel>
    );
  }

  if (subView === "sharing") {
    return (
      <SettingsPanel
        title="Sharing"
        description="Configure your Mac's local network name and simulated sharing services."
        icon="settings"
      >
        <BackToGeneral />
        <SettingsGroup label="Computer Name & Local Hostname">
          <SettingsRow label="Computer Name">
            <input
              type="text"
              className="ctrl-select"
              style={{ minWidth: "11rem", backgroundImage: "none", paddingRight: "0.7rem" }}
              value={sharingPrefs?.computerName || "Alex's MacBook Pro"}
              onChange={(e) => {
                const name = e.target.value;
                const cleanHost =
                  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "mac";
                updateSharingPrefs({ computerName: name, localHostname: `${cleanHost}.local` });
              }}
            />
          </SettingsRow>
          <SettingsRow label="Local Hostname">
            <span className="sr-value">{sharingPrefs?.localHostname || "macbook-pro.local"}</span>
          </SettingsRow>
        </SettingsGroup>

        <SettingsGroup label="Services">
          {[
            { key: "fileSharing", label: "File Sharing", desc: "Share local Finder folders over SMB" },
            { key: "screenSharing", label: "Screen Sharing", desc: "Allow remote view and control requests" },
            { key: "airplayReceiver", label: "AirPlay Receiver", desc: "Stream audio and display content to this Mac" },
            { key: "remoteLogin", label: "Remote Login (SSH)", desc: "Allow simulated SSH connections to Terminal" },
          ].map((srv) => (
            <SettingsRow key={srv.key} label={srv.label} description={srv.desc}>
              <input
                type="checkbox"
                checked={Boolean(sharingPrefs?.[srv.key])}
                onChange={(e) => {
                  soundEngine.playClick();
                  updateSharingPrefs({ [srv.key]: e.target.checked });
                }}
              />
            </SettingsRow>
          ))}
        </SettingsGroup>
      </SettingsPanel>
    );
  }

  if (subView === "datetime") {
    return (
      <SettingsPanel
        title="Date & Time"
        description="Set time zone, 24-hour clock, and Menu Bar clock formatting."
        icon="datetime"
      >
        <BackToGeneral />
        <SettingsGroup label="Time & Region">
          <SettingsRow label="Set time and date automatically">
            <input
              type="checkbox"
              checked={languageRegion?.autoTimezone !== false}
              onChange={(e) => {
                soundEngine.playClick();
                updateLanguageRegion({ autoTimezone: e.target.checked });
              }}
            />
          </SettingsRow>
          <SettingsRow label="Time Zone">
            <select
              className="ctrl-select"
              value={languageRegion?.timezone || "America/New_York"}
              onChange={(e) => {
                soundEngine.playClick();
                updateLanguageRegion({ timezone: e.target.value });
              }}
            >
              <option value="America/New_York">America/New_York (EDT)</option>
              <option value="America/Los_Angeles">America/Los_Angeles (PDT)</option>
              <option value="Europe/London">Europe/London (BST)</option>
              <option value="Europe/Paris">Europe/Paris (CEST)</option>
              <option value="Europe/Berlin">Europe/Berlin (CEST)</option>
              <option value="Africa/Cairo">Africa/Cairo (EET)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST)</option>
              <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
            </select>
          </SettingsRow>
          <SettingsRow label="24-Hour Time">
            <input
              type="checkbox"
              checked={Boolean(languageRegion?.use24Hour)}
              onChange={(e) => {
                soundEngine.playClick();
                updateLanguageRegion({ use24Hour: e.target.checked });
              }}
            />
          </SettingsRow>
        </SettingsGroup>

        <SettingsGroup label="Menu Bar Clock">
          <SettingsRow label="Display time with seconds">
            <input
              type="checkbox"
              checked={Boolean(menuBarPrefs?.showSeconds)}
              onChange={(e) => {
                soundEngine.playClick();
                updateMenuBarPrefs({ showSeconds: e.target.checked });
              }}
            />
          </SettingsRow>
          <SettingsRow label="Show AM/PM">
            <input
              type="checkbox"
              checked={menuBarPrefs?.showAmPm !== false}
              onChange={(e) => {
                soundEngine.playClick();
                updateMenuBarPrefs({ showAmPm: e.target.checked });
              }}
            />
          </SettingsRow>
          <SettingsRow label="Show the day of the week">
            <input
              type="checkbox"
              checked={menuBarPrefs?.showDayOfWeek !== false}
              onChange={(e) => {
                soundEngine.playClick();
                updateMenuBarPrefs({ showDayOfWeek: e.target.checked });
              }}
            />
          </SettingsRow>
        </SettingsGroup>
      </SettingsPanel>
    );
  }

  if (subView === "transferReset") {
    return (
      <SettingsPanel
        title="Transfer or Reset"
        description="Reset locally stored macOS preferences and user profile data."
        icon="settings"
      >
        <BackToGeneral />

        <SettingsGroup
          label="Erase Assistant"
          footer={`Local account: ${userProfile.displayName} (@${userProfile.username || "alex"}). Only browser-saved settings and profile state are erased; project code and assets are untouched.`}
        >
          <SettingsRow
            label="Erase All Content and Settings"
            description="Erase local OS settings, widgets, wallpapers, and user account, then return to Setup Assistant"
          >
            <button
              type="button"
              className="ctrl-button"
              style={{ color: "#ff453a", fontWeight: 600 }}
              onClick={openEraseAssistant}
            >
              Erase All Content and Settings…
            </button>
          </SettingsRow>
        </SettingsGroup>

        {eraseModalOpen && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100020,
              background: "rgba(0, 0, 0, 0.58)",
              backdropFilter: "blur(8px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "1rem",
            }}
            onClick={closeEraseAssistant}
          >
            <div
              style={{
                width: "min(25rem, 100%)",
                padding: "1.35rem",
                borderRadius: "1rem",
                background: "rgba(30, 32, 40, 0.97)",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                boxShadow: "0 24px 60px rgba(0, 0, 0, 0.6)",
                color: "#fff",
              }}
              role="alertdialog"
              aria-modal="true"
              aria-label="Erase All Content and Settings"
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ textAlign: "center", marginBottom: "0.85rem" }}>
                <div
                  style={{
                    width: "3rem",
                    height: "3rem",
                    margin: "0 auto 0.55rem",
                    borderRadius: "50%",
                    background: eraseStep === 1 ? avatarPreset.bg : "rgba(255, 59, 48, 0.18)",
                    border: eraseStep === 1 ? "none" : "1px solid rgba(255, 69, 58, 0.45)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.45rem",
                  }}
                >
                  {eraseStep === 1 ? avatarPreset.emoji : "⚠️"}
                </div>
                <h3 style={{ margin: "0 0 0.35rem", fontSize: "1.02rem", fontWeight: 700 }}>
                  {eraseStep === 1
                    ? "Erase Assistant"
                    : "Erase All Content and Settings?"}
                </h3>
                <p style={{ margin: 0, fontSize: "0.8rem", opacity: 0.78, lineHeight: 1.45 }}>
                  {eraseStep === 1
                    ? `Enter your current simulated password for "${userProfile.displayName}" (@${userProfile.username || "alex"}) to continue.`
                    : "All locally saved macOS preferences, account info, wallpapers, and widgets will be cleared, and your browser will restart Setup Assistant."}
                </p>
              </div>

              {eraseStep === 1 ? (
                <form onSubmit={handleVerifyPassword} style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                  <input
                    type="password"
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (passwordError) setPasswordError("");
                    }}
                    placeholder={
                      expectedPasscode
                        ? "Current Password"
                        : "Leave blank (no password set)"
                    }
                    autoComplete="off"
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "0.5rem",
                      border: "1px solid rgba(255, 255, 255, 0.22)",
                      background: "rgba(255, 255, 255, 0.08)",
                      color: "#fff",
                      fontSize: "16px",
                      outline: "none",
                    }}
                  />
                  {!expectedPasscode && (
                    <div style={{ fontSize: "0.74rem", opacity: 0.68 }}>
                      No passcode was configured during Setup Assistant — tap Continue to proceed.
                    </div>
                  )}
                  {passwordError && (
                    <div style={{ fontSize: "0.76rem", color: "#ff6961", fontWeight: 500 }}>
                      {passwordError}
                    </div>
                  )}
                  <div style={{ display: "flex", gap: "0.55rem", marginTop: "0.25rem" }}>
                    <button
                      type="button"
                      className="ctrl-button"
                      style={{ flex: 1, padding: "0.5rem" }}
                      onClick={closeEraseAssistant}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{
                        flex: 1,
                        padding: "0.5rem",
                        borderRadius: "0.45rem",
                        border: "none",
                        background: "#0a84ff",
                        color: "#fff",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Continue
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  <ul
                    style={{
                      margin: "0 0 1rem",
                      paddingLeft: "1.15rem",
                      fontSize: "0.78rem",
                      opacity: 0.85,
                      lineHeight: 1.5,
                    }}
                  >
                    <li>Local user account, avatar, and demo passcode</li>
                    <li>Desktop layout, widgets, and wallpaper settings</li>
                    <li>Language, appearance, Dock, and accessibility choices</li>
                  </ul>
                  <div style={{ display: "flex", gap: "0.55rem" }}>
                    <button
                      type="button"
                      className="ctrl-button"
                      style={{ flex: 1, padding: "0.5rem" }}
                      onClick={closeEraseAssistant}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      style={{
                        flex: 1,
                        padding: "0.5rem",
                        borderRadius: "0.45rem",
                        border: "none",
                        background: "#ff3b30",
                        color: "#fff",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        closeEraseAssistant();
                        resetSystemPreferences();
                      }}
                    >
                      Erase All Content &amp; Settings
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </SettingsPanel>
    );
  }

  return (
    <SettingsPanel
      title="General"
      description="Manage overall setup, software updates, sharing, login items, language & region, storage, and transfer or reset."
      icon="settings"
    >
      <SettingsGroup label="System">
        <SettingsRow
          label="About"
          chevron
          onClick={() => {
            soundEngine.playClick();
            onNavigateTab?.("about");
          }}
        >
          <span className="sr-value">macOS Tahoe 26.0.1</span>
        </SettingsRow>
        <SettingsRow
          label="Software Update"
          chevron
          onClick={() => {
            soundEngine.playClick();
            setSubView("softwareupdate");
          }}
        >
          <span className="sr-badge sr-badge--blue">Up to Date</span>
        </SettingsRow>
        <SettingsRow
          label="Storage"
          chevron
          onClick={() => {
            soundEngine.playClick();
            onNavigateTab?.("storage");
          }}
        >
          <span className="sr-value">342 GB Free</span>
        </SettingsRow>
        <SettingsRow
          label="Language & Region"
          chevron
          onClick={() => {
            soundEngine.playClick();
            onNavigateTab?.("languageregion");
          }}
        >
          <span className="sr-value">
            {languageRegion?.language || "English"} · {languageRegion?.region || "United States"}
          </span>
        </SettingsRow>
        <SettingsRow
          label="Date & Time"
          chevron
          onClick={() => {
            soundEngine.playClick();
            setSubView("datetime");
          }}
        >
          <span className="sr-value">{languageRegion?.timezone || "Auto"}</span>
        </SettingsRow>
        <SettingsRow
          label="Login Items & Extensions"
          chevron
          onClick={() => {
            soundEngine.playClick();
            setSubView("loginitems");
          }}
        >
          <span className="sr-value">{(loginItems || []).length} items</span>
        </SettingsRow>
        <SettingsRow
          label="Sharing"
          chevron
          onClick={() => {
            soundEngine.playClick();
            setSubView("sharing");
          }}
        >
          <span className="sr-value">{sharingPrefs?.computerName || "MacBook Pro"}</span>
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup label="Offline & App Installation">
        <SettingsRow
          label="Install macOS Desktop App (PWA)"
          description="Use fullscreen offline from your Android Home Screen or desktop"
        >
          <PWAInstallButton />
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup label="Reset">
        <SettingsRow
          label="Transfer or Reset"
          description="Erase all local content and system settings and restart Setup Assistant"
          chevron
          onClick={() => {
            soundEngine.playClick();
            setSubView("transferReset");
          }}
        />
      </SettingsGroup>
    </SettingsPanel>
  );
};