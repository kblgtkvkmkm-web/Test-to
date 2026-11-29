import React, { memo } from "react";
import { useSystemPreferences, AVATAR_PRESETS } from "@/core/providers";

export const AppleIdSection = memo(({ isActive, onClick }) => {
  const { userProfile } = useSystemPreferences();
  const preset = AVATAR_PRESETS.find((a) => a.id === userProfile?.avatarId) || AVATAR_PRESETS[0];

  return (
    <div
      className={`sidebar-apple-id${isActive ? " active" : ""}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div
        className="apple-id-avatar"
        style={{
          background: userProfile?.customAvatarUrl ? "transparent" : preset.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.15rem",
          overflow: "hidden",
        }}
      >
        {userProfile?.customAvatarUrl ? (
          <img src={userProfile.customAvatarUrl} alt={userProfile.displayName} loading="lazy" />
        ) : (
          <span aria-hidden="true">{preset.emoji}</span>
        )}
      </div>
      <div className="apple-id-info">
        <div className="apple-id-name">{userProfile?.displayName || "Alex Rivera"}</div>
        <div className="apple-id-email">Apple Account</div>
      </div>
    </div>
  );
});
