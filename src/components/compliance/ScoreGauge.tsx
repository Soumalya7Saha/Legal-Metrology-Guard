import type { ComplianceStatus } from '@/types';
import { StatusBadge } from './StatusBadge';

interface ScoreGaugeProps {
  score: number;
  status: ComplianceStatus;
}

export function ScoreGauge({ score, status }: ScoreGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    status === 'COMPLIANT'
      ? '#15803D'
      : status === 'NEEDS_REVIEW'
        ? '#D97706'
        : '#B91C1C';

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg
          viewBox="0 0 128 128"
          className="w-full h-full -rotate-90"
          role="img"
          aria-label={`Deterministic Compliance Score: ${clamped} out of 100 (${status})`}
        >
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="10"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-300 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-3xl font-bold text-[#0B2545] tabular-nums">
            {clamped}
          </span>
          <span className="text-[11px] font-medium text-[#64748B]">of 100</span>
        </div>
      </div>

      <div className="mt-3">
        <StatusBadge status={status} />
      </div>
    </div>
  );
}
