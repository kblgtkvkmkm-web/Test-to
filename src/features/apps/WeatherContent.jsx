import React, { useState, useMemo } from "react";
import { FiSun, FiCloud, FiCloudRain, FiCloudSnow, FiCloudLightning, FiWind, FiDroplet, FiPlus, FiMapPin } from "react-icons/fi";
import { MacAppShell } from "@/ui";
import { soundEngine } from "@/core/audio/soundEngine";
import "./MacApps.scss";

const SAVED_CITIES_KEY = "macweb_weather_cities_v1";

const DEFAULT_CITIES = [
  { name: "Cupertino", country: "United States", lat: 37.323, lon: -122.0322 },
  { name: "New York", country: "United States", lat: 40.7128, lon: -74.006 },
  { name: "London", country: "United Kingdom", lat: 51.5072, lon: -0.1276 },
  { name: "Cairo", country: "Egypt", lat: 30.0444, lon: 31.2357 },
];

const OFFLINE_DIRECTORY = [
  ...DEFAULT_CITIES,
  { name: "San Francisco", country: "United States", lat: 37.7749, lon: -122.4194 },
  { name: "Seattle", country: "United States", lat: 47.6062, lon: -122.3321 },
  { name: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503 },
  { name: "Paris", country: "France", lat: 48.8566, lon: 2.3522 },
  { name: "Berlin", country: "Germany", lat: 52.52, lon: 13.405 },
  { name: "Madrid", country: "Spain", lat: 40.4168, lon: -3.7038 },
  { name: "Rome", country: "Italy", lat: 41.9028, lon: 12.4964 },
  { name: "Dubai", country: "United Arab Emirates", lat: 25.2048, lon: 55.2708 },
  { name: "Toronto", country: "Canada", lat: 43.6532, lon: -79.3832 },
  { name: "Sydney", country: "Australia", lat: -33.8688, lon: 151.2093 },
  { name: "Seoul", country: "South Korea", lat: 37.5665, lon: 126.978 },
  { name: "Singapore", country: "Singapore", lat: 1.3521, lon: 103.8198 },
];

function weatherMeta(code) {
  if (code === 0) return { label: "Clear Sky", kind: "clear", color: "#fbbf24" };
  if (code <= 3) return { label: "Partly Cloudy", kind: "cloudy", color: "#93c5fd" };
  if (code <= 48) return { label: "Fog", kind: "fog", color: "#cbd5e1" };
  if (code <= 67) return { label: "Rain", kind: "rain", color: "#60a5fa" };
  if (code <= 77) return { label: "Snow", kind: "snow", color: "#e0f2fe" };
  if (code <= 86) return { label: "Showers", kind: "rain", color: "#38bdf8" };
  return { label: "Thunderstorm", kind: "storm", color: "#a78bfa" };
}

function WeatherGlyph({ code, size = 18 }) {
  const meta = weatherMeta(code);
  const props = { size, style: { color: meta.color, flexShrink: 0 } };
  if (meta.kind === "clear") return <FiSun {...props} />;
  if (meta.kind === "cloudy" || meta.kind === "fog") return <FiCloud {...props} />;
  if (meta.kind === "rain") return <FiCloudRain {...props} />;
  if (meta.kind === "snow") return <FiCloudSnow {...props} />;
  return <FiCloudLightning {...props} />;
}

function buildOfflineForecast(city) {
  const seed = Math.abs(Math.round((city.lat || 35) * 7 + (city.lon || 0) * 3));
  const baseTemp = Math.max(8, Math.min(34, Math.round(28 - Math.abs(city.lat || 35) * 0.28 + (seed % 5) - 2)));
  const codes = [0, 1, 2, 0, 3, 61, 1];
  const currentCode = codes[seed % codes.length];
  const today = new Date();
  const time = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d.toISOString().slice(0, 10);
  });

  const baseHour = today.getHours();
  const hourly = Array.from({ length: 8 }, (_, idx) => {
    const hourNum = (baseHour + idx * 3) % 24;
    const wave = Math.round(Math.sin((hourNum - 6) * (Math.PI / 12)) * 3.5);
    return {
      label: idx === 0 ? "Now" : `${String(hourNum).padStart(2, "0")}:00`,
      temp: baseTemp + wave,
      code: codes[(seed + idx) % codes.length],
    };
  });

  return {
    current: {
      temperature_2m: baseTemp,
      apparent_temperature: baseTemp + ((seed % 3) - 1),
      relative_humidity_2m: 40 + (seed % 32),
      wind_speed_10m: 8 + (seed % 16),
      uv_index: 2 + (seed % 7),
      pressure_hpa: 1009 + (seed % 14),
      weather_code: currentCode,
    },
    hourly,
    daily: {
      time,
      weather_code: time.map((_, i) => codes[(seed + i) % codes.length]),
      temperature_2m_min: time.map((_, i) => baseTemp - 5 + ((seed + i) % 3)),
      temperature_2m_max: time.map((_, i) => baseTemp + 3 + ((seed + i) % 4)),
    },
  };
}

