import React, {
  useState,
  useEffect,
  useRef,
  useContext,
  useCallback,
  useMemo,
  memo,
} from "react";
import { WindowContext } from "@/windows";
import { useSystemPreferences } from "@/core/providers";
import {
  FaPlay,
  FaPause,
  FaStepForward,
  FaStepBackward,
  FaRandom,
  FaSearch,
  FaVolumeUp,
  FaVolumeMute,
  FaPodcast,
  FaClock,
  FaUserFriends,
  FaCompactDisc,
  FaMusic,
  FaList,
  FaPlus,
  FaHeart,
  FaRegHeart,
} from "react-icons/fa";
import { MdOutlineRepeat, MdOutlineRepeatOne } from "react-icons/md";

const BUILTIN_TRACK_SPECS = [
  {
    id: "builtin-tahoe-morning",
    title: "Tahoe Morning",
    artist: "Cupertino Soundworks",
    album: "Tahoe Sessions",
    genre: "Ambient",
    duration: "0:12",
    notes: [261.63, 329.63, 392.0, 523.25],
    tempo: 0.9,
  },
  {
    id: "builtin-liquid-glass",
    title: "Liquid Glass",
    artist: "Cupertino Soundworks",
    album: "Tahoe Sessions",
    genre: "Electronic",
    duration: "0:12",
    notes: [293.66, 349.23, 440.0, 587.33],
    tempo: 1.2,
  },
  {
    id: "builtin-sierra-breeze",
    title: "Sierra Breeze",
    artist: "Pacific Echo",
    album: "Coastline",
    genre: "Acoustic",
    duration: "0:12",
    notes: [220.0, 277.18, 329.63, 440.0],
    tempo: 0.75,
  },
  {
    id: "builtin-midnight-terminal",
    title: "Midnight Terminal",
    artist: "Late Compile",
    album: "Focus Mode",
    genre: "Lo-Fi",
    duration: "0:12",
    notes: [196.0, 246.94, 293.66, 392.0],
    tempo: 1.0,
  },
  {
    id: "builtin-golden-rain",
    title: "Golden Gate Rain",
    artist: "Pacific Echo",
    album: "Coastline",
    genre: "Chill",
    duration: "0:12",
    notes: [246.94, 311.13, 369.99, 493.88],
    tempo: 0.85,
  },
];

const RADIO_STATIONS = [
  {
    id: "radio-tahoe",
    name: "Tahoe Ambient Radio",
    subtitle: "Atmospheric tones & glass chimes",
    genre: "Ambient",
    accent: "#0a84ff",
    trackIds: ["builtin-tahoe-morning", "builtin-liquid-glass"],
  },
  {
    id: "radio-focus",
    name: "Focus Beats Station",
    subtitle: "Minimal coding & study pulses",
    genre: "Lo-Fi",
    accent: "#af52de",
    trackIds: ["builtin-midnight-terminal", "builtin-golden-rain"],
  },
  {
    id: "radio-coast",
    name: "Pacific Acoustic",
    subtitle: "Warm coastal harmonies",
    genre: "Acoustic",
    accent: "#34c759",
    trackIds: ["builtin-sierra-breeze", "builtin-tahoe-morning"],
  },
];

function synthesizeWavBlobUrl(notes = [261.63, 329.63, 392.0], tempo = 1.0, durationSec = 12) {
  const sampleRate = 11025;
  const numSamples = Math.floor(sampleRate * durationSec);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, numSamples * 2, true);

  const stepSec = 1.5 / tempo;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const noteIdx = Math.floor(t / stepSec) % notes.length;
    const localT = t % stepSec;
    const env = Math.min(1, localT / 0.08) * Math.exp(-localT * 1.4);
    const freq = notes[noteIdx];
    const padFreq = notes[0] * 0.5;
    const sampleVal =
      (Math.sin(2 * Math.PI * freq * t) * 0.45 +
        Math.sin(2 * Math.PI * freq * 1.5 * t) * 0.16) *
        env +
      Math.sin(2 * Math.PI * padFreq * t) * 0.14;
    const fadeEdge =
      Math.min(1, t / 0.2) * Math.min(1, Math.max(0, (durationSec - t) / 0.3));
    const clamped = Math.max(-1, Math.min(1, sampleVal * fadeEdge * 0.55));
    view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
  }

  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

