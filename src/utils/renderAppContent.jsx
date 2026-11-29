import React, { lazy, Suspense } from "react";
import { WindowLoading } from "@/ui";

const FinderContent = lazy(() => import("@/features/finder/FinderContent"));
const TerminalContent = lazy(() =>
  import("@/features/terminal/Terminal").then((m) => ({ default: m.TerminalContent }))
);
const NotesContent = lazy(() =>
  import("@/features/notes/NotesContent").then((m) => ({ default: m.NotesContent }))
);
const SettingsContent = lazy(() => import("@/features/settings/SettingsContent"));
const MusicContent = lazy(() =>
  import("@/features/music/MusicContent").then((m) => ({ default: m.MusicContent }))
);
const SafariContent = lazy(() =>
  import("@/features/safari/SafariContent").then((m) => ({ default: m.SafariContent }))
);
const CalendarContent = lazy(() =>
  import("@/features/calendar/CalendarContent").then((m) => ({ default: m.CalendarContent }))
);
const CalculatorContent = lazy(() =>
  import("@/features/calculator/CalculatorContent").then((m) => ({ default: m.CalculatorContent }))
);

const VSCodeContent = lazy(() =>
  import("@/features/apps/VSCodeContent").then((m) => ({ default: m.VSCodeContent }))
);
const SpotifyContent = lazy(() =>
  import("@/features/apps/SpotifyContent").then((m) => ({ default: m.SpotifyContent }))
);
const MessagesContent = lazy(() =>
  import("@/features/apps/MessagesContent").then((m) => ({ default: m.MessagesContent }))
);
const WhatsAppContent = lazy(() =>
  import("@/features/apps/WhatsAppContent").then((m) => ({ default: m.WhatsAppContent }))
);
const MailContent = lazy(() =>
  import("@/features/apps/MailContent").then((m) => ({ default: m.MailContent }))
);
const PhotosContent = lazy(() => import("@/features/apps/PhotosContent"));
const MapsContent = lazy(() => import("@/features/apps/MapsContent"));
const ClockContent = lazy(() => import("@/features/apps/ClockContent"));
const WeatherContent = lazy(() => import("@/features/apps/WeatherContent"));
const AppStoreContent = lazy(() => import("@/features/apps/AppStoreContent"));
const TrashContent = lazy(() => import("@/features/apps/TrashContent"));

const WebAppStudioContent = lazy(() =>
  import("@/features/webappstudio/WebAppStudioContent").then((m) => ({
    default: m.WebAppStudioContent,
  }))
);
const WebAppRunnerContent = lazy(() =>
  import("@/features/webappstudio/WebAppRunnerContent").then((m) => ({
    default: m.WebAppRunnerContent,
  }))
);

export const renderAppContent = (
  appId,
  { closeWindow, minimizeWindow, maximizeWindow, setWallpaper, openApp }
) => {
  const commonProps = {
    onClose: () => closeWindow(appId),
    onMinimize: () => minimizeWindow(appId),
    onMaximize: () => maximizeWindow(appId),
    onZoom: () => maximizeWindow(appId),
  };

  if (appId.startsWith("webapp-")) {
    return (
      <Suspense fallback={<WindowLoading />}>
        <WebAppRunnerContent appId={appId} {...commonProps} />
      </Suspense>
    );
  }

  switch (appId) {
    case "finder":
      return (
        <Suspense fallback={<WindowLoading />}>
          <FinderContent {...commonProps} openApp={openApp} />
        </Suspense>
      );
    case "terminal":
      return (
        <Suspense fallback={<WindowLoading />}>
          <TerminalContent {...commonProps} />
        </Suspense>
      );
    case "notes":
      return (
        <Suspense fallback={<WindowLoading />}>
          <NotesContent {...commonProps} />
        </Suspense>
      );
    case "settings":
      return (
        <Suspense fallback={<WindowLoading />}>
          <SettingsContent {...commonProps} onWallpaperChange={setWallpaper} />
        </Suspense>
      );
    case "safari":
      return (
        <Suspense fallback={<WindowLoading />}>
          <SafariContent
            {...commonProps}
            onSaveAsWebApp={() => openApp?.("webappstudio", "Web App Studio")}
          />
        </Suspense>
      );
    case "music":
      return (
        <Suspense fallback={<WindowLoading />}>
          <MusicContent {...commonProps} />
        </Suspense>
      );
    case "calendar":
      return (
        <Suspense fallback={<WindowLoading />}>
          <CalendarContent {...commonProps} />
        </Suspense>
      );
    case "calculator":
      return (
        <Suspense fallback={<WindowLoading />}>
          <CalculatorContent {...commonProps} />
        </Suspense>
      );
    case "vscode":
      return (
        <Suspense fallback={<WindowLoading />}>
          <VSCodeContent {...commonProps} />
        </Suspense>
      );
    case "spotify":
      return (
        <Suspense fallback={<WindowLoading />}>
          <SpotifyContent {...commonProps} />
        </Suspense>
      );
    case "messages":
      return (
        <Suspense fallback={<WindowLoading />}>
          <MessagesContent {...commonProps} />
        </Suspense>
      );
    case "whatsapp":
      return (
        <Suspense fallback={<WindowLoading />}>
          <WhatsAppContent {...commonProps} />
        </Suspense>
      );
    case "mail":
      return (
        <Suspense fallback={<WindowLoading />}>
          <MailContent {...commonProps} />
        </Suspense>
      );
    case "photos":
      return (
        <Suspense fallback={<WindowLoading />}>
          <PhotosContent {...commonProps} />
        </Suspense>
      );
    case "maps":
      return (
        <Suspense fallback={<WindowLoading />}>
          <MapsContent {...commonProps} />
        </Suspense>
      );
    case "clock":
      return (
        <Suspense fallback={<WindowLoading />}>
          <ClockContent {...commonProps} />
        </Suspense>
      );
    case "weather":
      return (
        <Suspense fallback={<WindowLoading />}>
          <WeatherContent {...commonProps} />
        </Suspense>
      );
    case "appstore":
      return (
        <Suspense fallback={<WindowLoading />}>
          <AppStoreContent {...commonProps} />
        </Suspense>
      );
    case "webappstudio":
      return (
        <Suspense fallback={<WindowLoading />}>
          <WebAppStudioContent {...commonProps} />
        </Suspense>
      );
    case "trash":
      return (
        <Suspense fallback={<WindowLoading />}>
          <TrashContent {...commonProps} />
        </Suspense>
      );
    default:
      return <div style={{ padding: 20, color: "#707070" }}>App {appId} not found.</div>;
  }
};
