import React, { useState, useEffect, useRef } from "react";
import { FiClock } from "react-icons/fi";
import { MacAppShell } from "@/ui";
import { useSystemPreferences } from "@/core/providers";
import { soundEngine } from "@/core/audio/soundEngine";
import "./MacApps.scss";

const WORLD_ZONES = [
  { id: "local", city: "Local Time", tz: undefined },
  { id: "cupertino", city: "Cupertino", tz: "America/Los_Angeles" },
  { id: "newyork", city: "New York", tz: "America/New_York" },
  { id: "london", city: "London", tz: "Europe/London" },
  { id: "tokyo", city: "Tokyo", tz: "Asia/Tokyo" },
  { id: "cairo", city: "Cairo", tz: "Africa/Cairo" },
];

function formatStopwatch(ms) {
  const totalSec = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const secs = String(totalSec % 60).padStart(2, "0");
  const cs = String(Math.floor((ms % 1000) / 10)).padStart(2, "0");
  return `${mins}:${secs}.${cs}`;
}

function formatCountdown(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export function ClockContent() {
  const { pushNotification } = useSystemPreferences();
  const [tab, setTab] = useState("world");
  const [now, setNow] = useState(() => new Date());

  // Stopwatch
  const [swRunning, setSwRunning] = useState(false);
  const [swElapsed, setSwElapsed] = useState(0);
  const [laps, setLaps] = useState([]);
  const swStartRef = useRef(0);

  // Timer
  const [timerInputMin, setTimerInputMin] = useState(3);
  const [timerRemaining, setTimerRemaining] = useState(180);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerDoneRef = useRef(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!swRunning) return;
    swStartRef.current = performance.now() - swElapsed;
    let rafId = 0;
    const tick = () => {
      setSwElapsed(performance.now() - swStartRef.current);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [swRunning]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (!timerDoneRef.current) {
            timerDoneRef.current = true;
            soundEngine.playAlarm();
            pushNotification({
              app: "Clock",
              title: "Timer Complete",
              body: "Your countdown timer has finished.",
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, pushNotification]);

  const startPresetTimer = (minutes) => {
    const clamped = Math.max(1, Math.min(180, Number(minutes) || 1));
    setTimerInputMin(clamped);
    setTimerRemaining(clamped * 60);
    setTimerRunning(false);
    timerDoneRef.current = false;
    soundEngine.playClick();
  };

  return (
    <MacAppShell
      title="Clock"
      toolbar={
        <div className="mac-segmented">
          <button
            type="button"
            className={tab === "world" ? "is-active" : ""}
            onClick={() => setTab("world")}
          >
            World Clock
          </button>
          <button
            type="button"
            className={tab === "stopwatch" ? "is-active" : ""}
            onClick={() => setTab("stopwatch")}
          >
            Stopwatch
          </button>
          <button
            type="button"
            className={tab === "timer" ? "is-active" : ""}
            onClick={() => setTab("timer")}
          >
            Timer
          </button>
        </div>
      }
    >
      {tab === "world" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(12.5rem, 1fr))", gap: "0.75rem" }}>
          {WORLD_ZONES.map((z) => {
            const timeStr = now.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              timeZone: z.tz,
            });
            const dateStr = now.toLocaleDateString([], {
              weekday: "short",
              month: "short",
              day: "numeric",
              timeZone: z.tz,
            });
            const zonedParts = new Date(
              now.toLocaleString("en-US", { timeZone: z.tz })
            );
            const h = zonedParts.getHours() % 12;
            const m = zonedParts.getMinutes();
            const isNight = zonedParts.getHours() < 6 || zonedParts.getHours() >= 19;
            const hDeg = (h + m / 60) * 30;
            const mDeg = m * 6;
            return (
              <div key={z.id} className="mac-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.65rem" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "0.74rem", opacity: 0.7 }}>{dateStr}</div>
                  <div style={{ fontSize: "1rem", fontWeight: 700, marginTop: "0.15rem" }}>{z.city}</div>
                  <div
                    style={{
                      fontSize: "1.35rem",
                      fontWeight: 600,
                      marginTop: "0.35rem",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {timeStr}
                  </div>
                </div>
                <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true" style={{ flexShrink: 0 }}>
                  <circle
                    cx="23"
                    cy="23"
                    r="21"
                    fill={isNight ? "#1c1c24" : "#f5f5f7"}
                    stroke="rgba(128,128,128,0.28)"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="23"
                    y1="23"
                    x2={23 + 11 * Math.sin((hDeg * Math.PI) / 180)}
                    y2={23 - 11 * Math.cos((hDeg * Math.PI) / 180)}
                    stroke={isNight ? "#f5f5f7" : "#1d1d1f"}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="23"
                    y1="23"
                    x2={23 + 16 * Math.sin((mDeg * Math.PI) / 180)}
                    y2={23 - 16 * Math.cos((mDeg * Math.PI) / 180)}
                    stroke={isNight ? "#f5f5f7" : "#1d1d1f"}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle cx="23" cy="23" r="2" fill="#ff9f0a" />
                </svg>
              </div>
            );
          })}
        </div>
      )}

      {tab === "stopwatch" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              fontSize: "3.2rem",
              fontWeight: 300,
              fontVariantNumeric: "tabular-nums",
              letterSpacing: "-0.02em",
              marginTop: "0.75rem",
            }}
          >
            {formatStopwatch(swElapsed)}
          </div>

          <div style={{ display: "flex", gap: "0.65rem" }}>
            <button
              type="button"
              className="mac-btn mac-btn--primary"
              onClick={() => {
                soundEngine.playClick();
                setSwRunning((r) => !r);
              }}
            >
              {swRunning ? "Pause" : "Start"}
            </button>
            <button
              type="button"
              className="mac-btn"
              disabled={!swRunning && swElapsed === 0}
              onClick={() => {
                soundEngine.playClick();
                if (swRunning) {
                  setLaps((prev) => [formatStopwatch(swElapsed), ...prev]);
                } else {
                  setSwElapsed(0);
                  setLaps([]);
                }
              }}
            >
              {swRunning ? "Lap" : "Reset"}
            </button>
          </div>

          {laps.length > 0 && (
            <div className="mac-card" style={{ width: "100%", maxWidth: "24rem" }}>
              <div className="mac-sidebar-label" style={{ paddingLeft: 0 }}>Laps</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", maxHeight: "10rem", overflowY: "auto" }}>
                {laps.map((lap, idx) => (
                  <div
                    key={`${lap}-${idx}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.84rem",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    <span>Lap {laps.length - idx}</span>
                    <strong>{lap}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "timer" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              fontSize: "3.4rem",
              fontWeight: 300,
              fontVariantNumeric: "tabular-nums",
              marginTop: "0.5rem",
            }}
          >
            {formatCountdown(timerRemaining)}
          </div>

          <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", justifyContent: "center" }}>
            {[1, 3, 5, 10].map((m) => (
              <button
                key={m}
                type="button"
                className="mac-btn"
                onClick={() => startPresetTimer(m)}
              >
                {m}m
              </button>
            ))}
            <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
              <input
                type="number"
                min={1}
                max={180}
                className="mac-input"
                style={{ width: "4.5rem", padding: "0.35rem 0.5rem" }}
                value={timerInputMin}
                onChange={(e) => startPresetTimer(e.target.value)}
              />
              <span style={{ fontSize: "0.78rem", opacity: 0.75 }}>min</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.65rem" }}>
            <button
              type="button"
              className="mac-btn mac-btn--primary"
              onClick={() => {
                if (timerRemaining === 0) {
                  setTimerRemaining(timerInputMin * 60);
                }
                timerDoneRef.current = false;
                soundEngine.playClick();
                setTimerRunning((r) => !r);
              }}
            >
              {timerRunning ? "Pause" : "Start Timer"}
            </button>
            <button
              type="button"
              className="mac-btn"
              onClick={() => {
                setTimerRunning(false);
                timerDoneRef.current = false;
                setTimerRemaining(timerInputMin * 60);
                soundEngine.playClick();
              }}
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </MacAppShell>
  );
}

export default ClockContent;
