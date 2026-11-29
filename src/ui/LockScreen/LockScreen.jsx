import React, { useState, useEffect, useCallback, memo } from "react";
import { FiWifi, FiWifiOff, FiBatteryCharging, FiArrowRight, FiMoon, FiRotateCw } from "react-icons/fi";
import { useSystemPreferences, AVATAR_PRESETS } from "@/core/providers";
import { getLocaleCode } from "@/core/i18n/translations";
import { soundEngine } from "@/core/audio/soundEngine";
import "./LockScreen.scss";

export const LockScreen = memo(function LockScreen({ onRestart }) {
  const {
    isLocked,
    isSleeping,
    unlockScreen,
    sleepScreen,
    wakeScreen,
    lockWallpaper,
    userProfile,
    demoAuth,
    languageRegion,
    hardwarePrefs,
    connectivity,
    focusMode,
  } = useSystemPreferences();

  const [now, setNow] = useState(() => new Date());
  const [password, setPassword] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [shakeError, setShakeError] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showHintText, setShowHintText] = useState(false);

  useEffect(() => {
    if (!isLocked) return;
    setNow(new Date());
    setErrorMsg("");
    setShowHintText(false);
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, [isLocked]);

  const requiredPasscode =
    demoAuth?.requireOnLock !== false ? (demoAuth?.passcode || "") : "";

  const handleUnlock = useCallback(
    (e) => {
      if (e) e.preventDefault();
      if (unlocking) return;

      if (requiredPasscode && password !== requiredPasscode) {
        setShakeError(true);
        setErrorMsg("Incorrect local passcode");
        setShowHintText(true);
        soundEngine.playError();
        setTimeout(() => setShakeError(false), 420);
        return;
      }

      setErrorMsg("");
      setUnlocking(true);
      setTimeout(() => {
        setPassword("");
        setUnlocking(false);
        unlockScreen();
      }, 280);
    },
    [unlockScreen, unlocking, requiredPasscode, password]
  );

  // Support pressing Return anywhere on LockScreen or any key when Sleeping
  useEffect(() => {
    if (!isLocked) return;
    const onKeyDown = (e) => {
      if (isSleeping) {
        wakeScreen();
        return;
      }
      if (e.key === "Enter" && document.activeElement?.tagName !== "BUTTON") {
        handleUnlock();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isLocked, isSleeping, wakeScreen, handleUnlock]);

  if (!isLocked) return null;

  const avatarPreset =
    AVATAR_PRESETS.find((a) => a.id === userProfile.avatarId) || AVATAR_PRESETS[0];

  const localeCode = getLocaleCode(languageRegion?.language, languageRegion?.region);
  const tz = languageRegion?.timezone || undefined;

  let dateLabel = "";
  let timeLabel = "";
  try {
    dateLabel = now.toLocaleDateString(localeCode, {
      weekday: "long",
      month: "long",
      day: "numeric",
      timeZone: tz,
    });
    timeLabel = now.toLocaleTimeString(localeCode, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: !languageRegion?.use24Hour,
      timeZone: tz,
    });
  } catch {
    dateLabel = now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
    timeLabel = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  }

  const wifiConnected = connectivity?.wifi !== false;
  const inputSource = hardwarePrefs?.keyboard?.inputSource || "ABC";

  if (isSleeping) {
    return (
      <div
        className="mac-lock-sleep"
        onClick={wakeScreen}
        onKeyDown={wakeScreen}
        role="button"
        tabIndex={0}
        aria-label="Wake display"
      >
        <div className="mac-lock-sleep__hint">Tap or press any key to wake Mac</div>
      </div>
    );
  }

  return (
    <div
      className={`mac-lockscreen${unlocking ? " mac-lockscreen--unlocking" : ""}`}
      style={{ backgroundImage: `url(${lockWallpaper?.value})` }}
      role="dialog"
      aria-modal="true"
      aria-label="macOS Lock Screen"
    >
      <div className="mac-lockscreen__scrim" />

      {/* Top status strip */}
      <div className="mac-lockscreen__status">
        {focusMode?.enabled && (
          <span className="mac-lockscreen__status-pill mac-lockscreen__status-pill--focus" title={focusMode.activeProfile}>
            <FiMoon size={11} />
            <span>{focusMode.activeProfile}</span>
          </span>
        )}
        <span className="mac-lockscreen__status-pill">{inputSource}</span>
        <FiBatteryCharging size={15} title="Power Adapter Connected" />
        {wifiConnected ? (
          <FiWifi size={14} title={`Wi-Fi: ${connectivity?.wifiNetwork || "Connected"}`} />
        ) : (
          <FiWifiOff size={14} style={{ opacity: 0.55 }} title="Wi-Fi Off" />
        )}
      </div>

      {/* Upper-center Date & Large Translucent Clock */}
      <div className="mac-lockscreen__clock-block">
        <div className="mac-lockscreen__date">{dateLabel}</div>
        <div className="mac-lockscreen__time">{timeLabel}</div>
      </div>

      {/* Bottom-center User Avatar, Name & Frosted Glass Login Pill */}
      <div className="mac-lockscreen__login-block">
        <button
          type="button"
          className="mac-lockscreen__avatar-btn"
          onClick={() => !requiredPasscode && handleUnlock()}
          aria-label={`Unlock as ${userProfile.displayName}`}
        >
          <div
            className="mac-lockscreen__avatar"
            style={{
              background: userProfile.customAvatarUrl ? "transparent" : avatarPreset.bg,
            }}
          >
            {userProfile.customAvatarUrl ? (
              <img src={userProfile.customAvatarUrl} alt={userProfile.displayName} />
            ) : (
              <span>{avatarPreset.emoji}</span>
            )}
          </div>
        </button>

        <div className="mac-lockscreen__username">{userProfile.displayName}</div>

        <form
          className={`mac-lockscreen__form${shakeError ? " is-shaking" : ""}`}
          onSubmit={handleUnlock}
        >
          <input
            type="password"
            className="mac-lockscreen__input"
            placeholder={requiredPasscode ? "Enter Passcode" : "Enter Password"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errorMsg) setErrorMsg("");
            }}
            aria-label="Password"
            autoComplete="off"
          />
          <button
            type="submit"
            className="mac-lockscreen__unlock-btn"
            aria-label="Unlock"
            title="Unlock"
          >
            <FiArrowRight size={15} />
          </button>
        </form>

        {errorMsg && <div className="mac-lockscreen__error">{errorMsg}</div>}

        {(userProfile.showPasswordHint || showHintText) && (
          <button
            type="button"
            className="mac-lockscreen__hint"
            onClick={() => {
              if (!requiredPasscode) {
                handleUnlock();
              } else {
                setShowHintText((v) => !v);
              }
            }}
          >
            {requiredPasscode
              ? showHintText
                ? `Hint: ${userProfile.passwordHint || "No hint saved"}`
                : "Show Passcode Hint"
              : userProfile.passwordHint || "Tap Unlock or press Return"}
          </button>
        )}
      </div>

      {/* Bottom utility buttons */}
      <div className="mac-lockscreen__power-bar">
        <button
          type="button"
          className="mac-lockscreen__power-btn"
          onClick={sleepScreen}
          title="Sleep"
        >
          <span className="mac-lockscreen__power-circle">
            <FiMoon size={14} />
          </span>
          <span>Sleep</span>
        </button>
        <button
          type="button"
          className="mac-lockscreen__power-btn"
          onClick={() => onRestart?.()}
          title="Restart"
        >
          <span className="mac-lockscreen__power-circle">
            <FiRotateCw size={14} />
          </span>
          <span>Restart</span>
        </button>
      </div>
    </div>
  );
});