export function WeatherContent() {
  const [cities, setCities] = useState(() => {
    try {
      const saved = localStorage.getItem(SAVED_CITIES_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_CITIES;
    } catch {
      return DEFAULT_CITIES;
    }
  });
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [unit, setUnit] = useState("C");
  const [cityQuery, setCityQuery] = useState("");
  const [statusNote, setStatusNote] = useState("");

  const activeCity = cities[selectedIdx] || cities[0];
  const forecast = useMemo(() => buildOfflineForecast(activeCity), [activeCity]);

  const formatTemp = (celsius) => {
    if (typeof celsius !== "number") return "--";
    const val = unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
    return `${Math.round(val)}°`;
  };

  const addCityEntry = (entry) => {
    setCities((prev) => {
      const next = [entry, ...prev.filter((c) => c.name !== entry.name)];
      try {
        localStorage.setItem(SAVED_CITIES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setSelectedIdx(0);
    setCityQuery("");
    setStatusNote("");
    soundEngine.playClick();
  };

  const handleAddCity = (e) => {
    e.preventDefault();
    const q = cityQuery.trim();
    if (!q) return;
    const match = OFFLINE_DIRECTORY.find(
      (c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.country.toLowerCase().includes(q.toLowerCase())
    );
    if (match) {
      addCityEntry(match);
    } else {
      setStatusNote(`No bundled city matched "${q}". Try Tokyo, Paris, Berlin, Madrid, Dubai, Seattle, or Seoul.`);
    }
  };

  const currentMeta = weatherMeta(forecast.current.weather_code);
  const weekMin = Math.min(...forecast.daily.temperature_2m_min);
  const weekMax = Math.max(...forecast.daily.temperature_2m_max);
  const weekSpan = Math.max(1, weekMax - weekMin);

  return (
    <MacAppShell
      title="Weather"
      noPadding
      toolbar={
        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <form onSubmit={handleAddCity} style={{ display: "flex", gap: "0.3rem" }}>
            <input
              type="text"
              className="mac-input"
              style={{ width: "10.5rem", padding: "0.28rem 0.65rem", fontSize: "0.78rem", borderRadius: 999 }}
              placeholder="Add city..."
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
            />
            <button type="submit" className="mac-btn mac-btn--primary" aria-label="Add city">
              <FiPlus size={13} /> Add
            </button>
          </form>
          <div className="mac-segmented">
            <button type="button" className={unit === "C" ? "is-active" : ""} onClick={() => setUnit("C")}>
              °C
            </button>
            <button type="button" className={unit === "F" ? "is-active" : ""} onClick={() => setUnit("F")}>
              °F
            </button>
          </div>
        </div>
      }
    >
      <div className="mac-app-split">
        <aside className="mac-app-sidebar">
          <div className="mac-sidebar-label">Saved Locations</div>
          {cities.map((c, idx) => {
            const f = buildOfflineForecast(c);
            return (
              <button
                key={`${c.name}-${idx}`}
                type="button"
                className={`mac-sidebar-btn ${selectedIdx === idx ? "is-active" : ""}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setStatusNote("");
                  soundEngine.playClick();
                }}
              >
                <WeatherGlyph code={f.current.weather_code} size={15} />
                <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {c.name}
                </span>
                <span style={{ fontSize: "0.78rem", opacity: 0.85, fontVariantNumeric: "tabular-nums" }}>
                  {formatTemp(f.current.temperature_2m)}
                </span>
              </button>
            );
          })}
        </aside>

        <div className="mac-app-main" style={{ gap: "0.85rem" }}>
          {statusNote && (
            <div className="mac-card" style={{ fontSize: "0.8rem" }}>
              {statusNote}
            </div>
          )}

          {/* Hero Summary */}
          <div
            className="mac-card"
            style={{
              background: "linear-gradient(135deg, rgba(14,165,233,0.34), rgba(37,99,235,0.26))",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.85rem",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "1.32rem", fontWeight: 700 }}>
                <FiMapPin size={16} />
                <span>
                  {activeCity.name}
                  {activeCity.country ? `, ${activeCity.country}` : ""}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.88rem", opacity: 0.9, marginTop: "0.25rem" }}>
                <WeatherGlyph code={forecast.current.weather_code} size={17} />
                <span>{currentMeta.label}</span>
              </div>
              <div style={{ fontSize: "0.78rem", opacity: 0.82, marginTop: "0.4rem" }}>
                H:{formatTemp(forecast.daily.temperature_2m_max[0])} · L:{formatTemp(forecast.daily.temperature_2m_min[0])} · Feels like{" "}
                {formatTemp(forecast.current.apparent_temperature)}
              </div>
            </div>
            <div style={{ fontSize: "3.2rem", fontWeight: 300, fontVariantNumeric: "tabular-nums" }}>
              {formatTemp(forecast.current.temperature_2m)}
            </div>
          </div>

          {/* Hourly Strip */}
          <div className="mac-card">
            <div className="mac-sidebar-label" style={{ paddingLeft: 0 }}>Hourly Forecast</div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(8, minmax(3.2rem, 1fr))",
                gap: "0.4rem",
                overflowX: "auto",
                marginTop: "0.45rem",
              }}
            >
              {forecast.hourly.map((h) => (
                <div
                  key={h.label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "0.35rem",
                    padding: "0.45rem 0.25rem",
                    borderRadius: "0.6rem",
                    background: "rgba(255,255,255,0.04)",
                    fontSize: "0.75rem",
                  }}
                >
                  <span style={{ opacity: 0.72 }}>{h.label}</span>
                  <WeatherGlyph code={h.code} size={16} />
                  <strong style={{ fontVariantNumeric: "tabular-nums" }}>{formatTemp(h.temp)}</strong>
                </div>
              ))}
            </div>
          </div>

          {/* 7-Day Forecast with Gradient Range Bars */}
          <div className="mac-card">
            <div className="mac-sidebar-label" style={{ paddingLeft: 0 }}>7-Day Forecast</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", marginTop: "0.35rem" }}>
              {forecast.daily.time.map((day, idx) => {
                const code = forecast.daily.weather_code[idx];
                const meta = weatherMeta(code);
                const lo = forecast.daily.temperature_2m_min[idx];
                const hi = forecast.daily.temperature_2m_max[idx];
                const leftPct = ((lo - weekMin) / weekSpan) * 100;
                const widthPct = Math.max(14, ((hi - lo) / weekSpan) * 100);
                const dayLabel = new Date(`${day}T12:00:00`).toLocaleDateString([], {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                });

                return (
                  <div
                    key={day}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "5.5rem 2.2rem 1fr auto",
                      alignItems: "center",
                      gap: "0.65rem",
                      fontSize: "0.82rem",
                      padding: "0.28rem 0",
                      borderBottom: "1px solid var(--divider, rgba(255,255,255,0.06))",
                    }}
                  >
                    <span style={{ fontWeight: idx === 0 ? 600 : 400 }}>{idx === 0 ? "Today" : dayLabel}</span>
                    <span title={meta.label} style={{ display: "grid", placeItems: "center" }}>
                      <WeatherGlyph code={code} size={16} />
                    </span>
                    <div
                      style={{
                        height: 6,
                        borderRadius: 999,
                        background: "rgba(128,128,128,0.2)",
                        position: "relative",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          left: `${leftPct}%`,
                          width: `${Math.min(100 - leftPct, widthPct)}%`,
                          top: 0,
                          bottom: 0,
                          borderRadius: 999,
                          background: "linear-gradient(90deg, #38bdf8, #f59e0b)",
                        }}
                      />
                    </div>
                    <span style={{ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                      <span style={{ opacity: 0.7 }}>{formatTemp(lo)}</span>{" "}
                      <strong>{formatTemp(hi)}</strong>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detail Metric Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(9.5rem, 1fr))", gap: "0.65rem" }}>
            <div className="mac-card">
              <div className="mac-sidebar-label" style={{ padding: 0, display: "flex", alignItems: "center", gap: 4 }}>
                <FiDroplet size={12} /> Humidity
              </div>
              <div style={{ fontSize: "1.35rem", fontWeight: 600, marginTop: "0.3rem" }}>
                {forecast.current.relative_humidity_2m}%
              </div>
            </div>
            <div className="mac-card">
              <div className="mac-sidebar-label" style={{ padding: 0, display: "flex", alignItems: "center", gap: 4 }}>
                <FiWind size={12} /> Wind
              </div>
              <div style={{ fontSize: "1.35rem", fontWeight: 600, marginTop: "0.3rem" }}>
                {forecast.current.wind_speed_10m} km/h
              </div>
            </div>
            <div className="mac-card">
              <div className="mac-sidebar-label" style={{ padding: 0, display: "flex", alignItems: "center", gap: 4 }}>
                <FiSun size={12} /> UV Index
              </div>
              <div style={{ fontSize: "1.35rem", fontWeight: 600, marginTop: "0.3rem" }}>
                {forecast.current.uv_index}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MacAppShell>
  );
}

export default WeatherContent;
