import React, { useState, useEffect, useRef, useMemo, memo } from "react";
import { FiPlay, FiPause, FiSkipBack, FiSkipForward, FiHeart, FiShuffle, FiRepeat, FiVolume2, FiDisc } from "react-icons/fi";
import { MacAppShell } from "@/ui/MacAppShell";
import "@/features/apps/MacApps.scss";

const TRACKS = [
  { id: "t1", title: "Cupertino Midnight", artist: "Synth Tahoe", album: "Late Night Focus", duration: 180, bpm: 84, notes: [261.63, 329.63, 392.0, 493.88], color: "linear-gradient(135deg, #3b82f6, #1e1b4b)" },
  { id: "t2", title: "Sequoia Mist", artist: "Ambient Coast", album: "Redwood Horizons", duration: 205, bpm: 76, notes: [220.0, 261.63, 329.63, 440.0], color: "linear-gradient(135deg, #10b981, #064e3b)" },
  { id: "t3", title: "Silicon Sunrise", artist: "Analog Wave", album: "M-Series Sessions", duration: 168, bpm: 96, notes: [293.66, 349.23, 440.0, 523.25], color: "linear-gradient(135deg, #f97316, #7c2d12)" },
  { id: "t4", title: "Liquid Glass", artist: "Lo-Fi Terminal", album: "Compile & Chill", duration: 192, bpm: 80, notes: [246.94, 293.66, 369.99, 493.88], color: "linear-gradient(135deg, #ec4899, #581c87)" },
];

