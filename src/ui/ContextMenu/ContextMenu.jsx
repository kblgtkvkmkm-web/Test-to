import React, { useState, useEffect, useRef, memo, useCallback } from 'react';
import { useDesktopViewport } from '@/core/providers';

export const ContextMenu = memo(function ContextMenu({ x, y, items, onClose }) {
  const menuRef = useRef(null);
  const openedAtRef = useRef(Date.now());
  const executedRef = useRef(false);
  const { desktopWidth, desktopHeight } = useDesktopViewport();
  const [openSubIndex, setOpenSubIndex] = useState(null);
  const [subFlipLeft, setSubFlipLeft] = useState(false);

  useEffect(() => {
    openedAtRef.current = Date.now();
    executedRef.current = false;
    setOpenSubIndex(null);
  }, [x, y, items]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  useEffect(() => {
    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect();
      const menuW = rect.width;
      const menuH = rect.height;
      const overflowsRight = x + menuW > desktopWidth;
      const overflowsBottom = y + menuH > desktopHeight;
      const leftPos = overflowsRight ? Math.max(8, x - menuW) : Math.max(8, x);
      const topPos = overflowsBottom ? Math.max(32, y - menuH) : Math.max(32, y);

      menuRef.current.style.left = `${Math.round(leftPos)}px`;
      menuRef.current.style.top = `${Math.round(topPos)}px`;
      setSubFlipLeft(leftPos + menuW + 170 > desktopWidth);
    }
  }, [x, y, desktopWidth, desktopHeight, items]);

  const executeLeaf = useCallback((item) => {
    if (!item || item.disabled || executedRef.current) return;
    if (Date.now() - openedAtRef.current < 50) return;
    executedRef.current = true;
    try {
      item.action?.();
    } finally {
      onClose(true);
    }
  }, [onClose]);

  const handleParentActivate = useCallback((item, index, e) => {
    if (e.type === 'pointerup' && e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.type === 'click' && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    if (item.disabled) return;
    if (Array.isArray(item.submenu) && item.submenu.length > 0) {
      setOpenSubIndex((prev) => (prev === index ? null : index));
      return;
    }
    executeLeaf(item);
  }, [executeLeaf]);

  const handleBackdropPointerDown = useCallback((e) => {
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    e.stopPropagation();
    onClose(false);
  }, [onClose]);

  const blockContextMenu = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  return (
    <div
      className="context-menu-backdrop"
      onPointerDown={handleBackdropPointerDown}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
          e.stopPropagation();
          onClose(false);
        }
      }}
      onContextMenu={blockContextMenu}
    >
      <div
        ref={menuRef}
        className="context-menu"
        style={{ left: Math.round(x), top: Math.round(y) }}
        role="menu"
        onPointerDown={(e) => e.stopPropagation()}
        onContextMenu={blockContextMenu}
      >
        {items.map((item, index) => {
          if (item.type === 'divider') {
            return <div key={index} className="context-menu__divider" />;
          }
          const hasSub = Array.isArray(item.submenu) && item.submenu.length > 0;
          const isSubOpen = openSubIndex === index;

          return (
            <div
              key={index}
              role="menuitem"
              aria-disabled={Boolean(item.disabled)}
              className={`context-menu__item${item.disabled ? ' context-menu__item--disabled' : ''}${isSubOpen ? ' context-menu__item--active' : ''}`}
              onMouseEnter={() => {
                if (hasSub) setOpenSubIndex(index);
                else setOpenSubIndex(null);
              }}
              onClick={(e) => handleParentActivate(item, index, e)}
              onContextMenu={blockContextMenu}
            >
              <span className="context-menu__label">
                {item.checked ? `✓ ${item.label}` : item.label}
              </span>
              {item.shortcut && <span className="context-menu__shortcut">{item.shortcut}</span>}
              {hasSub && (
                <svg className="context-menu__arrow" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M6 4l4 4-4 4V4z" />
                </svg>
              )}

              {hasSub && isSubOpen && (
                <div
                  className={`context-menu__submenu${subFlipLeft ? ' context-menu__submenu--left' : ''}`}
                  role="menu"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  onContextMenu={blockContextMenu}
                >
                  {item.submenu.map((subItem, subIdx) =>
                    subItem.type === 'divider' ? (
                      <div key={`sd-${subIdx}`} className="context-menu__divider" />
                    ) : (
                      <div
                        key={subIdx}
                        role="menuitem"
                        aria-disabled={Boolean(subItem.disabled)}
                        className={`context-menu__item${subItem.disabled ? ' context-menu__item--disabled' : ''}`}
                        onClick={(e) => {
                          if (e.button !== 0) return;
                          e.preventDefault();
                          e.stopPropagation();
                          executeLeaf(subItem);
                        }}
                        onContextMenu={blockContextMenu}
                      >
                        <span className="context-menu__label">
                          {subItem.checked ? `✓ ${subItem.label}` : subItem.label}
                        </span>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default ContextMenu;