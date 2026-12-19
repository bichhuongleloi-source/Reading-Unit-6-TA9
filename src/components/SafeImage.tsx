import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  accentHex?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Unit 6',
  accentHex = '#1E3A5F',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200/70 p-4 text-center ${className}`}
      >
        <BookOpen className="h-6 w-6 opacity-70" style={{ color: accentHex }} />
        <span className="font-display text-sm font-semibold text-slate-700">
          {fallbackTitle}
        </span>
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