export const SpotifyContent = memo(function SpotifyContent() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [volume, setVolume] = useState(0.55);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [likedIds, setLikedIds] = useState(() => {
    try {
      const saved = localStorage.getItem("macweb_spotify_likes_v1");
      return saved ? JSON.parse(saved) : ["t1"];
    } catch {
      return ["t1"];
    }
  });
  const [filterLiked, setFilterLiked] = useState(false);

  const audioCtxRef = useRef(null);
  const stepRef = useRef(0);

  const currentTrack = TRACKS[currentIdx] || TRACKS[0];

  const visibleTracks = useMemo(
    () => (filterLiked ? TRACKS.filter((t) => likedIds.includes(t.id)) : TRACKS),
    [filterLiked, likedIds]
  );

  // Real Web Audio ambient chord synth loop while playing
  useEffect(() => {
    if (!isPlaying) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!audioCtxRef.current && AudioCtx) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const beatMs = Math.round((60 / currentTrack.bpm) * 1000);

    const playNote = () => {
      if (!ctx || ctx.state !== "running") return;
      const freq = currentTrack.notes[stepRef.current % currentTrack.notes.length];
      stepRef.current += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.08 * volume, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    };

    playNote();
    const synthTimer = setInterval(playNote, beatMs);
    const progTimer = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= currentTrack.duration) {
          if (repeat) return 0;
          setCurrentIdx((idx) =>
            shuffle ? Math.floor(Math.random() * TRACKS.length) : (idx + 1) % TRACKS.length
          );
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => {
      clearInterval(synthTimer);
      clearInterval(progTimer);
    };
  }, [isPlaying, currentTrack, volume, repeat, shuffle]);

  const toggleLike = (id) => {
    setLikedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("macweb_spotify_likes_v1", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <MacAppShell title="Spotify" noPadding>
      <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#121212", color: "#fff" }}>
        <div className="mac-app-split" style={{ flex: 1 }}>
          <div className="mac-app-sidebar" style={{ background: "#000", width: "12rem" }}>
            <div className="mac-sidebar-label">Library</div>
            <button type="button" className={`mac-sidebar-btn${!filterLiked ? " is-active" : ""}`} style={!filterLiked ? { background: "#1db954", color: "#000" } : undefined} onClick={() => setFilterLiked(false)}>
              All Tracks
            </button>
            <button type="button" className={`mac-sidebar-btn${filterLiked ? " is-active" : ""}`} style={filterLiked ? { background: "#1db954", color: "#000" } : undefined} onClick={() => setFilterLiked(true)}>
              Liked Songs ({likedIds.length})
            </button>
          </div>

          <div className="mac-app-main" style={{ gap: "0.85rem" }}>
            <div className="mac-card" style={{ background: currentTrack.color, display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap", color: "#fff" }}>
              <div style={{ width: 64, height: 64, borderRadius: 12, background: "rgba(0,0,0,0.28)", display: "grid", placeItems: "center" }}>
                <FiDisc size={28} />
              </div>
              <div style={{ flex: 1, minWidth: "10rem" }}>
                <div style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.08em", opacity: 0.85 }}>Synth Stream Ready</div>
                <div style={{ fontSize: "1.25rem", fontWeight: 700 }}>{currentTrack.title}</div>
                <div style={{ fontSize: "0.82rem", opacity: 0.85 }}>{currentTrack.artist} • {currentTrack.album}</div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
              {visibleTracks.map((tr) => {
                const idx = TRACKS.findIndex((x) => x.id === tr.id);
                const active = idx === currentIdx;
                const liked = likedIds.includes(tr.id);
                return (
                  <div
                    key={tr.id}
                    onClick={() => {
                      setCurrentIdx(idx);
                      setElapsed(0);
                      setIsPlaying(true);
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      padding: "0.55rem 0.7rem",
                      borderRadius: 8,
                      background: active ? "rgba(29, 185, 84, 0.16)" : "rgba(255,255,255,0.04)",
                      cursor: "pointer",
                    }}
                  >
                    <span style={{ width: 20, display: "grid", placeItems: "center", color: active ? "#1db954" : "rgba(255,255,255,0.5)", fontWeight: 700 }}>
                      {active && isPlaying ? <FiPlay size={12} fill="#1db954" /> : idx + 1}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "0.86rem", fontWeight: 600, color: active ? "#1db954" : "#fff" }}>{tr.title}</div>
                      <div style={{ fontSize: "0.74rem", opacity: 0.65 }}>{tr.artist}</div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); toggleLike(tr.id); }}
                      style={{ background: "none", border: "none", color: liked ? "#1db954" : "rgba(255,255,255,0.45)", cursor: "pointer" }}
                      aria-label="Toggle Like"
                    >
                      <FiHeart size={15} fill={liked ? "#1db954" : "none"} />
                    </button>
                    <span style={{ fontSize: "0.76rem", opacity: 0.6 }}>{fmt(tr.duration)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Player Bar */}
        <div style={{ padding: "0.65rem 0.9rem", background: "#181818", borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap" }}>
            <div style={{ minWidth: "8rem" }}>
              <div style={{ fontSize: "0.82rem", fontWeight: 600 }}>{currentTrack.title}</div>
              <div style={{ fontSize: "0.7rem", opacity: 0.65 }}>{currentTrack.artist}</div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <button type="button" className="mac-btn" style={{ padding: 6, color: shuffle ? "#1db954" : "#fff" }} onClick={() => setShuffle((s) => !s)}><FiShuffle size={14} /></button>
              <button type="button" className="mac-btn" style={{ padding: 6 }} onClick={() => { setElapsed(0); setCurrentIdx((i) => (i - 1 + TRACKS.length) % TRACKS.length); }}><FiSkipBack size={15} /></button>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: "#1db954", color: "#000", display: "grid", placeItems: "center", cursor: "pointer" }}
              >
                {isPlaying ? <FiPause size={16} /> : <FiPlay size={16} />}
              </button>
              <button type="button" className="mac-btn" style={{ padding: 6 }} onClick={() => { setElapsed(0); setCurrentIdx((i) => (i + 1) % TRACKS.length); }}><FiSkipForward size={15} /></button>
              <button type="button" className="mac-btn" style={{ padding: 6, color: repeat ? "#1db954" : "#fff" }} onClick={() => setRepeat((r) => !r)}><FiRepeat size={14} /></button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 6, width: "7.5rem" }}>
              <FiVolume2 size={14} />
              <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(e) => setVolume(parseFloat(e.target.value))} style={{ width: "100%", accentColor: "#1db954" }} />
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.7rem", opacity: 0.75 }}>
            <span>{fmt(elapsed)}</span>
            <input type="range" min="0" max={currentTrack.duration} value={elapsed} onChange={(e) => setElapsed(Number(e.target.value))} style={{ flex: 1, accentColor: "#1db954" }} />
            <span>{fmt(currentTrack.duration)}</span>
          </div>
        </div>
      </div>
    </MacAppShell>
  );
});
