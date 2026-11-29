import React, { useState, useContext, useMemo, useRef } from "react";
import { WindowContext } from "@/windows";
import { soundEngine } from "@/core/audio/soundEngine";
import { FiCheckSquare, FiPlus, FiTrash2, FiType, FiSearch } from "react-icons/fi";

const NOTES_STORAGE_KEY = "macweb_notes_v1";

const INITIAL_NOTES = [
  {
    id: 1,
    title: "Developer Life Plan",
    content:
      "# Roadmap\n\n[x] Learn React\n[x] Understand useEffect (sometimes)\n[x] Stop breaking layouts by 2px\n[x] Build something that looks like Apple UI\n\n[ ] Become rich\n[ ] Sleep 8 hours (optional feature)\n[ ] Stop using console.log as a debugger framework",
    modified: "Just now",
  },
  {
    id: 2,
    title: "Debugging Thoughts",
    content:
      "useEffect(() => {\n  // why is this running 17 times?\n  // I didn't change anything\n  // it just started working differently\n}, [])\n\n// 2 hours later:\n// turns out I did change everything",
    modified: "Yesterday",
  },
  {
    id: 3,
    title: "Essential Survival Kit",
    content:
      "- Double Espresso\n- Matcha Latte\n- Motivation (not found)\n- Clean Vite build\n- 1% battery and blind confidence",
    modified: "2 days ago",
  },
  {
    id: 4,
    title: "JavaScript Summary",
    content:
      "let life = undefined;\n\nsetTimeout(() => {\n  life = null;\n}, 0);\n\nconsole.log(life);\n\n// expected: meaning\n// actual: undefined",
    modified: "Today",
  },
  {
    id: 5,
    title: "Developer Philosophy",
    content:
      "If it works — don't touch it.\n\nIf it doesn't work — you didn't touch anything.\n\nIf everything breaks — check the CSS cascade.",
    modified: "Today",
  },
  {
    id: 6,
    title: "Git Commit Reality",
    content:
      "feat: added feature\nfix: fixed feature\nchore: touched something I don't understand\nrefactor: moved code around and verified build\n\n// everything works until someone resizes the window",
    modified: "Today",
  },
];

function loadNotes() {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return INITIAL_NOTES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_NOTES;
  } catch {
    return INITIAL_NOTES;
  }
}

