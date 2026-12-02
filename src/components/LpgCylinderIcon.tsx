import React from 'react';

interface LpgCylinderIconProps {
  className?: string;
}

/**
 * Ikon tabung gas LPG 3 Kg (tabung melon) yang ringkas dan jelas di berbagai ukuran.
 */
export function LpgCylinderIcon({ className = 'h-6 w-6' }: LpgCylinderIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Pegangan / Kerah Pelindung Katup Atas */}
      <path
        d="M8.5 7V5.2C8.5 4.26 9.26 3.5 10.2 3.5H13.8C14.74 3.5 15.5 4.26 15.5 5.2V7"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Katup Tengah */}
      <path
        d="M12 5.2V7.2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Badan Tabung Gas 3 Kg */}
      <rect
        x="5.2"
        y="7.2"
        width="13.6"
        height="12.3"
        rx="4.8"
        fill="currentColor"
      />
      {/* Garis Sambungan Tengah Tabung */}
      <path
        d="M6.4 13.35H17.6"
        stroke="#FFFFFF"
        strokeOpacity="0.65"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Kaki / Dudukan Bawah Tabung */}
      <path
        d="M8 21H16"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}
