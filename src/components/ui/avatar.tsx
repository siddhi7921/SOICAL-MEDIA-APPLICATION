import * as React from 'react';

export function Avatar({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted ${className}`} {...props} />;
}
export function AvatarImage({ className = '', src, alt = '', ...props }: React.ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = React.useState(false);
  if (!src || failed) return null;
  return <img src={src} alt={alt} onError={() => setFailed(true)} className={`aspect-square h-full w-full object-cover ${className}`} {...props} />;
}
export function AvatarFallback({ className = '', ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={`flex h-full w-full items-center justify-center rounded-full bg-muted text-sm font-medium ${className}`} {...props} />;
}
