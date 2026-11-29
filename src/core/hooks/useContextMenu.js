import { useState, useCallback, useMemo, useRef } from 'react';

export const useContextMenu = () => {
  const [contextMenu, setContextMenu] = useState(null);
  const suppressUntilRef = useRef(0);

  const openContextMenu = useCallback((e, items, coords) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    if (Date.now() < suppressUntilRef.current) {
      return;
    }
    const x = coords?.x ?? e?.clientX ?? 0;
    const y = coords?.y ?? e?.clientY ?? 0;
    setContextMenu({
      x,
      y,
      items,
      openedAt: Date.now(),
    });
  }, []);

  const closeContextMenu = useCallback((fromSelection = false) => {
    if (fromSelection) {
      suppressUntilRef.current = Date.now() + 280;
    }
    setContextMenu(null);
  }, []);

  return useMemo(() => ({
    contextMenu,
    openContextMenu,
    closeContextMenu,
  }), [contextMenu, openContextMenu, closeContextMenu]);
};