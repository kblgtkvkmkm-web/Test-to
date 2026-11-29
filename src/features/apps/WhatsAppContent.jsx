import React, { useState, memo } from "react";
import { FiSend } from "react-icons/fi";
import { MacAppShell } from "@/ui/MacAppShell";
import { soundEngine } from "@/core/audio/soundEngine";
import "@/features/apps/MacApps.scss";

const INITIAL_CHATS = [
  {
    id: "omar",
    name: "Omar Khaled",
    initials: "OK",
    color: "linear-gradient(135deg, #10b981, #047857)",
    status: "online",
    messages: [
      { id: "w1", from: "them", text: "Assalamu Alaikum! Tested the macOS web build on desktop?", time: "10:12" },
      { id: "w2", from: "me", text: "Yes, running smoothly on both desktop and mobile screens!", time: "10:14" },
    ],
  },
  {
    id: "family",
    name: "Weekend Group",
    initials: "WG",
    color: "linear-gradient(135deg, #14b8a6, #0f766e)",
    status: "last seen today",
    messages: [
      { id: "w3", from: "them", text: "See everyone at 6 PM!", time: "Yesterday" },
    ],
  },
];

function getInitials(c) {
  if (c.initials) return c.initials;
  return (c.name || "W").slice(0, 2).toUpperCase();
}

export const WhatsAppContent = memo(function WhatsAppContent() {
  const [chats, setChats] = useState(() => {
    try {
      const saved = localStorage.getItem("macweb_whatsapp_v1");
      return saved ? JSON.parse(saved) : INITIAL_CHATS;
    } catch {
      return INITIAL_CHATS;
    }
  });
  const [activeId, setActiveId] = useState("omar");
  const [draft, setDraft] = useState("");

  const active = chats.find((c) => c.id === activeId) || chats[0];

  const handleSend = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !active) return;
    const t = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
    const next = chats.map((c) =>
      c.id === active.id
        ? { ...c, messages: [...c.messages, { id: `wm-${Date.now()}`, from: "me", text, time: t }] }
        : c
    );
    setChats(next);
    setDraft("");
    try { localStorage.setItem("macweb_whatsapp_v1", JSON.stringify(next)); } catch {}
    soundEngine.playClick();
  };

  return (
    <MacAppShell title={`WhatsApp — ${active?.name || ""}`} noPadding>
      <div className="mac-app-split">
        <div className="mac-app-sidebar">
          <div className="mac-sidebar-label" style={{ color: "#16a34a" }}>WhatsApp Chats</div>
          {chats.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              className={`mac-sidebar-btn${activeId === c.id ? " is-active" : ""}`}
              style={activeId === c.id ? { background: "#128c7e", color: "#fff" } : undefined}
              onClick={() => setActiveId(c.id)}
            >
              <span
                className="mac-avatar"
                style={{ background: c.color || (idx % 2 === 0 ? "#10b981" : "#14b8a6") }}
              >
                {getInitials(c)}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{c.name}</div>
                <div style={{ fontSize: "0.7rem", opacity: 0.72 }}>{c.status}</div>
              </div>
            </button>
          ))}
        </div>

        <div className="mac-chat-canvas is-whatsapp">
          {active && (
            <div className="mac-chat-header">
              <span
                className="mac-avatar"
                style={{ width: "1.8rem", height: "1.8rem", fontSize: "0.68rem", background: active.color || "#10b981" }}
              >
                {getInitials(active)}
              </span>
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.86rem" }}>{active.name}</div>
                <div style={{ fontSize: "0.7rem", opacity: 0.65 }}>{active.status}</div>
              </div>
            </div>
          )}

          <div className="mac-chat-thread">
            {active?.messages.map((m) => (
              <div key={m.id} className={`mac-chat-bubble${m.from === "me" ? " is-wa-me" : ""}`}>
                <div>{m.text}</div>
                <div className="mac-chat-meta">{m.time} {m.from === "me" ? "✓✓" : ""}</div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} style={{ display: "flex", gap: "0.5rem", padding: "0.65rem", borderTop: "1px solid var(--divider, rgba(255,255,255,0.08))" }}>
            <input
              type="text"
              className="mac-input"
              style={{ borderRadius: 999 }}
              placeholder="Type a message"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="mac-btn" style={{ background: "#25D366", color: "#052e16", borderColor: "transparent" }} aria-label="Send message">
              <FiSend size={14} />
            </button>
          </form>
        </div>
      </div>
    </MacAppShell>
  );
});
