import React, { useState, useEffect, useCallback } from "react";

// ─── ABOUT PAGE ─────────────────────────────────────────────────────────────
export const AboutPage = () => (
  <div className="sf-local-page">
    <div className="sf-glass-card about-card">
      <div className="about-icon" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="56" height="56" fill="none">
          <defs>
            <linearGradient id="tahoePeak" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#tahoePeak)" />
          <path d="M12 46L26 24L36 38L43 29L52 46H12Z" fill="rgba(255,255,255,0.9)" />
          <circle cx="44" cy="18" r="4.5" fill="rgba(255,255,255,0.85)" />
        </svg>
      </div>
      <h1 className="sf-title">About This Mac</h1>
      <p className="sf-subtitle"><strong>macOS Tahoe 26</strong> – Desktop Environment Simulation.</p>
      
      <div className="sf-specs-list">
        <div className="sf-spec-row">
          <span className="sf-spec-label">Version</span>
          <span className="sf-spec-value">26.0 (26A521)</span>
        </div>
        <div className="sf-spec-row">
          <span className="sf-spec-label">Processor</span>
          <span className="sf-spec-value">Apple M4 Max (Virtual)</span>
        </div>
        <div className="sf-spec-row">
          <span className="sf-spec-label">Memory</span>
          <span className="sf-spec-value">32 GB Unified Memory</span>
        </div>
        <div className="sf-spec-row">
          <span className="sf-spec-label">Graphics</span>
          <span className="sf-spec-value">Integrated GPU (40-core)</span>
        </div>
      </div>
    </div>
  </div>
);

// ─── TAHOE OVERVIEW PAGE ────────────────────────────────────────────────────
export const HackintoshPage = () => (
  <div className="sf-local-page">
    <div className="sf-glass-card">
      <div className="hero-icon" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="56" height="56" fill="none">
          <rect x="6" y="10" width="52" height="36" rx="6" stroke="#38bdf8" strokeWidth="3" fill="rgba(56,189,248,0.14)" />
          <path d="M24 54H40M32 46V54" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
      <h1 className="sf-title">macOS Tahoe 26</h1>
      <p className="sf-description">
        Interactive macOS desktop simulation featuring Liquid Glass windows, Finder with local file storage, Control Center, and System Settings.
      </p>
      <div className="sf-specs-list">
        <div className="sf-spec-row">
          <span className="sf-spec-label">Shell</span>
          <span className="sf-spec-value">WindowServer & Dock</span>
        </div>
        <div className="sf-spec-row">
          <span className="sf-spec-label">Storage</span>
          <span className="sf-spec-value">Local IndexedDB + Preferences</span>
        </div>
      </div>
    </div>
  </div>
);

// ─── CATS PAGE (OFFLINE GALLERY) ────────────────────────────────────────────
const LOCAL_CATS = [
  { name: "Mochi", coat: "Calico", mood: "Napping by the window", bg: "#fde68a", fur: "#f59e0b" },
  { name: "Luna", coat: "Midnight Tuxedo", mood: "Watching cursor movements", bg: "#cbd5e1", fur: "#334155" },
  { name: "Oliver", coat: "Ginger Tabby", mood: "Purring on the keyboard", bg: "#fed7aa", fur: "#ea580c" },
  { name: "Willow", coat: "Silver Shorthair", mood: "Ready for treats", bg: "#e2e8f0", fur: "#64748b" },
];

