import React, { useState, memo } from "react";
import { FiSend } from "react-icons/fi";
import { MacAppShell } from "@/ui/MacAppShell";
import { soundEngine } from "@/core/audio/soundEngine";
import "@/features/apps/MacApps.scss";

const INITIAL_THREADS = [
  {
    id: "maya",
    name: "Maya Lin",
    initials: "ML",
    color: "linear-gradient(135deg, #ec4899, #8b5cf6)",
    status: "iMessage",
    messages: [
      { id: "m1", from: "them", text: "Hey! Did you test the new macOS lock screen yet?", time: "9:32 AM" },
      { id: "m2", from: "me", text: "Yes! Wallpaper customization and clock look super clean.", time: "9:35 AM" },
    ],
  },
  {
    id: "dev",
    name: "Design Team",
    initials: "DT",
    color: "linear-gradient(135deg, #3b82f6, #06b6d4)",
    status: "3 People",
    messages: [
      { id: "m3", from: "them", text: "Try launching Web App Studio from the Dock!", time: "Yesterday" },
    ],
  },
];

function getInitials(t) {
  if (t.initials) return t.initials;
  return (t.name || "M").slice(0, 2).toUpperCase();
}

export const MessagesContent = memo(function MessagesContent() {
  const [threads, setThreads] = useState(() => {
    try {
      const saved = localStorage.getItem("macweb_messages_v1");
      return saved ? JSON.parse(saved) : INITIAL_THREADS;
    } catch {
      return INITIAL_THREADS;
    }
  });
  const [activeId, setActiveId] = useState("maya");
  const [draft, setDraft] = useState("");

  const active = threads.find((t) => t.id === activeId) || threads[0];

  const saveThreads = (next) => {
    setThreads(next);
    try {
      localStorage.setItem("macweb_messages_v1", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !active) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const withMine = threads.map((t) =>
      t.id === active.id
        ? { ...t, messages: [...t.messages, { id: `m-${Date.now()}`, from: "me", text, time: nowTime }] }
        : t
    );
    saveThreads(withMine);
    setDraft("");
    soundEngine.playClick();

    setTimeout(() => {
      const replyTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setThreads((curr) => {
        const next = curr.map((t) =>
          t.id === active.id
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  { id: `r-${Date.now()}`, from: "them", text: `Got it: "${text}"`, time: replyTime },
                ],
              }
            : t
        );
        try { localStorage.setItem("macweb_messages_v1", JSON.stringify(next)); } catch {}
        soundEngine.playNotification();
        return next;
      });
    }, 650);
  };

  return (
    <MacAppShell title={`Messages — ${active?.name || ""}`} noPadding>
      <div className="mac-app-split">
        <div className="mac-app-sidebar">
          <div className="mac-sidebar-label">Conversations</div>
          {threads.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              className={`mac-sidebar-btn${activeId === t.id ? " is-active" : ""}`}
              onClick={() => setActiveId(t.id)}
            >
              <span
                className="mac-avatar"
                style={{ background: t.color || (idx % 2 === 0 ? "#ec4899" : "#3b82f6") }}
              >
                {getInitials(t)}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{t.name}</div>
                <div style={{ fontSize: "0.7rem", opacity: 0.72, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {t.messages[t.messages.length - 1]?.text}
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="mac-chat-canvas">
          {active && (
            <div className="mac-chat-header">
              <span
                className="mac-avatar"
                style={{ width: "1.8rem", height: "1.8rem", fontSize: "0.68rem", background: active.color || "#3b82f6" }}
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
              <div key={m.id} className={`mac-chat-bubble${m.from === "me" ? " is-me" : ""}`}>
                <div>{m.text}</div>
                <div className="mac-chat-meta">{m.time}</div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} style={{ display: "flex", gap: "0.5rem", padding: "0.65rem", borderTop: "1px solid var(--divider, rgba(255,255,255,0.08))" }}>
            <input
              type="text"
              className="mac-input"
              style={{ borderRadius: 999 }}
              placeholder="iMessage"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="mac-btn mac-btn--primary" aria-label="Send message">
              <FiSend size={14} />
            </button>
          </form>
        </div>
      </div>
    </MacAppShell>
  );
});
