import React, { useState, useMemo, useRef } from "react";
import { FiMapPin, FiNavigation, FiSearch, FiCompass, FiPlus, FiMinus, FiLayers } from "react-icons/fi";
import { MacAppShell } from "@/ui";
import { soundEngine } from "@/core/audio/soundEngine";
import "./MacApps.scss";

const OFFLINE_PLACES = [
  {
    id: "cupertino",
    name: "Apple Park, Cupertino",
    region: "California, USA",
    lat: 37.3346,
    lon: -122.009,
    zoom: 15,
    landmarks: [
      { id: "ap-ring", label: "Apple Park Visitor Center", x: 300, y: 180, kind: "landmark" },
      { id: "ap-theatre", label: "Steve Jobs Theater", x: 382, y: 222, kind: "building" },
      { id: "ap-infinite", label: "One Infinite Loop", x: 205, y: 155, kind: "campus" },
    ],
  },
  {
    id: "sf",
    name: "San Francisco",
    region: "California, USA",
    lat: 37.7749,
    lon: -122.4194,
    zoom: 13,
    landmarks: [
      { id: "sf-ggb", label: "Golden Gate Overlook", x: 185, y: 98, kind: "landmark" },
      { id: "sf-ferry", label: "Ferry Building", x: 390, y: 152, kind: "transit" },
      { id: "sf-park", label: "Golden Gate Park", x: 220, y: 215, kind: "park" },
    ],
  },
  {
    id: "ny",
    name: "New York City",
    region: "New York, USA",
    lat: 40.7128,
    lon: -74.006,
    zoom: 13,
    landmarks: [
      { id: "ny-cp", label: "Central Park", x: 305, y: 120, kind: "park" },
      { id: "ny-5th", label: "Fifth Avenue Cube", x: 325, y: 168, kind: "landmark" },
      { id: "ny-gct", label: "Grand Central Terminal", x: 350, y: 205, kind: "transit" },
    ],
  },
  {
    id: "london",
    name: "London",
    region: "United Kingdom",
    lat: 51.5072,
    lon: -0.1276,
    zoom: 13,
    landmarks: [
      { id: "ldn-eye", label: "Thames Embankment", x: 300, y: 185, kind: "landmark" },
      { id: "ldn-hyde", label: "Hyde Park", x: 205, y: 165, kind: "park" },
      { id: "ldn-kx", label: "King's Cross", x: 358, y: 108, kind: "transit" },
    ],
  },
  {
    id: "tokyo",
    name: "Tokyo",
    region: "Japan",
    lat: 35.6762,
    lon: 139.6503,
    zoom: 13,
    landmarks: [
      { id: "tyo-shibuya", label: "Shibuya Crossing", x: 255, y: 200, kind: "transit" },
      { id: "tyo-meiji", label: "Meiji Jingu Forest", x: 235, y: 135, kind: "park" },
      { id: "tyo-station", label: "Tokyo Station", x: 375, y: 168, kind: "landmark" },
    ],
  },
  {
    id: "cairo",
    name: "Cairo",
    region: "Egypt",
    lat: 30.0444,
    lon: 31.2357,
    zoom: 13,
    landmarks: [
      { id: "cai-zamalek", label: "Zamalek Island", x: 295, y: 168, kind: "landmark" },
      { id: "cai-azhar", label: "Al-Azhar Park", x: 372, y: 202, kind: "park" },
      { id: "cai-ramses", label: "Ramses Transit Hub", x: 330, y: 118, kind: "transit" },
    ],
  },
  {
    id: "paris",
    name: "Paris",
    region: "France",
    lat: 48.8566,
    lon: 2.3522,
    zoom: 13,
    landmarks: [
      { id: "par-louvre", label: "Louvre Courtyard", x: 310, y: 165, kind: "landmark" },
      { id: "par-champ", label: "Champ de Mars", x: 205, y: 195, kind: "park" },
      { id: "par-nord", label: "Gare du Nord", x: 355, y: 102, kind: "transit" },
    ],
  },
  {
    id: "dubai",
    name: "Dubai",
    region: "United Arab Emirates",
    lat: 25.2048,
    lon: 55.2708,
    zoom: 13,
    landmarks: [
      { id: "dxb-downtown", label: "Downtown Boulevard", x: 300, y: 175, kind: "landmark" },
      { id: "dxb-creek", label: "Dubai Creek Harbor", x: 392, y: 142, kind: "park" },
    ],
  },
  {
    id: "sydney",
    name: "Sydney",
    region: "Australia",
    lat: -33.8688,
    lon: 151.2093,
    zoom: 13,
    landmarks: [
      { id: "syd-harbour", label: "Circular Quay", x: 305, y: 165, kind: "transit" },
      { id: "syd-botanic", label: "Royal Botanic Garden", x: 352, y: 196, kind: "park" },
    ],
  },
];

