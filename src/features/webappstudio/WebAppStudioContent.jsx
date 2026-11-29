import React, { useState, useMemo, memo } from "react";
import {
  FiPlus,
  FiPlay,
  FiTrash2,
  FiUpload,
  FiGlobe,
  FiCode,
  FiExternalLink,
  FiCheck,
  FiEdit3,
} from "react-icons/fi";
import { MacAppShell } from "@/ui/MacAppShell";
import { AppGlyph } from "@/ui/AppGlyph";
import { useSystemPreferences, useWindowManager, useTheme } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import "@/features/apps/MacApps.scss";

const ICON_PALETTE = [
  "linear-gradient(135deg, #3b82f6, #1d4ed8)",
  "linear-gradient(135deg, #8b5cf6, #ec4899)",
  "linear-gradient(135deg, #10b981, #059669)",
  "linear-gradient(135deg, #f97316, #ef4444)",
  "linear-gradient(135deg, #06b6d4, #2563eb)",
  "linear-gradient(135deg, #1e293b, #0f172a)",
];

const EMOJI_GLYPHS = ["🚀", "⚡", "🌐", "🎨", "🎮", "📊", "📝", "🤖", "🎵", "📦"];

const DEFAULT_HTML = `<div class="card">
  <h1>Hello macOS Web!</h1>
  <p id="status">Interactive sandboxed mini-app ready.</p>
  <button id="btn">Tap Counter: <span id="count">0</span></button>
</div>`;

const DEFAULT_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: -apple-system, BlinkMacSystemFont, sans-serif;
  background: linear-gradient(135deg, #0f172a, #1e1b4b);
  color: #f8fafc;
}
.card {
  padding: 28px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  text-align: center;
  max-width: 320px;
}
button {
  margin-top: 12px;
  padding: 10px 18px;
  border-radius: 10px;
  border: none;
  background: #38bdf8;
  color: #0f172a;
  font-weight: 700;
  cursor: pointer;
}`;

const DEFAULT_JS = `let clicks = 0;
const btn = document.getElementById("btn");
const count = document.getElementById("count");
btn?.addEventListener("click", () => {
  clicks += 1;
  count.textContent = String(clicks);
});`;

export function buildSandboxedSrcDoc(html = "", css = "", js = "") {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>${css || ""}</style>
</head>
<body>
${html || ""}
<script>
try {
${js || ""}
} catch (err) {
  const pre = document.createElement("pre");
  pre.style.color = "#ef4444";
  pre.style.padding = "12px";
  pre.textContent = "Runtime Error: " + (err && err.message ? err.message : err);
  document.body.appendChild(pre);
}
</script>
</body>
</html>`;
}

