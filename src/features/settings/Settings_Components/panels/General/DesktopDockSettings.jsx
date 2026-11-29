import React from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, ToggleSwitch, SettingsRow } from "../../SettingsPanel";

export const DesktopDockSettings = () => {
  const {
    dockPrefs,
    updateDockPrefs,
    desktopPrefs,
    updateDesktopPrefs,
    stageManager,
    setStageManager,
  } = useSystemPreferences();

  return (
    <SettingsPanel title="Desktop & Dock" description="Customize Dock position, icon size, magnification, and desktop elements" icon="desktopdock">
      <SettingsGroup label="Dock">
        <SettingsRow label={`Size (${dockPrefs.size}px)`}>
          <input
            type="range"
            className="ctrl-range"
            min="40"
            max="80"
            value={dockPrefs.size}
            onChange={(e) => updateDockPrefs({ size: Number(e.target.value) })}
          />
        </SettingsRow>
        <SettingsRow label="Position on screen">
          <select
            className="ctrl-select"
            value={dockPrefs.position || "bottom"}
            onChange={(e) => {
              soundEngine.playClick();
              updateDockPrefs({ position: e.target.value });
            }}
          >
            <option value="bottom">Bottom</option>
            <option value="left">Left</option>
            <option value="right">Right</option>
          </select>
        </SettingsRow>
        <ToggleSwitch
          label="Magnification"
          checked={Boolean(dockPrefs.magnification)}
          onChange={(e) => {
            soundEngine.playClick();
            updateDockPrefs({ magnification: e.target.checked });
          }}
        />
        <ToggleSwitch
          label="Automatically hide and show the Dock"
          checked={Boolean(dockPrefs.autoHide)}
          onChange={(e) => {
            soundEngine.playClick();
            updateDockPrefs({ autoHide: e.target.checked });
          }}
        />
      </SettingsGroup>

      <SettingsGroup label="Desktop & Stage Manager">
        <ToggleSwitch
          label="Stage Manager"
          description="Keep your active window centered with recent apps organized on the side"
          checked={Boolean(stageManager)}
          onChange={(e) => {
            soundEngine.playClick();
            setStageManager(e.target.checked);
          }}
        />
        <ToggleSwitch
          label="Show Desktop Icons"
          checked={desktopPrefs.showIcons !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateDesktopPrefs({ showIcons: e.target.checked });
          }}
        />
        <ToggleSwitch
          label="Show Desktop Widgets"
          checked={desktopPrefs.showWidgets !== false}
          onChange={(e) => {
            soundEngine.playClick();
            updateDesktopPrefs({ showWidgets: e.target.checked });
          }}
        />
        <ToggleSwitch
          label="Use Stacks on Desktop"
          description="Group desktop items automatically by kind"
          checked={Boolean(desktopPrefs.showStacks)}
          onChange={(e) => {
            soundEngine.playClick();
            updateDesktopPrefs({ showStacks: e.target.checked });
          }}
        />
        <SettingsRow label="Desktop Icon Size">
          <select
            className="ctrl-select"
            value={desktopPrefs.iconSize || "medium"}
            onChange={(e) => {
              soundEngine.playClick();
              updateDesktopPrefs({ iconSize: e.target.value });
            }}
          >
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </SettingsRow>
        <SettingsRow label="Sort by">
          <select
            className="ctrl-select"
            value={desktopPrefs.sortBy || "name"}
            onChange={(e) => updateDesktopPrefs({ sortBy: e.target.value })}
          >
            <option value="name">Name</option>
            <option value="kind">Kind</option>
            <option value="date">Date Added</option>
          </select>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  );
};
