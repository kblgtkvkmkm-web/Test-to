import React, { useState, useEffect } from "react";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import { SettingsPanel, SettingsGroup, SettingsRow } from "../../SettingsPanel";

const PRINTERS_KEY = "macweb_printers_v1";

export const PrintersSettings = () => {
  const { pushNotification } = useSystemPreferences();
  const [printers, setPrinters] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PRINTERS_KEY) || "null");
      if (Array.isArray(saved)) return saved;
    } catch {}
    return [
      { id: "prt-1", name: "HP LaserJet Pro", status: "Ready", location: "Office" },
      { id: "prt-2", name: "Canon PIXMA AirPrint", status: "Idle", location: "Home" },
    ];
  });
  const [adding, setAdding] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [locInput, setLocInput] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(PRINTERS_KEY, JSON.stringify(printers));
    } catch {}
  }, [printers]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    soundEngine.playClick();
    setPrinters((prev) => [
      ...prev,
      { id: `prt-${Date.now()}`, name: nameInput.trim(), status: "Ready", location: locInput.trim() || "Local Network" },
    ]);
    setNameInput("");
    setLocInput("");
    setAdding(false);
  };

  return (
    <SettingsPanel
      title="Printers & Scanners"
      description="Manage local network printers and scanners connected to your Mac."
      icon="printer"
    >
      <SettingsGroup label="Printers">
        {printers.map((printer) => (
          <SettingsRow key={printer.id} label={printer.name} description={`${printer.location} · ${printer.status}`}>
            <div style={{ display: "flex", gap: "0.4rem" }}>
              <button
                type="button"
                className="ctrl-button"
                onClick={() => {
                  soundEngine.playClick();
                  pushNotification({
                    app: "Print Center",
                    title: `Test Page Queued`,
                    body: `Sending simulated print job to ${printer.name}.`,
                    icon: "🖨️",
                  });
                }}
              >
                Print Test
              </button>
              <button
                type="button"
                className="ctrl-button"
                style={{ color: "#ff453a" }}
                onClick={() => {
                  soundEngine.playClick();
                  setPrinters((prev) => prev.filter((p) => p.id !== printer.id));
                }}
              >
                Remove
              </button>
            </div>
          </SettingsRow>
        ))}

        <SettingsRow label="Add Printer, Scanner, or Fax…" chevron onClick={() => { soundEngine.playClick(); setAdding((v) => !v); }} />
        {adding && (
          <form onSubmit={handleAdd} style={{ padding: "0.75rem 0.9rem", display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
            <input
              type="text"
              className="ctrl-select"
              style={{ flex: 1, minWidth: "9rem", backgroundImage: "none", paddingRight: "0.65rem" }}
              placeholder="Printer name (e.g. Epson EcoTank)"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
            />
            <input
              type="text"
              className="ctrl-select"
              style={{ flex: 1, minWidth: "7rem", backgroundImage: "none", paddingRight: "0.65rem" }}
              placeholder="Location (e.g. Studio)"
              value={locInput}
              onChange={(e) => setLocInput(e.target.value)}
            />
            <button type="submit" className="ctrl-button" style={{ background: "var(--accent-color, #0a84ff)", color: "#fff", borderColor: "transparent" }}>
              Add
            </button>
          </form>
        )}
      </SettingsGroup>
    </SettingsPanel>
  );
};
