import { useState } from 'react';

interface MediaThumbProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
}

export function MediaThumb({
  src,
  alt,
  className = '',
  fallbackIcon = 'auto_awesome',
  fallbackLabel = 'AI',
}: MediaThumbProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-primary-container to-secondary-container text-on-primary-container select-none ${className}`}
      >
        {fallbackIcon ? (
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            {fallbackIcon}
          </span>
        ) : (
          <span className="font-headline text-label-lg font-bold">{fallbackLabel}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