const ARTWORK_PALETTES = [
  ["#fa233b", "#ff7a59"],
  ["#0a84ff", "#5e5ce6"],
  ["#30d158", "#0a84ff"],
  ["#bf5af2", "#ff375f"],
  ["#ff9f0a", "#ff3b30"],
  ["#64d2ff", "#007aff"],
];

const AlbumArtwork = memo(function AlbumArtwork({ seed = "Tahoe", size = "100%", variant = "album", spinning = false }) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const [c1, c2] = ARTWORK_PALETTES[hash % ARTWORK_PALETTES.length];
  const uid = `art-${hash}`;
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={spinning ? "music-now-playing-disc--spin" : undefined}
      style={{ display: "block", borderRadius: variant === "artist" ? "50%" : "inherit" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx={variant === "artist" ? 60 : 12} fill={`url(#${uid})`} />
      <circle cx="60" cy="60" r="36" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
      <circle cx="60" cy="60" r="22" fill="rgba(255,255,255,0.16)" />
      <circle cx="60" cy="60" r="7" fill="rgba(255,255,255,0.88)" />
    </svg>
  );
});

function formatTime(sec) {
  if (!sec || isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function safeReadPlaylists() {
  try {
    const raw = localStorage.getItem("macweb_music_playlists_v1");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [
    { id: "pl-favorites", name: "Favorites", songIds: ["builtin-tahoe-morning", "builtin-sierra-breeze"] },
    { id: "pl-focus", name: "Focus Mix", songIds: ["builtin-liquid-glass", "builtin-midnight-terminal"] },
  ];
}

const SongRow = memo(function SongRow({ song, isActive, isPlaying, isFavorite, onToggleFavorite, onClick }) {
  return (
    <div
      className={`music-row${isActive ? " music-row--active" : ""}`}
      onClick={() => onClick(song.id)}
    >
      <span className="music-col-num">
        {isActive ? (
          isPlaying ? (
            <span className="music-playing-bars">
              <span />
              <span />
              <span />
            </span>
          ) : (
            <FaPlay className="music-active-icon" />
          )
        ) : (
          <span className="music-row-num">{song._index}</span>
        )}
      </span>
      <span className="music-col-title">
        <span className="music-col-title-text">{song.title}</span>
        <span className="music-col-title-artist">{song.artist}</span>
      </span>
      <span className="music-col-album">{song.album || "Single"}</span>
      <span className="music-col-genre">{song.genre || "Audio"}</span>
      <span className="music-col-time" style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
        <button
          type="button"
          className="music-fav-btn"
          title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(song.id);
          }}
        >
          {isFavorite ? <FaHeart style={{ color: "#fa233b" }} /> : <FaRegHeart />}
        </button>
        <span>{song.duration || "—"}</span>
      </span>
    </div>
  );
});

const ProgressBar = memo(function ProgressBar({ audioRef, duration }) {
  const [progress, setProgress] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const tick = () => {
      setProgress(audio.currentTime / (audio.duration || 1));
      rafRef.current = requestAnimationFrame(tick);
    };

    const onPlay = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    const onPause = () => {
      cancelAnimationFrame(rafRef.current);
    };
    const onEnded = () => {
      cancelAnimationFrame(rafRef.current);
      setProgress(0);
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);

    return () => {
      cancelAnimationFrame(rafRef.current);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
    };
  }, [audioRef]);

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audio.duration;
    setProgress(ratio);
  };

  return (
    <div className="music-progress" onClick={handleSeek}>
      <span className="music-progress-time">{formatTime(progress * (duration || 0))}</span>
      <div className="music-progress-track">
        <div className="music-progress-fill" style={{ width: `${progress * 100}%` }} />
        <div className="music-progress-thumb" style={{ left: `${progress * 100}%` }} />
      </div>
      <span className="music-progress-time">{formatTime(duration || 0)}</span>
    </div>
  );
});

