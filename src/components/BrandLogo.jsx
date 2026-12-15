import React from 'react';

export const BrandLogo = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 120 76"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="AG Logo"
  >
    {/* Left/Upper A + G top arch */}
    <path
      d="M8 66L34 10H49L54 22C61 13 71 9 82 9C92 9 100 12 106 18L95 27C91 23 86 21 80 21C67 21 57 30 51 43L40 43L45 31L27 66H8Z"
      fill="#38BDF8"
    />
    {/* Bold A crossbar */}
    <path d="M24 44H44L40 53H20L24 44Z" fill="#38BDF8" />
    {/* Dynamic diagonal swoosh + lower G */}
    <path
      d="M36 66C46 42 74 16 113 11C96 17 77 32 69 47C66 53 71 57 79 57C86 57 92 54 96 49H79V38H110C110 56 97 68 78 68C69 68 62 65 56 66H36Z"
      fill="#E0F2FE"
    />
  </svg>
);
