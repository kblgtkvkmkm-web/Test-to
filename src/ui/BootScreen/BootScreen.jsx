import React, { useEffect, useState, useRef } from "react";
import AppleLogo from "@/assets/icons/preloader/Apple_Logo_Test.svg";

export default function BootScreen({ onComplete }) {
  const [showLogo, setShowLogo] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [progress, setProgress] = useState(0);
  const completedRef = useRef(false);

  useEffect(() => {
    const finishBoot = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      setProgress(100);
      setFadingOut(true);
      setTimeout(() => onComplete?.(), 360);
    };

    const logoTimer = setTimeout(() => setShowLogo(true), 120);
    const progressTimer = setTimeout(() => setShowProgress(true), 420);

    const startTime = performance.now();
    const progressInterval = setInterval(() => {
      const elapsed = performance.now() - startTime;
      let newProgress = 0;

      if (elapsed < 700) {
        newProgress = Math.min(28, (elapsed / 700) * 28);
      } else if (elapsed < 1900) {
        const t = (elapsed - 700) / 1200;
        newProgress = 28 + Math.min(54, t * 54);
        if (newProgress > 44 && newProgress < 46) newProgress = 44.5;
        if (newProgress > 68 && newProgress < 70) newProgress = 69;
      } else if (elapsed < 2500) {
        const t = (elapsed - 1900) / 600;
        newProgress = 82 + Math.min(13, t * 13);
      } else {
        newProgress = 95 + Math.min(5, ((elapsed - 2500) / 350) * 5);
      }

      newProgress = Math.min(100, Math.floor(newProgress * 10) / 10);

      if (newProgress >= 100) {
        clearInterval(progressInterval);
        setTimeout(finishBoot, 160);
      } else {
        setProgress(newProgress);
      }
    }, 45);

    const safetyTimer = setTimeout(() => {
      clearInterval(progressInterval);
      finishBoot();
    }, 3800);

    return () => {
      clearTimeout(logoTimer);
      clearTimeout(progressTimer);
      clearTimeout(safetyTimer);
      clearInterval(progressInterval);
    };
  }, [onComplete]);

  return (
    <div className={`boot-screen${fadingOut ? " boot-screen--fade-out" : ""}`}>
      <div className="boot-bg" />

      <div className="boot-container">
        <div className={`boot-logo ${showLogo ? "boot-logo--show" : ""}`}>
          <img
            src={AppleLogo}
            alt="Apple Logo"
            className="apple-logo"
            draggable={false}
            fetchPriority="high"
            decoding="async"
          />
        </div>

        {showProgress && (
          <div className="boot-progress">
            <div className="boot-progress-bar" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}