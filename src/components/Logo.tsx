import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'symbol' | 'compact';
  color?: string;
  textColor?: string;
}

/**
 * High-fidelity vector rendition of the Biblioteca Teológica brand mark:
 * An open book in rich burgundy wine red with an integrated question mark
 * in negative space at its center, with a ribbon bookmark at the base,
 * paired with classical serif lettering.
 */
export const LogoSymbol: React.FC<{ className?: string; color?: string; size?: number }> = ({
  className = '',
  color = '#6B171E',
  size = 36,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-label="Biblioteca Teológica Símbolo"
    >
      {/* Left Page of the Book */}
      <path
        d="M57 32C46 32 30 25 14 28V90C30 87 46 94 57 98V32Z"
        fill={color}
      />
      {/* Right Page of the Book */}
      <path
        d="M63 32C74 32 90 25 106 28V90C90 87 74 94 63 98V32Z"
        fill={color}
      />
      {/* Ribbon Bookmark at Bottom Center */}
      <path
        d="M53 93V112L60 106L67 112V93C65 92 63 92 60 92C57 92 55 92 53 93Z"
        fill={color}
      />
      {/* Question Mark in Center Negative Space */}
      <path
        d="M60 40C66.5 40 70 43.8 70 48.2C70 53.5 66 56.5 62.5 59.8C60 62.2 59 64.8 59 68H61C61 65.5 62.2 63.5 64.5 61.2C68 57.8 72.5 54.2 72.5 48.2C72.5 42.2 67.5 37.5 60 37.5C54.2 37.5 49.5 41 48 45.8L50.5 46.8C51.8 42.8 55.5 40 60 40Z"
        fill="white"
      />
      {/* Question Mark Dot */}
      <circle cx="60" cy="74.5" r="2.8" fill="white" />
    </svg>
  );
};

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  variant = 'full',
  color = '#6B171E',
  textColor = '#1F1917',
}) => {
  const iconSizes = {
    sm: 24,
    md: 32,
    lg: 40,
    xl: 52,
  };

  const symbolSize = iconSizes[size];

  if (variant === 'symbol') {
    return <LogoSymbol size={symbolSize} color={color} className={className} />;
  }

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2.5 ${className}`}>
        <LogoSymbol size={symbolSize} color={color} />
        <div className="flex flex-col">
          <span
            className="font-serif font-bold text-sm leading-none tracking-tight"
            style={{ color: textColor }}
          >
            Biblioteca
          </span>
          <span
            className="font-serif text-[11px] leading-tight tracking-wider uppercase font-semibold mt-0.5"
            style={{ color }}
          >
            Teológica
          </span>
        </div>
      </div>
    );
  }

  // Full Wordmark + Symbol
  const titleClasses = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
    xl: 'text-2xl',
  };

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <LogoSymbol size={symbolSize} color={color} />
      <div className="flex flex-col">
        <div className="flex items-baseline gap-1">
          <span
            className={`font-serif font-bold leading-none tracking-tight ${titleClasses[size]}`}
            style={{ color: '#1A1A1D' }}
          >
            Biblioteca
          </span>
          <span
            className={`font-serif font-bold leading-none tracking-tight ${titleClasses[size]}`}
            style={{ color }}
          >
            Teológica
          </span>
        </div>
        <span className="text-[10px] tracking-wider uppercase font-ui font-semibold text-neutral-500 mt-1">
          Pesquisa & Conhecimento Bíblico
        </span>
      </div>
    </div>
  );
};

export const LogoWordmark = Logo;

