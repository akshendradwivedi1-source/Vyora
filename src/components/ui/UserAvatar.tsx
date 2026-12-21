"use client";

import React, { useEffect, useState } from "react";

interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || "").trim() || (email || "V").split("@")[0];
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

const SIZE_CLASSES = {
  sm: "h-7 w-7 text-[11px]",
  md: "h-9 w-9 text-xs",
  lg: "h-12 w-12 text-sm",
  xl: "h-24 w-24 text-2xl",
};

export function UserAvatar({
  src,
  name,
  email,
  size = "sm",
  className = "",
}: UserAvatarProps) {
  const [imgError, setImgError] = useState(false);

  // Always reset error state whenever the avatar URL changes
  useEffect(() => {
    setImgError(false);
  }, [src]);

  const showImage = Boolean(src && !imgError);
  const initials = getInitials(name, email);

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#0F3526] bg-[#C8FF2E] font-heading font-extrabold text-[#0F3526] select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src!}
          src={src!}
          alt={name || email || "User avatar"}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </span>
  );
}
