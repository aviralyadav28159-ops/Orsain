import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  filterClass?: string;
  scaleClass?: string;
  loading?: 'eager' | 'lazy';
}

export function ResilientImage({
  src,
  alt,
  className = '',
  objectPosition = 'center center',
  filterClass = '',
  scaleClass = '',
  loading = 'eager',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[#18181B] text-zinc-400 px-6 text-center ${className}`}
      >
        <div className="space-y-1.5">
          <p className="font-display text-lg font-semibold tracking-wider text-white uppercase">
            ORSAIN
          </p>
          <p className="text-xs text-zinc-400 max-w-[200px] leading-snug">{alt}</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ objectPosition }}
      className={`object-cover ${filterClass} ${scaleClass} ${className}`}
    />
  );
}
