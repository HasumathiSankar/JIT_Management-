import { useState } from 'react';
import { JIT_ASSETS } from '../constants/assets';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

/**
 * Displays the official circular Jansons Institute of Technology logo
 * alongside the JIT Management wordmark while preserving original proportions.
 */
export function BrandLogo({
  variant = 'dark',
  size = 'md',
  showWordmark = true,
}: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const iconDim =
    size === 'lg' ? 'h-14 w-14' : size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
  const textSize =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl';
  const textColor = variant === 'light' ? 'text-[#FFFDF5]' : 'text-[#0B1F3D]';
  const imgFrame =
    variant === 'light'
      ? 'bg-white rounded-full p-0.5 ring-1 ring-[#E8CA82]/40'
      : 'bg-white rounded-full';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap">
      {!imgFailed ? (
        <img
          src={JIT_ASSETS.logo}
          alt="Jansons Institute of Technology official logo"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`${iconDim} aspect-square object-contain shrink-0 ${imgFrame}`}
        />
      ) : (
        <span
          className={`${iconDim} aspect-square rounded-full flex items-center justify-center shrink-0 border border-[#102C54]/20 bg-[#F5F1E3] text-[#102C54] font-display font-bold text-xs`}
          aria-label="Jansons Institute of Technology logo fallback"
        >
          JIT
        </span>
      )}
      {showWordmark && (
        <span
          className={`font-display font-semibold tracking-tight whitespace-nowrap shrink-0 ${textSize} ${textColor}`}
        >
          JIT Management
        </span>
      )}
    </span>
  );
}