export function NotesContent() {
  const { onClose, onMinimize, onZoom, onTitleMouseDown } = useContext(WindowContext);

  const [notes, setNotes] = useState(loadNotes);
  const [activeId, setActiveId] = useState(() => loadNotes()[0]?.id || 1);
  const [search, setSearch] = useState("");
  const editorRef = useRef(null);

  const persist = (next) => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  }, [notes, search]);

  const activeNote = notes.find((n) => n.id === activeId) || notes[0];

  const updateNote = (patch) => {
    setNotes((prev) => {
      const next = prev.map((n) =>
        n.id === activeId
          ? {
              ...n,
              ...patch,
              modified: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
            }
          : n
      );
      persist(next);
      return next;
    });
  };

  const createNote = () => {
    const id = Date.now();
    const created = {
      id,
      title: "Untitled Note",
      content: "",
      modified: "Just now",
    };
    setNotes((prev) => {
      const next = [created, ...prev];
      persist(next);
      return next;
    });
    setActiveId(id);
    soundEngine.playClick();
  };

  const deleteActiveNote = () => {
    if (!activeNote) return;
    setNotes((prev) => {
      const remaining = prev.filter((n) => n.id !== activeNote.id);
      const next = remaining.length > 0 ? remaining : [
        { id: Date.now(), title: "New Note", content: "", modified: "Just now" },
      ];
      persist(next);
      setActiveId(next[0].id);
      return next;
    });
    soundEngine.playTrash();
  };

  const insertSnippet = (prefix) => {
    if (!activeNote) return;
    const el = editorRef.current;
    const current = activeNote.content || "";
    if (el && typeof el.selectionStart === "number") {
      const start = el.selectionStart;
      const before = current.slice(0, start);
      const after = current.slice(el.selectionEnd);
      const needsNewline = before.length > 0 && !before.endsWith("\n") ? "\n" : "";
      const nextContent = `${before}${needsNewline}${prefix}${after}`;
      updateNote({ content: nextContent });
      requestAnimationFrame(() => {
        el.focus();
        const cursor = start + needsNewline.length + prefix.length;
        el.setSelectionRange(cursor, cursor);
      });
    } else {
      const sep = current && !current.endsWith("\n") ? "\n" : "";
      updateNote({ content: `${current}${sep}${prefix}` });
    }
    soundEngine.playClick();
  };

  const getNoteSnippet = (content) => {
    const line = (content || "")
      .split("\n")
      .map((l) => l.trim())
      .find(Boolean);
    return line || "No additional text";
  };

  return (
    <div className="notes">
      {/* ── Custom Title Bar ── */}
      <div
        className="notes-titlebar"
        onMouseDown={(e) =>
          !e.target.closest(".notes-traffic-light, button") && onTitleMouseDown(e)
        }
        onTouchStart={(e) =>
          !e.target.closest(".notes-traffic-light, button") && onTitleMouseDown(e)
        }
      >
        <div className="notes-traffic-lights">
          <button
            className="notes-traffic-light notes-traffic-light--close"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          />
          <button
            className="notes-traffic-light notes-traffic-light--minimize"
            onClick={onMinimize}
            title="Minimize"
            aria-label="Minimize"
          />
          <button
            className="notes-traffic-light notes-traffic-light--zoom"
            onClick={onZoom}
            title="Zoom"
            aria-label="Zoom"
          />
        </div>
        <span className="notes-title">Notes</span>
        <div className="notes-toolbar-actions">
          <button
            type="button"
            className="notes-tool-btn"
            onClick={() => insertSnippet("# ")}
            title="Insert Heading"
          >
            <FiType size={13} />
          </button>
          <button
            type="button"
            className="notes-tool-btn"
            onClick={() => insertSnippet("[ ] ")}
            title="Insert Checklist Item"
          >
            <FiCheckSquare size={13} />
          </button>
          <button
            type="button"
            className="notes-tool-btn notes-tool-btn--primary"
            onClick={createNote}
            title="New Note"
          >
            <FiPlus size={13} />
            <span>New</span>
          </button>
          <button
            type="button"
            className="notes-tool-btn notes-tool-btn--danger"
            onClick={deleteActiveNote}
            title="Delete Note"
          >
            <FiTrash2 size={13} />
          </button>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="notes-body">
        {/* Sidebar */}
        <div className="notes-sidebar">
          <div className="notes-search-wrap">
            <FiSearch className="notes-search-icon" size={12} />
            <input
              type="text"
              className="notes-search-input"
              placeholder="Search notes"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="notes-sidebar-header">
            ALL ICLOUD — {filteredNotes.length}
          </div>
          <div className="notes-list">
            {filteredNotes.map((note) => (
              <div
                key={note.id}
                className={`notes-list-item ${activeId === note.id ? "active" : ""}`}
                onClick={() => setActiveId(note.id)}
              >
                <div className="notes-item-title">{note.title || "Untitled Note"}</div>
                <div className="notes-item-meta">
                  <span className="notes-item-modified">{note.modified}</span>
                  <span className="notes-item-snippet">{getNoteSnippet(note.content)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Editor */}
        <div className="notes-editor-pane">
          <div className="notes-editor-date">
            Edited {activeNote?.modified || "Just now"}
          </div>
          <input
            type="text"
            className="notes-editor-title"
            value={activeNote?.title || ""}
            onChange={(e) => updateNote({ title: e.target.value })}
            placeholder="Note title..."
          />
          <textarea
            ref={editorRef}
            className="notes-editor"
            value={activeNote?.content || ""}
            onChange={(e) => updateNote({ content: e.target.value })}
            placeholder="Start writing..."
          />
        </div>
      </div>
    </div>
  );
}