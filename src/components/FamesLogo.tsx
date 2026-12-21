import React from 'react';

interface FamesLogoProps {
  className?: string;
  size?: number | string;
}

export const FamesLogo: React.FC<FamesLogoProps> = ({
  className = 'w-8 h-8 text-slate-900 dark:text-white',
  size
}) => {
  return (
    <svg
      viewBox="0 0 90 90"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={size ? { width: size, height: size } : undefined}
      aria-label="Logo FAMES"
    >
      {/* Arco Externo */}
      <path d="M 0 90 L 0 0 L 90 0 L 90 90 L 80 90 L 80 10 L 10 10 L 10 90 Z" />
      {/* Arco Intermediário */}
      <path d="M 20 90 L 20 20 L 70 20 L 70 90 L 60 90 L 60 30 L 30 30 L 30 90 Z" />
      {/* Coluna Central */}
      <path d="M 40 90 L 40 40 L 50 40 L 50 90 Z" />
    </svg>
  );
};
