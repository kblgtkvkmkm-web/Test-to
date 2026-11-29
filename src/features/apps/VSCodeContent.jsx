import React, { useState, useMemo, memo } from "react";
import { FiFile, FiPlay, FiPlus, FiFolder, FiX } from "react-icons/fi";
import { MacAppShell } from "@/ui/MacAppShell";
import { soundEngine } from "@/core/audio/soundEngine";
import "@/features/apps/MacApps.scss";

const INITIAL_FILES = {
  "src/App.jsx": `import React from "react";\n\nexport default function App() {\n  return (\n    <main className="card">\n      <h1>macOS Web Studio</h1>\n      <p>Edit this file and press Run Preview.</p>\n    </main>\n  );\n}\n`,
  "index.html": `<div class="hero">\n  <h2>VS Code Live Preview</h2>\n  <p id="msg">Click Run Preview to render HTML + CSS right inside VS Code.</p>\n  <button onclick="document.getElementById('msg').textContent='Updated at ' + new Date().toLocaleTimeString()">Test Interaction</button>\n</div>`,
  "styles.css": `body {\n  font-family: -apple-system, sans-serif;\n  margin: 0;\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n  background: #0f172a;\n  color: #e2e8f0;\n}\n.hero {\n  padding: 24px;\n  border-radius: 14px;\n  background: rgba(56, 189, 248, 0.12);\n  border: 1px solid rgba(56, 189, 248, 0.3);\n  text-align: center;\n}\nbutton {\n  padding: 8px 16px;\n  border-radius: 8px;\n  border: none;\n  background: #0ea5e9;\n  color: #fff;\n  font-weight: 600;\n  cursor: pointer;\n}`,
  "README.md": `# Tahoe 26 Workspace\n\n- Explorer sidebar with live file switching\n- Editable multi-tab code buffer persisted locally\n- Sandboxed HTML + CSS live preview runner`,
};

export const VSCodeContent = memo(function VSCodeContent() {
  const [files, setFiles] = useState(() => {
    try {
      const saved = localStorage.getItem("macweb_vscode_files_v1");
      return saved ? JSON.parse(saved) : INITIAL_FILES;
    } catch {
      return INITIAL_FILES;
    }
  });

  const fileNames = useMemo(() => Object.keys(files), [files]);
  const [openTabs, setOpenTabs] = useState(["index.html", "styles.css", "src/App.jsx"]);
  const [activeFile, setActiveFile] = useState("index.html");
  const [showPreview, setShowPreview] = useState(false);

  const updateFile = (name, nextContent) => {
    setFiles((prev) => {
      const next = { ...prev, [name]: nextContent };
      try {
        localStorage.setItem("macweb_vscode_files_v1", JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const handleOpenFile = (name) => {
    soundEngine.playClick();
    if (!openTabs.includes(name)) setOpenTabs((prev) => [...prev, name]);
    setActiveFile(name);
  };

  const handleCloseTab = (name, e) => {
    e.stopPropagation();
    const next = openTabs.filter((t) => t !== name);
    setOpenTabs(next);
    if (activeFile === name) {
      setActiveFile(next[0] || fileNames[0] || "");
    }
  };

  const handleCreateFile = () => {
    const newName = `untitled-${fileNames.length + 1}.js`;
    updateFile(newName, "// New JavaScript module\nconsole.log('Hello macOS');\n");
    handleOpenFile(newName);
  };

  const currentContent = files[activeFile] || "";
  const lineCount = currentContent.split("\n").length;

  const previewDoc = useMemo(() => {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${files["styles.css"] || ""}</style></head><body>${files["index.html"] || ""}</body></html>`;
  }, [files]);

  return (
    <MacAppShell
      title={`Visual Studio Code — ${activeFile || "Workspace"}`}
      noPadding
      toolbar={
        <>
          <button type="button" className="mac-btn" style={{ padding: "0.24rem 0.55rem", fontSize: "0.72rem" }} onClick={handleCreateFile}>
            <FiPlus size={12} /> File
          </button>
          <button
            type="button"
            className={`mac-btn${showPreview ? " mac-btn--primary" : ""}`}
            style={{ padding: "0.24rem 0.6rem", fontSize: "0.72rem" }}
            onClick={() => {
              soundEngine.playClick();
              setShowPreview((v) => !v);
            }}
          >
            <FiPlay size={12} /> {showPreview ? "Code" : "Run Preview"}
          </button>
        </>
      }
    >
      <div className="mac-app-split" style={{ background: "#1e1e1e" }}>
        <div className="mac-app-sidebar" style={{ background: "#252526", width: "12.5rem" }}>
          <div className="mac-sidebar-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <FiFolder size={12} /> EXPLORER
          </div>
          {fileNames.map((fname) => (
            <button
              key={fname}
              type="button"
              className={`mac-sidebar-btn${activeFile === fname ? " is-active" : ""}`}
              style={{ fontFamily: "var(--monospace-font-family)", fontSize: "0.78rem" }}
              onClick={() => handleOpenFile(fname)}
            >
              <FiFile size={13} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{fname}</span>
            </button>
          ))}
        </div>

        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", background: "#1e1e1e" }}>
          {/* Tabs */}
          <div style={{ display: "flex", overflowX: "auto", background: "#2d2d2d", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            {openTabs.map((tab) => (
              <div
                key={tab}
                onClick={() => setActiveFile(tab)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "0.45rem 0.75rem",
                  fontSize: "0.76rem",
                  fontFamily: "var(--monospace-font-family)",
                  background: activeFile === tab ? "#1e1e1e" : "transparent",
                  borderRight: "1px solid rgba(255,255,255,0.06)",
                  borderTop: activeFile === tab ? "2px solid var(--accent-color, #0a84ff)" : "2px solid transparent",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                <span>{tab}</span>
                {openTabs.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => handleCloseTab(tab, e)}
                    style={{ background: "none", border: "none", color: "rgba(255,255,255,0.5)", cursor: "pointer", padding: 0, display: "flex" }}
                  >
                    <FiX size={11} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {showPreview ? (
            <iframe
              title="VS Code Live Preview"
              sandbox="allow-scripts allow-forms allow-modals"
              srcDoc={previewDoc}
              style={{ flex: 1, border: "none", background: "#fff" }}
            />
          ) : (
            <div style={{ flex: 1, minHeight: 0, display: "flex", overflow: "auto" }}>
              <div
                aria-hidden="true"
                style={{
                  padding: "0.75rem 0.65rem",
                  textAlign: "right",
                  fontFamily: "var(--monospace-font-family)",
                  fontSize: "0.8rem",
                  lineHeight: 1.55,
                  color: "rgba(255,255,255,0.3)",
                  userSelect: "none",
                  borderRight: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              <textarea
                value={currentContent}
                onChange={(e) => updateFile(activeFile, e.target.value)}
                spellCheck={false}
                style={{
                  flex: 1,
                  minWidth: 0,
                  border: "none",
                  outline: "none",
                  resize: "none",
                  background: "transparent",
                  color: "#e2e8f0",
                  padding: "0.75rem",
                  fontFamily: "var(--monospace-font-family)",
                  fontSize: "0.84rem",
                  lineHeight: 1.55,
                }}
              />
            </div>
          )}

          <div
            style={{
              height: "1.55rem",
              padding: "0 0.75rem",
              background: "#007acc",
              color: "#fff",
              fontSize: "0.7rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span>main* • {activeFile}</span>
            <span>{lineCount} lines • UTF-8 • Spaces: 2</span>
          </div>
        </div>
      </div>
    </MacAppShell>
  );
});