export const WebAppStudioContent = memo(function WebAppStudioContent() {
  const { webApps, saveWebApp, deleteWebApp, pushNotification } = useSystemPreferences();
  const { openApp } = useWindowManager();
  const { isLightTheme } = useTheme();

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [mode, setMode] = useState("code"); // "code" | "url"
  const [url, setUrl] = useState("https://example.com");
  const [html, setHtml] = useState(DEFAULT_HTML);
  const [css, setCss] = useState(DEFAULT_CSS);
  const [js, setJs] = useState(DEFAULT_JS);
  const [activeCodeTab, setActiveCodeTab] = useState("html");
  const [glyphColor, setGlyphColor] = useState(ICON_PALETTE[1]);
  const [glyphEmoji, setGlyphEmoji] = useState("🚀");
  const [customIconUrl, setCustomIconUrl] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const previewDoc = useMemo(() => buildSandboxedSrcDoc(html, css, js), [html, css, js]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setMode("code");
    setUrl("https://example.com");
    setHtml(DEFAULT_HTML);
    setCss(DEFAULT_CSS);
    setJs(DEFAULT_JS);
    setGlyphColor(ICON_PALETTE[1]);
    setGlyphEmoji("🚀");
    setCustomIconUrl("");
  };

  const loadAppForEdit = (app) => {
    setEditingId(app.id);
    setName(app.name || "");
    setMode(app.mode || "code");
    setUrl(app.url || "https://example.com");
    setHtml(app.html || "");
    setCss(app.css || "");
    setJs(app.js || "");
    setGlyphColor(app.glyphColor || ICON_PALETTE[0]);
    setGlyphEmoji(app.glyphEmoji || "🚀");
    setCustomIconUrl(app.customIconUrl || "");
  };

  const handleIconUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomIconUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImportCodeFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      const lower = file.name.toLowerCase();
      if (lower.endsWith(".css")) {
        setCss(content);
        setActiveCodeTab("css");
      } else if (lower.endsWith(".js")) {
        setJs(content);
        setActiveCodeTab("js");
      } else {
        setHtml(content);
        setActiveCodeTab("html");
      }
      if (!name.trim()) {
        setName(file.name.replace(/\.[^.]+$/, ""));
      }
      setMode("code");
    };
    reader.readAsText(file);
  };

  const handleSave = (e) => {
    e?.preventDefault();
    const cleanName = name.trim() || (mode === "url" ? "Web Shortcut" : "My Web App");
    let cleanUrl = url.trim();
    if (mode === "url" && cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = `https://${cleanUrl}`;
    }

    const saved = saveWebApp({
      id: editingId || undefined,
      name: cleanName,
      mode,
      url: cleanUrl,
      html,
      css,
      js,
      glyphColor,
      glyphEmoji,
      customIconUrl,
    });

    soundEngine.playNotification();
    setStatusMsg(`Saved "${cleanName}" to Launchpad, Dock & Desktop.`);
    pushNotification({
      app: "Web App Studio",
      title: editingId ? `Updated ${cleanName}` : `Created ${cleanName}`,
      body: "Added to Launchpad, Dock, Desktop & Applications",
      icon: glyphEmoji,
    });

    if (saved) {
      setEditingId(saved.id);
    }
    setTimeout(() => setStatusMsg(""), 3500);
  };

  const previewAppObj = {
    id: "preview",
    name: name || "Preview",
    glyphColor,
    glyphEmoji,
    customIconUrl,
  };

  return (
    <MacAppShell
      title="Web App Studio"
      noPadding
      toolbar={
        <button type="button" className="mac-btn" onClick={resetForm}>
          <FiPlus size={13} /> New App
        </button>
      }
    >
      <div className="mac-app-split">
        {/* Saved Apps Sidebar */}
        <div className="mac-app-sidebar">
          <div className="mac-sidebar-label">Created Apps ({webApps.length})</div>
          {webApps.length === 0 && (
            <div style={{ fontSize: "0.76rem", opacity: 0.6, padding: "0.5rem" }}>
              No custom apps yet. Build one with HTML/CSS/JS or a Website URL.
            </div>
          )}
          {webApps.map((app) => (
            <div
              key={app.id}
              className="mac-card"
              style={{ padding: "0.5rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <div style={{ width: 28, height: 28, flexShrink: 0 }}>
                  <AppGlyph app={app} size={28} isLightTheme={isLightTheme} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "0.8rem", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {app.name}
                  </div>
                  <div style={{ fontSize: "0.68rem", opacity: 0.6 }}>
                    {app.mode === "url" ? "Website App" : "HTML/CSS/JS"}
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.3rem" }}>
                <button
                  type="button"
                  className="mac-btn mac-btn--primary"
                  style={{ flex: 1, padding: "0.28rem 0.45rem", fontSize: "0.72rem" }}
                  onClick={() => openApp(app.id, app.name)}
                >
                  <FiPlay size={11} /> Run
                </button>
                <button
                  type="button"
                  className="mac-btn"
                  style={{ padding: "0.28rem 0.45rem", fontSize: "0.72rem" }}
                  onClick={() => loadAppForEdit(app)}
                  title="Edit"
                >
                  <FiEdit3 size={11} />
                </button>
                <button
                  type="button"
                  className="mac-btn mac-btn--danger"
                  style={{ padding: "0.28rem 0.45rem", fontSize: "0.72rem" }}
                  onClick={() => {
                    if (editingId === app.id) resetForm();
                    deleteWebApp(app.id);
                  }}
                  title="Delete"
                >
                  <FiTrash2 size={11} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Main Studio Workspace */}
        <form className="mac-app-main" onSubmit={handleSave} style={{ gap: "0.85rem" }}>
          <div className="was-grid">
            <div className="mac-card" style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <label style={{ fontSize: "0.76rem", fontWeight: 600 }}>App Name</label>
              <input
                type="text"
                className="mac-input"
                placeholder="e.g., Kanban Board or Notion"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <label style={{ fontSize: "0.76rem", fontWeight: 600 }}>App Icon</label>
              <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", flexWrap: "wrap" }}>
                <div style={{ width: 42, height: 42, flexShrink: 0 }}>
                  <AppGlyph app={previewAppObj} size={42} />
                </div>
                <label className="mac-btn" style={{ fontSize: "0.74rem" }}>
                  <FiUpload size={12} /> Upload Icon
                  <input type="file" accept="image/*" hidden onChange={handleIconUpload} />
                </label>
                {customIconUrl && (
                  <button type="button" className="mac-btn" style={{ fontSize: "0.72rem" }} onClick={() => setCustomIconUrl("")}>
                    Use Glyph
                  </button>
                )}
              </div>

              {!customIconUrl && (
                <>
                  <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                    {ICON_PALETTE.map((grad) => (
                      <button
                        key={grad}
                        type="button"
                        onClick={() => setGlyphColor(grad)}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: "50%",
                          background: grad,
                          border: glyphColor === grad ? "2px solid #fff" : "1px solid rgba(255,255,255,0.2)",
                          cursor: "pointer",
                        }}
                      />
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
                    {EMOJI_GLYPHS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setGlyphEmoji(em)}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 6,
                          border: glyphEmoji === em ? "1px solid var(--accent-color, #0a84ff)" : "1px solid transparent",
                          background: glyphEmoji === em ? "rgba(255,255,255,0.14)" : "transparent",
                          cursor: "pointer",
                          fontSize: "1rem",
                        }}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="mac-card" style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              <label style={{ fontSize: "0.76rem", fontWeight: 600 }}>Creation Method</label>
              <div className="mac-segmented">
                <button
                  type="button"
                  className={mode === "code" ? "is-active" : ""}
                  onClick={() => setMode("code")}
                >
                  <FiCode size={12} /> HTML / CSS / JS
                </button>
                <button
                  type="button"
                  className={mode === "url" ? "is-active" : ""}
                  onClick={() => setMode("url")}
                >
                  <FiGlobe size={12} /> Website URL
                </button>
              </div>

              {mode === "url" ? (
                <>
                  <label style={{ fontSize: "0.76rem", fontWeight: 600 }}>Website URL</label>
                  <input
                    type="url"
                    className="mac-input"
                    placeholder="https://example.com"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                  <div style={{ fontSize: "0.73rem", opacity: 0.72, lineHeight: 1.4 }}>
                    Website apps load inside a sandboxed window. Some external sites block iframe embedding via X-Frame-Options/CSP; the app window provides an automatic "Open in Browser Tab" fallback.
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.4rem" }}>
                    <div className="mac-segmented">
                      {["html", "css", "js"].map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          className={activeCodeTab === tab ? "is-active" : ""}
                          onClick={() => setActiveCodeTab(tab)}
                        >
                          {tab.toUpperCase()}
                        </button>
                      ))}
                    </div>
                    <label className="mac-btn" style={{ fontSize: "0.74rem" }}>
                      <FiUpload size={12} /> Import File
                      <input type="file" accept=".html,.htm,.css,.js,.txt" hidden onChange={handleImportCodeFile} />
                    </label>
                  </div>

                  <textarea
                    className="mac-textarea was-code-editor"
                    spellCheck={false}
                    value={activeCodeTab === "html" ? html : activeCodeTab === "css" ? css : js}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (activeCodeTab === "html") setHtml(val);
                      else if (activeCodeTab === "css") setCss(val);
                      else setJs(val);
                    }}
                  />
                </>
              )}
            </div>
          </div>

          {/* Live Preview */}
          <div className="mac-card" style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.78rem", fontWeight: 600 }}>
                Live Sandboxed Preview ({mode === "url" ? "External URL" : "Isolated srcDoc"})
              </span>
              {mode === "url" && url && (
                <a
                  href={url.startsWith("http") ? url : `https://${url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: "0.74rem", color: "#38bdf8", display: "inline-flex", alignItems: "center", gap: 4 }}
                >
                  Test in New Tab <FiExternalLink size={11} />
                </a>
              )}
            </div>

            {mode === "code" ? (
              <iframe
                title="Web App Live Preview"
                className="was-preview-frame"
                sandbox="allow-scripts allow-forms allow-modals"
                srcDoc={previewDoc}
              />
            ) : (
              <iframe
                title="Website Preview"
                className="was-preview-frame"
                sandbox="allow-scripts allow-forms allow-modals allow-popups"
                src={url.startsWith("http") ? url : `https://${url}`}
              />
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.65rem", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.78rem", color: "#4ade80" }}>
              {statusMsg && <><FiCheck size={13} /> {statusMsg}</>}
            </span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {editingId && (
                <button
                  type="button"
                  className="mac-btn"
                  onClick={() => openApp(editingId, name || "Web App")}
                >
                  <FiPlay size={13} /> Launch Window
                </button>
              )}
              <button type="submit" className="mac-btn mac-btn--primary">
                {editingId ? "Save Changes" : "Create & Install App"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </MacAppShell>
  );
});
