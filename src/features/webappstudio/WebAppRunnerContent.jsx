import React, { useMemo, useState, memo } from "react";
import { FiExternalLink, FiRefreshCw, FiAlertCircle } from "react-icons/fi";
import { MacAppShell } from "@/ui/MacAppShell";
import { useSystemPreferences } from "@/core/providers";
import { buildSandboxedSrcDoc } from "./WebAppStudioContent";

export const WebAppRunnerContent = memo(function WebAppRunnerContent({ appId }) {
  const { webApps } = useSystemPreferences();
  const [reloadKey, setReloadKey] = useState(0);
  const [showUrlHint, setShowUrlHint] = useState(false);

  const app = useMemo(
    () => (webApps || []).find((w) => w.id === appId),
    [webApps, appId]
  );

  const srcDoc = useMemo(() => {
    if (!app || app.mode === "url") return "";
    return buildSandboxedSrcDoc(app.html, app.css, app.js);
  }, [app]);

  if (!app) {
    return (
      <MacAppShell title="Web App">
        <div style={{ padding: "1.5rem", textAlign: "center", opacity: 0.75 }}>
          This custom Web App was deleted or could not be found.
        </div>
      </MacAppShell>
    );
  }

  const normalizedUrl = app.url && /^https?:\/\//i.test(app.url) ? app.url : `https://${app.url || ""}`;

  return (
    <MacAppShell
      title={app.name}
      noPadding
      toolbar={
        <>
          <button
            type="button"
            className="mac-btn"
            style={{ padding: "0.25rem 0.55rem", fontSize: "0.72rem" }}
            onClick={() => setReloadKey((k) => k + 1)}
            title="Reload App"
          >
            <FiRefreshCw size={12} />
          </button>
          {app.mode === "url" && (
            <a
              href={normalizedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mac-btn"
              style={{ padding: "0.25rem 0.55rem", fontSize: "0.72rem", textDecoration: "none" }}
            >
              <FiExternalLink size={12} /> Open Tab
            </a>
          )}
        </>
      }
    >
      {app.mode === "url" ? (
        <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
          {showUrlHint && (
            <div style={{
              padding: "0.45rem 0.75rem",
              background: "rgba(245, 158, 11, 0.16)",
              borderBottom: "1px solid rgba(245, 158, 11, 0.3)",
              fontSize: "0.75rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.5rem",
            }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <FiAlertCircle size={13} />
                If this site appears blank, its security headers block embedded iframes.
              </span>
              <a href={normalizedUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#fbbf24", fontWeight: 600 }}>
                Open Externally
              </a>
            </div>
          )}
          <iframe
            key={reloadKey}
            title={app.name}
            src={normalizedUrl}
            sandbox="allow-scripts allow-forms allow-modals allow-popups"
            onLoad={() => setShowUrlHint(true)}
            style={{ width: "100%", flex: 1, border: "none", background: "#fff" }}
          />
        </div>
      ) : (
        <iframe
          key={reloadKey}
          title={app.name}
          srcDoc={srcDoc}
          sandbox="allow-scripts allow-forms allow-modals"
          style={{ width: "100%", flex: 1, border: "none", background: "#fff" }}
        />
      )}
    </MacAppShell>
  );
});
