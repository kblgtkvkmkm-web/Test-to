import React from "react";
import { useTheme, useSystemPreferences, ACCENT_COLORS } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

export const AppearanceSettings = ({ onNavigateTab }) => {
  const { themeMode, setThemeMode } = useTheme();
  const {
    accentColorId,
    setAccentColorId,
    appearancePrefs,
    updateAppearancePrefs,
    accessibility,
    setAccessibility,
  } = useSystemPreferences();

  const currentMode = themeMode || "dark";

  const handleModeChange = (mode) => {
    soundEngine.playClick();
    setThemeMode(mode);
  };

  return (
    <SettingsPanel
      title="Appearance"
      description="Customize macOS Tahoe theme mode, accent & highlight colors, liquid glass, icons, widgets, and windows."
      icon="appearance"
    >
      <SettingsGroup label="Appearance">
        <SettingsRow label="Mode">
          <div className="appearance-mode-picker">
            {["light", "dark", "auto"].map((mode) => (
              <button
                key={mode}
                type="button"
                className={`mode-btn${currentMode === mode ? " mode-btn--active" : ""}`}
                onClick={() => handleModeChange(mode)}
              >
                <span className={`mode-icon mode-icon--${mode}`} />
                <span className="mode-label">{mode.charAt(0).toUpperCase() + mode.slice(1)}</span>
              </button>
            ))}
          </div>
        </SettingsRow>
        <SettingsRow label="Accent Color">
          <div className="accent-palette">
            {ACCENT_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                className={`accent-swatch${accentColorId === c.id ? " accent-swatch--active" : ""}`}
                style={{ background: c.hex }}
                onClick={() => {
                  soundEngine.playClick();
                  setAccentColorId(c.id);
                }}
              />
            ))}
          </div>
        </SettingsRow>
        <SettingsRow label="Text Highlight Color">
          <div className="accent-palette">
            {ACCENT_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                className={`accent-swatch${appearancePrefs?.highlightColor === c.hex ? " accent-swatch--active" : ""}`}
                style={{ background: c.hex }}
                onClick={() => {
                  soundEngine.playClick();
                  updateAppearancePrefs({ highlightColor: c.hex });
                }}
              />
            ))}
          </div>
        </SettingsRow>
        <SettingsRow label="Folder Tint Color">
          <div className="accent-palette">
            {ACCENT_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                className={`accent-swatch${appearancePrefs?.folderColor === c.hex ? " accent-swatch--active" : ""}`}
                style={{ background: c.hex }}
                onClick={() => {
                  soundEngine.playClick();
                  updateAppearancePrefs({ folderColor: c.hex });
                }}
              />
            ))}
          </div>
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup label="Icons, Widgets & Tahoe Liquid Glass">
        <SettingsRow label="Icon Theme">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", justifyContent: "flex-end" }}>
            {[
              { id: "default", label: "Default" },
              { id: "light", label: "Light" },
              { id: "dark", label: "Dark" },
              { id: "glass", label: "Liquid Glass" },
              { id: "tinted", label: "Tinted" },
            ].map((opt) => {
              const active = (appearancePrefs?.iconStyle || "default") === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    updateAppearancePrefs({ iconStyle: opt.id });
                  }}
                  style={{
                    padding: "0.28rem 0.6rem",
                    borderRadius: "999px",
                    border: active
                      ? "1px solid var(--accent-color, #0a84ff)"
                      : "1px solid rgba(128,128,140,0.28)",
                    background: active ? "var(--accent-color, #0a84ff)" : "rgba(128,128,140,0.12)",
                    color: active ? "#ffffff" : "inherit",
                    fontSize: "0.74rem",
                    fontWeight: active ? 600 : 500,
                    cursor: "pointer",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </SettingsRow>
        <SettingsRow label="Widget Style">
          <select
            className="ctrl-select"
            value={appearancePrefs?.widgetStyle || "glass"}
            onChange={(e) => {
              soundEngine.playClick();
              updateAppearancePrefs({ widgetStyle: e.target.value });
            }}
          >
            <option value="glass">Liquid Glass</option>
            <option value="tinted">Tinted</option>
            <option value="monochrome">Monochrome</option>
          </select>
        </SettingsRow>
        <SettingsRow label="Menu Bar Appearance">
          <select
            className="ctrl-select"
            value={appearancePrefs?.menuBarStyle || "translucent"}
            onChange={(e) => {
              soundEngine.playClick();
              updateAppearancePrefs({ menuBarStyle: e.target.value });
            }}
          >
            <option value="translucent">Translucent (Tahoe Glass)</option>
            <option value="solid">Solid</option>
          </select>
        </SettingsRow>
        <SettingsRow label="Sidebar Icon Size">
          <select
            className="ctrl-select"
            value={appearancePrefs?.sidebarIconSize || "medium"}
            onChange={(e) => {
              soundEngine.playClick();
              updateAppearancePrefs({ sidebarIconSize: e.target.value });
            }}
          >
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </SettingsRow>
        <SettingsRow label={`Transparency Intensity (${appearancePrefs?.transparencyLevel ?? 82}%)`}>
          <input
            type="range"
            className="ctrl-range"
            min="30"
            max="100"
            value={appearancePrefs?.transparencyLevel ?? 82}
            onChange={(e) => updateAppearancePrefs({ transparencyLevel: Number(e.target.value) })}
          />
        </SettingsRow>
        <SettingsRow label={`Liquid Glass Highlights (${appearancePrefs?.liquidGlassIntensity ?? 78}%)`}>
          <input
            type="range"
            className="ctrl-range"
            min="20"
            max="100"
            value={appearancePrefs?.liquidGlassIntensity ?? 78}
            onChange={(e) => updateAppearancePrefs({ liquidGlassIntensity: Number(e.target.value) })}
          />
        </SettingsRow>
        <SettingsRow label={`Window Corner Radius (${appearancePrefs?.windowRadius ?? 18}px)`}>
          <input
            type="range"
            className="ctrl-range"
            min="10"
            max="24"
            value={appearancePrefs?.windowRadius ?? 18}
            onChange={(e) => updateAppearancePrefs({ windowRadius: Number(e.target.value) })}
          />
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup label="Shortcuts & Motion">
        <SettingsRow
          label="Wallpaper & Lock Screen Background"
          chevron
          onClick={() => onNavigateTab?.("wallpaper")}
        />
        <SettingsRow
          label="Dock & Desktop Layout"
          chevron
          onClick={() => onNavigateTab?.("desktopdock")}
        />
        <ToggleSwitch
          label="Reduce Motion"
          description="Limits the use of window and Dock motion effects"
          checked={Boolean(accessibility.reduceMotion)}
          onChange={(e) => {
            soundEngine.playClick();
            setAccessibility((prev) => ({ ...prev, reduceMotion: e.target.checked }));
          }}
        />
        <SettingsRow label="Show Scroll Bars">
          <select
            className="ctrl-select"
            value={accessibility.showScrollbars || "automatic"}
            onChange={(e) =>
              setAccessibility((prev) => ({ ...prev, showScrollbars: e.target.value }))
            }
          >
            <option value="automatic">Automatically</option>
            <option value="scrolling">When Scrolling</option>
            <option value="always">Always</option>
          </select>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};