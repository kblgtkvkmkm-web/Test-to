import React, { memo, useState, useRef } from "react";
import { WALLPAPER_GROUPS } from "@/core/constants/wallpapers";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel } from "@/features/settings/Settings_Components/SettingsPanel";

export const WallpaperPanel = memo(function WallpaperPanel({ currentWallpaper, onWallpaperChange }) {
  const {
    desktopWallpaper,
    setDesktopWallpaper,
    lockWallpaper,
    setLockWallpaper,
    pushNotification,
  } = useSystemPreferences();

  const [target, setTarget] = useState("desktop"); // desktop | lock | both
  const [notice, setNotice] = useState("");
  const fileInputRef = useRef(null);

  const activeId =
    target === "lock"
      ? lockWallpaper?.id
      : currentWallpaper || desktopWallpaper?.id;

  const applyWallpaper = (wpPayload) => {
    soundEngine.playClick();
    if (target === "desktop" || target === "both") {
      const res = setDesktopWallpaper(wpPayload);
      onWallpaperChange?.(wpPayload);
      if (res?.ok === false) {
        setNotice("Wallpaper applied for this session (image too large for localStorage).");
      } else {
        setNotice(`Desktop wallpaper set to "${wpPayload.name}".`);
      }
    }
    if (target === "lock" || target === "both") {
      const res = setLockWallpaper(wpPayload);
      if (res?.ok === false) {
        setNotice("Lock Screen wallpaper applied for this session (too large to persist).");
      } else if (target === "lock") {
        setNotice(`Lock Screen wallpaper set to "${wpPayload.name}".`);
      } else {
        setNotice(`Desktop & Lock Screen set to "${wpPayload.name}".`);
      }
    }
  };

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !file.type.startsWith("image/")) {
      setNotice("Please choose a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (!dataUrl) return;
      applyWallpaper({
        id: "custom",
        type: "image",
        value: dataUrl,
        name: file.name.replace(/\.[^.]+$/, ""),
      });
      pushNotification({
        app: "System Settings",
        title: "Custom Wallpaper Applied",
        body: file.name,
        icon: "🖼️",
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <SettingsPanel title="Wallpaper" description="Customize your Desktop and Lock Screen backgrounds">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          flexWrap: "wrap",
          marginBottom: "1rem",
        }}
      >
        <div style={{ display: "inline-flex", gap: "0.35rem", background: "rgba(255,255,255,0.08)", padding: "0.22rem", borderRadius: "0.6rem" }}>
          {[
            { id: "desktop", label: "Desktop" },
            { id: "lock", label: "Lock Screen" },
            { id: "both", label: "Both" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTarget(opt.id)}
              style={{
                border: "none",
                borderRadius: "0.45rem",
                padding: "0.32rem 0.7rem",
                fontSize: "0.78rem",
                fontWeight: 600,
                cursor: "pointer",
                background: target === opt.id ? "var(--accent-color, #0a84ff)" : "transparent",
                color: target === opt.id ? "#fff" : "inherit",
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            style={{ display: "none" }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{
              padding: "0.4rem 0.8rem",
              borderRadius: "0.55rem",
              border: "none",
              background: "var(--accent-color, #0a84ff)",
              color: "#fff",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            + Upload Custom Wallpaper
          </button>
        </div>
      </div>

      {notice && (
        <div
          style={{
            marginBottom: "0.85rem",
            padding: "0.5rem 0.75rem",
            borderRadius: "0.55rem",
            background: "rgba(10, 132, 255, 0.16)",
            border: "1px solid rgba(10, 132, 255, 0.35)",
            fontSize: "0.78rem",
          }}
        >
          {notice}
        </div>
      )}

      {WALLPAPER_GROUPS.map((group) => (
        <div key={group.id} className="wallpaper-group">
          <h3 className="wallpaper-group-title">{group.title}</h3>
          <div className="wallpaper-grid">
            {group.wallpapers.map((wp) => {
              const isSelected = activeId === wp.id;
              return (
                <div
                  key={wp.id}
                  className={`wallpaper-card${isSelected ? " selected" : ""}`}
                  onClick={() => applyWallpaper({ id: wp.id, type: "image", value: wp.image, name: wp.name })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      applyWallpaper({ id: wp.id, type: "image", value: wp.image, name: wp.name });
                    }
                  }}
                >
                  <div className="wallpaper-thumbnail">
                    <img src={wp.thumbnail} alt={wp.name} loading="lazy" decoding="async" />
                    {isSelected && <div className="check-badge">✓</div>}
                  </div>
                  <span className="wallpaper-title">{wp.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </SettingsPanel>
  );
});
