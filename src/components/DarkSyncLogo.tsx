"use client";

import React from "react";

interface DarkSyncLogoProps {
  size?: number;
  className?: string;
}

/**
 * Custom Geometric DarkSync Brand Emblem:
 * Interlocking hexagonal Mother-Hub core synced to 3 Dark-Store orbital nodes.
 */
export function DarkSyncLogo({ size = 36, className = "" }: DarkSyncLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="DarkSync Logo"
      className={className}
    >
      <rect width="40" height="40" rx="11" fill="#D2FF00" />
      {/* Outer hexagonal sync frame */}
      <path
        d="M20 6.5L31.5 13.2V26.8L20 33.5L8.5 26.8V13.2L20 6.5Z"
        stroke="#111111"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Sync vectors to Dark-Store nodes */}
      <path
        d="M20 14.5V6.5M24.8 22.8L31.5 26.8M15.2 22.8L8.5 26.8"
        stroke="#111111"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Central Mother-Hub diamond core */}
      <path
        d="M20 13.8L25.5 20L20 26.2L14.5 20L20 13.8Z"
        fill="#111111"
      />
      <circle cx="20" cy="20" r="2.2" fill="#D2FF00" />
    </svg>
  );
}
