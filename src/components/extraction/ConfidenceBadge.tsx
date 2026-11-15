import { cn } from '@/lib/utils';

interface ConfidenceBadgeProps {
  confidence: number;
  source: 'ocr' | 'manual';
}

export function ConfidenceBadge({ confidence, source }: ConfidenceBadgeProps) {
  if (source === 'manual') {
    return (
      <span className="font-mono text-[11px] font-medium text-[#0066CC] tabular-nums">
        Officer Verified
      </span>
    );
  }

  const pct = Math.round(confidence * 100);
  const low = confidence < 0.6;

  return (
    <span
      className={cn(
        'font-mono text-[11px] font-medium tabular-nums',
        low ? 'text-[#B45309]' : 'text-[#64748B]'
      )}
      title="Approximate OCR confidence score"
    >
      {pct}% conf.{low ? ' · Needs Review' : ''}
    </span>
  );
}
