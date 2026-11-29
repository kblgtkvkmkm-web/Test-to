import React, { useState, useRef, useMemo } from "react";
import { FiImage, FiDownload, FiLayers, FiCamera, FiPlus, FiArrowLeft } from "react-icons/fi";
import { MacAppShell } from "@/ui";
import { WALLPAPERS, WALLPAPER_GROUPS } from "@/core/constants/wallpapers";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import "./MacApps.scss";

const CUSTOM_PHOTOS_KEY = "macweb_custom_photos_v1";

function loadCustomPhotos() {
  try {
    const raw = localStorage.getItem(CUSTOM_PHOTOS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function PhotosContent() {
  const {
    desktopWallpaper,
    setDesktopWallpaper,
    lockWallpaper,
    setLockWallpaper,
    pushNotification,
  } = useSystemPreferences();

  const [filterGroup, setFilterGroup] = useState("all");
  const [customPhotos, setCustomPhotos] = useState(loadCustomPhotos);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");
  const fileInputRef = useRef(null);

  const allPhotos = useMemo(() => {
    const bundled = WALLPAPERS.map((w) => ({
      id: w.id,
      name: w.name,
      image: w.image,
      thumbnail: w.thumbnail || w.image,
      group: w.id.startsWith("Tahoe") ? "tahoe" : "sequoia",
      isBundled: true,
    }));
    const uploaded = customPhotos.map((p) => ({
      ...p,
      group: "imports",
      isBundled: false,
    }));
    return [...uploaded, ...bundled];
  }, [customPhotos]);

  const visiblePhotos = useMemo(() => {
    if (filterGroup === "all") return allPhotos;
    return allPhotos.filter((p) => p.group === filterGroup);
  }, [allPhotos, filterGroup]);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !file.type.startsWith("image/")) {
      setStatusMsg("Please select a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (!dataUrl) return;
      const entry = {
        id: `custom-${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, ""),
        image: dataUrl,
        thumbnail: dataUrl,
      };
      setCustomPhotos((prev) => {
        const next = [entry, ...prev];
        try {
          localStorage.setItem(CUSTOM_PHOTOS_KEY, JSON.stringify(next));
          setStatusMsg(`Imported "${entry.name}".`);
        } catch {
          setStatusMsg("Imported for this session (image exceeds localStorage quota for saving).");
        }
        return next;
      });
      setSelectedPhoto({ ...entry, group: "imports" });
      soundEngine.playClick();
    };
    reader.readAsDataURL(file);
  };

  const applyDesktopWallpaper = (photo) => {
    const res = setDesktopWallpaper({
      id: photo.isBundled ? photo.id : "custom",
      type: "image",
      value: photo.image,
      name: photo.name,
    });
    if (res?.ok === false) {
      setStatusMsg("Applied for this session (too large for persistent storage).");
    } else {
      setStatusMsg(`Set "${photo.name}" as Desktop Wallpaper.`);
    }
    pushNotification({
      app: "Photos",
      title: "Desktop Wallpaper Updated",
      body: photo.name,
    });
  };

  const applyLockWallpaper = (photo) => {
    setLockWallpaper({
      id: photo.isBundled ? photo.id : "custom",
      type: "image",
      value: photo.image,
      name: photo.name,
    });
    setStatusMsg(`Set "${photo.name}" as Lock Screen Wallpaper.`);
    pushNotification({
      app: "Photos",
      title: "Lock Screen Updated",
      body: photo.name,
    });
  };

  const deleteCustomPhoto = (id) => {
    setCustomPhotos((prev) => {
      const next = prev.filter((p) => p.id !== id);
      try {
        localStorage.setItem(CUSTOM_PHOTOS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    if (selectedPhoto?.id === id) setSelectedPhoto(null);
    soundEngine.playTrash();
  };

  return (
    <MacAppShell
      title="Photos"
      noPadding
      toolbar={
        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            style={{ display: "none" }}
          />
          <button
            type="button"
            className="mac-btn mac-btn--primary"
            onClick={() => fileInputRef.current?.click()}
          >
            <FiPlus size={13} /> Import Photo
          </button>
        </div>
      }
    >
      <div className="mac-app-split">
        <aside className="mac-app-sidebar">
          <div className="mac-sidebar-label">Library</div>
          <button
            type="button"
            className={`mac-sidebar-btn ${filterGroup === "all" ? "is-active" : ""}`}
            onClick={() => setFilterGroup("all")}
          >
            <FiImage size={14} /> All Photos ({allPhotos.length})
          </button>
          <button
            type="button"
            className={`mac-sidebar-btn ${filterGroup === "imports" ? "is-active" : ""}`}
            onClick={() => setFilterGroup("imports")}
          >
            <FiDownload size={14} /> Imports ({customPhotos.length})
          </button>
          <div className="mac-sidebar-label">Collections</div>
          {WALLPAPER_GROUPS.map((grp) => (
            <button
              key={grp.id}
              type="button"
              className={`mac-sidebar-btn ${
                filterGroup === grp.id.toLowerCase() ? "is-active" : ""
              }`}
              onClick={() => setFilterGroup(grp.id.toLowerCase())}
            >
              <FiLayers size={14} /> {grp.title}
            </button>
          ))}
        </aside>

        <div className="mac-app-main" style={{ gap: "0.8rem" }}>
          {statusMsg && (
            <div
              className="mac-card"
              style={{
                padding: "0.55rem 0.75rem",
                fontSize: "0.8rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>{statusMsg}</span>
              <button
                type="button"
                className="mac-btn"
                style={{ padding: "0.2rem 0.5rem", fontSize: "0.72rem" }}
                onClick={() => setStatusMsg("")}
              >
                Dismiss
              </button>
            </div>
          )}

          {selectedPhoto ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", height: "100%" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                <button
                  type="button"
                  className="mac-btn"
                  onClick={() => setSelectedPhoto(null)}
                >
                  <FiArrowLeft size={13} /> Back to Grid
                </button>
                <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{selectedPhoto.name}</div>
                <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="mac-btn mac-btn--primary"
                    onClick={() => applyDesktopWallpaper(selectedPhoto)}
                  >
                    Set Desktop Wallpaper
                  </button>
                  <button
                    type="button"
                    className="mac-btn"
                    onClick={() => applyLockWallpaper(selectedPhoto)}
                  >
                    Set Lock Screen
                  </button>
                  {!selectedPhoto.isBundled && (
                    <button
                      type="button"
                      className="mac-btn mac-btn--danger"
                      onClick={() => deleteCustomPhoto(selectedPhoto.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  minHeight: "14rem",
                  borderRadius: "0.85rem",
                  overflow: "hidden",
                  background: "rgba(0,0,0,0.35)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src={selectedPhoto.image}
                  alt={selectedPhoto.name}
                  style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                />
              </div>
            </div>
          ) : visiblePhotos.length === 0 ? (
            <div className="mac-card" style={{ textAlign: "center", padding: "2rem" }}>
              <div style={{ display: "inline-grid", placeItems: "center", width: 48, height: 48, borderRadius: 12, background: "rgba(10,132,255,0.14)", color: "var(--accent-color, #0a84ff)", marginBottom: "0.65rem" }}>
                <FiCamera size={22} />
              </div>
              <div style={{ fontWeight: 600 }}>No photos in this album yet</div>
              <div style={{ fontSize: "0.8rem", opacity: 0.7, marginTop: "0.3rem" }}>
                Click "Import Photo" above to add an image from your device.
              </div>
            </div>
          ) : (
            <div className="mac-photos-grid">
              {visiblePhotos.map((photo) => {
                const isDesktop = desktopWallpaper.name === photo.name;
                const isLock = lockWallpaper.name === photo.name;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    className="mac-photo-tile"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedPhoto(photo);
                    }}
                    title={photo.name}
                  >
                    <img src={photo.thumbnail} alt={photo.name} loading="lazy" />
                    {(isDesktop || isLock) && (
                      <span
                        style={{
                          position: "absolute",
                          top: 6,
                          right: 6,
                          padding: "0.12rem 0.4rem",
                          borderRadius: 999,
                          background: "rgba(10,132,255,0.9)",
                          color: "#fff",
                          fontSize: "0.62rem",
                          fontWeight: 700,
                        }}
                      >
                        {isDesktop ? "Desktop" : "Lock"}
                      </span>
                    )}
                    <span
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        bottom: 0,
                        padding: "0.35rem 0.5rem",
                        background: "linear-gradient(to top, rgba(0,0,0,0.72), transparent)",
                        color: "#fff",
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        textAlign: "left",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {photo.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </MacAppShell>
  );
}

export default PhotosContent;
