import React from "react";
import { FiTrash2, FiFolder, FiFileText, FiRotateCcw } from "react-icons/fi";
import { MacAppShell } from "@/ui";
import { useSystemPreferences } from "@/core/providers";
import "./MacApps.scss";

export function TrashContent() {
  const { trashItems, restoreFromTrash, emptyTrash } = useSystemPreferences();

  return (
    <MacAppShell
      title="Trash"
      toolbar={
        <button
          type="button"
          className="mac-btn mac-btn--danger"
          disabled={trashItems.length === 0}
          onClick={emptyTrash}
        >
          Empty Trash
        </button>
      }
    >
      {trashItems.length === 0 ? (
        <div
          className="mac-card"
          style={{ textAlign: "center", padding: "3rem 1.5rem", marginTop: "1rem" }}
        >
          <div style={{ display: "inline-grid", placeItems: "center", width: 52, height: 52, borderRadius: 14, background: "rgba(128,128,128,0.14)", marginBottom: "0.65rem" }}>
            <FiTrash2 size={24} />
          </div>
          <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>Trash is Empty</div>
          <div style={{ fontSize: "0.8rem", opacity: 0.68, marginTop: "0.3rem" }}>
            Items moved to Trash from Finder or Desktop appear here.
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
          {trashItems.map((item) => (
            <div
              key={item.id}
              className="mac-card"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.75rem",
                flexWrap: "wrap",
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: "0.88rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
                  {item.kind === "Folder" ? <FiFolder size={15} /> : <FiFileText size={15} />}
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</span>
                </div>
                <div style={{ fontSize: "0.74rem", opacity: 0.7, marginTop: "0.15rem" }}>
                  {item.kind} · {item.size} · Deleted {item.deletedAt}
                </div>
              </div>
              <button
                type="button"
                className="mac-btn mac-btn--primary"
                onClick={() => restoreFromTrash(item.id)}
              >
                <FiRotateCcw size={12} /> Put Back
              </button>
            </div>
          ))}
        </div>
      )}
    </MacAppShell>
  );
}

export default TrashContent;
