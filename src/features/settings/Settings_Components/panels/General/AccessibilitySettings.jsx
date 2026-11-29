import React from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, ToggleSwitch } from "../../SettingsPanel";

export const AccessibilitySettings = () => {
  const { accessibility, setAccessibility } = useSystemPreferences();

  const toggleKey = (key) => (e) => {
    soundEngine.playClick();
    const checked = e.target.checked;
    setAccessibility((prev) => ({ ...prev, [key]: checked }));
  };

  return (
    <SettingsPanel
      title="Accessibility"
      description="Customize motion, contrast, transparency, and text sizing across macOS."
      icon="accessibility"
    >
      <SettingsGroup label="Display">
        <ToggleSwitch
          label="Larger Interface Text"
          description="Increases system-wide text readability across panels and lists"
          checked={Boolean(accessibility.largerText)}
          onChange={toggleKey("largerText")}
        />
        <ToggleSwitch
          label="Increase Contrast"
          description="Enhances borders and focus rings around windows, cards, and menus"
          checked={Boolean(accessibility.increaseContrast)}
          onChange={toggleKey("increaseContrast")}
        />
        <ToggleSwitch
          label="Reduce Transparency"
          description="Replaces frosted glass blur with higher-contrast solid backgrounds"
          checked={Boolean(accessibility.reduceTransparency)}
          onChange={toggleKey("reduceTransparency")}
        />
        <ToggleSwitch
          label="Reduce Motion"
          description="Disables Dock magnification, zoom, and window bounce animations"
          checked={Boolean(accessibility.reduceMotion)}
          onChange={toggleKey("reduceMotion")}
        />
      </SettingsGroup>

      <SettingsGroup label="Spoken Content">
        <ToggleSwitch
          label="VoiceOver Audio Hints"
          description="Play tactile audio cues when opening apps and dialogs"
          checked={Boolean(accessibility.voiceOverHint)}
          onChange={toggleKey("voiceOverHint")}
        />
      </SettingsGroup>
    </SettingsPanel>
  );
};
