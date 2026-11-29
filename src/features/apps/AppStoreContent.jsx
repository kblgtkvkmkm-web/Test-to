import React, { useState, useMemo } from "react";
import { FiStar, FiGrid, FiPlus, FiSearch } from "react-icons/fi";
import { MacAppShell, AppGlyph } from "@/ui";
import { APPS } from "@/core/constants/apps";
import { useSystemPreferences, useWindowManager } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import "./MacApps.scss";

export function AppStoreContent() {
  const { dockPrefs, toggleDockPin, webApps, deleteWebApp } = useSystemPreferences();
  const { openApp } = useWindowManager();
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const catalog = useMemo(() => {
    const builtIn = APPS.filter((a) => !a.isOverlay && a.id !== "trash");
    return [...builtIn, ...webApps];
  }, [webApps]);

  const categories = useMemo(() => {
    const set = new Set(["All"]);
    catalog.forEach((a) => set.add(a.category || "Custom"));
    return Array.from(set);
  }, [catalog]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((app) => {
      const cat = app.category || "Custom";
      if (category !== "All" && cat !== category) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q)
      );
    });
  }, [catalog, category, search]);

  return (
    <MacAppShell
      title="App Store"
      noPadding
      toolbar={
        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <FiSearch size={12} style={{ position: "absolute", left: "0.6rem", opacity: 0.55, pointerEvents: "none" }} />
            <input
              type="text"
              className="mac-input"
              style={{ width: "11rem", padding: "0.28rem 0.65rem 0.28rem 1.7rem", fontSize: "0.78rem", borderRadius: 999 }}
              placeholder="Search apps..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="mac-btn mac-btn--primary"
            onClick={() => openApp("webappstudio", "Web App Studio")}
          >
            <FiPlus size={13} /> Create Web App
          </button>
        </div>
      }
    >
      <div className="mac-app-split">
        <aside className="mac-app-sidebar">
          <div className="mac-sidebar-label">Discover</div>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`mac-sidebar-btn ${category === cat ? "is-active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat === "All" ? <FiStar size={14} /> : <FiGrid size={14} />}
              <span>{cat}</span>
            </button>
          ))}
        </aside>

        <div className="mac-app-main" style={{ gap: "0.85rem" }}>
          <div
            className="mac-card"
            style={{
              background: "linear-gradient(135deg, rgba(10,132,255,0.28), rgba(139,92,246,0.26))",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.75rem",
            }}
          >
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", opacity: 0.8 }}>
                Featured Studio
              </div>
              <div style={{ fontSize: "1.1rem", fontWeight: 700, marginTop: "0.15rem" }}>
                Build & Pin Your Own Mac Web Apps
              </div>
              <div style={{ fontSize: "0.8rem", opacity: 0.82, marginTop: "0.2rem" }}>
                Create custom HTML/CSS/JS apps or URL apps and run them directly on your desktop.
              </div>
            </div>
            <button
              type="button"
              className="mac-btn mac-btn--primary"
              onClick={() => openApp("webappstudio", "Web App Studio")}
            >
              Open Web App Studio
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(15rem, 1fr))",
              gap: "0.65rem",
            }}
          >
            {filtered.map((app) => {
              const pinned = (dockPrefs.pinnedApps || []).includes(app.id);
              return (
                <div
                  key={app.id}
                  className="mac-card"
                  style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
                >
                  <AppGlyph app={app} size={44} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: "0.88rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {app.name}
                    </div>
                    <div style={{ fontSize: "0.72rem", opacity: 0.68 }}>
                      {app.category || (app.isCustomWebApp ? "Web App" : "macOS App")}
                    </div>
                    <div style={{ display: "flex", gap: "0.35rem", marginTop: "0.45rem", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="mac-btn mac-btn--primary"
                        style={{ padding: "0.26rem 0.6rem", fontSize: "0.72rem" }}
                        onClick={() => {
                          soundEngine.playClick();
                          openApp(app.id, app.name);
                        }}
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        className="mac-btn"
                        style={{ padding: "0.26rem 0.55rem", fontSize: "0.72rem" }}
                        onClick={() => {
                          soundEngine.playClick();
                          toggleDockPin(app.id);
                        }}
                      >
                        {pinned ? "Unpin Dock" : "Pin to Dock"}
                      </button>
                      {app.isCustomWebApp && (
                        <button
                          type="button"
                          className="mac-btn mac-btn--danger"
                          style={{ padding: "0.26rem 0.5rem", fontSize: "0.72rem" }}
                          onClick={() => deleteWebApp(app.id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </MacAppShell>
  );
}

export default AppStoreContent;
