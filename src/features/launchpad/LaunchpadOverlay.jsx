import React, { useState, useMemo, memo } from "react";
import { FiSearch, FiX, FiTrash2 } from "react-icons/fi";
import { APPS } from "@/core/constants/apps";
import { useSystemPreferences, useTheme } from "@/core/providers";
import { AppGlyph } from "@/ui/AppGlyph";
import { soundEngine } from "@/core/audio/soundEngine";
import "./LaunchpadOverlay.scss";

export const LaunchpadOverlay = memo(function LaunchpadOverlay({ onOpenApp }) {
  const {
    launchpadOpen,
    setLaunchpadOpen,
    webApps,
    deleteWebApp,
    trashItems,
  } = useSystemPreferences();
  const { isLightTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [editMode, setEditMode] = useState(false);

  const launchableApps = useMemo(() => {
    const builtIn = APPS.filter((a) => a.id !== "launchpad");
    const custom = (webApps || []).map((w) => ({
      ...w,
      isCustomWebApp: true,
    }));
    const combined = [...builtIn, ...custom];
    if (!query.trim()) return combined;
    const q = query.trim().toLowerCase();
    return combined.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        (app.category || "").toLowerCase().includes(q)
    );
  }, [webApps, query]);

  if (!launchpadOpen) return null;

  const handleClose = () => {
    setEditMode(false);
    setQuery("");
    setLaunchpadOpen(false);
  };

  const handleLaunch = (app) => {
    if (editMode) return;
    soundEngine.playClick();
    onOpenApp?.(app.id, app.name);
    handleClose();
  };

  return (
    <div
      className="mac-launchpad"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Launchpad"
    >
      <div className="mac-launchpad__top" onClick={(e) => e.stopPropagation()}>
        <div className="mac-launchpad__search">
          <FiSearch size={15} className="mac-launchpad__search-icon" />
          <input
            type="text"
            className="mac-launchpad__search-input"
            placeholder="Search apps"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="mac-launchpad__clear-btn"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              <FiX size={14} />
            </button>
          )}
        </div>

        {(webApps?.length > 0) && (
          <button
            type="button"
            className={`mac-launchpad__manage-btn${editMode ? " is-active" : ""}`}
            onClick={() => setEditMode((v) => !v)}
          >
            {editMode ? "Done" : "Manage Web Apps"}
          </button>
        )}
      </div>

      <div className="mac-launchpad__grid" onClick={(e) => e.stopPropagation()}>
        {launchableApps.map((app) => (
          <div key={app.id} className="mac-launchpad__item-wrap">
            <button
              type="button"
              className={`mac-launchpad__item${editMode && app.isCustomWebApp ? " is-jiggling" : ""}`}
              onClick={() => handleLaunch(app)}
            >
              <div className="mac-launchpad__icon">
                <AppGlyph
                  app={app}
                  size="100%"
                  isLightTheme={isLightTheme}
                  trashEmpty={!trashItems?.length}
                />
              </div>
              <span className="mac-launchpad__label">{app.name}</span>
            </button>

            {editMode && app.isCustomWebApp && (
              <button
                type="button"
                className="mac-launchpad__delete-badge"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteWebApp(app.id);
                }}
                title={`Delete ${app.name}`}
              >
                <FiTrash2 size={12} />
              </button>
            )}
          </div>
        ))}
      </div>

      {launchableApps.length === 0 && (
        <div className="mac-launchpad__empty" onClick={(e) => e.stopPropagation()}>
          No apps match "{query}"
        </div>
      )}
    </div>
  );
});