const MAP_PALETTES = {
  standard: {
    bg: "linear-gradient(145deg, #101b29 0%, #172638 100%)",
    grid: "rgba(148,163,184,0.1)",
    water: "rgba(56,189,248,0.28)",
    park: "rgba(34,197,94,0.15)",
    parkStroke: "rgba(74,222,128,0.28)",
    road: "rgba(248,250,252,0.24)",
    arterial: "rgba(251,191,36,0.42)",
  },
  transit: {
    bg: "linear-gradient(145deg, #111827 0%, #1e1b4b 100%)",
    grid: "rgba(165,180,252,0.1)",
    water: "rgba(59,130,246,0.22)",
    park: "rgba(16,185,129,0.12)",
    parkStroke: "rgba(52,211,153,0.22)",
    road: "rgba(226,232,240,0.16)",
    arterial: "rgba(56,189,248,0.72)",
  },
  satellite: {
    bg: "linear-gradient(145deg, #0b1614 0%, #13251f 100%)",
    grid: "rgba(255,255,255,0.05)",
    water: "rgba(14,116,144,0.46)",
    park: "rgba(21,128,61,0.34)",
    parkStroke: "rgba(74,222,128,0.34)",
    road: "rgba(255,255,255,0.28)",
    arterial: "rgba(253,224,71,0.5)",
  },
};

