"use client";

import { UserRound } from "lucide-react";
import { useState } from "react";

/** "Ada Lovelace" → "AL", "Ada" → "A". */
const getInitials = (name = "") => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
};

/**
 * The current user's avatar and name for the sidebar footer. With no user it
 * shows a guest icon. In the collapsed desktop rail only the avatar shows; the
 * avatar always carries the name as its accessible label.
 */
const UserBadge = ({ user }) => {
  const name = user?.name?.trim() || "Guest";
  const image = user?.image || null;
  const [failedImage, setFailedImage] = useState(null);
  const showImage = image && failedImage !== image;

  return (
    <div
      className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1.5 py-1 md:sidebar-collapsed:flex-none md:sidebar-collapsed:px-0"
      title={name}
    >
      <span
        role="img"
        aria-label={name}
        className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-muted text-xs font-semibold text-fg-muted"
      >
        {!user ? (
          <UserRound className="h-4.5 w-4.5" aria-hidden="true" />
        ) : showImage ? (
          // A plain img: Google avatar URLs need no-referrer, and next/image
          // would need remotePatterns before auth exists.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            // An image that failed before hydration never fires onError for
            // React, so also check its state once it is attached.
            ref={(img) => {
              if (img?.complete && img.naturalWidth === 0) setFailedImage(image);
            }}
            src={image}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
            onError={() => setFailedImage(image)}
          />
        ) : (
          <span aria-hidden="true">{getInitials(name)}</span>
        )}
      </span>
      <span
        aria-hidden="true"
        className="truncate text-sm font-medium text-fg md:sidebar-collapsed:hidden"
      >
        {name}
      </span>
    </div>
  );
};

export default UserBadge;
