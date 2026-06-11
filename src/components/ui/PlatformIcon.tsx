import { Instagram, Linkedin } from 'lucide-react';
import type { Platform } from '@/lib/types';

export default function PlatformIcon({
  platform,
  size = 24,
}: {
  platform: Platform;
  size?: number;
}) {
  const inner = Math.round(size * 0.55);
  if (platform === 'linkedin') {
    return (
      <span
        className="flex shrink-0 items-center justify-center rounded-md bg-linkedin text-white"
        style={{ width: size, height: size }}
      >
        <Linkedin size={inner} fill="currentColor" strokeWidth={0} />
      </span>
    );
  }
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white"
      style={{ width: size, height: size }}
    >
      <Instagram size={inner} strokeWidth={2.2} />
    </span>
  );
}
