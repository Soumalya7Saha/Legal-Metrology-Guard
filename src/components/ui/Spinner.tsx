import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Spinner({ className, label = 'Loading' }: { className?: string; label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-[#64748B]" role="status" aria-label={label}>
      <Loader2 className={cn('w-4 h-4 animate-spin text-[#0066CC]', className)} />
      <span>{label}</span>
    </span>
  );
}
