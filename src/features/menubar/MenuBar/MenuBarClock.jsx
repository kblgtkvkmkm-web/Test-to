import React, { useState, useEffect, memo, useRef } from "react";
import { useSystemPreferences } from "@/core/providers";
import { getLocaleCode } from "@/core/i18n/translations";

export const MenuBarClock = memo(function MenuBarClock() {
  const { languageRegion, menuBarPrefs } = useSystemPreferences();
  const [time, setTime] = useState(new Date());
  const intervalRef = useRef(null);

  const showSeconds = Boolean(menuBarPrefs?.showSeconds);
  const showDayOfWeek = menuBarPrefs?.showDayOfWeek !== false;
  const showAmPm = menuBarPrefs?.showAmPm !== false;

  useEffect(() => {
    setTime(new Date());
    if (showSeconds) {
      intervalRef.current = setInterval(() => setTime(new Date()), 1000);
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }

    const now = new Date();
    const msUntilNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();

    const timeoutId = setTimeout(() => {
      setTime(new Date());
      intervalRef.current = setInterval(() => {
        setTime(new Date());
      }, 10000);
    }, msUntilNextMinute);

    return () => {
      clearTimeout(timeoutId);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [showSeconds]);

  const locale = getLocaleCode(languageRegion?.language, languageRegion?.region);
  const tz = languageRegion?.timezone || undefined;

  let dateString = "";
  let timeString = "";
  try {
    const dateOpts = {
      month: "short",
      day: "numeric",
      timeZone: tz,
    };
    if (showDayOfWeek) dateOpts.weekday = "short";
    dateString = time.toLocaleDateString(locale, dateOpts);

    const timeOpts = {
      hour: "numeric",
      minute: "2-digit",
      hour12: !languageRegion?.use24Hour,
      timeZone: tz,
    };
    if (showSeconds) timeOpts.second = "2-digit";
    timeString = time.toLocaleTimeString(locale, timeOpts);
    if (!languageRegion?.use24Hour && !showAmPm) {
      timeString = timeString.replace(/\s?(AM|PM|am|pm)$/i, "").trim();
    }
  } catch {
    dateString = time.toLocaleDateString("en-US", {
      ...(showDayOfWeek ? { weekday: "short" } : {}),
      month: "short",
      day: "numeric",
    });
    timeString = time.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      ...(showSeconds ? { second: "2-digit" } : {}),
      hour12: true,
    });
  }

  return (
    <>
      <span className="menuBar__date">{dateString}</span>
      <span className="menuBar__time">{timeString}</span>
    </>
  );
});
