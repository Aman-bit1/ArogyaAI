import React from 'react';

const Logo = ({ size = 36, className = '' }) => {
  const fontSize = size * 0.55;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <rect width="40" height="40" rx="10" fill="#2563eb"/>
      <path 
        d="M20 10C17 10 15 12 15 14.5C15 19 20 25 20 25C20 25 25 19 25 14.5C25 12 23 10 20 10Z" 
        fill="white" 
        fillOpacity="0.95"
      />
      <path 
        d="M11 17.5L14 17.5L15.5 14.5L17.5 22L19 16L20.5 19.5L22.5 17.5L29 17.5" 
        stroke="#38bdf8" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Logo;
