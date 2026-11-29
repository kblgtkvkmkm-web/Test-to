import React, { useRef, useEffect, memo, useCallback } from "react";
import {
  FiWifi,
  FiSun,
  FiMoon,
  FiClock,
  FiCamera,
  FiGrid,
  FiHeadphones,
  FiMusic,
  FiSliders,
} from "react-icons/fi";
import { BiBluetooth } from "react-icons/bi";
import {
  WIFI_NAME,
  AirDropIcon,
  StageManagerIcon,
  ScreenMirroringIcon,
  FocusIcon,
} from "./constants";
import { VerticalSlider } from "./VerticalSlider";
import { PWAInstallButton } from "@/ui/PWAInstallButton";
import { useOnlineStatus } from "@/core/hooks";
import { soundEngine } from "@/core/audio/soundEngine";

const QuickAction = memo(({ icon: Icon, label, active, onClick }) => (
  <button
    className={`cc-quick-action${active ? " cc-quick-action--active" : ""}`}
    onClick={onClick}
    title={label}
    type="button"
  >
    <Icon size={18} />
  </button>
));

const ConnectivityItem = memo(({ icon: Icon, label, subLabel, active, activeColor, onClick }) => (
  <div className="cc-conn-item" onClick={onClick}>
    <div className={`cc-icon-circle ${active ? activeColor : ""}`}>
      <Icon size={14} />
    </div>
    <div className="cc-conn-text">
      <span className="cc-label-main">{label}</span>
      <span className="cc-label-sub">{subLabel}</span>
    </div>
  </div>
));

const FocusRow = memo(({ icon: Icon, label, subLabel, active, activeColor, onClick }) => (
  <button className={`cc-focus-row ${active ? activeColor : ""}`} onClick={onClick} type="button">
    <div className="cc-icon-circle">
      <Icon size={15} />
    </div>
    <div className="cc-conn-text">
      <span className="cc-label-main">{label}</span>
      {subLabel && <span className="cc-label-sub">{subLabel}</span>}
    </div>
  </button>
));

const UtilitySquare = memo(({ icon: Icon, label, active, activeColor, onClick }) => (
  <button
    className={`cc-utility-square ${active ? activeColor : ""}`}
    onClick={onClick}
    type="button"
  >
    <Icon size={18} />
    <span className="cc-utility-label">{label}</span>
  </button>
));