export function MusicContent() {
  const { onClose, onMinimize, onZoom, onTitleMouseDown } = useContext(WindowContext);
  const { finderImportedFiles } = useSystemPreferences();

  const builtInSongs = useMemo(() => {
    return BUILTIN_TRACK_SPECS.map((spec) => ({
      ...spec,
      src: synthesizeWavBlobUrl(spec.notes, spec.tempo, 12),
      addedAt: 1,
    }));
  }, []);

  useEffect(() => {
    return () => {
      builtInSongs.forEach((s) => {
        if (s.src?.startsWith("blob:")) URL.revokeObjectURL(s.src);
      });
    };
  }, [builtInSongs]);

  const [uploadedSongs, setUploadedSongs] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState("none");
  const [searchQuery, setSearchQuery] = useState("");
  const [duration, setDuration] = useState(0);
  const [activeSection, setActiveSection] = useState("songs");
  const [selectedPlaylistId, setSelectedPlaylistId] = useState("pl-favorites");
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [activeRadioId, setActiveRadioId] = useState(null);
  const [playlists, setPlaylists] = useState(safeReadPlaylists);

  const audioRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem("macweb_music_playlists_v1", JSON.stringify(playlists));
    } catch {
      // ignore
    }
  }, [playlists]);

  const importedFinderSongs = useMemo(() => {
    return (finderImportedFiles || [])
      .filter((f) => f.kind === "Audio" && f.dataUrl)
      .map((f) => {
        const clean = f.name.replace(/\.[^.]+$/, "");
        const parts = clean.split(" - ");
        return {
          id: `finder-${f.id}`,
          title: parts.length > 1 ? parts[1].trim() : clean,
          artist: parts.length > 1 ? parts[0].trim() : "Imported Audio",
          album: "Finder Imports",
          genre: "Audio",
          duration: "—",
          src: f.dataUrl,
          addedAt: f.createdAtTs || Date.now(),
        };
      });
  }, [finderImportedFiles]);

  const songs = useMemo(
    () => [...builtInSongs, ...importedFinderSongs, ...uploadedSongs],
    [builtInSongs, importedFinderSongs, uploadedSongs]
  );

  const indexedSongs = useMemo(
    () => songs.map((s, i) => ({ ...s, _index: i + 1 })),
    [songs]
  );

  const filteredSongs = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return q
      ? indexedSongs.filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.artist.toLowerCase().includes(q) ||
            s.album?.toLowerCase().includes(q)
        )
      : indexedSongs;
  }, [indexedSongs, searchQuery]);

  const activeSong = useMemo(
    () => songs.find((s) => s.id === activeId) || null,
    [songs, activeId]
  );

  const loadAndPlay = useCallback((song) => {
    const audio = audioRef.current;
    if (!audio || !song?.src) return;
    audio.src = song.src;
    audio.load();
    audio.play().catch(() => {});
    setActiveId(song.id);
    setDuration(0);
  }, []);

  const playNext = useCallback(() => {
    if (!songs.length) return;
    const idx = songs.findIndex((s) => s.id === activeId);
    const next = shuffle
      ? songs[Math.floor(Math.random() * songs.length)]
      : songs[(idx + 1) % songs.length];
    loadAndPlay(next);
  }, [songs, activeId, shuffle, loadAndPlay]);

  const playNextRef = useRef(playNext);
  playNextRef.current = playNext;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onEnded = () => {
      if (repeat === "one") {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        playNextRef.current();
      }
    };
    const onLoaded = () => setDuration(audio.duration);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener("ended", onEnded);
    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    return () => {
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, [repeat]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const playPrev = useCallback(() => {
    if (!songs.length) return;
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const idx = songs.findIndex((s) => s.id === activeId);
    const prev = songs[(idx - 1 + songs.length) % songs.length];
    loadAndPlay(prev);
  }, [songs, activeId, loadAndPlay]);

  const handleRowClick = useCallback(
    (id) => {
      const song = songs.find((s) => s.id === id);
      if (!song) return;
      if (activeId === id) {
        const audio = audioRef.current;
        if (isPlaying) audio.pause();
        else audio.play().catch(() => {});
      } else {
        loadAndPlay(song);
      }
    },
    [songs, activeId, isPlaying, loadAndPlay]
  );

  const handlePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!activeSong) {
      if (songs.length) loadAndPlay(songs[0]);
      return;
    }
    if (isPlaying) audio.pause();
    else audio.play().catch(() => {});
  }, [activeSong, songs, isPlaying, loadAndPlay]);

  const handleImport = useCallback((e) => {
    const files = Array.from(e.target.files || []);
    const newSongs = files.map((f, i) => {
      const name = f.name.replace(/\.[^.]+$/, "");
      const parts = name.split(" - ");
      return {
        id: `local-${Date.now()}-${i}`,
        title: parts.length > 1 ? parts[1].trim() : name,
        artist: parts.length > 1 ? parts[0].trim() : "Unknown",
        album: "Imported Tracks",
        genre: "Audio",
        src: URL.createObjectURL(f),
        addedAt: Date.now() + i,
        _isLocal: true,
      };
    });
    setUploadedSongs((prev) => [...prev, ...newSongs]);
    e.target.value = "";
  }, []);

  const favoriteIds = useMemo(
    () => new Set(playlists.find((p) => p.id === "pl-favorites")?.songIds || []),
    [playlists]
  );

  const toggleFavorite = useCallback((songId) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== "pl-favorites") return pl;
        const exists = pl.songIds.includes(songId);
        return {
          ...pl,
          songIds: exists ? pl.songIds.filter((id) => id !== songId) : [...pl.songIds, songId],
        };
      })
    );
  }, []);

  const createPlaylist = useCallback(() => {
    const clean = newPlaylistName.trim();
    if (!clean) return;
    const id = `pl-${Date.now()}`;
    setPlaylists((prev) => [...prev, { id, name: clean, songIds: [] }]);
    setSelectedPlaylistId(id);
    setNewPlaylistName("");
  }, [newPlaylistName]);

  const albumsList = useMemo(() => {
    const map = new Map();
    songs.forEach((s) => {
      const key = s.album || "Singles";
      if (!map.has(key)) {
        map.set(key, { name: key, artist: s.artist, tracks: [] });
      }
      map.get(key).tracks.push(s);
    });
    return Array.from(map.values());
  }, [songs]);

  const artistsList = useMemo(() => {
    const map = new Map();
    songs.forEach((s) => {
      const key = s.artist || "Unknown Artist";
      if (!map.has(key)) {
        map.set(key, { name: key, tracks: [] });
      }
      map.get(key).tracks.push(s);
    });
    return Array.from(map.values());
  }, [songs]);

  const recentSongs = useMemo(
    () => [...indexedSongs].sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0)),
    [indexedSongs]
  );

  const activePlaylist = useMemo(
    () => playlists.find((p) => p.id === selectedPlaylistId) || playlists[0],
    [playlists, selectedPlaylistId]
  );

  const cycleRepeat = () =>
    setRepeat((r) => (r === "none" ? "all" : r === "all" ? "one" : "none"));

  const RepeatIcon = repeat === "one" ? MdOutlineRepeatOne : MdOutlineRepeat;

  const renderMainContent = () => {
    switch (activeSection) {
      case "songs":
        return (
          <>
            <div className="music-table-header">
              <span className="music-col-num">#</span>
              <span className="music-col-title">Title</span>
              <span className="music-col-album">Album</span>
              <span className="music-col-genre">Genre</span>
              <span className="music-col-time">Time</span>
            </div>
            <div className="music-table-body">
              {filteredSongs.length === 0 ? (
                <div className="music-empty">
                  <FaMusic className="music-empty-icon" />
                  <p>No matching songs</p>
                </div>
              ) : (
                filteredSongs.map((song) => (
                  <SongRow
                    key={song.id}
                    song={song}
                    isActive={song.id === activeId}
                    isPlaying={isPlaying}
                    isFavorite={favoriteIds.has(song.id)}
                    onToggleFavorite={toggleFavorite}
                    onClick={handleRowClick}
                  />
                ))
              )}
            </div>
            <label className="music-import-btn" title="Add audio files">
              <FaPlus />
              <input
                type="file"
                accept="audio/*"
                multiple
                style={{ display: "none" }}
                onChange={handleImport}
              />
            </label>
          </>
        );

      case "albums":
        return (
          <div className="music-section-scroll">
            <h2 className="music-section-heading">Albums</h2>
            <div className="music-card-grid">
              {albumsList.map((alb) => (
                <div key={alb.name} className="music-media-card">
                  <div className="music-media-art" style={{ padding: 0, overflow: "hidden" }}>
                    <AlbumArtwork seed={alb.name} variant="album" />
                  </div>
                  <div className="music-media-title">{alb.name}</div>
                  <div className="music-media-sub">
                    {alb.artist} • {alb.tracks.length} track{alb.tracks.length !== 1 ? "s" : ""}
                  </div>
                  <button
                    type="button"
                    className="music-media-play"
                    onClick={() => alb.tracks[0] && loadAndPlay(alb.tracks[0])}
                  >
                    <FaPlay size={10} /> Play Album
                  </button>
                </div>
              ))}
            </div>
          </div>
        );

      case "artists":
        return (
          <div className="music-section-scroll">
            <h2 className="music-section-heading">Artists</h2>
            <div className="music-card-grid">
              {artistsList.map((art) => (
                <div key={art.name} className="music-media-card">
                  <div className="music-media-art" style={{ padding: 0, overflow: "hidden", borderRadius: "50%" }}>
                    <AlbumArtwork seed={art.name} variant="artist" />
                  </div>
                  <div className="music-media-title">{art.name}</div>
                  <div className="music-media-sub">
                    {art.tracks.length} song{art.tracks.length !== 1 ? "s" : ""}
                  </div>
                  <button
                    type="button"
                    className="music-media-play"
                    onClick={() => art.tracks[0] && loadAndPlay(art.tracks[0])}
                  >
                    <FaPlay size={10} /> Play All
                  </button>
                </div>
              ))}
            </div>
          </div>
        );

      case "recent":
        return (
          <>
            <div className="music-table-header">
              <span className="music-col-num">#</span>
              <span className="music-col-title">Recently Added</span>
              <span className="music-col-album">Album</span>
              <span className="music-col-genre">Genre</span>
              <span className="music-col-time">Time</span>
            </div>
            <div className="music-table-body">
              {recentSongs.map((song, idx) => (
                <SongRow
                  key={song.id}
                  song={{ ...song, _index: idx + 1 }}
                  isActive={song.id === activeId}
                  isPlaying={isPlaying}
                  isFavorite={favoriteIds.has(song.id)}
                  onToggleFavorite={toggleFavorite}
                  onClick={handleRowClick}
                />
              ))}
            </div>
          </>
        );

      case "playlists": {
        const playlistTracks = (activePlaylist?.songIds || [])
          .map((id, idx) => {
            const found = songs.find((s) => s.id === id);
            return found ? { ...found, _index: idx + 1 } : null;
          })
          .filter(Boolean);
        return (
          <div className="music-section-scroll">
            <div className="music-playlist-bar">
              <div className="music-playlist-pills">
                {playlists.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    className={`music-playlist-pill${activePlaylist?.id === pl.id ? " is-active" : ""}`}
                    onClick={() => setSelectedPlaylistId(pl.id)}
                  >
                    {pl.name} ({pl.songIds.length})
                  </button>
                ))}
              </div>
              <div className="music-playlist-create">
                <input
                  type="text"
                  placeholder="New playlist..."
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && createPlaylist()}
                />
                <button type="button" onClick={createPlaylist}>
                  Create
                </button>
              </div>
            </div>
            {playlistTracks.length === 0 ? (
              <div className="music-empty" style={{ height: 220 }}>
                <FaList className="music-empty-icon" />
                <p>{activePlaylist?.name} is empty</p>
                <p className="music-empty-sub">Tap the heart icon on any song to add to Favorites</p>
              </div>
            ) : (
              playlistTracks.map((song) => (
                <SongRow
                  key={song.id}
                  song={song}
                  isActive={song.id === activeId}
                  isPlaying={isPlaying}
                  isFavorite={favoriteIds.has(song.id)}
                  onToggleFavorite={toggleFavorite}
                  onClick={handleRowClick}
                />
              ))
            )}
          </div>
        );
      }

      case "radio":
        return (
          <div className="music-section-scroll">
            <h2 className="music-section-heading">Tahoe Radio Stations</h2>
            <div className="music-card-grid">
              {RADIO_STATIONS.map((st) => {
                const isTuned = activeRadioId === st.id && isPlaying;
                return (
                  <div key={st.id} className="music-media-card">
                    <div
                      className="music-media-art"
                      style={{ background: `${st.accent}33`, color: st.accent }}
                    >
                      <FaPodcast />
                    </div>
                    <div className="music-media-title">{st.name}</div>
                    <div className="music-media-sub">{st.subtitle}</div>
                    <button
                      type="button"
                      className="music-media-play"
                      onClick={() => {
                        setActiveRadioId(st.id);
                        const track = songs.find((s) => st.trackIds.includes(s.id)) || songs[0];
                        if (track) loadAndPlay(track);
                      }}
                    >
                      <FaPlay size={10} /> {isTuned ? "Playing Live" : "Tune In"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="music">
      <audio ref={audioRef} style={{ display: "none" }} />

      <div
        className="music-header"
        onMouseDown={(e) =>
          !e.target.closest(".music-tl, .music-ctrl-btn, .music-volume-slider") &&
          onTitleMouseDown(e)
        }
        onTouchStart={(e) =>
          !e.target.closest(".music-tl, .music-ctrl-btn, .music-volume-slider") &&
          onTitleMouseDown(e)
        }
      >
        <div className="music-traffic-lights">
          <button className="music-tl music-tl--close" onClick={onClose} aria-label="Close" />
          <button className="music-tl music-tl--minimize" onClick={onMinimize} aria-label="Minimize" />
          <button className="music-tl music-tl--zoom" onClick={onZoom} aria-label="Zoom" />
        </div>

        <div className="music-toolbar-center">
          <button
            className={`music-ctrl-btn ${shuffle ? "music-ctrl-btn--active" : ""}`}
            onClick={() => setShuffle((s) => !s)}
            title="Shuffle"
          >
            <FaRandom />
          </button>
          <button className="music-ctrl-btn" onClick={playPrev} title="Previous">
            <FaStepBackward />
          </button>
          <button
            className="music-ctrl-btn music-ctrl-btn--play"
            onClick={handlePlayPause}
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <FaPause /> : <FaPlay />}
          </button>
          <button className="music-ctrl-btn" onClick={playNext} title="Next">
            <FaStepForward />
          </button>
          <button
            className={`music-ctrl-btn ${repeat !== "none" ? "music-ctrl-btn--active" : ""}`}
            onClick={cycleRepeat}
            title="Repeat"
          >
            <RepeatIcon />
          </button>
        </div>

        <div className="music-toolbar-right">
          <button
            className="music-ctrl-btn"
            onClick={() => setIsMuted((m) => !m)}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(+e.target.value);
              setIsMuted(false);
            }}
            className="music-volume-slider"
          />
        </div>
      </div>

      <div className="music-layout">
        <aside className="music-sidebar">
          <div className="music-sidebar-search">
            <FaSearch className="music-sidebar-search-icon" />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="music-sidebar-section">
            <div className="music-sidebar-section-title">Library</div>
            {[
              { id: "songs", icon: <FaMusic />, label: "Songs" },
              { id: "albums", icon: <FaCompactDisc />, label: "Albums" },
              { id: "artists", icon: <FaUserFriends />, label: "Artists" },
              { id: "recent", icon: <FaClock />, label: "Recently Added" },
              { id: "playlists", icon: <FaList />, label: "Playlists" },
            ].map(({ id, icon, label }) => (
              <div
                key={id}
                className={`music-sidebar-item${activeSection === id ? " active" : ""}`}
                onClick={() => setActiveSection(id)}
              >
                <span className="music-sidebar-icon">{icon}</span>
                {label}
              </div>
            ))}
          </div>

          <div className="music-sidebar-section">
            <div className="music-sidebar-section-title">Radio</div>
            <div
              className={`music-sidebar-item${activeSection === "radio" ? " active" : ""}`}
              onClick={() => setActiveSection("radio")}
            >
              <span className="music-sidebar-icon">
                <FaPodcast />
              </span>
              Radio
            </div>
          </div>
        </aside>

        <main className="music-main">{renderMainContent()}</main>
      </div>

      {activeSong && (
        <div className="music-now-playing">
          <div className="music-now-playing-art">
            <AlbumArtwork
              seed={activeSong.album || activeSong.title}
              size="100%"
              spinning={isPlaying}
            />
          </div>
          <div className="music-now-playing-info">
            <span className="music-now-playing-title">{activeSong.title}</span>
            <span className="music-now-playing-artist">{activeSong.artist}</span>
          </div>
          <ProgressBar audioRef={audioRef} duration={duration} />
        </div>
      )}
    </div>
  );
}