import React from "react";
import { useDesktopViewport, useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

export const DisplaysSettings = () => {
  const { desktopPrefs, updateDesktopPrefs, hardwarePrefs, updateHardwarePrefs } = useSystemPreferences();
  const { viewportWidth, viewportHeight } = useDesktopViewport();
  const display = hardwarePrefs?.display || {};

  return (
    <SettingsPanel
      title="Displays"
      description="Adjust screen brightness, Night Shift warmth, and resolution metrics."
      icon="display"
    >
      <SettingsGroup label="Built-in Liquid Retina XDR">
        <SettingsRow label={`Brightness (${desktopPrefs.brightness ?? 100}%)`}>
          <input
            type="range"
            className="ctrl-range"
            min="35"
            max="100"
            value={desktopPrefs.brightness ?? 100}
            onChange={(e) => updateDesktopPrefs({ brightness: Number(e.target.value) })}
          />
        </SettingsRow>

        <ToggleSwitch
          label="Night Shift"
          description="Applies a warmer color tone to reduce eye strain in low light"
          checked={Boolean(display.nightShift)}
          onChange={(e) => {
            soundEngine.playClick();
            updateHardwarePrefs("display", { nightShift: e.target.checked });
          }}
        />

        <ToggleSwitch
          label="True Tone"
          description="Automatically adapt display white balance"
          checked={display.trueTone !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateHardwarePrefs("display", { trueTone: e.target.checked });
          }}
        />

        <SettingsRow label="Active Resolution">
          <span className="sr-value">
            {viewportWidth} × {viewportHeight} px
          </span>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};
