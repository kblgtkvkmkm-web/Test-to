import React, { useState, useEffect, useRef, memo } from "react";
import {
  FiCheck,
  FiGlobe,
  FiShield,
  FiSliders,
  FiUser,
  FiLock,
  FiMonitor,
  FiEye,
  FiUpload,
} from "react-icons/fi";
import { useSystemPreferences, useTheme, AVATAR_PRESETS } from "@/core/providers";
import { SUPPORTED_LANGUAGES, COUNTRIES_REGIONS } from "@/core/i18n/translations";
import { soundEngine } from "@/core/audio/soundEngine";
import { AppleIcon } from "@/ui";
import "./SetupAssistant.scss";

const HELLO_WORDS = [
  "Hello",
  "مرحباً",
  "Hola",
  "Bonjour",
  "Hallo",
  "こんにちは",
  "Ciao",
];

const TOTAL_STEPS = 10;

export const SetupAssistant = memo(function SetupAssistant() {
  const {
    setupCompleted,
    completeSetup,
    languageRegion,
    updateLanguageRegion,
    desktopWallpaper,
  } = useSystemPreferences();
  const { themeMode, setThemeMode } = useTheme();

  const [step, setStep] = useState(1);
  const [helloIdx, setHelloIdx] = useState(0);
  const [finishing, setFinishing] = useState(false);

  const [language, setLanguage] = useState(languageRegion?.language || "English");
  const [region, setRegion] = useState(languageRegion?.region || "United States");
  const [timezone, setTimezone] = useState(languageRegion?.timezone || "America/New_York");

  const [a11y, setA11y] = useState({
    largerText: false,
    increaseContrast: false,
    reduceMotion: false,
    reduceTransparency: false,
  });

  const [selectedTheme, setSelectedTheme] = useState(themeMode || "dark");
  const [displayName, setDisplayName] = useState("Alex Rivera");
  const [username, setUsername] = useState("alex");
  const [computerName, setComputerName] = useState("Alex's MacBook Pro");
  const [computerNameEdited, setComputerNameEdited] = useState(false);
  const [usernameEdited, setUsernameEdited] = useState(false);
  const [avatarId, setAvatarId] = useState("astronaut");
  const [customAvatarUrl, setCustomAvatarUrl] = useState("");

  const [passcode, setPasscode] = useState("");
  const [confirmPasscode, setConfirmPasscode] = useState("");
  const [passwordHint, setPasswordHint] = useState("Tap Unlock or press Return");
  const [passError, setPassError] = useState("");

  const [prefs, setPrefs] = useState({
    showWidgets: true,
    notificationsEnabled: true,
    dockPosition: "bottom",
    keyboardLayout: "ABC",
    use24Hour: Boolean(languageRegion?.use24Hour),
    analyticsOptOut: false,
  });

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (setupCompleted || step !== 1) return;
    const id = setInterval(() => {
      setHelloIdx((i) => (i + 1) % HELLO_WORDS.length);
    }, 1800);
    return () => clearInterval(id);
  }, [setupCompleted, step]);

  if (setupCompleted) return null;

  const handleLanguagePick = (langId) => {
    soundEngine.playClick();
    setLanguage(langId);
    const meta = SUPPORTED_LANGUAGES.find((l) => l.id === langId);
    if (meta?.regionDefault) {
      setRegion(meta.regionDefault);
      const regMeta = COUNTRIES_REGIONS.find((c) => c.name === meta.regionDefault);
      if (regMeta?.tz) setTimezone(regMeta.tz);
    }
    updateLanguageRegion({ language: langId });
  };

  const handleRegionPick = (reg) => {
    soundEngine.playClick();
    setRegion(reg.name);
    setTimezone(reg.tz);
    updateLanguageRegion({ region: reg.name, timezone: reg.tz });
  };

  const handleAppearancePick = (mode) => {
    soundEngine.playClick();
    setSelectedTheme(mode);
    setThemeMode(mode);
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomAvatarUrl(String(reader.result || ""));
      soundEngine.playClick();
    };
    reader.readAsDataURL(file);
  };

  const handleFinishSetup = (skipPasscode = false) => {
    const cleanName = displayName.trim() || "Mac User";
    const cleanHandle =
      (username.trim() || cleanName.toLowerCase().replace(/[^a-z0-9]/g, "") || "user")
        .toLowerCase()
        .slice(0, 20);

    setFinishing(true);
    soundEngine.playClick();

    setTimeout(() => {
      completeSetup({
        languageRegion: {
          language,
          region,
          timezone,
          autoTimezone: true,
          use24Hour: prefs.use24Hour,
        },
        accessibility: a11y,
        userProfile: {
          displayName: cleanName,
          username: cleanHandle,
          avatarId,
          customAvatarUrl,
          showPasswordHint: true,
          passwordHint:
            !skipPasscode && passcode.trim()
              ? passwordHint.trim() || "Enter your local demo passcode"
              : "Tap Unlock or press Return",
        },
        computerName: computerName.trim() || `${cleanName}'s MacBook Pro`,
        keyboard: {
          inputSource: prefs.keyboardLayout,
        },
        demoAuth: {
          passcode: skipPasscode ? "" : passcode,
          requireOnLock: true,
          touchIdDemo: true,
        },
        dockPrefs: {
          position: prefs.dockPosition,
        },
        desktopPrefs: {
          showWidgets: prefs.showWidgets,
        },
        notificationsEnabled: prefs.notificationsEnabled,
        privacy: {
          analyticsOptOut: prefs.analyticsOptOut,
        },
      });
    }, 320);
  };

  const goNext = () => {
    setPassError("");
    if (step === 8 && passcode && passcode !== confirmPasscode) {
      setPassError("Local demo passcodes do not match.");
      soundEngine.playError();
      return;
    }
    if (step < TOTAL_STEPS) {
      soundEngine.playClick();
      setStep((s) => s + 1);
    } else {
      handleFinishSetup(false);
    }
  };

  const goBack = () => {
    setPassError("");
    if (step > 1) {
      soundEngine.playClick();
      setStep((s) => s - 1);
    }
  };

  const isOptionalStep = step === 4 || step === 8 || step === 9;

  return (
    <div
      className={`mac-setup-overlay${finishing ? " is-finishing" : ""}`}
      style={
        desktopWallpaper?.value
          ? {
              backgroundImage: `linear-gradient(rgba(10,14,24,0.62), rgba(10,14,24,0.72)), url(${desktopWallpaper.value})`,
            }
          : undefined
      }
      role="dialog"
      aria-modal="true"
      aria-label="macOS Setup Assistant"
    >
      <div className="mac-setup-window">
        <div className="mac-setup-topbar">
          <span className="mac-setup-topbar__step">
            macOS Tahoe Setup · Step {step} of {TOTAL_STEPS}
          </span>
          <div className="mac-setup-topbar__dots" aria-hidden="true">
            {Array.from({ length: TOTAL_STEPS }, (_, idx) => {
              const num = idx + 1;
              return (
                <span
                  key={num}
                  className={`mac-setup-topbar__dot${num === step ? " is-active" : ""}${
                    num < step ? " is-done" : ""
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="mac-setup-body">
          {step === 1 && (
            <div className="mac-setup-hello-stage">
              <div style={{ opacity: 0.9, marginBottom: "0.25rem" }}>
                <AppleIcon size={34} />
              </div>
              <div key={helloIdx} className="mac-setup-hello-word">
                {HELLO_WORDS[helloIdx]}
              </div>
              <h1 className="mac-setup-title">Welcome to macOS Tahoe</h1>
              <p className="mac-setup-subtitle">
                Your simulated desktop operating system is ready to personalize. Configure your
                language, appearance, accessibility, and local user profile in a few steps.
              </p>
            </div>
          )}

          {step === 2 && (
            <>
              <div className="mac-setup-icon-hero">
                <FiGlobe />
              </div>
              <h2 className="mac-setup-title">Select Your Language</h2>
              <p className="mac-setup-subtitle">
                Choose the primary system language for menus, Notification Center, and System Settings.
              </p>
              <div className="mac-setup-list" role="listbox" aria-label="Language list">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    className={`mac-setup-list-row${language === lang.id ? " is-selected" : ""}`}
                    onClick={() => handleLanguagePick(lang.id)}
                  >
                    <span>
                      {lang.native} {lang.native !== lang.id ? `(${lang.id})` : ""}
                    </span>
                    {language === lang.id && <FiCheck size={16} color="#0a84ff" />}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="mac-setup-icon-hero">
                <FiGlobe />
              </div>
              <h2 className="mac-setup-title">Select Your Country or Region</h2>
              <p className="mac-setup-subtitle">
                Sets regional formatting for the menu bar clock, calendar dates, and timezone.
              </p>
              <div className="mac-setup-list" role="listbox" aria-label="Region list">
                {COUNTRIES_REGIONS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    className={`mac-setup-list-row${region === c.name ? " is-selected" : ""}`}
                    onClick={() => handleRegionPick(c)}
                  >
                    <span>
                      {c.flag} {c.name}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.75rem", opacity: 0.72 }}>
                      {c.tz}
                      {region === c.name && <FiCheck size={16} color="#0a84ff" />}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="mac-setup-icon-hero">
                <FiEye />
              </div>
              <h2 className="mac-setup-title">Accessibility</h2>
              <p className="mac-setup-subtitle">
                macOS adapts to your vision and motion preferences. You can customize any option anytime in System Settings.
              </p>
              <div className="mac-setup-a11y-grid">
                {[
                  {
                    key: "largerText",
                    title: "Larger Interface Text",
                    desc: "Increases base font readability across windows and panels.",
                  },
                  {
                    key: "increaseContrast",
                    title: "Increase Contrast",
                    desc: "Strengthens borders and outlines around controls and cards.",
                  },
                  {
                    key: "reduceMotion",
                    title: "Reduce Motion",
                    desc: "Replaces animated zoom and Dock bounce transitions.",
                  },
                  {
                    key: "reduceTransparency",
                    title: "Reduce Transparency",
                    desc: "Uses higher-opacity surfaces behind menus and sidebars.",
                  },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    className={`mac-setup-a11y-card${a11y[opt.key] ? " is-selected" : ""}`}
                    onClick={() => {
                      soundEngine.playClick();
                      setA11y((prev) => ({ ...prev, [opt.key]: !prev[opt.key] }));
                    }}
                  >
                    <div>
                      <h4>{opt.title}</h4>
                      <p>{opt.desc}</p>
                    </div>
                    {a11y[opt.key] && <FiCheck size={16} color="#0a84ff" style={{ flexShrink: 0 }} />}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <div className="mac-setup-icon-hero">
                <FiMonitor />
              </div>
              <h2 className="mac-setup-title">Choose Your Look</h2>
              <p className="mac-setup-subtitle">
                Select Light, Dark, or Auto appearance. Changes preview live across the system.
              </p>
              <div className="mac-setup-appearance-row">
                {[
                  { id: "light", label: "Light" },
                  { id: "dark", label: "Dark" },
                  { id: "auto", label: "Auto" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`mac-setup-appearance-card${
                      selectedTheme === m.id ? " is-selected" : ""
                    }`}
                    onClick={() => handleAppearancePick(m.id)}
                  >
                    <div className={`mac-setup-appearance-card__preview mac-setup-appearance-card__preview--${m.id}`} />
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 6 && (
            <>
              <div className="mac-setup-icon-hero">
                <FiShield />
              </div>
              <h2 className="mac-setup-title">Create a Local Computer Account</h2>
              <p className="mac-setup-subtitle">
                This web desktop uses a simulated local account stored solely in your browser.
              </p>
              <div className="mac-setup-note">
                <strong>Local Demo Account Only:</strong> Do not enter a real Apple Account, iCloud email, or real personal password. Everything configured here stays offline inside your browser and can be erased anytime via System Settings → General → Reset System.
              </div>
            </>
          )}

          {step === 7 && (
            <>
              <div className="mac-setup-icon-hero">
                <FiUser />
              </div>
              <h2 className="mac-setup-title">Your Name &amp; Avatar</h2>
              <p className="mac-setup-subtitle">
                Personalize how your local Mac account appears on the Lock Screen and in System Settings.
              </p>
              <div className="mac-setup-form">
                <div className="mac-setup-field">
                  <label htmlFor="setup-display-name">Full Name</label>
                  <input
                    id="setup-display-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDisplayName(val);
                      if (!usernameEdited) {
                        setUsername(
                          val.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20) || "user"
                        );
                      }
                      if (!computerNameEdited) {
                        const first = val.trim().split(/\s+/)[0] || "User";
                        setComputerName(`${first}'s MacBook Pro`);
                      }
                    }}
                    placeholder="Alex Rivera"
                  />
                </div>
                <div className="mac-setup-field">
                  <label htmlFor="setup-username">Account Name</label>
                  <input
                    id="setup-username"
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsernameEdited(true);
                      setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ""));
                    }}
                    placeholder="alex"
                  />
                </div>
                <div className="mac-setup-field">
                  <label htmlFor="setup-computer-name">Computer Name</label>
                  <input
                    id="setup-computer-name"
                    type="text"
                    value={computerName}
                    onChange={(e) => {
                      setComputerNameEdited(true);
                      setComputerName(e.target.value);
                    }}
                    placeholder="Alex's MacBook Pro"
                  />
                </div>
                <div className="mac-setup-field">
                  <label>Avatar</label>
                  <div className="mac-setup-avatar-picker">
                    {AVATAR_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className={`mac-setup-avatar-btn${
                          !customAvatarUrl && avatarId === preset.id ? " is-selected" : ""
                        }`}
                        style={{ background: preset.bg }}
                        onClick={() => {
                          soundEngine.playClick();
                          setCustomAvatarUrl("");
                          setAvatarId(preset.id);
                        }}
                        title={preset.label}
                      >
                        {preset.emoji}
                      </button>
                    ))}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleAvatarUpload}
                    />
                    <button
                      type="button"
                      className="mac-setup-btn"
                      onClick={() => fileInputRef.current?.click()}
                      style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                    >
                      <FiUpload size={13} /> Upload
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 8 && (
            <>
              <div className="mac-setup-icon-hero">
                <FiLock />
              </div>
              <h2 className="mac-setup-title">Local Demo Passcode</h2>
              <p className="mac-setup-subtitle">
                Optionally require a demo passcode to unlock your simulated Lock Screen, or skip to unlock with one tap.
              </p>
              <div className="mac-setup-form">
                <div className="mac-setup-field">
                  <label htmlFor="setup-passcode">Demo Passcode (Optional)</label>
                  <input
                    id="setup-passcode"
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Leave blank for instant tap unlock"
                    autoComplete="new-password"
                  />
                </div>
                <div className="mac-setup-field">
                  <label htmlFor="setup-confirm">Verify Passcode</label>
                  <input
                    id="setup-confirm"
                    type="password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Re-enter demo passcode"
                    autoComplete="new-password"
                  />
                </div>
                <div className="mac-setup-field">
                  <label htmlFor="setup-hint">Passcode Hint</label>
                  <input
                    id="setup-hint"
                    type="text"
                    value={passwordHint}
                    onChange={(e) => setPasswordHint(e.target.value)}
                    placeholder="Hint shown if passcode fails"
                  />
                </div>
                {passError && (
                  <div style={{ color: "#ff6b6b", fontSize: "0.8rem", fontWeight: 500 }}>
                    {passError}
                  </div>
                )}
              </div>
            </>
          )}

          {step === 9 && (
            <>
              <div className="mac-setup-icon-hero">
                <FiSliders />
              </div>
              <h2 className="mac-setup-title">System Preferences</h2>
              <p className="mac-setup-subtitle">
                Fine-tune your initial workspace layout, notifications, and Dock position.
              </p>
              <div className="mac-setup-form">
                <button
                  type="button"
                  className={`mac-setup-list-row mac-setup-list${prefs.showWidgets ? " is-selected" : ""}`}
                  style={{ borderRadius: "0.7rem" }}
                  onClick={() => {
                    soundEngine.playClick();
                    setPrefs((p) => ({ ...p, showWidgets: !p.showWidgets }));
                  }}
                >
                  <span>Show Desktop Widgets</span>
                  <span>{prefs.showWidgets ? "On" : "Off"}</span>
                </button>
                <button
                  type="button"
                  className={`mac-setup-list-row mac-setup-list${prefs.notificationsEnabled ? " is-selected" : ""}`}
                  style={{ borderRadius: "0.7rem" }}
                  onClick={() => {
                    soundEngine.playClick();
                    setPrefs((p) => ({ ...p, notificationsEnabled: !p.notificationsEnabled }));
                  }}
                >
                  <span>Allow System Notifications</span>
                  <span>{prefs.notificationsEnabled ? "On" : "Off"}</span>
                </button>
                <div className="mac-setup-field">
                  <label htmlFor="setup-dock-pos">Dock Position</label>
                  <select
                    id="setup-dock-pos"
                    value={prefs.dockPosition}
                    onChange={(e) => setPrefs((p) => ({ ...p, dockPosition: e.target.value }))}
                  >
                    <option value="bottom">Bottom (Recommended)</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </div>
                <div className="mac-setup-field">
                  <label htmlFor="setup-kbd-layout">Keyboard Input Source</label>
                  <select
                    id="setup-kbd-layout"
                    value={prefs.keyboardLayout}
                    onChange={(e) => setPrefs((p) => ({ ...p, keyboardLayout: e.target.value }))}
                  >
                    <option value="ABC">ABC (U.S.)</option>
                    <option value="British">British</option>
                    <option value="U.S. International">U.S. International</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="German">German</option>
                    <option value="Japanese">Japanese (Romaji)</option>
                    <option value="Arabic">Arabic</option>
                  </select>
                </div>
                <button
                  type="button"
                  className={`mac-setup-list-row mac-setup-list${prefs.use24Hour ? " is-selected" : ""}`}
                  style={{ borderRadius: "0.7rem" }}
                  onClick={() => {
                    soundEngine.playClick();
                    setPrefs((p) => ({ ...p, use24Hour: !p.use24Hour }));
                  }}
                >
                  <span>Use 24-Hour Time ({timezone})</span>
                  <span>{prefs.use24Hour ? "On" : "Off"}</span>
                </button>
              </div>
            </>
          )}

          {step === 10 && (
            <div className="mac-setup-hello-stage">
              <div className="mac-setup-icon-hero" style={{ margin: "0 auto" }}>
                <FiCheck />
              </div>
              <h2 className="mac-setup-title">Your Mac Is Ready</h2>
              <p className="mac-setup-subtitle">
                Signed in locally as <strong>{displayName || "Alex Rivera"}</strong> (@
                {username || "alex"}) · {language} ({region}) ·{" "}
                {selectedTheme.charAt(0).toUpperCase() + selectedTheme.slice(1)} Appearance.
              </p>
              <div className="mac-setup-note" style={{ textAlign: "left" }}>
                Tip: Right-click or long-press the desktop to add folders, customize interactive widgets, or sort icons. You can reset your Mac back to this Setup Assistant anytime in System Settings → General.
              </div>
            </div>
          )}
        </div>

        <div className="mac-setup-footer">
          <button
            type="button"
            className="mac-setup-btn"
            disabled={step === 1 || finishing}
            onClick={goBack}
          >
            Back
          </button>

          <div className="mac-setup-footer__right">
            {isOptionalStep && (
              <button
                type="button"
                className="mac-setup-btn mac-setup-btn--ghost"
                onClick={() => {
                  soundEngine.playClick();
                  if (step === 8) {
                    setPasscode("");
                    setConfirmPasscode("");
                  }
                  setStep((s) => Math.min(TOTAL_STEPS, s + 1));
                }}
              >
                Set Up Later
              </button>
            )}
            <button
              type="button"
              className="mac-setup-btn mac-setup-btn--primary"
              disabled={finishing}
              onClick={goNext}
            >
              {step === TOTAL_STEPS ? "Get Started" : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

export default SetupAssistant;
