import React, { useState, useEffect, useContext, memo, useCallback, useMemo, useRef } from "react";
import { AssetIcon, AppGlyph, ContextMenu } from "@/ui";
import { APPS } from "@/core/constants/apps";
import { useSystemPreferences, useWindowManager, useTheme } from "@/core/providers";
import { SidebarIcon } from "./SidebarIcon";
import { WindowContext } from "@/windows";
import { useContextMenu } from "@/core/hooks/useContextMenu";
import { soundEngine } from "@/core/audio/soundEngine";
import { readBrowserFileToEntry } from "@/core/storage/finderDb";
import folderIconPng from "@/assets/icons/desktop/folder_icon.png";

const FinderSVGFolder = memo(({ size = "100%" }) => (
  <img
    src={folderIconPng}
    alt="Folder"
    style={{ width: size, height: size, objectFit: "contain" }}
    draggable={false}
    loading="lazy"
  />
));

const FinderSVGFile = memo(() => (
  <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 3.5C6 2.67157 6.67157 2 7.5 2H13.5L18 6.5V20.5C18 21.3284 17.3284 22 16.5 22H7.5C6.67157 22 6 21.3284 6 20.5V3.5Z" fill="#ffffff" fillOpacity="0.18" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
    <path d="M13.5 2V5.5C13.5 6.05228 13.9477 6.5 14.5 6.5H18" fill="currentColor" fillOpacity="0.25" />
    <line x1="9" y1="11" x2="15" y2="11" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="9" y1="14" x2="15" y2="14" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="9" y1="17" x2="13" y2="17" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
));

const FinderSVGCodeFile = memo(() => (
  <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 3.5C6 2.67157 6.67157 2 7.5 2H13.5L18 6.5V20.5C18 21.3284 17.3284 22 16.5 22H7.5C6.67157 22 6 21.3284 6 20.5V3.5Z" fill="#3a3a3c" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
    <path d="M13.5 2V5.5C13.5 6.05228 13.9477 6.5 14.5 6.5H18" fill="rgba(255,255,255,0.3)" />
    <path d="M8.5 12L7 13.5L8.5 15" stroke="#0a84ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13.5 12L15 13.5L13.5 15" stroke="#0a84ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="11.832" y1="11.5" x2="10.168" y2="15.5" stroke="#0a84ff" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
));

const FinderSVGDrive = memo(() => (
  <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="14" width="18" height="6" rx="1.5" fill="#a2a2a7" />
    <circle cx="17.5" cy="17" r="1" fill="#34c759" />
    <path d="M5 14L7.5 5.5C7.75 4.5 8.5 4 9.5 4H14.5C15.5 4 16.25 4.5 16.5 5.5L19 14H5Z" fill="rgba(255,255,255,0.15)" stroke="#a2a2a7" strokeWidth="1" />
  </svg>
));

const FinderSVGImage = memo(() => (
  <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="4" width="16" height="16" rx="3" fill="#34c759" fillOpacity="0.2" stroke="#34c759" strokeWidth="1.5" />
    <circle cx="8.5" cy="8.5" r="1.5" fill="#34c759" />
    <path d="M4.5 18.5L9 13L13.5 17.5L16.5 14.5L19.5 17.5V18.5H4.5Z" fill="#34c759" />
  </svg>
));

const FinderSGVArchive = memo(() => (
  <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 3.5C6 2.67157 6.67157 2 7.5 2H16.5C17.3284 2 18 2.67157 18 3.5V20.5C18 21.3284 17.3284 22 16.5 22H7.5C6.67157 22 6 21.3284 6 20.5V3.5Z" fill="#ff9f0a" fillOpacity="0.2" stroke="#ff9f0a" strokeWidth="1.5" />
    <rect x="10" y="5" width="4" height="10" rx="0.5" fill="#ff9f0a" />
    <line x1="10" y1="7" x2="14" y2="7" stroke="#ffffff" strokeWidth="1" />
    <line x1="10" y1="10" x2="14" y2="10" stroke="#ffffff" strokeWidth="1" />
    <line x1="10" y1="13" x2="14" y2="13" stroke="#ffffff" strokeWidth="1" />
  </svg>
));

const FinderSVGSystem = memo(() => (
  <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 5.5C4 4.67157 4.67157 4 5.5 4H9.58579C9.98361 4 10.3652 4.15804 10.6464 4.43934L12.5607 6.35355C12.842 6.63485 13.2236 6.79289 13.6214 6.79289H18.5C19.3284 6.79289 20 7.46447 20 8.29289V18.5C20 19.3284 19.3284 20 18.5 20H5.5C4.67157 20 4 19.3284 4 18.5V5.5Z" fill="#ff453a" fillOpacity="0.2" stroke="#ff453a" strokeWidth="1.5" />
    <circle cx="12" cy="13" r="2.5" stroke="#ff453a" strokeWidth="1.5" />
  </svg>
));

const FinderSVGUsers = memo(() => (
  <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 5.5C4 4.67157 4.67157 4 5.5 4H9.58579C9.98361 4 10.3652 4.15804 10.6464 4.43934L12.5607 6.35355C12.842 6.63485 13.2236 6.79289 13.6214 6.79289H18.5C19.3284 6.79289 20 7.46447 20 8.29289V18.5C20 19.3284 19.3284 20 18.5 20H5.5C4.67157 20 4 19.3284 4 18.5V5.5Z" fill="#bf5af2" fillOpacity="0.2" stroke="#bf5af2" strokeWidth="1.5" />
    <circle cx="12" cy="11" r="2" fill="#bf5af2" />
    <path d="M8 16.5C8 14.5 10 14 12 14C14 14 16 14.5 16 16.5V17H8V16.5Z" fill="#bf5af2" />
  </svg>
));

const FinderSVGComputer = memo(() => (
  <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="4" width="18" height="11" rx="1.5" fill="none" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.5" />
    <path d="M9 19H15L14 15H10L9 19Z" fill="currentColor" fillOpacity="0.45" />
    <line x1="7" y1="21" x2="17" y2="21" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
));

const FinderSVGEmptyFolder = memo(() => (
  <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 6C4 4.89543 4.89543 4 6 4H10L12 6H18C19.1046 6 20 6.89543 20 8V18C20 19.1046 19.1046 20 18 20H6C4.89543 20 4 19.1046 4 18V6Z" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="3 3" />
  </svg>
));

const FinderSVG = {
  Folder: FinderSVGFolder,
  File: FinderSVGFile,
  CodeFile: FinderSVGCodeFile,
  Drive: FinderSVGDrive,
  Image: FinderSVGImage,
  Archive: FinderSGVArchive,
  System: FinderSVGSystem,
  Users: FinderSVGUsers,
  Computer: FinderSVGComputer,
  EmptyFolder: FinderSVGEmptyFolder,
};

