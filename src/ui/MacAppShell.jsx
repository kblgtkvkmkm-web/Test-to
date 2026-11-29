import React, { useContext, memo } from "react";
import { WindowContext } from "@/windows";
import "./MacAppShell.scss";

export const MacAppShell = memo(function MacAppShell({
  title,
  toolbar,
  children,
  className = "",
  noPadding = false,
}) {
  const { onClose, onMinimize, onZoom, onTitleMouseDown } = useContext(WindowContext);

  return (
    <div className={`mac-app-shell ${className}`}>
      <div
        className="mac-app-shell__titlebar"
        onMouseDown={(e) => {
          if (!e.target.closest("button, input, select, textarea, a")) {
            onTitleMouseDown?.(e);
          }
        }}
        onTouchStart={(e) => {
          if (!e.target.closest("button, input, select, textarea, a")) {
            onTitleMouseDown?.(e);
          }
        }}
        onDoubleClick={(e) => {
          if (!e.target.closest("button, input, select, textarea, a")) {
            onZoom?.();
          }
        }}
      >
        <div className="mac-app-shell__lights">
          <button
            type="button"
            className="mac-app-shell__light mac-app-shell__light--close"
            onClick={onClose}
            aria-label="Close window"
            title="Close"
          />
          <button
            type="button"
            className="mac-app-shell__light mac-app-shell__light--minimize"
            onClick={onMinimize}
            aria-label="Minimize window"
            title="Minimize"
          />
          <button
            type="button"
            className="mac-app-shell__light mac-app-shell__light--zoom"
            onClick={onZoom}
            aria-label="Zoom window"
            title="Zoom"
          />
        </div>

        <div className="mac-app-shell__title">{title}</div>

        {toolbar && <div className="mac-app-shell__toolbar">{toolbar}</div>}
      </div>

      <div className={`mac-app-shell__body${noPadding ? " is-flush" : ""}`}>
        {children}
      </div>
    </div>
  );
});
