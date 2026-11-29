import React, { useState, useContext, useMemo, useCallback, useEffect } from "react";
import { WindowContext } from "@/windows";
import { useSystemPreferences } from "@/core/providers";

const ICLOUD_CALENDARS = [
  { id: "home", name: "Home", color: "#a855f7", checked: true },
  { id: "calendar", name: "Calendar", color: "#f97316", checked: true },
  { id: "work", name: "Work", color: "#0a84ff", checked: true },
];

const OTHER_CALENDARS = [
  { id: "birthdays", name: "Birthdays", color: "#6b7280", checked: true },
  { id: "siri", name: "Siri Suggestions", color: "#eab308", checked: true },
];

const BASE_DAY_NAMES_SHORT = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const BASE_DAY_NAMES_FULL = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 07:00 .. 21:00

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function CalendarContent() {
  const { onClose, onMinimize, onZoom, onTitleMouseDown } = useContext(WindowContext);
  const { languageRegion } = useSystemPreferences();

  const today = useMemo(() => new Date(), []);
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [view, setView] = useState("Month");
  const [searchQuery, setSearchQuery] = useState("");

  const [calendars, setCalendars] = useState(() => {
    const saved = safeReadJson("calendar-lists", null);
    if (saved && Array.isArray(saved.icloud) && Array.isArray(saved.other)) {
      return saved;
    }
    return {
      icloud: ICLOUD_CALENDARS,
      other: OTHER_CALENDARS,
    };
  });

  const [events, setEvents] = useState(() => safeReadJson("calendar-events", {}));

  useEffect(() => {
    try {
      localStorage.setItem("calendar-events", JSON.stringify(events));
    } catch {
      // ignore storage quota errors
    }
  }, [events]);

  useEffect(() => {
    try {
      localStorage.setItem("calendar-lists", JSON.stringify(calendars));
    } catch {
      // ignore storage quota errors
    }
  }, [calendars]);

  const allCalendars = useMemo(
    () => [...(calendars.icloud || []), ...(calendars.other || [])],
    [calendars]
  );

  const calendarMap = useMemo(() => {
    const map = {};
    allCalendars.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [allCalendars]);

  const firstDayOffset = useMemo(() => {
    const first = languageRegion?.firstDayOfWeek || "Sunday";
    if (first === "Monday") return 1;
    if (first === "Saturday") return 6;
    return 0;
  }, [languageRegion?.firstDayOfWeek]);

  const dayNamesShort = useMemo(
    () => Array.from({ length: 7 }, (_, i) => BASE_DAY_NAMES_SHORT[(i + firstDayOffset) % 7]),
    [firstDayOffset]
  );

  const dayNamesFull = useMemo(
    () => Array.from({ length: 7 }, (_, i) => BASE_DAY_NAMES_FULL[(i + firstDayOffset) % 7]),
    [firstDayOffset]
  );

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const formatDateKey = useCallback((date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
      date.getDate()
    ).padStart(2, "0")}`;
  }, []);

  const formatMonthYear = useCallback((date) => {
    return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }, []);

  const formatHourLabel = useCallback(
    (hour) => {
      if (languageRegion?.use24Hour) {
        return `${String(hour).padStart(2, "0")}:00`;
      }
      const period = hour >= 12 ? "PM" : "AM";
      const h12 = hour % 12 || 12;
      return `${h12} ${period}`;
    },
    [languageRegion?.use24Hour]
  );

  const isEventVisible = useCallback(
    (evt) => {
      if (!evt.calendarId) return true;
      const cal = calendarMap[evt.calendarId];
      return cal ? cal.checked !== false : true;
    },
    [calendarMap]
  );

  const getEventsForDate = useCallback(
    (date) => {
      if (!date) return [];
      const key = formatDateKey(date);
      return (events[key] || []).filter(isEventVisible);
    },
    [events, formatDateKey, isEventVisible]
  );

  const getEventCount = useCallback(
    (date) => getEventsForDate(date).length,
    [getEventsForDate]
  );

  const daysInMonth = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const days = [];

    const startDay = (firstDay.getDay() - firstDayOffset + 7) % 7;

    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = startDay - 1; i >= 0; i--) {
      days.push({
        date: new Date(currentYear, currentMonth - 1, prevMonthLastDay - i),
        isCurrentMonth: false,
      });
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push({
        date: new Date(currentYear, currentMonth, day),
        isCurrentMonth: true,
      });
    }

    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: new Date(currentYear, currentMonth + 1, i),
        isCurrentMonth: false,
      });
    }

    return days;
  }, [currentYear, currentMonth, firstDayOffset]);

  const miniCalendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const days = [];

    const startDay = (firstDay.getDay() - firstDayOffset + 7) % 7;
    for (let i = 0; i < startDay; i++) {
      days.push(null);
    }
    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push(new Date(currentYear, currentMonth, day));
    }
    return days;
  }, [currentYear, currentMonth, firstDayOffset]);

  const weekDates = useMemo(() => {
    const diff = (currentDate.getDay() - firstDayOffset + 7) % 7;
    const start = new Date(currentYear, currentMonth, currentDate.getDate() - diff);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [currentDate, currentYear, currentMonth, firstDayOffset]);

  const yearMonths = useMemo(() => {
    return Array.from({ length: 12 }, (_, mIdx) => {
      const firstDay = new Date(currentYear, mIdx, 1);
      const lastDay = new Date(currentYear, mIdx + 1, 0);
      const startDay = (firstDay.getDay() - firstDayOffset + 7) % 7;
      const cells = [];
      for (let i = 0; i < startDay; i++) cells.push(null);
      for (let d = 1; d <= lastDay.getDate(); d++) {
        cells.push(new Date(currentYear, mIdx, d));
      }
      return { monthIndex: mIdx, name: MONTH_NAMES[mIdx], cells };
    });
  }, [currentYear, firstDayOffset]);

  const isToday = useCallback(
    (date) => {
      if (!date) return false;
      return (
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
      );
    },
    [today]
  );

  const isSelected = useCallback(
    (date) => {
      if (!date) return false;
      return (
        date.getDate() === selectedDate.getDate() &&
        date.getMonth() === selectedDate.getMonth() &&
        date.getFullYear() === selectedDate.getFullYear()
      );
    },
    [selectedDate]
  );

  // Navigation
  const prevMonth = useCallback(() => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  }, [currentYear, currentMonth]);

  const nextMonth = useCallback(() => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  }, [currentYear, currentMonth]);

  const navigatePrev = useCallback(() => {
    if (view === "Day") {
      const next = new Date(currentYear, currentMonth, currentDate.getDate() - 1);
      setCurrentDate(next);
      setSelectedDate(next);
    } else if (view === "Week") {
      const next = new Date(currentYear, currentMonth, currentDate.getDate() - 7);
      setCurrentDate(next);
      setSelectedDate(next);
    } else if (view === "Year") {
      setCurrentDate(new Date(currentYear - 1, currentMonth, 1));
    } else {
      prevMonth();
    }
  }, [view, currentYear, currentMonth, currentDate, prevMonth]);

  const navigateNext = useCallback(() => {
    if (view === "Day") {
      const next = new Date(currentYear, currentMonth, currentDate.getDate() + 1);
      setCurrentDate(next);
      setSelectedDate(next);
    } else if (view === "Week") {
      const next = new Date(currentYear, currentMonth, currentDate.getDate() + 7);
      setCurrentDate(next);
      setSelectedDate(next);
    } else if (view === "Year") {
      setCurrentDate(new Date(currentYear + 1, currentMonth, 1));
    } else {
      nextMonth();
    }
  }, [view, currentYear, currentMonth, currentDate, nextMonth]);

  const goToToday = useCallback(() => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(now);
  }, []);

  const headerTitle = useMemo(() => {
    if (view === "Year") return String(currentYear);
    if (view === "Day") {
      return currentDate.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    }
    if (view === "Week") {
      const first = weekDates[0];
      const last = weekDates[6];
      if (first.getMonth() === last.getMonth()) {
        return `${MONTH_NAMES[first.getMonth()]} ${first.getDate()}–${last.getDate()}, ${first.getFullYear()}`;
      }
      return `${first.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${last.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
    }
    return formatMonthYear(currentDate);
  }, [view, currentYear, currentDate, weekDates, formatMonthYear]);

  const toggleCalendar = useCallback((calendarId) => {
    setCalendars((prev) => {
      const newCalendars = { ...prev };
      ["icloud", "other"].forEach((section) => {
        newCalendars[section] = newCalendars[section].map((cal) =>
          cal.id === calendarId ? { ...cal, checked: !cal.checked } : cal
        );
      });
      return newCalendars;
    });
  }, []);

  // Event creation & inspection popup
  const [showEventInput, setShowEventInput] = useState(false);
  const [newEventText, setNewEventText] = useState("");
  const [newEventCalendarId, setNewEventCalendarId] = useState("home");
  const [newEventTime, setNewEventTime] = useState("");
  const [eventForDate, setEventForDate] = useState(null);

  const openEventPopup = useCallback((date, presetHour = null) => {
    setSelectedDate(date);
    setCurrentDate(date);
    setEventForDate(date);
    setNewEventText("");
    setNewEventTime(
      presetHour !== null ? `${String(presetHour).padStart(2, "0")}:00` : ""
    );
    setShowEventInput(true);
  }, []);

  const addEvent = useCallback(() => {
    if (!newEventText.trim() || !eventForDate) return;
    const key = formatDateKey(eventForDate);
    const hasTime = Boolean(newEventTime.trim());
    const newEvent = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      text: newEventText.trim(),
      calendarId: newEventCalendarId || "home",
      time: hasTime ? newEventTime : "",
      allDay: !hasTime,
      createdAt: new Date().toISOString(),
    };
    setEvents((prev) => ({
      ...prev,
      [key]: [...(prev[key] || []), newEvent],
    }));
    setNewEventText("");
    setNewEventTime("");
  }, [newEventText, newEventCalendarId, newEventTime, eventForDate, formatDateKey]);

  const deleteEvent = useCallback(
    (eventId, date) => {
      const key = formatDateKey(date);
      setEvents((prev) => ({
        ...prev,
        [key]: (prev[key] || []).filter((e) => e.id !== eventId),
      }));
    },
    [formatDateKey]
  );

  // Search events across all dates
  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    const results = [];
    Object.entries(events).forEach(([dateKey, evts]) => {
      (evts || []).forEach((evt) => {
        if (isEventVisible(evt) && evt.text.toLowerCase().includes(query)) {
          results.push({ ...evt, dateKey });
        }
      });
    });
    return results.sort((a, b) => a.dateKey.localeCompare(b.dateKey)).slice(0, 15);
  }, [events, searchQuery, isEventVisible]);

  const jumpToSearchResult = useCallback((res) => {
    const [y, m, d] = res.dateKey.split("-").map(Number);
    const target = new Date(y, (m || 1) - 1, d || 1);
    setCurrentDate(target);
    setSelectedDate(target);
    setEventForDate(target);
    setShowEventInput(true);
    setSearchQuery("");
  }, []);

  const popupDateEvents = useMemo(
    () => (eventForDate ? getEventsForDate(eventForDate) : []),
    [eventForDate, getEventsForDate]
  );

  const selectedDayEvents = useMemo(
    () => getEventsForDate(selectedDate),
    [selectedDate, getEventsForDate]
  );

  return (
    <div className="calendar">
      {/* ── Title Bar ── */}
      <div
        className="calendar-titlebar"
        onMouseDown={(e) =>
          !e.target.closest(".calendar-traffic-light, button, input") && onTitleMouseDown(e)
        }
        onTouchStart={(e) =>
          !e.target.closest(".calendar-traffic-light, button, input") && onTitleMouseDown(e)
        }
      >
        <div className="calendar-traffic-lights">
          <button
            className="calendar-traffic-light calendar-traffic-light--close"
            onClick={onClose}
            aria-label="Close"
          />
          <button
            className="calendar-traffic-light calendar-traffic-light--minimize"
            onClick={onMinimize}
            aria-label="Minimize"
          />
          <button
            className="calendar-traffic-light calendar-traffic-light--zoom"
            onClick={onZoom}
            aria-label="Zoom"
          />
        </div>

        <div className="calendar-toolbar">
          <button className="calendar-toolbar-btn" onClick={goToToday}>
            Today
          </button>
          <div className="calendar-view-switcher">
            {["Day", "Week", "Month", "Year"].map((v) => (
              <button
                key={v}
                className={`calendar-view-btn ${view === v ? "active" : ""}`}
                onClick={() => setView(v)}
              >
                {v}
              </button>
            ))}
          </div>

          <div className="calendar-search-wrap">
            <div className="calendar-search">
              <svg className="calendar-search-icon" viewBox="0 0 16 16" fill="currentColor">
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z" />
              </svg>
              <input
                type="text"
                className="calendar-search-input"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {searchQuery.trim() && (
              <div className="calendar-search-results">
                {filteredEvents.length === 0 ? (
                  <div className="calendar-search-empty">No matching events</div>
                ) : (
                  filteredEvents.map((res) => {
                    const calColor = calendarMap[res.calendarId]?.color || "#0a84ff";
                    return (
                      <button
                        key={res.id}
                        type="button"
                        className="calendar-search-result-item"
                        onClick={() => jumpToSearchResult(res)}
                      >
                        <span
                          className="calendar-event-indicator"
                          style={{ background: calColor }}
                        />
                        <span className="calendar-search-result-text">{res.text}</span>
                        <span className="calendar-search-result-date">{res.dateKey}</span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="calendar-body">
        {/* Sidebar */}
        <div className="calendar-sidebar">
          <button
            className="calendar-create-btn"
            onClick={() => openEventPopup(selectedDate)}
            title="New Event"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0a1 1 0 0 1 1 1v6h6a1 1 0 0 1 0 2H9v6a1 1 0 0 1-2 0V9H1a1 1 0 0 1 0-2h6V1a1 1 0 0 1 1-1z" />
            </svg>
            <span style={{ marginLeft: 6 }}>New Event</span>
          </button>

          <div className="calendar-section">
            <span className="calendar-section-title">iCloud</span>
            {calendars.icloud.map((cal) => (
              <label key={cal.id} className="calendar-list-item">
                <input
                  type="checkbox"
                  checked={cal.checked}
                  onChange={() => toggleCalendar(cal.id)}
                  style={{ accentColor: cal.color }}
                />
                <span className="calendar-list-color" style={{ backgroundColor: cal.color }} />
                <span className="calendar-list-name">{cal.name}</span>
              </label>
            ))}
          </div>

          <div className="calendar-section">
            <span className="calendar-section-title">Other</span>
            {calendars.other.map((cal) => (
              <label key={cal.id} className="calendar-list-item">
                <input
                  type="checkbox"
                  checked={cal.checked}
                  onChange={() => toggleCalendar(cal.id)}
                  style={{ accentColor: cal.color }}
                />
                <span className="calendar-list-color" style={{ backgroundColor: cal.color }} />
                <span className="calendar-list-name">{cal.name}</span>
              </label>
            ))}
          </div>

          {/* Mini Calendar */}
          <div className="calendar-mini-wrapper">
            <div className="calendar-mini-header">
              <button className="calendar-mini-nav" onClick={prevMonth} aria-label="Previous Month">
                ‹
              </button>
              <span className="calendar-mini-title">
                {MONTH_NAMES[currentMonth]} {currentYear}
              </span>
              <button className="calendar-mini-nav" onClick={nextMonth} aria-label="Next Month">
                ›
              </button>
            </div>
            <div className="calendar-mini-grid">
              {dayNamesShort.map((day) => (
                <div key={day} className="calendar-mini-day-name">
                  {day}
                </div>
              ))}
              {miniCalendarDays.map((date, index) => {
                const hasEvents = date && getEventCount(date) > 0;
                return (
                  <div
                    key={index}
                    className={`calendar-mini-day ${!date ? "empty" : ""} ${
                      isToday(date) ? "today" : ""
                    } ${isSelected(date) ? "selected" : ""}`}
                    onClick={() => date && openEventPopup(date)}
                  >
                    <span className="calendar-mini-day-num">{date?.getDate()}</span>
                    {hasEvents && <span className="calendar-mini-dot" />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Calendar Area */}
        <div className="calendar-main">
          <div className="calendar-main-header">
            <h1 className="calendar-main-title">{headerTitle}</h1>
            <div className="calendar-main-nav">
              <button className="calendar-nav-btn" onClick={navigatePrev} aria-label="Previous">
                ‹
              </button>
              <button className="calendar-today-btn" onClick={goToToday}>
                Today
              </button>
              <button className="calendar-nav-btn" onClick={navigateNext} aria-label="Next">
                ›
              </button>
            </div>
          </div>

          {/* MONTH VIEW */}
          {view === "Month" && (
            <>
              <div className="calendar-weekdays">
                {dayNamesFull.map((day, index) => (
                  <div key={day} className="calendar-weekday">
                    <span className="calendar-weekday-name">{dayNamesShort[index]}</span>
                    <span className="calendar-weekday-full">{day}</span>
                  </div>
                ))}
              </div>
              <div className="calendar-grid">
                {daysInMonth.map((item, index) => {
                  const date = item.date;
                  const dayEvents = getEventsForDate(date);
                  const eventCount = dayEvents.length;

                  return (
                    <div
                      key={index}
                      className={`calendar-day ${!item.isCurrentMonth ? "other-month" : ""} ${
                        isToday(date) ? "today" : ""
                      } ${isSelected(date) ? "selected" : ""}`}
                      onClick={() => openEventPopup(date)}
                    >
                      <span className="calendar-day-num">{date.getDate()}</span>
                      {eventCount > 0 && (
                        <div className="calendar-day-events">
                          {dayEvents.slice(0, 3).map((evt) => {
                            const calColor = calendarMap[evt.calendarId]?.color || "#0a84ff";
                            return (
                              <div key={evt.id} className="calendar-day-event">
                                <span
                                  className="calendar-event-indicator"
                                  style={{ background: calColor }}
                                />
                                <span className="calendar-event-title">
                                  {evt.time ? `${evt.time} ` : ""}
                                  {evt.text}
                                </span>
                              </div>
                            );
                          })}
                          {eventCount > 3 && (
                            <div className="calendar-day-more">+{eventCount - 3} more</div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* WEEK VIEW */}
          {view === "Week" && (
            <div className="calendar-week-view">
              <div className="calendar-week-header-row">
                <div className="calendar-time-gutter" />
                {weekDates.map((d, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`calendar-week-day-col${isToday(d) ? " today" : ""}${
                      isSelected(d) ? " selected" : ""
                    }`}
                    onClick={() => openEventPopup(d)}
                  >
                    <span className="calendar-weekday-name">{dayNamesShort[idx]}</span>
                    <span className="calendar-week-day-num">{d.getDate()}</span>
                  </button>
                ))}
              </div>

              <div className="calendar-week-allday-row">
                <div className="calendar-time-gutter calendar-time-label">All Day</div>
                {weekDates.map((d, idx) => {
                  const allDayEvts = getEventsForDate(d).filter((e) => !e.time);
                  return (
                    <div
                      key={idx}
                      className="calendar-week-allday-cell"
                      onClick={() => openEventPopup(d)}
                    >
                      {allDayEvts.map((evt) => (
                        <div key={evt.id} className="calendar-day-event">
                          <span
                            className="calendar-event-indicator"
                            style={{ background: calendarMap[evt.calendarId]?.color || "#0a84ff" }}
                          />
                          <span className="calendar-event-title">{evt.text}</span>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>

              <div className="calendar-week-hours">
                {HOURS.map((hour) => (
                  <div key={hour} className="calendar-hour-row">
                    <div className="calendar-time-gutter calendar-time-label">
                      {formatHourLabel(hour)}
                    </div>
                    {weekDates.map((d, idx) => {
                      const slotEvts = getEventsForDate(d).filter((e) => {
                        if (!e.time) return false;
                        return parseInt(e.time.split(":")[0], 10) === hour;
                      });
                      return (
                        <div
                          key={idx}
                          className="calendar-hour-cell"
                          onClick={() => openEventPopup(d, hour)}
                        >
                          {slotEvts.map((evt) => (
                            <div key={evt.id} className="calendar-day-event">
                              <span
                                className="calendar-event-indicator"
                                style={{
                                  background: calendarMap[evt.calendarId]?.color || "#0a84ff",
                                }}
                              />
                              <span className="calendar-event-title">
                                {evt.time} {evt.text}
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DAY VIEW */}
          {view === "Day" && (
            <div className="calendar-day-view">
              <div className="calendar-day-timeline">
                <div className="calendar-week-allday-row" style={{ gridTemplateColumns: "72px 1fr" }}>
                  <div className="calendar-time-gutter calendar-time-label">All Day</div>
                  <div
                    className="calendar-week-allday-cell"
                    onClick={() => openEventPopup(selectedDate)}
                  >
                    {selectedDayEvents
                      .filter((e) => !e.time)
                      .map((evt) => (
                        <div key={evt.id} className="calendar-day-event">
                          <span
                            className="calendar-event-indicator"
                            style={{ background: calendarMap[evt.calendarId]?.color || "#0a84ff" }}
                          />
                          <span className="calendar-event-title">{evt.text}</span>
                        </div>
                      ))}
                  </div>
                </div>
                <div className="calendar-week-hours">
                  {HOURS.map((hour) => {
                    const slotEvts = selectedDayEvents.filter(
                      (e) => e.time && parseInt(e.time.split(":")[0], 10) === hour
                    );
                    return (
                      <div
                        key={hour}
                        className="calendar-hour-row"
                        style={{ gridTemplateColumns: "72px 1fr" }}
                      >
                        <div className="calendar-time-gutter calendar-time-label">
                          {formatHourLabel(hour)}
                        </div>
                        <div
                          className="calendar-hour-cell"
                          onClick={() => openEventPopup(selectedDate, hour)}
                        >
                          {slotEvts.map((evt) => (
                            <div key={evt.id} className="calendar-day-event">
                              <span
                                className="calendar-event-indicator"
                                style={{
                                  background: calendarMap[evt.calendarId]?.color || "#0a84ff",
                                }}
                              />
                              <span className="calendar-event-title">
                                {evt.time} {evt.text}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="calendar-day-agenda">
                <div className="calendar-day-agenda-head">
                  <strong>
                    {selectedDate.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </strong>
                  <button
                    type="button"
                    className="calendar-toolbar-btn"
                    onClick={() => openEventPopup(selectedDate)}
                  >
                    + Add
                  </button>
                </div>
                {selectedDayEvents.length === 0 ? (
                  <p className="calendar-agenda-empty">No events scheduled for this day.</p>
                ) : (
                  <div className="calendar-agenda-list">
                    {selectedDayEvents.map((evt) => (
                      <div key={evt.id} className="calendar-agenda-item">
                        <span
                          className="calendar-event-indicator"
                          style={{ background: calendarMap[evt.calendarId]?.color || "#0a84ff" }}
                        />
                        <div className="calendar-agenda-info">
                          <div className="calendar-agenda-name">{evt.text}</div>
                          <div className="calendar-agenda-meta">
                            {evt.time || "All Day"} • {calendarMap[evt.calendarId]?.name || "Home"}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="calendar-popup-del"
                          onClick={() => deleteEvent(evt.id, selectedDate)}
                          title="Delete Event"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* YEAR VIEW */}
          {view === "Year" && (
            <div className="calendar-year-grid">
              {yearMonths.map((m) => (
                <div key={m.monthIndex} className="calendar-year-month">
                  <button
                    type="button"
                    className="calendar-year-month-title"
                    onClick={() => {
                      setCurrentDate(new Date(currentYear, m.monthIndex, 1));
                      setView("Month");
                    }}
                  >
                    {m.name}
                  </button>
                  <div className="calendar-mini-grid">
                    {dayNamesShort.map((d) => (
                      <div key={d} className="calendar-mini-day-name">
                        {d[0]}
                      </div>
                    ))}
                    {m.cells.map((date, idx) => {
                      const hasEvts = date && getEventCount(date) > 0;
                      return (
                        <div
                          key={idx}
                          className={`calendar-mini-day ${!date ? "empty" : ""} ${
                            isToday(date) ? "today" : ""
                          } ${isSelected(date) ? "selected" : ""}`}
                          onClick={() => {
                            if (!date) return;
                            setCurrentDate(date);
                            setSelectedDate(date);
                            setView("Day");
                          }}
                        >
                          <span className="calendar-mini-day-num">{date?.getDate()}</span>
                          {hasEvts && <span className="calendar-mini-dot" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Event Inspector & Input Popup */}
          {showEventInput && eventForDate && (
            <div className="calendar-event-popup">
              <div className="calendar-event-popup-header">
                <span className="calendar-popup-title">
                  {eventForDate.toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <button
                  className="calendar-popup-close"
                  onClick={() => setShowEventInput(false)}
                  aria-label="Close popup"
                >
                  ×
                </button>
              </div>

              {popupDateEvents.length > 0 && (
                <div className="calendar-popup-events">
                  {popupDateEvents.map((evt) => (
                    <div key={evt.id} className="calendar-popup-event-row">
                      <span
                        className="calendar-event-indicator"
                        style={{ background: calendarMap[evt.calendarId]?.color || "#0a84ff" }}
                      />
                      <span className="calendar-popup-event-text">
                        {evt.time ? `${evt.time} ` : ""}
                        {evt.text}
                      </span>
                      <button
                        type="button"
                        className="calendar-popup-del"
                        onClick={() => deleteEvent(evt.id, eventForDate)}
                        title="Delete Event"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <input
                type="text"
                className="calendar-popup-input"
                placeholder="New event title..."
                value={newEventText}
                onChange={(e) => setNewEventText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addEvent()}
              />

              <div className="calendar-popup-options">
                <select
                  className="calendar-popup-select"
                  value={newEventCalendarId}
                  onChange={(e) => setNewEventCalendarId(e.target.value)}
                >
                  {allCalendars.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="time"
                  className="calendar-popup-time"
                  value={newEventTime}
                  onChange={(e) => setNewEventTime(e.target.value)}
                  title="Optional time (leave empty for All Day)"
                />
              </div>

              <button className="calendar-popup-add" onClick={addEvent}>
                Add Event
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