function haversineKm(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function MapsContent() {
  const [selectedPlace, setSelectedPlace] = useState(OFFLINE_PLACES[0]);
  const [selectedLandmark, setSelectedLandmark] = useState(OFFLINE_PLACES[0].landmarks[0]);
  const [query, setQuery] = useState("");
  const [zoom, setZoom] = useState(14);
  const [mapStyle, setMapStyle] = useState("standard");
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [routeOriginId, setRouteOriginId] = useState("cupertino");
  const [showDirections, setShowDirections] = useState(false);
  const [notice, setNotice] = useState("");
  const dragRef = useRef(null);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return OFFLINE_PLACES.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q) ||
        p.landmarks.some((l) => l.label.toLowerCase().includes(q))
    );
  }, [query]);

  const selectPlace = (place, landmark = null) => {
    setSelectedPlace(place);
    setSelectedLandmark(landmark || place.landmarks[0] || null);
    setZoom(place.zoom || 13);
    setPan({ x: 0, y: 0 });
    setNotice("");
    soundEngine.playClick();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    const placeHit = OFFLINE_PLACES.find(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q) ||
        p.landmarks.some((l) => l.label.toLowerCase().includes(q))
    );
    if (placeHit) {
      const lm = placeHit.landmarks.find((l) => l.label.toLowerCase().includes(q)) || placeHit.landmarks[0];
      selectPlace(placeHit, lm);
    } else {
      setNotice(`No bundled places matched "${query.trim()}". Showing saved cities.`);
    }
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pan.x, origY: pan.y };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan({
      x: Math.max(-160, Math.min(160, dragRef.current.origX + dx * 0.65)),
      y: Math.max(-110, Math.min(110, dragRef.current.origY + dy * 0.65)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const palette = MAP_PALETTES[mapStyle] || MAP_PALETTES.standard;
  const scaleFactor = Math.max(0.65, (zoom - 8) * 0.23);
  const seed = Math.abs(Math.round(selectedPlace.lat * 10 + selectedPlace.lon * 7));
  const roadOffset = (seed % 36) - 18;

  const originPlace = OFFLINE_PLACES.find((p) => p.id === routeOriginId) || OFFLINE_PLACES[0];
  const distanceKm = haversineKm(originPlace, selectedPlace);

  return (
    <MacAppShell
      title="Maps"
      noPadding
      toolbar={
        <div style={{ display: "flex", gap: "0.45rem", alignItems: "center", flexWrap: "wrap" }}>
          <form onSubmit={handleSearch} style={{ display: "flex", gap: "0.35rem", alignItems: "center" }}>
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <FiSearch
                size={13}
                style={{ position: "absolute", left: "0.65rem", opacity: 0.6, pointerEvents: "none" }}
              />
              <input
                type="text"
                className="mac-input"
                style={{ width: "12.5rem", padding: "0.28rem 0.65rem 0.28rem 1.85rem", fontSize: "0.78rem", borderRadius: 999 }}
                placeholder="Search Maps"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </form>

          <div className="mac-segmented" role="group" aria-label="Map style">
            <button type="button" className={mapStyle === "standard" ? "is-active" : ""} onClick={() => setMapStyle("standard")}>
              Map
            </button>
            <button type="button" className={mapStyle === "transit" ? "is-active" : ""} onClick={() => setMapStyle("transit")}>
              Transit
            </button>
            <button type="button" className={mapStyle === "satellite" ? "is-active" : ""} onClick={() => setMapStyle("satellite")}>
              Satellite
            </button>
          </div>

          <button
            type="button"
            className={`mac-btn${showDirections ? " mac-btn--primary" : ""}`}
            style={{ padding: "0.3rem 0.65rem" }}
            onClick={() => setShowDirections((v) => !v)}
          >
            <FiNavigation size={13} /> Directions
          </button>
        </div>
      }
    >
      <div className="mac-app-split">
        <aside className="mac-app-sidebar">
          {searchResults.length > 0 && (
            <>
              <div className="mac-sidebar-label">Search Matches</div>
              {searchResults.map((p) => (
                <button
                  key={`hit-${p.id}`}
                  type="button"
                  className={`mac-sidebar-btn ${selectedPlace.id === p.id ? "is-active" : ""}`}
                  onClick={() => selectPlace(p)}
                >
                  <FiSearch size={13} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {p.name}
                  </span>
                </button>
              ))}
            </>
          )}

          <div className="mac-sidebar-label">Favorites & Guides</div>
          {OFFLINE_PLACES.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`mac-sidebar-btn ${selectedPlace.id === p.id ? "is-active" : ""}`}
              onClick={() => selectPlace(p)}
            >
              <FiMapPin size={13} style={{ flexShrink: 0 }} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {p.name}
              </span>
            </button>
          ))}

          <div className="mac-sidebar-label" style={{ marginTop: "0.4rem" }}>Nearby Landmarks</div>
          {selectedPlace.landmarks.map((lm) => (
            <button
              key={lm.id}
              type="button"
              className={`mac-sidebar-btn ${selectedLandmark?.id === lm.id ? "is-active" : ""}`}
              onClick={() => {
                setSelectedLandmark(lm);
                setPan({ x: (300 - lm.x) * 0.45, y: (180 - lm.y) * 0.45 });
                soundEngine.playClick();
              }}
            >
              <FiCompass size={13} style={{ flexShrink: 0 }} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {lm.label}
              </span>
            </button>
          ))}
        </aside>

        <div className="mac-app-main" style={{ padding: 0, position: "relative" }}>
          {notice && (
            <div
              style={{
                padding: "0.45rem 0.85rem",
                background: "rgba(245, 158, 11, 0.16)",
                borderBottom: "1px solid rgba(245, 158, 11, 0.3)",
                fontSize: "0.76rem",
              }}
            >
              {notice}
            </div>
          )}

          {showDirections && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.6rem",
                flexWrap: "wrap",
                padding: "0.55rem 0.85rem",
                borderBottom: "1px solid var(--divider, rgba(255,255,255,0.08))",
                background: "rgba(10, 132, 255, 0.08)",
                fontSize: "0.78rem",
              }}
            >
              <span style={{ fontWeight: 600 }}>From:</span>
              <select
                className="mac-select"
                style={{ width: "auto", padding: "0.25rem 0.5rem", fontSize: "0.76rem" }}
                value={routeOriginId}
                onChange={(e) => setRouteOriginId(e.target.value)}
              >
                {OFFLINE_PLACES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <span style={{ fontWeight: 600 }}>To: {selectedPlace.name}</span>
              <span style={{ marginLeft: "auto", opacity: 0.85, fontVariantNumeric: "tabular-nums" }}>
                {distanceKm < 1
                  ? "Same city · ~12 min local transit"
                  : `${Math.round(distanceKm).toLocaleString()} km · ~${Math.max(1, Math.round(distanceKm / 820))}h flight`}
              </span>
            </div>
          )}

          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{
              position: "relative",
              flex: 1,
              minHeight: "17rem",
              background: palette.bg,
              overflow: "hidden",
              cursor: dragRef.current ? "grabbing" : "grab",
              userSelect: "none",
              touchAction: "none",
            }}
          >
            <svg
              viewBox="0 0 600 360"
              preserveAspectRatio="xMidYMid slice"
              style={{ width: "100%", height: "100%", display: "block" }}
              aria-label={`Interactive map of ${selectedPlace.name}`}
            >
              <defs>
                <pattern id="tahoe-map-grid" width="36" height="36" patternUnits="userSpaceOnUse">
                  <path d="M 36 0 L 0 0 0 36" fill="none" stroke={palette.grid} strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="600" height="360" fill="url(#tahoe-map-grid)" />

              <g
                transform={`translate(${300 + pan.x} ${180 + pan.y}) scale(${scaleFactor}) translate(-300 -180)`}
              >
                <path
                  d={`M -40 ${112 + roadOffset} Q 180 ${152 - roadOffset}, 340 182 T 660 220`}
                  fill="none"
                  stroke={palette.water}
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <rect x="85" y="65" width="122" height="82" rx="14" fill={palette.park} stroke={palette.parkStroke} />
                <rect x="360" y="205" width="146" height="90" rx="18" fill={palette.park} stroke={palette.parkStroke} />
                <path d={`M 35 ${252 - roadOffset} L 565 ${92 + roadOffset}`} stroke={palette.road} strokeWidth="5" />
                <path d={`M ${168 + roadOffset} 18 L ${245 - roadOffset} 342`} stroke={palette.road} strokeWidth="4" />
                <path d="M 110 180 Q 300 130 490 185" fill="none" stroke={palette.arterial} strokeWidth="3.5" strokeDasharray={mapStyle === "transit" ? "0" : "7 5"} />
                <path d="M 300 32 L 300 328" stroke={palette.arterial} strokeWidth="3" strokeDasharray={mapStyle === "transit" ? "0" : "8 6"} />

                {selectedPlace.landmarks.map((lm) => {
                  const isSel = selectedLandmark?.id === lm.id;
                  return (
                    <g
                      key={lm.id}
                      transform={`translate(${lm.x}, ${lm.y})`}
                      style={{ cursor: "pointer" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedLandmark(lm);
                        soundEngine.playClick();
                      }}
                    >
                      {isSel && <circle r="28" fill="rgba(59,130,246,0.16)" stroke="rgba(96,165,250,0.45)" strokeWidth="1.2" />}
                      <circle r={isSel ? 9 : 6.5} fill={isSel ? "#ef4444" : "#3b82f6"} stroke="#ffffff" strokeWidth="2.2" />
                      <g transform="translate(0, -16)">
                        <rect x="-64" y="-12" width="128" height="17" rx="8.5" fill="rgba(15,23,42,0.82)" stroke="rgba(255,255,255,0.2)" strokeWidth="0.7" />
                        <text
                          textAnchor="middle"
                          y="-0.5"
                          fill="#f8fafc"
                          fontSize="8.5"
                          fontWeight="600"
                          fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
                        >
                          {lm.label}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Floating Place Detail Pill */}
            <div
              style={{
                position: "absolute",
                left: "0.8rem",
                bottom: "0.8rem",
                padding: "0.55rem 0.85rem",
                borderRadius: "14px",
                background: "rgba(15, 23, 42, 0.78)",
                border: "1px solid rgba(255,255,255,0.16)",
                backdropFilter: "blur(14px)",
                color: "#f8fafc",
                fontSize: "0.75rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.18rem",
                maxWidth: "calc(100% - 7.5rem)",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: "0.84rem" }}>
                {selectedLandmark?.label || selectedPlace.name}
              </div>
              <div style={{ opacity: 0.78 }}>
                {selectedPlace.name} · {selectedPlace.region} · {selectedPlace.lat.toFixed(3)}, {selectedPlace.lon.toFixed(3)}
              </div>
            </div>

            {/* Floating Map Controls */}
            <div
              style={{
                position: "absolute",
                right: "0.8rem",
                bottom: "0.8rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.35rem",
              }}
            >
              <button
                type="button"
                className="mac-btn"
                style={{ width: 32, height: 32, padding: 0, background: "rgba(15,23,42,0.82)", color: "#fff" }}
                onClick={() => setZoom((z) => Math.min(18, z + 1))}
                aria-label="Zoom In"
              >
                <FiPlus size={14} />
              </button>
              <button
                type="button"
                className="mac-btn"
                style={{ width: 32, height: 32, padding: 0, background: "rgba(15,23,42,0.82)", color: "#fff" }}
                onClick={() => setZoom((z) => Math.max(9, z - 1))}
                aria-label="Zoom Out"
              >
                <FiMinus size={14} />
              </button>
              <button
                type="button"
                className="mac-btn"
                style={{ width: 32, height: 32, padding: 0, background: "rgba(15,23,42,0.82)", color: "#fff" }}
                onClick={() => {
                  setPan({ x: 0, y: 0 });
                  setZoom(selectedPlace.zoom || 13);
                }}
                aria-label="Recenter Map"
                title="Recenter"
              >
                <FiLayers size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </MacAppShell>
  );
}

export default MapsContent;
