import React from "react";
import { useSystemPreferences } from "@/core/providers";
import { SUPPORTED_LANGUAGES, COUNTRIES_REGIONS } from "@/core/i18n/translations";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow, ToggleSwitch } from "../../SettingsPanel";

export const LanguageRegionSettings = () => {
  const { languageRegion, updateLanguageRegion, pushNotification } = useSystemPreferences();

  const handleLanguageChange = (e) => {
    const language = e.target.value;
    soundEngine.playClick();
    updateLanguageRegion({ language });
    pushNotification({
      app: "System Settings",
      title: `Language set to ${language}`,
      body: "Menu bar, Context Menu, and Notification Center updated.",
      icon: "🌐",
    });
  };

  const handleRegionChange = (e) => {
    const region = e.target.value;
    soundEngine.playClick();
    const meta = COUNTRIES_REGIONS.find((c) => c.name === region);
    updateLanguageRegion({
      region,
      ...(languageRegion.autoTimezone !== false && meta?.tz ? { timezone: meta.tz } : {}),
    });
  };

  return (
    <SettingsPanel
      title="Language & Region"
      description="Customize system language, regional formats, time zone, and measurement units."
      icon="general"
    >
      <SettingsGroup label="Preferred Language">
        <SettingsRow label="System Language" description="Updates OS menus, Context Menus, and System Settings">
          <select
            className="ctrl-select"
            value={languageRegion.language || "English"}
            onChange={handleLanguageChange}
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.native} {l.native !== l.id ? `(${l.id})` : ""}
              </option>
            ))}
          </select>
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup label="Region & Date Formatting">
        <SettingsRow label="Country or Region">
          <select
            className="ctrl-select"
            value={languageRegion.region || "United States"}
            onChange={handleRegionChange}
          >
            {COUNTRIES_REGIONS.map((c) => (
              <option key={c.name} value={c.name}>
                {c.flag} {c.name}
              </option>
            ))}
          </select>
        </SettingsRow>

        <SettingsRow label="Time Zone">
          <select
            className="ctrl-select"
            value={languageRegion.timezone || "America/New_York"}
            onChange={(e) => {
              soundEngine.playClick();
              updateLanguageRegion({ timezone: e.target.value });
            }}
          >
            <option value="America/New_York">America/New_York</option>
            <option value="America/Los_Angeles">America/Los_Angeles</option>
            <option value="Europe/London">Europe/London</option>
            <option value="Europe/Paris">Europe/Paris</option>
            <option value="Europe/Berlin">Europe/Berlin</option>
            <option value="Africa/Cairo">Africa/Cairo</option>
            <option value="Asia/Dubai">Asia/Dubai</option>
            <option value="Asia/Tokyo">Asia/Tokyo</option>
          </select>
        </SettingsRow>

        <ToggleSwitch
          label="24-Hour Time"
          description="Show 24-hour clock in the Menu Bar and Lock Screen"
          checked={Boolean(languageRegion.use24Hour)}
          onChange={(e) => {
            soundEngine.playClick();
            updateLanguageRegion({ use24Hour: e.target.checked });
          }}
        />

        <SettingsRow label="First Day of Week">
          <select
            className="ctrl-select"
            value={languageRegion.firstDayOfWeek || "Sunday"}
            onChange={(e) => updateLanguageRegion({ firstDayOfWeek: e.target.value })}
          >
            <option value="Sunday">Sunday</option>
            <option value="Monday">Monday</option>
            <option value="Saturday">Saturday</option>
          </select>
        </SettingsRow>

        <SettingsRow label="Temperature">
          <select
            className="ctrl-select"
            value={languageRegion.temperatureUnit || "C"}
            onChange={(e) => updateLanguageRegion({ temperatureUnit: e.target.value })}
          >
            <option value="C">Celsius (°C)</option>
            <option value="F">Fahrenheit (°F)</option>
          </select>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};
