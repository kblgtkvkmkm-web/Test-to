import React, { useState, memo } from "react";
import { FiDownload, FiCheck, FiShare } from "react-icons/fi";
import { usePWAInstall } from "@/core/hooks";
import { soundEngine } from "@/core/audio/soundEngine";

export const PWAInstallButton = memo(function PWAInstallButton({
  className = "",
  variant = "button",
  label = "Install macOS App",
}) {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === "status") {
      return (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "0.75rem", color: "#34c759" }}>
          <FiCheck size={13} /> Installed as App
        </span>
      );
    }
    return null;
  }

  const handleClick = async () => {
    soundEngine.playClick();
    if (canInstall) {
      await promptInstall();
    } else if (isIOS) {
      setShowIOSGuide((v) => !v);
    } else {
      setShowIOSGuide((v) => !v);
    }
  };

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", gap: "0.4rem" }}>
      <button
        type="button"
        onClick={handleClick}
        className={className}
        style={
          !className
            ? {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.4rem",
                padding: variant === "compact" ? "0.28rem 0.6rem" : "0.42rem 0.85rem",
                borderRadius: "0.55rem",
                border: "none",
                background: "var(--accent-color, #0a84ff)",
                color: "#fff",
                fontSize: variant === "compact" ? "0.72rem" : "0.78rem",
                fontWeight: 600,
                cursor: "pointer",
              }
            : undefined
        }
      >
        {isIOS ? <FiShare size={13} /> : <FiDownload size={13} />}
        <span>{canInstall ? label : isIOS ? "Add to Home Screen" : "Install App"}</span>
      </button>

      {showIOSGuide && (
        <div
          style={{
            fontSize: "0.72rem",
            padding: "0.45rem 0.65rem",
            borderRadius: "0.5rem",
            background: "rgba(128, 128, 140, 0.18)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            lineHeight: 1.4,
            maxWidth: "18rem",
          }}
        >
          {isIOS
            ? 'In Safari, tap Share ("↑") and choose "Add to Home Screen" to run macOS Tahoe standalone offline.'
            : 'Open your browser menu (⋮ or Address Bar Install icon) and select "Install app" / "Add to Home screen".'}
        </div>
      )}
    </div>
  );
});
