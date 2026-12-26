import Link from 'next/link';
import { Download } from 'lucide-react';

interface DownloadButtonProps {
  href: string;
  className?: string;
}

export function DownloadButton({ href, className = '' }: DownloadButtonProps) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`nf-focus inline-flex h-14 w-full max-w-xs items-center justify-start gap-3 rounded-full border border-white/15 bg-black/40 px-6 text-sm font-medium text-white/90 backdrop-blur-sm transition-colors hover:bg-white/10 hover:border-white/25 cursor-pointer ${className}`}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      <span>Download</span>
    </Link>
  );
}