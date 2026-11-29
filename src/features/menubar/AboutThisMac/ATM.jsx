import React, { useCallback } from "react";
import { AssetIcon } from "@/ui";
import { APP_ICONS } from "@/assets/paths";
import { useDesktopViewport, useSystemPreferences } from "@/core/providers";

export default function AboutThisMac({ onClose, onOpenSettings }) {
  const { viewportWidth, viewportHeight } = useDesktopViewport();
  const { userProfile } = useSystemPreferences();

  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose]
  );

  return (
    <div className="about-mac-backdrop" onClick={handleBackdropClick}>
      <div className="about-mac-window" role="dialog" aria-label="About This Mac">
        <div className="about-mac-titlebar">
          <div className="about-mac-traffic">
            <button
              type="button"
              className="tl tl-close"
              onClick={onClose}
              aria-label="Close About This Mac"
            />
            <span className="tl tl-min" />
            <span className="tl tl-max" />
          </div>
          <span className="about-mac-title">About This Mac</span>
        </div>

        <div className="about-mac-content">
          <div className="about-mac-left">
            <div className="about-mac-icon">
              <AssetIcon path={APP_ICONS.logotype} size={72} />
            </div>
            <div className="about-mac-version">
              <span className="about-mac-os-name">MacBook Pro</span>
              <span className="about-mac-os-version">macOS Tahoe 26.0.1</span>
              <span className="about-mac-os-build">Build 26A344 · Simulated</span>
            </div>
            <div className="about-mac-disclaimer">
              <span>Local Browser Desktop Environment</span>
              <span>User: @{userProfile.username || "alex"}</span>
            </div>
          </div>

          <div className="about-mac-right">
            <div className="about-mac-specs">
              <div className="about-mac-spec-row">
                <span className="spec-label">Chip</span>
                <span className="spec-value">Apple M3 Max (Demo)</span>
              </div>
              <div className="about-mac-spec-row">
                <span className="spec-label">Graphics</span>
                <span className="spec-value">30-Core GPU</span>
              </div>
              <div className="about-mac-spec-row">
                <span className="spec-label">Memory</span>
                <span className="spec-value">36 GB Unified</span>
              </div>
              <div className="about-mac-spec-row">
                <span className="spec-label">Startup Disk</span>
                <span className="spec-value">512 GB Macintosh HD</span>
              </div>
              <div className="about-mac-spec-row">
                <span className="spec-label">Display</span>
                <span className="spec-value">
                  {viewportWidth} × {viewportHeight} px
                </span>
              </div>
              <div className="about-mac-spec-row">
                <span className="spec-label">Serial</span>
                <span className="spec-value">C02TAHOE26M3</span>
              </div>
            </div>

            <div className="about-mac-actions">
              <button
                type="button"
                className="about-mac-btn"
                onClick={() => {
                  onOpenSettings?.("about");
                  onClose();
                }}
              >
                More Info…
              </button>
              <button
                type="button"
                className="about-mac-btn"
                onClick={() => {
                  onOpenSettings?.("displays");
                  onClose();
                }}
              >
                Displays…
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
