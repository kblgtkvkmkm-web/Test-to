import React, { useState, useMemo, memo } from "react";
import { FiInbox, FiSend, FiFileText, FiTrash2, FiEdit, FiSearch, FiCornerUpLeft } from "react-icons/fi";
import { MacAppShell } from "@/ui/MacAppShell";
import { soundEngine } from "@/core/audio/soundEngine";
import "@/features/apps/MacApps.scss";

const INITIAL_MAIL = [
  { id: "e1", folder: "inbox", from: "Apple Developer <news@apple.example>", subject: "Welcome to macOS Tahoe", body: "Your desktop workspace is ready with Launchpad, Web App Studio, customizable wallpapers, and interactive audio.", date: "Today", unread: true },
  { id: "e2", folder: "inbox", from: "Maya Lin <maya@studio.example>", subject: "UI Review Notes", body: "Lock screen clock gradient and Dock animations look super crisp on both mobile and desktop.", date: "Yesterday", unread: false },
  { id: "e3", folder: "drafts", from: "Me", subject: "Weekend Project Ideas", body: "Build an interactive dashboard using Web App Studio HTML/CSS/JS tabs.", date: "2 days ago", unread: false },
];

export const MailContent = memo(function MailContent() {
  const [emails, setEmails] = useState(() => {
    try {
      const saved = localStorage.getItem("macweb_mail_v1");
      return saved ? JSON.parse(saved) : INITIAL_MAIL;
    } catch {
      return INITIAL_MAIL;
    }
  });
  const [folder, setFolder] = useState("inbox");
  const [selectedId, setSelectedId] = useState("e1");
  const [search, setSearch] = useState("");
  const [composing, setComposing] = useState(false);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const persist = (next) => {
    setEmails(next);
    try { localStorage.setItem("macweb_mail_v1", JSON.stringify(next)); } catch {}
  };

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return emails.filter((e) => {
      if (e.folder !== folder) return false;
      if (!q) return true;
      return (
        e.from.toLowerCase().includes(q) ||
        e.subject.toLowerCase().includes(q) ||
        e.body.toLowerCase().includes(q)
      );
    });
  }, [emails, folder, search]);

  const selected = list.find((e) => e.id === selectedId) || list[0];

  const selectMessage = (mail) => {
    setComposing(false);
    setSelectedId(mail.id);
    if (mail.unread) {
      persist(emails.map((e) => (e.id === mail.id ? { ...e, unread: false } : e)));
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!to.trim() && !subject.trim()) return;
    const item = {
      id: `e-${Date.now()}`,
      folder: "sent",
      from: `To: ${to.trim() || "recipient@example.com"}`,
      subject: subject.trim() || "(No Subject)",
      body: body.trim(),
      date: "Just now",
      unread: false,
    };
    persist([item, ...emails]);
    setTo("");
    setSubject("");
    setBody("");
    setComposing(false);
    setFolder("sent");
    setSelectedId(item.id);
    soundEngine.playNotification();
  };

  const startReply = (mail) => {
    const match = mail.from.match(/<([^>]+)>/);
    setTo(match ? match[1] : mail.from.replace(/^To:\s*/i, ""));
    setSubject(mail.subject.startsWith("Re:") ? mail.subject : `Re: ${mail.subject}`);
    setBody(`\n\n> ${mail.body}`);
    setComposing(true);
  };

  const moveToTrash = (id) => {
    persist(emails.map((e) => (e.id === id ? { ...e, folder: "trash" } : e)));
    soundEngine.playTrash();
  };

  return (
    <MacAppShell
      title="Mail"
      noPadding
      toolbar={
        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <FiSearch size={12} style={{ position: "absolute", left: "0.6rem", opacity: 0.55, pointerEvents: "none" }} />
            <input
              type="text"
              className="mac-input"
              style={{ width: "10.5rem", padding: "0.26rem 0.6rem 0.26rem 1.7rem", fontSize: "0.76rem", borderRadius: 999 }}
              placeholder="Search Mail"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="mac-btn mac-btn--primary"
            style={{ padding: "0.26rem 0.65rem", fontSize: "0.74rem" }}
            onClick={() => {
              setTo("");
              setSubject("");
              setBody("");
              setComposing(true);
            }}
          >
            <FiEdit size={12} /> Compose
          </button>
        </div>
      }
    >
      <div className="mac-mail-layout">
        <div className="mac-app-sidebar">
          <div className="mac-sidebar-label">Mailboxes</div>
          {[
            { id: "inbox", label: "Inbox", icon: FiInbox },
            { id: "sent", label: "Sent", icon: FiSend },
            { id: "drafts", label: "Drafts", icon: FiFileText },
            { id: "trash", label: "Trash", icon: FiTrash2 },
          ].map((f) => {
            const Icon = f.icon;
            const count = emails.filter((e) => e.folder === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                className={`mac-sidebar-btn${folder === f.id ? " is-active" : ""}`}
                onClick={() => {
                  setComposing(false);
                  setFolder(f.id);
                }}
              >
                <Icon size={14} />
                <span style={{ flex: 1 }}>{f.label}</span>
                <span style={{ fontSize: "0.7rem", opacity: 0.72 }}>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="mac-mail-list">
          {list.length === 0 ? (
            <div style={{ opacity: 0.6, padding: "1.2rem", fontSize: "0.82rem", textAlign: "center" }}>
              No messages in {folder}.
            </div>
          ) : (
            list.map((mail) => (
              <button
                key={mail.id}
                type="button"
                className={`mac-mail-row${!composing && selected?.id === mail.id ? " is-selected" : ""}`}
                onClick={() => selectMessage(mail)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, width: "100%" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.78rem", fontWeight: 600, minWidth: 0 }}>
                    {mail.unread && (
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent-color, #0a84ff)", flexShrink: 0 }} />
                    )}
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {mail.from.replace(/<[^>]+>/g, "").trim()}
                    </span>
                  </span>
                  <span style={{ fontSize: "0.7rem", opacity: 0.62, flexShrink: 0 }}>{mail.date}</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: "0.82rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", width: "100%" }}>
                  {mail.subject}
                </div>
                <div style={{ fontSize: "0.74rem", opacity: 0.68, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", width: "100%" }}>
                  {mail.body}
                </div>
              </button>
            ))
          )}
        </div>

        <div className="mac-app-main" style={{ gap: "0.75rem" }}>
          {composing ? (
            <form className="mac-card" onSubmit={handleSend} style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>New Message</div>
              <input type="text" className="mac-input" placeholder="To: colleague@example.com" value={to} onChange={(e) => setTo(e.target.value)} />
              <input type="text" className="mac-input" placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
              <textarea className="mac-textarea" rows={7} placeholder="Write your message..." value={body} onChange={(e) => setBody(e.target.value)} />
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
                <button type="button" className="mac-btn" onClick={() => setComposing(false)}>Cancel</button>
                <button type="submit" className="mac-btn mac-btn--primary">Send</button>
              </div>
            </form>
          ) : selected ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, paddingBottom: "0.65rem", borderBottom: "1px solid var(--divider, rgba(255,255,255,0.08))" }}>
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ margin: 0, fontSize: "1.08rem", fontWeight: 700 }}>{selected.subject}</h3>
                  <div style={{ fontSize: "0.78rem", opacity: 0.72, marginTop: "0.25rem" }}>
                    {selected.from} · {selected.date}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.4rem", flexShrink: 0 }}>
                  <button type="button" className="mac-btn" style={{ padding: "0.3rem 0.6rem" }} onClick={() => startReply(selected)} title="Reply">
                    <FiCornerUpLeft size={13} /> Reply
                  </button>
                  {selected.folder !== "trash" && (
                    <button type="button" className="mac-btn mac-btn--danger" style={{ padding: "0.3rem 0.55rem" }} onClick={() => moveToTrash(selected.id)} title="Delete">
                      <FiTrash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
              <div style={{ fontSize: "0.88rem", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{selected.body}</div>
            </div>
          ) : (
            <div style={{ opacity: 0.6, padding: "2rem", textAlign: "center", fontSize: "0.86rem" }}>
              Select a message to read
            </div>
          )}
        </div>
      </div>
    </MacAppShell>
  );
});