export const CatsPage = () => {
  const [idx, setIdx] = useState(0);
  const cat = LOCAL_CATS[idx];

  return (
    <div className="sf-local-page">
      <div className="sf-glass-card">
        <h1 className="sf-title">{cat.name} — {cat.coat}</h1>
        <p className="sf-subtitle">{cat.mood}</p>
        <div
          className="cat-image-container"
          style={{
            background: cat.bg,
            borderRadius: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <svg viewBox="0 0 120 110" width="140" height="128" aria-label={cat.name}>
            <polygon points="24,42 32,12 52,32" fill={cat.fur} />
            <polygon points="96,42 88,12 68,32" fill={cat.fur} />
            <circle cx="60" cy="60" r="36" fill={cat.fur} />
            <circle cx="46" cy="56" r="4.5" fill="#1e293b" />
            <circle cx="74" cy="56" r="4.5" fill="#1e293b" />
            <polygon points="60,64 55,70 65,70" fill="#fb7185" />
            <path d="M50 75 Q60 83 70 75" stroke="#1e293b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </svg>
        </div>
        <button className="sf-btn sf-btn-secondary" onClick={() => setIdx((i) => (i + 1) % LOCAL_CATS.length)}>
          Next Cat ({idx + 1}/{LOCAL_CATS.length})
        </button>
      </div>
    </div>
  );
};

// ─── SURPRISE PAGE ──────────────────────────────────────────────────────────
const SURPRISES = [
  { emoji: "🐱", title: "Cat Approved!", text: "You've clicked the button 42 times today? The cat is impressed." },
  { emoji: "🍕", title: "Secret Pizza", text: "There's a hidden pizza in macOS. Just kidding. Or is there?" },
  { emoji: "🚀", title: "You're a Hacker!", text: "You just hacked the mainframe. (Just kidding)" },
  { emoji: "🎲", title: "Randomness", text: "The chance you're reading this is exactly 100%." },
  { emoji: "🐢", title: "Slow Internet?", text: "It's not Safari lagging – a turtle got stuck in the router." },
  { emoji: "💻", title: "Fun Fact", text: "This Safari window is completely fake, but it feels real, right?" },
  { emoji: "🎭", title: "Surprise!", text: "You expected an error, but got another surprise!" },
  { emoji: "🧠", title: "Knowledge", text: "Apple M3 Max in a browser? That's React magic, not silicon." },
];

const getRandomSurprise = () => SURPRISES[Math.floor(Math.random() * SURPRISES.length)];

export const SurprisePage = () => {
  const [surprise, setSurprise] = useState(getRandomSurprise());
  const [isAnimating, setIsAnimating] = useState(false);

  const handleNewSurprise = useCallback(() => {
    setIsAnimating(true);
    setTimeout(() => {
      setSurprise(getRandomSurprise());
      setIsAnimating(false);
    }, 250);
  }, []);

  return (
    <div className="sf-local-page sf-surprise-bg">
      <div className={`sf-glass-card surprise-card ${isAnimating ? "fade-out" : "fade-in"}`}>
        <div className="surprise-emoji">{surprise.emoji}</div>
        <h1 className="sf-title">{surprise.title}</h1>
        <p className="sf-description">{surprise.text}</p>
        <button className="sf-btn sf-btn-primary surprise-btn" onClick={handleNewSurprise}>
          Roll Again
        </button>
      </div>
    </div>
  );
};

// ─── MEMORY GAME ────────────────────────────────────────────────────────────
const EMOJIS = ["🍎", "🚀", "🐱", "🍕", "💻", "🎨", "🔒", "✨"];

export const MemoryGame = () => {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [solved, setSolved] = useState([]);

  useEffect(() => {
    const doubleCards = [...EMOJIS, ...EMOJIS].sort(() => Math.random() - 0.5);
    setCards(doubleCards);
  }, []);

  const handleCardClick = (index) => {
    if (flipped.length === 2 || solved.includes(index) || flipped.includes(index)) return;
    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      if (cards[newFlipped[0]] === cards[newFlipped[1]]) {
        setSolved([...solved, ...newFlipped]);
      }
      setTimeout(() => setFlipped([]), 800);
    }
  };

  const restartGame = () => {
    setFlipped([]);
    setSolved([]);
    setTimeout(() => {
      setCards([...EMOJIS, ...EMOJIS].sort(() => Math.random() - 0.5));
    }, 300);
  };

  const isWon = solved.length === cards.length && cards.length > 0;

  return (
    <div className="sf-local-page">
      <div className="sf-glass-card game-card">
        <h1 className="sf-title">Memory Match</h1>
        <p className="sf-subtitle">Find all the matching pairs</p>
        
        <div className="memory-grid">
          {cards.map((emoji, i) => (
            <div 
              key={i} 
              className={`memory-card ${flipped.includes(i) || solved.includes(i) ? "flipped" : ""}`}
              onClick={() => handleCardClick(i)}
            >
              <div className="memory-card-inner">
                <div className="memory-card-front">?</div>
                <div className="memory-card-back">{emoji}</div>
              </div>
            </div>
          ))}
        </div>
        
        {isWon && (
          <div className="win-message">
            <h2>You Won! 🎉</h2>
            <button className="sf-btn sf-btn-primary" onClick={restartGame}>Play Again</button>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── MATH GAME (NEW) ────────────────────────────────────────────────────────
export const MathGame = () => {
  const [equation, setEquation] = useState({ a: 0, b: 0, op: "+", answer: 0 });
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState("playing"); // playing, correct, wrong

  const generateEquation = useCallback(() => {
    const ops = ["+", "-", "×"];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a = Math.floor(Math.random() * 12) + 2;
    let b = Math.floor(Math.random() * 12) + 2;
    let ans = 0;

    if (op === "+") ans = a + b;
    else if (op === "-") {
      if (a < b) [a, b] = [b, a]; // Prevent negative answers for simplicity
      ans = a - b;
    } else if (op === "×") {
      a = Math.floor(Math.random() * 9) + 2;
      b = Math.floor(Math.random() * 9) + 2;
      ans = a * b;
    }

    // Generate wrong options close to the real answer
    let opts = new Set([ans]);
    while (opts.size < 4) {
      const offset = Math.floor(Math.random() * 10) - 5;
      if (offset !== 0 && ans + offset >= 0) opts.add(ans + offset);
    }

    setEquation({ a, b, op, answer: ans });
    setOptions(Array.from(opts).sort(() => Math.random() - 0.5));
    setStatus("playing");
  }, []);

  useEffect(() => {
    generateEquation();
  }, [generateEquation]);

  const handleAnswer = (selected) => {
    if (status !== "playing") return;
    
    if (selected === equation.answer) {
      setStatus("correct");
      setScore((s) => s + 1);
      setTimeout(generateEquation, 600);
    } else {
      setStatus("wrong");
      setScore(0);
      setTimeout(generateEquation, 800);
    }
  };

  return (
    <div className="sf-local-page">
      <div className="sf-glass-card game-card">
        <h1 className="sf-title">Brain Trainer</h1>
        <p className="sf-subtitle">Score: <span className="score-badge">{score}</span></p>

        <div className={`equation-display status-${status}`}>
          {equation.a} {equation.op} {equation.b} = ?
        </div>

        <div className="math-options-grid">
          {options.map((opt, i) => (
            <button 
              key={i} 
              className={`math-option-btn ${status !== "playing" && opt === equation.answer ? "correct" : ""}`}
              onClick={() => handleAnswer(opt)}
              disabled={status !== "playing"}
            >
              {opt}
            </button>
          ))}
        </div>

        {status === "wrong" && <p className="error-text">Oops! Back to 0.</p>}
      </div>
    </div>
  );
};

// ─── APPLE SHOWCASE PAGE (OFFLINE) ──────────────────────────────────────────
export const AppleShowcasePage = ({ onNavigate }) => (
  <div className="sf-local-page">
    <div className="sf-glass-card" style={{ maxWidth: 620, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
        <svg viewBox="0 0 60 60" width="44" height="44" fill="currentColor">
          <path d="M42.56 46.5c-1.93 2.87-3.97 5.67-7.05 5.73-3.1.07-4.1-1.84-7.61-1.84-3.55 0-4.63 1.79-7.57 1.91-3.03.11-5.33-3.06-7.27-5.87C9.83 39.37 6.86 28.84 10.87 21.7c2.01-3.52 5.63-5.74 9.54-5.81 2.97-.05 5.78 2.01 7.62 2.01 1.8 0 5.23-2.48 8.82-2.1 1.5.06 5.71.6 8.42 4.58-.2.14-5.02 2.97-4.97 8.83.06 6.99 6.14 9.32 6.2 9.35-.06.16-.98 3.34-3.2 6.54M30.15 8.1c1.7-1.92 4.49-3.38 6.81-3.47.3 2.7-.78 5.44-2.4 7.38-1.6 1.97-4.24 3.5-6.83 3.29-.35-2.65.96-5.43 2.42-7.2" />
        </svg>
      </div>
      <h1 className="sf-title">macOS Tahoe 26</h1>
      <p className="sf-description">
        Liquid Glass brings depth, translucent sidebars, adaptive icon themes, and fluid window focus to the Mac desktop.
      </p>
      <div className="sf-specs-list">
        <div className="sf-spec-row">
          <span className="sf-spec-label">Icon Themes</span>
          <span className="sf-spec-value">Default, Light, Dark, Liquid Glass, Tinted</span>
        </div>
        <div className="sf-spec-row">
          <span className="sf-spec-label">Built-In Pages</span>
          <span className="sf-spec-value">Offline Directory &amp; Mini Games</span>
        </div>
      </div>
      {onNavigate && (
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 18, flexWrap: "wrap" }}>
          <button type="button" className="sf-btn sf-btn-primary" onClick={() => onNavigate("about")}>
            About This Mac
          </button>
          <button type="button" className="sf-btn sf-btn-secondary" onClick={() => onNavigate("games")}>
            Play Memory Match
          </button>
        </div>
      )}
    </div>
  </div>
);

// ─── OFFLINE SEARCH PAGE ────────────────────────────────────────────────────
const OFFLINE_INDEX = [
  { title: "macOS Tahoe 26 Showcase", target: "apple", desc: "Explore Liquid Glass design, adaptive icons, and system architecture." },
  { title: "About This Mac", target: "about", desc: "Hardware overview: Apple M4 Max, 32 GB unified memory, Tahoe 26.0." },
  { title: "Tahoe System Overview", target: "hackintosh", desc: "WindowServer, Dock indicators, and IndexedDB file storage." },
  { title: "Memory Match Mini-Game", target: "games", desc: "Interactive card-matching game bundled inside Safari." },
  { title: "Offline Cat Gallery", target: "cats", desc: "Illustrated feline companions rendered locally via SVG." },
  { title: "Surprise Generator", target: "surprise", desc: "Fun facts and interactive cards inside Safari." },
];

export const OfflineSearchPage = ({ initialQuery = "", onNavigate }) => {
  const [query, setQuery] = useState(initialQuery);
  const results = OFFLINE_INDEX.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.target.includes(q);
  });

  return (
    <div className="sf-local-page">
      <div className="sf-glass-card" style={{ maxWidth: 660, margin: "0 auto", textAlign: "left" }}>
        <h1 className="sf-title" style={{ marginBottom: 6 }}>Safari Offline Search</h1>
        <p className="sf-subtitle" style={{ marginBottom: 14 }}>
          Search built-in Tahoe pages or type any website URL (e.g. example.com) in the address bar.
        </p>
        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search local pages..."
            style={{
              flex: 1,
              padding: "9px 14px",
              borderRadius: 999,
              border: "1px solid rgba(128,128,140,0.35)",
              background: "rgba(128,128,140,0.14)",
              color: "inherit",
              fontSize: 13,
              outline: "none",
            }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {results.length === 0 ? (
            <div style={{ opacity: 0.65, fontSize: 13, padding: "12px 0" }}>
              No local pages matched "{query}". Try "Tahoe", "About", "Memory", or "Cats".
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => onNavigate && onNavigate(item.target)}
                style={{
                  textAlign: "left",
                  padding: "12px 14px",
                  borderRadius: 12,
                  border: "1px solid rgba(128,128,140,0.22)",
                  background: "rgba(128,128,140,0.1)",
                  color: "inherit",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600, color: "#0a84ff", marginBottom: 3 }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 12.5, opacity: 0.78 }}>{item.desc}</div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};