export const ControlCenter = memo(function ControlCenter({
  wifi,
  wifiNetwork,
  setWifi,
  bluetooth,
  setBluetooth,
  airdrop,
  airdropMode,
  setAirdrop,
  focus,
  focusProfile,
  setFocus,
  stageManager,
  setStageManager,
  screenMirror,
  setScreenMirror,
  brightness,
  setBrightness,
  volume,
  setVolume,
  isLightTheme,
  toggleTheme,
  openApp,
  onOpenSettingsTab,
  onClose,
}) {
  const ccRef = useRef(null);
  const isOnline = useOnlineStatus();

  const handleOutsideClick = useCallback(
    (e) => {
      if (ccRef.current && !ccRef.current.contains(e.target)) onClose();
    },
    [onClose]
  );

  const handleWifiToggle = useCallback(() => {
    soundEngine.playClick();
    setWifi?.();
  }, [setWifi]);

  const handleBluetoothToggle = useCallback(() => {
    soundEngine.playClick();
    setBluetooth?.();
  }, [setBluetooth]);

  const handleAirdropToggle = useCallback(() => {
    soundEngine.playClick();
    setAirdrop?.();
  }, [setAirdrop]);

  const handleFocusToggle = useCallback(() => {
    soundEngine.playClick();
    setFocus?.();
  }, [setFocus]);

  const handleStageManagerToggle = useCallback(() => {
    soundEngine.playClick();
    setStageManager?.();
  }, [setStageManager]);

  const handleScreenMirrorToggle = useCallback(() => {
    soundEngine.playClick();
    setScreenMirror?.();
  }, [setScreenMirror]);

  useEffect(() => {
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, [handleOutsideClick]);

  const airdropSubLabel =
    airdropMode === "everyone"
      ? "Everyone"
      : airdropMode === "contacts"
        ? "Contacts Only"
        : airdrop
          ? "Everyone"
          : "Receiving Off";

  return (
    <div ref={ccRef} className={`cc-panel ${isLightTheme ? "" : "dark-theme"}`}>
      <div className="cc-grid-main">
        <div className="cc-card cc-card--connectivity">
          <ConnectivityItem
            icon={FiWifi}
            label="Wi-Fi"
            subLabel={wifi ? wifiNetwork || WIFI_NAME : "Off"}
            active={wifi}
            activeColor="active-blue"
            onClick={handleWifiToggle}
          />
          <ConnectivityItem
            icon={BiBluetooth}
            label="Bluetooth"
            subLabel={bluetooth ? "On" : "Off"}
            active={bluetooth}
            activeColor="active-blue"
            onClick={handleBluetoothToggle}
          />
          <ConnectivityItem
            icon={AirDropIcon}
            label="AirDrop"
            subLabel={airdropSubLabel}
            active={airdrop}
            activeColor="active-blue"
            onClick={handleAirdropToggle}
          />
        </div>

        <div className="cc-right-column">
          <FocusRow
            icon={FocusIcon}
            label={focus ? focusProfile || "Do Not Disturb" : "Focus"}
            subLabel={focus ? "On" : undefined}
            active={focus}
            activeColor="active-purple"
            onClick={handleFocusToggle}
          />

          <div className="cc-utilities-row">
            <UtilitySquare
              icon={StageManagerIcon}
              label="Stage Manager"
              active={stageManager}
              activeColor="active-opaque"
              onClick={handleStageManagerToggle}
            />
            <UtilitySquare
              icon={ScreenMirroringIcon}
              label="Screen Mirroring"
              active={screenMirror}
              activeColor="active-opaque"
              onClick={handleScreenMirrorToggle}
            />
          </div>
        </div>
      </div>

      <div className="cc-card cc-card--slider-wrapper">
        <div className="cc-slider-header">
          <span className="cc-slider-title">Display</span>
        </div>
        <VerticalSlider value={brightness} icon={FiSun} onChange={setBrightness} />
      </div>

      <div className="cc-card cc-card--slider-wrapper">
        <div className="cc-slider-header">
          <span className="cc-slider-title">Sound</span>
        </div>
        <div className="cc-sound-row">
          <VerticalSlider value={volume} icon={FiHeadphones} onChange={setVolume} />
          <button
            className="cc-output-btn"
            title="Sound Settings"
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenSettingsTab?.("sound");
              onClose();
            }}
          >
            <FiSliders />
          </button>
        </div>
      </div>

      <button
        className="cc-music-widget"
        type="button"
        style={{ border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
        onClick={() => {
          soundEngine.playClick();
          openApp?.("music", "Music");
          onClose();
        }}
      >
        <div className="cc-music-main-info">
          <div className="cc-music-art">
            <div className="cc-music-art-placeholder">
              <FiMusic size={18} />
            </div>
          </div>
          <div className="cc-music-text">
            <div className="cc-music-title">Apple Music</div>
            <div className="cc-music-artist">Not Playing · Open Player</div>
          </div>
        </div>
      </button>

      <div className="cc-quick-actions-shelf">
        <QuickAction
          icon={isLightTheme ? FiSun : FiMoon}
          label={isLightTheme ? "Appearance: Light" : "Appearance: Dark"}
          active={!isLightTheme}
          onClick={() => {
            soundEngine.playClick();
            toggleTheme();
          }}
        />
        <QuickAction
          icon={FiGrid}
          label="Calculator"
          onClick={() => {
            soundEngine.playClick();
            openApp?.("calculator", "Calculator");
            onClose();
          }}
        />
        <QuickAction
          icon={FiClock}
          label="Clock"
          onClick={() => {
            soundEngine.playClick();
            openApp?.("clock", "Clock");
            onClose();
          }}
        />
        <QuickAction
          icon={FiCamera}
          label="Photos"
          onClick={() => {
            soundEngine.playClick();
            openApp?.("photos", "Photos");
            onClose();
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: "0.5rem",
          paddingTop: "0.2rem",
        }}
      >
        <PWAInstallButton compact />
      </div>
    </div>
  );
});