const FOLDER_LABELS = {
  macos: "Macintosh HD",
  applications: "Applications",
  desktop: "Desktop",
  documents: "Documents",
  downloads: "Downloads",
  projects: "Projects",
  "macweb.dev": "macweb.dev",
  portfolio: "portfolio",
  recents: "Recents",
  airdrop: "AirDrop",
  network: "Network",
  icloud: "iCloud Drive",
  shared: "Shared",
  "tag:red": "Red",
  "tag:orange": "Orange",
  "tag:yellow": "Yellow",
  "tag:green": "Green",
  "tag:blue": "Blue",
  "tag:purple": "Purple",
};

const FOLDER_BREADCRUMBS = {
  macos: ["macos"],
  applications: ["macos", "applications"],
  desktop: ["macos", "desktop"],
  documents: ["macos", "documents"],
  downloads: ["macos", "downloads"],
  projects: ["macos", "desktop", "projects"],
  "macweb.dev": ["macos", "desktop", "projects", "macweb.dev"],
  portfolio: ["macos", "desktop", "projects", "portfolio"],
  recents: ["recents"],
  airdrop: ["airdrop"],
  network: ["network"],
  icloud: ["icloud"],
  shared: ["shared"],
};

const FinderContent = memo(function FinderContent({
  openApp: openAppProp,
  onClose,
  onMinimize,
  onMaximize,
}) {
  const { openApp: openAppCtx } = useWindowManager();
  const { isLightTheme } = useTheme();
  const openApp = openAppProp || openAppCtx;
  const {
    webApps,
    desktopFolders,
    vfsExtraFolders,
    createFolderInDirectory,
    trashItems,
    moveToTrash,
    finderRequest,
    finderViewRequest,
    connectivity,
    pushNotification,
    finderImportedFiles,
    addFinderImportedEntry,
    removeFinderImportedEntry,
  } = useSystemPreferences();

  const { contextMenu, openContextMenu, closeContextMenu } = useContextMenu();
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [history, setHistory] = useState(["macos"]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [viewMode, setViewMode] = useState("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [quickLookItem, setQuickLookItem] = useState(null);
  const [fileTags, setFileTags] = useState(() => {
    try {
      const saved = localStorage.getItem("macweb_finder_tags_v1");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const importInputRef = useRef(null);
  const winCtx = useContext(WindowContext);
  const onTitleMouseDown = winCtx.onTitleMouseDown;
  const handleClose = onClose || winCtx.onClose;
  const handleMinimize = onMinimize || winCtx.onMinimize;
  const handleMaximize = onMaximize || winCtx.onZoom || winCtx.onMaximize;
  const [tabs, setTabs] = useState([{ id: 0, label: "Macintosh HD", folder: "macos" }]);

  const currentFolder = history[historyIndex] || "macos";

  useEffect(() => {
    try {
      localStorage.setItem("macweb_finder_tags_v1", JSON.stringify(fileTags));
    } catch {
      // ignore storage errors
    }
  }, [fileTags]);

  const toggleItemTag = useCallback((folderKey, itemName, tagAction) => {
    const key = `${folderKey}:${itemName}`;
    setFileTags((prev) => {
      const existing = prev[key] || [];
      const nextTags = existing.includes(tagAction)
        ? existing.filter((t) => t !== tagAction)
        : [...existing, tagAction];
      return { ...prev, [key]: nextTags };
    });
  }, []);

  // Selection box state
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionStart, setSelectionStart] = useState(null);
  const selectionEndRef = useRef(null);
  const fileAreaRef = useRef(null);
  const fileItemsRef = useRef({});
  const rAFRef = useRef(null);
  const debouncedSearchRef = useRef(null);
  const columnWidths = useMemo(() => ({ name: 300, size: 100, modified: 150 }), []);

  const getFolderLabel = useCallback((folderKey) => FOLDER_LABELS[folderKey] || folderKey, []);

  const pushNavigation = useCallback(
    (targetKey) => {
      if (!targetKey) return;
      soundEngine.playClick();
      setSelectedFile(null);
      setSelectedFiles([]);
      setHistory((prev) => {
        const current = prev[historyIndex];
        if (current === targetKey) return prev;
        const nextSlice = prev.slice(0, historyIndex + 1);
        const nextHistory = [...nextSlice, targetKey];
        setHistoryIndex(nextHistory.length - 1);
        return nextHistory;
      });
      setTabs((prev) =>
        prev.map((t) =>
          t.id === activeTab ? { ...t, folder: targetKey, label: getFolderLabel(targetKey) } : t
        )
      );
    },
    [historyIndex, activeTab, getFolderLabel]
  );

  // Listen to MenuBar / Desktop navigation requests
  useEffect(() => {
    if (finderRequest?.folder) {
      pushNavigation(finderRequest.folder);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finderRequest?.ts]);

  useEffect(() => {
    if (finderViewRequest?.mode) {
      setViewMode(finderViewRequest.mode);
    }
  }, [finderViewRequest?.ts, finderViewRequest?.mode]);

  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < history.length - 1;

  const goBack = useCallback(() => {
    if (!canGoBack) return;
    soundEngine.playClick();
    const nextIdx = historyIndex - 1;
    const nextFolder = history[nextIdx];
    setHistoryIndex(nextIdx);
    setSelectedFile(null);
    setSelectedFiles([]);
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab ? { ...t, folder: nextFolder, label: getFolderLabel(nextFolder) } : t
      )
    );
  }, [canGoBack, historyIndex, history, activeTab, getFolderLabel]);

  const goForward = useCallback(() => {
    if (!canGoForward) return;
    soundEngine.playClick();
    const nextIdx = historyIndex + 1;
    const nextFolder = history[nextIdx];
    setHistoryIndex(nextIdx);
    setSelectedFile(null);
    setSelectedFiles([]);
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab ? { ...t, folder: nextFolder, label: getFolderLabel(nextFolder) } : t
      )
    );
  }, [canGoForward, historyIndex, history, activeTab, getFolderLabel]);

  // Selection Box Handlers
  const handleFileAreaMouseDown = useCallback((e) => {
    if (e.button !== 0) return;
    if (
      e.target !== fileAreaRef.current &&
      !e.target.closest(".finder-grid-container, .finder-list-container")
    ) {
      return;
    }

    if (!e.ctrlKey && !e.metaKey) {
      setSelectedFile(null);
      setSelectedFiles([]);
    }

    setIsSelecting(true);
    setSelectionStart({ x: e.clientX, y: e.clientY });
    selectionEndRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleFileAreaMouseMove = useCallback(
    (e) => {
      if (!isSelecting) return;
      selectionEndRef.current = { x: e.clientX, y: e.clientY };
      if (rAFRef.current) return;

      rAFRef.current = requestAnimationFrame(() => {
        rAFRef.current = null;
        const start = selectionStart;
        const end = selectionEndRef.current;
        if (!start || !end) return;

        const box = {
          left: Math.min(start.x, end.x),
          right: Math.max(start.x, end.x),
          top: Math.min(start.y, end.y),
          bottom: Math.max(start.y, end.y),
        };

        const selectedItems = [];
        Object.entries(fileItemsRef.current).forEach(([filename, item]) => {
          if (item) {
            const rect = item.getBoundingClientRect();
            const intersects = !(
              rect.right < box.left ||
              rect.left > box.right ||
              rect.bottom < box.top ||
              rect.top > box.bottom
            );
            if (intersects) selectedItems.push(filename);
          }
        });
        setSelectedFiles(selectedItems);
      });
    },
    [isSelecting, selectionStart]
  );

  const handleFileAreaMouseUp = useCallback(() => {
    if (isSelecting) {
      setIsSelecting(false);
      setSelectionStart(null);
      selectionEndRef.current = null;
      if (selectedFiles.length === 1) setSelectedFile(selectedFiles[0]);
      else if (selectedFiles.length === 0) setSelectedFile(null);
    }
  }, [isSelecting, selectedFiles]);

  const registerFileItem = useCallback((filename, element) => {
    if (element) fileItemsRef.current[filename] = element;
    else delete fileItemsRef.current[filename];
  }, []);

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isSelecting) {
        setIsSelecting(false);
        setSelectionStart(null);
        selectionEndRef.current = null;
      }
    };
    document.addEventListener("mouseup", handleGlobalMouseUp);
    return () => {
      document.removeEventListener("mouseup", handleGlobalMouseUp);
      if (rAFRef.current) cancelAnimationFrame(rAFRef.current);
    };
  }, [isSelecting]);

  const sidebar = useMemo(
    () => ({
      favourites: [
        { name: "AirDrop", action: "airdrop" },
        { name: "Recents", action: "recents" },
        { name: "Desktop", action: "desktop" },
        { name: "Documents", action: "documents" },
        { name: "Downloads", action: "downloads" },
        { name: "Applications", action: "applications" },
      ],
      icloud: [
        { name: "iCloud Drive", action: "icloud" },
        { name: "Shared", action: "shared" },
      ],
      locations: [
        { name: "Macintosh HD", action: "macos" },
        { name: "Network", action: "network" },
      ],
      tags: [
        { name: "Red", color: "#ff5a5a", action: "red" },
        { name: "Orange", color: "#ff9f4a", action: "orange" },
        { name: "Yellow", color: "#ffd64a", action: "yellow" },
        { name: "Green", color: "#4cd964", action: "green" },
        { name: "Blue", color: "#5ac8fa", action: "blue" },
        { name: "Purple", color: "#bf5af2", action: "purple" },
      ],
    }),
    []
  );

  // Unified filesystem with Desktop & Web Apps & VFS Folders
  const filesystem = useMemo(() => {
    const builtInApps = APPS.filter((a) => !a.isOverlay && a.id !== "trash").map((a) => ({
      name: `${a.name}.app`,
      type: "app",
      appMeta: a,
      size: "18 MB",
      modified: "Today",
      exec: a.id,
      isAppGlyph: true,
    }));
    const customWebApps = (webApps || []).map((w) => ({
      name: `${w.name}.app`,
      type: "app",
      appMeta: w,
      size: "2 MB",
      modified: "Today",
      exec: w.id,
      isAppGlyph: true,
    }));
    const extraDesktopFolders = (desktopFolders || []).map((f) => ({
      name: f.name,
      type: "folder",
      iconType: "folder",
      size: "--",
      modified: f.createdAt || "Just now",
      desktopFolderId: f.id,
      path: f.id,
    }));

    const mergeExtra = (dirKey, baseItems) => {
      const extras = (vfsExtraFolders?.[dirKey] || []).map((f) => ({
        name: f.name,
        type: "folder",
        iconType: "folder",
        size: "--",
        modified: f.createdAt || "Just now",
        vfsFolderId: f.id,
        path: f.id,
      }));
      const imported = (finderImportedFiles || [])
        .filter((f) => (f.folder || "documents") === dirKey)
        .map((f) => ({
          name: f.name,
          type: "file",
          iconType:
            f.kind === "Image"
              ? "image"
              : f.kind === "Archive"
                ? "archive"
                : f.kind === "Text Document" || f.kind === "CSV Table"
                  ? "code"
                  : "file",
          size: f.size || "--",
          modified: f.modified || "Today",
          preview: f.textContent || `${f.kind || "File"} • ${f.size || ""}`,
          dataUrl: f.dataUrl,
          mimeType: f.mimeType,
          kind: f.kind,
          importedId: f.id,
          isImported: true,
        }));
      return [...baseItems, ...extras, ...imported];
    };

    const map = {
      macos: mergeExtra("macos", [
        { name: "Applications", type: "folder", iconType: "folder", size: "--", modified: "Today", path: "applications" },
        { name: "Desktop", type: "folder", iconType: "folder", size: "--", modified: "Today", path: "desktop" },
        { name: "Documents", type: "folder", iconType: "folder", size: "--", modified: "Today", path: "documents" },
        { name: "Downloads", type: "folder", iconType: "folder", size: "--", modified: "Today", path: "downloads" },
        { name: "System", type: "folder", iconType: "system", size: "--", modified: "Yesterday", path: "macos" },
        { name: "Users", type: "folder", iconType: "users", size: "--", modified: "Today", path: "desktop" },
        {
          name: "README.md",
          type: "file",
          iconType: "code",
          size: "4.2 KB",
          modified: "Today",
          preview:
            "# macOS Tahoe Web\n\nUnified browser operating system built around a coherent window manager, Finder VFS, Control Center, Dock, and System Settings.",
        },
        {
          name: "LICENSE",
          type: "file",
          iconType: "file",
          size: "1.2 KB",
          modified: "Yesterday",
          preview: "MIT License\n\nPermission is hereby granted, free of charge, to use this software.",
        },
      ]),
      applications: [...builtInApps, ...customWebApps],
      desktop: [
        { name: "Macintosh HD", type: "alias", iconType: "drive", size: "--", modified: "Today", target: "macos" },
        { name: "Projects", type: "folder", iconType: "folder", size: "--", modified: "2 days ago", path: "projects" },
        { name: "Web App Studio", type: "app", exec: "webappstudio", appMeta: APPS.find((a) => a.id === "webappstudio"), isAppGlyph: true, size: "12 MB", modified: "Today" },
        { name: "VS Code", type: "app", exec: "vscode", appMeta: APPS.find((a) => a.id === "vscode"), isAppGlyph: true, size: "240 MB", modified: "Today" },
        {
          name: "todo.txt",
          type: "file",
          iconType: "file",
          size: "1.8 KB",
          modified: "Today",
          openWithApp: "notes",
          preview: "• Polish macOS Tahoe workspace materials\n• Organize Projects folder\n• Review Wallpapers collection",
        },
        {
          name: "Wallpapers",
          type: "folder",
          iconType: "image",
          size: "42 MB",
          modified: "Today",
          openWithApp: "photos",
          preview: "System wallpaper library (Tahoe & Sequoia collections).",
        },
        ...extraDesktopFolders,
        ...customWebApps,
      ],
      documents: mergeExtra("documents", [
        { name: "Projects", type: "folder", iconType: "folder", size: "--", modified: "2 days ago", path: "projects" },
        {
          name: "Resume.pdf",
          type: "file",
          iconType: "file",
          size: "128 KB",
          modified: "Last week",
          preview: "Curriculum Vitae — Senior Frontend & Systems Engineer",
        },
        {
          name: "Notes.txt",
          type: "file",
          iconType: "file",
          size: "2 KB",
          modified: "Yesterday",
          openWithApp: "notes",
          preview: "- Espresso\n- Matcha\n- Ship unified macOS desktop shell",
        },
      ]),
      downloads: mergeExtra("downloads", [
        {
          name: "Tahoe-26.zip",
          type: "archive",
          iconType: "archive",
          size: "8.2 MB",
          modified: "Today",
          preview: "Compressed archive containing system assets and icons.",
        },
        {
          name: "wallpaper.png",
          type: "image",
          iconType: "image",
          size: "3.1 MB",
          modified: "Yesterday",
          openWithApp: "photos",
          preview: "High-resolution macOS Tahoe backdrop.",
        },
      ]),
      projects: mergeExtra("projects", [
        { name: "macweb.dev", type: "folder", iconType: "folder", size: "--", modified: "Just now", path: "macweb.dev" },
        { name: "portfolio", type: "folder", iconType: "folder", size: "--", modified: "3 days ago", path: "portfolio" },
      ]),
      "macweb.dev": mergeExtra("macweb.dev", [
        {
          name: "package.json",
          type: "file",
          iconType: "code",
          size: "1.2 KB",
          modified: "Just now",
          preview: JSON.stringify({ name: "tahoe-26", version: "26.0.0", private: true }, null, 2),
        },
        {
          name: "README.md",
          type: "file",
          iconType: "code",
          size: "3.4 KB",
          modified: "Just now",
          preview: "# Tahoe 26\n\nCoherent macOS simulation running in the browser.",
        },
      ]),
      portfolio: mergeExtra("portfolio", [
        { name: "index.html", type: "file", iconType: "code", size: "9 KB", modified: "3 days ago", preview: "<!DOCTYPE html>\n<html>...</html>" },
        { name: "style.css", type: "file", iconType: "code", size: "15 KB", modified: "3 days ago", preview: "body { margin: 0; font-family: system-ui; }" },
      ]),
      recents: [],
      airdrop: [],
      network: [
        { name: "Tahoe-Studio.local", type: "computer", iconType: "computer", size: "--", modified: "Today", preview: "Local Mac workstation over Home Fiber 6E" },
      ],
      icloud: mergeExtra("icloud", [
        { name: "Documents", type: "folder", iconType: "folder", size: "--", modified: "Today", path: "documents" },
        { name: "Desktop", type: "folder", iconType: "folder", size: "--", modified: "Today", path: "desktop" },
      ]),
      shared: mergeExtra("shared", []),
    };

    // Merge imported files into desktop too if stored under desktop
    (finderImportedFiles || [])
      .filter((f) => f.folder === "desktop")
      .forEach((f) => {
        map.desktop.push({
          name: f.name,
          type: "file",
          iconType: f.kind === "Image" ? "image" : f.kind === "Archive" ? "archive" : "file",
          size: f.size || "--",
          modified: f.modified || "Today",
          preview: f.textContent || `${f.kind || "File"} • ${f.size || ""}`,
          dataUrl: f.dataUrl,
          mimeType: f.mimeType,
          kind: f.kind,
          importedId: f.id,
          isImported: true,
        });
      });

    // Ensure dynamically created desktop or VFS folders resolve as empty navigable directories
    (desktopFolders || []).forEach((f) => {
      if (!map[f.id]) map[f.id] = mergeExtra(f.id, []);
    });
    Object.values(vfsExtraFolders || {}).forEach((arr) => {
      (arr || []).forEach((f) => {
        if (!map[f.id]) map[f.id] = mergeExtra(f.id, []);
      });
    });

    return map;
  }, [webApps, desktopFolders, vfsExtraFolders, finderImportedFiles]);

  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  useEffect(() => {
    if (debouncedSearchRef.current) clearTimeout(debouncedSearchRef.current);
    debouncedSearchRef.current = setTimeout(() => setDebouncedSearchQuery(searchQuery), 150);
    return () => {
      if (debouncedSearchRef.current) clearTimeout(debouncedSearchRef.current);
    };
  }, [searchQuery]);

  const getRecents = useCallback(() => {
    const recent = [];
    const addIfRecent = (items, src) => {
      (items || []).forEach((item) => {
        if (item.modified === "Today" || item.modified === "Just now") {
          recent.push({ ...item, source: src });
        }
      });
    };
    addIfRecent(filesystem.macos, "macos");
    addIfRecent(filesystem.desktop, "desktop");
    addIfRecent(filesystem.documents, "documents");
    addIfRecent(filesystem.downloads, "downloads");
    return recent.slice(0, 12);
  }, [filesystem]);

  const getCurrentFiles = useCallback(() => {
    let files = [];
    if (currentFolder === "recents") {
      files = getRecents();
    } else if (currentFolder === "airdrop") {
      return [];
    } else if (currentFolder.startsWith("tag:")) {
      const tagId = currentFolder.slice(4);
      const seen = new Set();
      Object.entries(filesystem).forEach(([dirKey, list]) => {
        (list || []).forEach((item) => {
          const itemTags = fileTags[`${dirKey}:${item.name}`] || [];
          if (itemTags.includes(tagId) && !seen.has(`${dirKey}:${item.name}`)) {
            seen.add(`${dirKey}:${item.name}`);
            files.push({ ...item, source: dirKey });
          }
        });
      });
    } else if (filesystem[currentFolder]) {
      files = filesystem[currentFolder];
    }

    // Filter out non-dynamic items currently sitting in Trash (restoring from Trash brings them back automatically)
    if (trashItems?.length > 0) {
      files = files.filter(
        (f) =>
          !trashItems.some(
            (t) => t.sourceFolder === currentFolder && t.name === f.name && !t.desktopFolderId && !t.vfsFolderId
          )
      );
    }

    if (debouncedSearchQuery) {
      const q = debouncedSearchQuery.toLowerCase();
      files = files.filter((f) => f.name.toLowerCase().includes(q));
    }
    return files;
  }, [currentFolder, debouncedSearchQuery, filesystem, getRecents, trashItems, fileTags]);

  const currentFiles = useMemo(() => getCurrentFiles(), [getCurrentFiles]);
  const selectedItem = useMemo(
    () => currentFiles.find((f) => f.name === selectedFile),
    [currentFiles, selectedFile]
  );
  const isGridView = viewMode === "grid";
  const isColumnView = viewMode === "columns";

  // Spacebar Quick Look shortcut inside Finder
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === " " && selectedItem && !e.target.closest("input, textarea")) {
        e.preventDefault();
        setQuickLookItem((prev) => (prev ? null : selectedItem));
      } else if (e.key === "Escape" && quickLookItem) {
        setQuickLookItem(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedItem, quickLookItem]);

  const getFolderDisplayName = useCallback(() => {
    const customDesktop = (desktopFolders || []).find((f) => f.id === currentFolder);
    if (customDesktop) return customDesktop.name;
    for (const arr of Object.values(vfsExtraFolders || {})) {
      const found = (arr || []).find((f) => f.id === currentFolder);
      if (found) return found.name;
    }
    return getFolderLabel(currentFolder);
  }, [currentFolder, desktopFolders, vfsExtraFolders, getFolderLabel]);

  const breadcrumbTrail = useMemo(() => {
    const preset = FOLDER_BREADCRUMBS[currentFolder];
    if (preset) {
      return preset.map((key) => ({ key, label: getFolderLabel(key) }));
    }
    return [
      { key: "macos", label: "Macintosh HD" },
      { key: currentFolder, label: getFolderDisplayName() },
    ];
  }, [currentFolder, getFolderLabel, getFolderDisplayName]);

  const navigateToFolder = useCallback(
    (folderName, targetPath) => {
      const folderMap = {
        "Macintosh HD": "macos",
        macOS: "macos",
        Applications: "applications",
        Documents: "documents",
        Downloads: "downloads",
        Desktop: "desktop",
        Projects: "projects",
        Network: "network",
        Recents: "recents",
        AirDrop: "airdrop",
        "iCloud Drive": "icloud",
        Shared: "shared",
      };
      const resolved = targetPath || folderMap[folderName] || (filesystem[folderName] ? folderName : null);
      if (resolved) pushNavigation(resolved);
    },
    [filesystem, pushNavigation]
  );

  const openApplication = useCallback(
    (appId) => {
      if (openApp) openApp(appId);
    },
    [openApp]
  );

  const formatDate = useCallback((dateStr) => {
    if (dateStr === "Today") return new Date().toLocaleDateString();
    if (dateStr === "Yesterday") return new Date(Date.now() - 86400000).toLocaleDateString();
    if (dateStr === "Just now") return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return dateStr;
  }, []);

  const renderIcon = useCallback(
    (file, sizeOverride = null) => {
      if (file.isAppGlyph && file.appMeta) {
        return (
          <AppGlyph
            app={file.appMeta}
            size={sizeOverride || (isGridView ? 48 : 18)}
            isLightTheme={isLightTheme}
          />
        );
      }
      if (file.isImageIcon && file.icon && file.icon.type === "image") {
        return (
          <AssetIcon
            path={file.icon.path}
            fallback={<FinderSVG.Folder />}
            size={sizeOverride || (isGridView ? 48 : 18)}
            alt={file.name}
            style={{ borderRadius: isGridView ? 10 : 4 }}
            imgStyle={{ objectFit: "contain" }}
          />
        );
      }

      const sizeStyle = sizeOverride ? { width: sizeOverride, height: sizeOverride } : {};
      switch (file.iconType) {
        case "folder":
          return <div className="finder-svg-wrapper" style={sizeStyle}><FinderSVG.Folder /></div>;
        case "system":
          return <div className="finder-svg-wrapper" style={sizeStyle}><FinderSVG.System /></div>;
        case "users":
          return <div className="finder-svg-wrapper" style={sizeStyle}><FinderSVG.Users /></div>;
        case "drive":
          return <div className="finder-svg-wrapper" style={sizeStyle}><FinderSVG.Drive /></div>;
        case "archive":
          return <div className="finder-svg-wrapper" style={sizeStyle}><FinderSVG.Archive /></div>;
        case "image":
          return <div className="finder-svg-wrapper" style={sizeStyle}><FinderSVG.Image /></div>;
        case "code":
          return <div className="finder-svg-wrapper" style={sizeStyle}><FinderSVG.CodeFile /></div>;
        case "computer":
          return <div className="finder-svg-wrapper" style={sizeStyle}><FinderSVG.Computer /></div>;
        default:
          return <div className="finder-svg-wrapper" style={sizeStyle}><FinderSVG.File /></div>;
      }
    },
    [isGridView, isLightTheme]
  );

  const addTab = useCallback(() => {
    const newId = Date.now();
    setTabs((prev) => [
      ...prev,
      { id: newId, label: getFolderDisplayName(), folder: currentFolder },
    ]);
    setActiveTab(newId);
  }, [currentFolder, getFolderDisplayName]);

  const closeTab = useCallback(
    (id, e) => {
      e.stopPropagation();
      if (tabs.length === 1) return;
      const idx = tabs.findIndex((t) => t.id === id);
      const newTabs = tabs.filter((t) => t.id !== id);
      setTabs(newTabs);
      if (activeTab === id) {
        const newActive = newTabs[Math.max(0, idx - 1)];
        setActiveTab(newActive.id);
        pushNavigation(newActive.folder);
      }
    },
    [tabs, activeTab, pushNavigation]
  );

  const switchTab = useCallback(
    (tab) => {
      setActiveTab(tab.id);
      pushNavigation(tab.folder);
    },
    [pushNavigation]
  );

  const handleOpenFile = useCallback(
    (file) => {
      if (!file) return;
      if (file.openWithApp && !file.path) {
        openApplication(file.openWithApp);
        return;
      }
      if (file.type === "folder") {
        navigateToFolder(file.name, file.path);
      } else if (file.type === "alias" && file.target) {
        navigateToFolder(file.name, file.target);
      } else if (file.type === "app") {
        requestAnimationFrame(() => openApplication(file.exec));
      } else {
        setQuickLookItem(file);
      }
    },
    [navigateToFolder, openApplication]
  );

  const handleContextMenu = useCallback(
    (e, file) => {
      e.stopPropagation();
      const sourceDir = file.source || currentFolder;
      const currentTags = fileTags[`${sourceDir}:${file.name}`] || [];
      const items = [
        { label: "Open", action: () => handleOpenFile(file) },
        { label: "Quick Look", shortcut: "Space", action: () => setQuickLookItem(file) },
        { type: "divider" },
        ...sidebar.tags.slice(0, 4).map((tag) => ({
          label: `${currentTags.includes(tag.action) ? "✓ " : ""}Tag: ${tag.name}`,
          action: () => toggleItemTag(sourceDir, file.name, tag.action),
        })),
        { type: "divider" },
        {
          label: "Move to Trash",
          disabled: file.type === "app" || file.type === "alias",
          action: () => {
            if (file.type === "app" || file.type === "alias") return;
            if (file.isImported && file.importedId) {
              removeFinderImportedEntry(file.importedId);
            }
            moveToTrash({
              name: file.name,
              kind: file.type === "folder" ? "Folder" : file.kind || "Document",
              size: file.size || "2 KB",
              sourceFolder: sourceDir,
              preview: file.preview || "",
              desktopFolderId: file.desktopFolderId,
              vfsFolderId: file.vfsFolderId,
            });
            setSelectedFile(null);
            setSelectedFiles([]);
          },
        },
        { label: "Open Trash", action: () => openApplication("trash") },
      ];
      openContextMenu(e, items);
    },
    [
      openContextMenu,
      openApplication,
      handleOpenFile,
      moveToTrash,
      removeFinderImportedEntry,
      currentFolder,
      fileTags,
      sidebar.tags,
      toggleItemTag,
    ]
  );

  const handleFileClick = useCallback((e, fileName) => {
    e.stopPropagation();
    if (e.ctrlKey || e.metaKey) {
      setSelectedFile(fileName);
      setSelectedFiles((prev) =>
        prev.includes(fileName) ? prev.filter((f) => f !== fileName) : [...prev, fileName]
      );
    } else {
      setSelectedFile(fileName);
      setSelectedFiles([fileName]);
    }
  }, []);

  const handleNewFolder = useCallback(() => {
    const targetDir =
      currentFolder === "recents" ||
      currentFolder === "airdrop" ||
      currentFolder === "applications" ||
      currentFolder.startsWith("tag:")
        ? "desktop"
        : currentFolder;
    const created = createFolderInDirectory(targetDir);
    pushNotification({
      app: "Finder",
      title: "New Folder Created",
      body: `"${created.name}" added to ${getFolderLabel(targetDir)}`,
    });
  }, [currentFolder, createFolderInDirectory, pushNotification, getFolderLabel]);

  const handleImportFiles = useCallback(
    async (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      const targetDir =
        currentFolder === "recents" ||
        currentFolder === "airdrop" ||
        currentFolder === "applications" ||
        currentFolder.startsWith("tag:")
          ? "documents"
          : currentFolder;
      for (const f of files) {
        const entry = await readBrowserFileToEntry(f, targetDir);
        await addFinderImportedEntry(entry);
      }
      pushNotification({
        app: "Finder",
        title: "Files Imported",
        body: `Added ${files.length} file${files.length !== 1 ? "s" : ""} to ${getFolderLabel(targetDir)}`,
      });
      e.target.value = "";
    },
    [currentFolder, addFinderImportedEntry, pushNotification, getFolderLabel]
  );

  return (
    <div className="finder">
      <div className="finder-layout">
        {/* ── SIDEBAR ── */}
        <div className="finder-sidebar">
          <div
            className="finder-traffic-lights"
            onMouseDown={(e) => !e.target.closest(".finder-traffic-light") && onTitleMouseDown(e)}
            onTouchStart={(e) => !e.target.closest(".finder-traffic-light") && onTitleMouseDown(e)}
          >
            <button className="finder-traffic-light finder-traffic-light--close" onClick={handleClose} title="Close" />
            <button className="finder-traffic-light finder-traffic-light--minimize" onClick={handleMinimize} title="Minimize" />
            <button className="finder-traffic-light finder-traffic-light--maximize" onClick={handleMaximize} title="Maximize" />
          </div>

          <div className="finder-sidebar-inner">
            <div className="finder-sidebar-section">
              <div className="finder-sidebar-title">Favourites</div>
              {sidebar.favourites.map((item) => (
                <div
                  key={item.name}
                  className={`finder-sidebar-item ${currentFolder === item.action ? "active" : ""}`}
                  onClick={() => navigateToFolder(item.name, item.action)}
                >
                  <span className="finder-sidebar-icon"><SidebarIcon name={item.action} /></span>
                  <span>{item.name}</span>
                </div>
              ))}
            </div>

            <div className="finder-sidebar-section">
              <div className="finder-sidebar-title">iCloud</div>
              {sidebar.icloud.map((item) => (
                <div
                  key={item.name}
                  className={`finder-sidebar-item ${currentFolder === item.action ? "active" : ""}`}
                  onClick={() => navigateToFolder(item.name, item.action)}
                >
                  <span className="finder-sidebar-icon"><SidebarIcon name={item.action} /></span>
                  <span>{item.name}</span>
                </div>
              ))}
            </div>

            <div className="finder-sidebar-section">
              <div className="finder-sidebar-title">Locations</div>
              {sidebar.locations.map((item) => (
                <div
                  key={item.name}
                  className={`finder-sidebar-item ${currentFolder === item.action ? "active" : ""}`}
                  onClick={() => navigateToFolder(item.name, item.action)}
                >
                  <span className="finder-sidebar-icon"><SidebarIcon name={item.action} /></span>
                  <span>{item.name}</span>
                </div>
              ))}
            </div>

            <div className="finder-sidebar-section">
              <div className="finder-sidebar-title">Tags</div>
              {sidebar.tags.map((tag) => {
                const tagKey = `tag:${tag.action}`;
                return (
                  <div
                    key={tag.name}
                    className={`finder-sidebar-item ${currentFolder === tagKey ? "active" : ""}`}
                    onClick={() => pushNavigation(tagKey)}
                  >
                    <span className="finder-tag-dot" style={{ backgroundColor: tag.color }} />
                    <span>{tag.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className="finder-right">
          <div
            className="finder-toolbar"
            onMouseDown={(e) => !e.target.closest("button, input, .finder-tab, .finder-tab-add") && onTitleMouseDown(e)}
            onTouchStart={(e) => !e.target.closest("button, input, .finder-tab, .finder-tab-add") && onTitleMouseDown(e)}
          >
            <div className="finder-toolbar-nav">
              <button
                type="button"
                className="finder-toolbar-button"
                onClick={goBack}
                disabled={!canGoBack}
                aria-label="Back"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button
                type="button"
                className="finder-toolbar-button"
                onClick={goForward}
                disabled={!canGoForward}
                aria-label="Forward"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>

            <div className="finder-toolbar-title">{getFolderDisplayName()}</div>

            <div className="finder-toolbar-actions">
              <input
                ref={importInputRef}
                type="file"
                multiple
                style={{ display: "none" }}
                onChange={handleImportFiles}
              />
              <button
                type="button"
                className="finder-toolbar-button"
                title={`Import File to ${getFolderDisplayName()}`}
                onClick={() => importInputRef.current?.click()}
                style={{ width: "auto", padding: "0 0.5rem", fontSize: "0.75rem", fontWeight: 600 }}
              >
                + Import
              </button>
              <button
                type="button"
                className="finder-toolbar-button"
                title={`New Folder in ${getFolderDisplayName()}`}
                onClick={handleNewFolder}
                style={{ width: "auto", padding: "0 0.55rem", fontSize: "0.75rem", fontWeight: 600 }}
              >
                + Folder
              </button>
              <div className="finder-view-controls">
                <button
                  type="button"
                  className={`finder-view-button ${viewMode === "list" ? "active" : ""}`}
                  onClick={() => setViewMode("list")}
                  title="List view"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z" /></svg>
                </button>
                <button
                  type="button"
                  className={`finder-view-button ${viewMode === "grid" ? "active" : ""}`}
                  onClick={() => setViewMode("grid")}
                  title="Icon view"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h7v7H4zm9 0h7v7h-7zm0 9h7v7h-7zm-9 0h7v7H4z" /></svg>
                </button>
                <button
                  type="button"
                  className={`finder-view-button ${viewMode === "columns" ? "active" : ""}`}
                  onClick={() => setViewMode("columns")}
                  title="Column view"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h4v16H4zm6 0h4v16h-4zm6 0h4v16h-4z" /></svg>
                </button>
              </div>
              <div className="finder-search-container">
                <input
                  type="text"
                  placeholder="Search"
                  className="finder-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Native Tabs */}
          <div className="finder-tabs">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                className={`finder-tab ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => switchTab(tab)}
              >
                <span className="finder-tab-label">{tab.label}</span>
                {tabs.length > 1 && (
                  <button className="finder-tab-close" onClick={(e) => closeTab(tab.id, e)}>
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12" /></svg>
                  </button>
                )}
              </div>
            ))}
            <button className="finder-tab-add" onClick={addTab} title="New Tab">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
            </button>
          </div>

          <div
            className="finder-file-area"
            ref={fileAreaRef}
            onMouseDown={handleFileAreaMouseDown}
            onMouseMove={handleFileAreaMouseMove}
            onMouseUp={handleFileAreaMouseUp}
          >
            {isSelecting && selectionStart && (
              <div
                className="finder-selection-box"
                style={{
                  left: Math.min(selectionStart.x, selectionEndRef.current?.x || selectionStart.x) - (fileAreaRef.current?.getBoundingClientRect().left || 0),
                  top: Math.min(selectionStart.y, selectionEndRef.current?.y || selectionStart.y) - (fileAreaRef.current?.getBoundingClientRect().top || 0),
                  width: Math.abs((selectionEndRef.current?.x || selectionStart.x) - selectionStart.x),
                  height: Math.abs((selectionEndRef.current?.y || selectionStart.y) - selectionStart.y),
                }}
              />
            )}

            <div className="finder-path-bar">
              {breadcrumbTrail.map((crumb, idx) => (
                <React.Fragment key={`${crumb.key}-${idx}`}>
                  {idx > 0 && <span className="finder-path-sep">›</span>}
                  <button
                    type="button"
                    className={`finder-path-item${idx === breadcrumbTrail.length - 1 ? " is-current" : ""}`}
                    onClick={() => pushNavigation(crumb.key)}
                  >
                    {crumb.label}
                  </button>
                </React.Fragment>
              ))}
            </div>

            {!isGridView && !isColumnView && (
              <div className="finder-column-headers">
                <span className="finder-column-header" style={{ width: columnWidths.name }}>Name</span>
                <span className="finder-column-header" style={{ width: columnWidths.size }}>Size</span>
                <span className="finder-column-header" style={{ width: columnWidths.modified }}>Date Modified</span>
              </div>
            )}

            {/* AirDrop specialized status */}
            {currentFolder === "airdrop" && (
              <div className="finder-empty-state">
                <div className="finder-empty-icon"><FinderSVG.Computer /></div>
                <span>
                  AirDrop is set to{" "}
                  <strong>
                    {connectivity?.airdrop === "everyone"
                      ? "Everyone"
                      : connectivity?.airdrop === "contacts"
                        ? "Contacts Only"
                        : "Receiving Off"}
                  </strong>
                </span>
                <span style={{ fontSize: 11, opacity: 0.7 }}>
                  Manage AirDrop visibility from Control Center.
                </span>
              </div>
            )}

            {/* Grid */}
            {currentFolder !== "airdrop" && isGridView && (
              <div className="finder-grid-container" onMouseDown={(e) => e.stopPropagation()}>
                {currentFiles.length === 0 ? (
                  <div className="finder-empty-state">
                    <div className="finder-empty-icon"><FinderSVG.EmptyFolder /></div>
                    <span>This folder is empty.</span>
                  </div>
                ) : (
                  currentFiles.map((file) => (
                    <div
                      key={file.name}
                      ref={(el) => registerFileItem(file.name, el)}
                      data-filename={file.name}
                      className={`finder-grid-item ${selectedFiles.includes(file.name) ? "selected" : ""}`}
                      onClick={(e) => handleFileClick(e, file.name)}
                      onDoubleClick={() => handleOpenFile(file)}
                      onContextMenu={(e) => handleContextMenu(e, file)}
                    >
                      <div className="finder-grid-icon">{renderIcon(file)}</div>
                      <span className="finder-grid-name">{file.name}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Columns */}
            {currentFolder !== "airdrop" && isColumnView && (
              <div className="finder-column-container">
                <div className="finder-column-list">
                  {currentFiles.map((file) => (
                    <div
                      key={file.name}
                      ref={(el) => registerFileItem(file.name, el)}
                      data-filename={file.name}
                      className={`finder-column-item ${selectedFiles.includes(file.name) ? "selected" : ""}`}
                      onClick={(e) => handleFileClick(e, file.name)}
                      onDoubleClick={() => handleOpenFile(file)}
                      onContextMenu={(e) => handleContextMenu(e, file)}
                    >
                      <span className="finder-column-item-icon">{renderIcon(file, 16)}</span>
                      <span>{file.name}</span>
                    </div>
                  ))}
                </div>
                {selectedItem && (
                  <div className="finder-preview-column">
                    <div className="finder-preview-header">
                      <div className="finder-preview-icon">{renderIcon(selectedItem, 64)}</div>
                      <div>
                        <div className="finder-preview-title">{selectedItem.name}</div>
                        <div className="finder-preview-type">{selectedItem.type.toUpperCase()}</div>
                      </div>
                    </div>
                    <div className="finder-preview-info">
                      <div><strong>Size:</strong> {selectedItem.size}</div>
                      <div><strong>Modified:</strong> {formatDate(selectedItem.modified)}</div>
                      <div><strong>Kind:</strong> {selectedItem.type === "folder" ? "Folder" : selectedItem.type === "app" ? "Application" : "Document"}</div>
                    </div>
                    {selectedItem.preview && <div className="finder-preview-content">{selectedItem.preview}</div>}
                    <button
                      type="button"
                      className="finder-quicklook-btn"
                      onClick={() => handleOpenFile(selectedItem)}
                    >
                      {selectedItem.type === "folder" || selectedItem.type === "app" || selectedItem.type === "alias"
                        ? "Open"
                        : "Quick Look"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* List */}
            {currentFolder !== "airdrop" && !isGridView && !isColumnView && (
              <div className="finder-list-wrapper">
                <div className="finder-list-container">
                  {currentFiles.length === 0 ? (
                    <div className="finder-empty-state">
                      <div className="finder-empty-icon"><FinderSVG.EmptyFolder /></div>
                      <span>This folder is empty.</span>
                    </div>
                  ) : (
                    currentFiles.map((file) => (
                      <div
                        key={file.name}
                        ref={(el) => registerFileItem(file.name, el)}
                        data-filename={file.name}
                        className={`finder-list-item ${selectedFiles.includes(file.name) ? "selected" : ""}`}
                        onClick={(e) => handleFileClick(e, file.name)}
                        onDoubleClick={() => handleOpenFile(file)}
                        onContextMenu={(e) => handleContextMenu(e, file)}
                      >
                        <span className="finder-list-icon" style={{ width: columnWidths.name }}>
                          <span className="finder-list-icon-wrapper">{renderIcon(file)}</span>
                          <span className="finder-list-text-name">{file.name}</span>
                        </span>
                        <span className="finder-list-size" style={{ width: columnWidths.size }}>{file.size}</span>
                        <span className="finder-list-modified" style={{ width: columnWidths.modified }}>{formatDate(file.modified)}</span>
                      </div>
                    ))
                  )}
                </div>

                {selectedItem && (
                  <div className="finder-preview-panel">
                    <div className="finder-preview-header">
                      <div className="finder-preview-icon">{renderIcon(selectedItem, 64)}</div>
                      <div>
                        <div className="finder-preview-title">{selectedItem.name}</div>
                        <div className="finder-preview-type">{selectedItem.type.toUpperCase()}</div>
                      </div>
                    </div>
                    <div className="finder-preview-info">
                      <div><strong>Size:</strong> {selectedItem.size}</div>
                      <div><strong>Modified:</strong> {formatDate(selectedItem.modified)}</div>
                      <div><strong>Kind:</strong> {selectedItem.type === "folder" ? "Folder" : selectedItem.type === "app" ? "Application" : "Document"}</div>
                    </div>
                    {selectedItem.preview && <div className="finder-preview-content">{selectedItem.preview}</div>}
                    <button
                      type="button"
                      className="finder-quicklook-btn"
                      onClick={() => setQuickLookItem(selectedItem)}
                    >
                      Quick Look
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="finder-status-bar">
            {currentFiles.length} item{currentFiles.length !== 1 ? "s" : ""}
            {selectedFiles.length > 0 && ` • ${selectedFiles.length} selected`}
          </div>
        </div>

        {/* Quick Look Modal */}
        {quickLookItem && (
          <div className="finder-ql-backdrop" onClick={() => setQuickLookItem(null)}>
            <div className="finder-ql-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Quick Look ${quickLookItem.name}`}>
              <div className="finder-ql-header">
                <span className="finder-ql-title">{quickLookItem.name}</span>
                <div className="finder-ql-actions">
                  {quickLookItem.openWithApp && (
                    <button
                      type="button"
                      className="finder-ql-open"
                      onClick={() => {
                        const target = quickLookItem.openWithApp;
                        setQuickLookItem(null);
                        openApplication(target);
                      }}
                    >
                      Open in App
                    </button>
                  )}
                  <button
                    type="button"
                    className="finder-ql-close"
                    onClick={() => setQuickLookItem(null)}
                  >
                    Done
                  </button>
                </div>
              </div>
              <div className="finder-ql-body">
                <div className="finder-ql-meta">
                  <div className="finder-ql-icon">{renderIcon(quickLookItem, 56)}</div>
                  <div>
                    <div className="finder-ql-name">{quickLookItem.name}</div>
                    <div className="finder-ql-sub">
                      {quickLookItem.size} • Modified {formatDate(quickLookItem.modified)}
                    </div>
                  </div>
                </div>
                {quickLookItem.dataUrl && (quickLookItem.kind === "Image" || quickLookItem.mimeType?.startsWith("image/")) ? (
                  <img
                    src={quickLookItem.dataUrl}
                    alt={quickLookItem.name}
                    style={{ maxWidth: "100%", maxHeight: 260, borderRadius: 8, objectFit: "contain" }}
                  />
                ) : quickLookItem.dataUrl && (quickLookItem.kind === "Audio" || quickLookItem.mimeType?.startsWith("audio/")) ? (
                  <audio controls src={quickLookItem.dataUrl} style={{ width: "100%" }} />
                ) : quickLookItem.dataUrl && (quickLookItem.kind === "Video" || quickLookItem.mimeType?.startsWith("video/")) ? (
                  <video controls src={quickLookItem.dataUrl} style={{ maxWidth: "100%", maxHeight: 260, borderRadius: 8 }} />
                ) : (
                  <pre className="finder-ql-preview">
                    {quickLookItem.preview || `${quickLookItem.name} (${quickLookItem.type})`}
                  </pre>
                )}
              </div>
            </div>
          </div>
        )}

        {contextMenu && (
          <ContextMenu x={contextMenu.x} y={contextMenu.y} items={contextMenu.items} onClose={closeContextMenu} />
        )}
      </div>
    </div>
  );
});

export default FinderContent;