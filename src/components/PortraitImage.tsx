import { useState } from 'react';
import { Crown } from 'lucide-react';

interface PortraitImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: 'top' | 'center';
}

export function PortraitImage({
  src,
  alt,
  className = '',
  objectPosition = 'top',
}: PortraitImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-b from-[#0B2342] via-[#071B34] to-[#031225] text-[#F5C978] p-4 ${className}`}
        aria-label={alt}
      >
        <Crown className="w-8 h-8 opacity-75 mb-2" strokeWidth={1.5} />
        <span className="text-xs text-center text-[#94A3B8] font-medium line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="eager"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${
        objectPosition === 'top' ? 'object-top' : 'object-center'
      } ${className}`}
    />
  );
}
