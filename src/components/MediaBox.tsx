"use client";

import React, { useState } from "react";
import { ImageOff } from "lucide-react";

interface MediaBoxProps {
  src?: string;
  alt: string;
  aspect?: "square" | "video" | "4/3";
  className?: string;
  fallbackIcon?: React.ReactNode;
  children?: React.ReactNode;
}

export function MediaBox({
  src,
  alt,
  aspect = "square",
  className = "",
  fallbackIcon,
  children,
}: MediaBoxProps) {
  const [hasError, setHasError] = useState(false);

  const aspectClass =
    aspect === "video"
      ? "aspect-video"
      : aspect === "4/3"
        ? "aspect-[4/3]"
        : "aspect-square";

  return (
    <div
      className={`relative overflow-hidden bg-[#EFF6FF] ${aspectClass} ${className}`}
    >
      {children ? (
        <div className="w-full h-full flex items-center justify-center">
          {children}
        </div>
      ) : src && !hasError ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-[#EFF6FF] text-[#1D4ED8]">
          {fallbackIcon || <ImageOff className="w-6 h-6 opacity-70" />}
        </div>
      )}
    </div>
  );
}
