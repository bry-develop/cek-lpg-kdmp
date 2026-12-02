import React from 'react';

interface LpgCylinderIconProps {
  className?: string;
  variant?: 'brand' | 'mono';
}

/**
 * Logo & ikon tabung gas LPG merah dengan simbol api di tengah,
 * selaras dengan aset resmi proyek GAS KDMP.
 */
export function LpgCylinderIcon({
  className = 'h-8 w-8',
  variant = 'brand',
}: LpgCylinderIconProps) {
  if (variant === 'mono') {
    return (
      <svg
        viewBox="0 0 384 384"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M162 40 C162 26.7 172.7 16 186 16 H198 C211.3 16 222 26.7 222 40 V64 H162 V40 Z"
          fill="currentColor"
        />
        <rect x="110" y="64" width="164" height="36" rx="16" fill="currentColor" />
        <path
          d="M72 136 C72 112 92 92 116 92 H268 C292 92 312 112 312 136 V288 C312 322 284 350 250 350 H134 C100 350 72 322 72 288 V136 Z"
          fill="currentColor"
        />
        <rect x="100" y="344" width="184" height="24" rx="10" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 384 384"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Valve / Handle Guard Collar */}
      <path
        d="M162 40 C162 26.7 172.7 16 186 16 H198 C211.3 16 222 26.7 222 40 V64 H162 V40 Z"
        fill="#B31200"
      />
      <rect x="110" y="64" width="164" height="36" rx="16" fill="#B31200" />
      <rect x="136" y="74" width="112" height="16" rx="8" fill="#FFFFFF" />

      {/* Main Cylinder Body */}
      <path
        d="M72 136 C72 112 92 92 116 92 H268 C292 92 312 112 312 136 V288 C312 322 284 350 250 350 H134 C100 350 72 322 72 288 V136 Z"
        fill="#E11900"
      />

      {/* Base Ring */}
      <rect x="100" y="344" width="184" height="24" rx="10" fill="#B31200" />
      <rect x="132" y="352" width="120" height="8" rx="4" fill="#FFFFFF" />

      {/* White Inner Flame Emblem */}
      <path
        d="M192 152 C174 180 144 204 144 234 C144 260 165 282 192 282 C219 282 240 260 240 234 C240 204 210 180 192 152 Z"
        fill="#FFFFFF"
      />

      {/* Inner Accent Flame */}
      <path
        d="M192 196 C182 214 168 226 168 242 C168 255 178 266 192 266 C206 266 216 255 216 242 C216 226 202 214 192 196 Z"
        fill="#FFD5CC"
      />
    </svg>
  );
}
